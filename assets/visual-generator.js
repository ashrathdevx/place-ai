import {lookup,topics} from './visual-registry.js';
import {ints,trace} from './visual-engine.js';

export const visualStyles=[
  {id:'midnight',label:'Midnight Lab',detail:'Quiet dots and clean highlights'},
  {id:'blueprint',label:'Blueprint',detail:'Technical grid and icy outlines'},
  {id:'notebook',label:'Notebook',detail:'Ruled paper and soft ink'},
  {id:'arcade',label:'Pixel Arcade',detail:'Square tiles and chunky edges'},
];
export const styleId=value=>visualStyles.some(s=>s.id===value)?value:'midnight';
export const variationIds=['mixed','repeats','edge'];
const words=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
const safeInt=(n,min,max,label)=>{
  if(!Number.isInteger(n)||n<min||n>max)throw Error(label+' must be between '+min+' and '+max+'.');
  return n;
};
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const letter=i=>String.fromCharCode(65+i);
const asValues=a=>a.join(', ');
const noNum=/(?:no match|missing|absent|not found)/;

export function resolveVisualPrompt(text,current){
  const q=words(text);
  if(!q)return {topic:current,q};
  const patterns=[
    [/\bbinary search tree\b|\bbst\b/,'inorder'],
    [/\bdijkstra(?: s)?\b/,'dijkstra'],
    [/\b(?:bfs|breadth first(?: search)?)\b/,'bfs'],
    [/\b(?:dfs|depth first(?: search)?)\b/,'dfs'],
    [/\bpostfix\b/,'postfix'],
    [/\bmatrix search\b|\bsorted matrix\b/,'matrix-search'],
    [/\b(?:big o|time complexity)\b/,'time-complexity'],
    [/\b(?:auxiliary space|space complexity)\b/,'space-complexity'],
    [/\blinked list reversal\b|\breverse a linked list\b/,'list-reversal'],
  ];
  const explicit=patterns.find(([pattern])=>pattern.test(q));
  const match=explicit?lookup(explicit[1]):topics.filter(t=>[t.title,t.id].some(s=>(' '+q+' ').includes(' '+words(s)+' '))).sort((a,b)=>b.title.length-a.title.length)[0];
  if(match)return {topic:match,q};
  if(/\bbinary tree\b/.test(q))return {topic:lookup('inorder'),q};
  if(/\b(?:array|arrays)\b/.test(q))return {topic:lookup('arrays'),q};
  if(/\b(?:graph|graphs)\b/.test(q))return {topic:lookup('bfs'),q};
  if(/\b(?:random|mix|mixed|edge|corner|repeat|duplicates|input)\b/.test(q))return {topic:current,q};
  throw Error('That description doesn’t match a topic. Try “merge sort with 12 integers” or leave it empty for this topic.');
}
function rng(seed){
  let s=seed>>>0;
  return (low,high)=>{
    s=(Math.imul(1664525,s)+1013904223)>>>0;
    return low+Math.floor((high-low+1)*s/4294967296);
  };
}
function bstArray(n,r){
  const ordered=range(n,i=>i?0:r(-18,3));
  for(let i=1;i<n;i++)ordered[i]=ordered[i-1]+r(1,5);
  const pending=[[0,n-1]], result=[];
  while(pending.length){
    const [lo,hi]=pending.shift(), count=hi-lo+1, level=Math.floor(Math.log2(count));
    const half=level?2**(level-1):0;
    const left=level?half-1+Math.min(half,count-(2**level-1)):0, mid=lo+left;
    result.push(ordered[mid]);if(mid>lo)pending.push([lo,mid-1]);if(mid<hi)pending.push([mid+1,hi]);
  }
  return result;
}
function arrays(t,q,variation,r){
  const id=t.id, raw=t.defaults[0], original=ints(raw);
  const param=t.defaults[1];
  const fixed=id==='memory'||id==='pointers';
  const linked=['linked-list','list-reversal','doubly-linked-list','indexing'].includes(id);
  const tree=['inorder','preorder','postorder','heap'].includes(id);
  const max=fixed?2:linked?12:tree?15:id==='array-insert'?23:24;
  const requested=q.match(/\b(\d+)\s*(?:integers|values|items|elements|nodes)\b/);
  const n=requested?safeInt(Number(requested[1]),fixed?2:1,max,'Element count'):fixed?2:variation==='edge'?r(1,Math.min(3,max)):Math.min(max,Math.max(tree?3:2,original.length+r(-1,2)));
  const bst=tree&&/\bbinary search tree\b|\bbst\b/.test(q);
  const repeated=r(-7,15);
  let a=bst?bstArray(n,r):range(n,i=>variation==='repeats'&&i%3!==0?repeated:r(-20,35));
  if(!bst&&variation==='repeats'&&a.length>1)a[1]=a[0];
  if(t.sorted)a.sort((x,y)=>x-y);
  else if(!bst&&/\b(?:reverse|descending)\b/.test(q))a.sort((x,y)=>y-x);
  else if(!bst&&/\b(?:ascending|sorted)\b/.test(q))a.sort((x,y)=>x-y);
  if(id==='kadane'&&variation==='edge')a=a.map(x=>-Math.abs(x)-1);
  let extra=param;
  if(id==='array-insert')extra=(variation==='edge'?n:r(0,n))+', '+r(-25,30);
  if(id==='array-delete')extra=String(variation==='edge'?n-1:r(0,n-1));
  if(id==='indexing')extra=String(variation==='edge'?(r(0,1)?n:-1):r(0,n-1));
  if(['linear-search','binary-search','linked-list'].includes(id))extra=String(variation==='edge'||noNum.test(q)?100+r(0,25):a[r(0,n-1)]);
  if(id==='two-pointers')extra=String(n<2||variation==='edge'||noNum.test(q)?100+r(0,25):a[0]+a[n-1]);
  if(id==='sliding-window')extra=String(r(1,n));
  if(id==='circular-queue')extra=String(variation==='edge'?1:r(1,Math.max(1,Math.min(n,7))));
  if(id==='hash')extra=String(Math.min(24,Math.max(1,new Set(a).size+(variation==='edge'?0:r(1,5)))));
  return [asValues(a),extra];
}
function graphs(t,q,variation,r){
  const requested=q.match(/\b(\d+)\s*(?:vertices|nodes)\b/);
  const n=requested?safeInt(Number(requested[1]),2,8,'Vertex count'):variation==='edge'?r(3,5):r(4,7);
  const directed=/\bdirected\b/.test(q)&&!/\bundirected\b/.test(q);
  const weighted=t.id==='dijkstra';
  const start=r(0,n-1), joined=variation==='edge'&&n>=3?Math.max(2,n-1):n;
  const vertices=[start,...range(n,i=>i).filter(i=>i!==start)];
  const edges=[], known=new Set();
  const add=(a,b)=>{
    if(a===b)return;
    const k=directed?a+'>'+b:[a,b].sort().join('-');
    if(known.has(k))return;known.add(k);
    edges.push(letter(a)+(directed?'>':'-')+letter(b)+(weighted?':'+r(1,14):''));
  };
  for(let i=1;i<joined;i++)add(vertices[r(0,i-1)],vertices[i]);
  if(variation==='edge'&&n>=4){
    // An edge between vertices outside the reachable component keeps them visible.
    // If there is only one free vertex, point it into the component for directed graphs.
    if(n-joined>=2)add(vertices[joined],vertices[joined+1]);
    else if(directed)add(vertices[joined],start);
    else {
      // Represent an unreachable pair without falsely adding isolated vertices to the parser.
      edges.length=0;known.clear();
      add(vertices[0],vertices[1]);add(vertices[2],vertices[3]);
      for(let i=4;i<n;i++)add(vertices[2],vertices[i]);
    }
  }else if(variation==='edge'&&n===3){
    edges.length=0;known.clear();add(vertices[1],vertices[2]);
  }
  const available=variation==='edge'?Math.min(2,n):joined;
  for(let i=0;i<Math.max(1,available-2);i++)add(vertices[r(0,available-1)],vertices[r(0,available-1)]);
  return [edges.join(' '),letter(start)];
}
function matrices(t,q,variation,r){
  const minimum=t.id==='hourglass'?3:1;
  const size=q.match(/\b(\d+)\s*x\s*(\d+)\b/);
  const rows=size?safeInt(Number(size[1]),minimum,6,'Rows'):r(minimum,variation==='edge'?Math.max(3,minimum):5);
  const cols=size?safeInt(Number(size[2]),minimum,6,'Columns'):r(minimum,variation==='edge'?Math.max(3,minimum):5);
  const offset=r(-16,8), search=t.id==='matrix-search';
  const grid=range(rows,i=>range(cols,j=>search?offset+(variation==='repeats'?1:3)*i+(variation==='repeats'?1:2)*j:variation==='edge'?r(-18,-1):variation==='repeats'?r(-1,2):r(-8,18)));
  const target=search?String(variation==='edge'||noNum.test(q)?offset+40:grid[r(0,rows-1)][r(0,cols-1)]):null;
  return [grid.map(asValues).join('; '),target];
}

