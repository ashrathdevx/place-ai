import assert from 'node:assert/strict';
import test from 'node:test';
import {topics} from '../assets/visual-registry.js';
import {studioConceptFor,visualizerURL,classicURL} from '../logic-studio/integration.js';
const q=s=>new URLSearchParams(s);
test('normal topic routes select the corresponding visualizer concept',()=>{
  const entries={arrays:'array',bubble:'sort',insertion:'insertion',merge:'merge','linear-search':'linear','binary-search':'search',stack:'stack',queue:'queue','linked-list':'linked',inorder:'tree',preorder:'preorder',postorder:'postorder',bfs:'graph',dfs:'dfs',dijkstra:'dijkstra',pointers:'memory',heap:'heap',hash:'hash'};
  for(const [topic,concept] of Object.entries(entries)){
    assert.equal(studioConceptFor(q('topic='+topic)),concept);
    assert.equal(visualizerURL(concept),'/visualize?topic='+topic);
    assert.equal(classicURL(concept),'/visualize?topic='+topic+'&view=classic');
  }
});
test('all additional simulations are accessible inside Visualize',()=>{
  for(const concept of ['selection','quick','recursion','dp']){
    assert.equal(studioConceptFor(q('concept='+concept)),concept);
    assert.equal(visualizerURL(concept),'/visualize?concept='+concept);
    assert.equal(classicURL(concept),null);
  }
});
test('catalog, unsupported subjects, malformed topics and classic shared examples keep their existing routes',()=>{
  for(const query of ['', 'group=arrays-search','topic=not-a-lesson','topic=toString','concept=constructor','topic=bubble&view=classic','topic=binary-search&input=1,2,3&target=2','topic=bfs&lab=code','topic=arrays&mode=generate','topic=binary-search&mode=binary-replay','topic=merge&format=bars']){
    assert.equal(studioConceptFor(q(query)),null,query);
  }
});

test('every catalogue wheel lesson opens its corresponding Logic Studio simulation',()=>{
 for(const t of topics){const c=studioConceptFor(q('topic='+t.id));assert.ok(c,t.id);assert.equal(visualizerURL(c),'/visualize?topic='+t.id);assert.equal(studioConceptFor(q('topic='+t.id+'&view=classic')),null);}
 assert.equal(studioConceptFor(q('topic=memory')),'object-lifetime');assert.equal(studioConceptFor(q('topic=pointers')),'memory');
});
