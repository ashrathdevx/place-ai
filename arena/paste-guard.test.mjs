import test from 'node:test'
import assert from 'node:assert/strict'
import { classifyProgramPaste, reviewPasteMetadata, PASTE_WARNING } from './paste-guard.js'
import { reviewPasteRequest } from '../integrity/paste-request.mjs'

const examples={
  cpp:'#include <iostream>\nint main(){\n  int n; std::cin >> n;\n  std::cout << n + 1;\n  return 0;\n}',
  c:'#include <stdio.h>\nint main(void) { puts("hi"); return 0; }',
  python:'n = int(input())\nans = n + 1\nprint(ans)'
}
const endpoint='https://place-ai.example/api/editor-integrity/paste';
const payload=classifyProgramPaste(examples.cpp,'cpp');
const request=(value,overrides={})=>new Request(endpoint,{
  method:'POST',headers:{'Content-Type':'application/json',Origin:'https://place-ai.example',...overrides},body:JSON.stringify(value)
});
test('complete C, C++, and Python examples produce metadata without source',()=>{
 for(const [lang,source] of Object.entries(examples)){
    const info=classifyProgramPaste(source,lang);
    assert.equal(info.language,lang);
    assert.deepEqual(Object.keys(info),['version','language','characters','lines','signal']);
    assert.equal(info.characters,source.length);
    assert.equal(reviewPasteMetadata(info).warning,PASTE_WARNING);
  }
  assert.equal(classifyProgramPaste("def solve():\n    print('hi')\nif __name__ == '__main__':\n    solve()",'python').signal,'python-entry');
});
test('helper snippets, quoted programs, comments and small fragments remain allowed',()=>{
 for(const [language,source] of [
   ['cpp','int sum(int a, int b) { return a+b; }'],['cpp','// int main() { return 0; }'],
   ['cpp','const char* text = "int main() {}";'],['c','for(int i=0;i<n;i++) total+=a[i];'],
   ['python','print(total)'],['python','print("input()")\nvalue = 1'],
   ['python','# input()\nprint(total)'],['python','def show():\n    n=int(input())\n    print(n)'],
   ['python','"""if __name__ == "__main__":\n    pass"""\nx=1'],
 ]) assert.equal(classifyProgramPaste(source,language),null,source);
});
test('backend only accepts a small, valid same-origin paste signal',async()=>{
 const ok=await reviewPasteRequest(request(payload));
 assert.equal(ok.status,200);
 assert.equal(ok.headers.get('Cache-Control'),'no-store');
 assert.deepEqual(await ok.json(),{detected:true,warning:PASTE_WARNING});
 assert.equal((await reviewPasteRequest(request({...payload,code:'not allowed'}))).status,400);
 assert.equal((await reviewPasteRequest(request({...payload,language:'python'}))).status,400);
 assert.equal((await reviewPasteRequest(request(payload,{Origin:'https://other.example'}))).status,403);
 assert.equal((await reviewPasteRequest(request({larger:'x'.repeat(520)}))).status,413);
 assert.equal((await reviewPasteRequest(new Request(endpoint))).status,405);
});
