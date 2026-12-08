import { WIDTH as W, HEIGHT as H, BARRIER_AT, RUN_SECONDS, tracks, trackInfo, type Track, type Runner } from './complexity-runner-engine'
const tones=['#83e9fb','#a8f3b8','#ffb6de'] as const
const rx=(v:number)=>Math.round(v)
function rect(g:CanvasRenderingContext2D,c:string,x:number,y:number,w:number,h:number){g.fillStyle=c;g.fillRect(rx(x),rx(y),Math.max(1,rx(w)),Math.max(1,rx(h)))}
function poly(g:CanvasRenderingContext2D,c:string,p:number[][]){g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i++){if(i)g.lineTo(rx(p[i][0]),rx(p[i][1]));else g.moveTo(rx(p[i][0]),rx(p[i][1]))}g.closePath();g.fill()}
const p=(lane:number,z:number)=>{
  const q=1/(1+Math.max(0,z)*1.12)
  return {x:W/2+(lane-1)*102*q,y:62+101*q,q}
}
function runner(g:CanvasRenderingContext2D,s:Runner,track:Track,active:boolean,reduced:boolean){
  const {x,y}=p(s.drawLane,.11)
  const jump=s.jump ? Math.sin(Math.PI*(1-s.jump/.62))*32 : 0
  const stride=active&&!reduced? Math.floor(s.world*12)%2 : 0
  const yy=y-jump-(stride&&jump<2?2:0)
  const c=trackInfo[track].color, d=track==='time'?'#73628d':'#376980'
  rect(g,'#202544',x-11,y-1,22,3)
  rect(g,'#1e305c',x-7,yy-9,5,8+stride)
  rect(g,'#26396a',x+2,yy-9,5,9-stride)
  rect(g,'#f6dfe4',x-8,yy-2+stride,6,3)
  rect(g,'#f6dfe4',x+2,yy-1-stride,7,3)
  rect(g,d,x-11,yy-23,4,13)
  rect(g,d,x+7,yy-24,4,13)
  rect(g,d,x-8,yy-24,16,15)
  rect(g,c,x-6,yy-24,12,12)
  rect(g,'#24345a',x-4,yy-22,8,8)
  rect(g,'#eddda3',x-2,yy-19,4,3)
  rect(g,'#512e4f',x-7,yy-35,14,11)
  rect(g,'#c38669',x-8,yy-29,3,4)
  rect(g,'#c38669',x+6,yy-29,3,4)
  rect(g,'#3d568a',x-7,yy-37,14,5)
  rect(g,c,x-9,yy-34,16,2)
}
export function renderRunner(g:CanvasRenderingContext2D,s:Runner,track:Track,stage:number,mode:string,reduced:boolean){
  g.imageSmoothingEnabled=false
  const moving=mode==='running', t=s.world, phase=(t*.58)%1
  const signal=trackInfo[track].color
  rect(g,'#080e21',0,0,W,H)
  rect(g,'#0e1832',0,25,W,14);rect(g,'#111e3c',0,39,W,12);rect(g,'#152648',0,51,W,12)
  poly(g,'#122a49',[[0,43],[70,26],[148,42],[227,26],[323,36],[359,26],[359,30],[323,41],[227,31],[148,47],[70,31],[0,47]])
  for(let i=0;i<7;i++)rect(g,i===6?'#cce9ff':'#426288',92+i*3,9+i,2,i===6?2:1)
  for(let i=0;i<38;i++)rect(g,i%7?'#6b6d9f':'#e4c4cc',(i*i*7+23)%W,(i*19+7)%54,i%7?1:2,1)
  for(const [x,y,w,h,c] of [[269,11,25,5,'#8499c3'],[264,16,35,18,'#c5d8f2'],[269,34,25,5,'#9eb9dd'],[283,19,9,3,'#a0b4d8'],[265,28,33,1,'#a1b6dc'],[263,39,39,1,'#476085']] as const)rect(g,c,x,y,w,h)
  for(let i=0;i<22;i++){
    const x=i*18, y=30+((i*i*37+619)%32)
    rect(g,i%3?'#0b132a':'#111a31',x,y,12+(i%4)*2,86-y)
    rect(g,'#2e4165',x+2,y-1,9,1)
    for(let j=0;j<5;j++)if((i*3+j*2)%7<4)rect(g,j%3?'#4a6b9a':signal,x+3+5*(j%2),y+5+Math.floor(j/2)*5,2,2)
  }
  poly(g,'#302e53',[[153,61],[207,61],[359,166],[1,166]])
  for(let lane=0; lane<3; lane++){
    const edge=(lane-1.5)*104
    const left=180+edge, right=left+104
    poly(g,lane%2?'#242d4a':'#1e2741',[[180+edge*.08,62],[180+(edge+104)*.08,62],[right,166],[left,166]])
  }
  for(const d of [-155,-53,53,155]){
    poly(g,d===-155||d===155?signal:'#586b8d',[[180+d*.08,64],[181+d*.08,64],[182+d,166],[178+d,166]])
    if(Math.abs(d)>100) poly(g,'#49345f',[[181+d*.09,64],[184+d*.09,64],[187+d,166],[180+d,166]])
  }
  for(let i=0;i<11;i++){
    const z=.14+((i/11+1-phase)%1)*7
    const q=p(1,z)
    const left=q.x-147*q.q
    rect(g,i%2?'#304262':'#3d506f',left,q.y,294*q.q,Math.max(1,3*q.q))
    if(!reduced && i%2===0){
      rect(g,signal,left-11*q.q,q.y-2*q.q,7*q.q,2*q.q)
      rect(g,signal,left+297*q.q,q.y-2*q.q,8*q.q,2*q.q)
    }
  }
  const item=tracks[track][stage]
  const barrierZ=BARRIER_AT-s.elapsed
  if(mode==='running' && barrierZ>.015 && barrierZ<1.8){
    const {x,y,q}=p(item.barrier,barrierZ+.13)
    rect(g,'#7f596d',x-23*q,y-3*q,47*q,3*q)
    rect(g,'#eb914e',x-21*q,y-18*q,42*q,16*q)
    rect(g,'#ffd798',x-21*q,y-18*q,42*q,3*q)
    for(let k=-1;k<2;k++)poly(g,'#7e4755',[[x+(k*12-4)*q,y-15*q],[x+(k*12+2)*q,y-15*q],[x+(k*12+9)*q,y-3*q],[x+(k*12+3)*q,y-3*q]])
  }
  if(mode!=='setup' && mode!=='win'){
    const depth=mode==='gate'||mode==='feedback'?.42:Math.max(.42,RUN_SECONDS-s.elapsed+.42)
    for(let lane=0;lane<3;lane++){
      const {x,y,q}=p(lane,depth), half=44*q, high=49*q, c=tones[lane]
      rect(g,'#1c2145',x-half,y-high,2*half,12*q)
      rect(g,c,x-half,y-high,2*half,2*q)
      rect(g,c,x-half,y-high,3*q,high)
      rect(g,c,x+half-3*q,y-high,3*q,high)
      if(q>.45){
        g.font='bold '+Math.max(7,Math.floor(12*q))+'px system-ui'
        g.fillStyle=c;g.textAlign='center'
        g.fillText(item.options[lane],x,y-high+Math.max(7,10*q),half*1.8)
      }
    }
  }
  if(mode==='win')for(let i=0;i<56;i++)rect(g,tones[i%3],(i*i*19+53)%W,(i*19)%112,i%3+1,2)
  runner(g,s,track,moving,reduced)
}
