// Independent vanilla-JS adaptation of the interaction concept shown by
// Kedhareswer Naidu's Contribution Skyline (21st.dev, MIT).
// Uses Place AI's own activity store. No demo contribution counts or React dependency.
import {daysEnding,summary} from './learning-universe.js';

export const PALETTES=Object.freeze({
  emerald:{label:'Emerald',tones:['#242a32','#144d3e','#11785a','#20b481','#70f5ba']},
  ocean:{label:'Ocean',tones:['#242a32','#143f64','#1b6a9f','#269ad5','#84e2ff']},
  violet:{label:'Violet',tones:['#242a32','#442c70','#7045a7','#a678e8','#d9c3ff']},
  amber:{label:'Amber',tones:['#242a32','#62431d','#a56d25','#e6a33d','#ffe19a']},
  rose:{label:'Rose',tones:['#242a32','#6a2945','#ab4064','#ed6d90','#ffc0d1']},
  slate:{label:'Slate',tones:['#242a32','#3b485b','#64758c','#a0b2c9','#e7effa']}
});
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const count=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;
const utcDate=d=>new Date(d+'T12:00:00Z');
const weekday=d=>(utcDate(d).getUTCDay()+6)%7;
const pretty=d=>utcDate(d).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const month=d=>utcDate(d).toLocaleDateString(undefined,{month:'short',timeZone:'UTC'});
const time=s=>s<60?s+' sec':s<3600?Math.floor(s/60)+'m':Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m';
export function activityLevel(a){return a===0?0:a<4?1:a<12?2:a<25?3:4;}
export function skylineModel(data,weeks=52,now=Date.now(),zone){
  weeks=[12,26,52].includes(weeks)?weeks:52;
  const dates=daysEnding(weeks*7,now,zone),lead=weekday(dates[0]);
  let total=0,active=0,busiest=null;
  const days=dates.map((date,i)=>{
    const actions=count(data.activity?.[date]?.actions),seconds=count(data.activity?.[date]?.seconds),offset=i+lead;
    total+=actions;if(actions)active++;
    const item={date,actions,seconds,week:Math.floor(offset/7),day:offset%7,level:activityLevel(actions)};
    if(actions&&(!busiest||actions>=busiest.actions))busiest=item;
    return item;
  });
  const max=busiest?.actions||1;
  return {weeks,days,total,active,busiest,streak:summary(data,now,zone).streak,
    columns:days.at(-1).week+1,first:dates[0],last:dates.at(-1),
    heights:days.map(d=>d.actions ? .22+4.4*Math.log1p(d.actions)/Math.log1p(max) : .12)};
}
export function skylineMarkup(){
 return '<section class="pu-panel pu-skyline" aria-labelledby="pu-skyline-title" data-skyline>'+
  '<header class="sky-head"><div><h2 id="pu-skyline-title">Learning activity</h2><p>Your learning skyline, built from real simulation interactions.</p></div><div class="sky-view" role="group" aria-label="Activity visualization"><button type="button" data-sky-mode="flat" aria-pressed="false">▦ <span>Calendar</span></button><button type="button" data-sky-mode="sky" aria-pressed="true">▥ <span>Skyline</span></button></div></header>'+
  '<div class="sky-metrics"><div><small>Total interactions</small><strong data-sky-total>0</strong></div><div><small>Active days</small><strong data-sky-active>0</strong></div><div><small>Busiest day</small><strong data-sky-peak>—</strong><small data-sky-peak-date></small></div><div><small>Current streak</small><strong data-sky-streak>0 days</strong></div></div>'+
  '<div class="sky-toolbar"><label>Period <select aria-label="Activity period" data-sky-weeks><option value="12">12 weeks</option><option value="26">26 weeks</option><option value="52" selected>52 weeks</option></select></label><fieldset class="sky-palettes"><legend>Colour</legend>'+Object.entries(PALETTES).map(([id,p])=>'<button type="button" data-sky-palette="'+id+'" title="'+p.label+'" aria-label="'+p.label+' palette" aria-pressed="'+(id==='emerald')+'" style="--swatch:'+p.tones[3]+'"></button>').join('')+'</fieldset><button type="button" class="sky-reset" data-sky-reset aria-label="Reset skyline angle" title="Reset angle">↺ <span>Reset angle</span></button></div>'+
  '<div class="sky-stage" data-sky-stage><canvas data-sky-canvas tabindex="0" role="application" aria-label="Interactive learning activity calendar" aria-describedby="sky-instructions"></canvas><div class="sky-tooltip" data-sky-tip hidden></div></div>'+
  '<div class="sky-selection"><button type="button" data-sky-prev aria-label="Previous activity day">‹</button><div aria-live="polite"><strong data-sky-date>Today</strong><small data-sky-detail>0 interactions · 0 sec active</small></div><button type="button" data-sky-next aria-label="Next activity day">›</button></div>'+
  '<div class="sky-foot"><div><span data-sky-period></span><small id="sky-instructions">Drag to orbit in 3D. Use arrow keys to explore days. Height scales to the busiest day.</small></div><div class="sky-legend" aria-label="Activity intensity from less to more">Less '+Array.from({length:5},(_,i)=>'<i data-sky-level="'+i+'"></i>').join('')+' More</div></div>'+
  '<p class="sky-empty" data-sky-empty hidden>No learning activity recorded in this period yet. Step through a simulation to start building your skyline.</p></section>';
}
function shade(hex,k){return '#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');}
const rad=d=>d*Math.PI/180;
const projection=(yaw,pitch)=>{const a=rad(yaw),t=rad(pitch),c=Math.cos(a),s=Math.sin(a),sp=Math.sin(t),cp=Math.cos(t);
  return {project:(x,y,z=0)=>[c*x-s*y,(s*x+c*y)*sp-z*cp],depth:(x,y)=>s*x+c*y,nearX:s>=0,nearY:c>=0};};
