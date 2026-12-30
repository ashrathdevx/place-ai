(function(){
'use strict';
function mountLogicStudio({domRoot=document,surface=document.body,initialConcept,onConceptChange=()=>{},learning=null}={}){
const $=id=>domRoot.getElementById(id),{C,build,fmt}=window.LogicEngine,{render}=window.LogicRenderer;
let mode='learn',concept='sort',traces=[],indices=[0,0],from=[null,null],transition=[0,0],inspect=0,playing=false,timer=null,raf=null,speed=1,predict=false,pending=null,attempts=0,correct=0,voice=false,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let currentSource=null,previousConcept=concept,introTimer=null,customDraft=LogicInterpreter.DEFAULT,previousInput={};
let sessionId='',validConfig=null,visited=[new Set(),new Set()],restoring=false,openedExample=learning?.wasSaved?learning.entry:null,clock=learning?.clock();
const prefs=learning?.store.read().prefs;
if(prefs){speed=prefs.speed;reduce=reduce||prefs.reduce;$('speed').value=[...$('speed').options].find(o=>Number(o.value)===speed)?.value||'1';}
let speechToken=0,speechTimer=null,speaking=false,recognition=null,voiceChoice='',quizSession=null,mastery={};
try{mastery=JSON.parse(localStorage.getItem('place-logic-coach-mastery-v1')||'{}')||{}}catch{}
const pairs=[['sort','selection','insertion','merge','quick'],['linear','search'],['graph','dfs']];
const option=(v,label)=>{let o=document.createElement('option');o.value=v;o.textContent=label;return o;};
const el=(name,cls,text)=>{let n=document.createElement(name);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;};
function groups(){let root=$('concept');root.replaceChildren();for(let cat of [...new Set(Object.values(C).map(c=>c.category))]){let group=document.createElement('optgroup');group.label=cat;for(let [key,c] of Object.entries(C))if(c.category===cat)group.append(option(key,c.name));root.append(group);}root.value=concept;}
function showError(error){if(mode!=='code')inputFold.open=true;$('error').textContent=String(error?.message||error);$('error').hidden=false;}
function clearError(){$('error').hidden=true;}
function pause(){playing=false;clearTimeout(timer);timer=null;cancelSpeech();updateTransport();}
function stopPrediction(){pending=null;$('question').hidden=true;$('answers').replaceChildren();$('feedback').textContent='';$('reveal').disabled=true;}
function compatible(key){return pairs.find(g=>g.includes(key))||null;}
function syncCompareOptions(){let g=compatible(concept)||pairs[0];let prev=$('compareConcept').value;$('compareConcept').replaceChildren(...g.filter(k=>k!==concept).map(k=>option(k,C[k].name)));if(g.includes(prev)&&prev!==concept)$('compareConcept').value=prev;}
function snapshot(){if(!validConfig||!traces.length)return null;return {...validConfig,indices:indices.slice(0,traces.length),lengths:traces.map(t=>t.frames.length),inspect,speed,predict,visited:visited.slice(0,traces.length).map(s=>[...s])};}
function persistPosition(){
 if(!learning||!sessionId||restoring)return;
 const snap=snapshot();if(!snap)return;
 const complete=allDone()&&traces.every((t,i)=>visited[i].size===t.frames.length);
 learning.store.recordSession(sessionId,snap,{completed:complete,seconds:clock?.()??0});
}
function current(){return traces[inspect]?.frames[indices[inspect]];}
function activeTrace(){return traces[inspect];}
function currentMax(){return Math.max(1,...traces.map(t=>t.frames.length))-1;}
function allDone(){return traces.length>0&&traces.every((t,i)=>indices[i]>=t.frames.length-1);}
function setConcept(k,force=false){
 if(!C[k])return; if(!force&&concept!==k)previousInput[concept]={raw:$('input').value,extra:$('extra').value};
 if(mode==='compare'&&!compatible(k)){k='sort';}
 concept=k;const d=C[k],saved=previousInput[k];$('concept').value=k;$('input').value=saved?.raw??d.input;$('extra').value=saved?.extra??d.extra;$('inputLabel').textContent=d.inputLabel||(d.category==='Graphs'?'Edges / graph':d.key==='recursion'||d.key==='dp'?'Input n':'Example input');$('input').setAttribute('aria-label',$('inputLabel').textContent);$('extraLabel').textContent=d.extraLabel;$('extraWrap').hidden=!d.extraLabel;syncCompareOptions();renderPresets();$('setupToggle').hidden=!editableNumbers();$('setupEditor').hidden=true;$('setupToggle').setAttribute('aria-expanded','false');if(rebuild(true))onConceptChange(concept,d.name);
}
function renderPresets(){let root=$('presets');root.replaceChildren();let d=C[concept],list=d.presets?.length?d.presets:[];if(!d.lessonTrace&&['Sorting','Searching','Core','Trees','Advanced'].includes(d.category)&&!['dp','hash','heap','dijkstra'].includes(concept)){if(d.category==='Sorting')list=[['Mixed','18, 7, 24, 12, 4',''],['Reversed','9, 7, 5, 3, 1',''],['Duplicates','6, 3, 6, 1, 3','']];else if(d.category==='Searching')list=[['Present','2, 5, 8, 12, 17, 23, 30','17'],['Absent','2, 5, 8, 12, 17, 23, 30','9']];}
 if(['stack','queue','linked'].includes(concept))list=[['Default',d.input,d.extra],['Underflow','A','-, -'],['Empty','','+X, +Y, -']];
 if(!d.lessonTrace&&d.category==='Graphs'&&concept!=='dijkstra')list=[['Network',d.input,d.extra],['Star','A-B, A-C, A-D, A-E','A'],['Directed','A>B, A>C, B>D, C>E','A']];
 if(concept==='memory')list=[['Default',d.input,d.extra],['Single','42','0']];
 for(let [label,raw,e] of list){let b=el('button','',label);b.type='button';b.addEventListener('click',()=>{$('input').value=raw;$('extra').value=e||'';rebuild(true);});root.append(b);}if(!d.lessonTrace&&(d.category==='Sorting'||d.category==='Searching'||concept==='array')){let b=el('button','','Randomize');b.type='button';b.addEventListener('click',()=>{let a=Array.from({length:6},()=>1+Math.floor(Math.random()*49));if(d.category==='Searching')a.sort((x,y)=>x-y);$('input').value=a.join(', ');if(d.category==='Searching')$('extra').value=String(a[2]);rebuild(true);});root.append(b);}
}
function intro(){if(reduce||mode==='compare')return;clearTimeout(introTimer);$('introTitle').textContent=activeTrace()?.meta.name||C[concept].name;$('intro').classList.add('on');introTimer=setTimeout(()=>$('intro').classList.remove('on'),850);}
function rebuild(withIntro=false){
 pause();stopPrediction();clearError();
 try{
  let raw=$('input').value,e=$('extra').value,next;
  if(mode==='code'){customDraft=$('customCode').value;next=[LogicInterpreter.execute(customDraft)];}
  else if(mode==='compare'){let second=$('compareConcept').value;if(!second)throw Error('Choose a compatible algorithm.');next=[build(concept,raw,e),build(second,raw,e)];}
  else next=[build(concept,raw,e)];
  traces=next;sessionId=learning?.store.newId()||'';visited=[new Set([0]),new Set([0])];clock=learning?.clock();
  validConfig={version:learning?.version??1,kind:'studio',concept,mode,second:mode==='compare' ? $('compareConcept').value:'',input:raw,extra:e,code:mode==='code'?customDraft:'',label:next[0].meta.name+(mode==='compare'?' vs '+next[1].meta.name:'')};
  indices=[0,0];from=[null,null];transition=[performance.now(),performance.now()];inspect=0;attempts=0;correct=0;currentSource=null;
  if(mode!=='code')previousInput[concept]={raw,extra:e};$('whyStep').hidden=true;$('setupEditor').hidden=true;$('setupToggle').setAttribute('aria-expanded','false');updateAll();if(withIntro)intro();return true;
 }catch(e){showError(e);if(traces.length&&((mode==='code'&&traces[0].meta.name==='Custom C++')||(mode!=='code'&&traces[0].meta.key===concept&&traces.length===(mode==='compare'?2:1)))){ $('error').textContent+=' Last valid trace is still shown.';updateAll();}else{traces=[];validConfig=null;currentSource=null;for(let id of ['source','pseudo','variables','history'])$(id).replaceChildren();$('message').textContent='Enter valid data to create an execution trace.';$('nextText').textContent='Fix the input, then run.';$('runtime').textContent='No current execution.';$('condition').hidden=true;$('stepCounter').textContent='No trace';$('operationCount').textContent='';$('seek').max=0;updateTransport();for(let id of ['scene','sceneA','sceneB']){let c=$(id);c.getContext('2d').clearRect(0,0,c.width,c.height);}}return false;}
}
// Keep the scene and its playback controls visible. Secondary tools open on demand.
const tools=el('div','study-tools');
const editor=$('exampleForm'), inspector=domRoot.querySelector('.right-area');
const tutor=domRoot.querySelector('.coach-panel');
const panes=[...inspector.querySelectorAll(':scope > .panel')];
const tabs=el('div','study-tabs');
let selected=0;
function choosePane(i){
 selected=i;
 panes.forEach((panel,j)=>{
   panel.hidden=i!==j;
   tabs.children[j].setAttribute('aria-pressed',String(i===j));
 });
 $('nextAction').hidden=i!==2;
}
['Code','Logic','Values','History'].forEach((label,i)=>{
 const btn=el('button','',label);
 btn.type='button';btn.onclick=()=>choosePane(i);tabs.append(btn);
});
inspector.prepend(tabs);
choosePane(0);
const fold=(node,label)=>{
 const box=el('details','study-fold');
 const title=el('summary','',label);
 node.before(box);box.append(title,node);
 box.addEventListener('toggle',()=>{if(box.open)pause()});
 return box;
};
const inputFold=fold(editor,'Edit example');
fold(tutor,'Ask the tutor');
const workspace=$('workspace');
const showCode=el('button','chip-button','Show code');
showCode.type='button';
function showInspector(on){
 workspace.classList.toggle('simple-view',!on);
 inspector.hidden=!on;
 showCode.textContent=on?'Hide code':'Show code';
 showCode.setAttribute('aria-expanded',String(on));
 redraw();
}
showCode.onclick=()=>{showInspector(inspector.hidden);if(!inspector.hidden&&matchMedia('(max-width:940px)').matches)inspector.scrollIntoView({block:'start'})};
tools.append(showCode);
inputFold.before(tools);
tools.prepend(inputFold);
showInspector(false);
function setMode(m){
 if(!['learn','compare','code'].includes(m))return;pause();stopPrediction();if(mode==='code')customDraft=$('customCode').value;mode=m;cinema(false);
 inputFold.hidden=m==='code';
 inputFold.open=m==='compare';
 showInspector(m!=='learn');
 if(m==='code')choosePane(0);
 surface.dataset.mode=m;for(let b of domRoot.querySelectorAll('.mode-switch button'))b.setAttribute('aria-pressed',String(b.dataset.mode===m));
 $('exampleForm').hidden=m==='code';$('codeForm').hidden=m!=='code';$('singleStage').hidden=m==='compare';$('compareStage').hidden=m!=='compare';$('comparisonOptions').hidden=m!=='compare';$('predict').hidden=m==='compare';$('concept').disabled=m==='code';$('intro').classList.remove('on');if(m==='code'){$('customCode').value=customDraft;rebuild(true);}
 else{if(m==='compare'&&!compatible(concept))concept='sort';setConcept(concept,true);}
}
function syntax(node,s){let re=/(\/\/.*$)|("(?:\\.|[^"\\])*")|\b(int|bool|void|vector|queue|stack|list|map|set|string|auto|if|else|for|while|return|break|continue|const|optional|true|false|nullptr|new|using|namespace)\b|\b\d+\b/g,last=0,m;while((m=re.exec(s))){if(m.index>last)node.append(document.createTextNode(s.slice(last,m.index)));let css=m[1]?'syntax-comment':m[2]?'syntax-str':m[3]?'syntax-key':'syntax-num';node.append(el('span',css,m[0]));last=re.lastIndex;}if(last<s.length)node.append(document.createTextNode(s.slice(last)));}
function buildCode(root,lines,hi,highlightSyntax){root.replaceChildren();lines.forEach((s,i)=>{let row=el('div','code-line'+(i===hi?' hot':'')),n=el('span','line-number',i+1),c=el('span','line-content');row.dataset.line=i;if(highlightSyntax)syntax(c,s);else c.textContent=s;row.append(n,c);root.append(row);});}
function highlightCode(root,line){for(let old of root.querySelectorAll('.hot')){old.classList.remove('hot');old.removeAttribute('aria-current');}const row=root.querySelector('[data-line="'+line+'"]');if(row){row.classList.add('hot');row.setAttribute('aria-current','step');let y=row.offsetTop;if(y<root.scrollTop||y+row.offsetHeight>root.scrollTop+root.clientHeight){root.scrollTop=Math.max(0,y-root.clientHeight*.36);}}}
function renderVariables(f){const root=$('variables');root.replaceChildren();let vars=f.vars||{},changed=new Set((f.changedVariables||[]).map(v=>v.key));for(let [k,v] of Object.entries(vars)){if(k==='Current array'||k==='Current structure'||k==='Table'||k==='Output')continue;let row=el('div','var-row'+(changed.has(k)?' changed':'')),dt=el('dt','',k),val=fmt(v),dd=el('dd',typeof v==='boolean'?String(v):val==='true'||val==='false'?val:'',val);row.append(dt,dd);root.append(row);}if(!root.children.length)root.append(el('div','var-row','No live variables at this step.'));let order=f.items?.map(x=>x.label?x.label+'='+x.v:x.v)||[];let runtime=$('runtime');runtime.replaceChildren(el('strong','',activeTrace()?.view==='graph'||activeTrace()?.view==='tree'?'Current nodes: ':'Current data: '),document.createTextNode(fmt(order)));
 $('condition').hidden=!f.condition;if(f.condition)$('condition').textContent=f.condition.expression+' → '+String(f.condition.result);
}
function renderInspector(){let t=activeTrace(),f=current();if(!t||!f)return;$('sourceTitle').textContent=mode==='compare'?'C++ Source · '+(inspect===0?'A':'B'):'C++ Source';$('language').textContent=mode==='code'?'C++ subset · executed':t.meta.lessonTrace?'C++ equivalent · lesson model':'C++ equivalent · mapped trace';if(currentSource!==t){buildCode($('source'),t.source,f.sourceLine,true);buildCode($('pseudo'),t.pseudo,f.pseudoLine,false);currentSource=t;}
 highlightCode($('source'),f.sourceLine);highlightCode($('pseudo'),f.pseudoLine);renderVariables(f);let n=t.frames[indices[inspect]+1];$('nextText').textContent=pending?'Choose an answer or reveal the next step.':predict&&mode!=='compare'&&n?.prediction?'A prediction is available. Step forward to answer.':n?n.message:'Execution ended.';$('traceCount').textContent=t.frames.length+' steps';
 let hist=$('history');hist.replaceChildren();let start=Math.max(0,indices[inspect]-3),end=Math.min(t.frames.length,indices[inspect]+5);for(let i=start;i<end;i++){let b=el('button',i===indices[inspect]?'current':'');b.append(el('span','',String(i+1).padStart(2,'0')),el('span','',t.frames[i].phase));b.addEventListener('click',()=>{pause();stopPrediction();setIndex(inspect,i);});hist.append(b);}
 $('timeComplexity').textContent=t.meta.time;$('spaceComplexity').textContent=t.meta.space;$('lessonDesc').textContent=t.meta.description;
}
function updateTransport(){for(let id of ['play','next','prev','restart','seek'])$(id).disabled=!traces.length;if(!traces.length)return;let last=currentMax(),i=mode==='compare'?Math.max(...indices.slice(0,2)):indices[0];$('seek').max=last;$('seek').value=i;$('stepCounter').textContent='Step '+(i+1)+' / '+(last+1);$('prev').disabled=indices.every(x=>x===0);$('next').disabled=allDone();$('play').textContent=playing?'❚❚':allDone()?'↻':'▶';$('play').setAttribute('aria-label',playing?'Pause':allDone()?'Replay':'Play');let f=current();$('operationCount').textContent=f?'Operations '+f.metrics.operations+' · Comparisons '+f.metrics.comparisons+(f.metrics.swaps?' · Swaps '+f.metrics.swaps:''):'';$('timeInfo').textContent=allDone()?'Execution ended':playing?'Playing trace':'Step through execution';$('chapters').replaceChildren();for(let [label,j] of [['Opening',0],['First operation',Math.min(1,last)],['Explore',Math.floor(last/2)],['Result',last]].filter((x,i,a)=>a.findIndex(b=>b[1]===x[1])===i)){let b=el('button',j<=i?'current':'',label);b.title='Step '+(j+1);b.addEventListener('click',()=>seek(j));$('chapters').append(b);}
}
function renderMetrics(root,t,f){root.replaceChildren();let metrics=[['Comparisons',f.metrics.comparisons],['Swaps',f.metrics.swaps],['Writes',f.metrics.writes],['Visits',f.metrics.visits]];for(let [k,v] of metrics){let col=el('div','metric');col.append(el('span','',k),el('strong','',v));root.append(col);}let out=el('div','metric out');out.append(el('span','',f.stepId===t.frames.length-1?'Output':'Current data'),el('strong','',f.stepId===t.frames.length-1?JSON.stringify(t.output):fmt(f.items.map(x=>x.v))));root.append(out);let cx=el('div','metric out');cx.append(el('span','','Time / space complexity'),el('strong','',t.meta.time+' · '+t.meta.space));root.append(cx);}
// Read-only projection of the current trace. Never infer a physical address.
const inspection=document.createElement('details');
inspection.className='trace-inspect';
const heading=document.createElement('summary'), listing=document.createElement('div');
heading.textContent='Inspect data';
inspection.append(heading,listing);
$('caption').append(inspection);
inspection.addEventListener('toggle',()=>{if(inspection.open){pause();inspectData()}});
function inspectData(){
 if(!inspection.open||!traces.length)return;
 const frame=traces[0].frames[indices[0]], items=frame.items||[];
 const previous=frame.beforeState?.items||[];
 const rows=items.map((item,i)=>{
   const row=document.createElement('div'), active=frame.active?.includes(item.id);
   const position=frame.cols?'['+Math.floor(i/frame.cols)+', '+i%frame.cols+']':'['+i+']';
   const value=String(item.v), old=previous[i];
   row.textContent=position+' '+(old&&old.v!==item.v?String(old.v)+' → ':'')+value+(active?' • active':'');
   if(active)row.className='selected-data';
   return row;
 });
 listing.replaceChildren(...rows);
 if(!rows.length)listing.textContent='No stored values at this step.';
}
function updateAll(){
 if(!traces.length)return;let f=traces[0].frames[indices[0]];$('sceneLabel').textContent=traces[0].meta.name;$('phase').textContent=f.phase;const key=traces[0].meta.key;
 let cue=f.condition?f.condition.expression+' → '+f.condition.result:f.phase;
 if(traces[0].view==='search'){
   const interval=f.lo>f.hi?'No candidates':'['+f.lo+' … '+f.hi+']';
   cue='Target '+f.target+' · '+interval;
 }else if(key==='graph'||key==='dfs'){
   cue=(key==='dfs'?'Call stack':'Queue')+' · '+(f.frontier?.join(' → ')||'empty');
 }else if(key==='merge'&&f.op==='append')cue='Temporary buffer · '+f.vars.buffer;
 inspectData();
 $('eventText').textContent=cue;
 $('scene').setAttribute('aria-label',traces[0].meta.name+'. '+cue+'. '+f.message);$('message').textContent=f.message;
 if(mode==='compare'&&traces.length===2){for(let i=0;i<2;i++){let A=i===0?'A':'B',t=traces[i],frame=t.frames[indices[i]];$('name'+A).textContent=t.meta.name;$('msg'+A).textContent=frame.message;renderMetrics($('metrics'+A),t,frame);$('step'+A).textContent=(indices[i]+1)+' / '+t.frames.length;$('card'+A).classList.toggle('active',inspect===i);}}
 renderInspector();updateTransport();renderCoach();redraw();
}
function cancelSpeech(){speechToken++;clearTimeout(speechTimer);speaking=false;domRoot.querySelector('.coach-panel')?.classList.remove('speaking');if($('coachStatus'))$('coachStatus').textContent='Ready for a question.';if('speechSynthesis'in window)try{speechSynthesis.cancel()}catch{}}
function speak(text,done=()=>{}){cancelSpeech();if(!('speechSynthesis'in window)||typeof SpeechSynthesisUtterance==='undefined'){done();return;}const token=speechToken;try{let u=new SpeechSynthesisUtterance(text),v=speechSynthesis.getVoices().find(x=>x.voiceURI===voiceChoice);if(v)u.voice=v;u.lang=v?.lang||'en-IN';u.rate=Math.min(1.6,Math.max(.8,speed));let finish=()=>{if(token!==speechToken)return;clearTimeout(speechTimer);speechToken++;speaking=false;domRoot.querySelector('.coach-panel').classList.remove('speaking');$('coachStatus').textContent='Ready for a question.';done();};u.onend=finish;u.onerror=finish;speaking=true;domRoot.querySelector('.coach-panel').classList.add('speaking');$('coachStatus').textContent='Explaining the trace…';speechTimer=setTimeout(()=>{if(token===speechToken){speechSynthesis.cancel();finish();}},Math.max(4500,Math.min(55000,text.length*90)));speechSynthesis.speak(u);}catch{speaking=false;done();}}
function announce(done=()=>{}){if(!voice||!current()){done();return;}speak(LogicCoach.explain(activeTrace(),current()).spoken,done);}
function renderCoach(){let t=activeTrace(),f=current();if(!t||!f)return;const g=LogicCoach.guide(t),x=LogicCoach.explain(t,f);$('mentalTitle').textContent=g[0];$('mentalModel').textContent=g[1];$('pitfall').textContent='Watch out: '+g[2];let saved=mastery[t.meta.key];$('mastery').textContent=saved?'Best quick check: '+saved.correct+' / '+saved.total+' · saved on this device':'Practice with a quick check after exploring the trace.';if(!$('whyStep').hidden)$('whyStep').textContent=x.why+(x.change?' Changes: '+x.change:'');}
function coachReply(msg,forceVoice=false){$('coachReply').textContent=msg;$('coachStatus').textContent='Ready for a question.';if(voice||forceVoice)speak(msg);}
function handleCoach(query,fromMic=false){const cmd=LogicCoach.intent(query),t=activeTrace(),f=current();if(!t||!f){coachReply('Run an example first.',fromMic);return;}if(/what changed|which variable|show changes/i.test(query)){
 pause();
 const changes=(f.changedVariables||[]).map(v=>v.key+' moved from '+JSON.stringify(v.before??'unset')+' to '+JSON.stringify(v.after??'unset'));
 coachReply(changes.length?changes.join('. '):'No tracked variable changed. '+f.message,fromMic);return;
}
if(/what happens next|next step hint|give me a hint/i.test(query)){
 pause();const next=t.frames[f.stepId+1];
 coachReply(next?.prediction?.question|| (next?'Consider the next operation: '+next.op+'. '+LogicCoach.guide(t)[1]:'This example has finished.'),fromMic);return;
}
if(cmd==='play'){if(!playing)play();return;}if(cmd==='pause'){pause();coachReply('Playback paused at step '+(f.stepId+1)+'.',fromMic);return;}if(cmd==='next'){pause();advance(false);if(fromMic&&!voice&&!pending)speak(LogicCoach.explain(activeTrace(),current()).spoken);return;}if(cmd==='back'){pause();stopPrediction();traces.forEach((tr,i)=>setIndex(i,indices[i]-1,false));if(fromMic&&!voice)speak(LogicCoach.explain(activeTrace(),current()).spoken);else announce();return;}if(cmd==='restart'){seek(0);intro();coachReply('Starting from the original input.',fromMic);return;}if(cmd==='quiz'){openQuiz();return;}pause();let msg='';if(cmd==='explain'){let x=LogicCoach.explain(t,f);msg=x.spoken;$('whyStep').hidden=false;renderCoach();}else if(cmd==='complexity')msg='Time complexity: '+t.meta.time+'. Space complexity: '+t.meta.space+'. These are algorithm estimates, not a timed benchmark.';else if(cmd==='concept')msg=LogicCoach.guide(t).join('. ');else if(cmd==='result')msg='The result for this exact example is '+JSON.stringify(t.output)+'. Select Result on the timeline to inspect it.';else msg='Try: explain this step, concept, complexity, result, next, back, play, pause, restart, or test me. This tutor answers supported trace commands, not arbitrary AI questions.';coachReply(msg,fromMic);}
function voiceList(){if(!('speechSynthesis'in window))return;let old=$('voiceSelect').value,voices=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));$('voiceSelect').replaceChildren(option('','System default'),...voices.map(v=>option(v.voiceURI,v.name+' · '+v.lang)));if(voices.some(v=>v.voiceURI===old))$('voiceSelect').value=old;}
function startMic(){let SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){coachReply('Speech recognition is not supported here. Type a question or use the quick commands.');return;}if(recognition){try{recognition.stop()}catch{}return;}pause();try{const r=new SR();recognition=r;r.lang='en-IN';r.interimResults=false;r.maxAlternatives=1;$('mic').textContent='Listening…';$('coachStatus').textContent='Speak a supported command.';r.onresult=e=>{let phrase=e.results[0][0].transcript;$('coachInput').value=phrase;handleCoach(phrase,true);};r.onerror=e=>{coachReply('Microphone unavailable ('+e.error+'). Type your command instead.');};r.onend=()=>{recognition=null;$('mic').textContent='Speak';if(!speaking)$('coachStatus').textContent='Ready for a question.';};r.start();}catch{recognition=null;$('mic').textContent='Speak';coachReply('Microphone access is unavailable. Type your command.');}}
function editableNumbers(){return ['array','sort','selection','insertion','merge','quick','linear','search','tree','preorder','postorder','heap','memory','hash'].includes(concept)&&mode!=='code';}
function setupEditor(){let root=$('setupEditor');root.replaceChildren();if(!editableNumbers())return;let values=$('input').value.trim()===''?[]:$('input').value.split(',').map(x=>x.trim());if(values.length>10||values.some(x=>!/^[-+]?\d{1,4}$/.test(x))){root.append(el('p','','Enter comma-separated integers first.'));return;}let cells=el('div','setup-cells');function layout(){cells.replaceChildren();values.forEach((value,i)=>{let l=el('label','',String(i)),n=el('input');n.type='number';n.min=-9999;n.max=9999;n.value=value;n.setAttribute('aria-label','Value at index '+i);n.addEventListener('input',()=>values[i]=n.value);l.append(n);cells.append(l);});}root.append(cells);layout();let actions=el('div','setup-buttons');for(let [name,fn] of [['Add value',()=>{if(values.length<10){values.push('0');layout()}}],['Remove last',()=>{values.pop();layout()}],['Reverse order',()=>{values.reverse();layout()}],['Use example',()=>{$('input').value=values.join(', ');rebuild(true)}]]){let b=el('button','',name);b.type='button';b.addEventListener('click',fn);actions.append(b);}root.append(actions);}
function openQuiz(){let t=activeTrace();if(!t)return;pause();quizSession={t,qs:LogicCoach.makeQuiz(t),i:0,right:0,answered:false};$('quizDialog').showModal();quizPage();}
function quizPage(){let q=quizSession,qst=q.qs[q.i];$('quizAnswers').replaceChildren();$('quizFeedback').textContent='';$('quizNext').disabled=true;if(!qst){$('quizProgress').textContent='Quick check complete';$('quizQuestion').textContent='Your score: '+q.right+' / '+q.qs.length;$('quizFeedback').textContent=q.right===q.qs.length?'Great work. You understood the traced decisions.':'Review the trace and try again.';if(q.t.meta.key){learning?.store.check(q.t.meta.key,q.right,q.qs.length);let old=mastery[q.t.meta.key];if(!old||q.right/q.qs.length>=old.correct/old.total){mastery[q.t.meta.key]={correct:q.right,total:q.qs.length};try{localStorage.setItem('place-logic-coach-mastery-v1',JSON.stringify(mastery));}catch{}}}renderCoach();$('quizNext').textContent='Done';$('quizNext').disabled=false;return;}q.answered=false;$('quizProgress').textContent='Question '+(q.i+1)+' of '+q.qs.length;$('quizQuestion').textContent=qst.question;$('quizNext').textContent='Next question';for(let v of qst.options.slice(q.i%qst.options.length).concat(qst.options.slice(0,q.i%qst.options.length))){let b=el('button','',v);b.type='button';b.addEventListener('click',()=>{if(q.answered)return;q.answered=true;let right=v===qst.answer;if(right)q.right++;for(let b2 of $('quizAnswers').children){b2.disabled=true;if(b2.textContent===qst.answer)b2.classList.add('correct');}if(!right)b.classList.add('wrong');$('quizFeedback').textContent=(right?'Correct. ':'Not quite. ')+qst.explanation;$('quizNext').disabled=false;});$('quizAnswers').append(b);}}

