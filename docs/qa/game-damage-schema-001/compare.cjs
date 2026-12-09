'use strict';

// Run from the repository root with Node 20+ and the three Git objects available.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { app } = require('../../../tests/behavioral/forge-expansion-harness.cjs');
const { world } = require('../../../tests/behavioral/team-progression.cjs');

const sources = {
  original: 'b14e4552bc6af96b47e00c3604608f8cfda13dff',
  android: '9da2589b94a06efdebaf2d5c417b9757c429bc71',
  integrated: 'df9befcd51ab089c715ef4e027da371f912ef200'
};
function gameSource(rev) {
  return execFileSync('git', ['show', rev + ':index.html'], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
}
const games = Object.fromEntries(Object.entries(sources).map(([name, rev]) => {
  const html = gameSource(rev);
  return [name, name === 'integrated' ? world(html).q : app(html).q];
}));
const game = games.integrated;
const ids = Object.keys(game.fresh().spirits);
const weights = { tide: .73, stone: 1, gale: .82, thorn: .82, void: 1.05, aurora: .82, titan: 1.14 };
const maturePrice = { gale: 1.25, thorn: 1.25, void: 1.5, aurora: 1.5, titan: 2 };
const designWeight = (id, level) => id === 'ember' ? .8 * (200 / (level + 199)) ** .75 : weights[id];
const designPower = (id, level) => 100 * level * (level + 99) / (100 * 199) * designWeight(id, level);

function passive(q, id, level) {
  const save = q.fresh();
  save.depth = save.enemyDepth = 101;
  save.maxDepthEver = 101;
  save.activeParty = [id];
  save.spirits[id] = level;
  q.set(save);
  const value = q.chip(id, 1);
  assert.equal(q.passive(101), value);
  assert.equal(value, q.power(id));
  return value;
}

const lines = [];
function heading(name) { lines.push('## ' + name, ''); }
function table(headers, rows) {
  lines.push('| ' + headers.join(' | ') + ' |', '| ' + headers.map(() => '---:').join(' | ') + ' |');
  for (const row of rows) lines.push('| ' + row.join(' | ') + ' |');
  lines.push('');
}
const numbers = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const displayNames = ids.map(id => game.sp(id).shortName);
const levels = Array.from({ length: 16 }, (_, i) => 65 + i);
lines.push('# Same-upgrade damage comparison', '', 'All production tables use one Common Wisp in a regular Rift, with zero paid ranks, Bonds and Support buffs. Each cell is actual passive damage per second rounded once for display. Other Wisps can be inspected with the same setup even before their recruitment gate. The design table uses a relative scale.', '');
for (const [key, name] of [['original', 'Before level-70 smoothing'], ['android', 'Android 0.2.216'], ['integrated', 'Integrated Ember and Titan updates']]) {
  heading(name);
  lines.push('Production game source [' + sources[key].slice(0, 8) + '](https://github.com/xariib/Lumenfall/blob/' + sources[key] + '/index.html).', '');
  table(['Level', ...displayNames], levels.map(level => [level, ...ids.map(id => numbers.format(passive(games[key], id, level)))]));
}

heading('Proposed level curve');
lines.push('Stone at Lv. 100 is 100 units. Each column uses the same fixed-upgrade convention. These are design units. Applying the same display multiplier to every row leaves every percentage gain unchanged.', '');
table(['Level', ...displayNames], [1, 25, ...levels, 95, 96, 100, 300, 1000, 10000].map(level =>
  [level, ...ids.map(id => designPower(id, level).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}))]));

heading('One Empower');
lines.push('Percentage change in personal passive DPS. The same own-Power change feeds damaging abilities at fixed ability upgrades and cadence.', '');
for (const [name, power] of [['Integrated', (id, level) => game.power(id, level)], ['Proposed', designPower]]) {
  lines.push('**' + name + '**', '');
  table(['Purchase', ...displayNames], [2, 25, 65, 70, 71, 76, 80, 95, 96, 101, 301, 1001, 10000].map(level =>
    [(level - 1) + ' → ' + level, ...ids.map(id => (100 * (power(id, level) / power(id, level - 1) - 1)).toFixed(2) + '%')]));
}

