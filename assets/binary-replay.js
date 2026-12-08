import {rounds,traceState,explainGuess} from './binary-round.js';
export function mountBinaryReplay(root, search=location.search){
  const params=new URLSearchParams(search);
  if(params.get('mode')!=='binary-replay')return;
  const id=params.get('round');
  const raw=params.get('guesses');
  if(!/^[0-3]$/.test(id??'') || !/^[0-6](?:,[0-6]){0,2}$/.test(raw??''))return;
  const round=rounds[Number(id)],guesses=raw.split(',').map(Number);
  const trace=traceState(round,guesses);
  if(!trace.finished || trace.steps.length!==guesses.length)return;
  const section=document.createElement('section');
  section.id='binary-replay';section.className='wrap panel padded';
  section.setAttribute('aria-labelledby','binary-replay-title');
  section.innerHTML='<p class="eyebrow">Console replay</p><h2 id="binary-replay-title">Replay your binary search</h2><p>Target: <strong>'+round.target+'</strong></p><ol class="binary-replay-values" aria-label="Sorted values"></ol><p role="status"></p><div class="actions"><button class="button secondary" type="button">Previous guess</button><button class="button" type="button">Next guess</button><a class="button secondary" href="/home?console=play">Back to the console</a></div>';
  root.querySelector('.page > .wrap').after(section);
  const list=section.querySelector('ol'), status=section.querySelector('[role=status]');
  const [prev,next]=section.querySelectorAll('button');
  let at=0;
  function show(){
    const step=trace.steps[at-1];
    list.replaceChildren(...round.values.map((n,i)=>{
      const li=document.createElement('li');
      li.textContent=String(n);
      li.dataset.state=step?.index===i?(step.result==='found'?'found':'compared'):step&&(i<step.lo||i>step.hi)?'ruled-out':'active';
      li.setAttribute('aria-label',n+', index '+i+', '+li.dataset.state.replace('-',' '));
      return li;
    }));
    status.textContent=step?'Guess '+at+' of '+trace.steps.length+'. '+explainGuess(step,round.target):'Start with all seven values. Step through the guesses you made in the console.';
    prev.disabled=at===0;next.disabled=at===trace.steps.length;
  }
  prev.onclick=()=>{at--;show()};next.onclick=()=>{at++;show()};show();
}
