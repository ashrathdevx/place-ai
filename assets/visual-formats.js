import {workCounts,spaceCounts} from './visual-foundations.js';

// A format is a view of a validated trace. It never changes frames or algorithm results.
const options={
  auto:['Auto','Pick a fitting layout'],
  blocks:['Indexed blocks','Values in order'],
  bars:['Vertical bars','Magnitude from zero'],
  changes:['Before & after','Initial and current'],
  branch:['Branching tree','Root above children'],
  sideways:['Sideways tree','Parent to child, left to right'],
  calls:['Tree + call stack','Live recursive calls'],
  nodes:['Node map','Vertices and links'],
  layers:['Layered route map','Grouped by hops from start'],
  adjacency:['Adjacency matrix','Read edges by row and column'],
  stack:['Vertical stack','Most recent at the top'],
  conveyor:['Conveyor','Read from left to right'],
  ring:['Circular buffer','Watch indices wrap'],
  counts:['Side-by-side counts','Exact operation or space counts'],
  curves:['Growth curves','Compare scaling as n increases'],
  slots:['Memory slots','See extra storage visually'],
  cells:['Matrix grid','Read by row and column'],
  coordinates:['Coordinate table','Labeled rows and columns'],
  links:['Linked nodes','Follow pointer arrows'],
  pointers:['Pointer table','Read each link directly'],
  pascal:['Pascal triangle','Rows of binomial coefficients'],
  lifetime:['Storage slots','Local and allocated objects'],
};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const formatLabel=id=>options[id]?.[0]??'Auto';
export const formatHint=id=>options[id]?.[1]??'';
export function formatOptions(topic){
  const {id,format,group}=topic;
  if(['inorder','preorder','postorder'].includes(id))return ['branch','sideways','calls'];
  if(id==='heap')return ['branch','sideways'];
  if(id==='adjacency')return ['adjacency'];
  if(format==='graph')return ['nodes','layers','adjacency'];
  if(['stack','postfix'].includes(id))return ['stack','conveyor'];
  if(id==='queue')return ['conveyor','blocks'];
  if(id==='circular-queue')return ['ring','conveyor'];
  if(format==='size')return ['counts','curves',...(id==='space-complexity'?['slots']:[])];
  if(format==='matrix')return ['cells','coordinates'];
  if(group==='lists')return ['links','pointers'];
  if(format==='pair')return ['pascal'];
  if(group==='foundations')return ['lifetime'];
  if(id==='indexing'||id==='hash')return ['blocks'];
  const plain=['blocks','bars'];
  return group==='sorting'||['prefix-sum','array-insert','array-delete'].includes(id)?[...plain,'changes']:plain;
}
export function selectedFormat(topic,request='auto',previous=null,skipPrevious=false){
  const legal=formatOptions(topic);
  if(legal.includes(request)&&!skipPrevious)return request;
  return skipPrevious?legal[(legal.indexOf(previous)+1)%legal.length]:legal[0];
}
export function formatThumbnail(id){
  const rect=(x,y,w,h,r=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>';
  const dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="4"/>';
  const path=d=>'<path d="'+d+'"/>';
  const tiles=(x,y)=>[0,1,2,3].map(i=>rect(x+i*11,y,8,8)).join('');
  let art;
  if(id==='auto')art=path('M12 21V10H23 M41 10H52V21 M52 31V37H41 M23 37H12V31')+dot(32,24)+path('M23 24H28 M36 24H41');
  else if(id==='bars')art=[8,18,12,25].map((h,i)=>rect(12+i*11,37-h,8,h)).join('');
  else if(id==='changes')art=tiles(11,11)+tiles(11,27);
  else if(['branch','sideways','calls'].includes(id)){
    art=id==='sideways'?path('M12 23L30 13M12 23L30 33M30 13L49 8M30 13L49 19')+[[12,23],[30,13],[30,33],[49,8],[49,19]].map(([x,y])=>dot(x,y)).join(''):
      path('M29 11L16 25M29 11L42 25M16 25L8 37M16 25L23 37')+[[29,11],[16,25],[42,25],[8,37],[23,37]].map(([x,y])=>dot(x,y)).join('')+(id==='calls'?rect(49,16,11,6)+rect(49,25,11,6):'');
  }else if(['nodes','layers','links'].includes(id)){
    art=id==='links'?path('M12 24H53')+[12,25,38,51].map(x=>dot(x,24)).join(''):
      id==='layers'?path('M14 24L31 12M14 24L31 34M31 12L51 24M31 34L51 24')+[[14,24],[31,12],[31,34],[51,24]].map(([x,y])=>dot(x,y)).join(''):
      path('M30 10L13 24L29 37L52 29L48 13L30 10M13 24L52 29')+[[30,10],[13,24],[29,37],[52,29],[48,13]].map(([x,y])=>dot(x,y)).join('');
  }else if(['adjacency','cells','coordinates','pointers'].includes(id))art=[0,1,2].map(i=>[0,1,2,3].map(j=>rect(11+j*11,9+i*10,8,7)).join('')).join('');
  else if(id==='stack')art=[0,1,2,3].map(i=>rect(21,7+i*9,21,6)).join('');
  else if(id==='ring')art=path('M32 8L48 16V32L32 40L16 32V16Z')+[[32,8],[48,16],[48,32],[32,40],[16,32],[16,16]].map(([x,y])=>dot(x,y)).join('');
  else if(id==='counts')art=rect(11,13,40,5)+rect(11,23,21,5)+rect(11,33,30,5);
  else if(id==='curves')art=path('M9 8V38H55 M11 36Q38 34 52 7 M11 36L53 22 M11 36Q20 30 53 30');
  else if(id==='slots')art=tiles(11,12)+rect(11,29,8,8)+rect(22,29,30,8);
  else if(id==='pascal')art=dot(32,10)+dot(25,21)+dot(39,21)+dot(18,33)+dot(32,33)+dot(46,33);
  else art=tiles(11,19);
  return '<svg viewBox="0 0 64 48" aria-hidden="true">'+art+'</svg>';
}
export function graphAdjacency(f){
  const names=f.values;
  const matrix=names.map(()=>names.map(()=>[]));
  for(const {a,b,weight,directed} of f.edges){
    const i=names.indexOf(a),j=names.indexOf(b);
    if(i<0||j<0)continue;
    matrix[i][j].push(f.weighted?weight:1);
    if(!directed)matrix[j][i].push(f.weighted?weight:1);
  }
  return matrix;
}
export function graphLayers(f){
  const names=f.values, start=f.start??names[0];
  const hops=new Map([[start,0]]), queue=[start];
  for(let i=0;i<queue.length;i++){
    const a=queue[i];
    for(const edge of f.edges){
      const b=edge.a===a?edge.b:!edge.directed&&edge.b===a?edge.a:null;
      if(b!=null&&!hops.has(b)){hops.set(b,hops.get(a)+1);queue.push(b);}
    }
  }
  const max=Math.max(0,...hops.values());
  const levels=Array.from({length:max+1},(_,h)=>({label:h===0?'Start':h+' '+(h===1?'hop':'hops'),nodes:names.filter(n=>hops.get(n)===h)}));
  const unreachable=names.filter(n=>!hops.has(n));
  if(unreachable.length)levels.push({label:'Unreachable',nodes:unreachable});
  return levels;
}

const showNumber=v=>typeof v==='number'?v.toLocaleString('en-US'):String(v??'·');
const numericSlots=['--vw-mint','--vw-accent-blue','--vw-amber'];
export function alternateDiagram(id,f,{base,first,shape,tone}){
  const tile=(value,i,frame=f)=>shape(frame.values,i,frame);
  const empty='<div class="vw-empty" data-build="label">Empty structure</div>';
  if(id==='bars'){
    if(!f.values.length)return empty;
    const min=Math.min(0,...f.values.filter(Number.isFinite));
    const max=Math.max(0,...f.values.filter(Number.isFinite));
    const span=Math.max(1,max-min), baseline=(max/span)*100;
    return '<div class="vw-format-scroll"><div class="vw-signed-bars" role="list" aria-label="Indexed values as signed bars" style="--count:'+f.values.length+';--baseline:'+baseline+'%">'+f.values.map((v,i)=>{
      if(v==null)return '<div class="vw-signed-column" role="listitem" aria-label="Index '+i+' is empty"><div class="vw-signed-track" data-build="shape"></div><small data-build="label">'+i+'</small></div>';
      const size=Math.abs(v)/span*100, top=v>0?baseline-size:baseline;
      return '<div class="vw-signed-column" role="listitem" data-tone="'+tone(i)+'" data-sign="'+(v<0?'negative':'positive')+'" aria-label="Index '+i+', value '+esc(v)+'"><div class="vw-signed-track" data-build="shape"><i style="--bar-top:'+top+'%;--bar-size:'+size+'%"></i></div><b data-build="label">'+esc(v)+'</b><small data-build="label">['+i+']</small></div>';
    }).join('')+'</div></div>';
  }
  if(id==='changes'){
    const a=first??f, cls=' class="vw-tiles vw-diff-row"';
    return '<div class="vw-diff"><section><h5>Original input</h5><div'+cls+'>'+a.values.map((v,i)=>tile(v,i,a)).join('')+'</div></section><section><h5>Current step</h5><div'+cls+'>'+(f.values.length?f.values.map((v,i)=>'<div class="vw-diff-slot" data-changed="'+String(v!==a.values[i])+'">'+tile(v,i)+'</div>').join(''):empty)+'</div></section></div>';
  }
  if(id==='calls'){
    const stack=[...(f.stack??[])].reverse();
    return '<div class="vw-call-layout" data-call-action="'+esc(f.label.toLowerCase())+'">'+base('branch')+'<aside aria-label="Current recursive calls"><h5>Call stack <small>top first</small></h5>'+(stack.length?'<ol>'+stack.map((call,i)=>'<li data-build="shape" data-top="'+(i===0)+'"><b data-build="label">'+esc(call.value)+'</b><span data-build="label">'+esc(call.phase)+'</span></li>').join('')+'</ol>':'<p data-build="label">No calls yet.</p>')+'</aside></div>';
  }
  if(id==='adjacency'||id==='coordinates'){
    const graph=f.kind==='graph'&&Array.isArray(f.edges);
    const cols=graph?f.values.length:f.cols;
    if(!cols)return base('nodes');
    const data=graph?graphAdjacency(f):Array.from({length:Math.ceil(f.values.length/cols)},(_,r)=>f.values.slice(r*cols,(r+1)*cols));
    const headers=graph?f.values:f.headers;
    return '<div class="vw-format-scroll"><table class="vw-format-table"><caption data-build="label">'+(graph?(f.weighted?'Edge weights · — means no edge':'Edges · 1 means connected'):id==='adjacency'?'Adjacency matrix':'Cell coordinates')+'</caption><thead><tr><th scope="col">'+(graph?'From / To':'Row / Col')+'</th>'+Array.from({length:cols},(_,c)=>'<th scope="col" data-build="label">'+esc(headers?.[c]??c)+'</th>').join('')+'</tr></thead><tbody>'+data.map((row,r)=>'<tr><th scope="row" data-build="label">'+esc(headers?.[r]??r)+'</th>'+row.map((v,c)=>{
      const state=graph?(f.active.includes(r)?tone(r):f.active.includes(c)?tone(c):''):tone(r*cols+c);
      return '<td data-tone="'+state+'" data-build="shape"><span data-build="label">'+esc(graph?(v.length?v.join(' / '):'—'):v)+'</span></td>';
    }).join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  if(['stack','conveyor'].includes(id)){
    const order=f.values.map((_,i)=>i);
    if(id==='stack')order.reverse();
    const heading=id==='stack'?'Top of stack':f.vars?.front!=null?'Physical slot order':'Front → back';
    return '<div class="vw-container-layout" data-container="'+id+'"><small data-build="label">'+heading+'</small><div class="vw-container-slots">'+(order.length?order.map(i=>tile(f.values[i],i)).join(''):empty)+'</div>'+(f.vars?.front!=null?'<small data-build="label">Front: '+f.vars.front+' · Next write: '+f.vars.next+'</small>':'')+'</div>';
  }
  if(id==='ring'){
    const n=f.values.length;
    const width=n>12?550:320, middle=width/2,r=middle-32;
    const xy=i=>[middle+Math.cos(i/n*2*Math.PI-Math.PI/2)*r,middle+Math.sin(i/n*2*Math.PI-Math.PI/2)*r];
    return '<svg class="vw-format-ring" role="img" aria-label="Circular buffer slots. Front '+f.vars.front+', next write '+f.vars.next+'. Values: '+esc(f.values.map(showNumber).join(', '))+'" viewBox="0 0 '+width+' '+width+'"><circle data-build="edge" class="vw-ring-track" cx="'+middle+'" cy="'+middle+'" r="'+r+'"/><text x="'+middle+'" y="'+(middle-6)+'" data-build="label">Front: '+f.vars.front+'</text><text x="'+middle+'" y="'+(middle+15)+'" data-build="label">Next write: '+f.vars.next+'</text>'+f.values.map((v,i)=>{
      const [x,y]=xy(i);
      return '<g data-tone="'+tone(i)+'"><title>Index '+i+', '+esc(showNumber(v))+'</title><circle data-build="shape" class="vw-ring-node" cx="'+x+'" cy="'+y+'" r="20"/><text data-build="label" x="'+x+'" y="'+(y+4)+'">'+esc(showNumber(v))+'</text><text data-build="label" x="'+x+'" y="'+(y+33)+'" class="vw-ring-index">['+i+']</text></g>';
    }).join('')+'</svg>';
  }
  if(id==='pointers'){
    return '<div class="vw-format-scroll"><table class="vw-format-table"><caption>Pointer targets · values can repeat, node indexes cannot</caption><thead><tr><th scope="col">Node</th><th scope="col">Value</th>'+(f.back?'<th scope="col">Previous</th>':'')+'<th scope="col">Next</th></tr></thead><tbody>'+f.values.map((v,i)=>{
      const next=f.links.find(([a])=>a===i)?.[1];
      const prev=f.links.find(([,b])=>b===i)?.[0];
      return '<tr data-tone="'+tone(i)+'"><th scope="row">#'+i+'</th><td>'+esc(v)+'</td>'+(f.back?'<td>'+esc(prev==null?'null':'#'+prev)+'</td>':'')+'<td>'+esc(next==null?'null':'#'+next)+'</td></tr>';
    }).join('')+'</tbody></table></div>';
  }
  if(id==='curves'){
    const ns=[...new Set([1,2,4,8,16,32,64,128,256,512,1000,2000,5000,10000,20000,50000,100000,f.n])].sort((a,b)=>a-b);
    const counts=n=>f.model==='space'?spaceCounts(n):f.model==='constraints'?[n,n*n]:workCounts(n);
    const max=Math.log10(1+Math.max(...counts(100000)));
    const x=n=>44+Math.log10(n)/5*352,y=v=>162-Math.log10(1+v)/max*126;
    return '<div class="vw-growth-view"><svg role="img" aria-label="Model growth curves; current n is '+f.n+'" viewBox="0 0 420 187"><path data-build="shape" class="vw-chart-axis" d="M44 21V162H395"/><line data-build="edge" class="vw-chart-cursor" x1="'+x(f.n)+'" x2="'+x(f.n)+'" y1="22" y2="162"/>'+f.values.map((value,i)=>'<polyline data-build="edge" style="--series:var('+numericSlots[i]+')" points="'+ns.map(n=>x(n)+','+y(counts(n)[i])).join(' ')+'"/><circle data-build="label" style="--series:var('+numericSlots[i]+')" cx="'+x(f.n)+'" cy="'+y(value)+'" r="4"/>').join('')+'<text data-build="label" x="43" y="181">1</text><text data-build="label" x="199" y="181">input size (n)</text><text data-build="label" x="364" y="181">100k</text></svg><ul>'+f.rows.map((row,i)=>'<li><span style="--series:var('+numericSlots[i]+')"></span>'+esc(row)+' <b>'+showNumber(f.values[i])+'</b></li>').join('')+'</ul><small>Exact counts at n = '+showNumber(f.n)+'. Both axes use a log scale; zero counts sit on the baseline.</small></div>';
  }
  if(id==='slots'){
    return '<div class="vw-memory-layout">'+f.rows.map((label,i)=>'<section><h5>'+esc(label)+'</h5><div class="vw-slot-row">'+Array.from({length:Math.min(10,f.values[i])},(_,j)=>'<i aria-hidden="true" data-build="shape">'+(j===9&&f.values[i]>10?'…':'')+'</i>').join('')+'</div><p data-build="label">'+showNumber(f.values[i])+' extra '+(f.values[i]===1?'slot':'slots')+'</p></section>').join('')+'<small>Input not counted. The strip summarizes storage; the label gives the exact count.</small></div>';
  }
  return null;
}