function setIndex(i,j,announceStep=true){if(!traces[i])return;let k=Math.max(0,Math.min(traces[i].frames.length-1,j));if(k===indices[i])return;from[i]=traces[i].frames[indices[i]];indices[i]=k;visited[i]?.add(k);transition[i]=performance.now();$('intro').classList.remove('on');updateAll();persistPosition();if(announceStep)announce();}
function seek(j){pause();stopPrediction();traces.forEach((t,i)=>setIndex(i,j,false));updateAll();}
function redraw(){if(raf===null)raf=requestAnimationFrame(draw);}
function draw(now){raf=null;let again=false;traces.forEach((t,i)=>{let canvas=mode==='compare'?$(i===0?'sceneA':'sceneB'):$('scene');if(mode!=='compare'&&i>0)return;let p=reduce||!from[i]?1:Math.max(0,Math.min(1,(now-transition[i])/(680/Math.min(2,speed))));const frame=t.frames[indices[i]];
if(mode==='compare')canvas.setAttribute('aria-label',t.meta.name+'. '+frame.message);
render(canvas,t.view,frame,from[i],p);if(p<1)again=true;});if(again)redraw();}
function ask(n,resume){pause();pending={target:indices[0]+1,question:n.prediction,resume,answered:false};$('question').hidden=false;$('questionText').textContent=n.prediction.question;$('score').textContent=correct+' / '+attempts+' correct';$('feedback').textContent='';$('reveal').disabled=false;$('answers').replaceChildren();let options=n.prediction.options.slice();if(options.length>1){let offset=(pending.target*7)%options.length;options=options.slice(offset).concat(options.slice(0,offset));}for(let val of options){let b=el('button','',val);b.addEventListener('click',()=>{if(!pending||pending.answered)return;let right=String(val)===String(pending.question.answer);
if(!pending.attempted){attempts++;if(right)correct++;pending.attempted=true;}
$('score').textContent=correct+' / '+attempts+' correct on first try';
if(!right){
  b.classList.add('wrong');b.disabled=true;
  $('feedback').textContent='Try another answer or reveal the step.';
  return;
}
pending.answered=true;for(let x of $('answers').children){x.disabled=true;if(x.textContent===String(pending.question.answer))x.classList.add('correct');}$('feedback').textContent='Correct. '+pending.question.explanation;$('reveal').disabled=false;});$('answers').append(b);}$('nextText').textContent='Choose an answer or reveal the next step.';$('question').scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'});}
function advance(auto=false){
 if(!traces.length||pending)return false;
 if(allDone()){pause();return false;}
 if(mode!=='compare'&&predict){let n=traces[0].frames[indices[0]+1];if(n?.prediction){ask(n,auto);return false;}}
 traces.forEach((t,i)=>setIndex(i,indices[i]+1,false));if(allDone()){playing=false;updateTransport();}announce(()=>{if(auto&&playing)schedule()});return true;
}
function schedule(){clearTimeout(timer);if(!playing)return;timer=setTimeout(()=>{advance(true);},Math.max(420,1600/speed));}
function play(){if(pending||!traces.length)return;if(playing){pause();return;}if(allDone())seek(0);playing=true;updateTransport();if(voice)announce(()=>{if(playing)schedule()});else schedule();}
$('concept').addEventListener('change',e=>setConcept(e.target.value));$('compareConcept').addEventListener('change',()=>rebuild(false));$('exampleForm').addEventListener('submit',e=>{e.preventDefault();rebuild(true);});$('codeForm').addEventListener('submit',e=>{e.preventDefault();rebuild(true);});
for(let b of domRoot.querySelectorAll('.mode-switch button'))b.addEventListener('click',()=>setMode(b.dataset.mode));$('resetCode').addEventListener('click',()=>{$('customCode').value=LogicInterpreter.DEFAULT;});$('supportToggle').addEventListener('click',()=>{$('support').hidden=!$('support').hidden;});
$('restart').addEventListener('click',()=>{seek(0);intro();});$('prev').addEventListener('click',()=>{pause();stopPrediction();traces.forEach((t,i)=>setIndex(i,indices[i]-1,false));announce();});$('next').addEventListener('click',()=>{pause();advance(false);});$('play').addEventListener('click',play);$('seek').addEventListener('input',e=>seek(Number(e.target.value)));$('speed').addEventListener('change',e=>{speed=Number(e.target.value);if(playing&&!speaking)schedule();});
$('predict').addEventListener('click',()=>{predict=!predict;$('predict').setAttribute('aria-pressed',String(predict));if(!predict)stopPrediction();renderInspector();});
$('reveal').addEventListener('click',()=>{if(!pending)return;let {target,resume}=pending;stopPrediction();setIndex(0,target);if(resume&&!allDone()){playing=true;updateTransport();if(voice)announce(()=>{if(playing)schedule()});else schedule();}else announce();});
$('voice').addEventListener('click',()=>{if(!('speechSynthesis'in window)){$('voice').textContent='Voice unavailable';$('voice').disabled=true;return;}voice=!voice;$('voice').setAttribute('aria-pressed',String(voice));$('voice').textContent=voice?'▂▅▃ Tutor on':'▂▅▃ Tutor off';if(voice){clearTimeout(timer);announce(()=>{if(playing)schedule()});}else{cancelSpeech();if(playing)schedule();}});
$('explainStep').addEventListener('click',()=>{pause();$('whyStep').hidden=!$('whyStep').hidden;renderCoach();if(!$('whyStep').hidden&&voice)announce();});
$('setupToggle').addEventListener('click',()=>{let open=$('setupEditor').hidden;$('setupEditor').hidden=!open;$('setupToggle').setAttribute('aria-expanded',String(open));if(open)setupEditor();});
$('voiceSelect').addEventListener('change',()=>{voiceChoice=$('voiceSelect').value;});
if('speechSynthesis'in window){voiceList();speechSynthesis.addEventListener('voiceschanged',voiceList);}
$('mic').addEventListener('click',startMic);if(!('SpeechRecognition'in window)&&!('webkitSpeechRecognition'in window)){$('mic').disabled=true;$('mic').title='Speech recognition not available; type a question';}
$('coachForm').addEventListener('submit',e=>{e.preventDefault();handleCoach($('coachInput').value);});
for(let b of domRoot.querySelectorAll('[data-command]'))b.addEventListener('click',()=>handleCoach(b.dataset.command));
$('practiceOpen').addEventListener('click',openQuiz);$('quizClose').addEventListener('click',()=>$('quizDialog').close());$('quizNext').addEventListener('click',()=>{if(!quizSession)return;if(quizSession.i>=quizSession.qs.length){$('quizDialog').close();return;}if(quizSession.answered){quizSession.i++;quizPage();}});
function cinema(on){surface.classList.toggle('cinema-mode',on);$('cinema').setAttribute('aria-pressed',String(on));$('cinema').textContent=on?'Exit cinema':'Cinema';redraw();if(on)$('singleStage').scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});}
$('cinema').addEventListener('click',()=>cinema(!surface.classList.contains('cinema-mode')));domRoot.addEventListener('keydown',e=>{if(e.key==='Escape'&&surface.classList.contains('cinema-mode'))cinema(false);});
$('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if($('singleStage').requestFullscreen)await $('singleStage').requestFullscreen();}catch(e){showError(e);}});document.addEventListener('fullscreenchange',()=>{redraw();$('fullscreen').setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Fullscreen simulation');});
for(let b of domRoot.querySelectorAll('[data-side]'))b.addEventListener('click',()=>{pause();let i=+b.dataset.side;inspect=i;setIndex(i,indices[i]+Number(b.dataset.delta));updateAll();});for(let b of domRoot.querySelectorAll('[data-inspect]'))b.addEventListener('click',()=>{inspect=+b.dataset.inspect;updateAll();});
domRoot.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target.tagName)||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key===' '){e.preventDefault();play();}else if(e.key==='ArrowRight'){e.preventDefault();pause();advance(false);}else if(e.key==='ArrowLeft'){e.preventDefault();pause();stopPrediction();traces.forEach((t,i)=>setIndex(i,indices[i]-1,false));}});
const ro=new ResizeObserver(redraw);['scene','sceneA','sceneB'].forEach(id=>ro.observe($(id)));
$('saveExample')?.addEventListener('click',()=>{
 pause();const snap=snapshot();if(!snap){showError('Run a valid example before saving.');return;}
 learning?.saveDialog(domRoot,snap,{entry:openedExample,onSaved:e=>{openedExample=e;$('saveExample').textContent='Saved ✓';setTimeout(()=>{$('saveExample').textContent='Save example'},1800);}});
});
groups();$('customCode').value=customDraft;const initial=initialConcept??new URLSearchParams(location.search).get('concept');setConcept(Object.hasOwn(C,initial)?initial:'sort',true);
if(learning?.entry){
 const saved=learning.entry.snapshot;restoring=true;
 try{
  if(saved.mode==='code'){customDraft=saved.code;setMode('code');$('customCode').value=saved.code;}
  else {
   if(saved.mode==='compare')setMode('compare');
   setConcept(saved.concept,true);
   $('input').value=saved.input;$('extra').value=saved.extra;
   if(saved.mode==='compare')$('compareConcept').value=saved.second;
  }
  if(!rebuild(false))throw Error('The saved example no longer matches the supported engine.');
  speed=saved.speed;$('speed').value=[...$('speed').options].find(o=>Number(o.value)===speed)?.value||'1';
  predict=saved.predict&&mode!=='compare';$('predict').setAttribute('aria-pressed',String(predict));
  const compatibleVersion=saved.version===learning.version&&saved.lengths.length===traces.length&&traces.every((t,i)=>saved.lengths[i]===t.frames.length);
  if(!learning.entry.replay&&compatibleVersion){if(Array.isArray(saved.visited))visited=traces.map((t,i)=>new Set([0,...(saved.visited[i]||[]).filter(x=>x<t.frames.length)]));
  if(!learning.wasSaved)sessionId=learning.entry.id;traces.forEach((t,i)=>setIndex(i,saved.indices[i]||0,false));inspect=Math.min(saved.inspect,traces.length-1);updateAll();}
  else if(!compatibleVersion)showError('Saved input restored. Execution starts from step 1 because the trace version changed.');
 }catch(error){showError(error);openedExample=null;}
 finally{restoring=false;clock=learning.clock();}
}else if(learning?.missingEntry)showError('This saved example is not available in this browser.');
if(prefs?.narration&&'speechSynthesis'in window){voice=true;$('voice').setAttribute('aria-pressed','true');$('voice').textContent='▂▅▃ Tutor on';}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){pause();if(pending)pending.resume=false;}
});
window.addEventListener('pagehide',()=>{pause();clearTimeout(introTimer);if(recognition)try{recognition.abort()}catch{}});
}
window.mountLogicStudio=mountLogicStudio;
// Old bookmarks remain usable, but the experience now lives under Visualize.
if(document.getElementById('workspace')){
  const requested=new URLSearchParams(location.search).get('concept');
  const key=Object.hasOwn(window.LogicEngine.C,requested)?requested:'sort';
  location.replace('/visualize?concept='+encodeURIComponent(key));
}
})();
