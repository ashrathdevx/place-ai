import test from 'node:test';
import assert from 'node:assert/strict';
import {formatOptions,selectedFormat,graphAdjacency,graphLayers} from './visual-formats.js';
import {topics,lookup} from './visual-registry.js';
import {trace} from './visual-engine.js';

test('all topics expose only compatible formats and Auto remixes them without repetition',()=>{
  for(const t of topics){
    const choices=formatOptions(t);
    assert.ok(choices.length>=1);
    assert.equal(new Set(choices).size,choices.length);
    const first=selectedFormat(t,'auto');
    assert.equal(first,choices[0]);
    const next=selectedFormat(t,'auto',first,true);
    if(choices.length>1)assert.notEqual(next,first);
  }
  assert.deepEqual(formatOptions(lookup('inorder')),['branch','sideways','calls']);
  assert.deepEqual(formatOptions(lookup('dijkstra')),['nodes','layers','adjacency']);
  assert.ok(!formatOptions(lookup('binary-search')).includes('changes'));
});
test('graph alternate views preserve direction and exact weights, including unvisited vertices',()=>{
  const t=lookup('dijkstra'), record=trace(t.run,t.parse('A>B:9 B-C:4 A-C:16 D>E:3','A'))[0];
  const before=structuredClone(record), adj=graphAdjacency(record);
  assert.deepEqual(adj[0][1],[9]);
  assert.deepEqual(adj[1][0],[]);
  assert.deepEqual(adj[1][2],[4]);
  assert.deepEqual(adj[2][1],[4]);
  assert.deepEqual(adj[0][2],[16]);
  assert.deepEqual(graphLayers(record),[
    {label:'Start',nodes:['A']},{label:'1 hop',nodes:['B','C']},{label:'Unreachable',nodes:['D','E']},
  ]);
  assert.deepEqual(record,before);
});

