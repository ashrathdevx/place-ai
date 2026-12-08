import {reviewPasteMetadata} from '../arena/paste-guard.js';

export const PASTE_SIGNAL_LIMIT = 512;
export const PASTE_SIGNAL_PATH = '/api/editor-integrity/paste';
const json = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});

export async function reviewPasteRequest(request) {
  if(request.method!=='POST')return json({error:'Method not allowed.'},405);
  const origin=request.headers.get('origin');
  if(request.headers.get('sec-fetch-site')==='cross-site' || (origin && origin!==new URL(request.url).origin))
    return json({error:'Same-origin request required.'},403);
  if(request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()!=='application/json')
    return json({error:'Expected JSON metadata.'},415);
  if(Number(request.headers.get('content-length'))>PASTE_SIGNAL_LIMIT)
    return json({error:'Metadata too large.'},413);
  const stream=request.body?.getReader();
  if(!stream)return json({error:'Missing metadata.'},400);
  let data='', bytes=0;
  const decoder=new TextDecoder('utf-8',{fatal:true});
  try{
    for(;;){
      const {done,value}=await stream.read();
      if(done)break;
      bytes+=value.byteLength;
      if(bytes>PASTE_SIGNAL_LIMIT){
        void stream.cancel().catch(()=>{});
        return json({error:'Metadata too large.'},413);
      }
      data+=decoder.decode(value,{stream:true});
    }
    data+=decoder.decode();
    const result=reviewPasteMetadata(JSON.parse(data));
    return result ? json(result) : json({error:'Invalid paste metadata.'},400);
  }catch{
    return json({error:'Invalid paste metadata.'},400);
  }
}
