import {learningStore,requestedEntry,TRACE_VERSION,activeClock} from '../assets/learning-universe.js';
import {openSaveExample} from '../assets/save-example-ui.js';
// Route the cinematic simulations through the existing Visualize navigation.
const topicMap=Object.freeze({
  arrays:'array',bubble:'sort',insertion:'insertion',merge:'merge',
  'linear-search':'linear','binary-search':'search',
  stack:'stack',queue:'queue','linked-list':'linked',
  inorder:'tree',preorder:'preorder',postorder:'postorder',
  bfs:'graph',dfs:'dfs',dijkstra:'dijkstra',pointers:'memory',heap:'heap',hash:'hash'
});
const concepts=new Set([...Object.values(topicMap),'selection','quick','recursion','dp']);
const classicTopic=Object.freeze(Object.fromEntries(Object.entries(topicMap).map(([topic,concept])=>[concept,topic])));
const legacyParameters=['input','target','mode','lab','format','round','guesses','style'];
export function studioConceptFor(query){
  if(query.get('view')==='classic'||legacyParameters.some(k=>query.has(k)))return null;
  if(query.has('concept'))return concepts.has(query.get('concept'))?query.get('concept'):null;
  const topic=query.get('topic');
  return Object.hasOwn(topicMap,topic)?topicMap[topic]:null;
}
export function studioTopicFor(concept){return Object.hasOwn(classicTopic,concept)?classicTopic[concept]:null;}
export function visualizerURL(concept){
  const topic=studioTopicFor(concept);
  return topic?'/visualize?topic='+encodeURIComponent(topic):'/visualize?concept='+encodeURIComponent(concept);
}
export function classicURL(concept){
  const topic=studioTopicFor(concept);
  return topic?'/visualize?topic='+encodeURIComponent(topic)+'&view=classic':null;
}
export async function mountIntegratedStudio(main,initial){
  const query=new URLSearchParams(location.search), entry=requestedEntry(query);
  const restore=entry?.snapshot.kind==='studio'?entry:null;
  const missingEntry=(query.has('saved')||query.has('resume')||query.has('replay'))&&!restore;
  const response=await Promise.all([fetch('/logic-studio/index.html'),fetch('/logic-studio/style.css')]);
  if(response.some(r=>!r.ok))throw Error('Unable to load visualizer assets');
  const [markup,css]=await Promise.all(response.map(r=>r.text()));
  const parsed=new DOMParser().parseFromString(markup,'text/html');
  if(!parsed.getElementById('workspace')||!parsed.getElementById('concept'))throw Error('Invalid visualizer template');

  // Preserve the normal application navbar. Isolate simulation styles from the app shell.
  const host=document.createElement('div');
  host.id='integrated-visualizer';
  host.setAttribute('aria-label','Interactive algorithm visualizer');
  const root=host.attachShadow({mode:'open'});
  const style=document.createElement('style');
  style.textContent=css.replace(/:root/g,':host').replace(/\bbody(?=\{)/g,'.studio-surface')+
    '\n:host{display:block;width:100%;min-width:0;background:#050505;isolation:isolate}'+
    '\n.studio-surface{min-width:0;min-height:60vh;overflow:clip}'+
    '\n.topbar{position:relative;top:auto;height:auto;min-height:64px;flex-wrap:wrap;justify-content:flex-start;z-index:1;padding:10px 20px}'+
    '\n.studio-back,.classic-link{font-size:13px;text-decoration:none;color:#9fc7e8;white-space:nowrap;padding:7px 10px;border:1px solid #354957;border-radius:8px}'+
    '\n.studio-back:hover,.classic-link:hover{background:#1b2a36;color:#fff}'+
    '\n.topbar .mode-switch{margin-left:auto}.header-end .studio-indicator{display:none}'+
    '\n@media(min-width:941px){.right-area{top:80px;max-height:calc(100dvh - 80px)}}'+
    '\n@media(max-width:600px){.topbar{padding:9px 10px;gap:7px}.topbar .mode-switch{order:5;flex:1 0 100%;margin:0}.studio-back,.classic-link{font-size:12px;padding:6px 8px}.lesson-select select{max-width:145px}}';
  const surface=document.createElement('section');
  surface.className='studio-surface';surface.tabIndex=0;
  surface.setAttribute('aria-label','Algorithm simulation and execution inspector');
  for(const node of [...parsed.body.children])if(node.tagName!=='SCRIPT')surface.append(document.importNode(node,true));
  const oldMain=surface.querySelector('main');
  const section=document.createElement('section');
  section.id=oldMain.id;section.className=oldMain.className;section.setAttribute('aria-label','Visualization workspace');section.append(...oldMain.childNodes);oldMain.replaceWith(section);
  const toolbar=surface.querySelector('.topbar');
  const back=document.createElement('a');
  back.className='studio-back';back.href='/visualize';back.textContent='All topics';
  toolbar.querySelector('.brand').replaceWith(back);
  toolbar.querySelectorAll('.divider,.studio-name').forEach(n=>n.remove());
  const classic=document.createElement('a');classic.className='classic-link';classic.textContent='Classic lesson';
  toolbar.append(classic);
  const save=document.createElement('button');save.className='classic-link';save.id='saveExample';save.type='button';save.textContent='Save example';toolbar.append(save);
  const notebook=document.createElement('a');notebook.className='classic-link';notebook.href='/profile?tab=saved';notebook.textContent='Notebook';toolbar.append(notebook);
  surface.querySelector('footer')?.querySelector('a[href="/visualize"]')?.remove();
  root.append(style,surface);
  await import('/logic-studio/engine.js');
  await Promise.all(['/logic-studio/renderer.js','/logic-studio/interpreter.js','/logic-studio/coach.js'].map(specifier=>import(specifier)));
  await import('/logic-studio/app.js');
  if(typeof window.mountLogicStudio!=='function')throw Error('Visualizer controller did not load');
  main.replaceChildren(host);
  window.mountLogicStudio({domRoot:root,surface,initialConcept:restore?.snapshot.concept||initial,learning:{store:learningStore,version:TRACE_VERSION,clock:activeClock,saveDialog:openSaveExample,entry:restore,missingEntry,wasSaved:query.has('saved')},onConceptChange:(concept,name)=>{
    const legacy=classicURL(concept);
    classic.hidden=!legacy;if(legacy)classic.href=legacy;else classic.removeAttribute('href');
    const base=visualizerURL(concept);
    const keep=restore&&concept===restore.snapshot.concept;
    const entryParam=['saved','resume','replay'].find(k=>query.has(k));
    const destination=keep&&entryParam?base+'&'+entryParam+'='+encodeURIComponent(restore.id):base;
    if(location.pathname+location.search!==destination)history.replaceState(history.state,'',destination);
    document.title='Place AI — '+name+' | Visualize';
  }});
}
