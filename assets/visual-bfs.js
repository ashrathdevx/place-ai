import {graph, graphInput, trace} from './visual-engine.js';
import {lessonLanguages} from './visual-language.js';

const programs = {
  python: {
    lines: {Ready:4, Visit:8, Add:13, Done:14},
    code: `from collections import deque

def bfs(graph, start):
    queue = deque([start])
    seen = {start}
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for neighbor in graph[node]:
            if neighbor not in seen:
                seen.add(neighbor)
                queue.append(neighbor)
    return order`,
  },
  cpp: {
    lines: {Ready:12, Visit:16, Add:21, Done:24},
    code: `#include <queue>
#include <vector>
using namespace std;

vector<int> bfs(
    const vector<vector<int>>& graph,
    int start
) {
    queue<int> queue;
    vector<bool> seen(graph.size());
    vector<int> order;
    queue.push(start);
    seen[start] = true;
    while (!queue.empty()) {
        int node = queue.front();
        queue.pop();
        order.push_back(node);
        for (int next : graph[node]) {
            if (seen[next]) continue;
            seen[next] = true;
            queue.push(next);
        }
    }
    return order;
}`,
  },
  c: {
    lines: {Ready:6, Visit:9, Add:14, Done:17},
    code: `// n <= 8; order has room for n vertices.
int bfs(const int graph[8][8], int n,
        int start, int order[8]) {
    int queue[8], seen[8] = {0};
    int front = 0, back = 0, count = 0;
    queue[back++] = start;
    seen[start] = 1;
    while (front < back) {
        int node = queue[front++];
        order[count++] = node;
        for (int next = 0; next < n; ++next) {
            if (!graph[node][next] || seen[next]) continue;
            seen[next] = 1;
            queue[back++] = next;
        }
    }
    return count;
}`,
  },
};
const samples = {
  intro: {
    edges:'A-B A-C B-D C-E',
    positions:{A:[180,64],B:[320,146],C:[95,160],D:[369,242],E:[52,251]},
    label:'Simple example',
  },
  tree: {
    edges:'A-B A-C B-D B-E C-F',
    positions:{A:[210,58],B:[115,144],C:[310,144],D:[53,234],E:[168,234],F:[310,234]},
    label:'Binary Tree Level Order Traversal',
  },
  shortest: {
    edges:'A-B A-C B-D C-D D-E',
    positions:{A:[60,145],B:[170,66],C:[170,228],D:[286,145],E:[385,145]},
    label:'Shortest Path in an Unweighted Graph',target:'E',
  },
};
const presets={
  cycle:{label:'Cycle',vertices:'A B C D',edges:'A-B B-C C-A C-D',start:'A'},
  disconnected:{label:'Disconnected graph',vertices:'A B C D E',edges:'A-B B-C D-E',start:'A'},
  single:{label:'Single node',vertices:'A',edges:'',start:'A'},
};
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const keywords = new Set('from import def while for in if not return int bool const continue true false using namespace'.split(' '));
function colorize(line) {
  return (line.match(/\/\/.*|"(?:\\.|[^"\\])*"|[A-Za-z_][\w]*|\d+|[^\w"]/g) ?? []).map((token,index,all)=>{
    const kind=token.startsWith('//')?'comment':token.startsWith('"')?'string':keywords.has(token)?'keyword':
      /^[A-Za-z_]/.test(token)&&all.slice(index+1).find(part=>part.trim())==='('?'function':'';
    return kind?'<span data-token="'+kind+'">'+escape(token)+'</span>':escape(token);
  }).join('');
}
function initialLanguage() {
  try {
    const saved=JSON.parse(localStorage.getItem('place-visual-lesson-language'));
    if(Object.hasOwn(programs,saved))return saved;
  } catch {}
  return 'python';
}

