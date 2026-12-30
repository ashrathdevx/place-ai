(function(root){
'use strict';
const COLORS=['#398CFF','#D965D5','#20C9AC','#9C7CFF','#FFBC55','#FF766F','#3BC6DE','#A2DA76','#F18CA8'];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>'#'+rgb(a).map((x,i)=>Math.round(x+(rgb(b)[i]-x)*t).toString(16).padStart(2,'0')).join('');
let ctx,W,H;
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
function lg(x,y,x2,y2,colors){let g=ctx.createLinearGradient(x,y,x2,y2);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;}
function rg(x,y,r,col,edge='#00000000'){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,edge);return g;}
function line(a,b,c,w=1,dash=[]){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
function rr(x,y,w,h,r,fill,stroke){if(w<=0||h<=0)return;ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
function poly(pts,fill,stroke){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.9;ctx.stroke();}}
function ellipse(x,y,rx,ry,fill,stroke,w=1){if(rx<=0||ry<=0)return;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}}
function text(t,x,y,size=13,color='#c3c9d3',weight=600,align='center'){ctx.font=weight+' '+size+'px system-ui, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(String(t),x,y);}
function arrow(a,b,c='#49dfff',w=1.7){line(a,b,c,w);let theta=Math.atan2(b[1]-a[1],b[0]-a[0]);line(b,[b[0]-8*Math.cos(theta-.5),b[1]-8*Math.sin(theta-.5)],c,w);line(b,[b[0]-8*Math.cos(theta+.5),b[1]-8*Math.sin(theta+.5)],c,w);}
function pill(s,x,y,color='#a4e8ff'){ctx.font='600 12px system-ui';let w=Math.min(W-14,ctx.measureText(s).width+18);x=clamp(x,w/2+7,W-w/2-7);rr(x-w/2,y-12,w,24,8,'#10212a','#415d6e');text(s,x,y,12,color,650);}
function stage(){
 ctx.fillStyle=lg(0,0,0,H,['#050505','#0e1014','#090a0d','#030405']);ctx.fillRect(0,0,W,H);
 ctx.fillStyle=rg(W*.52,-H*.14,Math.max(W*.87,H*.94),'#67717d5c');ctx.fillRect(0,0,W,H);
 ctx.fillStyle=rg(W*.51,H*.60,Math.max(W*.65,H*.6),'#20212b2b');ctx.fillRect(0,0,W,H);
 let vign=ctx.createRadialGradient(W/2,H*.53,Math.min(W,H)*.2,W/2,H*.53,Math.max(W,H)*.73);vign.addColorStop(0,'#0000');vign.addColorStop(1,'#0009');ctx.fillStyle=vign;ctx.fillRect(0,0,W,H);
}
function floor(y,w=W*.46){
 let cx=W/2,ry=Math.min(22,H*.045);
 ctx.save();ctx.shadowColor='#000';ctx.shadowBlur=25;ctx.shadowOffsetY=12;ellipse(cx,y+11,w,ry+2,'#090a0d');ctx.restore();
 ellipse(cx,y+7,w,ry,lg(0,y-4,0,y+ry+10,['#363b44','#0a0b0e','#343942']),'#4f596345');
 ellipse(cx,y,w,ry,lg(0,y-ry,0,y+ry,['#1c2129','#0e1116','#1e222a']),'#747f8c88',1);
}
function glow(x,y,r,c,alpha=.3){ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=rg(x,y,r,c);ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();}
function activeRing(x,y,s){ctx.save();ctx.shadowColor='#49dfff';ctx.shadowBlur=12;ellipse(x,y+4,s*.68,8,'#49dfff14','#49dfff',1.8);ctx.restore();}
function colour(it){return COLORS[(((it.color||0)%COLORS.length)+COLORS.length)%COLORS.length];}
function block(it,p,active,done,opacity=1,kind='array'){
 const {x,y,s,h}=p,d=s*.25,c=colour(it),l=mix(c,'#ffffff',.40),dark=mix(c,'#070b13',.56),t=x-s/2,b=y-h;
 ctx.save();ctx.globalAlpha=opacity;
 glow(x,y+4,s*.9,c+'aa',.20);
 if(active)activeRing(x,y,s);
 else if(done)ellipse(x,y+4,s*.6,6,null,'#45d69a8c',1);
 // Small diffuse reflection on the satin studio platform.
 const ref=lg(0,y+7,0,y+Math.min(h*.55,48),[c+'33',c+'00']);rr(t+2,y+8,s,Math.min(h*.55,48),5,ref);
 poly([[t+s,b],[t+s+d,b-d],[t+s+d,y-d],[t+s,y]],lg(t+s,b,t+s+d,y,[mix(c,'#ffffff',.05),dark]),l+'9f');
 poly([[t,b],[t+d,b-d],[t+s+d,b-d],[t+s,b]],lg(t,b-d,t+s,b,[l,c]),l);
 rr(t,b,s,h,Math.min(5,s*.10),lg(t,b,t+s*.45,y,[mix(c,'#10141e',.13),mix(c,'#070a13',.7)]),l+'c9');
 line([t+3,b+2],[t+s-3,b+2],'#ffffff9b',1.25);
 let value=String(it.v),fs=clamp(s/(Math.max(2,value.length)*.75),10,23);
 if(kind==='package'){rr(t+s*.09,b+h*.20,s*.82,Math.min(h*.55,27),3,'#eaf2f7');text(value,x,b+h*.20+Math.min(h*.55,27)/2,Math.min(fs,15),'#10202b',760);}
 else text(value,x,b+h*.56,fs,'#f9fbff',750);
 if(done&&s>=28){ellipse(t+s-2,b+3,7,7,'#45d69a');text('✓',t+s-2,b+3,10,'#09251b',800);}
 ctx.restore();
}
function graphNode(it,p,active,visited,seen){
 let r=p.r,c=colour(it),fill=rg(p.x-r*.30,p.y-r*.34,r*1.6,mix(c,'#ffffff',.50),mix(c,'#0b0d14',.46));
 if(!visited&&!seen&&!active)fill=rg(p.x-r*.23,p.y-r*.25,r*1.4,'#9da4b4','#252b34');
 ctx.save();if(active||visited||seen){ctx.shadowColor=c;ctx.shadowBlur=active?22:10;}
 ellipse(p.x,p.y,r,r,fill,active?'#49dfff':visited?'#45d69a':'#a1b5d28c',active?2.5:1.2);ctx.shadowBlur=0;text(it.v,p.x,p.y,clamp(r*.83,11,22),'#f7f9fc',750);
 if(active)strokeCircle(p.x,p.y,r+5,'#49dfff',true);
 if(visited){ellipse(p.x+r*.72,p.y+r*.72,7,7,'#45d69a');text('✓',p.x+r*.72,p.y+r*.72,10,'#09251b',800);}
 else if(seen)strokeCircle(p.x,p.y,r+4,'#49dfff99',true);
 ctx.restore();
}
function strokeCircle(x,y,r,color,dash=false){ctx.save();ctx.setLineDash(dash?[3,4]:[]);ellipse(x,y,r,r,null,color,1.3);ctx.restore();}
function layout(view,f){
 const p={},arr=f?.items||[],n=arr.length,small=W<500;
 if(view==='graph'){const rx=Math.max(40,W*.35),ry=H*.29;arr.forEach((it,i)=>{let a=(i/n)*Math.PI*2-Math.PI*.88;p[it.id]={x:W*.5+rx*Math.cos(a),y:H*.50+ry*Math.sin(a),r:clamp(Math.min(W,H)/(n*2.3),17,35)};});return p;}
 if(view==='tree'){
 let levels=Object.values(f?.positions||{}).map(x=>x.level),max=Math.max(0,...levels),dy=(H-110)/Math.max(1,max),step=(W-64)/Math.max(1,n-1);
 arr.forEach(it=>{let q=f.positions?.[it.id];if(q)p[it.id]={x:q.fraction?q.x*W:n===1?W/2:32+q.x*step,y:64+q.level*Math.min(dy,90),r:clamp(Math.min(step*.33,dy*.34),11,31)};});return p;
 }
 if(view==='stack'){
 let step=Math.min(42,(H-104)/Math.max(1,n)),y=H*.78;arr.forEach((it,i)=>p[it.id]={x:W*.46,y:y-i*step,s:Math.min(145,W*.34),h:Math.max(10,step-3)});return p;
 }
 const count=view==='memory'?n+1:n,wrap=!['queue','linked'].includes(view)&&(count>8||small&&count>5),cols=wrap?Math.ceil(count/2):Math.max(1,count),step=Math.min(118,(W-32)/cols),size=Math.min(83,step*.71),baseY=wrap?H*.43:H*.65;
 const max=Math.max(1,...arr.map(x=>Math.abs(Number(x.v))||0));function slot(i){let row=Math.floor(i/cols),inrow=Math.min(cols,count-row*cols),k=i%cols;return {x:(W-step*(inrow-1))/2+k*step,y:baseY+row*H*.32};}
 arr.forEach((it,i)=>{let q=slot(i),fixed=['queue','linked','memory','hash','dp','code'].includes(view),h=fixed?Math.min(wrap?38:60,size*.84):Math.min(wrap?63:130,Math.max(wrap?31:43,(wrap?36:78)*Math.abs(Number(it.v)||0)/max+(wrap?27:40)));p[it.id]={...q,s:size,h};});
 if(view==='memory')p._past={...slot(n),s:size,h:Math.min(48,size*.8)};p._wrap=wrap;
 return p;
}
function interpolate(it,next,prev,t,view,active){
 let b=next[it.id],a=prev[it.id];if(!a)a={...b,x:view==='queue'||view==='linked'?W+30:b.x,y:view==='stack'?b.y-70:b.y+18};if(!b)return a;
 let u=ease(t),jump=0;if(active&&Math.abs(a.x-b.x)>8&&Math.abs(a.y-b.y)<5&&['sort','search','hash','dp','code'].includes(view))jump=(a.x<b.x?-55:12)*Math.sin(Math.PI*t);
 return {...b,x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u)+jump,s:lerp(a.s||b.s,b.s,u),h:lerp(a.h||b.h,b.h,u),r:b.r};
}
// Additional topic-specific cinematic scenes. Existing native scenes are unchanged.
function lessonScene(view,f,t,prev){
 const a=f.items||[],active=new Set(f.active||[]),hot=id=>active.has(id);
 function tile(v,x,y,w,h,highlight,empty=false,label=''){
  let c=highlight?'#49dfff':empty?'#343b45':'#6a89c2';
  ctx.save();if(highlight&&t<1){
    const lift=Math.sin(Math.PI*t)*Math.min(6,h*.12);
    y-=lift;
  }
  if(highlight){ctx.shadowColor=c;ctx.shadowBlur=12*(.65+.35*Math.sin(Math.PI*t));}
  rr(x-w/2,y-h/2,w,h,Math.min(8,h*.18),lg(x,y-h/2,x,y+h/2,highlight?['#244e68','#173147']:empty?['#171c23','#101318']:['#283945','#17212d']),c);
  ctx.shadowBlur=0;text(v,x,y,Math.max(9,Math.min(19,h*.38,w*.4)),empty?'#7d8797':'#f5f7fb',750);
  if(label)text(label,x,y+h/2+11,Math.min(11,w*.29),'#a5b5c5',600);
  ctx.restore();
 }
 if(view==='growth'){
   const values=a.map(x=>Number(x.v)||0),max=Math.max(1,...values),left=20,right=W-20,usable=Math.max(8,right-left),rowH=Math.min(91,(H-68)/Math.max(1,a.length));
   const start=(H-rowH*a.length)/2;
   a.forEach((it,i)=>{const y=start+i*rowH,c=COLORS[i%COLORS.length],w=usable*lerp(Math.log1p(Number(prev?.items?.[i]?.v)||0)/Math.log1p(Math.max(1,...(prev?.items||[]).map(x=>Number(x.v)||0))),Math.log1p(values[i])/Math.log1p(max),ease(t));let h=Math.max(10,Math.min(20,rowH*.24));
    text(f.labels?.[i]||'Count',left,y,Math.min(13,W/28),'#b7c6d4',650,'left');
    text(values[i].toLocaleString(),right,y,Math.min(15,W/27),'#f5f7fb',750,'right');
    rr(left,y+17,usable,h,5,'#202630','#313b46');if(w>0)rr(left,y+17,Math.max(2,w),h,5,lg(left,0,left+Math.max(1,w),0,[mix(c,'#101620',.35),c]));
    if(rowH>55)text(f.forms?.[i]||'',left,y+17+h+12,10,'#9cacc0',500,'left');
   });
   text('Log scale · exact counts above',W/2,H-15,11,'#a6b5c5',550);return true;
 }
 if(view==='matrix'){
   let cols=f.cols||1,rows=Math.ceil(a.length/cols),side=Math.max(12,Math.min(64,(W-64)/Math.max(1,cols),(H-60)/Math.max(1,rows))),gap=Math.max(2,side*.10),x0=W/2-(cols-1)*side/2,y0=H/2-(rows-1)*side/2;
   if(prev&&t<1&&f.active?.length===1&&prev.active?.length===1){
     const start=prev.items.findIndex(v=>v.id===prev.active[0]),end=a.findIndex(v=>hot(v.id));
     if(start>=0&&end>=0){
       const x=x0+lerp(start%cols,end%cols,ease(t))*side,y=y0+lerp(Math.floor(start/cols),Math.floor(end/cols),ease(t))*side;
       rr(x-side/2,y-side/2,side,side,7,'#49dfff77','#b3f4ff');
     }
   }
   for(let c=0;c<cols;c++)text(f.headers?.[c]??c,x0+c*side,y0-side*.82,11,'#a9bbce');
   for(let r=0;r<rows;r++)text(f.headers?.[r]??r,x0-side*.80,y0+r*side,11,'#a9bbce');
   a.forEach((it,i)=>tile(it.v,x0+(i%cols)*side,y0+Math.floor(i/cols)*side,side-gap,side-gap,hot(it.id)));
   text('Row × column',W/2,H-11,11,'#a6b5c5');return true;
 }
 if(view==='pascal'){
   const rows=f.rows||[],max=Math.max(1,rows.at(-1)?.length||1),side=Math.max(9,Math.min(44,(W-36)/max,(H-48)/Math.max(1,rows.length))),gap=Math.max(2,side*.12),y0=H/2-(rows.length-1)*side/2;
   if(!a.length){text('Build Pascal’s triangle',W/2,H*.50,15,'#b8c8d8');return true;}
   let n=0;rows.forEach((row,r)=>row.forEach((v,c)=>{let it=a[n++];tile(v,W/2+(c-(row.length-1)/2)*side,y0+r*side,side-gap,side-gap,hot(it.id));}));
   text('Pascal’s triangle · each row builds on the previous row',W/2,H-12,W<500?10:12,'#a6b5c5');return true;
 }
 if(view==='lifetime'){
   let w=Math.min(152,(W-50)/2),h=Math.min(118,H*.42),y=H*.47;
   a.forEach((it,i)=>{let x=W*(i? .75:.25),empty=it.v==='·';text(i?'Dynamic object':'Block-local object',x,y-h/2-17,Math.min(13,W/28),'#b2c3d4',650);tile(empty?'Empty':it.v,x,y,w,h,hot(it.id),empty);text(empty?'Not live':'Live object',x,y+h/2+17,11,empty?'#9ca6b4':'#7be0af');});
   text('Object lifetime model',W/2,H-16,12,'#b0bdca');return true;
 }
 if(view==='ring'){
   let n=a.length,r=Math.max(18,Math.min(W,H)*.31),size=Math.max(13,Math.min(53,2*Math.PI*r/Math.max(n,1)*.72)),cx=W/2,cy=H*.49;
   ellipse(cx,cy,r,r,null,'#384b5c',1.3);
   a.forEach((it,i)=>{let ang=i/n*Math.PI*2-Math.PI/2,x=cx+r*Math.cos(ang),y=cy+r*Math.sin(ang);tile(it.v,x,y,size,size,hot(it.id),it.v==='·');text(i,cx+(r+size*.7)*Math.cos(ang),cy+(r+size*.7)*Math.sin(ang),10,'#b4c1d0');});
   text('Circular buffer',cx,cy-12,W<380?12:15,'#e0eef8',700);
   text('front '+f.front+' · next '+f.next,cx,cy+12,Math.min(12,W/29),'#8dd8f0',650);return true;
 }
 if(view==='linked-map'){
   let n=a.length,cols=Math.min(n,Math.max(3,Math.floor(W/95))),rows=Math.ceil(n/Math.max(cols,1)),dx=Math.min(112,(W-40)/Math.max(cols,1)),dy=Math.min(100,(H-55)/Math.max(rows,1)),w=Math.max(24,Math.min(60,dx*.56)),h=Math.min(44,dy*.5),p=a.map((it,i)=>({x:W/2+((i%cols)-(Math.min(cols,n-Math.floor(i/cols)*cols)-1)/2)*dx,y:H/2+(Math.floor(i/cols)-(rows-1)/2)*dy}));
   for(let [u,v] of f.links||[]){let A=p[u],B=p[v];if(!A||!B)continue;let vx=B.x-A.x,vy=B.y-A.y,d=Math.max(1,Math.hypot(vx,vy)),ux=vx/d,uy=vy/d,from=[A.x+ux*w*.54,A.y+uy*h*.54],to=[B.x-ux*w*.54,B.y-uy*h*.54];arrow([from[0],from[1]-2], [to[0],to[1]-2],hot(a[u].id)?'#49dfff':'#7c98b6',1.5);if(f.back)arrow([to[0],to[1]+7],[from[0],from[1]+7],'#9a92e8',1.15);}
   a.forEach((it,i)=>tile(it.v,p[i].x,p[i].y,w,h,hot(it.id),false,'Node '+i));
   text(f.vars.previous!==undefined?'prev → '+f.vars.previous+'    current → '+f.vars.current:f.back?'Next and previous pointers':'Directed next pointers',W/2,H-14,12,'#a6b5c5');return true;
 }
 return false;
}
function render(canvas,view,f,prev=null,progress=1){
 if(!f)return;let rect=canvas.getBoundingClientRect();W=rect.width;H=rect.height;if(!W||!H)return;
 let dpr=Math.min(typeof devicePixelRatio==='undefined'?1:devicePixelRatio||1,2);let ww=Math.round(W*dpr),hh=Math.round(H*dpr);if(canvas.width!==ww||canvas.height!==hh){canvas.width=ww;canvas.height=hh;}ctx=canvas.getContext('2d');ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 stage();let t=clamp(progress,0,1);if(lessonScene(view,f,t,prev))return;let arr=f.items||[],next=layout(view,f),old=layout(view,prev),active=f.active||[],done=f.done||[],seen=f.seen||[],visited=f.visited||[];
 if(!arr.length){floor(H*.70,W*.34);text(view==='stack'?'Empty stack':view==='tree'?'Empty tree':view==='queue'?'Empty queue':'Empty structure',W/2,H*.58,16,'#a6afbc');return;}
 if(view==='graph'||view==='tree'){
  const pos={};arr.forEach(it=>{if(next[it.id])pos[it.id]=interpolate(it,next,old,t,view,active.includes(it.id));});
  for(const [a,b] of f.edges||[]){let u=pos[a],v=pos[b];if(!u||!v)continue;let hot=f.edge?.includes(a)&&f.edge?.includes(b)||active.includes(a)&&active.includes(b),c=hot?'#49dfff':'#647387ad';let dx=v.x-u.x,dy=v.y-u.y,d=Math.max(1,Math.hypot(dx,dy)),a0=[u.x+dx/d*u.r,u.y+dy/d*u.r],b0=[v.x-dx/d*v.r,v.y-dy/d*v.r];ctx.save();if(hot){ctx.shadowColor=c;ctx.shadowBlur=9;}line(a0,b0,c,hot?2.6:1.35);let directed=f.arcs?.some(e=>e.a===a&&e.b===b&&e.directed);if(directed)arrow([lerp(a0[0],b0[0],.67),lerp(a0[1],b0[1],.67)],b0,c,1.35);ctx.restore();if(hot&&t<1)ellipse(lerp(a0[0],b0[0],ease(t)),lerp(a0[1],b0[1],ease(t)),4,4,'#b5faff');let w=f.weights?.[a+'|'+b];if(w!==undefined&&f.dist&&Object.keys(f.dist).length)text(w,(u.x+v.x)/2,(u.y+v.y)/2-9,11,'#edf3ff');}
  arr.forEach(it=>{let p=pos[it.id];if(p){graphNode(it,p,active.includes(it.id),visited.includes(it.id),seen.includes(it.id)||view==='tree');if(f.dist&&Object.hasOwn(f.dist,it.id))text(f.dist[it.id]===null?'∞':f.dist[it.id],p.x,p.y+p.r+13,11,'#cde3f4',700);}});
  if(view==='graph')text('✓ processed  ·  dashed ring discovered  ·  grey unvisited',W/2,H-22,Math.min(W<460?10:12,12),'#aeb7c5');
  else text('Tree structure  ·  parent → children',W/2,H-16,12,'#aeb7c5');
  return;
 }
 if(view==='stack')floor(H*.80,Math.min(150,W*.35));
 else if(view==='queue'){let y=H*.65;rr(8,y-13,W-16,35,5,lg(0,y-13,0,y+22,['#232a30','#090d14','#303944']),'#52616f');for(let x=25-(t*10);x<W-18;x+=23)line([x,y-11],[x+9,y+17],'#4b59674e',2);arrow([W*.64,y+48],[W*.36,y+48]);text('EXIT / FRONT',Math.min(W*.17,86),y+48,11,'#aee7ff');text('REAR / ENTRY',W-Math.min(W*.17,86),y+48,11,'#aee7ff');}
 else if(view==='linked'){floor(H*.70,W*.46);arr.forEach((it,i)=>{if(i>=arr.length-1)return;let a=next[it.id],b=next[arr[i+1].id];arrow([a.x+a.s*.63,a.y-a.h*.45],[b.x-b.s*.57,b.y-b.h*.45],'#49dfff');});}
 else if(next._wrap){floor(H*.45,W*.46);floor(H*.77,W*.46);}
 else floor(H*.69,W*.46);
 if(prev&&t<1){const ids=new Set(arr.map(x=>x.id));for(let it of prev.items||[])if(!ids.has(it.id)&&old[it.id]){let a=old[it.id],p={...a,x:view==='queue'||view==='linked'?lerp(a.x,-a.s,ease(t)):a.x+30*t,y:view==='stack'?a.y-100*ease(t):a.y};block(it,p,false,false,1-t,view==='queue'?'package':'array');}}
 // Moving elements maintain identity; the raised block is drawn last.
 const ordered=arr.slice().sort((a,b)=>{let A=interpolate(a,next,old,t,view,active.includes(a.id)),B=interpolate(b,next,old,t,view,active.includes(b.id));return A.y-B.y;});
 for(let it of ordered){let loc=interpolate(it,next,old,t,view,active.includes(it.id)),i=arr.indexOf(it),opacity=view==='search'&&(i<f.lo||i>f.hi)?.27:1;if(!old[it.id]&&t<1)opacity*=clamp(.15+t*.85,0,1);block(it,loc,active.includes(it.id),done.includes(it.id),opacity,view==='queue'?'package':'array');}
 arr.forEach((it,i)=>{let p=next[it.id];if(!p||['stack','queue','linked'].includes(view))return;let label=view==='memory'?root.LogicEngine.addr(i):view==='dp'?'dp['+i+']':'['+i+']';text(label,p.x,p.y+24,W<400?10:12,'#c6cdd8');});
 if(view==='linked'){let a=next[arr[0].id],b=next[arr.at(-1).id];pill('HEAD',a.x,a.y+38);pill('NULL →',b.x,b.y+38);}
 if(view==='stack'){let p=next[arr.at(-1).id];pill('TOP',p.x+p.s*.5+49,p.y-p.h*.6);arrow([Math.min(W-20,p.x+p.s*.5+25),p.y-p.h*.6],[p.x+p.s*.5+3,p.y-p.h*.6]);}
 if(view==='queue'){let a=next[arr[0].id],b=next[arr.at(-1).id];text('FRONT',a.x,a.y+30,10,'#49dfff');text('REAR',b.x,b.y+30,10,'#ffbc55');}
 if(view==='memory'){let p=f.ptr<arr.length?next[arr[f.ptr].id]:next._past;if(next._past){let q=next._past;rr(q.x-q.s/2,q.y-q.h,q.s,q.h,4,'#15171b','#77818a');text('END',q.x,q.y-q.h/2,10,'#8997a9');text(root.LogicEngine.addr(arr.length),q.x,q.y+24,10,'#a1afc3');}if(p){let ay=Math.max(36,p.y-p.h-p.s*.25-27);pill('p → '+root.LogicEngine.addr(f.ptr),p.x,ay);arrow([p.x,ay+12],[p.x,p.y-p.h-p.s*.25]);}text('Simulated addresses · 4-byte int model',W/2,H-12,11,'#a4adba');}
 if(f.op==='append'&&f.vars.buffer){
   const values=f.vars.buffer.slice(1,-1).split(', ');
   const gap=Math.min(48,(W-24)/values.length);
   values.forEach((v,i)=>{
     const x=W/2+(i-(values.length-1)/2)*gap;
     const last=i===values.length-1;
     const y=H-30-(last?14*(1-t):0);
     rr(x-gap*.46,y-12,gap*.92,24,4,last?'#18516a':'#172432','#4189a1');
     text(v,x,y,Math.min(12,gap*1.4/v.length),'#fff');
   });
 }
 if(view==='search'){
   // Trace the shrinking interval on a separate scale, even for wrapped rows.
   if(arr.length&&Number.isInteger(f.lo)&&Number.isInteger(f.hi)){
     const span=Math.min(W-36,320),x=(W-span)/2,unit=span/arr.length;
     const left=lerp(prev?.lo??f.lo,f.lo,t),right=lerp(prev?.hi??f.hi,f.hi,t);
     rr(x,64,span,4,2,'#394353');
     rr(x+left*unit,64,Math.max(0,right-left+1)*unit,4,2,'#64d2ff');
   }
 }
 if((f.op==='compare'||f.op==='swap')&&active.length===2&&!next._wrap&&['sort','search','code'].includes(view)){
  let ends=active.map(id=>next[id]).filter(Boolean);if(ends.length===2){let [a,b]=ends,yy=Math.max(44,Math.min(a.y-a.h,b.y-b.h)-33);ctx.save();ctx.shadowBlur=7;ctx.shadowColor='#49dfff';ctx.beginPath();ctx.moveTo(a.x,yy+16);ctx.quadraticCurveTo((a.x+b.x)/2,yy-22,b.x,yy+16);ctx.strokeStyle='#49dfff';ctx.lineWidth=1.8;ctx.stroke();ctx.restore();if(f.op==='swap'){arrow([a.x,yy+8],[a.x,yy+18]);arrow([b.x,yy+8],[b.x,yy+18]);}pill(f.op==='swap'?'SWAP':'COMPARE',(a.x+b.x)/2,yy-15);}
 }
}
root.LogicRenderer={render,layout};
})(typeof window==='undefined'?globalThis:window);
