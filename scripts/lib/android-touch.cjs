'use strict';
const assert = require('node:assert/strict');

// Native input uses screen pixels; CDP geometry uses WebView CSS coordinates.
// Measure the origin with trusted touches on inert text, not a guessed inset.
function transformFromProbes(probes, scale) {
  assert(Number.isFinite(scale) && scale > 0, 'Valid native/CSS scale');
  assert.equal(probes.length, 2, 'Two independent native probes required');
  const offsets = probes.map(({native, event}) => {
    assert.equal(event.trusted, true, 'Native calibration must be trusted');
    assert.equal(event.type, 'pointerdown');
    assert.equal(event.interactive, false, 'Calibration must touch inert content');
    for (const n of [native.x, native.y, event.x, event.y]) assert(Number.isFinite(n));
    return {x: native.x - event.x * scale, y: native.y - event.y * scale};
  });
  assert(Math.abs(probes[0].native.x - probes[1].native.x) >= 20 * scale);
  assert(Math.abs(probes[0].native.y - probes[1].native.y) >= 20 * scale);
  assert(Math.abs(offsets[0].x - offsets[1].x) <= 1, 'Stable WebView X origin');
  assert(Math.abs(offsets[0].y - offsets[1].y) <= 1, 'Stable WebView Y origin');
  return {scale, x: (offsets[0].x + offsets[1].x) / 2, y: (offsets[0].y + offsets[1].y) / 2};
}

function nativePoint(transform, point) {
  assert(Number.isFinite(point.x) && Number.isFinite(point.y));
  return {x: Math.round(transform.x + point.x * transform.scale), y: Math.round(transform.y + point.y * transform.scale)};
}

function requireCenteredPointer(events, point, target) {
  const down = events.find(e => e.type === 'pointerdown' && e.trusted && e.target === target);
  assert(down, 'Trusted native pointer reaches ' + target);
  assert(Math.abs(down.x - point.x) <= 1 && Math.abs(down.y - point.y) <= 1,
    'Native pointer reaches CSS center: ' + JSON.stringify({expected: point, actual: down}));
  assert(events.some(e => e.type === 'click' && e.trusted && e.target === target), 'Trusted native click reaches ' + target);
}

async function settleMenuLayout(page) {
  await page.evaluate(`(async () => {
    const panel = document.querySelector('.tab-panel.active');
    const tab = document.querySelector('nav.tabbar .active');
    const animations = [];
    if (panel && panel.getAnimations) animations.push(...panel.getAnimations());
    if (tab && tab.getAnimations) animations.push(...tab.getAnimations({subtree:true}));
    const finite = animations.filter(a => Number.isFinite(a.effect.getTiming().iterations));
    await Promise.all(finite.map(a => a.finished.catch(() => {})));
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  })()`);
}

async function tapInstalledControl(page, transform, selector, sendTap) {
  await settleMenuLayout(page);
  const point = await page.evaluate(`(async () => {
    const selector = ${JSON.stringify(selector)};
    document.querySelector(selector).scrollIntoView({block:'center'});
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const element = document.querySelector(selector), rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    window.installedControlInput = new Promise(resolve => {
      const events = [];
      function finish() {
        clearTimeout(deadline);
        window.removeEventListener('pointerdown', record, true);
        window.removeEventListener('click', record, true);
        resolve(events);
      }
      function record(e) {
        const target = e.target.closest(selector) ? selector : (e.target.id || e.target.tagName);
        events.push({type:e.type, trusted:e.isTrusted, target, x:e.clientX, y:e.clientY});
        if (e.type === 'click' && e.isTrusted) finish();
      }
      const deadline = setTimeout(finish, 5000);
      window.addEventListener('pointerdown', record, true);
      window.addEventListener('click', record, true);
    });
    return {x, y, width:rect.width, height:rect.height, disabled:element.disabled,
      hit:element.contains(document.elementFromPoint(x, y))};
  })()`);
  assert(point.width >= 44 && point.height >= 44 && point.hit && !point.disabled,
    'Installed control receives touch ' + selector + ' ' + JSON.stringify(point));
  await sendTap(nativePoint(transform, point));
  requireCenteredPointer(await page.evaluate('window.installedControlInput'), point, selector);
  await settleMenuLayout(page);
  return point;
}

module.exports = {transformFromProbes, nativePoint, requireCenteredPointer, settleMenuLayout, tapInstalledControl};