export function mountBfs(main) {
  document.body.classList.add('bfs-route');
  let language=initialLanguage(), sample=samples.intro, frames=[], step=0, timer=null, playing=false, pace=1, zoom=1, prediction=null;
  main.innerHTML=`<div class="bfs-workspace">
    <aside class="bfs-lesson" id="bfs-lesson" aria-label="Lesson">
      <nav class="bfs-jump" aria-label="Lesson sections"><a href="#bfs-learn" aria-current="location">Learn</a><a href="#bfs-techniques">Techniques</a><a href="#bfs-practice">Practice</a></nav>
      <section id="bfs-learn" tabindex="-1"><h1>Breadth-First Search</h1><h2>Definition</h2><p>Breadth-first search visits reachable nodes one layer at a time, starting from a chosen node.</p>
      <h2>Simple example</h2><p>Start at A. Visit its neighbors B and C first, then visit D and E.</p><p class="bfs-order">A → B → C → D → E</p><button data-sample="intro">Load simple example</button></section>
      <section id="bfs-techniques" tabindex="-1"><h2>Techniques</h2><p><strong>Why it works:</strong> The queue finishes earlier distance layers first. First discovery gives the fewest edges from the source.</p><p><strong>Use it when:</strong> Find fewest-edge routes in an unweighted graph. For unequal nonnegative weights, use Dijkstra.</p><p data-complexity></p><dl><dt>FIFO Queue</dt><dd>Process the earliest discovered node first.</dd><dt>Visited Set</dt><dd>Mark a node when it enters the queue so it is added only once.</dd><dt>Level-by-Level Traversal</dt><dd>Finish the current distance layer before moving to the next.</dd></dl></section>
      <section id="bfs-practice" tabindex="-1"><h2>Practice problems</h2>
        <article><h3>Binary Tree Level Order Traversal</h3><p>Group tree nodes by depth.</p><details><summary>Hint</summary>Count the current queue entries before processing a level.</details><button data-sample="tree" aria-label="Visualize sample for Binary Tree Level Order Traversal">Visualize sample</button></article>
        <article><h3>Shortest Path in an Unweighted Graph</h3><p>Find the fewest edges from a source to a target.</p><details><summary>Hint</summary>Remember which node first discovered each neighbor.</details><a href="/arena/problems/shortest-path">Open practice problem</a><button data-sample="shortest" aria-label="Visualize sample for Shortest Path in an Unweighted Graph">Visualize sample</button></article>
      </section>
      <div class="bfs-links"><a href="/visualize">All topics</a><a href="/visualize?topic=bfs&amp;lab=classic">Custom inputs and code practice</a></div>
    </aside>
    <div class="bfs-divider" data-divider="lesson" role="separator" aria-label="Resize lesson panel" aria-controls="bfs-lesson" aria-orientation="vertical" tabindex="0"></div>
    <section class="bfs-work" aria-label="Interactive trace">
      <header class="bfs-bar"><strong>Interactive trace</strong>
        <button data-action="lesson" aria-controls="bfs-lesson" aria-expanded="false">Lesson</button>
        <div class="bfs-languages" aria-label="Code language" role="group">${Object.entries(lessonLanguages).map(([id,label])=>`<button data-language="${id}">${label}</button>`).join('')}</div>
        <button data-action="code" aria-controls="bfs-code" aria-expanded="false">Code</button>
      </header>
      <div class="bfs-content"><section id="bfs-code" aria-label="Algorithm code"><pre><code></code></pre></section><div class="bfs-divider" data-divider="code" role="separator" aria-label="Resize code panel" aria-controls="bfs-code" aria-orientation="vertical" tabindex="0"></div>
        <div class="bfs-canvas"><div class="bfs-canvas-bar"><h2 data-caption-title></h2><div role="group" aria-label="Graph zoom"><button data-action="zoom-out" aria-label="Zoom out">−</button><button data-action="zoom-fit" aria-label="Fit graph">Fit</button><button data-action="zoom-in" aria-label="Zoom in">+</button></div></div><div class="bfs-graph-scroll" tabindex="0" aria-label="Graph canvas"><div data-graph></div></div><div class="bfs-queue"><strong>Queue · Front → Back</strong><div data-queue></div></div><p class="bfs-caption" data-caption aria-live="polite"></p><div class="bfs-readouts"><p data-order></p><p data-distances></p><p data-output></p></div><div class="bfs-prediction" hidden></div></div>
      </div>
      <div class="bfs-controls"><button data-action="edit">Edit example</button><label><input type="checkbox" data-predict> Predict next step</label><button data-action="previous">Previous</button><button data-action="play">Play</button><button data-action="next">Next</button><output data-count></output><input type="range" min="0" value="0" aria-label="Execution timeline"><label>Speed <select aria-label="Playback speed"><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select></label></div>
    </section>
    <dialog class="bfs-edit" aria-labelledby="bfs-edit-title"><form>
      <h2 id="bfs-edit-title">Edit example</h2><div class="bfs-presets">${Object.entries(presets).map(([id,item])=>`<button type="button" data-preset="${id}">${item.label}</button>`).join('')}</div>
      <label>Vertices <input name="vertices" required maxlength="24"></label>
      <label>Edges <input name="edges" maxlength="100" placeholder="A-B B-C"></label>
      <label>Start node <input name="start" required maxlength="1"></label>
      <p role="alert" data-edit-error></p><button type="submit">Load example</button><button type="button" data-action="cancel-edit">Cancel</button>
    </form></dialog></div>`;
  const $ = selector => main.querySelector(selector);
  const shell=$('.bfs-workspace'), slider=$('input[type="range"]'), code=$('#bfs-code code');
  // Size changes affect only layout, so playback and focus stay intact.
  function bindDivider(name, container, initial, min, max) {
    const divider=$('[data-divider="'+name+'"]');
    let width=initial;
    const key='place-bfs-'+name+'-width';
    try{const value=localStorage.getItem(key);if(value!==null&&Number.isFinite(Number(value)))width=Number(value);}catch{}
    function resize(value){
      width=Math.max(min,Math.min(max,Math.round(value)));
      container.style.setProperty('--bfs-'+name+'-width',width+'%');
      divider.setAttribute('aria-valuenow',width);
      divider.setAttribute('aria-valuetext',width+' percent');
    }
    function save(){try{localStorage.setItem(key,String(width));}catch{}}
    divider.setAttribute('aria-valuemin',min);
    divider.setAttribute('aria-valuemax',max);
    resize(width);
    divider.addEventListener('pointerdown',event=>{
      if(event.button!==0||!event.isPrimary)return;
      divider.focus({preventScroll:true});
      divider.setPointerCapture(event.pointerId);
      divider.dataset.dragging='true';
    });
    divider.addEventListener('pointermove',event=>{
      if(!divider.hasPointerCapture(event.pointerId))return;
      const bounds=container.getBoundingClientRect();
      if(bounds.width>0)resize((event.clientX-bounds.left)/bounds.width*100);
    });
    divider.addEventListener('lostpointercapture',()=>{delete divider.dataset.dragging;save();});
    divider.addEventListener('dblclick',()=>{resize(initial);save();});
    divider.addEventListener('keydown',event=>{
      const next={ArrowLeft:width-2,ArrowRight:width+2,Home:min,End:max}[event.key];
      if(next===undefined)return;
      event.preventDefault();resize(next);save();
    });
  }
  bindDivider('lesson',shell,35,15,48);
  bindDivider('code',$('.bfs-content'),29,15,50);
  const desktopCode=matchMedia('(min-width:1061px)');
  const codeToggle=$('[data-action="code"]');
  function updateCodeToggle(){
    const visible=desktopCode.matches!==shell.classList.contains('bfs-code-open');
    codeToggle.setAttribute('aria-expanded',String(visible));
  }
  desktopCode.addEventListener('change',updateCodeToggle);
  updateCodeToggle();
  const stop=()=>{clearTimeout(timer);timer=null;playing=false;};
  function drawGraph(frame) {
    const active=frame.label==='Visit'?frame.values[frame.active[0]]:null;
    const state=node=>node===active?'Current':frame.queue.includes(node)?'Queued':frame.seen.includes(node)?'Processed':frame.label==='Done'?'Unreachable':'Undiscovered';
    const lines=frame.edges.map(({a,b})=>{
      const [x,y]=sample.positions[a], [u,v]=sample.positions[b];
      return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}"/>`;
    }).join('');
    const nodes=frame.values.map(node=>{
      const [x,y]=sample.positions[node], phase=state(node);
      return `<g transform="translate(${x} ${y})" data-state="${phase}"><circle r="28"/><text y="1">${node}</text><text class="bfs-node-state" y="48">${phase}</text></g>`;
    }).join('');
    const description=frame.values.map(node=>node+' '+state(node)).join(', ');
    return `<svg viewBox="8 17 414 287" role="img" aria-label="${escape(description)}">${lines}${nodes}</svg>`;
  }
  function renderZoom() {
    $('[data-graph]').style.setProperty('--graph-zoom',zoom);
    $('[data-action="zoom-out"]').disabled=zoom<=1;
    $('[data-action="zoom-in"]').disabled=zoom>=2;
  }
  function render() {
    const frame=frames[step], program=programs[language], active=frame.values[frame.active[0]];
    for(const button of main.querySelectorAll('[data-language]'))button.setAttribute('aria-pressed',String(button.dataset.language===language));
    code.innerHTML=program.code.split('\n').map((line,index)=>
      `<span class="bfs-line"${index+1===program.lines[frame.label]?' aria-current="step"':''}><span aria-hidden="true" class="bfs-line-number">${index+1}</span><span>${colorize(line)}</span></span>`).join('');
    const currentLine=code.querySelector('[aria-current="step"]'), editor=$('#bfs-code');
    if(currentLine&&editor.clientHeight){
      const line=currentLine.getBoundingClientRect(), area=editor.getBoundingClientRect();
      if(line.bottom>area.bottom)editor.scrollTop+=line.bottom-area.bottom;
      if(line.top<area.top)editor.scrollTop-=area.top-line.top;
    }
    $('[data-caption-title]').textContent=sample.label;
    $('[data-complexity]').textContent=language==='c'
      ? 'Complexity: O(V²) time with the C adjacency matrix, O(V) extra space.'
      : 'Complexity: O(V + E) time with adjacency lists, O(V) extra space.';
    $('[data-graph]').innerHTML=drawGraph(frame);
    renderZoom();
    $('[data-queue]').innerHTML=frame.queue.map(node=>'<span>'+node+'</span>').join('')||'<small>Empty</small>';
    const following=frame.queue[0];
    const caption=frame.label==='Visit'?`Take ${active} from the front of the queue. ${following?following+' is next.':'The queue is now empty.'}`:
      frame.label==='Add'?`Discover ${active}, mark it seen, and add it to the back of the queue.`:
      frame.label==='Ready'?'Mark '+frame.start+' seen and put it in the queue.':'The queue is empty. All reachable nodes have been visited.';
    $('[data-caption]').setAttribute('aria-live',playing?'off':'polite');
    $('[data-caption]').textContent=caption;
    $('[data-order]').textContent='Visit order: '+(frame.seen.join(' → ')||'—');
    $('[data-distances]').textContent='Distance from '+frame.start+': '+frame.values.map(node=>node+' '+(frame.distances[node]??(frame.label==='Done'?'unreachable':'—'))).join(' · ');
    let result='';
    if(frame.label==='Done'&&sample.target){
      const distance=frame.distances[sample.target];
      if(distance===undefined)result='No path from '+frame.start+' to '+sample.target+'.';
      else{
        const path=[];
        for(let node=sample.target;node!==undefined;node=frame.parents[node])path.unshift(node);
        result='Shortest path: '+path.join(' → ')+' ('+distance+' edges).';
      }
    }else if(frame.label==='Done'&&sample===samples.tree){
      const levels=[];
      for(const node of frame.seen)(levels[frame.distances[node]]??=[]).push(node);
      result='Levels: '+levels.map(level=>level.join(', ')).join(' | ');
    }
    $('[data-output]').textContent=result;
    renderPrediction();
    $('[data-count]').textContent=(step+1)+' / '+frames.length;
    slider.max=frames.length-1;slider.value=step;slider.setAttribute('aria-valuetext','Event '+(step+1)+' of '+frames.length);
    $('[data-action="previous"]').disabled=step===0;
    $('[data-action="next"]').disabled=step===frames.length-1;
    $('[data-action="play"]').textContent=playing?'Pause':'Play';
  }
  function load(key, intro=false) {
    stop();prediction=null;sample=samples[key];frames=trace(graph('bfs'),graphInput(sample.edges,'A'));
    step=intro?frames.findIndex(frame=>frame.label==='Visit'&&frame.values[frame.active[0]]==='B'):0;
    render();
  }
  function tick() {
    timer=setTimeout(()=>{
      if(!playing)return;
      if(askPrediction())return;
      step++;
      if(step===frames.length-1)stop();
      render();
      if(playing)tick();
    },800/pace);
  }
  function move(delta) {
    stop();prediction=null;step=Math.max(0,Math.min(frames.length-1,step+delta));render();
  }
  function askPrediction(){
    const next=frames[step+1], current=frames[step];
    if(!$('[data-predict]').checked||prediction||!next||next.label==='Done')return false;
    const node=next.values[next.active[0]];
    const distractors=current.values.filter(value=>value!==node);
    if(!node||!distractors.length)return false;
    stop();
    prediction={node,label:next.label,choices:[node,...distractors.slice(0,2)].sort(),feedback:''};
    render();
    $('.bfs-prediction button')?.focus();
    return true;
  }
  function renderPrediction(){
    const panel=$('.bfs-prediction');
    panel.hidden=!prediction;
    if(!prediction){panel.replaceChildren();return;}
    const question=prediction.label==='Visit'?'Which node leaves the queue next?':'Which node is discovered next?';
    panel.innerHTML='<strong>'+question+'</strong><div>'+prediction.choices.map(node=>'<button data-answer="'+node+'">'+node+'</button>').join('')+
      '<button data-action="reveal">Reveal</button><button data-action="continue">Continue</button></div><p role="status">'+escape(prediction.feedback)+'</p>';
  }
  const dialog=$('.bfs-edit'), form=dialog.querySelector('form');
  function fillEditor(data){
    for(const field of ['vertices','edges','start'])form.elements[field].value=data[field];
    $('[data-edit-error]').textContent='';
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const values=Object.fromEntries(new FormData(form));
    try{
      const data=graphInput(values.edges,values.start,values.vertices);
      if(data.edges.some(edge=>edge.weight!==1||edge.directed))throw Error('Use unweighted, undirected edges such as A-B.');
      const next=trace(graph('bfs'),data);
      const positions=Object.fromEntries(data.nodes.map((node,index)=>{
        const angle=2*Math.PI*index/data.nodes.length-Math.PI/2;
        return [node,data.nodes.length===1?[215,145]:[215+151*Math.cos(angle),145+82*Math.sin(angle)]];
      }));
      stop();prediction=null;sample={...values,label:'Your example',positions};frames=next;step=0;
      dialog.close();render();
    }catch(error){
      $('[data-edit-error]').textContent=error.message;
      form.elements[/^Vertices/.test(error.message)?'vertices':/^Start/.test(error.message)?'start':'edges'].focus();
    }
  });
  function toggle(button, name) {
    const open=shell.classList.toggle('bfs-'+name+'-open');
    button.setAttribute('aria-expanded',String(open));
  }
  main.addEventListener('click',event=>{
    const jump=event.target.closest('.bfs-jump a');
    if(jump){
      event.preventDefault();
      for(const link of main.querySelectorAll('.bfs-jump a'))link.removeAttribute('aria-current');
      jump.setAttribute('aria-current','location');
      $(jump.getAttribute('href')).focus();
      return;
    }
    const button=event.target.closest('button');
    if(!button)return;
    if(Object.hasOwn(presets,button.dataset.preset)){fillEditor(presets[button.dataset.preset]);form.elements.vertices.focus();return;}
    if(button.dataset.answer&&prediction){
      prediction.feedback=(button.dataset.answer===prediction.node?'Correct. ':'Try again. ')+(button.dataset.answer===prediction.node?frames[step+1].message:'Look at the queue and the current node’s neighbors.');
      $('.bfs-prediction [role="status"]').textContent=prediction.feedback;return;
    }
    if(Object.hasOwn(samples,button.dataset.sample)){
      load(button.dataset.sample);shell.classList.remove('bfs-lesson-open');
      $('[data-action="lesson"]').setAttribute('aria-expanded','false');
      $('[data-action="play"]').focus({preventScroll:true});return;
    }
    if(Object.hasOwn(programs,button.dataset.language)){
      language=button.dataset.language;
      try{localStorage.setItem('place-visual-lesson-language',JSON.stringify(language));}catch{}
      render();return;
    }
    switch(button.dataset.action){
      case 'previous':move(-1);break;
      case 'next':if(!askPrediction())move(1);break;
      case 'continue':move(1);$('[data-action="next"]').focus();break;
      case 'reveal':if(prediction){prediction.feedback=frames[step+1].message;$('.bfs-prediction [role="status"]').textContent=prediction.feedback;}break;
      case 'edit':stop();render();fillEditor({vertices:frames[0].values.join(' '),edges:sample.edges,start:frames[0].start});dialog.showModal();form.elements.vertices.focus();break;
      case 'cancel-edit':dialog.close();break;
      case 'play':
        if(playing)stop();
        else{if(step===frames.length-1)step=0;playing=true;tick();}
        render();break;
      case 'lesson':toggle(button,'lesson');break;
      case 'code':shell.classList.toggle('bfs-code-open');updateCodeToggle();break;
      case 'zoom-out':zoom=Math.max(1,zoom-.25);renderZoom();break;
      case 'zoom-in':zoom=Math.min(2,zoom+.25);renderZoom();break;
      case 'zoom-fit':zoom=1;renderZoom();break;
    }
  });
  slider.addEventListener('input',()=>move(Number(slider.value)-step));
  $('[data-predict]').addEventListener('change',()=>{prediction=null;render();});
  $('select').addEventListener('change',event=>{pace=Number(event.target.value);if(playing){clearTimeout(timer);tick();}});
  window.addEventListener('pagehide',stop,{once:true});
  load('intro',true);
}
