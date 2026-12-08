import test from 'node:test';
import assert from 'node:assert/strict';
import {trace} from './visual-engine.js';
import {teaching} from './visual-lessons.js';
import {topics,lessonTopics,lookup,examples,compareOptions} from './visual-registry.js';

const run=(id,a,b)=>{const t=lookup(id);return trace(t.run,t.parse(a,b));};
const last=(...args)=>run(...args).at(-1);
test('every registered topic and example has bounded reproducible snapshots',()=>{
  assert.equal(new Set(topics.map(t=>t.id)).size,topics.length);
  assert.equal(Object.keys(lessonTopics).length,16);
  for(const t of topics){
    assert.equal(teaching[t.id]?.length,4,t.id);
    for(const [,args] of examples(t)){
      const first=run(t.id,...args);
      assert.deepEqual(first,run(t.id,...args));
      assert.ok(first.length>=2&&first.length<2500,t.id);
      assert.equal(first[0].label,'Ready',t.id);
      assert.equal(first.at(-1).label,'Done',t.id);
      assert.ok(first.every(f=>Array.isArray(f.active)&&f.active.every(i=>i>=0&&i<f.values.length)),t.id);
    }
  }
});
test('all sorting algorithms sort signed, duplicate, single and reverse arrays',()=>{
  for(const id of ['insertion','bubble','merge','heap-sort']){
    for(const values of [[1],[-2,3,3,0,-7,2],[5,4,3,2,1],Array.from({length:24},(_,i)=>24-i)]){
      const out=last(id,values.join(','));
      assert.deepEqual(out.values,values.toSorted((a,b)=>a-b));
      assert.ok(Number.isInteger(out.vars.comparisons));
    }
  }
});
test('validate inputs and return verifiable results across structures',()=>{
  assert.equal(last('linear-search','9,3,3,1','3').vars.found,1);
  assert.equal(last('binary-search','1,3,7,9','7').vars.found,2);
  assert.equal(last('binary-search','1,3,7,9','10').vars.found,-1);
  assert.deepEqual(last('prefix-sum','-2,4,-1').values,[-2,2,1]);
  assert.equal(last('kadane','-8,-2,-3').vars.best,-2);
  assert.equal(last('sliding-window','3,-1,5,2','2').vars.best,7);
  assert.deepEqual(last('array-insert','5,4','1,-7').values,[5,-7,4]);
  assert.deepEqual(last('array-delete','5,4','0').values,[4]);
  assert.deepEqual(last('list-reversal','5,4,2').links,[[1,0],[2,1]]);
  assert.equal(last('hourglass','-1,-2,-3;-4,-5,-6;-7,-8,-9').vars.best,-35);
  assert.match(last('matrix-search','1,4,7;2,5,8','8').message,/row 1, column 2/);
  assert.deepEqual(last('inorder','4,2,7,1,3,6').order,[1,2,3,4,6,7]);
  assert.equal(last('heap','5,4,2,1').values[0],1);
  assert.deepEqual(last('bfs','A>B B>C A>D','A').vars,{A:0,B:1,D:1,C:2,visited:4,'edges inspected':3});
  assert.deepEqual(last('dijkstra','A-B:5 A-C:1 C-B:1','A').vars,{A:0,B:2,C:1,visited:3,'edges inspected':6});
  assert.deepEqual(last('adjacency','A>B B-C','A').values,[0,1,0,0,0,1,0,1,0]);
  assert.deepEqual(last('hash','0,3,6','3').values,[0,3,6]);
  assert.deepEqual(last('postfix','8 3 -').values,[5]);
  assert.equal(last('combinations','6,3').vars.answer,20);
  for(const [id,a,b] of [['binary-search','9,1','9'],['hourglass','1,2;3,4'],['matrix-search','3,1','1'],['bfs','A-B:2','A'],['dijkstra','A-B:-3','A'],['postfix','3 0 /'],['hash','1,2,3','2'],['arrays','<1>'],['combinations','3,7']])assert.throws(()=>run(id,a,b),id);
  assert.ok(compareOptions(lookup('bubble')).includes(lookup('merge')));
  assert.equal(compareOptions(lookup('heap')).length,0);
});

