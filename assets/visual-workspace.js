import {learningStore,requestedEntry,TRACE_VERSION,activeClock} from './learning-universe.js';
import {openSaveExample} from './save-example-ui.js';
import {alternateDiagram,formatOptions,formatLabel,formatHint,formatThumbnail,selectedFormat,graphLayers} from './visual-formats.js';
import {createVisualExample,visualStyles,styleId} from './visual-generator.js';
import {growthSizes} from './visual-foundations.js';
import {topics,groups,lookup,defaultTopic,examples,compareOptions,lessonFor,lessonTopics,explain} from './visual-registry.js';
import {languageLesson,lessonLanguages} from './visual-language.js';
import {teaching} from './visual-lessons.js';
import {trace,ints} from './visual-engine.js';
import {mountBinaryReplay} from './binary-replay.js';
import {studioConceptFor} from '/logic-studio/integration.js';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const href=id=>'/visualize?topic='+encodeURIComponent(id);
const btn=(text,a,attrs='')=>'<button type="button" data-action="'+a+'" '+attrs+'>'+text+'</button>';
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('place-visual-'+key))??fallback;}catch{return fallback;}};
const set=(key,value)=>{try{localStorage.setItem('place-visual-'+key,JSON.stringify(value));return true;}catch{return false;}};
const buttonState=(node,active)=>node?.setAttribute('aria-pressed',String(active));
const panes=['Learn','Subtopics','Examples','Problems','Complexity'];
const modes=['Explore','Visual Studio','Generate Visual','Compare'];
const curated={
  arrays:{title:'Array Sum',level:'Beginner',slug:'array-sum',description:'Add n signed integers.',constraints:'1 ≤ n ≤ 1,000. Use a 64-bit accumulator.',sample:'5 ⏎ 1 2 3 4 5 → 15',hint:'Update a running total as each value is read.',input:['1,2,3,4,5',null]},
  'binary-search':{title:'First Occurrence',level:'Beginner',slug:'binary-search',description:'Find the first index of x in an ascending array, or return −1.',constraints:'1 ≤ n ≤ 100,000. Values fit a signed 32-bit integer.',sample:'7 4 ⏎ 1 3 4 4 4 8 9 → 2',hint:'Find the first position whose value is at least x, then check equality. The basic demo only finds any match.',input:null},
  stack:{title:'Balanced Brackets',level:'Beginner',slug:'balanced-brackets',description:'Decide whether brackets are nested correctly.',constraints:'1 ≤ length ≤ 100,000. Only ()[]{} are allowed.',sample:'{[()]} → YES',hint:'Push each opening bracket. Each closing bracket must match the most recent unmatched opener.',input:null},
  bfs:{title:'Shortest Unweighted Route',level:'Intermediate',slug:'shortest-path',description:'Count the fewest edges from vertex 1 to vertex n, or return −1 if unreachable.',constraints:'Undirected graph. Up to 100,000 vertices and 200,000 edges in Arena.',sample:'5 4 ⏎ 1 2 ⏎ 2 5 ⏎ 1 3 ⏎ 3 4 → 2',hint:'Mark distance the first time a vertex enters the queue.',input:['A-B B-E A-C C-D','A']},
};
const binaryLines={
  c:{compare:4,'raise-low':5,'lower-high':6,found:4,missing:8},
  cpp:{compare:4,'raise-low':5,'lower-high':6,found:4,missing:8},
  python:{compare:4,'raise-low':7,'lower-high':9,found:5,missing:10}
};
const practiceFor=t=>curated[t.id];
const normalized=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
const aliases=id=>({'insertion':'sorting','bfs':'graphs graph shortest path','linear-search':'searching','memory':'allocation stack heap c++ ra ii','pointer':'node struct','array-insert':'insertion arrays','array-delete':'deletion arrays','linked-list':'linked nodes','inorder':'binary search tree bst tree traversal','hash':'dictionary hashmap hash map','postfix':'rpn expression','dijkstra':'weighted graph shortest path','circular-queue':'ring circular array queues','hourglass':'matrix matrices','matrix-search':'2d matrices','combinations':'permutation pascal probability','doubly-linked-list':'double linked list'})[id]??'';
const searchIndex=t=>normalized([t.title,t.id,groups[t.group],t.aliases,aliases(t.id),lessonFor(t)?.[2]].join(' '));
const topicMatches=q=>{
  const raw=q.trim().toLowerCase();
  if(raw==='tc')return[lookup('time-complexity')];
  if(raw==='sc')return[lookup('space-complexity')];
  if(raw==='idx')return[lookup('indexing')];
  if(raw==='c++'||raw==='cpp')return topics.filter(t=>t.group==='foundations'||t.id==='arrays');
  const exact=normalized(raw),keywords=exact.split(' ').filter(Boolean);
  return topics.filter(t=>keywords.every(k=>searchIndex(t).includes(k))).sort((a,b)=>Number(normalized(b.title)===exact)-Number(normalized(a.title)===exact));
};
const topicStorage=read('progress',{});const progress=topicStorage&&typeof topicStorage==='object'&&!Array.isArray(topicStorage)?topicStorage:{};
const traversals=['inorder','preorder','postorder'];
const traversalLabel={inorder:'Inorder',preorder:'Preorder',postorder:'Postorder'};
const isTraversal=t=>traversals.includes(t.id);
const stateLabels={call:'Entering call',record:'Recording value',return:'Returning to parent',compare:'Comparing',update:'Updated',visit:'Current',range:'In range',done:'Confirmed',out:'Ruled out'};
const activeState=f=>f.traversal&&f.label==='Enter'?'call':f.traversal&&f.label==='Visit'?'record':f.traversal&&f.label==='Return'?'return':f.label==='Compare'?'compare':f.label==='Done'?'done':['Write','Insert','Remove','Accumulate','Add'].includes(f.label)?'update':'visit';
function valueState(f,t,i){
  if(f.active.includes(i))return activeState(f);
  if(f.label==='Done'&&t.group==='sorting')return 'done';
  if(f.range){
    if(i>=f.range[0]&&i<=f.range[1])return 'range';
    if(['binary-search','linear-search','two-pointers'].includes(t.id))return 'out';
  }
  if(f.seen?.includes(f.values[i])||f.visitedIndices?.includes(i))return 'done';
  return '';
}
const valueLabels={negative:'Below 0',zero:'0',small:'Above 0, below 5',medium:'5 to below 10',large:'10 or more'};
const valueBand=value=>typeof value!=='number'?'':value<0?'negative':value===0?'zero':value<5?'small':value<10?'medium':'large';
const shape=(values,i,f,t,showValues)=>{
  const raw=values[i]??'·', state=valueState(f,t,i), band=showValues?valueBand(values[i]):'';
  const caption=f.kind==='memory'?['Block local','Dynamic'][i]:f.kind==='matrix'&&f.headers?f.headers[Math.floor(i/f.cols)]+f.headers[i%f.cols]:i;
  const Index=f.kind==='index-lab';
  const contents='<small data-build="label">'+esc(f.kind==='matrix'&&typeof caption==='number'?Math.floor(i/f.cols)+','+i%f.cols:caption)+'</small><b data-build="label">'+esc(raw)+'</b>'+(state&&state!=='range'&&state!=='out'?'<span class="vw-tile-mark" aria-hidden="true">'+({compare:'?',update:'↻',visit:'•',done:'✓'}[state]??'')+'</span>':'');
  const attrs='class="vw-tile" data-build="shape" data-tone="'+state+'" data-value-band="'+band+'" aria-label="'+esc((Index?'Index ':'')+caption+': '+raw+(state?', '+stateLabels[state]:''))+'"';
  return Index?'<button type="button" '+attrs+' data-action="probe-index" data-value="'+i+'">'+contents+'</button>':'<div '+attrs+'>'+contents+'</div>';
};
function baseDiagram(f,positions,t,showValues,id){
  if(f.kind==='foundation-bars'){
    const max=f.model==='space'?100001:10000000000;
    const axis=Math.log10(1+max);
    return '<div class="vw-model"><div class="vw-model-caption"><span>INPUT SIZE</span><strong>'+f.n.toLocaleString('en-US')+'</strong></div><div class="vw-model-rows">'+f.values.map((v,i)=>{
      const width=v<=0?0:Math.max(5,(Math.log10(1+v)/axis)*100);
      const decision=f.model==='constraints'?(v<=f.budget?'Fits the model budget':'Over the model budget'):'';
      return '<div class="vw-model-row" data-series="'+i+'"><div data-build="label"><b>'+esc(f.rows[i])+'</b><strong>'+v.toLocaleString('en-US')+'</strong></div><div class="vw-bar" data-build="shape" aria-hidden="true"><span style="width:'+width+'%"></span>'+(f.model==='constraints'?'<i class="vw-budget-line" style="left:'+(Math.log10(1+f.budget)/axis)*100+'%"></i>':'')+'</div><small>'+esc(f.forms[i])+(decision?' · <span class="vw-budget" data-fits="'+String(v<=f.budget)+'">'+esc(decision)+'</span>':'')+'</small></div>';
    }).join('')+'</div><small class="vw-model-note">Bars share a fixed log scale so you can compare sizes as n changes. Read the labels for exact counts.</small></div>';
  }
  if(f.kind==='pascal')return '<div class="vw-pascal">'+f.values.map((row,i)=>'<div class="'+(f.active.includes(i)?'active':'')+'">'+row.map((n,j)=>{
    const cell=f.cell;
    const role=cell?.row===i&&cell.column===j?'result':cell?.row-1===i&&cell.column>0&&cell.column<cell.row&&(j===cell.column-1||j===cell.column)?'source':'';
    return '<b data-build="label" data-role="'+role+'" aria-label="Row '+i+', column '+j+': '+n+(role?' ('+role+')':'')+'">'+n+'</b>';
  }).join('')+'</div>').join('')+'</div>';

  if(['graph','tree','linked'].includes(f.kind)&&f.values.length){
    const n=f.values.length, depth=Math.floor(Math.log2(n));
    const sideways=f.kind==='tree'&&id==='sideways';
    const layers=f.kind==='graph'&&id==='layers'?graphLayers(f):null;
    const h=f.kind==='linked'?116:sideways?Math.max(152,2**depth*59+30):f.kind==='tree'?96+depth*72:layers?Math.max(186,Math.max(...layers.map(l=>l.nodes.length))*60+58):270;
    const width=f.kind==='linked'?Math.max(260,n*65+26):sideways?Math.max(270,depth*100+90):f.kind==='tree'?Math.max(290,2**depth*78):layers?Math.max(400,layers.length*78):600;
    const minWidth=f.kind==='linked'&&n>5?n*45:layers&&layers.length>5?layers.length*55:0;
    const pos=f.values.map((value,i)=>{
      if(f.kind==='linked')return [n===1?width/2:30+i*(width-60)/(n-1),58];
      if(f.kind==='tree'){
        const d=Math.floor(Math.log2(i+1)), j=i+1-2**d;
        return sideways?[45+d*100,h*(j+.5)/2**d]:[width*(j+.5)/2**d,48+d*72];
      }
      if(layers){
        const column=layers.findIndex(level=>level.nodes.includes(value)), row=layers[column].nodes.indexOf(value);
        return [width*(column+.5)/layers.length,51+(h-62)*(row+.5)/layers[column].nodes.length];
      }
      if(positions?.has(value))return positions.get(value);
      return [300+Math.cos((i/n-.25)*2*Math.PI)*190,135+Math.sin((i/n-.25)*2*Math.PI)*100];
    });
    const edges=f.kind==='graph'?f.edges.map(x=>[f.values.indexOf(x.a),f.values.indexOf(x.b),x.directed,x.weight]):f.links.map(([a,b])=>[a,b,f.kind==='linked',null]);
    const lines=edges.map(([a,b,arrow,w])=>{
      const [x,y]=pos[a], [u,v]=pos[b], dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
      if(!d)return '';
      const k=21/d,x1=x+dx*k,y1=y+dy*k,x2=u-dx*(k+.015),y2=v-dy*(k+.015);
      const nx=-dy/d*5,ny=dx/d*5;
      const tip=(a,b,sign)=>'<path class="vw-arrow" d="M '+(a-sign*10*dx/d+nx)+' '+(b-sign*10*dy/d+ny)+' L '+a+' '+b+' L '+(a-sign*10*dx/d-nx)+' '+(b-sign*10*dy/d-ny)+'"/>';
      const live=f.edge?.[0]===a&&f.edge?.[1]===b;
      return '<line data-build="edge" class="'+(live?'vw-branch '+f.direction:'')+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>'+(arrow?tip(x2,y2,1):'')+(f.back?tip(x1,y1,-1):'')+(f.weighted&&w!=null?'<text data-build="label" class="edge-weight" x="'+((x+u)/2+nx*2)+'" y="'+((y+v)/2+ny*2)+'">'+w+'</text>':'');
    }).join('');
    const heads=layers?layers.map((level,c)=>'<text data-build="label" class="vw-layer-head" x="'+(width*(c+.5)/layers.length)+'" y="23">'+esc(level.label)+'</text>').join(''):'';
    return '<svg class="vw-structure" data-kind="'+f.kind+'" style="--structure-min:'+minWidth+'px" viewBox="0 0 '+width+' '+h+'" width="'+width+'" height="'+h+'" role="img" aria-label="'+esc(f.kind+' values: '+f.values.join(', '))+'">'+heads+lines+pos.map(([x,y],i)=>{
      const tone=valueState(f,t,i);
      const phase=f.traversal&&f.active.includes(i)?f.label.toLowerCase():'';
      const queued=f.stack?.some(node=>node.index===i);
      return '<g '+(f.kind==='graph'?'data-vertex="'+esc(f.values[i])+'" ':'')+'data-tone="'+tone+'" data-phase="'+phase+'" data-waiting="'+Boolean(queued&&phase==='')+'"><title>'+esc(f.values[i]+(tone?' · '+stateLabels[tone]:''))+'</title><circle data-build="shape" cx="'+x+'" cy="'+y+'" r="21"/><text data-build="label" x="'+x+'" y="'+(y+6)+'">'+esc(f.values[i])+'</text></g>';
    }).join('')+'</svg>';
  }
  if(!f.values.length)return '<div class="vw-empty">Empty structure</div>';
  return '<div class="vw-tiles'+(f.kind==='matrix'?' matrix':'')+'"'+(f.cols?' style="--cols:'+f.cols+'"':'')+'>'+f.values.map((_,i)=>shape(f.values,i,f,t,showValues)).join('')+'</div>';
}
function diagram(f,positions,t,showValues,id,first,reveal=false){
  if(!id)return baseDiagram(f,positions,t,showValues,null);
  const safe=selectedFormat(t,id);
  const base=which=>baseDiagram(f,positions,t,showValues,which??safe);
  const alternative=alternateDiagram(safe,f,{base,first,shape:(values,i,frame)=>shape(values,i,frame,t,showValues),tone:i=>valueState(f,t,i)});
  return '<div class="vw-format-canvas" data-format="'+safe+'" data-reveal="'+String(reveal)+'">'+(alternative??base())+(safe==='layers'?'<small class="vw-format-note" data-build="label">Columns show hops from the start, not weighted distance.</small>':'')+'</div>';
}
const curves=[
  ['O(1)',()=>1,'var(--vw-text)'],['O(log n)',n=>Math.log2(n)||1,'var(--vw-mint)'],['O(n)',n=>n,'var(--vw-amber)'],['O(n log n)',n=>n*Math.log2(n)||1,'#3f7fa5'],['O(n²)',n=>n*n,'var(--vw-error)'],['O(2ⁿ)',n=>2**n,'#699544'],
];
// Adapted from Shadcn Studio’s Bento Cards #10 (21st.dev): one source
// branches into a staggered list. Lessons stay still and clickable after reveal.

