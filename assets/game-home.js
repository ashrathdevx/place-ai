import { cseTrack, challengeUrl } from './study-plan.js';

const missions = [
  ['arrays','Arrays','a[i]','INDEX','mint','Trace indices and catch off-by-one bugs.','11111 10001 10101 10001 11111'],
  ['conditions','Conditions','if()','BRANCH','peach','Write conditions and test their boundary cases.','00100 01110 11111 00100 00100'],
  ['search','Searching','→·←','SEARCH','sky','Find targets and return the right position.','01110 10001 10001 01110 00011'],
  ['sorting','Sorting','⇅','ORDER','lilac','Follow how algorithms put values in order.','00100 10101 01110 11111 01010'],
  ['debugging','Debugging','{!}','DECODE','yellow','Use a small test to expose a real bug.','11011 10001 00100 10001 11011'],
];
const pixel = pattern => {
  const dots = pattern.split(' ').flatMap((row,y)=>[...row].flatMap((on,x)=>on==='1'?[`<rect x="${x}" y="${y}" width="1" height="1"/>`]:[]));
  return `<svg viewBox="0 0 5 5" aria-hidden="true" focusable="false" shape-rendering="crispEdges">${dots.join('')}</svg>`;
};
const values = [4,8,12,19,27,35,48];
const target = 27;

export function renderGameHome(root) {
  root.innerHTML = `
    <div class="game-home">
      <section class="gh-hero" aria-labelledby="game-home-title">
        <div class="wrap gh-hero-content">
          <p class="gh-kicker"><span class="gh-led"></span> PLACE AI / DSA ARCADE</p>
          <h1 id="game-home-title"><span class="gh-sr">Play the algorithm.</span><span class="gh-title-art" aria-hidden="true"><span class="gh-glyphs">${[...'PLAY'].map((letter,i)=>`<span style="--beat:${i*70}ms">${pixel(missions[i][6])}<b>${letter}</b></span>`).join('')}</span><span>the algorithm<span class="gh-period">.</span></span></span></h1>
          <p class="gh-lede">Trace algorithms, solve coding challenges, and get better at spotting the patterns behind each problem.</p>
          <div class="gh-actions"><a class="gh-primary" href="#missions">Explore missions <span aria-hidden="true">↓</span></a><a class="gh-secondary" href="/visualize">Open Visualize <span aria-hidden="true">↗</span></a></div>
        </div>
        <div class="gh-fan" aria-hidden="true">
          ${missions.map(([,title,code,tag,color,,glyph],i)=>`<div class="gh-cartridge gh-${color}" style="--x:${(i-2)*49}%;--turn:${(i-2)*11}deg;--lift:${Math.abs(i-2)*19}px;--beat:${i*72}ms"><span>${tag} / 0${i+1}</span><strong>${title}</strong><b>${code}</b>${pixel(glyph)}</div>`).join('')}
        </div>
        <div class="wrap gh-hero-edge" aria-hidden="true"><span>01 / MISSION SELECT</span><span>SCROLL TO UNFOLD ↓</span></div>
      </section>

      <section class="wrap gh-missions" id="missions" aria-labelledby="gh-missions-title">
        <div class="gh-section-head">
          <div><p class="gh-kicker">01 / MISSION SELECT</p><h2 id="gh-missions-title">Pick your next move.</h2></div>
          <p>Open a worked lesson first, or jump straight into a judged challenge.</p>
        </div>
        <ul class="gh-mission-grid">
          ${missions.map(([id,title,,tag,color,description,glyph],i)=>{
            const lesson = cseTrack.find(module=>module.id===id);
            return `<li class="gh-mission gh-${color}"><span class="gh-tile-icon" aria-hidden="true">${pixel(glyph)}</span><span class="gh-mission-tag">${tag} / 0${i+1}</span><h3>${title}</h3><p>${description}</p><div><a href="/learn?lesson=${id}" aria-label="${title} lesson">Lesson <span aria-hidden="true">↗</span></a><a href="${challengeUrl(id,lesson.challenge)}" aria-label="${title} challenge">Challenge <span aria-hidden="true">↗</span></a></div></li>`;
          }).join('')}
        </ul>
      </section>

      <section class="gh-terminal" aria-labelledby="gh-terminal-title">
        <div class="wrap gh-terminal-layout">
          <div>
            <p class="gh-kicker"><span class="gh-led"></span> 02 / BINARY SEARCH</p>
            <h2 id="gh-terminal-title">Find <span>27.</span></h2>
            <p>Compare the target to the midpoint. Keep only the half where it could still be hiding.</p>
            <a href="/learn?lesson=search">Open the search lesson <span aria-hidden="true">↗</span></a>
          </div>
          <div class="gh-console">
            <header><span class="gh-led"></span> place-ai:~/trace <span>binary_search</span></header>
            <div class="gh-console-inner">
              <p class="gh-console-target">TARGET <strong>${target}</strong> <span data-gh-attempt></span></p>
              <ol class="gh-values" aria-label="Sorted values" data-gh-values></ol>
              <p class="gh-feedback" role="status" aria-atomic="true" data-gh-feedback></p>
              <div class="gh-controls" role="group" aria-label="Binary search decisions">
                <button type="button" data-gh-choice="left">Search left</button>
                <button type="button" data-gh-choice="right">Search right</button>
                <button type="button" data-gh-choice="found">Found it</button>
                <button type="button" data-gh-reset>Reset</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="wrap gh-checkpoints" aria-labelledby="gh-checkpoints-title">
        <p class="gh-kicker">03 / NEXT AREA</p><h2 id="gh-checkpoints-title">Take it further.</h2>
        <div>
          <a class="gh-mint" href="/arena/solve"><span>01 / SOLVE</span><strong>Arena challenges</strong><small>Write code and get a judged verdict.</small><i aria-hidden="true">↗</i></a>
          <a class="gh-sky" href="/arena/problems/decode-last-reading?view=laptop"><span>02 / RUN</span><strong>Compiler</strong><small>Test an idea with your own input.</small><i aria-hidden="true">↗</i></a>
          <a class="gh-lilac" href="/profile"><span>03 / REVIEW</span><strong>Skill Passport</strong><small>Review the evidence from your practice.</small><i aria-hidden="true">↗</i></a>
        </div>
      </section>
    </div>`;
  wireTrace(root);
  wireFan(root.querySelector('.gh-hero'));
}

