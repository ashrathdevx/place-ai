import clsx from 'clsx';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GlassLaptop } from './vendor/glassyui/glass-laptop';
import { activeTheme } from '../assets/theme.js';
import './laptop.css';

const finishForTheme = () => activeTheme() === 'dark' ? 'black' : 'silver';

function LaptopBoot() {
  return <div className="compiler-boot" aria-hidden="true">
    <img src="/assets/node-icon.svg" width="44" height="44" alt=""/><strong>Place AI</strong>
  </div>;
}

function screenInsets(stage,laptop) {
  const outer = stage.getBoundingClientRect();
  const inner = laptop.querySelector('.lg-laptop-screen')?.getBoundingClientRect();
  if (!inner?.width || !outer.width || !outer.height) return '0px';
  const gaps = [inner.top-outer.top,outer.right-inner.right,outer.bottom-inner.bottom,inner.left-outer.left];
  return gaps.map(gap => Math.max(0,Math.round(gap))+'px').join(' ');
}

export function LaptopCompiler({children, language, languages, onLanguage}) {
  const [open,setOpen] = useState(false);
  const [screenClip,setScreenClip] = useState(null);
  const stage = useRef(null);
  const [finish,setFinish] = useState(finishForTheme);
  const [resolution,setResolution] = useState(640);
  const device = useRef(null);

  useEffect(() => {
    const sync = () => setFinish(finishForTheme());
    window.addEventListener('place-theme',sync);
    return () => window.removeEventListener('place-theme',sync);
  },[]);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setResolution(Math.max(1,Math.round(entry.contentRect.width * 345.6 / 379)));
    });
    observer.observe(device.current);
    return () => observer.disconnect();
  },[]);

  useEffect(() => {
    if (!open || !device.current) return;
    const laptop = device.current;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    let active = true;
    let ready = false;
    let pending = false;
    function reveal() {
      if (!active || ready) return;
      if (query.matches) {
        ready = true;
        setScreenClip('0px');
        return;
      }
      if (laptop.dataset.screen !== 'on' || pending) return;
      // Normally the screen lights only after the hinge settles. Recheck the
      // hinge and camera as a user can reopen while the shutter is closing.
      const transitions = [...laptop.querySelectorAll('.lg-laptop-lid, .lg-laptop-rig')]
        .flatMap(element => element.getAnimations())
        .filter(animation => animation.pending || animation.playState === 'running');
      if (transitions.length) {
        pending = true;
        void Promise.allSettled(transitions.map(animation => animation.finished)).then(() => {
          pending = false;
          reveal();
        });
        return;
      }
      ready = true;
      setScreenClip(screenInsets(stage.current,laptop));
    }
    const observer = new MutationObserver(reveal);
    observer.observe(laptop,{attributes:true,attributeFilter:['data-screen']});
    query.addEventListener('change',reveal);
    reveal();
    return () => {
      active = false;
      observer.disconnect();
      query.removeEventListener('change',reveal);
    };
  },[open]);

  const expanded = open && screenClip !== null;
  const toggle = () => {
    if (open) setScreenClip(null);
    setOpen(value => !value);
  };

  return <div className="compiler-laptop">
    <div ref={stage} className="compiler-stage" style={{'--compiler-lid-logo':'url(/assets/node-icon.svg)'}} id="laptop-compiler-screen" data-expanded={expanded} aria-busy={open && !expanded ? true : undefined}>
      <GlassLaptop ref={device} className="compiler-device" aria-hidden="true"
        finish={finish} open={open} resolution={resolution}>
        {open && <LaptopBoot/>}
      </GlassLaptop>
      {expanded && <div className="compiler-screen" style={{'--compiler-start-clip':screenClip}}>{children}</div>}
    </div>
    <div className="compiler-deck">
      <button className="compiler-lid-toggle" type="button" aria-expanded={open} aria-controls="laptop-compiler-screen" onClick={toggle}>{open ? 'Close lid' : 'Open lid'}</button>
      <div className="compiler-deck-options">
        <label><span>Language</span><select aria-label="Language" value={language} onChange={event => onLanguage(event.target.value)}>
          {Object.entries(languages).map(([id,label]) => <option key={id} value={id}>{label}</option>)}
        </select></label>
      </div>
    </div>
  </div>;
}

export function CompilerResult({ result, expected, runs, language }) {
  const verdict = result?.verdict;
  const compared = verdict === 'RUN_OK' && expected !== null;
  const matches = compared && result.output?.trim().split(/\s+/u).join(' ') === expected.trim().split(/\s+/u).join(' ');
  const passed = verdict === 'AC' || matches || (verdict === 'RUN_OK' && !compared);
  const partial = verdict === 'WA' && result.current_case > 1;
  const label = passed ? 'Code Success' : partial ? 'Partially Correct' : verdict === 'SYSTEM_ERROR' ? '' : 'Code Failed';
  const points = runs.filter(run => run.language === language).slice(-6);
  const max = Math.max(1,...points.map(run => run.ms));
  return <>
    {verdict && label && <p className={clsx('compiler-outcome', passed && 'is-success',partial && 'is-partial')} role="status">
      <strong>{label}</strong>{partial && <span> · {result.current_case - 1} of {result.total_cases} tests passed before the first mismatch</span>}
      {verdict === 'RUN_OK' && !compared && <span> · custom input ran successfully</span>}
    </p>}
    {!!points.length && <figure className="compiler-timing">
      <figcaption><strong>Execution time</strong><small>Recent runs in this language, including container startup. Big-O depends on how the algorithm scales with input size.</small></figcaption>
      <ol>{points.map(({id,ms},index) => <li key={id} aria-label={`Attempt ${index + 1}, ${ms} milliseconds`}>
        <strong>{ms} ms</strong><span style={{'--bar':Math.max(4,ms/max*100)+'%'}}/>
      </li>)}</ol>
    </figure>}
  </>;
}