// Adapt the supplied Wheel Carousel to real lessons without any external photos.
const wheelQuotes=Object.freeze({
  "indexing": "The first slot starts at zero.",
  "time-complexity": "Count the work, not the seconds.",
  "space-complexity": "Make every extra slot earn its place.",
  "constraints": "The limits tell you where to start.",
  "memory": "Where a value lives shapes how long it lasts.",
  "pointers": "An address is not the value it points to.",
  "arrays": "Every element has an address. Start at zero.",
  "array-insert": "Make room before you move in.",
  "array-delete": "Close the gap, one shift at a time.",
  "linear-search": "One look at a time is enough.",
  "binary-search": "One good comparison cuts the search in half.",
  "prefix-sum": "Remember the past to sum a range.",
  "two-pointers": "Two ends can lead to one answer.",
  "sliding-window": "Move the window, not all the work.",
  "kadane": "Keep what helps. Start fresh when it hurts.",
  "insertion": "Keep the prefix sorted, one value at a time.",
  "bubble": "Small swaps can move the biggest values.",
  "merge": "Sort the halves. Trust the merge.",
  "heap-sort": "Pull the largest to its final place.",
  "linked-list": "The next link is all you need.",
  "list-reversal": "Save the next link before you turn back.",
  "doubly-linked-list": "Every step can have a way back.",
  "stack": "The last thing in is the first thing out.",
  "queue": "First in line, first out.",
  "circular-queue": "The end leads back to the beginning.",
  "postfix": "The operator comes after its operands.",
  "matrix-traversal": "A row and a column tell you where you are.",
  "hourglass": "Seven cells, one sum. Then slide.",
  "matrix-search": "One comparison can rule out a row or column.",
  "inorder": "Left, root, right. Keep that order.",
  "preorder": "Meet the root before its branches.",
  "postorder": "Visit the branches before their root.",
  "heap": "Let the smaller value rise.",
  "bfs": "Explore the nearest layer first.",
  "dfs": "Follow one path before taking another.",
  "dijkstra": "Settle the closest reachable node first.",
  "adjacency": "One cell can tell you who is connected.",
  "hash": "If a slot is taken, try the next one.",
  "combinations": "When order does not matter, count the group once."
});

function subtopicWheel(label,items){
  const id='vw-wheel-'+items[0].id;
  const choices=items.map((t,i)=>'<div role="option" id="'+id+'-'+i+'" data-wheel-option="'+i+'" data-lesson="'+esc(t.id)+'" aria-selected="'+(i===0)+'" aria-posinset="'+(i+1)+'" aria-setsize="'+items.length+'">'+esc(t.title)+'</div>').join('');
  const fixedPair=label==='C++ foundations' && items.length===2;
  const fixedFour=items.length===4 && ['Start here: DSA basics','Stacks & queues'].includes(label);
  return '<div class="vw-topic-wheel'+(fixedPair?' vw-wheel-fixed-pair':fixedFour?' vw-wheel-fixed-four':'')+'" aria-label="'+esc(label+' subtopics')+'">'+
    '<div class="vw-wheel-layout"><div class="vw-wheel-preview"><div class="vw-wheel-preview-body" role="group" aria-label="Lesson preview"><span class="vw-wheel-count"></span><strong></strong><small></small><p class="vw-wheel-description"></p></div><a class="vw-wheel-open" href="'+href(items[0].id)+'" data-topic="'+esc(items[0].id)+'">Open lesson <span aria-hidden="true">&rarr;</span></a><span class="vw-wheel-curtain" aria-hidden="true"><span class="vw-wheel-curtain-panel is-left" data-code="{ }&#10;[0]&#10;O(n)"></span><span class="vw-wheel-curtain-panel is-right" data-code="i++&#10;&lt; / &gt;&#10;return"></span><span class="vw-wheel-curtain-brand"><img src="/assets/node-icon.svg" alt="" width="30" height="30"><span>Node</span><span class="vw-wheel-curtain-divider">|</span><span>DSA</span></span><span class="vw-wheel-curtain-quote"></span></span></div>'+
    '<div class="vw-wheel-stage" role="listbox" tabindex="0" aria-label="'+esc(label+' subtopics')+'" aria-activedescendant="'+id+'-0"><span class="vw-wheel-pip" aria-hidden="true"></span>'+choices+'</div></div>'+
    '</div>';
}

function mountWheelRoots(stage,preview,options){
  const layout=stage.parentElement, pip=stage.querySelector('.vw-wheel-pip');
  const namespace='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(namespace,'svg');
  svg.setAttribute('class','vw-wheel-roots');
  svg.setAttribute('aria-hidden','true');
  const createPath=kind=>{
    const path=document.createElementNS(namespace,'path');
    path.setAttribute('class',kind);
    svg.append(path);
    return path;
  };
  const trunk=createPath('vw-wheel-trunk');
  const paths=options.map(()=>createPath('vw-wheel-branch'));
  const fixedPair=layout.parentElement.classList.contains('vw-wheel-fixed-pair');
  const fixedFour=layout.parentElement.classList.contains('vw-wheel-fixed-four');
  const fourSlots=[2,1,-2,-1];
  const tips=(fixedPair||fixedFour)?options.map(()=>{
    const dot=document.createElementNS(namespace,'circle');
    dot.setAttribute('class','vw-wheel-fixed-tip');
    svg.append(dot);
    return dot;
  }):[];
  layout.prepend(svg);
  let frame=0, until=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const n=options.length, half=Math.floor(n/2);

  function draw(){
    const selectedIndex=Number(stage.getAttribute('aria-activedescendant').split('-').pop());
    const box=layout.getBoundingClientRect(), from=preview.getBoundingClientRect(), to=stage.getBoundingClientRect(), marker=pip.getBoundingClientRect();
    const mobile=from.bottom<=to.top+1;
    const centerY=marker.top+marker.height/2-box.top;
    const markerX=marker.left+marker.width/2-box.left;
    const fromX=mobile?to.left-box.left+10:from.right-box.left;
    const fromY=mobile?from.bottom-box.top:centerY;
    const hubX=mobile?fromX:fromX+(markerX-fromX)*.47;
    trunk.setAttribute('d','M '+fromX+' '+fromY+' L '+hubX+' '+centerY);
    const stageTop=to.top-box.top;
    for(const [i,node] of options.entries()){
      const path=paths[i];
      if(node.hidden){path.setAttribute('opacity','0');continue;}
      const style=getComputedStyle(node);
      const matrix=new DOMMatrixReadOnly(style.transform==='none'?undefined:style.transform);
      const y=stageTop+node.offsetTop+matrix.m42+node.offsetHeight/2;
      const selected=i===selectedIndex;
      const targetX=selected&&!fixedPair&&!fixedFour?markerX-3:Math.max(hubX+7,to.left-box.left+node.offsetLeft+matrix.m41-6);
      if(fixedPair||fixedFour){
        const dx=targetX-hubX, dy=y-centerY;
        path.setAttribute('d',fixedPair?'M '+hubX+' '+centerY+' L '+targetX+' '+y:
          'M '+hubX+' '+centerY+' C '+(hubX+dx*.39)+' '+(centerY+dy*.13)+' '+(targetX-dx*.24)+' '+y+' '+targetX+' '+y);
        if(fixedFour)path.setAttribute('data-root-slot',String(fourSlots[i]));
        path.classList.toggle('is-active',selected);
        tips[i].setAttribute('cx',String(targetX));
        tips[i].setAttribute('cy',String(y));
        tips[i].setAttribute('r',selected?'3.7':'3');
        tips[i].classList.toggle('is-active',selected);
        continue;
      }
      const dx=targetX-hubX, dy=y-centerY;
      const fade=Math.max(0,Math.min(1,(y-stageTop)/(to.height*.19),(stageTop+to.height-y)/(to.height*.19)));
      const position=(i-selectedIndex+half+n)%n-half;
      const slot=Math.max(-3,Math.min(3,position));
      path.setAttribute('class','vw-wheel-branch'+(selected?' is-active':''));
      path.setAttribute('data-root-slot',String(slot));
      const origin='M '+hubX+' '+centerY;
      path.setAttribute('d',selected?origin+' L '+targetX+' '+centerY:
        origin+' C '+(hubX+dx*.39)+' '+(centerY+dy*.13)+' '+(targetX-dx*.24)+' '+y+' '+targetX+' '+y);
      path.setAttribute('opacity',String(fade*(selected?.95:.58+.37*Number(style.opacity))));
    }
  }
  function tick(now){
    frame=0;
    if(!layout.isConnected)return;
    draw();
    if(now<until)frame=requestAnimationFrame(tick);
  }
  function update(){
    until=performance.now()+(reduced.matches?0:255);
    if(!frame)frame=requestAnimationFrame(tick);
  }
  const observer=new ResizeObserver(update);
  observer.observe(layout);observer.observe(preview);observer.observe(stage);
  return {update};
}
function wireSubtopicWheels(catalog){
  for(const wheel of catalog.querySelectorAll('.vw-topic-wheel')){
    const stage=wheel.querySelector('.vw-wheel-stage'), options=[...stage.querySelectorAll('[data-wheel-option]')];
    const preview=wheel.querySelector('.vw-wheel-preview'), link=preview.querySelector('a');
    const body=preview.querySelector('.vw-wheel-preview-body');
    const quote=preview.querySelector('.vw-wheel-curtain-quote');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const fitPreview=()=>{
      if(body.scrollHeight>body.clientHeight+1)body.tabIndex=0;
      else body.removeAttribute('tabindex');
    };
    new ResizeObserver(fitPreview).observe(body);
    const title=preview.querySelector('strong'), meta=preview.querySelector('small'), counter=preview.querySelector('.vw-wheel-count');
    const n=options.length, wrap=x=>((x%n)+n)%n;
    const fixedPair=wheel.classList.contains('vw-wheel-fixed-pair');
    const fixedFour=wheel.classList.contains('vw-wheel-fixed-four');
    const displayOrder=fixedFour?[2,3,1,0]:options.map((_,i)=>i);
    const refreshRoots=mountWheelRoots(stage,preview,options);
    let rotation=displayOrder.indexOf(0), shown=-1, gesture=null, ignoreClick=false, wheelDelta=0;
    const paint=()=>{
      const selected=displayOrder[wrap(Math.round(rotation))];
      for(const [i,node] of options.entries()){
        if(fixedFour){
          const slot=[2,1,-2,-1][i];
          const y=slot*Math.min(stage.clientHeight*.17,68), x=Math.abs(slot)===2?-22:0;
          node.style.transform='translate('+x+'px,'+y+'px) translateY(-50%) rotate('+(slot*9)+'deg)';
          node.style.opacity=i===selected?'1':Math.abs(slot)===2?'.63':'.8';
          node.hidden=false;
          node.setAttribute('aria-selected',String(i===selected));
          continue;
        }
        if(fixedPair){
          const side=i===0?1:-1;
          const y=Math.min(stage.clientHeight*.19,70)*side;
          node.style.transform='translateY('+y+'px) translateY(-50%) rotate('+(side*9)+'deg)';
          node.style.opacity='1';
          node.hidden=false;
          node.setAttribute('aria-selected',String(i===selected));
          continue;
        }
        const off=i===selected?0:wrap(i-rotation+n/2)-n/2, distance=Math.abs(off), angle=off*.30;
        const radius=stage.clientWidth<420?167:236;
        const x=(Math.cos(angle)-1)*radius*.72, y=Math.sin(angle)*radius;
        node.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translateY(-50%) rotate('+(off*11).toFixed(1)+'deg) scale('+Math.max(.75,1-distance*.09)+')';
        node.style.opacity=String(Math.max(0,1-distance*.25));
        node.style.zIndex=String(10-Math.round(distance));
        node.hidden=distance>3.2;
        node.setAttribute('aria-selected',String(i===selected));
      }
      refreshRoots.update();
      if(shown===selected)return;
      shown=selected;
      const t=lookup(options[selected].dataset.lesson);
      stage.setAttribute('aria-activedescendant',options[selected].id);
      counter.textContent='LESSON '+String(selected+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
      title.textContent=t.title;
      quote.textContent='\u201c'+(wheelQuotes[t.id]??'Trace one step at a time.')+'\u201d';
      meta.textContent=t.difficulty+' / '+t.minutes+' min';
      const note=preview.querySelector('.vw-wheel-description');if(note)note.textContent=t.idea;
      link.href=href(t.id);link.dataset.topic=t.id;link.setAttribute('aria-label','Open '+t.title);
      body.scrollTop=0;
      fitPreview();
      if(!reduced.matches){
        preview.classList.remove('is-revealing');
        void preview.offsetWidth;
        preview.classList.add('is-revealing');
      }
    };
    if(fixedPair||fixedFour)new ResizeObserver(paint).observe(stage);
    const step=delta=>{rotation=wrap(Math.round(rotation)+delta);paint();};
    stage.addEventListener('wheel',e=>{
      if(e.ctrlKey||e.metaKey||!e.deltaY)return;
      e.preventDefault();
      wheelDelta+=e.deltaMode===0?e.deltaY:e.deltaY*16;
      if(Math.abs(wheelDelta)>=32){step(Math.sign(wheelDelta));wheelDelta=0;}
    },{passive:false});
    stage.addEventListener('keydown',e=>{
      if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft','Home','End','Enter',' '].includes(e.key)){
        e.preventDefault();e.stopPropagation();
        if(e.key==='Enter'||e.key===' '){link.click();return;}
        if(e.key==='Home'||e.key==='End'){rotation=e.key==='Home'?0:n-1;paint();return;}
        step(['ArrowDown','ArrowRight'].includes(e.key)?1:-1);
      }
    });
    stage.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      ignoreClick=false;gesture={id:e.pointerId,y:e.clientY,start:rotation};
    });
    stage.addEventListener('pointermove',e=>{
      if(!gesture||gesture.id!==e.pointerId)return;
      const delta=gesture.y-e.clientY;
      if(!ignoreClick&&Math.abs(delta)<6)return;
      if(!ignoreClick){ignoreClick=true;stage.setPointerCapture(e.pointerId);}
      rotation=wrap(gesture.start+delta/39);paint();
    });
    const end=e=>{
      if(!gesture||gesture.id!==e.pointerId)return;
      gesture=null;rotation=wrap(Math.round(rotation));paint();
    };
    for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,end);
    stage.addEventListener('click',e=>{
      if(ignoreClick){ignoreClick=false;return;}
      const option=e.target.closest('[data-wheel-option]');
      if(option){rotation=displayOrder.indexOf(Number(option.dataset.wheelOption));paint();}
    });
    paint();
  }
}

