import test from 'node:test';
import assert from 'node:assert/strict';
import {topics,lookup} from './visual-registry.js';
import {makeScenario,matchesOutput,matchesNative,nativeCase,nativeTask,scenarios,scenarioSpec} from './visual-scenarios.js';

test('all 39 topics have instructions and verified scenarios',()=>{
  assert.equal(topics.length,39);
  for(const t of topics){
    const dataset=scenarios(t);
    assert.ok(dataset.length>=2&&dataset.length<=10,t.id);
    assert.ok(scenarioSpec(t).length>15,t.id);
    assert.ok(nativeTask(t).length>15,t.id);
    for(const item of dataset){
      assert.notEqual(item.expected,undefined,t.id);
      assert.deepEqual(item,makeScenario(t,item.args,item.label),t.id);
      assert.ok(matchesOutput(t,item.expected,item),t.id);
      const native=nativeCase(t,item);
      assert.ok(native.stdin.endsWith('\n'),t.id);
      assert.ok(matchesNative(t,native.stdout,native),t.id);
    }
  }
});
test('custom cases validate and match any legal search result',()=>{
  const binary=lookup('binary-search'), matrix=lookup('matrix-search'), two=lookup('two-pointers');
  assert.ok(matchesOutput(binary,2,makeScenario(binary,['1,4,4,4,8','4'])));
  assert.ok(!matchesOutput(binary,-1,makeScenario(binary,['1,4,4,4,8','4'])));
  assert.ok(matchesOutput(matrix,[1,0],makeScenario(matrix,['1,4;4,8','4'])));
  assert.ok(matchesOutput(two,[0,3],makeScenario(two,['1,2,3,4','5'])));
  assert.throws(()=>makeScenario(binary,['5,4','4']),/ascending/);
  assert.deepEqual(makeScenario(lookup('circular-queue'),['2,7,4,9,1','3']).expected,[4,9,1]);
  assert.equal(makeScenario(lookup('hourglass'),['-5,-5,-5;-5,-5,-5;-5,-5,-5',null]).expected,-35);
});


test('native cases expose real stdin/stdout and reject incorrect output',()=>{
  const a=lookup('arrays'), b=lookup('binary-search'), h=lookup('hash');
  const sample=nativeCase(a,makeScenario(a,['2,-3,8,1',null]));
  assert.equal(sample.stdin,'4\n2 -3 8 1\n');
  assert.equal(sample.stdout,'8');
  assert.ok(matchesNative(a,'8\n',sample));
  assert.ok(!matchesNative(a,'8x\n',sample));
  assert.ok(matchesNative(b,'2',nativeCase(b,makeScenario(b,['1,4,4,7','4']))));
  const hash=nativeCase(h,makeScenario(h,['0,3,6','4']));
  assert.equal(hash.stdout,'0 null 6 3');
  assert.ok(matchesNative(h,'0  null\n6 3',hash));
});

test('foundation scenarios show exact counts and index/budget boundaries',()=>{
  const scenario=(id,source,target=null)=>nativeCase(lookup(id),makeScenario(lookup(id),[source,target]));
  assert.equal(scenario('indexing','8,3,5,2','4').stdout,'invalid');
  assert.equal(scenario('indexing','8,3,5,2','2').stdout,'5');
  assert.equal(scenario('time-complexity','1000').stdout,'1000 9 1000000');
  assert.equal(scenario('time-complexity','100000').stdout,'100000 16 10000000000');
  assert.equal(scenario('space-complexity','1000').stdout,'1 1001');
  assert.equal(scenario('constraints','1000').stdout,'1 1');
  assert.equal(scenario('constraints','1001').stdout,'1 0');
  assert.throws(()=>scenario('constraints','100001'),/100,000/);
});