function wireTrace(root) {
  const strip = root.querySelector('[data-gh-values]');
  const feedback = root.querySelector('[data-gh-feedback]');
  const attempt = root.querySelector('[data-gh-attempt]');
  const reset = root.querySelector('[data-gh-reset]');
  const choices = [...root.querySelectorAll('[data-gh-choice]')];
  let low=0, high=values.length-1, count=0, cleared=false;
  const center = () => Math.floor((low+high)/2);
  function paint(message) {
    const mid = center();
    strip.innerHTML = values.map((value,i)=>{
      const out = i<low || i>high;
      return `<li class="${out?'gh-out':i===mid?'gh-mid':''}"${i===mid?' aria-current="true"':''}><small>${i}</small><strong>${value}</strong><span class="gh-sr">${out?' discarded':i===mid?' midpoint':''}</span></li>`;
    }).join('');
    attempt.textContent = cleared ? 'CLEARED' : 'COMPARE / '+String(count+1).padStart(2,'0');
    feedback.textContent = message || `Midpoint: ${values[mid]}. Which way should you search?`;
    for (const button of choices) button.disabled = cleared;
  }
  for (const button of choices) button.onclick = () => {
    const mid = center(), value = values[mid];
    const direction = target===value ? 'found' : target<value ? 'left' : 'right';
    if (button.dataset.ghChoice!==direction) {
      paint(target===value ? 'The midpoint matches the target. Choose Found it.' :
        `Compare ${target} to ${value}. The target is ${target<value?'smaller':'larger'}. Try again.`);
      return;
    }
    count++;
    if (direction==='found') {
      cleared = true;
      paint(`Found ${target} at zero-based index ${mid} in ${count} comparisons.`);
      reset.focus();
      return;
    }
    if (direction==='left') high = mid-1;
    else low = mid+1;
    paint(`Kept the ${direction} half. New midpoint: ${values[center()]}.`);
  };
  reset.onclick = () => {
    low=0; high=values.length-1; count=0; cleared=false;
    paint();
    choices[0].focus();
  };
  paint();
}

function wireFan(hero) {
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  function paint() {
    raf = 0;
    const bounds = hero.getBoundingClientRect();
    const spread = media.matches ? 1 : .74 + Math.min(.54,Math.max(0,-bounds.top)*1.3/Math.max(bounds.height,1));
    hero.style.setProperty('--spread',spread.toFixed(3));
  }
  function queue() { if (!raf) raf=requestAnimationFrame(paint); }
  paint();
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue,{passive:true});
  media.addEventListener('change',queue);
}
