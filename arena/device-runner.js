const compilerUrl='/vendor/topic-compiler-worker.js';
const runtimeUrl='/vendor/topic-code-worker.js';

class DeviceRunError extends Error {
  constructor(message,verdict){
    super(message);
    this.verdict=verdict;
  }
}

function requestWorker(url,payload,{signal,timeout,timeoutMessage,timeoutVerdict='TLE',onPhase}){
  if(signal.aborted)return Promise.reject(signal.reason);
  return new Promise((resolve,reject)=>{
    const worker=new Worker(url,{type:'module'});
    let timer;
    function finish(error,result){
      clearTimeout(timer);
      signal.removeEventListener('abort',abort);
      worker.terminate();
      if(error)reject(error);
      else resolve(result);
    }
    function abort(){finish(signal.reason);}
    signal.addEventListener('abort',abort,{once:true});
    timer=setTimeout(()=>finish(new DeviceRunError(timeoutMessage,timeoutVerdict)),timeout);
    worker.onmessage=event=>{
      if(event.data?.phase){onPhase?.(event.data.phase);return;}
      finish(null,event.data);
    };
    worker.onerror=()=>finish(new DeviceRunError('Could not load the browser compiler or runtime.','DEVICE_ERROR'));
    worker.onmessageerror=()=>finish(new DeviceRunError('Could not read the browser execution result.','DEVICE_ERROR'));
    try{worker.postMessage(payload);}
    catch{finish(new DeviceRunError('Could not start this program on your device.','DEVICE_ERROR'));}
  });
}

export async function runOnDevice({code,language,stdin,signal,onCompiled,onPhase}){
  if(language!=='c'&&language!=='cpp')throw new Error('Choose C or C++ to run on this device.');
  if(!code.trim()||code.length>16000)throw new Error('Enter between 1 and 16,000 characters of source code.');
  if(stdin.length>5000)throw new Error('Use at most 5,000 characters of input.');
  const compiled=await requestWorker(compilerUrl,{code,language,progress:true},{
    signal,onPhase,timeout:65000,timeoutMessage:'The compiler took too long to load or compile. Try again.',timeoutVerdict:'DEVICE_ERROR',
  });
  if(compiled.error||!compiled.module)throw new DeviceRunError(compiled.error??'No runnable program was produced.','CE');
  onCompiled();
  const result=await requestWorker(runtimeUrl,{module:compiled.module,stdin},{
    signal,timeout:1700,timeoutMessage:'Program exceeded the time limit. Check loops and recursion.',
  });
  if(result.error)throw new DeviceRunError(result.error,'RE');
  return {...result,warnings:compiled.warnings};
}
