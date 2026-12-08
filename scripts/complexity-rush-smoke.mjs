import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {BARRIER_AT, newRunner, hop, step, steer, tracks} from '../homepage-template/src/complexity-runner-engine.ts'
const plain=newRunner(0);plain.elapsed=BARRIER_AT-.005
assert.equal(step(plain,tracks.time[0].barrier,1/120),'bump')
const jumped=newRunner(0);jumped.elapsed=BARRIER_AT-.005;hop(jumped)
assert.equal(step(jumped,tracks.time[0].barrier,1/120),'run')
const dodged=newRunner(0);dodged.elapsed=BARRIER_AT-.005;steer(dodged,2)
assert.equal(step(dodged,tracks.time[0].barrier,1/120),'run')
for(const track of ['time','space']){
 assert.deepEqual(tracks[track].map(s=>s.options[s.answer]),['O(1)','O(n)','O(log n)','O(n²)'])
 assert.equal(tracks[track].length,4)
}
assert.deepEqual(tracks.time.map(s=>s.count(8)),[1,8,4,28])
assert.deepEqual(tracks.space.map(s=>s.count(8)),[1,8,4,64])
assert.deepEqual(tracks.time.map(s=>s.count(16)),[1,16,5,120])
assert.deepEqual(tracks.space.map(s=>s.count(16)),[1,16,5,256])
const b=await chromium.launch({channel:process.env.PLACE_BROWSER_CHANNEL??'chrome'})
const base=process.env.PLACE_URL??'http://127.0.0.1:4173'
const errors=[]
const panel=p=>p.locator('dialog.cr-dialog')
const phase=(p,value)=>panel(p).and(p.locator('[data-phase="'+value+'"]')).waitFor({timeout:8500})
const shot=(p,name)=>process.env.RUSH_SHOTS ? panel(p).screenshot({path:process.env.RUSH_SHOTS+'/'+name+'.png'}):null
async function reveal(p){
  await p.goto(base+'/home')
  await p.locator('.gf-trackA').waitFor()
  await p.evaluate(()=>{const r=document.querySelector('.gf-trackA').getBoundingClientRect();window.scrollTo(0,window.scrollY+r.top+(r.height-innerHeight)*.74)})
  await p.locator('.gf-panel[data-dsa-active=true]').waitFor()
  assert.equal(await panel(p).isVisible(),false)
}
async function run(p,track){
  assert.equal(await panel(p).getAttribute('data-track'),track)
  await panel(p).getByRole('button',{name:'Start Play',exact:true}).click()
  await phase(p,'running')
  assert.match(await p.locator('.cr-hud').innerText(),/Nila/i)
  const board=p.locator('canvas.cr-canvas')
  await board.press('ArrowLeft')
  assert.equal(await panel(p).getAttribute('data-lane'),'0')
  await board.press('ArrowRight')
  await board.press('Space')
  for(const [i,lane] of tracks[track].entries()){
    await phase(p,'gate')
    if(i===0){
      await p.locator('.cr-lane').nth((lane.answer+1)%3).click()
      assert.match(await p.locator('.cr-notice').textContent(),/Not quite/)
    }
    await p.locator('.cr-lane').nth(lane.answer).click()
    await phase(p,'feedback')
    if(i===3){
      await p.getByLabel('Starting size').selectOption('16')
      const proof=await p.locator('.cr-growth').innerText()
      assert.match(proof,track==='time'?/120 pair checks[\s\S]*496 pair checks/:/256 scratch cells[\s\S]*1024 scratch cells/)
      await shot(p,track==='time'?'Midnight Lines - Time track':'Midnight Lines - Space track')
    }
    await p.getByRole('button',{name:i===3?'Finish run':'Keep running',exact:true}).click()
  }
  await phase(p,'win')
  assert.ok(await p.getByRole('heading',{name:'Nila cleared the track.'}).isVisible())
  assert.match(await p.locator('.cr-notice').textContent(),/O\(n\) time and O\(1\) extra space/)
}
try{
 const p=await b.newPage({viewport:{width:1280,height:920},reducedMotion:'no-preference'})
 p.on('pageerror',e=>errors.push(e.message))
 await reveal(p)
 await p.getByRole('button',{name:'Start button on the blue console',exact:true}).click()
 await phase(p,'setup')
 await p.getByRole('button',{name:'Close game',exact:true}).click()
 await panel(p).waitFor({state:'hidden'})
 await p.getByRole('button',{name:'Start Play on the blue console',exact:true}).click()
 await phase(p,'setup')
 await p.getByLabel('Character name').fill('Nila')
 assert.equal(await p.getByRole('radio').count(),2)
 await p.getByText('Time Complexity',{exact:true}).click()
 await shot(p,'Midnight Lines - Track picker')
 await run(p,'time')
 await p.getByRole('button',{name:'Try Space Complexity',exact:true}).click()
 await phase(p,'setup')
 assert.equal(await p.getByLabel('Character name').inputValue(),'Nila')
 assert.equal(await p.getByRole('radio',{name:/Space Complexity/}).isChecked(),true)
 await run(p,'space')
 await p.keyboard.press('Escape')
 await panel(p).waitFor({state:'hidden'})
 const m=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 m.on('pageerror',e=>errors.push(e.message))
 await reveal(m)
 await m.getByRole('button',{name:'Start Play on the blue console',exact:true}).tap()
 await phase(m,'setup')
 await m.getByText('Space Complexity',{exact:true}).tap()
 await panel(m).getByRole('button',{name:'Start Play',exact:true}).tap()
 await phase(m,'running')
 const client=await m.context().newCDPSession(m)
 const box=await m.locator('canvas.cr-canvas').boundingBox()
 const y=Math.round(box.y+box.height*.45), x=Math.round(box.x+box.width*.45)
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
 await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+47,y}]})
 await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await m.waitForFunction(()=>document.querySelector('.cr-dialog')?.dataset.lane==='2')
 await phase(m,'gate')
 await m.locator('.cr-proof summary').tap()
 assert.match(await m.locator('.cr-growth').innerText(),/1 accumulator slots/)
 await m.locator('.cr-lane').first().tap()
 await phase(m,'feedback')
 assert.equal(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 assert.deepEqual(errors,[])
 console.log('Midnight Lines passed: both Start controls, Time and Space (all eight gates), doubling counts, track switch, name retention, touch swipe and mobile fit.')
}finally{await b.close()}
