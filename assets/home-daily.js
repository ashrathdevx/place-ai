import {WORLDS,CONCEPTS,learningStore,conceptStatus,conceptURL,statusLabels,entryURL} from './learning-universe.js';

function practiceList(host){
 const data=learningStore.read();
 const section=document.createElement('section');
 section.className='learn-list';
 section.innerHTML='<header><h2>Practice by topic</h2><a href="/arena/solve">Solve problems →</a></header><div class="practice-filter"><input type="search" aria-label="Search lessons" placeholder="Search lessons"><select aria-label="Topic group"><option value="">All topics</option></select></div><div class="practice-results"></div><footer><button type="button">Previous</button><span role="status"></span><button type="button">Next</button></footer>';
 const filter=section.querySelector('select'),search=section.querySelector('input'),rows=section.querySelector('.practice-results');
 const [prev,next]=section.querySelectorAll('button');
 let page=0;
 for(const w of WORLDS)filter.add(new Option(w.label,w.id));
 function display(){
   const list=WORLDS.filter(w=>!filter.value||filter.value===w.id).flatMap(w=>w.concepts.map(key=>({key,group:w.label}))).filter(({key,group})=>(CONCEPTS[key][0]+' '+group).toLowerCase().includes(search.value.toLowerCase().trim()));
   const start=page*6;rows.replaceChildren();
   for(const {key,group} of list.slice(start,start+6)){
     const a=document.createElement('a'),name=document.createElement('strong'),category=document.createElement('small'),tag=document.createElement('span');
     a.href=conceptURL(key);name.textContent=CONCEPTS[key][0];category.textContent=group;
     tag.dataset.state=conceptStatus(data.progress[key]);tag.textContent=statusLabels[tag.dataset.state];
     a.append(name,category,tag);rows.append(a);
   }
   if(!list.length)rows.textContent='No lessons found. Try another keyword or topic.';
   section.querySelector('[role=status]').textContent=list.length?(start+1)+'–'+Math.min(start+6,list.length)+' of '+list.length:'0 lessons';
   prev.disabled=!page;next.disabled=start+6>=list.length;
 }
 prev.onclick=()=>{page--;display()};next.onclick=()=>{page++;display()};
 search.oninput=filter.onchange=()=>{page=0;display()};display();
 host.querySelector('.daily-drill').after(section);
 const resume=document.createElement('a'),session=data.sessions[0];
 resume.href=session?entryURL(session,'resume'):conceptURL('search');
 resume.textContent=session?'Resume lesson →':'Try binary search →';
 host.querySelector('.daily-intro').append(resume);
}
const drills = [
  ['Binary search','Which half can you discard?','Sorted array: [2, 5, 8, 11, 14, 20, 27]   Target: 20','The first midpoint is 11. Where should you look next?',
    ['Left of 11','Right of 11','Check 11 again'],1,'20 is greater than 11. Every value at or left of the midpoint is at most 11, so none can be the target.',
    'The array is sorted. Compare 20 to the value at the midpoint.'],
  ['Stacks','What comes off first?','push(4)  →  push(9)  →  push(2)  →  pop()','Which value does pop return?',
    ['4','2','9'],1,'A stack takes the last value added. Since 2 was pushed last, it is popped first.',
    'A stack pushes and pops at the same end.'],
  ['Breadth-first search','How many hops to D?','Undirected edges: A–B, A–C, B–D, C–D','What distance does BFS assign to D when it starts at A?',
    ['1 edge','3 edges','2 edges'],2,'Both A → B → D and A → C → D take two edges. BFS discovers all one-edge neighbors before the two-edge layer.',
    'Count edges on a shortest route, not the number of vertices on it.'],
  ['Postfix','Watch the operand order','Expression: 10 4 - 2 *','What value remains on the stack?',
    ['12','−12','2'],0,'The subtraction is 10 − 4 = 6. Then 6 × 2 = 12. The first value popped is the right operand.',
    'At minus, pop the right operand first, then the left.'],
  ['Arrays','Where does the slice end?','Zero-based array: [3, 1, 4, 1, 5, 9]','What is the sum of values at indices 1 through 3, inclusive?',
    ['5','9','6'],2,'Indices 1, 2 and 3 hold 1, 4 and 1. Their sum is 6.',
    'Index 1 is the second element. Remember to include index 3.'],
  ['Circular queues','Find the next slot','Capacity: 5 slots   Current index: 4','After one advance, what is the next index?',
    ['0','5','3'],0,'The index wraps to zero: (4 + 1) mod 5 = 0.',
    'Valid indices are 0 through 4. The slot after the last one is reused.'],
  ['Binary trees','Trace an inorder walk','Root: 8   Left child: 3   Right child: 10','Which order does an inorder traversal visit the nodes?',
    ['8, 3, 10','3, 8, 10','3, 10, 8'],1,'Inorder visits the left subtree, then the root, then the right subtree.',
    'In inorder, the root comes between its two subtrees.']
];
const pad = number => String(number).padStart(2,'0');
const todayKey = (date = new Date()) => date.getFullYear()+'-'+pad(date.getMonth()+1)+'-'+pad(date.getDate());
const dayOffset = key => Math.round((Date.parse(key+'T00:00:00Z')-Date.UTC(2026,11,20))/86400000);

