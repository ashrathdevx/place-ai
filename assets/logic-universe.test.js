import test from 'node:test';
import assert from 'node:assert/strict';
import {topics,lookup,examples} from './visual-registry.js';
import {trace} from './visual-engine.js';
import {inspectFrame} from './logic-universe.js';
for(const t of topics)test('Universe snapshots: '+t.id,()=>{
  for(const args of [t.defaults,...examples(t).map(x=>x[1])]){
    const frames=trace(t.run,t.parse(...args)), baseline=structuredClone(frames);
    const snapshots=frames.map((_,i)=>inspectFrame(frames,i,t.id));
    for(let i=frames.length-1;i>=0;i--){
      assert.deepEqual(inspectFrame(frames,i,t.id),snapshots[i]);
      assert.deepEqual(snapshots[i].map(c=>c.value),frames[i].values);
    }
    assert.deepEqual(frames,baseline);
  }
});
for(const id of ['insertion','merge','bubble','heap-sort'])test(id+' preserves distinct origins',()=>{
  const t=lookup(id);
  for(const a of [[2,-1,2,0],[-1], [5,5,5],[4,3,2,1]]){
    const f=trace(t.run,t.parse(a.join(','))).at(-1);
    assert.deepEqual(f.values,a.toSorted((x,y)=>x-y));
    assert.deepEqual(f.ids.map(i=>a[i]),f.values);
    assert.equal(new Set(f.ids).size,a.length);
  }
});
test('insertion and deletion identify the copied slot even with duplicate values',()=>{
  for(const id of ['array-insert','array-delete']){
    const t=lookup(id);
    const frames=trace(t.run,t.parse('8,8,8,8',id==='array-insert'?'1,8':'1'));
    for(const [k,f] of frames.entries())if(f.label==='Write'){
      const i=f.active[0];
      assert.equal(inspectFrame(frames,k,id)[i].from,i+(id==='array-delete'?1:-1));
    }
  }
});
