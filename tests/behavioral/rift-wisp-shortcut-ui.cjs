'use strict';

module.exports = async function checkRiftWispShortcut({send, ev, ok}) {
  const activePanel = "document.querySelector('.tab-panel.active').id";
  const back = '[data-wisp-back]';
  const card = id => `[data-rift-wisp="${id}"]`;

  async function tap(selector) {
    const point = await ev(`(async () => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const rect = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
      return {x:rect.left + rect.width / 2, y:rect.top + rect.height / 2};
    })()`);
    await send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[point]});
    await send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
  }

  async function key(key, code, windowsVirtualKeyCode) {
    for (const type of ['keyDown', 'keyUp']) {
      const text = type === 'keyDown' ? {Enter:'\r', Space:' '}[code] : undefined;
      await send('Input.dispatchKeyEvent', {type, key, code, windowsVirtualKeyCode, text});
    }
  }

  async function checkManager(id, returnTo) {
    const result = await ev(`(() => {
      const visible = Array.from(document.querySelectorAll('[data-wisp-card]')).filter(n => n.getClientRects().length);
      const back = document.querySelector('${back}');
      return [${activePanel}, visible.map(n => n.dataset.wispCard).join(), back && back.getAttribute('aria-label'), document.activeElement === back];
    })()`);
    ok(result.join('|') === ['tab-spirits', id, 'Back to ' + returnTo, true].join('|'), 'opens only ' + id + ' upgrades and focuses Back to ' + returnTo + ' (observed ' + result.join('|') + ')');
  }

  async function checkRiftReturn(id) {
    ok(await ev(activePanel) === 'tab-battle', 'Back returns to the Rift');
    ok(await ev(`document.activeElement.matches('${card(id)} button')`), 'focus returns to the ' + id + ' Rift card');
  }

  await send('Emulation.setDeviceMetricsOverride', {width:320, height:520, deviceScaleFactor:1, mobile:true});
  await ev(`roleQa.set(roleQa.fresh()); roleQa.render(); document.querySelector('[data-tab=battle]').click()`);
  const before = await ev('JSON.stringify(roleQa.get())');
  await tap(card('ember') + ' .wisp-portrait');
  await checkManager('ember', 'Rift');
  ok(await ev('JSON.stringify(roleQa.get())') === before, 'opening level-zero Ember leaves purchases, combat and save state intact');
  await tap(back);
  await checkRiftReturn('ember');
  ok(await ev("getComputedStyle(document.activeElement).outlineStyle") === 'none', 'touch return leaves no focus outline');
  await tap('#enemy-stage');
  ok(await ev('roleQa.get().totalTaps') === JSON.parse(before).totalTaps + 1, 'a neighboring enemy tap still attacks once');

  await ev(`(() => {
    const s = roleQa.fresh(); s.maxDepthEver = 250;
    const ids = ['void','tide','stone','ember','aurora']; ids.forEach(id => s.spirits[id] = 2);
    s.formationPresets.push = s.formationPresets.farm = s.activeParty = ids;
    roleQa.set(s); roleQa.render();
  })()`);
  const order = await ev("Array.from(document.querySelectorAll('[data-rift-wisp]'), n => n.dataset.riftWisp)");
  ok(order.length === 5 && order.join() !== (await ev('roleQa.get().activeParty')).join(), 'Bond partners reorder the displayed formation');
  for (const id of order) {
    const button = await ev(`document.querySelector('${card(id)} button')?.getAttribute('aria-label')`);
    ok(button && button.toLowerCase().includes(id) && /upgrades/i.test(button), id + ' has a named upgrade button');
    await tap(card(id) + ' .rift-wisp-name');
    await checkManager(id, 'Rift');
    await tap(back);
    await checkRiftReturn(id);
  }
  for (const [press, code, vk] of [['Enter','Enter',13], [' ','Space',32]]) {
    await ev(`document.querySelector('${card('tide')} button').focus()`);
    await key(press, code, vk);
    await checkManager('tide', 'Rift');
    await key('Escape', 'Escape', 27);
    await checkRiftReturn('tide');
    ok(await ev("getComputedStyle(document.activeElement).outlineStyle") !== 'none', 'keyboard return has a visible focus indicator');
  }

  await tap(card('aurora'));
  await ev("roleQa.evaluate(\"toggleActive('aurora')\")");
  ok(await ev("roleQa.evaluate('handleGameBack()')"), 'system Back handles the Rift shortcut');
  ok(await ev(activePanel) === 'tab-battle' && await ev("document.activeElement.id === 'nav-battle'"), 'Back focuses the Rift tab when its Wisp has been benched');

  await tap(card('stone'));
  await ev("document.querySelector('[data-tab=workshop]').click(); document.querySelector('[data-tab=spirits]').click()");
  ok(await ev(`!document.querySelector('${back}')`), 'navigating away from a Rift shortcut leaves the roster available');
  await ev("document.querySelector('[data-wisp-details=tide]').click()");
  await checkManager('tide', 'Wisps');
  ok(await ev("roleQa.evaluate('handleGameBack()')"), 'system Back handles the roster route');
  ok(await ev("document.activeElement.matches('[data-wisp-details=tide]')"), 'roster return restores its own trigger');
};