const mindset = [
  ['🧭','If you can describe the next step, you don’t need the whole solution yet.'],
  ['🛠️','Get one small case working before you make every case fast.'],
  ['🔍','A failing test is a smaller problem than a mysterious wrong answer.'],
  ['🪴','One problem understood beats three solutions copied.'],
  ['✍️','Write down why it works while the reasoning is still fresh.'],
  ['🧱','A rough solution is something you can improve. A blank page isn’t.'],
  ['🎯','Treat “I got it right” and “I can explain why” as two separate wins.'],
  ['🧩','When you’re stuck, make the input smaller, not the explanation bigger.'],
  ['🚦','Before you rewrite the code, find the first step that went wrong.'],
  ['🗺️','The constraint is often a clue to the solution, not just a limit.'],
  ['💡','Trace the example by hand. Let the code repeat what you already understand.'],
  ['🔁','Try the problem again tomorrow without looking at today’s code.']
];
const logic = [
  ['📦','Subarray means contiguous. A subsequence can skip elements but keeps their order.'],
  ['⏱️','Two consecutive O(n) loops are O(n), not O(n²).'],
  ['🎯','In binary search, name the range that can still contain the answer before moving a bound.'],
  ['🌊','In unweighted BFS, mark a node visited when you enqueue it to avoid adding it twice.'],
  ['🧮','With prefix[0] = 0, the sum from l through r is prefix[r + 1] − prefix[l].'],
  ['📚','A stack gets the newest item first. A queue gets the oldest item first.'],
  ['🪢','To reverse a linked list, save the next pointer before you overwrite it.'],
  ['🧪','Try empty input, one item, and duplicates before trusting your loop bounds.'],
  ['🌳','Inorder traversal is sorted for a binary search tree, not for every binary tree.'],
  ['🧠','A DP state should tell you exactly what its value means, not just what its index is.'],
  ['🪟','A sum-based sliding window needs a predictable effect from moving its bounds. Negative values can break that assumption.'],
  ['↩️','In postfix subtraction, the first value popped is the right operand.']
];

function pickDifferent(items, key, previous) {
  let last = previous;
  try {
    const saved = localStorage.getItem(key);
    if (last === undefined && saved !== null) last = Number(saved);
  } catch {}
  const valid = Number.isInteger(last) && last >= 0 && last < items.length;
  let index = Math.floor(Math.random() * (items.length - Number(valid)));
  if (valid && index >= last) index++;
  try { localStorage.setItem(key, String(index)); } catch {}
  return index;
}

