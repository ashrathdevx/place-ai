import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {chooseTheme} from './theme-test-helpers.mjs';

const origin=process.env.BASE_URL??'http://127.0.0.1:4173';
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
try{
  for(const width of [1440,390]){
    const p=await browser.newPage({viewport:{width,height:930},reducedMotion:'reduce'});
    p.on('pageerror',e=>errors.push(e.message));
    const click=name=>p.getByRole('button',{name,exact:true}).click();
    for(const topic of ['inorder','linked-list','bfs','heap']){
      await p.goto(origin+'/visualize?topic='+topic);
      if(width<780)await click('Visualization');
      if(topic==='heap')await click('Next step');
      const structure=p.locator('.vw-structure').first();
      assert.ok((await structure.boundingBox()).height>=76,topic+' SVG must not inherit icon height');
      const sizes=await structure.locator('circle').first().boundingBox();
      assert.ok(sizes.width>=19,topic+' nodes must be readable');
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    }
    await p.goto(origin+'/visualize?topic=binary-search');
    await click('Complexity');
    assert.ok((await p.locator('.vw-lesson [data-chart] svg').boundingBox()).width>=230);
    await p.goto(origin+'/visualize?topic=inorder&input=4,2,8,1,3,6,9');
    await click('Next step');
    assert.equal(await p.locator('.vw-chip').textContent(),'Enter');
    assert.equal(await p.locator('.vw-tree-stack [data-top=true] b').textContent(),'4');
    await click('Next step');await click('Next step');
    assert.deepEqual(await p.locator('.vw-tree-stack b').allTextContents(),['1','2','4']);
    assert.ok(await p.locator('line.vw-branch.down').count());
    await click('Predict next visit');
    await click('Value 1 (index 3)');
    assert.match(await p.locator('.vw-tree-feedback').textContent(),/Correct.*1/);
    await click('Next step');
    assert.equal(await p.locator('.vw-chip').textContent(),'Return');
    assert.equal(await p.locator('.vw-tree-stack [data-top=true] b').textContent(),'2');
    assert.equal(await p.locator('line.vw-branch.up').count(),1);
    await click('Jump to visit 1, value 1');
    assert.equal(await p.locator('.vw-chip').textContent(),'Visit');
    const tab=p.getByRole('link',{name:'Preorder',exact:true});
    await tab.click();
    assert.equal(await tab.getAttribute('aria-current'),'page');
    assert.match(decodeURIComponent(p.url()),/input=4,2,8,1,3,6,9/);
    await click('Predict next visit');await click('Reveal');
    assert.match(await p.locator('.vw-tree-feedback').textContent(),/Next visit: 4/);
    await p.getByRole('link',{name:'Postorder',exact:true}).click();
    await click('Options');await click('Last step');
    assert.deepEqual(await p.locator('.vw-tree-order b').allTextContents(),['1','3','2','6','9','8','4']);
    assert.equal(await p.locator('.vw-tree-stack li').count(),0);
    await click('Jump to visit 4, value 6');
    assert.equal(await p.locator('.vw-tree-order [aria-current=step] b').textContent(),'6');
    await chooseTheme(p,'dark');
    assert.ok((await p.locator('.vw-structure').boundingBox()).height>=76);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    if(width===1440){
      await p.evaluate(()=>window.scrollTo(0,0));
      await p.screenshot({path:'/tmp/place-ai-tree-audit-dark.png',fullPage:true});
    }
    await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Tree audit passed: responsive sizing for four diagram families, exact stack frames, predictions, visit jumps, same-input traversal switches, and dark theme.');
}finally{await browser.close();}