// Quotes come from already recruited Lv. 1 with no discounts. The probe varies
// only the current level in the harness, without buying or granting resources.
const quotes = {};
for (const id of ids) {
  game.set(game.fresh());
  const save = game.get();
  quotes[id] = [];
  for (let level = 1; level <= 1000; level++) {
    save.spirits[id] = level;
    quotes[id][level] = Number(game.empowerCost(id));
  }
}
function designQuote(id, level) {
  if (!maturePrice[id] || level <= 25) return quotes[id][level];
  const stone = quotes.stone;
  const introductory = quotes[id][25] * (stone[level] / stone[25]) ** .2;
  return Math.round(Math.max(introductory, maturePrice[id] * stone[level]));
}
function affordableLevel(id, budget, quote) {
  let spent = 0;
  for (let level = 1; level < 1000; level++) {
    const price = quote(id, level);
    if (spent + price > budget) return level;
    spent += price;
  }
  throw Error('Quote range too short for ' + budget);
}
heading('Levels the same Empower budget buys');
lines.push('Each Wisp independently receives the full amount, starting already recruited at Lv. 1. Each cell gives current level → design level. No recruitment, discounts, income, permanent upgrades or shared wallet. Large amounts are approximate. The model keeps each original quote through Lv. 25.', '');
const budgets = [1e9, 1e15, 1e18, 1e24, 1e30];
table(['Lumen per Wisp', ...displayNames], budgets.map(budget => [budget.toExponential(0), ...ids.map(id =>
  affordableLevel(id, budget, (w, l) => quotes[w][l]) + ' → ' + affordableLevel(id, budget, designQuote))]));
heading('Damage at equal Empower spend');
lines.push('Stone at its affordable level is 100 in each case. Each cell gives current → design personal passive DPS relative to Stone. This includes both the respective damage curve and the respective level prices.', '');
table(['Lumen per Wisp', ...displayNames], budgets.map(budget => {
  const current = {}, proposed = {};
  for (const id of ids) {
    current[id] = game.power(id, affordableLevel(id, budget, (w, l) => quotes[w][l]));
    proposed[id] = designPower(id, affordableLevel(id, budget, designQuote));
  }
  return [budget.toExponential(0), ...ids.map(id => (100 * current[id] / current.stone).toFixed(1) + ' → ' + (100 * proposed[id] / proposed.stone).toFixed(1))];
}));

for (let level = 1; level <= 10000; level++) {
  assert(designPower('stone', level) > designPower('ember', level));
  for (const id of ids) {
    if (id !== 'titan') assert(designPower('titan', level) > designPower(id, level));
    if (level > 1) assert(designPower(id, level) > designPower(id, level - 1));
  }
}
for (const id of ids) {
  for (let level = 2; level <= 1000; level++) assert(designQuote(id, level) >= designQuote(id, level - 1));
}

