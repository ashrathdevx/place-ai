// Fire shader and ember animation adapted from the supplied StreakFireCard.
import * as React from 'react';
import {useMediaQuery} from '../hooks/_hooks.ts';
const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uHeat;
uniform float uEmbers;
uniform float uBurst;
uniform float uEmberTime;
uniform float uBurstTime;
uniform float uBurstSeed;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  float aspect=uRes.x/uRes.y;
  vec2 p=vec2(uv.x*aspect,uv.y);
  float t=uTime;

  // Two layers of turbulence that rise and fold into each other.
  vec2 q=vec2(p.x*1.25,p.y*1.1-t*.55);
  float n=fbm(q*1.5);
  float n2=fbm(q*2.3+n*1.4+vec2(t*.12,-t*.8));

  // Uneven height across the card: a tall bank left of centre, lower towards the right.
  float bank=.30+.16*sin(p.x*1.35+.9)+.07*sin(p.x*3.7-t*.6)+.05*sin(p.x*7.3+t*1.1);
  float h=bank*uHeat;
  float f=(h-uv.y)+(n2-.5)*.5*uHeat;

  float body=smoothstep(-.10,.34,f);
  float core=smoothstep(.14,.52,f);
  float white=smoothstep(.34,.70,f);
  vec3 col=mix(vec3(.45,.04,.01),vec3(1.,.30,.04),body);
  col=mix(col,vec3(1.,.62,.16),core);
  col=mix(col,vec3(1.,.86,.52),white*.8);
  float alpha=body*(1.-smoothstep(.15,1.,uv.y)*.55);

  // A soft, bright heart low in the fire.
  vec2 hc=(uv-vec2(.40,-.08))*vec2(1.25,2.1);
  float heart=exp(-dot(hc,hc)*3.2)*(.8+.2*n)*uHeat;
  col=mix(col,vec3(1.,.80,.42),heart*.7);
  alpha=max(alpha,heart);

  // Warm haze that hangs above the flames.
  float haze=exp(-uv.y*2.6)*(.55+.45*n)*uHeat;
  col=mix(col,vec3(1.,.36,.08),(1.-body)*.85);
  alpha=max(alpha,haze*.42);

  vec3 pm=col*alpha;

  // Embers: each spark lives its own short life. It is born in the fire, rises
  // and curls on the draft, drags a short tail, flickers, cools from yellow-white
  // to deep red and fades out, then is reborn somewhere else.
  if(uEmbers>0.){
    vec3 eSum=vec3(0.);
    float wSum=0.;
    float base=aspect*19.;
    float t=uEmberTime;
    for(int i=0;i<200;i++){
      float fi=float(i);
      // The first sparks burn all the time, at the same density on any card width.
      // The rest exist only for a burst: they gush out of the fire once, staggered.
      if(fi>base*3.)break;
      float r1=hash(vec2(fi,1.3)),r2=hash(vec2(fi,7.1)),r3=hash(vec2(fi,13.7)),r4=hash(vec2(fi,21.9));
      float ph,gen,x0,boost=1.;
      if(fi<base){
        float T=2.4+r2*3.4;
        float cyc=t/T+r1*7.;
        ph=fract(cyc);
        gen=floor(cyc);
        x0=hash(vec2(fi*1.31,gen+.37))*aspect;
      }else{
        ph=(uBurstTime-r1*1.1)/(1.3+r2*1.2);
        if(ph<0.||ph>1.)continue;
        gen=uBurstSeed;
        x0=hash(vec2(fi*1.31,gen+.37))*aspect;
        boost=1.45; // burst sparks fly out faster
        r4=.35+.65*r4; // and run a little bigger
      }
      float wob=3.+r4*5.;
      float amp=.025+.05*r4;
      float drift=(hash(vec2(fi,gen+9.1))-.5)*.35;
      float climb=(.55+r3*.8)*boost;
      float x=x0+sin(ph*wob+r1*6.28)*amp+ph*ph*drift;
      float y=-.03+ph*climb;
      vec2 v=vec2(cos(ph*wob+r1*6.28)*amp*wob+2.*ph*drift,climb);
      vec2 dir=normalize(v);
      float size=(.0045+.009*r4*r4*r4)*(1.-ph*.4)*(1.+.25*uBurst);
      float len=size*(2.+4.*r3);
      vec2 pa=p-vec2(x,y);
      vec2 ba=-dir*len;
      float hh=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
      float d=length(pa-ba*hh);
      float core=smoothstep(size*(1.-hh*.75),size*.15,d);
      float halo=exp(-d*d/(size*size*22.))*.55;
      float life=smoothstep(0.,.07,ph)*(1.-smoothstep(.5,1.,ph));
      float flick=.6+.4*sin(t*(8.+r1*16.)+fi*3.7);
      float w=(core+halo)*life*flick;
      float hot=(1.-ph)*(1.-ph);
      vec3 c=mix(vec3(.85,.14,.03),vec3(1.,.55,.16),smoothstep(.05,.5,hot));
      c=mix(c,vec3(1.,.93,.72),core*smoothstep(.35,.9,hot));
      eSum+=c*w;
      wSum+=w;
    }
    float ea=clamp(wSum,0.,1.)*uEmbers;
    vec3 ecol=eSum/max(wSum,1e-4);
    pm=ecol*ea+pm*(1.-ea);
    alpha=ea+alpha*(1.-ea);
  }
  gl_FragColor=vec4(pm,alpha);
}`;

function useFire(
  canvas: React.RefObject<HTMLCanvasElement | null>,
  heat: React.MutableRefObject<number>,
  burstAt: React.MutableRefObject<number>,
  embers: boolean,
  still: boolean,
) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const gl = cv.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) {
      setFailed(true);
      return;
    }
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFailed(true);
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uHeat = gl.getUniformLocation(prog, "uHeat");
    const uEmbers = gl.getUniformLocation(prog, "uEmbers");
    const uBurst = gl.getUniformLocation(prog, "uBurst");
    const uEmberTime = gl.getUniformLocation(prog, "uEmberTime");
    const uBurstTime = gl.getUniformLocation(prog, "uBurstTime");
    const uBurstSeed = gl.getUniformLocation(prog, "uBurstSeed");

    // Drawn at a fraction of the screen resolution: the upscale is what makes it soft.
    const size = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.8;
      const w = Math.max(1, Math.round(cv.clientWidth * scale));
      const h = Math.max(1, Math.round(cv.clientHeight * scale));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    let raf = 0;
    let visible = true;
    let shownHeat = heat.current;
    const start = performance.now() - 12000 * Math.random();
    let emberTime = 40 * Math.random();
    let last = performance.now();
    const draw = (now: number) => {
      size();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // A burst rises in ~0.15 s and dies away over ~2.6 s.
      const since = (now - burstAt.current) / 1000;
      const burst = still || since < 0 ? 0 : Math.min(1, since / 0.15) * Math.pow(Math.max(0, 1 - since / 2.6), 1.6);
      emberTime += dt * (1 + 2.6 * burst);
      shownHeat += (heat.current * (1 + 0.32 * burst) - shownHeat) * 0.08;
      gl.uniform2f(uRes, cv.width, cv.height);
      gl.uniform1f(uTime, still ? 6.5 : (now - start) / 1000);
      gl.uniform1f(uHeat, shownHeat);
      gl.uniform1f(uEmbers, embers ? 1 : 0);
      gl.uniform1f(uBurst, burst);
      gl.uniform1f(uEmberTime, still ? 6.5 : emberTime);
      gl.uniform1f(uBurstTime, still ? 99 : Math.min(99, since));
      gl.uniform1f(uBurstSeed, Math.floor(burstAt.current) % 997);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    // performance.now() rather than the frame timestamp, so it shares a clock with the click time.
    const loop = () => {
      draw(performance.now());
      if (!still && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const resume = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !document.hidden) resume(); else cancelAnimationFrame(raf);
    });
    io.observe(cv);
    const ro = new ResizeObserver(() => (still ? draw(performance.now()) : undefined));
    ro.observe(cv);
    const onVisibility = () => !document.hidden && resume();
    document.addEventListener("visibilitychange", onVisibility);
    resume();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      // Free our objects but keep the context: React may mount this effect again on the
      // same canvas (Strict Mode), and a lost context could not be drawn to again.
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [canvas, heat, burstAt, embers, still]);

  return failed;
}


export function StreakFireCard({title,description,intensity,children}:{title:string;description:string;intensity:number;children:React.ReactNode}) {
  const canvas=React.useRef<HTMLCanvasElement>(null);
  const heat=React.useRef(intensity);
  const burstAt=React.useRef(-1e9);
  const reduce=useMediaQuery('(prefers-reduced-motion: reduce)');
  const failed=useFire(canvas,heat,burstAt,true,reduce);
  const id=React.useId();
  React.useEffect(()=>{heat.current=intensity;},[intensity]);
  const flare=(on:boolean)=>{heat.current=intensity*(on?1.18:1);};
  return <section className="sfc" aria-labelledby={id} onPointerEnter={()=>flare(true)} onPointerLeave={()=>flare(false)} onFocus={()=>flare(true)} onBlur={()=>flare(false)}>
    <canvas ref={canvas} className="sfc-fire" aria-hidden="true" hidden={failed}/>
    {failed&&<div className="sfc-glow" aria-hidden="true"/>}
    <div className="sfc-content"><h2 id={id}>{title}</h2><p>{description}</p>{children}</div>
  </section>;
}
