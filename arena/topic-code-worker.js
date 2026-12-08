import {WASI, OpenFile, File, ConsoleStdout} from '@bjorn3/browser_wasi_shim';

// User programs get three in-memory descriptors; no host directories,
// environment, sockets, or browser API references are passed to them.
self.onmessage=async ({data})=>{
  const {module,stdin}=data??{};
  if(!(module instanceof WebAssembly.Module)||typeof stdin!=='string'||stdin.length>5000)return;
  let stdout='', stderr='', written=0;
  const decoder=new TextDecoder();
  const capture=which=>new ConsoleStdout(buffer=>{
    written+=buffer.length;
    if(written>12000)throw Error('Output limit reached.');
    if(which==='stdout')stdout+=decoder.decode(buffer);
    else stderr+=decoder.decode(buffer);
  });
  try{
    const wasi=new WASI(['solution'],[],[
      new OpenFile(new File(new TextEncoder().encode(stdin),{readonly:true})),
      capture('stdout'),capture('stderr'),
    ]);
    const instance=await WebAssembly.instantiate(module,{wasi_snapshot_preview1:wasi.wasiImport});
    const exit=wasi.start(instance);
    if(exit){self.postMessage({error:'Program exited with code '+exit+'.'+(stderr?'\n'+stderr:'')});return;}
    self.postMessage({stdout,stderr});
  }catch(error){
    self.postMessage({error:String(error?.message??error).slice(0,5000)});
  }
};

