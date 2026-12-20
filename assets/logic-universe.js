// Keep motion outside the algorithm. Rewinding always uses the original snapshot.
export function inspectFrame(frames, index, topic) {
  const frame=frames[index], prior=frames[index-1];
  const removed=topic==='queue' ? frames.reduce((n,f,k)=>n+Number(k<=index&&f.label==='Remove'),0) : 0;
  return frame.values.map((value,i)=>{
    const origin=frame.ids?.[i]??i+removed;
    const slot=frame.cols ? '['+Math.floor(i/frame.cols)+', '+i%frame.cols+']'
      : frame.kind==='memory' ? ['Block local','Dynamic'][i]
      : frame.rows?.[i]??(frame.kind==='graph'?'Vertex '+value:'Slot '+i);
    const before=prior?.values[i];
    const active=frame.active.includes(i);
    const changed=Boolean(prior)&&JSON.stringify(before)!==JSON.stringify(value);
    const source=frame.ids&&prior?.ids ? prior.ids.indexOf(origin) : -1;
    const from=frame.source!=null&&active?frame.source:
      source>=0&&prior.ids[i]!==origin?source:
      topic==='queue'&&frame.label==='Remove'?i+1:i;
    const links=frame.links?.filter(([a])=>a===i).map(([,b])=>b);
    const edges=frame.edges?.filter(e=>e.a===value||(!e.directed&&e.b===value))
      .map(e=>(e.a===value?e.b:e.a)+(e.weight==null?'':' ('+e.weight+')'));
    const relation=edges?'Outgoing: '+(edges.join(', ')||'none'):
      links?'Links to: '+(links.join(', ')||'none'):'';
    return {slot,value,origin,active,changed,before,from,relation};
  });
}

const show=v=>v===undefined?'absent':v===null?'empty':String(v);
export function universe(stage,frames,index,topic,pace,stop) {
  const frame=frames[index], cells=inspectFrame(frames,index,topic);
  const scene=stage.querySelector('.vw-scene');
  const canvas=scene.querySelector('.vw-canvas');
  const panel=document.createElement('section');
  panel.className='lu-panel';
  panel.setAttribute('aria-label','Logic Universe');
  const row=document.createElement('div'), detail=document.createElement('output');
  row.className='lu-rail';
  row.dataset.topic=topic;
  if(frame.cols) row.style.setProperty('--columns',frame.cols);
  const caption=document.createElement('strong');
  caption.textContent=frame.label+' · '+(frame.active.length?'Active: '+frame.active.map(i=>cells[i]?.slot??i).join(', '):'Step '+(index+1)+' of '+frames.length);
  const buttons=[];
  function select(i) {
    const cell=cells[i];
    for(const [k,b] of buttons.entries()) b.setAttribute('aria-pressed',String(k===i));
    detail.textContent=[cell.slot,cell.changed?show(cell.before)+' → '+show(cell.value):show(cell.value),
      frame.ids?'Source item '+cell.origin:null,cell.relation,cell.active?'Active':null].filter(Boolean).join(' · ');
  }
  cells.forEach((cell,i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.dataset.active=String(cell.active);
    const label=document.createElement('small'), payload=document.createElement('b');
    label.textContent=cell.slot;
    payload.textContent=show(cell.value);
    b.append(label,payload);
    if(cell.active) b.setAttribute('aria-current','step');
    if(frame.range&&(i<frame.range[0]||i>frame.range[1]))b.classList.add('lu-out');
    b.onclick=()=>{stop();select(i)};
    buttons.push(b);
    row.append(b);
  });
  panel.append(caption,row,detail);
  if(['binary-search','linear-search','indexing','arrays'].includes(topic)){
    const lab=document.createElement('details'), title=document.createElement('summary');
    title.textContent='Bug lab · Can you find the last value?';
    lab.append(title);
    const values=frames[0].values;
    const target=values.at(-1);
    const broken=values.slice(0,-1).indexOf(target), correct=values.indexOf(target);
    lab.append('Linear scan for '+target+' with i < n − 1: '+(broken<0?'missed': 'found at '+broken)+
      '. With i < n: found at '+correct+'. The first loop skips the final slot.'+
      (broken>=0?' An earlier duplicate hides this bug.':''));
    lab.ontoggle=()=>{if(lab.open)stop()};
    panel.append(lab);
  }
  canvas.before(panel);
  if(!cells.length) detail.textContent='Empty structure';
  else select(Math.max(0,cells.findIndex(c=>c.active)));
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!row.animate)return;
  const rects=buttons.map(b=>b.getBoundingClientRect());
  cells.forEach(({from,active,changed},i)=>{
    const token=buttons[i].lastElementChild;
    const dx=rects[from]?rects[from].x-rects[i].x:0;
    const dy=rects[from]?rects[from].y-rects[i].y:0;
    if(dx||dy)token.animate([
      {transform:'translate('+dx+'px,'+dy+'px)'},
      {transform:'translate('+dx/2+'px,'+(dy/2+(dx>0?-13:13))+'px)'},
      {transform:'none'}],{duration:Math.min(650,395/pace),easing:'ease-in-out'});
    else if(active||changed)token.animate([{transform:topic==='stack'?'translateY(-15px)':'scale(.84)',opacity:.45},{transform:'none',opacity:1}],{duration:230/pace});
  });
}

export function race(stage, first, second, left, right) {
  const metric=typeof left.vars?.comparisons==='number'&&typeof right.vars?.comparisons==='number'?'comparisons':'edges inspected';
  const counts=[left,right].map(f=>f.vars?.[metric]);
  if(!counts.every(Number.isFinite))return;
  const result=document.createElement('output');
  result.className='lu-panel';
  result.style.gridColumn='1 / -1';
  result.textContent='Complexity race · '+metric+' so far — '+first+': '+counts[0]+' · '+second+': '+counts[1]+'. Same input, independent operation counts.';
  stage.prepend(result);
}
