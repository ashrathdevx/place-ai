"use client"

// Adapted from the supplied 21st.dev Shader Builder Pulsing Border.
// Original inspiration: Paper Shaders (Apache-2.0).
import { useEffect, useRef } from "react"

const VERT = `attribute vec2 a_position;
void main(){gl_Position=vec4(a_position,0.0,1.0);}`

const FRAG = `precision mediump float;
uniform vec2 resolution;
uniform float dpr;
uniform float time;
void main(){
  vec2 p=(gl_FragCoord.xy-resolution*.5)/dpr;
  vec2 box=resolution*.5/dpr-vec2(6.0);
  float radius=min(32.0,min(box.x,box.y));
  vec2 d=abs(p)-box+vec2(radius);
  float edgeDistance=length(max(d,0.0))+min(max(d.x,d.y),0.0)-radius;
  if(edgeDistance<=0.0 || edgeDistance>4.8){gl_FragColor=vec4(0.0);return;}
  // Measure distance around the rounded perimeter so the two lights
  // travel at the same speed on long edges, short edges, and corners.
  vec2 q=abs(p), bend=box-vec2(radius);
  float arc=radius*1.5707963268;
  float quarter=bend.x+arc+bend.y;
  float leg;
  if(q.x<=bend.x) leg=q.x;
  else if(q.y<=bend.y) leg=bend.x+arc+bend.y-q.y;
  else leg=bend.x+radius*atan(q.x-bend.x,q.y-bend.y);
  float distance= p.x>=0.0
    ? (p.y>=0.0 ? leg : 2.0*quarter-leg)
    : (p.y<0.0 ? 2.0*quarter+leg : 4.0*quarter-leg);
  float phase=fract(0.5*distance/quarter-time/3.3);
  float envelope=smoothstep(.08,.22,phase)*(1.0-smoothstep(.52,.71,phase));
  if(envelope<.002){gl_FragColor=vec4(0.0);return;}
  float peak=(phase-.49)*10.0;
  float highlight=exp(-peak*peak);
  vec3 light=mix(vec3(163.0,46.0,71.0)/255.0,vec3(255.0,107.0,122.0)/255.0,highlight);
  float core=1.0-smoothstep(1.2,2.45,abs(edgeDistance-1.35));
  float halo=exp(-abs(edgeDistance-1.35)*.68)*.36;
  gl_FragColor=vec4(light,clamp(max(core,halo)*envelope,0.0,1.0));
}`

export function ShaderBackground({className}: {className?:string}) {
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current
    if(!canvas)return
    const reduce=matchMedia("(prefers-reduced-motion: reduce)")
    if(reduce.matches)return
    const gl=canvas.getContext("webgl",{alpha:true,premultipliedAlpha:false,antialias:false,powerPreference:"low-power"})
    if(!gl)return
    const compile=(type:number,source:string)=>{
      const shader=gl.createShader(type)
      if(!shader)return null
      gl.shaderSource(shader,source)
      gl.compileShader(shader)
      if(gl.getShaderParameter(shader,gl.COMPILE_STATUS))return shader
      gl.deleteShader(shader)
      return null
    }
    const vertex=compile(gl.VERTEX_SHADER,VERT), fragment=compile(gl.FRAGMENT_SHADER,FRAG)
    const program=gl.createProgram(),buffer=gl.createBuffer()
    const cleanGpu=()=>{
      if(vertex)gl.deleteShader(vertex)
      if(fragment)gl.deleteShader(fragment)
      if(program)gl.deleteProgram(program)
      if(buffer)gl.deleteBuffer(buffer)
    }
    if(!vertex||!fragment||!program||!buffer){cleanGpu();return}
    gl.attachShader(program,vertex)
    gl.attachShader(program,fragment)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){cleanGpu();return}
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
    const p=gl.getAttribLocation(program,"a_position")
    gl.enableVertexAttribArray(p)
    gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
    const resolution=gl.getUniformLocation(program,"resolution"),time=gl.getUniformLocation(program,"time"),scale=gl.getUniformLocation(program,"dpr")
    let raf=0, inView=true, lost=false, disposed=false
    let last=0,elapsed=0
    const resize=()=>{
      const dpr=Math.min(devicePixelRatio||1,2)
      const w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr))
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      gl.viewport(0,0,w,h)
      gl.uniform2f(resolution,w,h)
      gl.uniform1f(scale,dpr)
    }
    const sync=()=>{
      if(disposed||lost||!inView||document.hidden||reduce.matches){
        cancelAnimationFrame(raf);raf=0;last=0
        if(lost||reduce.matches)delete canvas.dataset.pulseReady
      }else if(!raf)raf=requestAnimationFrame(draw)
    }
    function draw(now:number){
      raf=0
      if(disposed||lost||!gl||!canvas)return
      elapsed+=last?Math.min(now-last,40)/1000:0
      last=now
      gl.uniform1f(time,elapsed)
      gl.drawArrays(gl.TRIANGLES,0,3)
      canvas.dataset.pulseReady="true"
      sync()
    }
    const onLost=()=>{lost=true;sync()}
    const ro=new ResizeObserver(resize)
    const io=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()})
    canvas.addEventListener("webglcontextlost",onLost)
    document.addEventListener("visibilitychange",sync)
    reduce.addEventListener("change",sync)
    ro.observe(canvas);io.observe(canvas)
    resize();sync()
    return ()=>{
      disposed=true
      cancelAnimationFrame(raf)
      ro.disconnect();io.disconnect()
      canvas.removeEventListener("webglcontextlost",onLost)
      document.removeEventListener("visibilitychange",sync)
      reduce.removeEventListener("change",sync)
      delete canvas.dataset.pulseReady
      cleanGpu()
    }
  },[])
  return <canvas ref={ref} className={className} aria-hidden="true"/>
}