// Use the game's per-member passive/cast rates at matched investment. Scaling
// each member's own Power scales both terms equally. Shared effects and taps
// have their own ledger entries and do not belong in personal Wisp shares.
const late = game.fresh();
late.maxDepthEver = 51150;
late.ascendCount = 50;
late.longStudyLevels.wispascend = 200;
late.achieved.autotap = true;
for (const id of ids) {
  late.spirits[id] = 10000;
  late.heroRarity[id] = 5;
  late.wispMastery[id] = 0;
  late.wispModules[id] = 20;
  late.wispUltimate[id] = true;
}
for (const def of game.defs()) if (Number.isInteger(def.levelCap)) late.research[def.id] = def.levelCap;
const sampleParties = [
  ['gale', 'titan', 'void', 'thorn', 'tide'],
  ['ember', 'stone', 'titan', 'void', 'thorn'],
  ['titan', 'ember', 'tide', 'gale', 'aurora']
];
function partyShares(party, depth) {
  late.depth = late.enemyDepth = depth;
  late.activeParty = party;
  game.set(late);
  assert.deepEqual(game.get().activeParty, party);
  const rows = game.endless.roles(depth).rows.filter(row => row.active);
  const current = {}, proposed = {};
  for (const row of rows) {
    current[row.id] = row.passiveDps + row.abilityDps;
    proposed[row.id] = current[row.id] / game.power(row.id) * designPower(row.id, 10000);
  }
  function fractions(damage) {
    const total = Object.values(damage).reduce((a, b) => a + b, 0);
    return Object.fromEntries(party.map(id => [id, 100 * damage[id] / total]));
  }
  return [fractions(current), fractions(proposed)];
}
heading('Five-Wisp personal damage');
lines.push('Lv. 10,000, Mythic, Mastery 0, Ability 20, all Ultimates, capped Forge, Wisp Ascendancy 200, Auto-Tap on, Support Endurance 0. Equal Mastery ranks multiply each Wisp’s passive and cast damage by the same factor. Shares count each member’s own passive and cast damage before shared buffs and Bonds. The game supplies charge rates, including the first-slot effect. Guardian Tap, currencies and prevented regeneration are outside this denominator. The proposed curve rescales each Wisp’s own Power at the same investment.', '');
const pair = (shares, id) => shares.map(values => values[id].toFixed(2) + '%').join(' → ');
table(['Party in slot order', 'Rift', 'Titan current → proposed', 'Ember current → proposed'], sampleParties.map((party, index) => {
  const depth = [51140, 51130, 51140][index];
  const shares = partyShares(party, depth);
  return [party.join(', '), depth, pair(shares, 'titan'), party.includes('ember') ? pair(shares, 'ember') : '—'];
}));
const extremes = [];
for (const depth of [51129, 51130, 51140, 51150]) {
  const samples = [];
  for (let mask = 1; mask < 2 ** ids.length; mask++) {
    const party = ids.filter((id, i) => mask & (1 << i));
    if (party.length !== 5 || !party.includes('titan')) continue;
    for (const first of party) {
      const order = [first, ...party.filter(id => id !== first)];
      const [, proposed] = partyShares(order, depth);
      samples.push(proposed.titan);
    }
  }
  assert.equal(samples.length, 175);
  extremes.push([depth, samples.length, Math.min(...samples).toFixed(2) + '%', Math.max(...samples).toFixed(2) + '%']);
}
lines.push('Every five-Wisp roster containing Titan, with each member taking a turn in the first slot and the remaining members in recruitment order. The range is specific to the investment above.', '');
table(['Rift', 'Formations and first slots', 'Lowest proposed Titan share', 'Highest proposed Titan share'], extremes);

late.research = { ...game.fresh().research };
const focusedUpgrades = ['arcanecal', 'arcanetempering', 'tapconduit', 'relay', 'sustainedchannel', 'fracturekey', 'charge'];
for (const id of focusedUpgrades) {
  late.research[id] = game.node(id).levelCap;
}
const specialists = sampleParties[2];
const focused = partyShares(specialists, 51140);
lines.push('An ability-focused comparison fields Titan first with Ember, Tide, Gale and Aurora on Fractured Core. The capped Forge upgrades are ' + focusedUpgrades.map(id => game.node(id).name).join(', ') + '. This fixture has Wisp Ascendancy 200 and zero Mastery. At matched personal investment, Titan’s share is ' + pair(focused, 'titan') + ' (current → design).', '');

// Keep Stone's absolute Lv. 10,000 Power fixed for this single-level matchup.
// The production estimator then recalculates charge, buffs, Bonds and taps for
// both formations with the proposed relative Power of each member.
const ratios = Object.fromEntries(ids.map(id => [id, designWeight(id, 10000) * game.power('stone') / game.power(id)]));
const marker = "if(document.readyState==='loading'){";
const source = gameSource(sources.integrated);
assert.equal(source.split(marker).length, 2);
const measure = app(source.replace(marker, `var schemaOriginalPower=wispPower, schemaRatios=${JSON.stringify(ratios)};
  wispPower=function(sp,level){
    if(level && level!==10000)throw Error('Expected matched level 10000');
    return Amount.mul(schemaOriginalPower(sp,level),schemaRatios[sp.id]);
  };` + marker)).q;
measure.set(late);
const teamDps = measure.sustained(51140);
for (const id of specialists) assert(Math.abs(measure.power(id) / measure.power('stone') - designWeight(id, 10000)) < 1e-10);
measure.set({ ...late, activeParty: ['titan'] });
const soloDps = measure.sustained(51140);
assert(teamDps > soloDps);
lines.push('With the proposed relative Power, the production sustained estimator gives the full ability-focused formation ' + (teamDps / soloDps).toFixed(2) + '× solo Titan’s damage, including Bonds, Support, charge and Auto-Tap. Both use the same Titan, upgrades and enemy. This estimates damage before boss regeneration.', '');
process.stdout.write(lines.join('\n'));
