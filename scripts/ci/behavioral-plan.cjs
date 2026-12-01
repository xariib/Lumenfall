'use strict';
const assert=require('node:assert/strict');
const isolated='offline-catchup-core';
const mainShardNames = Object.freeze(['main-1', 'main-2', 'main-3', 'main-4']);
function verify(scenarios,groups){
 assert.deepEqual(Object.keys(groups).sort(),['main','offline']);
 assert(Array.isArray(groups.main)&&Array.isArray(groups.offline));
 assert.deepEqual(groups.offline,[isolated],'long offline case remains mandatory');
 const actual=groups.main.concat(groups.offline);
 assert.equal(new Set(actual).size,actual.length,'no duplicate cases');
 assert.deepEqual(actual.slice().sort(),Object.keys(scenarios).sort(),'every default case exactly once');
 return groups;
}
function plan(scenarios){
 assert(Object.hasOwn(scenarios,isolated),'required offline case exists');
 return verify(scenarios,{main:Object.keys(scenarios).filter(name=>name!==isolated),offline:[isolated]});
}
function shardMain(main){
 assert(main.length >= mainShardNames.length, 'each main shard must run cases');
 // Spread neighboring scenarios across runners while keeping their order within each shard.
 return Object.fromEntries(mainShardNames.map((name, shard) => [
  name, main.filter((_, index) => index % mainShardNames.length === shard)
 ]));
}
function select(scenarios,group){
 const groups=plan(scenarios);
 const choices = Object.hasOwn(groups, group) ? groups : shardMain(groups.main);
 assert(Object.hasOwn(choices, group), 'unknown CI group');
 return Object.fromEntries(choices[group].map(name=>[name,scenarios[name]]));
}
module.exports={plan,verify,select,shardMain,mainShardNames};
