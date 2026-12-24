// Versioned, local-first learning data. No authentication or remote claims.
export const LEARNING_KEY = 'place-learning-universe-v1';
export const TRACE_VERSION = 1;
export const WORLDS = [
  {id:'foundation', label:'Foundations', color:'#A78BFA', xy:[13,23], concepts:['array','indexing','time-complexity','space-complexity','constraints','memory','object-lifetime','recursion'], summary:'Indexing, memory and function calls.'},
  {id:'searching', label:'Searching', color:'#60A5FA', xy:[40,14], concepts:['linear','search','two-pointers','matrix-search'], summary:'Find data and narrow the search space.'},
  {id:'sorting', label:'Sorting', color:'#FBBF24', xy:[74,17], concepts:['sort','selection','insertion','merge','quick','heap-sort'], summary:'Reorder values using comparisons and swaps.'},
  {id:'structures', label:'Linear structures', color:'#34D399', xy:[24,58], concepts:['linked','list-reversal','doubly-linked-list','stack','queue','circular-queue','postfix','array-insert','array-delete'], summary:'Follow links and manage data in order.'},
  {id:'trees', label:'Trees & heaps', color:'#C084FC', xy:[53,47], concepts:['tree','preorder','postorder','heap'], summary:'Explore hierarchical data and priority.'},
  {id:'graphs', label:'Graphs', color:'#38BDF8', xy:[79,58], concepts:['graph','dfs','dijkstra','adjacency'], summary:'Traverse relationships and find shortest paths.'},
  {id:'advanced', label:'Tables & DP', color:'#FB7185', xy:[52,83], concepts:['hash','dp','prefix-sum','sliding-window','kadane','matrix-traversal','hourglass','combinations'], summary:'Reuse results and map keys to efficient lookups.'}
];
export const CONNECTIONS = [
 ['foundation','searching','Arrays and indexing support search'], ['foundation','structures','Memory and links help explain linear structures'],
 ['searching','sorting','Binary search benefits from sorted data'], ['structures','trees','Stacks and recursion underpin traversal'],
 ['trees','graphs','Tree traversal extends to graph traversal'], ['structures','graphs','Queues and stacks support BFS and DFS'],
 ['foundation','advanced','Arrays and recursion support tables and dynamic programming'], ['trees','advanced','Heaps and tables offer alternative data organization']
];
export const CONCEPTS = Object.freeze({
 array:['Array operations','arrays'], memory:['Pointers & memory','pointers'], recursion:['Recursion · factorial',null],
 linear:['Linear search','linear-search'], search:['Binary search','binary-search'], sort:['Bubble sort','bubble'],
 selection:['Selection sort',null], insertion:['Insertion sort','insertion'], merge:['Merge sort','merge'], quick:['Quick sort',null],
 linked:['Linked list','linked-list'], stack:['Stack','stack'], queue:['Queue','queue'],
 tree:['BST inorder','inorder'], preorder:['Tree preorder','preorder'], postorder:['Tree postorder','postorder'], heap:['Min-heap','heap'],
 graph:['Graph BFS','bfs'], dfs:['Graph DFS','dfs'], dijkstra:['Dijkstra shortest paths','dijkstra'], hash:['Hash table','hash'], dp:['Dynamic programming',null],
 indexing:['Indexing','indexing'], 'time-complexity':['Time complexity','time-complexity'], 'space-complexity':['Space complexity','space-complexity'], constraints:['Input constraints','constraints'],
 'object-lifetime':['Stack, heap & lifetime','memory'], 'array-insert':['Array insertion','array-insert'], 'array-delete':['Array deletion','array-delete'],
 'prefix-sum':['Prefix sum','prefix-sum'], 'two-pointers':['Two pointers: pair sum','two-pointers'], 'sliding-window':['Sliding window','sliding-window'], kadane:['Kadane’s algorithm','kadane'],
 'heap-sort':['Heap sort','heap-sort'], 'list-reversal':['Reverse a linked list','list-reversal'], 'doubly-linked-list':['Doubly linked list','doubly-linked-list'],
 'circular-queue':['Circular buffer','circular-queue'], postfix:['Postfix expression evaluation','postfix'],
 'matrix-traversal':['Matrix traversal','matrix-traversal'], hourglass:['Hourglass sum','hourglass'], 'matrix-search':['Search a sorted matrix','matrix-search'],
 adjacency:['Graph adjacency matrix','adjacency'], combinations:['Counting & combinations','combinations']
});
export const conceptURL = key => CONCEPTS[key]?.[1] ? '/visualize?topic='+CONCEPTS[key][1] : '/visualize?concept='+encodeURIComponent(key);
export const statusLabels = {new:'Not started',learning:'Learning',revision:'Needs revision',mastered:'Mastered'};
export const ACTIVITY_DAY = 86400000;
const short = (x,n=400) => typeof x==='string' ? x.slice(0,n) : '';
const int = (x,max=10000) => Number.isInteger(x) ? Math.max(0,Math.min(max,x)) : 0;
const validId = x => typeof x === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(x);
const time = x => Number.isFinite(x)&&x>=0&&x<=8.64e15 ? x : 0;
const uid = () => globalThis.crypto?.randomUUID?.() ?? ('id-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
export const canonicalConcept = key => Object.hasOwn(CONCEPTS,key) ? key : Object.keys(CONCEPTS).find(k=>CONCEPTS[k][1]===key)??null;
export const classicConcept = topic => Object.keys(CONCEPTS).find(k=>CONCEPTS[k][1]===topic)??null;
export function cleanSnapshot(raw) {
  if (!raw || typeof raw!=='object') return null;
  const base={version:int(raw.version,100),kind:raw.kind==='classic'?'classic':'studio',label:short(raw.label,100),
    lengths:Array.isArray(raw.lengths)?raw.lengths.slice(0,2).map(n=>int(n,10000)):[],
    indices:Array.isArray(raw.indices)?raw.indices.slice(0,2).map(n=>int(n)):[],
    visited:Array.isArray(raw.visited)?raw.visited.slice(0,2).map(a=>Array.isArray(a)?[...new Set(a.slice(0,3000).map(n=>int(n)))]:[]):[],
    speed:[.25,.5,1,1.5,2].includes(raw.speed)?raw.speed:1};
  if(base.kind==='classic'){
    if(!validId(raw.topic)||!Array.isArray(raw.args)||raw.args.length!==2)return null;
    return {...base,topic:raw.topic,args:raw.args.map(x=>x===null?null:short(String(x),900)),style:short(raw.style,40),
      language: ['cpp','c','python'].includes(raw.language)?raw.language:'cpp',format:short(raw.format,40),compare:validId(raw.compare)?raw.compare:'',independent:raw.independent===true,mode:raw.compare?'compare':'learn'};
  }
  if(!Object.hasOwn(CONCEPTS,raw.concept))return null;
  const mode=['learn','compare','code'].includes(raw.mode)?raw.mode:'learn';
  if(mode==='compare'&&!Object.hasOwn(CONCEPTS,raw.second))return null;
  return {...base,concept:raw.concept,mode,second:mode==='compare'?raw.second:'',input:short(raw.input,1500),extra:short(raw.extra,1500),
    code:mode==='code'?short(raw.code,20000):'',inspect:raw.inspect===1?1:0,predict:raw.predict===true};
}
const initial = () => ({version:1,examples:[],sessions:[],progress:{},activity:{},prefs:{speed:1,narration:false,reduce:false}});
function readSafe(storage){
  try{
    const x=JSON.parse(storage.getItem(LEARNING_KEY)||'null');
    if(!x||x.version!==1)return initial();
    const out=initial();
    const entries=(list,limit)=>Array.isArray(list)?list.slice(0,limit).flatMap(e=>{
      const snapshot=cleanSnapshot(e?.snapshot);
      return snapshot&&validId(e.id)?[{id:e.id,title:short(e.title,80),notes:short(e.notes,3000),snapshot,created:time(e.created),updated:time(e.updated),completed:e.completed===true}]:[];
    }):[];
    out.examples=entries(x.examples,40);out.sessions=entries(x.sessions,30);
    for(const key of Object.keys(CONCEPTS)){
      const p=x.progress?.[key];if(!p||typeof p!=='object')continue;
      out.progress[key]={seen:time(p.seen),completed:time(p.completed),checked:time(p.checked),correct:int(p.correct,30),total:int(p.total,30)};
    }
    if(x.activity&&typeof x.activity==='object')for(const [day,value] of Object.entries(x.activity).slice(-366)){
      if(/^\d{4}-\d{2}-\d{2}$/.test(day)&&value)out.activity[day]={seconds:int(value.seconds,86400),actions:int(value.actions,10000)};
    }
    if(x.prefs)out.prefs={speed:[.25,.5,1,1.5,2].includes(x.prefs.speed)?x.prefs.speed:1,narration:x.prefs.narration===true,reduce:x.prefs.reduce===true};
    return out;
  }catch{return initial();}
}
export function dayKey(ms=Date.now(),zone){
  let parts;
  try{parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(ms));}
  catch{parts=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(ms));}
  return ['year','month','day'].map(k=>parts.find(p=>p.type===k)?.value).join('-');
}
export function daysEnding(count,now=Date.now(),zone) {
  const day=dayKey(now,zone), midnight=Date.parse(day+'T00:00:00Z');
  return Array.from({length:count},(_,i)=>new Date(midnight-(count-1-i)*ACTIVITY_DAY).toISOString().slice(0,10));
}
export function conceptStatus(p,now=Date.now()){
  if(!p?.seen&&!p?.checked)return 'new';
  if(p.checked && p.total>=3 && p.correct/p.total<.8)return 'revision';
  if(p.completed&&p.checked&&p.total>=3&&p.correct/p.total>=.8)
    return now-Math.max(p.checked,p.completed)>7*ACTIVITY_DAY?'revision':'mastered';
  return 'learning';
}
export function recommendations(data,now=Date.now()){
  return WORLDS.flatMap(w=>w.concepts).map(key=>{
    const p=data.progress[key],status=conceptStatus(p,now);
    return {key,status,score:{revision:0,learning:1,new:2,mastered:3}[status],reason:status==='revision'?'Revisit your recent check or refresh older mastery.':status==='learning'?'Continue the trace and take a quick check.':status==='new'?'Explore a related concept in the curriculum.':'Reinforce what you already know.'};
  }).sort((a,b)=>a.score-b.score);
}
export function summary(data,now=Date.now(),zone){
  const states=Object.keys(CONCEPTS).map(k=>conceptStatus(data.progress[k],now));
  const days=daysEnding(366,now,zone);let streak=0,longest=0,run=0;
  for(const day of days){if(data.activity[day]?.actions){run++;longest=Math.max(longest,run);}else run=0;}
  let i=days.length-1;if(!data.activity[days[i]]?.actions)i--;
  for(;i>=0&&data.activity[days[i]]?.actions;i--)streak++;
  return {explored:states.filter(s=>s!=='new').length,mastered:states.filter(s=>s==='mastered').length,revision:states.filter(s=>s==='revision').length,streak,longest,
    seconds:Object.values(data.activity).reduce((s,d)=>s+d.seconds,0),actions:Object.values(data.activity).reduce((s,d)=>s+d.actions,0)};
}
export function createLearningStore(storage,{now=()=>Date.now(),zone=()=>undefined,notify=()=>{}}={}){
  const read=()=>readSafe(storage);
  function change(fn){const data=read();const result=fn(data);try{storage.setItem(LEARNING_KEY,JSON.stringify(data));notify();return result;}catch{return null;}}
  function saveExample(snapshot,{title,notes='',id}={}){
    snapshot=cleanSnapshot(snapshot);title=short(title,80).trim();
    if(!snapshot||!title)return null;
    return change(data=>{
      const previous=data.examples.find(e=>e.id===id);
      if(id&&!previous)return null;
      if(!previous&&data.examples.length>=40)return null;
      const entry={id:previous?.id??uid(),title,notes:short(notes,3000),snapshot,created:previous?.created??now(),updated:now(),completed:false};
      data.examples=[entry,...data.examples.filter(e=>e.id!==entry.id)].slice(0,40);return entry;
    });
  }
  function recordSession(id,snapshot,{completed=false,seconds=0}={}){
    snapshot=cleanSnapshot(snapshot);if(!validId(id)||!snapshot)return null;
    return change(data=>{
      const t=now(),previous=data.sessions.find(e=>e.id===id);
      const entry={id,title:snapshot.label||'Learning session',notes:'',snapshot,created:previous?.created??t,updated:t,completed:completed||previous?.completed===true};
      data.sessions=[entry,...data.sessions.filter(e=>e.id!==id)].slice(0,30);
      const key=snapshot.mode==='code'?null:(snapshot.kind==='classic'?classicConcept(snapshot.topic):canonicalConcept(snapshot.concept));
      if(key){const p=data.progress[key]||{};data.progress[key]={...p,seen:t,completed:completed?t:p.completed||0};}
      const day=dayKey(t,zone()),a=data.activity[day]??{seconds:0,actions:0};
      data.activity[day]={seconds:Math.min(86400,a.seconds+int(seconds,45)),actions:Math.min(10000,a.actions+1)};
      const keys=Object.keys(data.activity).sort();for(const key of keys.slice(0,Math.max(0,keys.length-366)))delete data.activity[key];
      return entry;
    });
  }
  function check(key,correct,total){
    key=canonicalConcept(key);if(!key||!Number.isInteger(total)||total<1||total>30||!Number.isInteger(correct)||correct<0||correct>total)return null;
    return change(data=>{const p=data.progress[key]??{};data.progress[key]={...p,seen:p.seen||now(),checked:now(),correct,total};return true;});
  }
  return {read,newId:uid,saveExample,recordSession,check,
    removeExample:id=>change(d=>{const n=d.examples.length;d.examples=d.examples.filter(x=>x.id!==id);return n!==d.examples.length;}),
    preferences:p=>change(d=>{d.prefs={...d.prefs,...p};return true;}),
    find:(id,type)=>validId(id)?read()[type==='session'?'sessions':'examples'].find(e=>e.id===id)??null:null};
}
const browserStorage = {getItem:key=>globalThis.localStorage.getItem(key),setItem:(key,value)=>globalThis.localStorage.setItem(key,value)};
const browserZone=()=>{try{return JSON.parse(localStorage.getItem('place-ai-vision-v1')||'{}')?.profile?.timezone||undefined;}catch{return undefined;}};
export const learningStore=createLearningStore(browserStorage,{zone:browserZone,notify:()=>globalThis.dispatchEvent?.(new Event('place-learning'))});
export function entryURL(entry,type='saved'){
  const s=entry?.snapshot;if(!s)return '/profile?tab=saved';
  const route=s.kind==='classic'?'/visualize?topic='+encodeURIComponent(s.topic)+'&view=classic':conceptURL(s.concept);
  return route+'&'+type+'='+encodeURIComponent(entry.id);
}
export function requestedEntry(query=new URLSearchParams(location.search)){
  const id=query.get('saved')||query.get('resume')||query.get('replay');
  if(!id)return null;
  const item=learningStore.find(id,query.has('saved')?'example':'session');
  return item?{...item,replay:query.has('replay')}:null;
}
export function activeClock(now=()=>Date.now(),active=()=>document.visibilityState==='visible'&&document.hasFocus()){
  let last=now();return ()=>{const t=now(),span=t-last;last=t;return active()&&span>0&&span<=45000?Math.floor(span/1000):0;};
}
export const getProfileZone=browserZone;
