import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { useRef, useState } from 'react';
import { PixelSwarmDropdown } from './pixel-swarm-dropdown.tsx';
import { TopicRevealCard } from './topic-reveal-card.tsx';

const light = {
  pillColor:'#fff', pillBorder:'#cbd5e1', menuColor:'#fff', menuBorder:'#cbd5e1',
  hoverColor:'#fff0f3', labelColor:'#475569', valueColor:'#182230', rowColor:'#344256',
};
const dark = {
  pillColor:'#101010', pillBorder:'#454545', menuColor:'#101010', menuBorder:'#454545',
  hoverColor:'#252525', labelColor:'#b8b8b8', valueColor:'#fff', rowColor:'#e1e1e1',
};

function TopicSelector({options, darkMode, canvasEnabled}) {
  const [selected,setSelected]=useState(null);
  const [menuAnimating,setMenuAnimating]=useState(false);
  const pendingFocus=useRef(false);
  const previewRef=useRef(null);
  const focusPreview=()=>previewRef.current?.querySelector('.vw-reveal-card')?.focus({preventScroll:true});
  const onMenuMotion=(active)=>{
    if(active){
      pendingFocus.current=false;
      setMenuAnimating(true);
      return;
    }
    const focusStillInControl=document.activeElement===document.body || document.activeElement?.matches('.vw-pixel-button');
    flushSync(()=>setMenuAnimating(false));
    if(pendingFocus.current && focusStillInControl) focusPreview();
    pendingFocus.current=false;
  };
  const choose=(option, keyboard)=>{
    if(canvasEnabled){
      pendingFocus.current=keyboard;
      setSelected(option);
    }else{
      flushSync(()=>setSelected(option));
      if(keyboard) focusPreview();
    }
  };
  return <div className={'vw-topic-preview-layout'+(canvasEnabled?'':' vw-topic-preview-layout--native')}>
    {canvasEnabled ? <PixelSwarmDropdown
      options={options}
      linkMode
      onLinkSelect={choose}
      onMenuMotion={onMenuMotion}
      placeholder={selected?.label ?? 'Choose a DSA topic'}
      label=""
      background="transparent"
      autoplay={false}
      size={465}
      cellSize={5}
      font={{fontFamily:'Plata Sans',fontSize:25,fontWeight:500}}
      advanced={{pillHeight:69,rowPitch:59,openMs:1600,closeMs:1600,...(darkMode ? dark : light)}}
      className="vw-pixel-selector"
      style={{height:'min(462px, 125vw)', minHeight:0}}
    /> : <details className="vw-pixel-fallback"><summary>{selected?.label ?? 'Choose a DSA topic'}</summary>
      <ul>{options.map(o=><li key={o.href}><a href={o.href} onClick={event=>{
        event.preventDefault();
        event.currentTarget.closest('details').open=false;
        choose(o,event.detail===0);
      }}>{o.label}</a></li>)}</ul>
    </details>}
    {selected && !menuAnimating && <div ref={previewRef} className="vw-topic-preview"><TopicRevealCard key={selected.href} topic={selected}/></div>}
  </div>;
}

export function mountTopicSelector(host, groups) {
  const options=groups.map((o,icon)=>({...o,label:o.label==='Start here: DSA basics'?'DSA basics':o.label,icon}));
  const canvasEnabled=!!document.createElement('canvas').getContext('2d') &&
    !matchMedia('(forced-colors: active)').matches;
  const root = createRoot(host);
  const theme = document.documentElement;
  const update = () => root.render(<TopicSelector options={options} darkMode={theme.dataset.theme==='dark'} canvasEnabled={canvasEnabled}/>);
  const observer = new MutationObserver(update);
  observer.observe(theme,{attributes:true,attributeFilter:['data-theme']});
  update();
}
