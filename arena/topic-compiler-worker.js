// Trusted compiler only. The compiled program is never instantiated here.
let compiler;
self.onmessage=async ({data})=>{
  const {code,language,progress}=data??{};
  if(typeof code!=='string'||code.length>16000||!['c','cpp'].includes(language))return;
  let diagnostics='';
  try{
    if(progress)self.postMessage({phase:'LOADING_COMPILER'});
    compiler??=import('/vendor/clang-22.0.0-git20695-13/bundle.js?transport=parts-v1');
    const {runClang}=await compiler;
    await runClang();
    if(progress)self.postMessage({phase:'COMPILING'});
    const cpp=language==='cpp', file=cpp?'solution.cpp':'solution.c';
    const decoder=new TextDecoder();
    const result=await runClang([
      cpp?'clang++':'clang',cpp?'-std=c++20':'-std=c17',...(cpp?['-fno-exceptions']:[]),'-O1','-fdiagnostics-color=never',
      '-ferror-limit=6','-Wl,--max-memory=33554432','-o','solution.wasm',file,
    ],{[file]:code},{stdout:()=>{},stderr:chunk=>{
      if(chunk&&diagnostics.length<5000)diagnostics+=decoder.decode(chunk,{stream:true}).slice(0,5000-diagnostics.length);
    }});
    const wasm=result?.['solution.wasm'];
    if(!(wasm instanceof Uint8Array))throw Error('No runnable program was produced.');
    const module=await WebAssembly.compile(wasm);
    self.postMessage({module,warnings:diagnostics.trim()});
  }catch(error){
    self.postMessage({error:(diagnostics.trim()||String(error?.message??error)).slice(0,5000)});
  }
};