export function createVisualExample(current,{description='',variation='mixed',seed=0,last=null}={}){
  const resolved=resolveVisualPrompt(description,current), t=resolved.topic,q=resolved.q;
  let variant=variationIds.includes(variation)?variation:'mixed';
  if(/\b(?:duplicates|repeats|repeated)\b/.test(q))variant='repeats';
  if(noNum.test(q)||/\b(?:edge case|corner case|disconnected)\b/.test(q))variant='edge';
  const r=rng(seed);
  function example(){
    if(t.format==='array')return arrays(t,q,variant,r);
    if(t.format==='graph')return graphs(t,q,variant,r);
    if(t.format==='matrix')return matrices(t,q,variant,r);
    if(t.format==='size'){
      const specified=q.match(/\bn\s+(\d+)\b/);
      return [String(specified?safeInt(Number(specified[1]),1,100000,'Input size'):variant==='edge'?r(95000,100000):r(20,12000)),null];
    }
    if(t.format==='pair'){
      const n=r(2,10);return [n+', '+(variant==='edge'?(r(0,1)?0:n):r(1,n-1)),null];
    }
    if(t.format==='expression'){
      const a=r(-10,16),b=r(1,9),c=r(1,9);return [[a,b,variant==='repeats'?b:c,variant==='edge'?'-':'*','+'].join(' '),null];
    }
    return [...t.defaults];
  }
  let values=example();
  for(let i=0;i<8&&last&&String(last)===String(values);i++)values=example();
  const frames=trace(t.run,t.parse(...values));
  return {topic:t,values,frames,variation:variant};
}

