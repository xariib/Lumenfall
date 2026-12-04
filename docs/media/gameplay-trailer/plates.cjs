'use strict';

const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.TRAILER_PLAYWRIGHT || 'playwright-core');
const scenes = require('./scenes.cjs');

async function main() {
  const output = path.resolve(process.argv[2] || 'trailer-render');
  const browser = await chromium.launch({
    ...(process.env.TRAILER_CHROMIUM ? { executablePath: process.env.TRAILER_CHROMIUM } : {}),
    args: ['--allow-file-access-from-files']
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(path.join(__dirname, 'plates.html')).href);
    for (const [index, scene] of scenes.entries()) {
      const measurements = await page.evaluate(async ({ scene, index, length }) => {
        const image = new Image();
        image.src = '../../../branding/art/' + scene.art + '.webp';
        await image.decode();
        document.documentElement.className = scene.id === 'end' ? 'end' : (scene.wide ? 'wide' : (scene.side || ''));
        document.documentElement.style.setProperty('--art', 'url("' + image.src + '")');
        document.documentElement.style.setProperty('--accent', scene.accent);
        document.documentElement.style.setProperty('--position', scene.side === 'left' ? 'left center' : 'right center');
        if (scene.title) {
          const [top, bottom] = scene.title.split('|');
          const line = document.createElement('span');
          line.textContent = bottom || top;
          document.querySelector('.copy h1').replaceChildren(...(bottom ? [top, document.createElement('br'), line] : [line]));
          document.querySelector('.copy p').textContent = scene.body;
          document.querySelector('.kicker').textContent = scene.label;
          document.querySelector('.progress').replaceChildren(...Array.from({ length }, (_, step) => {
            const bar = document.createElement('i');
            bar.className = step === index ? 'current' : step < index ? 'played' : '';
            return bar;
          }));
        }
        await document.fonts.ready;
        const line = document.querySelector('.copy h1 span')?.getBoundingClientRect();
        const body = document.querySelector('.copy p').getBoundingClientRect();
        return scene.title ? { headingRight: line.right, bodyRight: body.right } : null;
      }, { scene, index, length: scenes.length - 1 });
      if (measurements) {
        const limit = scene.side === 'left' ? 1840 : scene.wide ? 1065 : 1200;
        assert(measurements.headingRight < limit && measurements.bodyRight < limit, scene.id + ' text collides with frame');
      }
      await page.locator('#lettering').evaluate(node => { node.style.visibility = 'hidden'; });
      await page.screenshot({ path: path.join(output, scene.id + '-background.png') });
      await page.locator('#lettering').evaluate(node => { node.style.visibility = ''; });
      await page.locator('#backdrop').evaluate(node => { node.style.visibility = 'hidden'; });
      await page.screenshot({ path: path.join(output, scene.id + '-lettering.png'), omitBackground: true });
      await page.locator('#backdrop').evaluate(node => { node.style.visibility = ''; });
      console.log(scene.id + ' plates ready');
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
