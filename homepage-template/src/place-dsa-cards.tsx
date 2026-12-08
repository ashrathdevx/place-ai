import type { ReactNode } from "react"

const ink = "#18202a"

function Cube({x,y,w=52,h=54,value}: {x:number;y:number;w?:number;h?:number;value:number}) {
  return <g transform={"translate(" + x + " " + y + ")"}>
    <path d={"M0 0l10 -10h" + w + "V" + (h-10) + "l-10 10H0Z"} fill="white" fillOpacity=".25"/>
    <path d={"M" + w + " 0l10 -10v" + h + "l-10 10Z"} fill={ink} fillOpacity=".09"/>
    <rect width={w} height={h} rx="5" fill="white" fillOpacity=".37"/>
    <text x={w/2} y={h/2} fontSize="23">{value}</text>
  </g>
}

type Point = readonly [number, number, string]
function Network({nodes,edges,radius=24}:{nodes:readonly Point[];edges:readonly (readonly [number,number])[];radius?:number}) {
  return <>
    {edges.map(([a,b]) => <line key={a+":"+b} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]}/>)}
    {nodes.map(([x,y,label]) => <g key={label}>
      <circle cx={x} cy={y} r={radius} fill="#eef7f2"/>
      <text x={x} y={y} fontSize="23">{label}</text>
    </g>)}
  </>
}

function Face({id,index,title,caption,from,to,children}:{id:string;index:number;title:string;caption:string;from:string;to:string;children:ReactNode}) {
  return <svg viewBox="0 0 360 480" width="360" height="480" role="img" aria-label={title + ": " + caption} className="gf-dsa-face" style={{ display: "block", width: "100%", height: "100%" }}>
    <style>{".gf-dsa-face text{stroke:none;fill:#18202a}"}</style>
    <defs><linearGradient id={"gf-dsa-"+id} x2="100%" y2="100%">
      <stop stopColor={from}/><stop offset="100%" stopColor={to}/>
    </linearGradient></defs>
    <rect width="360" height="480" fill={"url(#gf-dsa-"+id+")"}/>
    <rect x="1" y="1" width="358" height="478" rx="20" fill="none" stroke="#fff" strokeOpacity=".62" strokeWidth="2"/>
    <g fill={ink} fontFamily="system-ui, sans-serif" textAnchor="middle">
      <text x="23" y="42" textAnchor="start" fontSize="27" fontWeight="750">{"0"+index}</text>
      <g stroke={ink} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" fill="none" fontWeight="750" dominantBaseline="central">{children}</g>
      <text x="180" y="359" fontSize={title.length>16 ? 26 : 35} fontWeight="800" letterSpacing="-.6">{title}</text>
      <text x="180" y="395" fontSize="20" fontWeight="450">{caption}</text>
    </g>
  </svg>
}

const data = [
  { id:"arrays", title:"Arrays", caption:"Index, scan, and search", from:"#aec9f1", to:"#7e9fdb",
    art:<>{[10,23,7,19,42].map((n,i)=><g key={i}><Cube x={33+i*57} y={185} w={57} h={60} value={n}/><text x={61+i*57} y="155" fontSize="21">{i}</text></g>)}</> },
  { id:"stacks-queues", title:"Stacks & Queues", caption:"Push, pop, and dequeue", from:"#d0c8f0", to:"#a79cda",
    art:<>{[10,20,30].map((n,i)=><Cube key={n} x={44} y={234-i*43} w={72} h={43} value={n}/>)}
      <path d="M51 111q21 4 26 30m-7-6 7 6 4-9m14 7q5-23 24-30m-9-2 9 2-4 8" fill="none"/>
      <text x="45" y="96" fontSize="17">Push</text><text x="137" y="96" fontSize="17">Pop</text>
      <text x="226" y="181" fontSize="18">Queue</text>
      {[5,8,12].map((n,i)=><Cube key={n} x={162+i*43} y={209} w={43} h={47} value={n}/>)}
      <path d="M133 231h21l-6-5m6 5-6 5m154-5h19l-6-5m6 5-6 5" fill="none"/>
    </> },
  { id:"trees", title:"Trees", caption:"Traverse branches", from:"#c1ddc8", to:"#90bb9f",
    art:<Network nodes={[[180,113,"8"],[105,179,"3"],[255,179,"10"],[53,247,"1"],[139,247,"6"],[221,247,"9"],[307,247,"14"]]} edges={[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]]}/> },
  { id:"graphs", title:"Graphs", caption:"Explore connections", from:"#b0dbd8", to:"#80bfbc",
    art:<Network nodes={[[116,122,"A"],[244,122,"B"],[63,199,"C"],[180,199,"D"],[297,199,"E"],[180,272,"F"]]} edges={[[0,1],[0,2],[0,3],[1,3],[1,4],[2,3],[3,4],[2,5],[3,5],[4,5]]}/> },
  { id:"sorting", title:"Sorting", caption:"Compare and swap", from:"#f5dcaf", to:"#dfb880",
    art:<><path d="M33 275h294"/>{[4,1,7,3,9].map((n,i)=><g key={i}><rect x={47+i*55} y={275-(30+n*15)} width="43" height={30+n*15} rx="5" fill="white" fillOpacity=".33"/><text x={68.5+i*55} y={295-(30+n*15)} fontSize="22">{n}</text></g>)}</> },
  { id:"dynamic-programming", title:"Dynamic Programming", caption:"Solve once, reuse results", from:"#f2c9b8", to:"#e7a28a",
    art:<>{Array.from({length:20},(_,i)=><rect key={i} x={68+(i%5)*45} y={95+Math.floor(i/5)*45} width="44" height="44" rx="6" fill="white" fillOpacity={i===0||i===19?".55":".2"}/>)}
      <path d="M111 117h24v45h45v45h45v45h23" strokeWidth="3.5"/>
      {[[135,117],[135,162],[180,162],[180,207],[225,207],[225,252]].map(([x,y])=><circle key={x+":"+y} cx={x} cy={y} r="5" fill={ink}/>)}
      <text x="90" y="117" fontSize="23">S</text><text x="270" y="252" fontSize="23">T</text>
    </> },
]

export const placeDsaCards = data.map(({art,...card},i) => ({
  id:card.id,
  alt:card.title + ": " + card.caption,
  artwork:<Face {...card} index={i+1}>{art}</Face>,
}))
