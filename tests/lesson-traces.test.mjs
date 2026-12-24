import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonTraceKeys,registerLessonTraces,buildLessonTrace} from '../logic-studio/lesson-traces.js';
import {lookup,topics} from '../assets/visual-registry.js';
import {trace} from '../assets/visual-engine.js';
import {cleanSnapshot,CONCEPTS,entryURL,createLearningStore} from '../assets/learning-universe.js';
await import('../logic-studio/engine.js');
await import('../logic-studio/renderer.js');
await import('../logic-studio/coach.js');
registerLessonTraces(globalThis.LogicEngine);
const {C,build}=globalThis.LogicEngine;
test('all additional lesson traces preserve the exact existing step messages and source mappings',()=>{
 assert.equal(lessonTraceKeys.length,21);
 for(const key of lessonTraceKeys){
  const entry=C[key],topic=lookup(key==='object-lifetime'?'memory':key),legacy=trace(topic.run,topic.parse(...topic.defaults)),t=build(key,entry.input,entry.extra);
  assert.equal(t.frames.length,legacy.length,key);
  assert.equal(t.frames[0].op,'start',key);assert.equal(t.frames.at(-1).op,'complete',key);
  assert.deepEqual(t.frames.map(f=>f.message),legacy.map(f=>f.message),key);
  assert.ok(t.frames.every(f=>f.sourceLine>=0&&f.sourceLine<t.source.length&&f.pseudoLine>=0&&f.pseudoLine<t.pseudo.length),key);
  assert.ok(t.frames.every(f=>f.active.every(id=>f.items.some(item=>item.id===id))),key);
  assert.equal(t.frames.at(-1).metrics.operations,legacy.at(-1).count,key);
  const q=LogicCoach.makeQuiz(t);assert.ok(q.length>=3&&q.every(x=>x.options.includes(x.answer)),key);
  assert.ok(cleanSnapshot({kind:'studio',concept:key,mode:'learn',version:1,input:entry.input,extra:entry.extra,indices:[1],lengths:[t.frames.length]}),key);
 }
});
test('custom inputs produce the correct result and maintain boundaries',()=>{
 const values=(k,input,extra)=>buildLessonTrace(k,input,extra).frames.at(-1).items.map(i=>i.v);
 assert.deepEqual(values('array-insert','2, 8','1, 6'),[2,6,8]);
 assert.deepEqual(values('array-delete','2, 8','0'),[8]);
 assert.deepEqual(values('prefix-sum','2, -3, 9',''),[2,-1,8]);
 assert.deepEqual(values('heap-sort','-2, 3, -2, 0',''),[-2,-2,0,3]);
 assert.equal(build('indexing','7, 2','1').output,2);
 assert.equal(build('indexing','7, 2','8').output,'invalid');
 assert.equal(build('sliding-window','-5,-2,-3','2').output,-5);
 assert.equal(build('kadane','-5,-2,-3','').output,-2);
 assert.equal(build('postfix','7 2 /','').output,3.5);
 assert.equal(build('combinations','8, 2','').output,28);
 assert.equal(build('hourglass','-1,-1,-1;-1,-1,-1;-1,-1,-1','').output,-7);
 assert.deepEqual(values('matrix-traversal','1,2;3,4',''),[1,2,3,4]);
 assert.deepEqual(build('list-reversal','7,8,9','').frames.at(-1).links,[[1,0],[2,1]]);
 assert.deepEqual(values('adjacency','A>B B-C','A'),[0,1,0,0,0,1,0,1,0]);
 assert.throws(()=>build('matrix-search','2,1;3,4','3'));
 assert.throws(()=>build('postfix','1 0 /',''));
 assert.throws(()=>build('array-insert','2,8','9,1'));
});
test('all new scene types render every frame without invalid geometry',()=>{
 const gradient={addColorStop(){}};
 const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,measureText:s=>({width:String(s).length*7})},{get:(o,k)=>k in o?o[k]:(...args)=>{for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n),'Nonfinite '+String(k));},set:(o,k,v)=>(o[k]=v,true)});
 const canvas={width:0,height:0,getContext:()=>ctx,getBoundingClientRect:()=>({width:690,height:420})};
 for(const key of lessonTraceKeys){const c=C[key],t=build(key,c.input,c.extra);for(let i=0;i<t.frames.length;i++)LogicRenderer.render(canvas,t.view,t.frames[i],t.frames[i-1]||null,.6);}
});
test('all 43 curriculum entries agree with registered scenes and classic storage is preserved',()=>{
 assert.deepEqual(Object.keys(C).sort(),Object.keys(CONCEPTS).sort());
 let data=null;const store=createLearningStore({getItem:()=>data,setItem:(_,v)=>{data=v}});
 const s={kind:'classic',topic:'memory',args:['12,42',null],version:1,label:'lifetime',indices:[1],lengths:[5]};
 store.recordSession('classic',s);assert.ok(store.read().progress['object-lifetime']);assert.equal(store.read().progress.memory,undefined);
 assert.match(entryURL({snapshot:s,id:'test'}),/topic=memory&view=classic/);
});
