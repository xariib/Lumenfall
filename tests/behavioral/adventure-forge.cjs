'use strict';
// Exercise the production IIFE, save transactions and page markup on a fixed clock.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {app, clone, CLOCK} = require('./comet-expansion-harness.cjs');

const source = fs.readFileSync(path.resolve(__dirname, '../../index.html'), 'utf8');
const marker = "if(document.readyState==='loading'){";
const engine = app(source.replace(marker, marker + `
  window.qa.forgeAdventure = {
    init:ensureAdventureDate, render:adventureForgePage, act:adventureForgeAction,
    stats:adventureStats, name:adventureFormName, cost:adventureFormCost, yield:adventureYield
  };`));
const q = engine.q, forge = q.forgeAdventure;
const data = () => q.get().adventure;
const act = (action, id) => forge.act('craft-' + action, id);
const roster = q.spiritDefs();
const fixture = q.fresh();
fixture.lastSeen = CLOCK;
fixture.questDay = q.day();
fixture.depth = fixture.enemyDepth = fixture.maxDepthEver = 16;
for (const sp of roster) fixture.spirits[sp.id] = 1;
q.set(fixture);
forge.init();

assert.equal(roster.length, 8);
assert.match(forge.render('evolve'), /Blazing Ember/);
assert.match(forge.render('evolve'), /adv-too-low/);
assert.match(forge.render('evolve'), /data-adv="craft-evolve"[^>]+disabled/);
assert.match(forge.render('artifacts'), /data-adv="craft-make"[^>]+disabled/);
act('evolve', 'ember.0');
act('make', 'anvil');
assert.equal(data().forms.ember, 0);
assert.deepEqual(data().artifacts, []);
assert.deepEqual([data().sparks, data().fragments], [0, 0]);

// Failed primary writes must leave the visible form, balances and save slots intact.
data().sparks = 3;
data().fragments = 24;
assert.ok(q.save());
const original = clone(data()), slots = Array.from(engine.storage);
engine.fail(true, true);
act('evolve', 'ember.0');
assert.deepEqual(data(), original);
assert.deepEqual(Array.from(engine.storage), slots);
engine.fail(false, false);

const basePower = q.power('ember'), baseYield = forge.yield(2, ['ember']).bonus;
const names = new Set(), memories = new Set();
const emberNames = ['Ember', 'Blazing Ember', 'Infernal Ember', 'Solar Ember', 'Eternal Ember'];
for (const sp of roster) {
  act('select', sp.id);
  for (const [rank, cost] of [3, 8, 16, 32, 0].entries()) {
    const name = forge.name(sp.id), html = forge.render('evolve');
    assert.ok(html.includes(name));
    names.add(name);
    memories.add(html.match(/<p class="adv-memory">([^<]+)<\/p>/)[1]);
    if (sp.id === 'ember') assert.equal(name, emberNames[rank]);
    assert.equal(forge.cost(sp.id), cost);
    if (!cost) {
      assert.match(html, /adv-forge-complete/);
      assert.doesNotMatch(html, /data-adv="craft-evolve"/);
      data().sparks = 100;
      act('evolve', sp.id + '.4');
      assert.equal(data().sparks, 100);
      assert.equal(data().forms[sp.id], 4);
      continue;
    }
    const before = forge.stats(sp.id);
    data().sparks = cost;
    assert.doesNotMatch(forge.render('evolve'), /data-adv="craft-evolve"[^>]+disabled/);
    act('evolve', sp.id + '.' + rank);
    assert.equal(data().sparks, 0);
    assert.equal(data().forms[sp.id], rank + 1);
    for (const key of ['charge', 'ability', 'passive']) {
      assert.ok(forge.stats(sp.id)[key] > before[key], sp.id + ' gains ' + key);
    }
    data().sparks = 100;
    act('evolve', sp.id + '.' + rank);
    assert.equal(data().sparks, 100, 'reject stale evolution quote');
  }
}
assert.equal(names.size, 40);
assert.equal(memories.size, 40);
assert.equal(q.power('ember'), basePower, 'Rift idle power is independent');
assert.ok(forge.yield(2, ['ember']).bonus > baseYield, 'Expedition bonus reflects evolution');

act('select', 'ember');
const ember = forge.stats('ember'), tide = forge.stats('tide');
act('make', 'bell');
assert.equal(data().fragments, 24, 'bell recipe still locked');
act('make', 'anvil');
act('make', 'anvil');
assert.equal(data().fragments, 21, 'single-copy crafting');
act('equip', 'ember.anvil');
assert.equal(forge.stats('ember').passive, ember.passive * 1.24);
act('select', 'tide');
act('equip', 'tide.anvil');
assert.deepEqual(forge.stats('ember'), ember);
assert.deepEqual(data().equipped, {tide:'anvil'});
act('make', 'star');
act('equip', 'tide.star');
assert.equal(forge.stats('tide').ability, tide.ability * 1.25);
assert.equal(forge.stats('tide').passive, tide.passive);
act('remove', 'tide.anvil');
assert.equal(data().equipped.tide, 'star', 'reject stale unequip');
act('make', 'hourglass');
act('equip', 'tide.hourglass');
assert.equal(forge.stats('tide').charge, tide.charge * 1.18);
act('remove', 'tide.hourglass');
assert.deepEqual(forge.stats('tide'), tide);

assert.match(forge.render('story'), /4 \/ 8 clues/);
data().victories = 3;
data().voyages = 2;
act('solve', 'fire-water-stone');
assert.equal(data().mystery, false, 'all clues required');
data().voyages = 3;
assert.match(forge.render('story'), /8 \/ 8 clues/);
const beforeGuess = clone(data());
act('solve', 'water-fire-stone');
assert.deepEqual(data(), beforeGuess, 'wrong answers are free');
assert.match(forge.render('story'), /try again/);
act('solve', 'fire-water-stone');
assert.equal(data().mystery, true);
assert.match(forge.render('story'), /Recipe unlocked/);
act('make', 'bell');
act('equip', 'tide.bell');
assert.equal(forge.stats('tide').power, 1.16);
assert.equal(data().fragments, 0);
assert.equal(data().artifacts.length, 4);

const earned = clone(data());
q.load();
assert.deepEqual(data(), earned, 'cold load');
assert.deepEqual(q.accept(q.decode(q.export())).adventure, earned, 'backup');
const ascends = q.get().ascendCount;
q.ascend(false);
assert.equal(q.get().ascendCount, ascends + 1);
assert.deepEqual(data(), earned, 'Ascension retains forms, artifacts and story');
console.log('PASS Adventure forms, memories, artifacts, clues, storage rollback, reload, backup and Ascension');