function refreshNotes(panel, previous) {
  const notes = [
    ...[[mindset,'quote'],[logic,'logic']].map(([items,key],i) => {
      const index = pickDifferent(items, 'place:home-note:'+key, previous[i]);
      const [emoji,message] = items[index];
      const target = panel.querySelector('[data-note="'+key+'"]');
      target.querySelector('.daily-note-icon').textContent = emoji;
      target.querySelector('.daily-note-text').textContent = message;
      return index;
    })
  ];
  return notes;
}
const noteMarkup = '<section class="daily-notes" aria-label="A quote and a logic tip">'+
  '<article class="daily-note" data-note="quote"><span class="daily-note-icon" aria-hidden="true"></span><div><h3>Mindset</h3><p class="daily-note-text"></p></div></article>'+
  '<article class="daily-note" data-note="logic"><span class="daily-note-icon" aria-hidden="true"></span><div><h3>Logic tip</h3><p class="daily-note-text"></p></div></article></section>';

export function mountDailyWorkspace(host) {
  let renderedDate;
  function render(){
    const date = new Date();
    const key = todayKey(date);
    if(renderedDate===key)return;
    renderedDate=key;
    const i = ((dayOffset(key)%drills.length)+drills.length)%drills.length;
    const [topic,title,input,prompt,answers,correct,explanation,hint]=drills[i];
    const storageKey='place:daily-dsa:'+key;
    let solved=false;
    try{solved=localStorage.getItem(storageKey)==='solved';}catch{}
    const dateLabel=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'}).format(date);
    host.innerHTML='<div class="daily-intro"><p class="daily-eyebrow"><span aria-hidden="true">&gt;_</span> YOUR DSA WORKSPACE</p>'+
      '<h1 id="node-home-title">Today in Place AI</h1><p>Work through one idea, then put it to the test.</p></div>'+
      '<section class="daily-drill" aria-labelledby="daily-drill-title">'+
      '<header class="daily-meta"><span>DAILY DSA DRILL</span><time datetime="'+key+'">'+dateLabel+'</time></header>'+
      '<h2 id="daily-drill-title">'+title+'</h2><p class="daily-topic">'+topic+' <span aria-hidden="true">·</span> 1-minute warm-up</p>'+
      '<div class="daily-example">'+input+'</div>'+
      '<p class="daily-question" id="daily-question">'+prompt+'</p>'+
      '<div class="daily-answers" role="group" aria-labelledby="daily-question">'+answers.map((answer,n)=>'<button type="button" data-answer="'+n+'"><span aria-hidden="true">'+String.fromCharCode(65+n)+'</span>'+answer+'</button>').join('')+'</div>'+
      '<p class="daily-feedback" role="status"></p></section>'+
      noteMarkup;
    practiceList(host);
    const buttons=[...host.querySelectorAll('[data-answer]')];
    const feedback=host.querySelector('.daily-feedback');
    const finish=()=>{
      solved=true;
      for(const [index,button] of buttons.entries()) {
        button.setAttribute('aria-disabled','true');
        button.dataset.result=index===correct?'correct':'closed';
      }
      feedback.dataset.state='correct';
      feedback.textContent='Correct. '+explanation;
    };
    if(solved)finish();
    buttons.forEach((button,index)=>button.addEventListener('click',()=>{
      if(solved||button.dataset.result==='retry')return;
      if(index===correct){
        try{localStorage.setItem(storageKey,'solved');}catch{}
        finish();
      }else{
        button.dataset.result='retry';
        button.setAttribute('aria-disabled','true');
        feedback.dataset.state='retry';
        feedback.textContent='Not quite. '+hint;
      }
    }));
  }
  const update = () => {
    if (!host.isConnected) return;
    render();
    selection = refreshNotes(host.querySelector('.daily-notes'), selection);
  };
  let selection = [];
  update();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
  window.addEventListener('pageshow',event=>{if(event.persisted)update();});
}
