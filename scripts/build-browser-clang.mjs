import {cp,mkdir,readFile,writeFile,stat} from 'node:fs/promises';
import {createReadStream,createWriteStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {createGzip} from 'node:zlib';
import {createHash} from 'node:crypto';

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
  if(url.pathname.endsWith('/llvm.core.wasm.gz')){
    // Keep the compressed byte order while fetching several small CDN objects at once.
    const pending=new Map();
    let next=0;
    const fill=()=>{
      while(pending.size<4&&next<packedParts.length){
        const index=next++;
        const part=packedParts[index];
        const download=fetch(new URL(part.name,url),{credentials:'omit'}).then(async response=>{
          if(!response.ok)throw Error('Compiler download failed ('+response.status+').');
          const bytes=new Uint8Array(await response.arrayBuffer());
          if(bytes.length!==part.size)throw Error('A compiler download was incomplete.');
          return bytes;
        });
        // A later part can fail while an earlier part is still in flight.
        void download.catch(()=>{});
        pending.set(index,download);
      }
    };
    let current=0;
    fill();
    const compressed=new ReadableStream({
      async pull(controller){
        if(current===packedParts.length){controller.close();return;}
        const bytes=await pending.get(current);
        pending.delete(current++);
        fill();
        controller.enqueue(bytes);
      },
    });
    return Promise.resolve(new Response(compressed.pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':type}}));
  }
  return fetch(url,{credentials:'omit'}).then(result=>{
    if(!result.ok||!result.body)throw Error('Compiler download failed ('+result.status+').');
    return new Response(result.body.pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':type}});
  });
}
await Promise.all(manifest.map(async file=>{
  const target=out+file+'.gz';
  const [from,current]=await Promise.all([stat(source+file),stat(target).catch(()=>null)]);
  if(current&&current.mtimeMs>=from.mtimeMs)return;
  await pipeline(createReadStream(source+file),createGzip({level:6}),createWriteStream(target));
}));


const compressed=await readFile(out+'llvm.core.wasm.gz');
const parts=[];
await mkdir(out+'parts',{recursive:true});
const partSize=1024*1024;
for(let offset=0;offset<compressed.length;offset+=partSize){
  const part=compressed.subarray(offset,offset+partSize);
  const name='parts/llvm-core-'+createHash('sha256').update(part).digest('hex').slice(0,20)+'.part';
  await writeFile(out+name,part);
  parts.push({name,size:part.length});
}
await writeFile(out+'bundle.js','const packedParts='+JSON.stringify(parts)+';\n'+fetchPacked.toString()+'\n'+bundle);
