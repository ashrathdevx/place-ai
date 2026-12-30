import test from 'node:test';
import assert from 'node:assert/strict';
import '../logic-studio/engine.js';
import {registerLessonTraces} from '../logic-studio/lesson-traces.js';
registerLessonTraces(globalThis.LogicEngine);
const {build}=globalThis.LogicEngine;
test('binary search retains real bounds for misses and handles duplicate keys',()=>{
 for(let n=1;n<=12;n++){
  const a=Array.from({length:n},(_,i)=>Math.floor(i/2)-2);
  for(let target=-4;target<=6;target++){
   const t=build('search',a.join(','),String(target));
   let lo=0,hi=n-1;
   for(const f of t.frames){
    if(f.op==='narrow'){
     const mid=(lo+hi)>>1;
     if(a[mid]<target)lo=mid+1;else hi=mid-1;
    }
    assert.deepEqual([f.lo,f.hi],[lo,hi]);
   }
   assert.equal(t.output===-1,!a.includes(target));
   if(t.output!==-1)assert.equal(a[t.output],target);
   assert.equal(t.source[t.frames.at(-1).sourceLine],'return result;');
  }
 }
 assert.throws(()=>build('search','3,1','2'));
 assert.equal(build('search','2','1').frames.find(f=>f.prediction?.question.includes('half')).prediction.answer,'Neither');
});
test('read-only range scans use zero array writes and match brute force',()=>{
 for(const a of [[-8,-4,-9],[0,0],[3,-3,5,1,-2],[7]]){
  const sums=[];
  for(let k=1;k<=a.length;k++){
   const candidates=a.slice(k-1).map((_,i)=>a.slice(i,i+k).reduce((x,y)=>x+y,0));
   sums.push(...candidates);
   const t=build('sliding-window',a.join(','),String(k));
   assert.equal(t.output,Math.max(...candidates));
   assert.equal(t.metrics.writes,0);
  }
  const t=build('kadane',a.join(','));
  assert.equal(t.output,Math.max(...sums));
  assert.equal(t.metrics.writes,0);
 }
});
test('prefix source and pseudocode align independently, including equal writes',()=>{
 const t=build('prefix-sum','0,0,2,-1');
 assert.equal(t.metrics.writes,4);
 assert.deepEqual(t.frames.at(-1).items.map(x=>x.v),[0,0,2,1]);
 for(const f of t.frames.slice(1,-1)){
  assert.match(t.source[f.sourceLine],/sum \+=/);
  assert.match(t.pseudo[f.pseudoLine],/store total/);
 }
 assert.equal(build('array-insert','1,2,3','1,9').metrics.writes,3);
});
