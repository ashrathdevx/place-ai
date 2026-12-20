// Run against a local preview with /visualize routed to the shared workspace.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {topics} from '../assets/visual-registry.js';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
try{
  const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1440,height:1000}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400&&r.url().includes('/assets/'))errors.push(r.url())});
  const go=id=>page.goto((process.env.BASE_URL||'http://127.0.0.1:4173')+'/visualize?lab=1&topic='+id);
  const action=a=>page.locator('[data-action="'+a+'"]').first().evaluate(el=>el.click());
  const panel=page.locator('.lu-panel').first();
  for(const {id} of topics){
    await go(id);
    await action('universe');
    await action('reset');
    const original=await panel.innerText();
    await action('next');
    assert.notEqual(await panel.innerText(),original,id);
    await action('prev');
    assert.equal(await panel.innerText(),original,id);
    await action('end');
    await action('reset');
    assert.equal(await panel.innerText(),original,id);
    await action('universe');
    assert.equal(await panel.count(),0);
    console.log(id,'pass');
  }
  await go('memory');
  for(const theme of ['light','dark']){
    await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
    for(const width of [360,390,768,1024,1280,1440,1920]){
      await page.setViewportSize({width,height:900});
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))});
      const measurements=await page.locator('.vw-instruction p').first().evaluate(el=>[el.clientWidth,document.body.scrollWidth]);
      console.log(theme,width,measurements);
      assert.ok(measurements[0]>145&&measurements[1]<=width+1);
    }
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
