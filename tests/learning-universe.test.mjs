import test from 'node:test';
import assert from 'node:assert/strict';
import {createLearningStore,cleanSnapshot,TRACE_VERSION,conceptStatus,summary,recommendations,dayKey,daysEnding,entryURL,activeClock,CONCEPTS,WORLDS,CONNECTIONS} from '../assets/learning-universe.js';
const memory=()=>{let m=new Map;return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}};
const fixture=()=>({kind:'studio',version:TRACE_VERSION,concept:'sort',mode:'learn',input:'18, 7, 4',extra:'',label:'Bubble sort',indices:[4],lengths:[12],visited:[[0,1,2,3,4]],speed:1});
test('all 43 cinematic concepts are uniquely organized and connections are valid',()=>{
 assert.equal(Object.keys(CONCEPTS).length,43);assert.equal(new Set(WORLDS.flatMap(w=>w.concepts)).size,43);assert.deepEqual(WORLDS.flatMap(w=>w.concepts).sort(),Object.keys(CONCEPTS).sort());
 for(const [a,b,why] of CONNECTIONS){assert.ok(WORLDS.find(w=>w.id===a));assert.ok(WORLDS.find(w=>w.id===b));assert.ok(why);}
});
test('notebook supports create, edit, duplicate, reopen and delete while preserving exact executed config',()=>{
 const storage=memory(),s=createLearningStore(storage),a=s.saveExample(fixture(),{title:'Test',notes:'compare 18 and 7'});
 assert.ok(a);const reopened=createLearningStore(storage).find(a.id);assert.equal(reopened.snapshot.input,'18, 7, 4');assert.deepEqual(reopened.snapshot.indices,[4]);assert.deepEqual(reopened.snapshot.visited,[[0,1,2,3,4]]);
 const edited=s.saveExample(reopened.snapshot,{id:a.id,title:'Updated',notes:'Note 2'});assert.equal(edited.id,a.id);assert.equal(s.read().examples.length,1);
 const copy=s.saveExample(edited.snapshot,{title:'Copy',notes:edited.notes});assert.notEqual(copy.id,a.id);assert.equal(s.read().examples.length,2);
 assert.match(entryURL(edited),/topic=bubble&saved=/);assert.equal(s.removeExample(a.id),true);assert.equal(s.find(a.id),null);
});
test('comparison and supported custom code capture safely, invalid concept is rejected',()=>{
 const c=cleanSnapshot({...fixture(),mode:'compare',second:'selection',indices:[3,4],lengths:[12,14],inspect:1});assert.equal(c.second,'selection');assert.deepEqual(c.indices,[3,4]);
 const u=cleanSnapshot({...fixture(),mode:'code',code:'int a[]={3,1};'});assert.equal(u.code,'int a[]={3,1};');assert.equal(cleanSnapshot({...fixture(),concept:'evil'}),null);
});
test('classic comparison, parameters, format, exact index and route round trip',()=>{
 const classic=cleanSnapshot({kind:'classic',version:1,topic:'bubble',label:'Classic bubble',args:['5, 1',null],style:'midnight',language:'cpp',compare:'insertion',independent:true,indices:[2,1],lengths:[5,6]});
 assert.deepEqual(classic.args,['5, 1',null]);assert.equal(classic.compare,'insertion');assert.equal(classic.independent,true);assert.match(entryURL({snapshot:classic,id:'x'}),/topic=bubble&view=classic&saved=x/);
});
test('mastery requires completion and a sufficient observed check; a weaker check or old assessment triggers revision',()=>{
 let now=Date.parse('2026-12-21T10:00:00Z');const store=createLearningStore(memory(),{now:()=>now,zone:()=> 'Asia/Kolkata'});
 assert.equal(conceptStatus(store.read().progress.sort,now),'new');
 store.recordSession('s',fixture());assert.equal(conceptStatus(store.read().progress.sort,now),'learning');
 store.check('sort',4,4);assert.equal(conceptStatus(store.read().progress.sort,now),'learning');
 store.recordSession('s',fixture(),{completed:true});assert.equal(conceptStatus(store.read().progress.sort,now),'mastered');
 now+=8*86400000;assert.equal(conceptStatus(store.read().progress.sort,now),'revision');assert.equal(recommendations(store.read(),now)[0].key,'sort');
 store.check('sort',2,4);assert.equal(conceptStatus(store.read().progress.sort,now),'revision');
 store.check('sort',4,4);assert.equal(conceptStatus(store.read().progress.sort,now),'mastered');
});
test('activity day uses requested timezone, session updates deduplicate replay records, caps interval and streak',()=>{
 let now=Date.parse('2026-12-20T19:00:00Z');const store=createLearningStore(memory(),{now:()=>now,zone:()=> 'Asia/Kolkata'});
 assert.equal(dayKey(now,'Asia/Kolkata'),'2026-12-21');
 store.recordSession('s',fixture(),{seconds:90});store.recordSession('s',fixture(),{seconds:12});
 assert.equal(store.read().sessions.length,1);assert.equal(store.read().activity['2026-12-21'].seconds,57);assert.equal(summary(store.read(),now,'Asia/Kolkata').streak,1);
 now+=86400000;store.recordSession('t',fixture(),{seconds:2});assert.equal(summary(store.read(),now,'Asia/Kolkata').streak,2);
 assert.deepEqual(daysEnding(2,now,'Asia/Kolkata'),['2026-12-21','2026-12-22']);
});
test('custom-code sessions never masquerade as curated concept mastery',()=>{
 const store=createLearningStore(memory());store.recordSession('s',{...fixture(),mode:'code',code:'int a=1;'}, {completed:true});assert.deepEqual(store.read().progress,{});
});
test('storage failure never reports success; malformed data is handled safely',()=>{
 const store=createLearningStore({getItem:()=>'{broken',setItem:()=>{throw Error('quota')}});
 assert.deepEqual(store.read().examples,[]);assert.equal(store.saveExample(fixture(),{title:'No save'}),null);
});
test('active time ignores background and long idle intervals',()=>{
 let now=0,active=true;const sample=activeClock(()=>now,()=>active);now=1200;assert.equal(sample(),1);now=100000;assert.equal(sample(),0);active=false;now+=2000;assert.equal(sample(),0);
});
test('all curated simulation quizzes have sufficient valid questions for mastery', async()=>{
 await import('../logic-studio/engine.js');await import('../logic-studio/coach.js');
 const {registerLessonTraces}=await import('../logic-studio/lesson-traces.js');registerLessonTraces(globalThis.LogicEngine);
 const {C,build}=globalThis.LogicEngine;
 for(const [key,c] of Object.entries(C)){
   const q=globalThis.LogicCoach.makeQuiz(build(key,c.input,c.extra));
   assert.ok(q.length>=3,key+' needs at least 3 questions');assert.ok(q.every(x=>x.options.includes(x.answer)));
 }
});
test('notebook capacity rejects new entries rather than silently removing old notes',()=>{
 const store=createLearningStore(memory());for(let i=0;i<40;i++)assert.ok(store.saveExample(fixture(),{title:'Sample '+i}));
 assert.equal(store.saveExample(fixture(),{title:'Overflow'}),null);assert.equal(store.read().examples.length,40);
});
