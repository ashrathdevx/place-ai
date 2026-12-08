import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {chooseTheme} from './theme-test-helpers.mjs';
import {lessons,searchExample,searchVisualLink} from '../assets/dsa-notes.js';
import {lookup} from '../assets/visual-registry.js';
import {trace} from '../assets/visual-engine.js';
const origin=process.env.BASE_URL??'http://127.0.0.1:4173';
const browser=await chromium.launch({channel:'chrome'});
try{
  const p=await browser.newPage({viewport:{width:1360,height:980},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  for(const [id,,title] of lessons){
    await p.goto(origin+'/learn?topic='+id);
    await p.getByRole('heading',{name:title,level:1}).waitFor();
    assert.ok(await p.locator('.dsa-definition-list dt').count()>=2,id);
    assert.ok(await p.locator('.dsa-notebook summary').isVisible(),id);
  }
  await p.goto(origin+'/learn?topic=search');
  const terms=p.locator('.dsa-definition-list').first();
  assert.deepEqual(await terms.locator('dt').allTextContents(),['Linear search','Binary search']);
  assert.match(await terms.locator('dd').nth(0).textContent(),/unsorted.*O\(n\)/);
  assert.match(await terms.locator('dd').nth(1).textContent(),/sorted.*O\(log n\)/);
  for(const [id,label,expected] of [['linear-search','Step through Linear Search',7],['binary-search','Step through Binary Search',3]]){
    const t=lookup(id);
    const f=trace(t.run,t.parse(searchExample.values.join(','),String(searchExample.target))).at(-1);
    assert.equal(f.vars.found,6);
    assert.equal(f.vars.comparisons,expected);
    const link=p.getByRole('link',{name:new RegExp(label)});
    assert.equal(await link.getAttribute('href'),searchVisualLink(id));
    await link.click();
    await p.locator('.vw-scene').waitFor();
    assert.equal(await p.locator('.vw-tile').count(),8);
    assert.match(await p.locator('.vw-topic').textContent(),new RegExp(label.replace('Step through ',''),'i'));
    await p.goBack();
  }
  for(const theme of ['light','dark']){
    await p.setViewportSize({width:390,height:844});
    await chooseTheme(p,theme);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.equal(await terms.locator('dt').count(),2);
  }
  assert.deepEqual(errors,[]);
  console.log('Learn: all 16 definitions, comparison counts, working matched-example links, and both themes on mobile.');
}finally{await browser.close();}

