
import {WORLDS,CONCEPTS,conceptURL,conceptStatus,statusLabels,learningStore} from '/assets/learning-universe.js'
const $=id=>document.getElementById(id), values=[2,5,8,12,17,23,30]
const tiles=values.map((n,i)=>{const el=document.createElement('div');el.textContent=n;el.dataset.i=i;$('cells').append(el);return el})
let lo,hi,mid
function draw(){
 mid=Math.floor((lo+hi)/2)
 const n=values[mid],done=n===17
 tiles.forEach((el,i)=>el.className='cell '+(i===mid?'current'+(done?' found':''):i<lo||i>hi?'past':''))
 $('note').textContent=done?'Found 17 at index '+mid+' in three comparisons.':'Find 17. '+n+(n<17?' is smaller, so keep the right half.':' is larger, so keep the left half.')
 $('step').textContent=done?'Replay ↻':'Next step →'
}
function start(){lo=0;hi=6;draw()}
$('reset').onclick=start
$('step').onclick=()=>{if(values[mid]===17)return start();if(values[mid]<17)lo=mid+1;else hi=mid-1;draw()}
start()
let page=0
for(const w of WORLDS)$('group').add(new Option(w.label,w.id))
function list(){
 const data=learningStore.read(),items=WORLDS.filter(w=>!$('group').value||w.id===$('group').value).flatMap(w=>w.concepts.map(k=>[k,w.label])).filter(([k,g])=>(CONCEPTS[k][0]+' '+g).toLowerCase().includes($('query').value.trim().toLowerCase()))
 $('results').replaceChildren()
 for(const [key,label] of items.slice(page*8,page*8+8)){
 const a=document.createElement('a');a.className='row';a.href=conceptURL(key)
 for(const [tag,value] of [['span',CONCEPTS[key][0]],['em',label],['i',statusLabels[conceptStatus(data.progress[key])]],['b','›']]){const e=document.createElement(tag);e.textContent=value;a.append(e)}
 $('results').append(a)}
 $('count').textContent=items.length?(page*8+1)+'–'+Math.min(page*8+8,items.length)+' of '+items.length:'No lessons found'
 $('prev').disabled=!page;$('next').disabled=page*8+8>=items.length
}
$('query').oninput=$('group').onchange=()=>{page=0;list()}
$('prev').onclick=()=>{page--;list()};$('next').onclick=()=>{page++;list()};list()