function subtopicCard(label,items,{open=false,current=null,group='',icons={},progress={},flow=false,groupHref=''}={}){
  const symbol=icons[label]??'⌘';
  const strip=(offset)=>{
    const count=6;
    const tiles=Array.from({length:count},(_,i)=>items[(i+offset)%items.length]).map(t=>'<i data-flow-ink="'+(topics.indexOf(t)%6)+'">'+esc(t.title)+'</i>').join('');
    return '<span class="vw-flow-lane"><span class="vw-flow-track"><span>'+tiles+'</span><span>'+tiles+'</span></span></span>';
  };
  const artwork=flow?'<span class="vw-flow-art" aria-hidden="true"><span class="vw-flow-perspective">'+strip(0)+strip(1)+strip(2)+'</span></span>':'';
  const heading=artwork+'<span class="vw-subtopic-source" aria-hidden="true">'+esc(symbol)+'</span>'+
    '<span class="vw-subtopic-heading"><strong>'+esc(label)+'</strong><small>'+items.length+' '+(items.length===1?'subtopic':'subtopics')+'</small></span><span class="vw-subtopic-chevron" aria-hidden="true"></span>';
  if(flow)return '<article class="vw-library-card vw-subtopic-card"><a class="vw-topic-trigger" href="'+esc(groupHref)+'">'+heading+'</a></article>';
  const nodes=items.map((t,i)=>{
    const metadata=esc(t.difficulty)+' · '+t.minutes+' min'+(progress[t.id]?.done?' · Completed':'');
    return '<li style="--vw-branch-delay:'+Math.min(i*42,420)+'ms"><a href="'+href(t.id)+'" data-topic="'+esc(t.id)+'"'+
      (t===current?' aria-current="page"':'')+'><span class="vw-subtopic-node" aria-hidden="true"></span><span class="vw-subtopic-label"><strong>'+esc(t.title)+'</strong><small>'+metadata+'</small></span><span class="vw-subtopic-arrow" aria-hidden="true">→</span></a></li>';
  }).join('');
  return '<details class="vw-library-card vw-subtopic-card"'+(group?' name="'+esc(group)+'"':'')+(open?' open':'')+'>'+
    '<summary>'+heading+'</summary><ul class="vw-subtopic-branches" aria-label="'+esc(label+' subtopics')+'">'+nodes+'</ul></details>';
}
const catalogGroups=[
  ['Start here: DSA basics',['basics'],'dsa-basics'],['C++ foundations',['foundations'],'cpp-foundations'],['Arrays & search',['arrays','matrix','sorting'],'arrays-search'],
  ['Linked lists',['lists'],'linked-lists'],['Stacks & queues',['stacks'],'stacks-queues'],['Trees, graphs & counting',['trees','graphs','other'],'trees-graphs-counting'],
];

// Decorative topic illustrations, keyed to the catalog slugs.
const catalogArtwork={
  'dsa-basics':'<rect x="58" y="16" width="76" height="77" rx="10" class="paper"/><path d="M78 16v77M66 29h5m-5 17h5m-5 17h5m-5 17h5"/><path d="m89 39 4 4 7-8m-11 22 4 4 7-8m-11 22 4 4 7-8" class="signal"/><path d="M108 39h15m-15 18h15m-15 18h15"/><path d="M43 31v14m-7-7h14m96 37h9m-4.5-4.5v9" class="fine"/>',
  'cpp-foundations':'<rect x="38" y="19" width="116" height="70" rx="10" class="paper"/><path d="M39 36h114"/><circle cx="49" cy="28" r="1.5" class="dot"/><circle cx="57" cy="28" r="1.5" class="dot"/><circle cx="65" cy="28" r="1.5" class="dot"/><path d="m70 53-10 10 10 10m52-20 10 10-10 10M104 48l-16 30" class="signal"/><path d="M23 62h6m-3-3v6m137 13h8m-4-4v8" class="fine"/>',
  'arrays-search':'<rect x="26" y="43" width="28" height="27" rx="5" class="paper"/><rect x="62" y="43" width="28" height="27" rx="5" class="paper"/><rect x="98" y="43" width="28" height="27" rx="5" class="highlight"/><rect x="134" y="43" width="28" height="27" rx="5" class="paper"/><path d="M34 56h12m24 0h12m24 0h12m24 0h12M40 78v5m36-5v5m36-5v5m36-5v5" class="fine"/><circle cx="113" cy="48" r="22" class="signal"/><path d="m129 63 16 17" class="signal"/>',
  'linked-lists':'<rect x="27" y="41" width="35" height="31" rx="7" class="paper"/><rect x="79" y="41" width="35" height="31" rx="7" class="highlight"/><rect x="131" y="41" width="35" height="31" rx="7" class="paper"/><path d="M63 56h14m-6-4 6 4-6 4m44-4h14m-6-4 6 4-6 4" class="signal"/><circle cx="45" cy="56" r="3" class="dot"/><circle cx="97" cy="56" r="3" class="dot"/><circle cx="149" cy="56" r="3" class="dot"/><path d="M35 32v-6h21m80 56h21v-6" class="fine"/>',
  'stacks-queues':'<rect x="40" y="68" width="47" height="14" rx="4" class="paper"/><rect x="40" y="49" width="47" height="14" rx="4" class="paper"/><rect x="40" y="30" width="47" height="14" rx="4" class="highlight"/><path d="M32 48v-19m-5 6 5-6 5 6" class="signal"/><rect x="105" y="54" width="16" height="23" rx="4" class="paper"/><rect x="126" y="54" width="16" height="23" rx="4" class="paper"/><rect x="147" y="54" width="16" height="23" rx="4" class="highlight"/><path d="M106 42h55m-6-5 6 5-6 5" class="signal"/>',
  'trees-graphs-counting':'<path d="M94 36 66 53m36-17 26 17m-70 11L37 79m28-13 12 13m53-13-17 13m23-15 20 15m-36 7h29" /><circle cx="98" cy="30" r="11" class="highlight"/><circle cx="62" cy="59" r="9" class="paper"/><circle cx="132" cy="59" r="9" class="paper"/><circle cx="32" cy="85" r="7" class="paper"/><circle cx="81" cy="85" r="7" class="paper"/><circle cx="108" cy="85" r="7" class="paper"/><circle cx="160" cy="85" r="7" class="paper"/><path d="M47 25h10m-5-5v10m94 4h8m-4-4v8" class="fine"/>',
};
const renderCatalogArtwork=slug=>'<svg class="vw-flip-card__art" viewBox="0 0 192 110" aria-hidden="true" focusable="false"><ellipse class="wash" cx="96" cy="57" rx="65" ry="42"/><g>'+catalogArtwork[slug]+'</g></svg>';

const orderedCatalogItems=items=>{
  const core=Object.values(lessonTopics).map(lookup).filter(t=>items.includes(t));
  return [...new Set([...core,...items])];
};
function playTopicTransition(link){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  if(reduce.matches)return false;
  if(document.querySelector('.vw-topic-transition'))return true;
  const cover=document.createElement('dialog');
  cover.className='vw-topic-transition';
  cover.setAttribute('aria-labelledby','vw-loading-topic');
  const name=link.dataset.topicLabel??link.querySelector('.vw-subtopic-heading strong')?.textContent??'subtopics';
  cover.innerHTML='<div class="vw-liquid-wave" aria-hidden="true">'+
    Array.from({length:7},()=>'<span class="vw-liquid-column"><i class="vw-liquid-drop"></i><i class="vw-liquid-bar"></i><i class="vw-liquid-bead"></i></span>').join('')+
    '</div><p id="vw-loading-topic" role="status">Opening '+esc(name)+'</p>';
  document.body.append(cover);
  cover.showModal();
  const columns=[...cover.querySelectorAll('.vw-liquid-column')];
  const start=performance.now();
  let frame=0, timer=0;
  function cleanup(){
    clearTimeout(timer);cancelAnimationFrame(frame);
    window.removeEventListener('pagehide',cleanup);
    cover.remove();
  }
  cover.addEventListener('cancel',e=>{e.preventDefault();cleanup();link.focus({preventScroll:true});},{once:true});
  window.addEventListener('pagehide',cleanup,{once:true});
  function animate(now){
    const t=(now-start)/1000;
    columns.forEach((column,i)=>{
      const phase=i*.8;
      const crest=Math.sin(t*1.45+phase);
      const wave=crest+.15*Math.sin(t*5.8+phase)+.05*Math.sin(t*11.6+phase);
      column.style.setProperty('--rise',String(.18+.82*Math.abs(wave)/1.2));
      column.style.setProperty('--drop',String(Math.min(1,Math.max(0,(crest-.66)*3))));
      column.style.setProperty('--ripple',String(.8+.19*Math.sin(t*3.5+phase)));
    });
    frame=requestAnimationFrame(animate);
  }
  frame=requestAnimationFrame(animate);
  timer=setTimeout(()=>location.assign(link.href),2350);
  return true;
}