const pointIn=(p,poly)=>{let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>p[1])!==(yj>p[1])&&p[0]<(xj-xi)*(p[1]-yi)/(yj-yi)+xi)inside=!inside;
}return inside;};

export function mountSkyline(root,data,{now=Date.now(),zone}={}){
 const panel=root.querySelector('[data-skyline]');if(!panel)return;
 const $=s=>panel.querySelector(s),canvas=$('[data-sky-canvas]'),stage=$('[data-sky-stage]'),ctx=canvas.getContext('2d');
 if(!ctx){stage.textContent='Interactive graphics are unavailable in this browser.';return;}
 const fmt=new Intl.NumberFormat(undefined),select=$('[data-sky-weeks]'),reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let palette='emerald',mode='sky',yaw=-20,pitch=35,skyYaw=-20,skyPitch=35,model,selected=0,hover=-1,raf=0,animation=0,drag=null,hit=[],width=0,height=0;
 const color=()=>PALETTES[palette].tones;
 const updateSelection=()=>{
   const d=model.days[selected];$('[data-sky-date]').textContent=pretty(d.date);
   $('[data-sky-detail]').textContent=fmt.format(d.actions)+(d.actions===1?' interaction':' interactions')+' · '+time(d.seconds)+' active';
   $('[data-sky-prev]').disabled=selected===0;$('[data-sky-next]').disabled=selected===model.days.length-1;
 };
 const load=()=>{
   model=skylineModel(data,Number(select.value),now,zone);selected=model.days.length-1;hover=-1;
   $('[data-sky-total]').textContent=fmt.format(model.total);$('[data-sky-active]').textContent=model.active;
   $('[data-sky-peak]').textContent=model.busiest?fmt.format(model.busiest.actions):'—';
   $('[data-sky-peak-date]').textContent=model.busiest?pretty(model.busiest.date):'No activity yet';
   $('[data-sky-streak]').textContent=model.streak+(model.streak===1?' day':' days');
   $('[data-sky-period]').textContent=pretty(model.first)+' – '+pretty(model.last);
   $('[data-sky-empty]').hidden=model.total>0;updateSelection();queue();
 };
 function polygon(poly,fill,stroke){
   ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();
   if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
 }
 function draw(){
   raf=0;if(!canvas.isConnected||!model)return;
   const rect=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
   width=rect.width;height=rect.height;if(width<2||height<2)return;
   if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
   const {project,depth,nearX,nearY}=projection(yaw,pitch),cells=model.days,step=1.2,size=.95;
   const raw=cells.map((d,i)=>{const x=d.week*step,y=d.day*step,z=model.heights[i];return {d,i,x,y,z,depth:depth(x,y)};});
   const vertices=raw.flatMap(({x,y,z})=>[[x,y,0],[x+size,y,0],[x+size,y+size,0],[x,y+size,0],[x,y,z],[x+size,y,z],[x+size,y+size,z],[x,y+size,z]].map(v=>project(...v)));
   // Fit all geometry, with space reserved for month labels.
   const minX=Math.min(...vertices.map(v=>v[0])),maxX=Math.max(...vertices.map(v=>v[0])),minY=Math.min(...vertices.map(v=>v[1])),maxY=Math.max(...vertices.map(v=>v[1]));
   const sx=Math.max(1,maxX-minX),sy=Math.max(1,maxY-minY),margin=width<450?12:24;
   const scale=Math.max(.1,Math.min(28,(width-2*margin)/sx,(height-52)/sy));
   const left=(width-sx*scale)/2-minX*scale,top=(height-sy*scale)/2-minY*scale+7;
   const p=(x,y,z)=>{const a=project(x,y,z);return [left+a[0]*scale,top+a[1]*scale];};
   const tones=color();hit=[];
   raw.sort((a,b)=>a.depth-b.depth);
   for(const {d,i,x,y,z} of raw){
     const a=p(x,y,z),b=p(x+size,y,z),c=p(x+size,y+size,z),e=p(x,y+size,z);
     const a0=p(x,y,0),b0=p(x+size,y,0),c0=p(x+size,y+size,0),e0=p(x,y+size,0);
     const fill=tones[d.level],focus=i===selected||i===hover,topFace=[a,b,c,e],xFace=nearX?[b,c,c0,b0]:[a,e,e0,a0],yFace=nearY?[e,c,c0,e0]:[a,b,b0,a0];
     polygon(xFace,shade(fill,.55));polygon(yFace,shade(fill,.35));polygon(topFace,fill,focus?'#f8f9fa':d.level===0?'#343a43':undefined);
     hit.push({i,polys:[topFace,xFace,yFace]});
   }
   // Label month boundaries along the back edge in both camera modes.
   ctx.font=(width<450?'10':'11')+'px system-ui,sans-serif';ctx.fillStyle='#a5a9b4';ctx.textAlign='center';ctx.textBaseline='bottom';
   let lastMonth='',lastX=-999;
   for(const d of cells){const m=d.date.slice(0,7);if(m===lastMonth)continue;lastMonth=m;
     const [x,y]=p(d.week*step+.45,-.35,0);if(x<margin||x>width-margin||x-lastX<32)continue;
     ctx.fillText(month(d.date),x,Math.max(14,y-7));lastX=x;
   }
 }
 function queue(){if(!raf)raf=requestAnimationFrame(draw);}
 const choose=i=>{selected=clamp(i,0,model.days.length-1);hover=-1;hideTip();updateSelection();queue();};
 function hideTip(){$('[data-sky-tip]').hidden=true;}
 function hitIndex(e){const rect=canvas.getBoundingClientRect(),p=[e.clientX-rect.left,e.clientY-rect.top];for(let i=hit.length-1;i>=0;i--){if(hit[i].polys.some(poly=>pointIn(p,poly)))return hit[i].i;}return -1;}
 function showTip(e,i){const d=model.days[i],tip=$('[data-sky-tip]'),r=stage.getBoundingClientRect();tip.textContent=pretty(d.date)+' · '+fmt.format(d.actions)+(d.actions===1?' interaction':' interactions');tip.hidden=false;
   tip.style.left=clamp(e.clientX-r.left+10,6,Math.max(6,r.width-tip.offsetWidth-6))+'px';tip.style.top=clamp(e.clientY-r.top-tip.offsetHeight-12,6,r.height-tip.offsetHeight-6)+'px';}
 function animateTo(y,p){
   cancelAnimationFrame(animation);const startY=yaw,startP=pitch,start=performance.now();
   if(reduced.matches){yaw=y;pitch=p;queue();return;}
   const frame=t=>{const f=clamp((t-start)/460,0,1),ease=1-(1-f)**3;yaw=startY+(y-startY)*ease;pitch=startP+(p-startP)*ease;queue();if(f<1)animation=requestAnimationFrame(frame);};
   animation=requestAnimationFrame(frame);
 }
 function setMode(next){if(next===mode)return;mode=next;panel.dataset.skyMode=mode;hideTip();hover=-1;
   panel.querySelectorAll('[data-sky-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.skyMode===mode)));
   $('[data-sky-reset]').disabled=mode==='flat';
   animateTo(mode==='sky'?skyYaw:0,mode==='sky'?skyPitch:90);
 }
 function setPalette(next){if(!PALETTES[next])return;palette=next;panel.querySelectorAll('[data-sky-palette]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.skyPalette===palette)));
   panel.querySelectorAll('[data-sky-level]').forEach((b,i)=>b.style.background=color()[i]);queue();
 }
 panel.querySelectorAll('[data-sky-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.skyMode));
 panel.querySelectorAll('[data-sky-palette]').forEach(b=>b.onclick=()=>setPalette(b.dataset.skyPalette));
 select.onchange=load;$('[data-sky-prev]').onclick=()=>choose(selected-1);$('[data-sky-next]').onclick=()=>choose(selected+1);
 $('[data-sky-reset]').onclick=()=>{skyYaw=-20;skyPitch=35;animateTo(skyYaw,skyPitch);};
 canvas.addEventListener('keydown',e=>{const delta={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1}[e.key];if(delta!==undefined){e.preventDefault();choose(selected+delta);}else if(e.key==='Home'||e.key==='End'){e.preventDefault();choose(e.key==='Home'?0:model.days.length-1);}});
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;cancelAnimationFrame(animation);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};canvas.setPointerCapture(e.pointerId);hideTip();});
 canvas.addEventListener('pointermove',e=>{
   if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5)drag.moved=true;
     if(drag.moved&&mode==='sky'){skyYaw=yaw=clamp(drag.yaw+dx*.26,-55,55);skyPitch=pitch=clamp(drag.pitch+dy*.22,15,70);queue();}return;}
   const i=hitIndex(e);if(i!==hover){hover=i;queue();}if(i>=0)showTip(e,i);else hideTip();
 });
 const end=e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.moved&&e.type!=='pointercancel'){const i=hitIndex(e);if(i>=0)choose(i);}drag=null;};
 canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 canvas.addEventListener('pointerleave',()=>{hover=-1;hideTip();queue();});
 const observer=new ResizeObserver(queue);observer.observe(canvas);window.addEventListener('pagehide',()=>{observer.disconnect();cancelAnimationFrame(raf);cancelAnimationFrame(animation);},{once:true});
 panel.dataset.skyMode='sky';if(stage.clientWidth<480)select.value='12';setPalette('emerald');load();
}
