import {useEffect, useRef, useState, type KeyboardEvent, type PointerEvent} from "react"
import {WIDTH, HEIGHT, tracks, trackInfo, sampleSizes, newRunner, steer, hop, step, type Track, type SampleSize, type Lane} from "./complexity-runner-engine"
import {renderRunner} from "./complexity-runner-art"
import "./dsa-console.css"

type Phase = "setup" | "running" | "gate" | "feedback" | "paused" | "win"
const laneNames=["Left","Center","Right"] as const
export function ComplexityRunner({active,onClose}:{active:boolean;onClose:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null), canvas=useRef<HTMLCanvasElement>(null), nameInput=useRef<HTMLInputElement>(null)
  const resume=useRef<HTMLButtonElement>(null), forward=useRef<HTMLButtonElement>(null), replay=useRef<HTMLButtonElement>(null)
  const sim=useRef(newRunner()), reduced=useRef(false), pointer=useRef<{x:number;y:number}|null>(null)
  const [track,setTrack]=useState<Track>("time"),[name,setName]=useState("")
  const [size,setSize]=useState<SampleSize>(8)
  const [phase,setPhase]=useState<Phase>("setup"),[lane,setLane]=useState<Lane>(1),[stage,setStage]=useState(0)
  const [notice,setNotice]=useState(""),[mistakes,setMistakes]=useState(0)
  const stages=tracks[track], info=trackInfo[track]
  const task=stages[stage], runnerName=name.trim() || "Runner"
  const stillLane=phase==="running"?null:lane

  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)")
    const changed=()=>{reduced.current=media.matches}
    changed()
    media.addEventListener("change",changed)
    return ()=>media.removeEventListener("change",changed)
  },[])
  useEffect(()=>{
    const d=dialog.current
    if(active&&d&&!d.open)d.showModal()
    else if(!active&&d?.open)d.close()
  },[active])
  useEffect(()=>{
    if(!active)return
    const target=phase==="setup"?nameInput.current:phase==="running"||phase==="gate"?canvas.current:phase==="paused"?resume.current:phase==="feedback"?forward.current:replay.current
    target?.focus({preventScroll:true})
  },[active,phase])
  useEffect(()=>{
    if(!active)return
    const paint=canvas.current?.getContext("2d",{alpha:false})
    if(!paint)return
    if(phase!=="running")sim.current.drawLane=sim.current.lane
    renderRunner(paint,sim.current,track,stage,phase,reduced.current)
    if(phase!=="running")return
    let raf=0,last=0,buffer=0
    const dt=1/120
    const pause=()=>setPhase(p=>p==="running"?"paused":p)
    const hidden=()=>{if(document.hidden)pause()}
    const frame=(now:number)=>{
      buffer+=last?Math.min(.067,(now-last)/1000):0
      last=now
      while(buffer>=dt){
        buffer-=dt
        const event=step(sim.current,task.barrier,dt)
        if(event==="bump")setNotice("Small bump. Keep going.")
        if(event==="gate"){
          setNotice("Pick the gate that matches the task. Take your time.")
          setPhase("gate")
          return
        }
      }
      renderRunner(paint,sim.current,track,stage,"running",reduced.current)
      raf=requestAnimationFrame(frame)
    }
    raf=requestAnimationFrame(frame)
    window.addEventListener("blur",pause)
    document.addEventListener("visibilitychange",hidden)
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener("blur",pause);document.removeEventListener("visibilitychange",hidden)}
  },[active,phase,track,stage,stillLane,task.barrier]) // lane changes during motion stay in the simulation ref

  function move(to:number){
    if(phase!=="running"&&phase!=="gate")return
    steer(sim.current,to);setLane(sim.current.lane)
  }
  function jump(){if(phase==="running")hop(sim.current)}
  function start(){
    sim.current=newRunner()
    setStage(0);setLane(1);setSize(8);setMistakes(0);setNotice("");setPhase("running")
  }
  function answer(chosen:Lane){
    if(phase!=="gate")return
    move(chosen)
    if(chosen!==task.answer){
      setMistakes(m=>m+1)
      setNotice("Not quite. "+task.hint+" Pick another gate.")
      return
    }
    setNotice(task.options[chosen]+". "+task.why)
    setPhase("feedback")
  }
  function next(){
    if(stage===stages.length-1){setNotice("All four complexity gates cleared.");setPhase("win");return}
    sim.current=newRunner(sim.current.lane,sim.current.world)
    setStage(i=>i+1);setSize(8);setNotice("");setPhase("running")
  }
  function actionKeys(e:KeyboardEvent<HTMLCanvasElement>){
    if(phase!=="running"&&phase!=="gate")return
    if(e.key==="ArrowLeft"||e.key.toLowerCase()==="a"){e.preventDefault();if(!e.repeat)move(sim.current.lane-1)}
    if(e.key==="ArrowRight"||e.key.toLowerCase()==="d"){e.preventDefault();if(!e.repeat)move(sim.current.lane+1)}
    if(e.key==="ArrowUp"||e.code==="Space"){e.preventDefault();if(!e.repeat)jump()}
    if(e.key==="Enter"&&phase==="gate"){e.preventDefault();if(!e.repeat)answer(sim.current.lane)}
  }
  function down(e:PointerEvent<HTMLCanvasElement>){
    if(phase!=="running"&&phase!=="gate")return
    pointer.current={x:e.clientX,y:e.clientY}
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  function up(e:PointerEvent<HTMLCanvasElement>){
    const from=pointer.current;pointer.current=null
    if(!from)return
    const dx=e.clientX-from.x,dy=e.clientY-from.y
    if(Math.abs(dx)>23&&Math.abs(dx)>Math.abs(dy))move(sim.current.lane+(dx>0?1:-1))
    else if(dy<-19&&Math.abs(dy)>Math.abs(dx))jump()
    else if(phase==="running"&&Math.abs(dx)<9&&Math.abs(dy)<9)jump()
  }
  return <dialog className="place-dsa-console cr-dialog" aria-labelledby="rush-title" aria-describedby="rush-help" ref={dialog}
    data-phase={phase} data-lane={lane} data-track={track} data-stage={stage+1}
    onClose={()=>{sim.current=newRunner();setStage(0);setLane(1);setNotice("");setPhase("setup");onClose()}}>
    <div className="cr-shell">
      <header className="cr-top">
        <div><p className="cr-kicker"><i/> Place AI / Pocket Arcade</p><h2 id="rush-title">Complexity Rush</h2></div>
        <button type="button" className="cr-minor" onClick={()=>dialog.current?.close()}>Close game</button>
      </header>
      <div className="cr-bezel">
        <canvas ref={canvas} width={WIDTH} height={HEIGHT} tabIndex={phase==="running"||phase==="gate"?0:-1}
          className="cr-canvas" aria-label="Three-lane running track"
          onKeyDown={actionKeys} onPointerDown={down} onPointerUp={up} onPointerCancel={()=>{pointer.current=null}}/>
        <div className="cr-hud" aria-hidden="true"><span>{phase==="setup"?"MIDNIGHT LINES":runnerName}</span><span>{phase==="setup"?info.short:"GATE "+(stage+1)+" / "+stages.length}</span></div>
        {phase==="paused"&&<div className="cr-overlay"><p className="cr-kicker">Your run is paused</p><button type="button" ref={resume} className="cr-main" onClick={()=>setPhase("running")}>Resume</button></div>}
      </div>
      {phase==="setup" ? <form className="cr-setup" onSubmit={e=>{e.preventDefault();start()}}>
        <label className="cr-name">Character name <input ref={nameInput} placeholder="Runner" maxLength={18} value={name} onChange={e=>setName(e.target.value)} autoComplete="off"/></label>
        <fieldset className="cr-tracks"><legend>Choose a learning track</legend>
          {(Object.keys(trackInfo) as Track[]).map(id=><label key={id} className="cr-track" data-chosen={track===id}>
            <input type="radio" name="track" value={id} checked={track===id} onChange={()=>setTrack(id)}/>
            <strong>{trackInfo[id].title}</strong><small>{trackInfo[id].description}</small>
          </label>)}
        </fieldset>
        <p id="rush-help">{info.focus} Dodge barriers, then choose a gate. The track waits while you think.</p>
        <button type="submit" className="cr-main">Start Play</button>
      </form> : phase==="win"?<div className="cr-result">
        <p className="cr-kicker">Finish line / {info.title} / 4 gates cleared</p><h3>{runnerName} cleared the track.</h3>
        <p id="rush-help">{mistakes===0?"Every gate opened on your first try.":"Every correction helped you finish."}</p><p className="cr-notice">Same algorithm, two answers: scanning a list with a running total takes O(n) time and O(1) extra space.</p>
        <div className="cr-row"><button ref={replay} type="button" className="cr-main" onClick={start}>Run again</button>
          <button type="button" className="cr-minor" onClick={()=>{sim.current=newRunner();setTrack(track==="time"?"space":"time");setStage(0);setLane(1);setPhase("setup")}}>Try {track==="time"?"Space Complexity":"Time Complexity"}</button></div>
      </div>:<div className="cr-play">
        <p className="cr-kicker">{info.short} · Gate {stage+1} / {stages.length} <span aria-hidden="true">·</span> {phase==="running"?"Approaching":phase==="paused"?"Paused":phase==="feedback"?"Cleared":"Choose a lane"}</p>
        <h3>{task.prompt}</h3>
        {phase!=="feedback"&&<div className="cr-lanes" role="group" aria-label={info.title+" lanes"}>
          {task.options.map((value,index)=><button key={index} type="button" aria-pressed={lane===index} disabled={phase==="paused"}
            className="cr-lane" onClick={()=>{if(phase==="gate")answer(index as Lane);else{move(index);canvas.current?.focus({preventScroll:true})}}}>
            <span>{laneNames[index]}</span><strong>{value}</strong></button>)}
        </div>}
        <p className="cr-notice" role="status">{notice}</p>
        {(phase==="gate"||phase==="feedback")&&<details key={track+"-"+stage+"-"+phase} className="cr-proof" open={phase==="feedback"?true:undefined}>
          <summary>See what happens when the input doubles</summary>
          <label>Starting size <select value={size} onChange={e=>setSize(Number(e.target.value) as SampleSize)}>
            {sampleSizes.map(n=><option key={n} value={n}>{n} items</option>)}
          </select></label>
          <div className="cr-growth" role="status" aria-label="Example growth counts">
            <span>n = {size}<strong>{task.count(size)} {task.unit}</strong></span>
            <span>n = {size*2}<strong>{task.count(size*2)} {task.unit}</strong></span>
          </div>
          <p>{task.comparison}</p>
        </details>}
        <div className="cr-row">
          {phase==="running"&&<><button className="cr-minor" type="button" onClick={()=>setPhase("paused")}>Pause</button>
            <button className="cr-main" type="button" onClick={()=>{jump();canvas.current?.focus({preventScroll:true})}}>Jump</button></>}
          {phase==="gate"&&<button className="cr-main" type="button" onClick={()=>answer(lane)}>Enter selected lane</button>}
          {phase==="feedback"&&<button className="cr-main" ref={forward} type="button" onClick={next}>{stage===stages.length-1?"Finish run":"Keep running"}</button>}
          <p id="rush-help">{phase==="running"?"Swipe or use ← → to steer. Tap, swipe up, or press Space to jump.":phase==="gate"?"Tap an answer, or steer with ← → and press Enter.":""}</p>
        </div>
      </div>}
    </div>
  </dialog>
}
