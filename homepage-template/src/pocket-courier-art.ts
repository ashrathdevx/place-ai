import { FINISH, ROOFS, VIEW_W as W, VIEW_H as H, nearGap, type Courier } from './pocket-courier-engine'

type Theme = 'title' | 'running' | 'paused' | 'win'
const frac = (n: number) => ((n % 1) + 1) % 1
function rect(g: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) {
  g.fillStyle=color; g.fillRect(Math.round(x),Math.round(y),w,h)
}
function skyline(g: CanvasRenderingContext2D, cx: number, far: boolean) {
  const shift=Math.floor(cx*(far ? .21 : .47))
  const spacing=far?25:33
  for(let i=Math.floor(shift/spacing)-1;i<(shift+W)/spacing+1;i++){
    const x=i*spacing-shift
    const y=(far?72:98)-((i*i*11+i*13+1009)%37)
    const w=far?16+(i*i%8):23+(i*i%10)
    rect(g,far?'#1c3157':'#182542',x,y,w,H-y)
    rect(g,far?'#29416c':'#253557',x+2,y-2,w-4,2)
    if(i%4===0){
      rect(g,far?'#485c80':'#4f6288',x+5,y-11,1,10)
      rect(g,'#b58091',x+5,y-11,2,2)
    }
    for(let j=0;j<7;j++)for(let k=0;k<4;k++){
      if((i*i+7*j+4*k+i*j)%7>3){
        const xx=x+4+6*k,yy=y+7+8*j
        if(xx<x+w-2)rect(g,far?'#46547a':(j+k+i)%4===0?'#aa7870':'#466087',xx,yy,2,2)
      }
    }
  }
}
function building(g:CanvasRenderingContext2D,x:number,y:number,w:number,lit:boolean){
  rect(g,lit?'#fff1ae':'#efbf82',x+3,y-38,w-6,38)
  rect(g,lit?'#98728c':'#253552',x,y-46,w,13)
  rect(g,lit?'#e0a476':'#416184',x-4,y-47,w+8,4)
  rect(g,lit?'#6e4f73':'#342f4a',x,y-34,w,34)
  rect(g,lit?'#f7be78':'#9d6e61',x+5,y-31,w-10,31)
  rect(g,lit?'#fff4bb':'#e4a36f',x+8,y-28,w-16,28)
  rect(g,lit?'#b37171':'#543d4e',x+9,y-26,w-18,26)
  rect(g,lit?'#ffec93':'#b27d6f',x+w-11,y-13,2,2)
  rect(g,lit?'#f2ae79':'#a17d6f',x-4,y-4,w+8,4)
}
export function draw(g: CanvasRenderingContext2D,s:Courier,mode:Theme,reduced:boolean){
  g.imageSmoothingEnabled=false
  const cx=Math.round(mode==='title'?0:Math.max(0,Math.min(s.x-93,471)))
  const now=reduced?0:s.time
  for(const [y,h,c] of [[0,30,'#152348'],[30,25,'#192951'],[55,26,'#25335a'],[81,29,'#303d64'],[110,58,'#324260']] as const) rect(g,c,0,y,W,h)
  const mx=263-Math.floor(cx*.09)
  rect(g,'#2c426c',mx-7,11,42,39)
  rect(g,'#4a5880',mx-4,15,36,31)
  for(const [dx,dy,w,h,c] of [[8,0,16,4,'#e7d6ad'],[4,4,24,4,'#e7d6ad'],[0,8,29,15,'#e7d6ad'],[4,23,24,4,'#e7d6ad'],[8,27,16,3,'#d6bab3'],[17,8,5,3,'#ccadb0'],[6,19,9,3,'#d4b7ab']] as const) rect(g,c,mx+dx,16+dy,w,h)
  for(let i=0;i<26;i++) rect(g,i%6===0?'#dfc89b':'#526d91',(i*i*71+14)%319,(i*23+11)%62,i%6===0?2:1,1)
  skyline(g,cx,true);skyline(g,cx,false)
  for(let y=144;y<H;y+=6)rect(g,y%12===0?'#101d36':'#192640',0,y,W,6)
  for(let i=0;i<ROOFS.length;i++){
    const roof=ROOFS[i],x=roof.start-cx,w=roof.end-roof.start
    if(x>W+10||x+w<-10)continue
    rect(g,'#101a31',x,roof.y,w,H-roof.y)
    rect(g,'#283756',x,roof.y,w,3)
    rect(g,'#6287a6',x,roof.y-2,w,2)
    rect(g,'#354969',x,roof.y+5,w,2)
    for(let j=11;j<w-8;j+=19){
      rect(g,'#20324c',x+j,roof.y+10,9,16)
      rect(g,'#354764',x+j+1,roof.y+11,7,13)
      rect(g,(j+i)%4===0?'#d08f75':'#57728b',x+j+2,roof.y+12,5,6)
      rect(g,'#182942',x+j+3,roof.y+19,3,3)
    }
    if(i<ROOFS.length-1){
      rect(g,'#614f58',x+w-17,roof.y-10,2,8)
      rect(g,nearGap(s)&&i===s.roof?'#fff3be':'#dea976',x+w-20,roof.y-14,7,4)
      rect(g,'#8c6b65',x+w-21,roof.y-10,9,1)
    }
    if(i===1 || i===2){
      rect(g,'#425674',x+48,roof.y-19,2,17)
      rect(g,'#688bac',x+41,roof.y-15,16,1)
      rect(g,'#688bac',x+44,roof.y-19,11,1)
    }
    if(i===3)building(g,FINISH-cx-7,roof.y,32,mode==='win')
  }
  if(!reduced) for(let i=0;i<45;i++){
    const y=frac(i*.7821+now*(.34+(i%3)*.09))*H
    const x=frac(i*.639-now*.055-y*.00045)*W
    rect(g,i%4?'#607fb0':'#a6b7d7',x,y,1,2+(i%3))
  }
  const x=Math.round(s.x-cx), y=Math.round(s.y)
  const stride=!reduced&&s.grounded&&mode==='running'?Math.floor(s.time*10)%2:0
  rect(g,'#365774',x-7,y-9,15,6)
  rect(g,'#6cabb7',x-6,y-12,12,6)
  rect(g,'#b8e8df',x-4,y-19,11,8)
  rect(g,'#638daf',x-4,y-21,9,2)
  rect(g,'#273e5e',x,y-17,7,4)
  rect(g,'#a6f6e1',x+3,y-16,2,2)
  rect(g,'#709bc2',x-6,y-15,2,3)
  rect(g,'#678ca4',x-5,y-4,3,3+stride)
  rect(g,'#9fbbce',x+3,y-4,3,4-stride)
  rect(g,'#795e62',x+6,y-11,8,7)
  rect(g,'#ffd483',x+6,y-12,7,6)
  rect(g,'#fff0ae',x+10,y-11,2,4)
  if(s.flash>0&&!reduced){
    for(let j=0;j<7;j++)rect(g,j%2?'#d4e7fa':'#ffe2b0',x+Math.cos(j*2)*s.flash*32,y-10+Math.sin(j*2)*s.flash*26,2,2)
  }
  if(mode==='win'&&!reduced){
    for(let j=0;j<26;j++){const xx=FINISH-cx+Math.cos(j*2.39)*(14+j*.82),yy=106-Math.abs(Math.sin(j*2.39))*(14+j*1.44);rect(g,j%2?'#ffe7a5':'#b7efdc',xx,yy,2,2)}
  }
}