function showTopicGroup(main,[label,sources]){
  const entries=orderedCatalogItems(topics.filter(t=>sources.includes(t.group)));
  document.body.classList.add('vw-group-route');
  document.title=label+' | Place AI Visualizer';
  main.innerHTML='<div class="page vw-page vw-group-page"><div class="vw-topic-warp" aria-hidden="true"></div>'+
    '<a class="vw-group-back" href="/visualize"><span aria-hidden="true">&larr;</span> Go back</a>'+
    '<div class="wrap vw-group-shell"><section aria-label="'+esc(label+' subtopics')+'">'+subtopicWheel(label,entries)+'</section></div></div>';
  wireSubtopicWheels(main);
  const warp=main.querySelector('.vw-topic-warp');
  void import('/vendor/warp-background.js').then(({mountTopicWarp})=>mountTopicWarp(warp))
    .catch(error=>console.warn('Could not load the topic backdrop',error));
}
export function mountVisualWorkspace(main) {
  document.body.classList.add('vw-route');
  const query=new URLSearchParams(location.search);
  const savedEntry=requestedEntry(query);let openSaved=query.has('saved')?savedEntry:null;
  let localSession=learningStore.newId(),localClock=activeClock(),seenSteps=new Set([0]),restoring=false;
  const group=!query.has('topic')&&catalogGroups.find(([, ,slug])=>slug===query.get('group'));
  if(group){showTopicGroup(main,group);return;}
  const isCatalog=q=>!q.has('topic')&&!q.has('input')&&!['binary-replay','generate'].includes(q.get('mode'));
  let library=isCatalog(query), toolsOpen=false, playbackOpen=false, labView='trace', disposeCode=null, codeToken=0, codeCase=null;
  let language=read('lesson-language',null);
  if(!Object.hasOwn(lessonLanguages,language)){
    try{language=localStorage.getItem('place-visual-native-language')==='c'?'c':'cpp';}
    catch{language='cpp';}
  }
  function selectLanguage(next){
    if(!Object.hasOwn(lessonLanguages,next))return;
    language=next;
    set('lesson-language',language);
    const menu=$('[data-lesson-language]');
    if(menu)menu.value=language;
    const open=$('.vw-note-detail')?.open;
    renderLesson();
    if(open&&lessonTab==='Learn')$('.vw-note-detail').open=true;
  }
  let showValues=read('value-colors',true)!==false;
  const unknown=query.has('topic')&&!lookup(query.get('topic'));if(unknown)library=true;
  let topic=lookup(query.get('topic')??'')??(query.get('mode')==='binary-replay'?lookup('binary-search'):defaultTopic), lessonTab='Learn', mode=query.get('mode')==='generate'?'Generate Visual':'Explore', mobile=query.get('mode')==='generate'?'visual':'learn', compare=null, independent=false;
  let step=0,otherStep=0,playing=false,timer=null,otherPlaying=false,otherTimer=null,pace=1,zoom=1;
  let visualStyle=styleId(query.get('style')??read('visual-style','midnight')), generatorDescription='', generatorTopic=null, generatorVariation='mixed';
  let draftFrames=null,draftApplied=false,draftError='',draftKey='',generation=0;
  let requestedLayout='auto', draftLayout=null, activeLayout=query.has('format')?selectedFormat(topic,query.get('format')):null, revealNext=false, generating=false;
  let prediction=false, draft=null, focus=false, drag=null, treePrompt=false, treeFeedback='';
  const positions=new Map();
  let args=[...topic.defaults],frames=trace(topic.run,topic.parse(...args)),other=[];
  if(topic.format==='size')step=frames.length-1;
  let split=Math.min(62,Math.max(32,Number(read('split',42))||42));
  let showTheory=true, queryText='';
  
  const mark=key=>{progress[topic.id]={...progress[topic.id], [key]:true};set('progress',progress);};
  if(!library)mark('seen');
  main.innerHTML='<div class="page vw-page"><div class="wrap vw-shell"><header class="vw-head"><div class="vw-word"><p>PLACE AI <span> / </span> DSA WORKSPACE</p><h1 id="vw-catalog-title">Data Structures and Algorithms</h1></div><div class="vw-search"><label for="vw-find">Search topics</label><input id="vw-find" type="search" placeholder="Search indexing, Big O, trees…" autocomplete="off" aria-controls="vw-results" aria-expanded="false"><div class="vw-emb-search-host"></div><div id="vw-results" class="vw-results" hidden></div></div></header><div class="vw-catalog" aria-label="DSA topic library"></div><div class="vw-toolbar"></div><nav class="vw-mobile" aria-label="Workspace panel">'+btn('Learning','panel-learn')+btn('Visualization','panel-visual')+'</nav><div class="vw-layout"><aside class="vw-learning" aria-label="Learning workspace"><nav class="vw-tabs" aria-label="Learning tabs"></nav><div class="vw-lesson"></div></aside><div class="vw-grip" role="separator" tabindex="0" aria-label="Resize learning panel" aria-orientation="vertical" aria-valuemin="32" aria-valuemax="62"></div><section class="vw-visual" aria-label="Interactive visual workspace"><nav class="vw-work-switch" aria-label="Topic workspace">'+btn('Visualize','view-trace')+btn('Code','view-code')+'<span>Explore the example, then test your understanding.</span></nav><div class="vw-trace-pane"><nav class="vw-modes" aria-label="Visualization modes"></nav><div class="vw-field controller"></div><div class="vw-controls"></div><div class="vw-stage"></div><div class="vw-status" role="status"></div></div><div class="vw-code-pane" hidden></div></section></div></div></div>';
  const $=s=>main.querySelector(s);
  const layout=$('.vw-layout'), results=$('#vw-results'), search=$('#vw-find'), shell=$('.vw-shell');
  const page=$('.vw-page');
  let catalogRendered=false;
  const applySplit=()=>{layout.style.setProperty('--split',split+'%');$('.vw-grip').setAttribute('aria-valuenow',split);};
  applySplit();
  const grip=$('.vw-grip');let dragging=false;
  grip.onpointerdown=e=>{dragging=true;grip.setPointerCapture(e.pointerId);};
  grip.onpointermove=e=>{if(!dragging)return;const r=layout.getBoundingClientRect();split=Math.round(Math.min(62,Math.max(32,(e.clientX-r.left)/r.width*100)));applySplit();};
  grip.onlostpointercapture=()=>{dragging=false;set('split',split);};
  grip.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();split=Math.min(62,Math.max(32,split+(e.key==='ArrowLeft'?-2:2)));applySplit();set('split',split);};
  const updateURL=()=>{
    const url=new URL(location.href);
    url.searchParams.set('topic',topic.id);
    for(const key of ['mode','round','guesses','input','target'])url.searchParams.delete(key);
    history.pushState(null,'',url.pathname+url.search);
  };
  const halt=()=>{playing=false;clearTimeout(timer);timer=null;};
  const status=msg=>$('.vw-status').textContent=msg;
  const haltOther=()=>{otherPlaying=false;clearTimeout(otherTimer);otherTimer=null;};
  const ready=()=>{halt();haltOther();step=0;otherStep=0;treePrompt=false;treeFeedback='';localSession=learningStore.newId();localClock=activeClock();seenSteps=new Set([0]);};
  const capture=()=>({kind:'classic',version:TRACE_VERSION,topic:topic.id,label:topic.title+(compare?' vs '+compare.title:''),args:[...args],style:visualStyle,language,format:activeLayout||'',compare:compare?.id||'',independent,indices:[step,independent?otherStep:Math.min(step,Math.max(0,other.length-1))],lengths:[frames.length,...(other.length?[other.length]:[])],speed:pace,visited:[[...seenSteps]]});
  const captureActivity=()=>{if(!restoring&&!library&&frames.length){seenSteps.add(Math.min(step,frames.length-1));learningStore.recordSession(localSession,capture(),{completed:seenSteps.size===frames.length&&step>=frames.length-1,seconds:localClock()});}};
  /* From Uiverse.io by gharsh11032000 - https://uiverse.io/gharsh11032000/selfish-owl-57
     MIT License, Copyright (c) gharsh11032000 (Harsh Gupta) */
  function renderCatalog(){
    if(catalogRendered)return;
    catalogRendered=true;
    const descriptions={
      'dsa-basics':'Build a foundation in indexing, constraints, and complexity.',
      'cpp-foundations':'Explore how C++ handles memory, lifetimes, pointers, and structures.',
      'arrays-search':'Work through arrays, matrices, searching, and sorting.',
      'linked-lists':'Follow links, reverse lists, and find where they intersect.',
      'stacks-queues':'See how stacks, queues, and expression evaluation work.',
      'trees-graphs-counting':'Explore traversals, networks, and counting patterns.',
    };
    $('.vw-catalog').innerHTML='<div class="vw-studio-entry" style="display:flex;justify-content:flex-end;margin:0 0 14px"><a class="button secondary" href="/visualize?concept=sort">Explore all simulations</a></div><ul class="vw-flip-grid">'+catalogGroups.map(([label,sources,slug])=>{
      const title=label==='Start here: DSA basics'?'DSA basics':label;
      const count=topics.filter(t=>sources.includes(t.group)).length;
      const href='/visualize?group='+encodeURIComponent(slug);
      const details=count+(count===1?' subtopic':' subtopics');
      return '<li><a class="vw-flip-card vw-topic-trigger" href="'+esc(href)+'" data-topic-label="'+esc(title)+'" aria-label="'+esc(title+', '+details+', open subtopics')+'">'+
        '<span class="vw-flip-card__face" aria-hidden="true">'+renderCatalogArtwork(slug)+'<span>'+esc(title)+'</span></span>'+
        '<div class="vw-flip-card__content"><h2>'+esc(title)+'</h2><p>'+esc(descriptions[slug])+'</p>'+
        '<div class="vw-flip-card__footer"><span>'+esc(details)+'</span><strong>Open subtopics <span aria-hidden="true">↗</span></strong></div></div></a></li>';
    }).join('')+'</ul>';
  }

  function catalog(push=false){
    ready();clearCode();labView='trace';library=true;focus=false;topic=defaultTopic;queryText='';search.value='';
    if(push)history.pushState(null,'','/visualize?view=catalog');
    $('#binary-replay')?.remove();hideResults();render();
  }
  function pick(t,{push=true}={}){
    if(!t)return;
    ready();clearCode();labView='trace';library=false;toolsOpen=false;playbackOpen=false;focus=false;mobile='learn';topic=t;mark('seen');compare=null;independent=false;other=[];mode='Explore';draft=null;draftFrames=null;draftApplied=false;draftError='';draftKey='';draftLayout=null;activeLayout=null;requestedLayout='auto';revealNext=false;generatorTopic=null;generatorDescription='';lessonTab='Learn';zoom=1;positions.clear();
    args=[...t.defaults];frames=trace(t.run,t.parse(...args));if(t.format==='size')step=frames.length-1;if(push){updateURL();$('#binary-replay')?.remove();}
    hideResults();search.value='';queryText='';render();status('');
  }
  function make(argsToUse,second=compare){
    if(argsToUse[0].length>350||String(argsToUse[1]??'').length>32)throw Error('This input is too long.');
    const next=trace(topic.run,topic.parse(...argsToUse));
    const nextOther=second?trace(second.run,second.parse(...argsToUse)):[];
    ready();frames=next;other=nextOther;args=[...argsToUse];if(topic.format==='size'&&mode==='Explore')step=frames.length-1;status('');render();
  }
  const openResults=()=>{
    if(library){renderCatalog();return;}
    const found=topicMatches(queryText);
    results.innerHTML=found.length?found.map(t=>'<a href="'+href(t.id)+'" data-topic="'+t.id+'"><b>'+esc(t.title)+'</b><small>'+esc(groups[t.group])+' · '+t.difficulty+'</small></a>').join(''):'<p role="status">No matching topics. Try a name like arrays, pointers or BFS.</p>';
    results.hidden=false;search.setAttribute('aria-expanded','true');
  };
  function hideResults(){results.hidden=true;search.setAttribute('aria-expanded','false');}
  search.oninput=()=>{queryText=search.value;openResults();};
  search.onfocus=openResults;
  const catalogControl=()=>$('.vw-catalog .vw-flip-card');
  const foundCatalogLink=catalogControl;
  search.onkeydown=e=>{
    if(e.key==='Escape'){hideResults();return;}
    if(e.key==='ArrowDown'){e.preventDefault();(library?(foundCatalogLink()):results.querySelector('a'))?.focus();}
    if(e.key==='Enter'){const t=topicMatches(queryText)[0];if(t){e.preventDefault();if(studioConceptFor(new URLSearchParams({topic:t.id}))){location.assign(href(t.id));return;}pick(t);showTopic();}}
  };
  results.onkeydown=e=>{
    if(e.key==='Escape'){search.focus();hideResults();return;}
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();const links=[...results.querySelectorAll('a')],i=links.indexOf(document.activeElement);
    if(i===0&&e.key==='ArrowUp')search.focus();else links[Math.min(links.length-1,i+(e.key==='ArrowDown'?1:-1))]?.focus();
  };
  $('.vw-search').addEventListener('focusout',e=>{if(!$('.vw-search').contains(e.relatedTarget))hideResults();});
  const showTopic=()=>{$('.vw-topic').focus({preventScroll:true});window.scrollTo(0,0);};
  let headingRequested=false;
  function mountCatalogHeading(){
    if(headingRequested)return;
    headingRequested=true;
    const hold=window.placePageLoaderHold?.();
    const heading=$('#vw-catalog-title');
    void import('/vendor/animated-text.js').then(({mountAnimatedText})=>{
      mountAnimatedText(heading,window.placePageLoaderReady);
    }).catch(error=>console.warn('Could not animate the catalog title',error)).finally(()=>hold?.());
  }
  function tabbar(items,current,action){
    return items.map(value=>btn(esc(value),action,'data-value="'+esc(value)+'" aria-pressed="'+(current===value)+'"')).join('');
  }
  function render(){
    page.dataset.visualStyle=visualStyle;
    page.dataset.library=String(library);
    if(!library)$('.vw-not-found')?.remove();
    $('#vw-catalog-title').hidden=!library;
    $('.vw-catalog').hidden=!library;
    $('.vw-toolbar').hidden=library;
    $('.vw-mobile').hidden=library;
    layout.hidden=library;
    if(library){mountCatalogHeading();renderCatalog();return;}
    const i=topics.indexOf(topic), previous=topics[i-1], next=topics[i+1];
    $('.vw-toolbar').innerHTML='<div><p class="vw-path"><a href="/visualize" data-catalog>← All topics</a> <span>/</span> '+esc(groups[topic.group])+'</p><h1 class="vw-topic" tabindex="-1">'+esc(topic.title)+'</h1><small>'+topic.difficulty+' · '+topic.minutes+' min</small></div><div class="vw-top-actions"><label class="vw-language">Language <select data-lesson-language>'+Object.entries(lessonLanguages).map(([id,label])=>'<option value="'+id+'"'+(id===language?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'+(studioConceptFor(new URLSearchParams({topic:topic.id}))?'<a class="button small secondary" href="'+href(topic.id)+'">Animated visualizer</a>':'')+btn('Save example','notebook-save')+'<a class="button small secondary" href="/profile?tab=saved">Notebook</a>'+btn(focus?'Exit focus':'Focus view','focus','aria-pressed="'+focus+'"')+btn(progress[topic.id]?.book?'Bookmarked':'Bookmark','book','aria-pressed="'+Boolean(progress[topic.id]?.book)+'"')+'<details class="vw-topic-nav"><summary>Topic options</summary><div>'+(previous?'<a href="'+href(previous.id)+'" data-topic="'+previous.id+'">← '+esc(previous.title)+'</a>':'')+(next?'<a href="'+href(next.id)+'" data-topic="'+next.id+'">'+esc(next.title)+' →</a>':'')+btn(showTheory?'Hide lesson':'Show lesson','collapse')+'</div></details></div>';
    page.dataset.live=String(topic.group==='basics'&&mode==='Explore');page.dataset.focus=String(focus);layout.dataset.collapsed=String(!showTheory);layout.dataset.panel=mobile;
    buttonState($('[data-action="panel-learn"]'),mobile==='learn');buttonState($('[data-action="panel-visual"]'),mobile==='visual');
    $('.vw-tabs').innerHTML=tabbar(panes,lessonTab,'lesson');
    $('.vw-modes').innerHTML='<div class="vw-mode-title"><span class="vw-kicker">SIMULATION</span><b>'+esc(mode==='Explore'?(topic.group==='basics'?'Live experiment':'Step through the example'):mode)+'</b></div>'+btn(toolsOpen?'Hide tools':'More tools','tools','aria-expanded="'+toolsOpen+'" aria-controls="vw-mode-tools"')+(mode==='Explore'?btn('Generate example','open-generator'):'')+'<div id="vw-mode-tools" '+(toolsOpen?'':'hidden')+'>'+tabbar(modes,mode,'mode')+'</div>';
    renderLesson();
    renderMode();
    buildControls();
    renderFrame();
    syncLab();
  }
  function clearCode(){
    codeToken++;
    disposeCode?.();disposeCode=null;codeCase=null;
    const pane=$('.vw-code-pane');
    if(pane)pane.replaceChildren();
  }
  function syncLab(){
    const coding=labView==='code', root=$('.vw-code-pane');
    $('.vw-trace-pane').hidden=coding;root.hidden=!coding;
    buttonState($('[data-action="view-trace"]'),!coding);
    buttonState($('[data-action="view-code"]'),coding);
    if(!coding||root.firstChild)return;
    if(language==='python'){
      const [, ,rule,code]=languageLesson(topic.id,language,teaching[topic.id]);
      root.innerHTML='<section class="vc-lab" aria-label="Python example"><h2>Python example</h2><p>'+esc(rule)+'</p><pre tabindex="0"><code>'+esc(code)+'</code></pre><p>Run this excerpt in a Python environment with the input from the worked example.</p></section>';
      return;
    }
    const token=++codeToken;
    root.textContent='Opening the code editor…';
    void import('./visual-code.js').then(({mountTopicCode})=>{
      if(token!==codeToken)return;
      disposeCode=mountTopicCode(root,topic,codeCase??args,{autoLoad:Boolean(codeCase)||String(args)!==String(topic.defaults),language,onLanguageChange:selectLanguage});
    }).catch(()=>{if(token===codeToken)root.textContent='The code editor could not load. Refresh to retry.';});
  }
  function renderLesson(){
    const dest=$('.vw-lesson'), t=topic, l=lessonFor(t), list=examples(t);
    if(lessonTab==='Subtopics'){
      dest.innerHTML='<h3>Topic map</h3><div class="vw-subtopic-map">'+Object.entries(groups).map(([id,label])=>
        subtopicCard(label,topics.filter(x=>x.group===id),{open:t.group===id,current:t,group:'vw-map-topic',progress})
      ).join('')+'</div>';return;
    }
    if(lessonTab==='Examples'){
      dest.innerHTML='<h3>Load an example</h3><p>Try the same algorithm on different inputs.</p>'+list.map(([label,example],i)=>'<div class="vw-entry"><h4>'+esc(label)+'</h4><code>'+esc(example.filter(x=>x!=null).join(' | '))+'</code>'+ '<div class="vw-field-actions">'+btn('Visualize example','example','data-value="'+i+'"')+btn('Code this example','code-example','data-value="'+i+'"')+'</div></div>').join('');return;
    }
    if(lessonTab==='Problems'){
      const practice=practiceFor(t);
      const variants=examples(t).slice(0,2).map(([name,values],index)=>
        '<div class="vw-entry"><h4>'+esc(name)+' · worked practice</h4><p>'+esc(t.title)+'</p><code>'+esc(values.filter(value=>value!=null).join(' | '))+'</code><details><summary>Hint</summary><p>'+esc(teaching[t.id][2])+'</p></details>'+btn('Visualize sample','example','data-value="'+index+'"')+'</div>').join('');
      dest.innerHTML='<h3>Practice</h3>'+(practice?'<div class="vw-entry"><p class="vw-kicker">'+esc(practice.level)+'</p><h4>'+esc(practice.title)+'</h4><p>'+esc(practice.description)+'</p><p><strong>Constraints:</strong> '+esc(practice.constraints)+'</p><code>'+esc(practice.sample)+'</code><details><summary>Show a hint</summary><p>'+esc(practice.hint)+'</p></details><div class="vw-field-actions"><a href="/arena/problems/'+practice.slug+'">Open problem →</a>'+(practice.input?btn('Visualize sample','practice-example'):'')+'</div></div>':'<p>Start with a worked practice example.</p>')+variants+'<a href="/arena/solve">Browse DSA practice →</a>';return;
    }
    if(lessonTab==='Complexity'){
      dest.innerHTML='<h3>Complexity lab</h3>'+(t.cost?'<dl class="vw-complexity">'+['Best time','Average time','Worst time','Auxiliary space'].map((label,i)=>'<div><dt>'+label+'</dt><dd>'+esc(t.cost[i])+'</dd></div>').join('')+'</dl>':'<p>This is a concept model, not an algorithm with a growth rate.</p>')+'<p>'+esc(t.spaceNote??'Big O describes how work or memory grows. It excludes visualization snapshots and is not a wall-clock measurement.')+'</p><label>Input size <output data-n>8</output><input data-complex type="range" min="2" max="16" value="8"></label><div data-chart></div><h4>Measured teaching steps</h4><p data-counts></p>';
      const slider=dest.querySelector('[data-complex]');slider.oninput=()=>chart(Number(slider.value));chart(8);return;
    }
    const [definition,example,rule,code]=languageLesson(t.id,language,teaching[t.id]);
    const section=(title,body)=>'<section class="vw-instruction"><div><h3>'+title+'</h3>'+body+'</div></section>';
    dest.innerHTML='<div class="vw-sequence">'+
      section('Definition','<p class="vw-definition">'+esc(definition)+'</p>')+
      section('Worked example','<p>'+esc(example)+'</p>'+btn('Load this example','lesson-example'))+
      section('Use it when','<p>'+esc(t.idea)+'</p>')+
      section('Watch out for','<p>'+esc(t.sorted?'Load data in ascending order before using this technique.':t.spaceNote??rule)+'</p>')+
      (t.cost?section('Complexity','<p>Worst-case time: '+esc(t.cost[2])+' · Auxiliary space: '+esc(t.cost[3])+'</p>'):'')+
      '<details class="vw-note-detail"><summary>Why it works · '+esc(lessonLanguages[language])+' example</summary>'+(t.sorted||t.spaceNote?'<p>'+esc(rule)+'</p>':'')+'<pre tabindex="0"><code>'+esc(code)+'</code></pre>'+btn(language==='python'?'View Python example':'Try it in '+lessonLanguages[language],'open-code')+'</details></div>'+
      (l?'<details class="vw-note-detail"><summary>Self-check: '+esc(l[5])+'</summary><p>'+esc(l[6])+'</p></details><a class="vw-notes-link" href="/learn?topic='+l[0]+'">Full lesson notes →</a>':'');

  }
  function chart(n){
    $('[data-n]').textContent=n;
    const max=Math.log2(1+2**n), coords=(x,y)=>[(x-1)/(n-1)*270+12,100-Math.log2(1+y)/max*86];
    $('[data-chart]').innerHTML='<svg viewBox="0 0 300 111" role="img" aria-label="Growth curves on a logarithmic vertical scale"><path d="M12 8V100H288" fill="none" stroke="#526066"/>'+curves.map(([,fn,color])=>'<polyline fill="none" stroke="'+color+'" stroke-width="2" points="'+Array.from({length:n},(_,i)=>coords(i+1,fn(i+1)).join(',')).join(' ')+'"/>').join('')+'</svg><small>Illustrative growth functions · logarithmic vertical scale</small><ul class="vw-legend">'+curves.map(([label,fn,color])=>'<li><span style="--legend:'+color+'"></span>'+label+': '+Math.round(fn(n)).toLocaleString()+'</li>').join('')+'</ul>';
  }
  function editor(values,generated=false){
    const name={array:'Values',size:'Input size n',pair:'n, k',expression:'Postfix tokens',matrix:'Matrix rows',graph:'Edges'}[topic.format];
    const hint={array:'Use comma-separated whole numbers.',size:'Enter n from 1 to 100,000.',pair:'Enter the set size and number chosen.',expression:'Separate each operand and operator with a space.',matrix:'Use commas between values and semicolons between rows.',graph:'A-B is undirected, A>B is directed, A-B:3 adds a weight. Drag nodes to arrange the canvas.'}[topic.format];
    return '<form class="vw-input-form"'+(generated?' id="vw-generated-input"':'')+'><label>'+name+'<input name="values" maxlength="350" required value="'+esc(values[0])+'"></label>'+(topic.defaults[1]==null?'':'<label>'+esc(topic.extra)+'<input name="extra" maxlength="32" required value="'+esc(values[1])+'"></label>')+(!generated?'<button type="submit">Load input</button>':'')+'<small>'+esc(generated&&topic.format==='graph'?'A-B is undirected, A>B is directed, and A-B:3 has weight 3.':hint)+'</small></form>';
  }
  function layoutCards(t){
    const legal=formatOptions(t);
    return ['auto',...legal].map(id=>btn(formatThumbnail(id)+'<span><b>'+formatLabel(id)+'</b><small>'+formatHint(id)+'</small></span>','diagram-format','data-value="'+id+'" aria-pressed="'+(requestedLayout===id)+'"')).join('');
  }
  function renderMode(){
    const field=$('.vw-field');
    if(mode==='Explore'&&isTraversal(topic)){
      const route=id=>href(id)+'&input='+encodeURIComponent(args[0]);
      field.innerHTML='<div class="vw-traversal-tabs" aria-label="Traversal order">'+traversals.map(id=>'<a data-topic="'+id+'" data-tree-switch href="'+esc(route(id))+'" '+(topic.id===id?'aria-current="page"':'')+'>'+traversalLabel[id]+'</a>').join('')+'</div><small>Same tree, different visit order. Switch to compare.</small>';
      return;
    }
    if(mode==='Explore'&&topic.format==='size'){
      const selected=Number(args[0]), defaults=[...new Set([...growthSizes,selected])].sort((a,b)=>a-b);
      field.innerHTML='<label class="vw-size-label">Input size n <output data-current-n>'+selected.toLocaleString('en-US')+'</output><input type="range" aria-label="Input size n" data-growth min="0" max="'+(defaults.length-1)+'" value="'+defaults.indexOf(selected)+'"></label><small>Drag to compare small and large inputs.</small>';
      $('[data-growth]').dataset.sizes=defaults.join(',');
      $('[data-growth]').setAttribute('aria-valuetext',selected.toLocaleString('en-US'));
      return;
    }
    if(mode==='Explore'&&topic.id==='indexing'){
      field.innerHTML='<p><strong>Tap a value to check its index.</strong> Explore a boundary next.</p><div class="vw-field-actions">'+btn('Try −1','probe-index','data-value="-1"')+btn('Try index n','probe-index','data-value="'+frames[0].values.length+'"')+'</div>';
      return;
    }
    if(mode==='Explore'){field.innerHTML='<label class="vw-toggle"><input type="checkbox" data-predict '+(prediction?'checked':'')+'> Predict the next action</label>';return;}
    if(mode==='Visual Studio'){
      const operationID={'stack':'','queue':'','circular-queue':'','heap':'','hash':''};
      const canEdit=topic.format==='array'&&!['memory','pointers'].includes(topic.id);
      const graphEditor=topic.format==='graph';
      field.innerHTML=editor(args)+(canEdit?'<div class="vw-field-actions">'+btn(Object.hasOwn(operationID,topic.id)?'Add value':'Append value','array-add')+btn('Remove last value','array-remove')+btn('Sort ascending','array-sort')+btn('Random values','array-random')+'</div>':'')+(graphEditor?'<div class="vw-field-actions">'+btn('Add edge','edge-add')+btn('Remove last edge','edge-remove')+'</div>':'')+'<div class="vw-field-actions">'+btn('Save setup','save')+btn('Restore setup','restore')+btn('Copy share link','share')+btn('Restore defaults','defaults')+'</div>';return;
    }
    if(mode==='Generate Visual'){
      const chosen=generatorTopic??topic.id;
      const cards=visualStyles.map(style=>btn('<img src="/assets/viz-style-'+style.id+'.png" alt="" width="480" height="224"><span><b>'+style.label+'</b><small>'+style.detail+'</small></span>','generator-style','data-value="'+style.id+'" aria-pressed="'+(visualStyle===style.id)+'"')).join('');
      field.innerHTML='<div class="vw-generator"><header><h3>Generate an example</h3><p>Pick a topic and a diagram. Auto chooses a layout that fits the algorithm.</p></header><form class="vw-generate"><label>Topic <select name="topic">'+topics.map(t=>'<option value="'+t.id+'" '+(t.id===chosen?'selected':'')+'>'+esc(t.title)+'</option>').join('')+'</select></label><label>Example type <select name="variation"><option value="mixed" '+(generatorVariation==='mixed'?'selected':'')+'>Fresh mix</option><option value="repeats" '+(generatorVariation==='repeats'?'selected':'')+'>Repeated values or patterns</option><option value="edge" '+(generatorVariation==='edge'?'selected':'')+'>Edge case</option></select></label><label class="vw-generator-prompt">Optional description<input name="request" maxlength="180" value="'+esc(generatorDescription)+'" placeholder="Merge sort with 12 integers"></label><fieldset class="vw-style-choices vw-format-choices"><legend>Diagram format</legend><div data-layout-cards>'+layoutCards(lookup(chosen)??topic)+'</div></fieldset><details class="vw-appearance"><summary>Canvas colors</summary><div class="vw-style-choices">'+cards+'</div></details><button type="submit" data-generate>'+ (draft?'Generate another example':'Generate preview')+'</button></form>'+(draft?editor(draft,true):'')+'</div>';return;
    }
    const opts=compareOptions(topic);
    if(!opts.length){field.innerHTML='<p>There’s no matched comparison for this topic. Try <a href="'+href('insertion')+'" data-topic="insertion">sorting</a>, <a href="'+href('binary-search')+'" data-topic="binary-search">search</a> or <a href="'+href('bfs')+'" data-topic="bfs">graph traversal</a>.</p>';return;}
    field.innerHTML='<label>Compare with <select data-compare><option value="">Choose an algorithm</option>'+opts.map(t=>'<option value="'+t.id+'" '+(compare===t?'selected':'')+'>'+esc(t.title)+'</option>').join('')+'</select></label><p>Both traces use identical input. Compare event counts with the same meaning, not animation length.</p>'+(compare?'<label class="vw-toggle"><input type="checkbox" data-independent '+(independent?'checked':'')+'> Control second trace independently</label>':'');
  }
  function buildControls(){
    $('.vw-controls').innerHTML=(mode==='Explore'?'<details class="vw-inline-edit"><summary>Edit example</summary>'+editor(args)+'<p role="alert"></p></details>':'')+'<div class="vw-transport">'+btn('← Previous','prev','aria-label="Previous step"')+btn('Play','play','aria-keyshortcuts="Space"')+btn('Next →','next','aria-label="Next step"')+'<span data-steps></span>'+btn(playbackOpen?'Less':'Options','playback','aria-expanded="'+playbackOpen+'" aria-controls="vw-playback-options"')+'</div><label class="vw-track"><span class="vw-sr">Timeline</span><input type="range" aria-label="Timeline" data-timeline min="0" max="'+((other.length&&!independent?Math.max(frames.length,other.length):frames.length)-1)+'" value="0"></label><div id="vw-playback-options" class="vw-views" '+(playbackOpen?'':'hidden')+'>'+btn('Reset','reset','aria-label="Reset to first step"')+btn('Go to result','end','aria-label="Last step"')+btn('−','zoom-out','aria-label="Zoom out"')+btn('Fit','fit','aria-label="Fit visualization"')+btn('+','zoom-in','aria-label="Zoom in"')+btn('Fullscreen','full')+'<label class="vw-value-switch"><input type="checkbox" data-value-colors '+(showValues?'checked':'')+'> Value colors</label><label>Speed <select data-pace aria-label="Playback speed">'+[.5,1,1.5,2,3].map(n=>'<option '+(n===pace?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div>'+(other.length&&independent?'<div class="vw-views">'+btn('Second ←','other-prev')+btn('Play second','other-play')+btn('Second →','other-next')+'</div>':'');

  }
  function treeLab(f,stackInDiagram=false){
    const next=frames.findIndex((candidate,i)=>i>step&&candidate.label==='Visit');
    const future=next<0?[]:frames.slice(next).filter(x=>x.label==='Visit').map(x=>x.active[0]).slice(0,4).sort((a,b)=>a-b);
    const order=f.visitedIndices.map((node,i)=>{
      const at=frames.findIndex(x=>x.label==='Visit'&&x.active[0]===node);
      return btn('<small>'+String(i+1).padStart(2,'0')+'</small><b>'+esc(f.values[node])+'</b>','tree-jump','data-value="'+at+'" aria-label="Jump to visit '+(i+1)+', value '+esc(f.values[node])+'"'+(at===step?' aria-current="step"':''));
    }).join('');
    const stack=f.stack.map((call,i)=>'<li '+(i===f.stack.length-1?'data-top="true"':'')+'><b>'+esc(call.value)+'</b><span>'+esc(call.phase)+(i===f.stack.length-1?' · active':' · waiting')+'</span></li>').reverse().join('');
    const pickName=i=>'Value '+f.values[i]+' (index '+i+')';
    const prompt=treePrompt&&next>=0?'<div class="vw-tree-prompt" aria-label="Predict the next visited node"><h4>Which value enters the output next?</h4><div class="vw-field-actions">'+future.map(i=>btn(esc(pickName(i)),'tree-answer','data-value="'+i+'"')).join('')+btn('Reveal','tree-reveal')+'</div></div>':'';
    return '<div class="vw-tree-lab"><div class="vw-tree-panel"><h4>Visit order <small>'+f.order.length+'/'+f.values.length+'</small></h4><div class="vw-tree-order">'+(order||'<p>No values recorded yet.</p>')+'</div></div>'+(!stackInDiagram?'<div class="vw-tree-panel"><h4>Call stack <small>active call on top</small></h4>'+(stack?'<ol class="vw-tree-stack">'+stack+'</ol>':'<p>No active calls.</p>')+'</div>':'')+(next>=0&&!treePrompt?'<div class="vw-tree-quiz">'+btn('Predict next visit','tree-predict')+'</div>':'')+prompt+(treeFeedback?'<p class="vw-tree-feedback" role="status">'+esc(treeFeedback)+'</p>':'')+'</div>';
  }
  function scene(f,t,second=false){
    const stat=Object.entries(f.vars??{}).filter(([k])=>k!=='done');
    const activeTones=new Set(f.values.map((_,i)=>valueState(f,t,i)));
    if(f.kind==='pascal'&&f.active.length)activeTones.add(activeState(f));
    const canUseBands=!['graph','tree','linked','pascal','memory','foundation-bars'].includes(f.kind);
    const usedBands=new Set(canUseBands&&showValues?f.values.map(valueBand):[]);
    const valueLegend=Object.entries(valueLabels).filter(([id])=>usedBands.has(id)).map(([id,label])=>'<span data-value-band="'+id+'">'+label+'</span>').join('');
    const legend=Object.entries(stateLabels).filter(([key])=>activeTones.has(key)).map(([key,label])=>'<span data-tone="'+key+'">'+label+'</span>').join('');

    const trace = second ? other : frames;
    const operations = [...new Set(['Ready', ...t.steps, f.label, 'Done'])];
    const execution = '<aside class="vw-execution" aria-label="Execution steps"><h4>Execution</h4><ol>' +
      operations.filter(label => trace.some(frame => frame.label === label)).map(label => {
        const active = label === f.label;
        const description = '<b>'+esc(label)+'</b><small>'+esc(explain(t,label))+'</small>';
        const attrs = active ? ' aria-current="step"' : '';
        return '<li'+(active?' data-active="true"':'')+'>'+
          (second ? '<div'+attrs+'>'+description+'</div>' : btn(description,'jump-op','data-value="'+esc(label)+'"'+attrs))+
          '</li>';
      }).join('') + '</ol>'+(t.id==='binary-search'?
        '<pre class="vw-trace-source" aria-label="'+esc(lessonLanguages[language])+' code"><code>'+
        languageLesson(t.id,language,teaching[t.id])[3].split('\n').map((line,i)=>
          '<span'+(binaryLines[language][f.operation]===i+1?' aria-current="step"':'')+'>'+esc(line)+'</span>').join('')+
        '</code></pre>':'')+'</aside>';
    return '<section class="vw-scene" data-model="'+(f.kind==='foundation-bars'?'true':'false')+'" data-traversal="'+Boolean(f.traversal)+'" aria-label="'+esc(t.title)+' trace"><div class="vw-hud"><div><small>'+esc(second?'SECOND TRACE':'WHAT TO NOTICE')+'</small><strong>'+esc(t.title)+'</strong></div><span class="vw-chip" data-tone="'+(f.invalid?'invalid':activeState(f))+'">'+esc(f.invalid?'Out of bounds':f.label)+'</span></div><div class="vw-execution-grid">'+execution+'<div class="vw-execution-visual"><div class="vw-message" aria-live="'+(playing?'off':'polite')+'">'+esc(f.message)+'</div><div class="vw-canvas"  tabindex="0" aria-label="Visualization canvas. Scroll to pan when zoomed."><div class="vw-diagram" style="--vw-span:'+zoom*100+'%;--vw-zoom:'+zoom+';font-size:'+zoom+'em">'+diagram(f,positions,t,showValues,activeLayout,second?other[0]:frames[0])+'</div></div><div class="vw-visual-key" aria-label="Visual state key">'+(legend||(f.label==='Ready'?'<span>Starting state</span>':'<span>No highlighted values</span>'))+'</div>'+(valueLegend?'<div class="vw-value-key" aria-label="Number color key"><b>Values</b>'+valueLegend+'</div>':'')+(f.traversal&&!second?treeLab(f,activeLayout==='calls'):'')+'<dl class="vw-metrics"><div><dt>Teaching steps</dt><dd>'+f.count+'</dd></div>'+stat.map(([key,val])=>'<div><dt>'+esc(key.replace(/^\w/,ch=>ch.toUpperCase()))+'</dt><dd>'+esc(val)+'</dd></div>').join('')+'</dl></div></div></section>';
  }
  function draftPreview(){
    if(draftError)return '<div class="vw-preview-empty" role="status"><b>Check your input</b><p>'+esc(draftError)+'</p><button type="submit" form="vw-generated-input" disabled>Play this example</button></div>';
    if(!draft||!draftFrames)return '<div class="vw-preview-empty"><b>Your generated example will appear here</b><p>Choose a topic and style, then select Generate preview.</p></div>';
    const frame=draftFrames[0];
    const canRemix=formatOptions(topic).length>1;
    const kind={mixed:'Fresh mix',repeats:'Repeated values or patterns',edge:'Edge case'}[generatorVariation];
    return '<section class="vw-draft" aria-label="Generated example preview"><header><div><p class="vw-kicker">GENERATED EXAMPLE</p><h4>'+esc(topic.title)+'</h4></div><span>'+formatLabel(draftLayout)+'</span></header><p>'+esc(kind)+' · '+esc(topic.idea)+'</p><div class="vw-canvas"><div class="vw-diagram">'+diagram(frame,new Map(),topic,showValues,draftLayout,frame,revealNext)+'</div></div><dl class="vw-draft-input"><div><dt>Input used in this example</dt><dd>'+esc(draft[0])+'</dd></div>'+(draft[1]!=null?'<div><dt>'+esc(topic.extra??'Parameter')+'</dt><dd>'+esc(draft[1])+'</dd></div>':'')+'</dl><p class="vw-draft-caption">'+esc(frame.message)+'</p>'+'<div class="vw-draft-actions"><button type="submit" form="vw-generated-input">Play this example</button>'+(canRemix?btn('Remix layout','remix-layout'):'')+btn('Copy example link','share-draft')+'</div></section>';
  }
  function renderFrame(){
    const f=frames[Math.min(step,frames.length-1)], slider=$('[data-timeline]'), stage=$('.vw-stage');
    if(mode==='Generate Visual'&&!draftApplied){
      page.dataset.draft='true';stage.classList.remove('is-compare');stage.innerHTML=draftPreview();revealNext=false;return;
    }
    page.dataset.draft='false';
    const old=[...stage.querySelectorAll('.vw-canvas')].map(el=>[el.scrollLeft,el.scrollTop]);
    stage.classList.toggle('is-compare',Boolean(compare&&other.length));
    const next=frames[step+1];
    const choices=next?[...new Set([next.label,...topic.steps])].slice(0,3).sort():[];
    const focusedOperation = stage.contains(document.activeElement) && document.activeElement.dataset.action==='jump-op' ? document.activeElement.dataset.value : null;
    stage.innerHTML=scene(f,topic)+(compare&&other.length?scene(other[independent?otherStep:Math.min(step,other.length-1)],compare,true):'')+(mode==='Explore'&&prediction&&next?'<details class="vw-prediction"><summary>What will happen next?</summary><p>Pick the next action, or reveal it.</p><div class="vw-field-actions">'+(choices.length>1?choices.map(label=>btn(esc(label),'predict-answer','data-value="'+esc(label)+'"')).join(''):'')+btn('Reveal next step','reveal')+'</div></details>':'');
    if(focusedOperation!==null) [...stage.querySelectorAll('[data-action="jump-op"]')].find(el=>el.dataset.value===focusedOperation)?.focus({preventScroll:true});
    [...stage.querySelectorAll('.vw-canvas')].forEach((el,i)=>{if(old[i]){el.scrollLeft=old[i][0];el.scrollTop=old[i][1];}});
    const total=other.length&&!independent?Math.max(frames.length,other.length):frames.length;
    $('[data-steps]').textContent='Step '+(step+1)+' / '+total;
    slider.value=step;slider.setAttribute('aria-valuetext','Step '+(step+1)+' of '+total);
    $('[data-action="play"]').textContent=playing?'Pause':'Play';
    const secondButton=$('[data-action="other-play"]');if(secondButton)secondButton.textContent=otherPlaying?'Pause second':'Play second';
    const end=other.length&&!independent?Math.max(frames.length,other.length)-1:frames.length-1;
    for(const action of ['reset','prev'])$('[data-action="'+action+'"]').disabled=step===0;
    for(const action of ['next','end'])$('[data-action="'+action+'"]').disabled=step>=end;
    const counts=$('[data-counts]');if(counts)counts.textContent=f.count+' teaching steps so far.'+(typeof f.vars?.comparisons==='number'?' '+f.vars.comparisons+' value comparisons and '+f.vars.writes+' array writes.':'');
  }
  function move(to,manual=true){
    if(manual)halt();
    treePrompt=false;treeFeedback='';
    const last=other.length&&!independent?Math.max(frames.length,other.length)-1:frames.length-1;
    step=Math.min(last,Math.max(0,to));
    if(step>=frames.length-1&&!progress[topic.id]?.done)mark('done');
    if(step===last)halt();
    renderFrame();captureActivity();
  }
  function tick(){if(!playing)return;timer=setTimeout(()=>{move(step+1,false);tick();},750/pace);}
  function tickOther(){
    if(!otherPlaying)return;
    otherTimer=setTimeout(()=>{otherStep=Math.min(other.length-1,otherStep+1);if(otherStep>=other.length-1)haltOther();renderFrame();tickOther();},750/pace);
  }
  async function action(a,value){
    switch(a){
      case 'open-generator':halt();haltOther();mode='Generate Visual';draftApplied=false;mobile='visual';render();$('.vw-generate [name=topic]')?.focus({preventScroll:true});break;
      case 'diagram-format':{
        const selected=lookup($('.vw-generate [name=topic]')?.value)??topic;
        requestedLayout=value==='auto'?'auto':selectedFormat(selected,value);
        main.querySelectorAll('[data-action=diagram-format]').forEach(button=>buttonState(button,button.dataset.value===requestedLayout));
        if(draft&&selected===topic&&!draftError){
          draftLayout=selectedFormat(topic,requestedLayout,draftLayout,requestedLayout==='auto');draftApplied=false;revealNext=true;renderFrame();
        }
        break;
      }
      case 'remix-layout':{
        if(!draft||draftError||formatOptions(topic).length<2)return;
        draftLayout=selectedFormat(topic,'auto',draftLayout,true);draftApplied=false;revealNext=true;
        if(requestedLayout!=='auto')requestedLayout=draftLayout;
        main.querySelectorAll('[data-action=diagram-format]').forEach(button=>buttonState(button,button.dataset.value===requestedLayout));
        renderFrame();status('New layout, same input.');break;
      }
      case 'generator-style':{
        visualStyle=styleId(value);set('visual-style',visualStyle);page.dataset.visualStyle=visualStyle;
        main.querySelectorAll('[data-action=generator-style]').forEach(button=>buttonState(button,button.dataset.value===visualStyle));
        renderFrame();break;
      }
      case 'share-draft':{
        if(!draft||draftError)return;
        const url=new URL(href(topic.id),location.origin);url.searchParams.set('input',draft[0]);if(draft[1]!=null)url.searchParams.set('target',draft[1]);url.searchParams.set('style',visualStyle);if(draftLayout)url.searchParams.set('format',draftLayout);
        try{await navigator.clipboard.writeText(url.href);status('Example link copied.');}catch{status(url.href);}break;
      }
      case 'tree-jump':move(Number(value));break;
      case 'tree-predict':{halt();treePrompt=true;treeFeedback='';renderFrame();$('.vw-tree-prompt button')?.focus({preventScroll:true});break;}
      case 'tree-reveal':case 'tree-answer':{
        const at=frames.findIndex((f,i)=>i>step&&f.label==='Visit');
        if(at<0)break;
        const node=frames[at].active[0], answer=frames[at].values[node];
        move(at);treeFeedback=(a==='tree-reveal'?'Next visit: ':Number(value)===node?'Correct. Next visit: ':'Not this time. Next visit: ')+answer+'.';
        renderFrame();$('.vw-tree-order [aria-current="step"]')?.focus({preventScroll:true});break;
      }
      case 'probe-index':make([args[0],value]);move(frames.length-1);break;
      case 'code-example':{halt();haltOther();clearCode();codeCase=examples(topic)[Number(value)][1];labView='code';mobile='visual';render();$('.vw-visual').scrollIntoView({block:'nearest'});break;}
      case 'open-code':case 'view-code':halt();haltOther();if(mode==='Generate Visual'&&draft&&!draftApplied&&!draftError){clearCode();codeCase=[...draft];}labView='code';mobile='visual';render();if(a==='open-code'){$('.vw-visual').scrollIntoView({block:'nearest'});$('[data-action="view-code"]').focus({preventScroll:true});}break;
      case 'view-trace':labView='trace';clearCode();render();break;
      case 'tools':toolsOpen=!toolsOpen;$('#vw-mode-tools').hidden=!toolsOpen;buttonState($('[data-action="tools"]'),toolsOpen);$('[data-action="tools"]').setAttribute('aria-expanded',String(toolsOpen));$('[data-action="tools"]').textContent=toolsOpen?'Hide tools':'More tools';break;
      case 'playback':playbackOpen=!playbackOpen;buildControls();renderFrame();$('[data-action="playback"]').focus({preventScroll:true});break;
      case 'jump-op':{let index=frames.findIndex((f,i)=>i>step&&f.label===value);if(index<0)index=frames.findIndex(f=>f.label===value);if(index>=0)move(index);break;}
      case 'lesson-example':labView='trace';clearCode();compare=null;other=[];mode='Explore';mobile='visual';make(topic.defaults);$('.vw-visual').scrollIntoView({block:'nearest'});$('.vw-transport [data-action="next"]').focus({preventScroll:true});break;
      case 'lesson':lessonTab=value;$('.vw-tabs').innerHTML=tabbar(panes,value,'lesson');renderLesson();renderFrame();break;
      case 'mode':ready();mode=value;if(value==='Generate Visual')draftApplied=false;if(mode!=='Compare'){compare=null;other=[];}render();status('');break;
      case 'panel-learn':case 'panel-visual':mobile=a==='panel-learn'?'learn':'visual';if(mobile==='learn')showTheory=true;render();break;
      case 'collapse':showTheory=!showTheory;render();break;
      case 'focus':focus=!focus;if(focus)mobile='visual';render();break;
      case 'book':{progress[topic.id]={...progress[topic.id],book:!progress[topic.id]?.book};const saved=set('progress',progress);render();status(saved?(progress[topic.id].book?'Bookmarked on this device.':'Bookmark removed.'):'Browser storage is unavailable.');break;}
      case 'practice-example':case 'example':labView='trace';clearCode();compare=null;other=[];mode='Explore';mobile='visual';make(a==='practice-example'?practiceFor(topic).input:examples(topic)[Number(value)][1]);break;
      case 'first': case 'reset':move(0);break;
      case 'prev':move(step-1);break;
      case 'predict-answer':{const correct=frames[step+1]?.label;if(!correct)break;move(step+1);status(value===correct?'Correct. '+frames[step].message:'The next action was '+correct.toLowerCase()+'. '+frames[step].message);break;}
      case 'reveal':case 'next':move(step+1);break;
      case 'end':move((other.length&&!independent?Math.max(frames.length,other.length):frames.length)-1);break;
      case 'play':if(treePrompt){treePrompt=false;treeFeedback='';}if(playing){halt();renderFrame();break;}if(step>=(other.length&&!independent?Math.max(frames.length,other.length):frames.length)-1)step=0;playing=true;renderFrame();tick();break;
      case 'other-play':if(otherPlaying){haltOther();renderFrame();break;}if(otherStep>=other.length-1)otherStep=0;otherPlaying=true;renderFrame();tickOther();break;
      case 'other-prev':haltOther();otherStep=Math.max(0,otherStep-1);renderFrame();break;
      case 'other-next':haltOther();otherStep=Math.min(other.length-1,otherStep+1);renderFrame();break;
      case 'zoom-in':zoom=Math.min(2.5,zoom+.25);renderFrame();break;
      case 'zoom-out':zoom=Math.max(.75,zoom-.25);renderFrame();break;
      case 'fit':zoom=1;renderFrame();$('.vw-canvas')?.scrollTo(0,0);break;
      case 'full':if(document.fullscreenElement)await document.exitFullscreen();else if($('.vw-visual').requestFullscreen)await $('.vw-visual').requestFullscreen();else {focus=!focus;render();status('Fullscreen is unavailable; use Focus for a wider view.');}break;
      case 'defaults':make(topic.defaults);break;
      case 'notebook-save':{
        if(labView==='code'){status('Switch to Visualize to save this trace. Supported custom code can be saved in the animated visualizer.');break;}
        if(mode==='Generate Visual'&&!draftApplied){status('Play the generated example before saving.');break;}
        halt();haltOther();openSaveExample(document,capture(),{entry:openSaved?.snapshot?.topic===topic.id?openSaved:null,onSaved:e=>{openSaved=e;status('Example saved to your notebook.');}});break;
      }
      case 'save':{const value=readForm();trace(topic.run,topic.parse(...value));status(set('setup-'+topic.id,value)?'Saved on this device.':'Browser storage is unavailable.');break;}
      case 'restore':{const saved=read('setup-'+topic.id,null);if(!Array.isArray(saved)||saved.length!==2)throw Error('No saved setup for this topic.');make(saved);break;}
      case 'share':{const value=readForm();trace(topic.run,topic.parse(...value));const url=new URL(href(topic.id),location.origin);url.searchParams.set('input',value[0]);if(value[1]!=null)url.searchParams.set('target',value[1]);url.searchParams.set('style',visualStyle);if(!navigator.clipboard){status(url.href);break;}try{await navigator.clipboard.writeText(url.href);status('Visualization link copied. It includes your input values.');}catch{status(url.href);}break;}
      case 'array-add':case 'array-remove':case 'array-sort':case 'array-random':{
        const value=readForm();let list=ints(value[0]);
        if(list.length>=24&&a==='array-add')throw Error('The input is full.');
        if(a==='array-add')list.push(0);
        if(a==='array-remove'){if(list.length===1)throw Error('Keep at least one value.');list.pop();}
        if(a==='array-sort')list.sort((x,y)=>x-y);
        if(a==='array-random'){list=list.map(()=>Math.floor(Math.random()*31)-15);if(topic.sorted)list.sort((x,y)=>x-y);}
        setInput(list.join(', '),value[1]);break;
      }
      case 'edge-add':case 'edge-remove':{
        const [raw,target]=readForm(), all=raw.trim().split(/[\s,]+/).filter(Boolean);
        if(a==='edge-add'){if(all.length>=20)throw Error('At most 20 edges are supported.');const pair=['A>B','B>C','C>D','D>E','E>F','F>G','G>H','H>A'].find(e=>!all.includes(e));if(!pair)throw Error('Enter an edge in the input instead.');all.push(pair);}else all.pop();if(!all.length)throw Error('Keep at least one edge.');setInput(all.join(' '),target);break;
      }
    }
  }
  const stage=$('.vw-stage');
  stage.addEventListener('pointerdown',e=>{
    const node=e.target.closest('[data-vertex]');
    if(!node||mode!=='Visual Studio'||(activeLayout&&activeLayout!=='nodes')||e.button!==0)return;
    e.preventDefault();halt();drag={id:e.pointerId,name:node.dataset.vertex};
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    const svg=stage.querySelector('svg'), mat=svg?.getScreenCTM();
    if(!mat)return;
    const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(mat.inverse());
    positions.set(drag.name,[Math.max(22,Math.min(578,point.x)),Math.max(22,Math.min(248,point.y))]);
    renderFrame();
  });
  stage.addEventListener('lostpointercapture',()=>{drag=null;});
  const readForm=(form=$('.vw-input-form'))=>{return [form.elements.namedItem('values').value,form.elements.namedItem('extra')?.value??null];};
  const setInput=(value,target)=>{const form=$('.vw-input-form');form.elements.namedItem('values').value=value;if(form.elements.namedItem('extra'))form.elements.namedItem('extra').value=target??'';status('Input edited. Select Load input to run it.');halt();renderFrame();};
  async function generate(form){
    if(generating)return;
    halt();haltOther();
    const text=form.elements.namedItem('request').value.trim();
    const t=lookup(form.elements.namedItem('topic').value)??topic;
    const variation=form.elements.namedItem('variation').value;
    const seed=(crypto.getRandomValues(new Uint32Array(1))[0]+(++generation))>>>0;
    const previous=draft&&draftKey===t.id?[...draft]:null;
    const wanted=requestedLayout, previousLayout=draftLayout;
    const button=form.querySelector('[data-generate]');
    generating=true;form.setAttribute('aria-busy','true');
    if(button){button.disabled=true;button.textContent='Generating…';}
    status('Building and validating the example…');
    await new Promise(requestAnimationFrame);
    if(!form.isConnected||mode!=='Generate Visual'){generating=false;return;}
    let result;
    try{result=createVisualExample(t,{description:text,variation,seed,last:previous});}
    finally{
      generating=false;form.removeAttribute('aria-busy');
      if(button){button.disabled=false;button.textContent=draft?'Generate another example':'Generate preview';}
    }
    if(result.topic!==topic)pick(result.topic);
    mode='Generate Visual';mobile='visual';draft=result.values;draftFrames=result.frames;
    draftKey=result.topic.id;draftError='';draftApplied=false;revealNext=true;
    requestedLayout=wanted==='auto'||!formatOptions(result.topic).includes(wanted)?'auto':wanted;
    draftLayout=selectedFormat(result.topic,requestedLayout,previousLayout,requestedLayout==='auto'&&Boolean(previousLayout));
    generatorTopic=result.topic.id;generatorDescription=text;generatorVariation=result.variation;
    halt();haltOther();clearCode();labView='trace';render();status('Example generated. Review it or run the steps.');
    if(matchMedia('(max-width:780px)').matches){
      $('.vw-draft')?.scrollIntoView({block:'nearest'});
      $('[form="vw-generated-input"]')?.focus({preventScroll:true});
    }else $('.vw-generate button[type="submit"]')?.focus({preventScroll:true});
  }
  function editDraft(){
    const values=readForm();
    try{if(values[0].length>350||String(values[1]??'').length>32)throw Error('Use a shorter input.');draftFrames=trace(topic.run,topic.parse(...values));draft=values;draftError='';}
    catch(error){draftError=error.message;}
    draftApplied=false;halt();haltOther();renderFrame();
    const run=$('.vw-input-form button[type="submit"]');if(run)run.disabled=Boolean(draftError);
  }
  main.addEventListener('click',e=>{
    const trigger=e.target.closest('a.vw-topic-trigger');
    if(trigger&&library&&!e.defaultPrevented&&e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
      const touch=e.detail>0 && (e.pointerType==='touch'||e.pointerType==='pen'||matchMedia('(hover: none)').matches);
      if(touch&&trigger.classList.contains('vw-flip-card')&&!trigger.hasAttribute('data-touch-open')){
        e.preventDefault();
        $('.vw-flip-card[data-touch-open]')?.removeAttribute('data-touch-open');
        trigger.setAttribute('data-touch-open','');
        return;
      }
      if(playTopicTransition(trigger)){e.preventDefault();return;}
    }
    const back=e.target.closest('a[data-catalog]');
    if(back&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();catalog(true);catalogControl()?.focus({preventScroll:true});window.scrollTo(0,0);return;}
    const link=e.target.closest('a[data-topic]'), button=e.target.closest('button[data-action]');
    if(link&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
      const preserve=link.hasAttribute('data-tree-switch'), currentArgs=[...args];
      const next=lookup(link.dataset.topic);
      if(next&&!preserve&&studioConceptFor(new URLSearchParams({topic:next.id})))return;
      e.preventDefault();
      if(next?.id==='bfs'&&!preserve){location.assign(href(next.id));return;}
      if(preserve&&next===topic)return;
      const destination=link.href;
      pick(next);
      if(preserve){
        mobile='visual';make(currentArgs);history.replaceState(null,'',destination);
        $('.vw-traversal-tabs [aria-current="page"]')?.focus({preventScroll:true});
      }else showTopic();
      return;
    }
    if(!button)return;
    const {action:a,value}=button.dataset;
    void action(a,value).then(()=>{if(!button.isConnected&&document.activeElement===document.body){const elements=[...main.querySelectorAll('button[data-action="'+a+'"]')];(elements.find(b=>b.dataset.value===value)??elements[0])?.focus({preventScroll:true});}}).catch(err=>status(err.message));
  });
  main.addEventListener('submit',e=>{
    if(!e.target.matches('.vw-input-form,.vw-generate'))return;
    e.preventDefault();
    if(e.target.matches('.vw-generate')){void generate(e.target).catch(err=>status(err.message));return;}
    try{
      const values=readForm(e.target);
      if(mode==='Generate Visual'){
        if(draftError)return;
        draft=values;draftApplied=true;draftError='';activeLayout=draftLayout;
        // Play starts on the same immutable frame shown in the preview, never autoplay.
        ready();frames=draftFrames;args=[...values];compare=null;other=[];render();
        $('[data-action="next"]')?.focus({preventScroll:true});
        $('.vw-controls')?.scrollIntoView({block:'nearest'});
        status('Example loaded. Use Next or Play when you are ready.');
      }else make(values);
    }catch(err){
      const feedback=e.target.closest('.vw-inline-edit')?.querySelector('[role="alert"]');
      if(feedback){feedback.textContent=err.message;e.target.querySelector('input')?.focus();}
      else status(err.message);
    }
  });
  main.addEventListener('input',e=>{
    if(mode==='Generate Visual'&&e.target.closest('.vw-input-form')){editDraft();return;}
    if(e.target.matches('[data-growth]')){
      const n=e.target.dataset.sizes.split(',')[Number(e.target.value)];
      if(!n)return;
      ready();args=[n,null];frames=trace(topic.run,topic.parse(...args));step=frames.length-1;
      $('[data-current-n]').textContent=Number(n).toLocaleString('en-US');
      e.target.setAttribute('aria-valuetext',Number(n).toLocaleString('en-US'));
      renderFrame();return;
    }
    if(e.target.matches('[data-timeline]'))move(Number(e.target.value));
    else if(e.target.closest('form')&&playing){halt();renderFrame();}
  });
  main.addEventListener('change',e=>{
    const node=e.target;
    if(node.matches('[data-lesson-language]')){
      const input=codeCase;
      clearCode();
      codeCase=input;
      selectLanguage(node.value);
      syncLab();
      return;
    }
    if(mode==='Generate Visual'&&node.matches('.vw-generate select[name="topic"]')){
      const next=lookup(node.value)??topic;
      generatorTopic=next.id;requestedLayout='auto';
      $('[data-layout-cards]').innerHTML=layoutCards(next);
    }
    if(node.matches('[data-pace]'))pace=Number(node.value);
    if(node.matches('[data-value-colors]')){showValues=node.checked;set('value-colors',showValues);renderFrame();}
    if(node.matches('[data-predict]')){prediction=node.checked;renderFrame();}
    if(node.matches('[data-independent]')){haltOther();independent=node.checked;otherStep=Math.min(step,other.length-1);buildControls();move(step);}
    if(node.matches('[data-compare]')){
      const next=lookup(node.value), previous=compare;
      try{compare=next;make(args,next);}
      catch(err){
        if(next?.sorted&&topic.id==='linear-search'){
          try{const sorted=[ints(args[0]).sort((x,y)=>x-y).join(', '),args[1]];make(sorted,next);status('Sorted the input for both traces because Binary Search requires it.');return;}catch{}
        }
        compare=previous;renderMode();status(err.message);
      }
    }
  });
  shell.addEventListener('keydown',e=>{
    if(library||labView==='code')return;
    if(e.key==='Escape'&&focus&&!e.defaultPrevented&&!e.target.closest('input')){focus=false;render();return;}
    if(e.target.closest('input,select,textarea,button,a,[role=separator]'))return;
    const a={ArrowLeft:'prev',ArrowRight:'next',' ':'play',Home:'first',End:'end'}[e.key];
    if(a&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();void action(a);}
  });
  window.addEventListener('popstate',()=>{
    const q=new URLSearchParams(location.search);
    visualStyle=styleId(q.get('style')??read('visual-style','midnight'));
    if(isCatalog(q)||(q.has('topic')&&!lookup(q.get('topic')))){catalog();return;}
    $('#binary-replay')?.remove();pick(lookup(q.get('topic'))??(q.get('mode')==='binary-replay'?lookup('binary-search'):defaultTopic),{push:false});
    if(q.get('mode')==='generate'){mode='Generate Visual';mobile='visual';render();}
    if(q.get('mode')==='binary-replay')mountBinaryReplay(main);
    if(q.has('input')){
      mobile='visual';activeLayout=q.has('format')?selectedFormat(topic,q.get('format')):null;
      try{make([q.get('input'),q.get('target')]);}catch(e){status('Shared input wasn’t loaded. '+e.message);}
    }
  });
  window.addEventListener('pagehide',()=>{halt();haltOther();if(!library){clearCode();renderFrame();}});
  window.addEventListener('pageshow',e=>{if(e.persisted&&!library)syncLab();});
  if(savedEntry?.snapshot.kind==='classic'&&savedEntry.snapshot.topic===topic.id&&!unknown){
    const s=savedEntry.snapshot;restoring=true;
    try{
      visualStyle=styleId(s.style);language=Object.hasOwn(lessonLanguages,s.language)?s.language:language;
      activeLayout=s.format?selectedFormat(topic,s.format):null;mobile='visual';mode=s.compare?'Compare':'Explore';
      compare=s.compare?compareOptions(topic).find(t=>t.id===s.compare)||null:null;
      if(s.compare&&!compare)throw Error('The saved comparison is no longer available.');
      independent=s.independent;pace=s.speed;
      make(s.args,compare);
      const compatible=s.version===TRACE_VERSION&&s.lengths[0]===frames.length&&(!compare||s.lengths[1]===other.length);
      if(compatible&&!savedEntry.replay){
        if(s.visited?.[0])seenSteps=new Set([0,...s.visited[0].filter(x=>x<frames.length)]);
        if(!query.has('saved'))localSession=savedEntry.id;
        otherStep=Math.max(0,Math.min(other.length-1,s.indices[1]||0));move(s.indices[0]||0);
      }
      if(!compatible)status('Saved input restored; trace version changed, so execution starts at the beginning.');
    }catch(e){render();status('Could not restore saved example. '+e.message);}
    finally{restoring=false;localClock=activeClock();}
  }else if(query.has('input')&&!unknown){
    mobile='visual';
    try{make([query.get('input'),query.get('target')]);}catch(e){render();status('Shared input wasn’t loaded. '+e.message);}
  }else render();
  if(!savedEntry&&(query.has('saved')||query.has('resume')||query.has('replay'))&&!unknown&&!library)status('This saved example is not available in this browser.');
  if(unknown)$('.vw-catalog').insertAdjacentHTML('beforebegin','<p class="vw-not-found" role="status">That topic wasn’t found. Pick a topic from the library below.</p>');
  mountBinaryReplay(main);
}

