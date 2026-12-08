import {cp,mkdir,readFile,writeFile,stat} from 'node:fs/promises';
import {createReadStream,createWriteStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {createGzip} from 'node:zlib';

const source='node_modules/@yowasp/clang/gen/';
const out='generated/clang-22.0.0-git20695-13/';
await mkdir(out,{recursive:true});
await cp('scripts/browser-clang-notices',out+'notices',{recursive:true});
const manifest=['llvm.core.wasm','llvm.core2.wasm','llvm.core3.wasm','llvm.core4.wasm','llvm-resources.tar'];
let bundle=await readFile(source+'bundle.js','utf8');
for(const file of manifest){
  const old='fetch3(new URL("./'+file+'", import.meta.url))';
  if(!bundle.includes(old))throw Error('Unsupported browser toolchain package: '+file);
  bundle=bundle.replace(old,'fetchPacked(new URL("./'+file+'.gz", import.meta.url), '+JSON.stringify(file.endsWith('.wasm')?'application/wasm':'application/octet-stream')+')');
}
function fetchPacked(url,type){
  return fetch(url,{credentials:'omit'}).then(result=>{
    if(!result.ok||!result.body)throw Error('Compiler download failed ('+result.status+').');
    return new Response(result.body.pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':type}});
  });
}
await writeFile(out+'bundle.js',fetchPacked.toString()+'\n'+bundle);
await Promise.all(manifest.map(async file=>{
  const target=out+file+'.gz';
  const [from,current]=await Promise.all([stat(source+file),stat(target).catch(()=>null)]);
  if(current&&current.mtimeMs>=from.mtimeMs)return;
  await pipeline(createReadStream(source+file),createGzip({level:6}),createWriteStream(target));
}));

