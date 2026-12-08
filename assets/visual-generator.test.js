import test from 'node:test';
import assert from 'node:assert/strict';
import {createVisualExample,resolveVisualPrompt,visualStyles,styleId} from './visual-generator.js';
import {topics,lookup} from './visual-registry.js';
import {trace} from './visual-engine.js';

test('every topic can generate each valid input variation',()=>{
  assert.equal(topics.length,39);
  for(const topic of topics)for(const variation of ['mixed','repeats','edge']){
    for(let seed=420;seed<433;seed++){
      const made=createVisualExample(topic,{variation,seed});
      assert.deepEqual(made.frames,trace(topic.run,topic.parse(...made.values)),topic.id);
      const distinct=createVisualExample(topic,{variation,seed,last:made.values});
      assert.notDeepEqual(distinct.values,made.values,topic.id+' '+variation);
    }
  }
});
test('requests preserve sizes and prerequisites, and reject unsupported sizes',()=>{
  const current=lookup('arrays');
  const made=createVisualExample(current,{description:'show Dijkstra on a weighted graph with 6 vertices',seed:591});
  const graph=made.topic.parse(...made.values);
  assert.equal(made.topic.id,'dijkstra');
  assert.equal(graph.nodes.length,6);
  assert.ok(graph.edges.every(edge=>edge.weight>0));
  const tree=createVisualExample(current,{description:'generate a binary search tree with 8 nodes',seed:333});
  assert.equal(tree.frames[0].values.length,8);
  const inorder=tree.frames.at(-1).order;
  assert.deepEqual(inorder,inorder.toSorted((a,b)=>a-b));
  const binary=createVisualExample(current,{description:'show binary search with 9 values and missing target',seed:333});
  assert.equal(binary.frames.at(-1).vars.found,-1);
  const parsed=binary.topic.parse(...binary.values);
  assert.deepEqual(parsed.a,parsed.a.toSorted((a,b)=>a-b));
  assert.throws(()=>createVisualExample(current,{description:'merge sort with 500 values'}),/Element count/);
  assert.throws(()=>resolveVisualPrompt('unknown visualization',current),/doesn’t match/);
  assert.equal(visualStyles.length,4);
  assert.equal(styleId('blueprint'),'blueprint');
  assert.equal(styleId('../abc'),'midnight');
});

