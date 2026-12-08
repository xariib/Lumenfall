'use strict';
const assert = require('node:assert/strict');

module.exports = function withLegacyEmberPower(source) {
  const adjustment = "  if(sp.id==='ember' && level>75)levelPower=Amount.mul(levelPower,Math.sqrt(20/(20+level-75)));";
  assert.equal(source.split(adjustment).length, 2, 'one Ember adjustment in the historical witness');
  return source.replace(adjustment, '');
};
