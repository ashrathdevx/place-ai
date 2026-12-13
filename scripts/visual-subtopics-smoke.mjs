import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {topics} from '../assets/visual-registry.js';

const base=process.env.BASE_URL??'http://127.0.0.1:4173';
const browser=await chromium.launch(process.env.CHROMIUM_PATH
  ? {executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}
  : {channel:'chrome',headless:true});
const errors=[];
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},colorScheme:'dark'});
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'/visualize');
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  const cards=page.locator('.vw-catalog .vw-subtopic-card');
  assert.equal(await cards.count(),6);
  assert.equal(await cards.locator('a').count(),topics.length);
  const ids=[];
  for(const card of await cards.all()){
    await card.locator('summary').click();
    assert.equal(await page.locator('.vw-catalog .vw-subtopic-card[open]').count(),1);
    const links=card.locator('a');
    await links.last().waitFor({state:'visible'});
    assert.equal(await links.first().evaluate(a=>getComputedStyle(a).animationName),'vw-subtopic-in');
    ids.push(...await links.evaluateAll(all=>all.map(a=>a.dataset.topic)));
  }
  assert.deepEqual(ids.sort(),topics.map(t=>t.id).sort());
  const trees=cards.filter({hasText:'Trees, graphs & counting'});
  await trees.getByRole('link',{name:/Dijkstra/}).click();
  await page.waitForURL('**/visualize?topic=dijkstra');
  await page.locator('.vw-scene').first().waitFor();
  await page.getByRole('button',{name:'Subtopics',exact:true}).click();
  assert.equal(await page.locator('.vw-subtopic-map [aria-current=page]').getAttribute('data-topic'),'dijkstra');
  await page.goBack();
  await page.getByLabel('Search topics').fill('binary search');
  await page.getByLabel('Search topics').press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForURL('**/visualize?topic=binary-search');

  const phone=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce',colorScheme:'light'});
  phone.on('pageerror',error=>errors.push(error.message));
  await phone.addInitScript(()=>localStorage.setItem('place-ai:theme','light'));
  await phone.goto(base+'/visualize');
  assert.equal(await phone.locator('html').getAttribute('data-theme'),'light');
  const arrays=phone.locator('.vw-catalog .vw-subtopic-card').filter({hasText:'Arrays & search'});
  await arrays.locator('summary').tap();
  const links=arrays.locator('a');
  await links.last().waitFor({state:'visible'});
  assert.equal(await links.first().evaluate(a=>getComputedStyle(a).animationName),'none');
  assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth),390);
  await links.filter({hasText:'Binary search'}).tap();
  await phone.waitForURL('**/visualize?topic=binary-search');
  assert.deepEqual(errors,[]);
  console.log('Subtopic cards: every lesson, animation, keyboard search, lesson routing, and reduced-motion mobile verified.');
}finally{
  await browser.close();
}
