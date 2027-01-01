import test from 'node:test';
import assert from 'node:assert/strict';
import {contestClipboard} from '../arena/contest-clipboard.js';
import {classifyProgramPaste} from '../arena/paste-guard.js';

test('contest intercepts clipboard events and shortcuts without reading clipboard data',()=>{
  let warnings=0;
  const handlers=contestClipboard(true,()=>warnings++);
  function check(name,keys={},expected=true){
    const event=new Event(name,{cancelable:true});
    Object.assign(event,keys);
    handlers[name](event);
    assert.equal(event.defaultPrevented,expected);
    assert.equal(event.cancelBubble,expected);
  }
  for(const name of ['onCopyCapture','onCutCapture','onPasteCapture','onDropCapture','onContextMenuCapture']) check(name);
  for(const mod of ['ctrlKey','metaKey']) for(const key of ['c','X','v']) check('onKeyDownCapture',{key,[mod]:true});
  for(const key of ['Insert','Delete']) check('onKeyDownCapture',{key,shiftKey:true});
  check('onKeyDownCapture',{key:'Insert',ctrlKey:true});
  check('onKeyDownCapture',{key:'v'},false);
  check('onKeyDownCapture',{key:'z',ctrlKey:true},false);
  assert.equal(warnings,14);
});
test('practice keeps existing paste heuristic and has no contest overrides',()=>{
  assert.deepEqual(contestClipboard(false),{});
  assert.equal(classifyProgramPaste('x++;','cpp'),null);
  assert.ok(classifyProgramPaste('int main(){return 0;}','cpp'));
});
