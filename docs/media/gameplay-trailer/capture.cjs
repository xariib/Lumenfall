'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.TRAILER_PLAYWRIGHT || 'playwright-core');

const root = path.resolve(__dirname, '../../..');
const output = path.resolve(process.argv[2] || 'trailer-render');
const fixtures = require(path.join(root, 'tests/behavioral/fixtures.json'));
const scenes = require('./scenes.cjs');
const cappedDemo = require('../../qa/endgame-combat-arithmetic-001/final-purchase-save.json');
const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
const evidence = {};

async function capture(page, name, actions) {
  const duration = scenes.find(scene => scene.id === name).seconds;
  const directory = path.join(output, name);
  await fs.mkdir(directory, { recursive: true });
  const session = await page.context().newCDPSession(page);
  const frames = [];
  let recording = true;
  const start = Date.now() / 1000;
  session.on('Page.screencastFrame', frame => {
    void session.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {});
    if (recording) frames.push({ time: frame.metadata.timestamp - start, data: frame.data });
  });
  await session.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: 780, maxHeight: 1560, everyNthFrame: 1 });
  try {
    await Promise.all([wait(duration * 1000), actions()]);
  } finally {
    recording = false;
    await session.send('Page.stopScreencast');
    await session.detach();
  }
  assert(frames.length >= (['opening', 'boss', 'deep'].includes(name) ? 20 : 2), name + ' missing footage');
  const list = ['ffconcat version 1.0'];
  let held = 0;
  let lastFilename;
  const usable = frames.filter(frame => frame.time < duration - 1 / 120);
  for (const [index, frame] of usable.entries()) {
    const next = usable[index + 1]?.time ?? duration;
    if (next - held < 1 / 120) continue;
    const filename = String(index).padStart(4, '0') + '.jpg';
    await fs.writeFile(path.join(directory, filename), frame.data, 'base64');
    list.push("file '" + filename + "'", 'option framerate 120', 'duration ' + (next - held).toFixed(6));
    held = next;
    lastFilename = filename;
  }
  assert(lastFilename, name + ' missing usable frames');
  list.push("file '" + lastFilename + "'", 'option framerate 120');
  await fs.writeFile(path.join(directory, 'frames.ffconcat'), list.join('\n') + '\n');
  evidence[name] = { ...evidence[name], seconds: duration, distinctFrames: (list.length - 3) / 3 };
  console.log(name, evidence[name]);
}

async function newGame(browser, fixture, prepare = () => {}) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 780 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true
  });
  const seed = fixture ? structuredClone(typeof fixture === 'string' ? fixtures[fixture].save : fixture) : null;
  if (seed) prepare(seed);
  await context.addInitScript(saved => {
    if (!saved) return;
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    saved.questDay = localDate.toISOString().slice(0, 10);
    saved.lastSeen = now.getTime();
    localStorage.setItem('lumenfall_save_v2', JSON.stringify(saved));
    localStorage.setItem('lumenfall_startup_intro_last', String(now.getTime()));
  }, seed);
  const page = await context.newPage();
  page.setDefaultTimeout(4500);
  page.on('pageerror', error => console.error(error));
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href);
  await page.locator('#startup-intro:not(.is-visible)').waitFor({ state: 'attached' });
  await page.locator('#enemy-name').waitFor();
  if (await page.locator('#daily-claim').isVisible()) await page.locator('#daily-claim').tap();
  return { context, page };
}

const tab = (page, name) => page.locator('.tab-btn[data-tab="' + name + '"]').tap();
const text = (page, selector) => page.locator(selector).innerText();
const enemyTap = page => page.locator('#enemy-stage').tap({ position: { x: 175, y: 120 } });

function endgameDemo(emberRank) {
  const depth = 51130;
  return {
    ...cappedDemo,
    depth,
    maxDepthEver: depth,
    enemyDepth: depth,
    enemyHp: .47,
    enemyMaxHp: 1,
    ascendRewardedDepth: depth - 1,
    autoAscendEnabled: false,
    lumen: '275e118',
    shards: '251e119',
    prisms: 4500,
    sigils: 25000000000,
    wispMastery: Object.fromEntries(Object.keys(cappedDemo.wispMastery).map(id => [id, id === 'ember' ? emberRank : 2030]))
  };
}

