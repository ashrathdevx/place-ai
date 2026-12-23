import test from 'node:test';
import assert from 'node:assert/strict';
import {skylineModel,activityLevel,PALETTES} from '../assets/contribution-skyline.js';
const now=Date.parse('2026-12-23T18:31:00Z'),zone='Asia/Kolkata';
const model=(activity,weeks=52)=>skylineModel({activity,progress:{}},weeks,now,zone);
test('skyline uses real local calendar dates, Monday alignment and zero-filled days',()=>{
 const s=model({},12);assert.equal(s.days.length,84);assert.equal(s.last,'2026-12-24');
 assert.equal(s.total,0);assert.equal(s.active,0);assert.equal(s.busiest,null);assert.ok(s.heights.every(h=>h===.12));
 assert.equal(s.days.at(-1).day,3);assert.ok(s.columns===12||s.columns===13);
});
test('activity skyline totals and busiest day, relative heights, ignores out of range',()=>{
 const s=model({'2026-12-22':{actions:3,seconds:30},'2026-12-23':{actions:11,seconds:200},'2026-12-24':{actions:25,seconds:300},'2024-01-01':{actions:500,seconds:500}},26);
 assert.equal(s.total,39);assert.equal(s.active,3);assert.equal(s.busiest.date,'2026-12-24');assert.equal(s.streak,3);
 assert.equal(s.days.at(-1).seconds,300);assert.equal(s.days.at(-1).level,4);assert.ok(s.heights.at(-1)>s.heights.at(-2));
});
test('ranges and six palettes are valid',()=>{
 assert.equal(model({},52).days.length,364);assert.equal(model({},26).days.length,182);
 assert.deepEqual([0,1,4,12,25].map(activityLevel),[0,1,2,3,4]);
 assert.equal(Object.keys(PALETTES).length,6);for(const p of Object.values(PALETTES))assert.equal(p.tones.length,5);
});
