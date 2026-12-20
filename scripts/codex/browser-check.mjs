// Optional diagnostics. Dependencies and browser profiles live outside the game.
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve, extname, relative } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const [site, tools, chrome] = process.argv.slice(2);
assert(site && tools && chrome, 'Expected Sites game directory, tools directory and Chrome executable');
const game = new URL('../../', import.meta.url);
const assets = new Map();
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.txt': 'text/plain',
};
function stage(name) {
  const data = readFileSync(join(site, name));
  assert(data.equals(readFileSync(new URL(name, game))), 'Stale Sites asset: ' + name);
  assets.set('/' + name, data);
}
stage('index.html');
for (const dir of ['fonts', 'branding']) {
  for (const name of readdirSync(new URL(dir, game), { recursive: true, withFileTypes: true })) {
    if (name.isFile()) {
      const file = join(name.parentPath, name.name);
      stage(relative(fileURLToPath(game), file).replaceAll('\\', '/'));
    }
  }
}

const load = createRequire(resolve(tools, 'package.json'));
const { Client } = load('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = load('@modelcontextprotocol/sdk/client/stdio.js');
const report = {
  node: process.version,
  files: assets.size,
  sha256: createHash('sha256').update(assets.get('/index.html')).digest('hex'),
};
const missing = new Set();
const http = createServer((req, res) => {
  const path = req.url.split('?')[0];
  if (path === '/favicon.ico') return res.writeHead(204).end();
  const file = assets.get(path);
  if (!file) {
    missing.add(path);
    return res.writeHead(404).end();
  }
  res.writeHead(200, { 'Content-Type': types[extname(path)] }).end(file);
});
const out = mkdtempSync(join(tmpdir(), 'lumenfall-mcp-'));
async function run(pkg, version, bin, flags, test) {
  const dir = resolve(tools, 'node_modules', pkg);
  const meta = JSON.parse(readFileSync(join(dir, 'package.json')));
  assert.equal(meta.version, version, pkg);
  report[pkg] = version;
  const client = new Client({ name: 'lumenfall-qa', version: '1' });
  const args = [join(dir, meta.bin[bin]), '--isolated', '--headless', ...flags];
  try {
    await client.connect(new StdioClientTransport({ command: process.execPath, args, cwd: out }));
    await test(async (name, params = {}) => {
      const result = await client.callTool({ name, arguments: params });
      const text = result.content.map((c) => c.text).join('\n');
      assert(!result.isError && !text.includes('### Error'), name + ': ' + text.slice(0, 350));
      return text;
    });
  } finally {
    await client.close();
  }
}

async function play(call) {
  const snapshot = () => call('browser_snapshot');
  async function click(label) {
    const row = (await snapshot()).split('\n').find((line) => line.includes('button "' + label + '"'));
    const target = row?.match(/ref=(e\d+)/)?.[1];
    assert(target, 'Missing button: ' + label);
    await call('browser_click', { target, element: label });
  }
  async function checkLayout(width) {
    const result = await call('browser_evaluate', {
      function: `async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return [innerWidth, document.documentElement.scrollWidth];
    }`,
    });
    const size = result.match(/### Result\s*(\[[\d,\s]+\])/);
    assert.deepEqual(
      size && JSON.parse(size[1]),
      [width, width],
      'Unexpected viewport or page overflow: ' + result.slice(0, 120),
    );
  }
  async function hp() {
    const value = (await snapshot()).match(/generic: ([\d.]+) \/ 69\b/);
    assert(value, 'Expected the opening enemy with 69 HP');
    return Number(value[1]);
  }
  for (const width of [320, 390, 430]) {
    await call('browser_resize', { width, height: 844 });
    if (width === 320) {
      await call('browser_navigate', { url });
      await click('Skip intro');
      await call('browser_wait_for', { text: 'Tap damage' });
    }
    await checkLayout(width);
    const before = width === 320 ? await hp() : undefined;
    await click('Tap enemy to attack');
    if (width === 320) {
      report.firstHpDrop = Number((before - (await hp())).toFixed(1));
      // One 20-damage tap plus passive damage while MCP takes the snapshots.
      assert(report.firstHpDrop >= 20, 'First attack did not deal expected damage');
    }
    await click('Upgrades for Ember Wisp');
    const upgrades = await snapshot();
    assert.match(upgrades, /Empower/);
    await checkLayout(width);
    await click('Rift');
    assert.match(await snapshot(), /button "Tap enemy to attack"/);
    report.widths.push(width);
  }
  const log = await call('browser_console_messages', { level: 'error' });
  assert.match(log, /Errors: 0\b/);
}

async function profile(call) {
  const pages = await call('list_pages');
  const pageId = Number(pages.match(/(\d+): about:blank/)[1]);
  const page = (name, params) => call(name, { pageId, ...params });
  for (const visit of ['first', 'return']) {
    await page('performance_start_trace', { reload: false, autoStop: false });
    await page('navigate_page', visit === 'first' ? { url } : { type: 'reload' });
    await page('wait_for', { text: ['Tap the enemy to attack'], timeout: 10000 });
    // Keep the trace open through the full intro and paint on slower hosts.
    await delay(6000);
    assert.match(await page('take_snapshot'), /button "Tap enemy to attack"/);
    const trace = await page('performance_stop_trace');
    const lcp = trace.match(/- LCP: ([\d,.]+) ms/);
    const cls = trace.match(/- CLS: ([\d.]+)/);
    // Some Chrome traces omit LCP. Read buffered Performance entries as well.
    const timings = await page('evaluate_script', {
      function: `async () => {
        const entry = await new Promise(resolve => {
          const buffered = new PerformanceObserver(list => {
            buffered.disconnect();
            resolve(list.getEntries().at(-1));
          });
          buffered.observe({type:'largest-contentful-paint', buffered:true});
          setTimeout(() => { buffered.disconnect(); resolve(null); }, 250);
        });
        const fcp = performance.getEntriesByName('first-contentful-paint')[0];
        return 'paint-ms=' + Math.round(fcp?.startTime) + ',' + Math.round(entry?.startTime || 0);
      }`,
    });
    const paint = timings.match(/paint-ms=(\d+),(\d+)/);
    assert(paint && cls, timings.slice(0, 400) + trace.slice(0, 1200));
    const log = await page('list_console_messages', { types: ['error', 'warn'] });
    // Keep warnings visible in the report even when Chrome emits them intermittently.
    const warnings = log.includes('[warn]') ? log.slice(log.indexOf('msgid=')) : '';
    assert(!log.includes('[error]'), log);
    const lcpMs = lcp ? Number(lcp[1].replaceAll(',', '')) : Number(paint[2]) || null;
    const layoutShift = Number(cls[1]);
    assert(Number(paint[1]) > 0 && Number.isFinite(layoutShift), 'Invalid trace metrics');
    report[visit] = {
      fcpMs: Number(paint[1]), lcpMs, lcpSource: lcp ? 'trace' : lcpMs ? 'observer' : 'unavailable',
      cls: layoutShift, warnings,
    };
  }
}

let url;
try {
  await new Promise((ok, fail) => http.once('error', fail).listen(0, '127.0.0.1', ok));
  url = 'http://127.0.0.1:' + http.address().port + '/index.html';
  report.widths = [];
  await run(
    '@playwright/mcp',
    '0.0.88',
    'playwright-mcp',
    ['--executable-path', resolve(chrome), '--output-dir', out],
    play,
  );
  await run(
    'chrome-devtools-mcp',
    '1.17.0',
    'chrome-devtools-mcp',
    [
      '--executablePath',
      resolve(chrome),
      '--viewport=390x844',
      '--no-usage-statistics',
      '--no-performance-crux',
    ],
    profile,
  );
  assert.deepEqual([...missing], []);
  console.log(JSON.stringify(report, null, 2));
  if (report.first.warnings || report.return.warnings) process.exitCode = 2;
} finally {
  http.close();
  rmSync(out, { recursive: true, force: true, maxRetries: 5 });
}