async function main() {
  const browser = await chromium.launch({
    ...(process.env.TRAILER_CHROMIUM ? { executablePath: process.env.TRAILER_CHROMIUM } : {}),
    args: ['--allow-file-access-from-files']
  });
  try {
    {
      const { context, page } = await newGame(browser, null);
      await page.locator('.rift-milestone').first().waitFor({ state: 'hidden' }).catch(() => {});
      await wait(350);
      const depth = await text(page, '#depth-label');
      const enemy = await text(page, '#enemy-name');
      assert.match(depth, /Rift 1\b/);
      assert.match(await text(page, '#rift-party'), /Ember/);
      await capture(page, 'opening', async () => {
        await wait(500);
        for (let attack = 0; attack < 11; attack++) {
          await enemyTap(page);
          await wait(210);
        }
        const wallet = await text(page, '#hud-lumen');
        assert(Number(wallet) >= 11, 'First Empower must be funded by the opening fight');
        evidence.opening = { depth, enemy, lumenAfterCombat: wallet };
      });
      await tab(page, 'spirits');
      await wait(450);
      const ember = '[data-wisp-card="ember"] .wisp-level';
      const before = await text(page, ember);
      await capture(page, 'empower', async () => {
        await wait(980);
        await page.locator('[data-empower="ember"]').tap();
        const after = await text(page, ember);
        assert.notEqual(after, before);
        evidence.empower = { before, after };
      });
      await context.close();
    }
    {
      const { context, page } = await newGame(browser, 'parity-early-simple', seed => {
        seed.spirits.tide = 0;
        seed.activeParty = ['ember'];
        seed.totalKills = 25;
        seed.lumen = 60;
        seed.riftMode = 'farm';
        seed.farmDepth = 5;
        seed.farmReturnDepth = 5;
      });
      await tab(page, 'spirits');
      await wait(500);
      const button = page.locator('[data-empower="tide"]');
      const before = await button.innerText();
      assert.match(before, /Recruit/);
      await capture(page, 'recruit', async () => {
        await wait(1250);
        await button.tap();
        assert.match(await button.innerText(), /Empower/);
        evidence.recruit = { before: before.replace(/\s+/g,' '), after: await text(page, '[data-wisp-card="tide"] .wisp-level') };
        await wait(1650);
        await page.locator('#nav-formation').tap();
      });
      await context.close();
    }
    {
      const { context, page } = await newGame(browser, 'mature-high-power');
      await tab(page, 'workshop');
      await wait(550);
      await capture(page, 'workshop', async () => {
        await wait(800);
        const buy = page.locator('[data-research="arcanecal"]');
        const card = buy.locator('xpath=ancestor::div[contains(concat(" ", normalize-space(@class), " "), " card ")][1]');
        const before = await card.innerText();
        await buy.tap();
        const after = await card.innerText();
        assert.notEqual(before, after);
        evidence.workshop = { forgeBefore: before.split('\n').slice(0, 2), forgeAfter: after.split('\n').slice(0, 2) };
        await wait(1250);
        await page.locator('#nav-research').tap();
        await wait(650);
        evidence.workshop.lab = (await text(page, '#study-list')).slice(0, 200);
        assert.match(evidence.workshop.lab, /Lab/i);
      });
      await context.close();
    }
    {
      const { context, page } = await newGame(browser, 'mid-game');
      await tab(page, 'ascend');
      await wait(550);
      const preview = await text(page, '#prism-preview');
      await capture(page, 'ascend', async () => {
        await wait(1550);
        await page.locator('#ascend-btn').tap();
        await wait(350);
        const reward = await page.locator('.ascend-flash strong').first().textContent();
        assert.match(reward, /PRISMS/);
        assert.match(await page.locator('#depth-label').textContent(), /^Rift 1(?!\d)/);
        evidence.ascend = { preview, reward, resetDepth: 1 };
      });
      await context.close();
    }
    {
      const { context, page } = await newGame(browser, 'parity-auto-ascend', seed => {
        seed.depth = seed.maxDepthEver = seed.enemyDepth = 130;
        seed.enemyHp = seed.enemyMaxHp = 1;
        seed.autoAscendEnabled = false;
      });
      await wait(320);
      const depth = await text(page, '#depth-label');
      const enemy = await text(page, '#enemy-name');
      assert.match(depth, /CROWN OF NIGHT/i);
      assert.match(enemy, /Hollow Wyvern/);
      await capture(page, 'boss', async () => {
        await wait(900);
        for (let strike = 0; strike < 6; strike++) {
          await enemyTap(page);
          await wait(400);
        }
        evidence.boss = { depth, enemy, party: (await text(page, '#rift-party')).replace(/\s+/g,' ') };
      });
      await context.close();
    }
    {
      const { context, page } = await newGame(browser, endgameDemo(2029), seed => {
        seed.depth = seed.farmDepth = 51129;
        seed.farmReturnDepth = 51130;
        seed.riftMode = 'farm';
      });
      await tab(page, 'spirits');
      await page.locator('[data-wisp-details="ember"]').tap();
      const rank = '[data-wisp-card="ember"] .wisp-mastery-rank';
      const buy = page.locator('[data-mastery="ember"]');
      await buy.scrollIntoViewIfNeeded();
      const before = await text(page, rank);
      assert.equal(before, 'Rank 2029');
      assert.match(await text(page, '[data-wisp-card="ember"] .rarity-badge'), /Mythic/i);
      await capture(page, 'mastery', async () => {
        await wait(850);
        await buy.tap();
        const after = await text(page, rank);
        assert.equal(after, 'Rank 2030');
        evidence.mastery = { wisp: 'Mythic Ember', before, after };
      });
      await context.close();
    }
    {
      const { context, page } = await newGame(browser, endgameDemo(2030));
      const depth = await text(page, '#depth-label');
      const enemy = await text(page, '#enemy-name');
      const exact = await page.locator('#depth-label').getAttribute('aria-label');
      assert.match(exact, /^Rift 51130 Boss/);
      await capture(page, 'deep', async () => {
        await wait(500);
        for (let strike = 0; strike < 7; strike++) {
          await enemyTap(page);
          await wait(325);
        }
        await page.waitForFunction(() => !document.querySelector('#depth-label').getAttribute('aria-label').startsWith('Rift 51130 '), null, { timeout: 850 });
        const after = await page.locator('#depth-label').getAttribute('aria-label');
        assert(Number(after.split(' ')[1]) > 51130);
        evidence.deep = { depth, exact, enemy, after, win: true };
      });
      await context.close();
    }
    await fs.writeFile(path.join(output, 'capture.json'), JSON.stringify(evidence, null, 2) + '\n');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
