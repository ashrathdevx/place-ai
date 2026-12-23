// Local integration browser test. Run after npm ci/build:arena in the full repository.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const root=resolve('.'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 const file=path.startsWith('/vendor/')?resolve(root,'generated',path.slice(8)):['/profile','/profile/edit','/visualize','/learn','/home'].includes(path)?resolve(root,'index.html'):resolve(root,'.'+path);
 if(!file.startsWith(root+'/')){res.writeHead(404);return res.end();}
 try{const buf=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(buf);}catch{res.writeHead(404);res.end('Not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const go=async path=>{await page.goto(origin+path);await page.locator('#main').waitFor();await page.waitForFunction(()=>!document.querySelector('#place-page-loader')||document.querySelector('#place-page-loader')?.hidden,undefined,{timeout:15000}).catch(()=>{});};
 await go('/visualize');await page.getByRole('heading',{name:'Data Structures and Algorithms',exact:true}).waitFor();await page.locator('.vw-flip-card').first().waitFor();assert.equal(await page.locator('.vw-flip-card').count(),6);
 await go('/visualize?view=catalog');await page.locator('.vw-flip-card').first().waitFor();assert.equal(await page.locator('.vw-flip-card').count(),6);
 await go('/visualize?view=universe');await page.getByRole('heading',{name:'DSA Universe',exact:true}).waitFor();
 await go('/profile');await page.getByRole('heading',{name:'Profile',exact:true}).waitFor();assert.equal(await page.getByRole('heading',{name:'Learning progress'}).count(),1);
 await page.getByRole('link',{name:'DSA Universe',exact:true}).click();await page.getByRole('heading',{name:'DSA Universe',exact:true}).waitFor();
 await page.getByRole('button',{name:/Sorting.*mastered/}).click();await page.getByRole('link',{name:/Bubble sort/}).click();
 await page.getByRole('button',{name:'Run example'}).waitFor();
 await page.getByRole('textbox',{name:'Example input'}).fill('9, 3, 7, 1');await page.getByRole('button',{name:'Run example'}).click();
 await page.getByRole('button',{name:'Next execution step'}).click();await page.getByRole('button',{name:'Next execution step'}).click();
 const step=await page.locator('#stepCounter').innerText(),runtime=await page.locator('#runtime').innerText();
 await page.getByRole('button',{name:'Save example',exact:true}).click();
 await page.getByRole('textbox',{name:'Title',exact:true}).fill('Test sort');
 await page.getByRole('textbox',{name:'Algorithm Lab Notebook'}).fill('My note about comparisons');
 await page.locator('.place-save-dialog').getByRole('button',{name:'Save example'}).click();
 await page.getByRole('link',{name:'Notebook',exact:true}).click();await page.getByRole('heading',{name:'Algorithm Lab Notebook'}).waitFor();
 assert.equal(await page.getByRole('heading',{name:'Test sort'}).count(),1);assert.equal(await page.getByText('My note about comparisons',{exact:true}).count(),1);
 await page.getByRole('link',{name:'Open',exact:true}).click();await page.getByRole('button',{name:'Run example'}).waitFor();
 await page.waitForFunction(()=>document.querySelector('#integrated-visualizer')?.shadowRoot?.getElementById('stepCounter')?.textContent?.includes('Step 3'));
 assert.equal(await page.getByRole('textbox',{name:'Example input'}).inputValue(),'9, 3, 7, 1');assert.equal(await page.locator('#stepCounter').innerText(),step);assert.equal(await page.locator('#runtime').innerText(),runtime);
 await page.reload();await page.getByRole('button',{name:'Run example'}).waitFor();assert.equal(await page.locator('#stepCounter').innerText(),step);
 await go('/profile?tab=activity');await page.getByRole('heading',{name:'Learning replay'}).waitFor();await page.locator('[data-sky-canvas]').waitFor();assert.ok(Number((await page.locator('[data-sky-total]').innerText()).replace(/[^0-9]/g,''))>0);await page.getByRole('button',{name:'Calendar',exact:false}).click();assert.equal(await page.locator('[data-sky-mode=flat]').getAttribute('aria-pressed'),'true');await page.getByRole('button',{name:'Violet palette'}).click();assert.equal(await page.locator('[data-sky-palette=violet]').getAttribute('aria-pressed'),'true');await page.getByLabel('Activity period').selectOption('12');assert.equal(await page.getByLabel('Activity period').inputValue(),'12');const day=await page.locator('[data-sky-date]').innerText();await page.getByRole('button',{name:'Previous activity day'}).click();assert.notEqual(await page.locator('[data-sky-date]').innerText(),day);await page.getByRole('button',{name:'Skyline',exact:true}).click();assert.equal(await page.locator('[data-sky-mode=sky]').getAttribute('aria-pressed'),'true');await page.getByRole('link',{name:'Replay from start'}).first().click();await page.getByRole('button',{name:'Run example'}).waitFor();assert.match(await page.locator('#stepCounter').innerText(),/^Step 1 /);
 await go('/profile/edit');await page.getByRole('button',{name:/Learning preferences/}).click();await page.getByLabel('Default simulation speed').selectOption('1.5');await page.getByRole('button',{name:'Save changes'}).filter({visible:true}).click();await go('/visualize?topic=bubble');assert.equal(await page.getByRole('combobox',{name:'Playback speed'}).inputValue(),'1.5');
 await go('/profile?tab=saved');await page.getByRole('button',{name:'Edit notes'}).click();await page.getByRole('textbox',{name:'Personal observations'}).fill('Updated notebook detail');await page.getByRole('button',{name:'Save changes'}).click();assert.equal(await page.getByText('Updated notebook detail',{exact:true}).count(),1);
 await page.getByRole('button',{name:'Duplicate'}).click();assert.equal(await page.getByRole('heading',{name:'Copy of Test sort'}).count(),1);
 await go('/visualize?topic=bubble&view=classic');await page.getByRole('button',{name:'Next step'}).waitFor();await page.getByRole('button',{name:'Next step'}).click();
 await page.getByRole('button',{name:'Save example',exact:true}).click();await page.getByRole('textbox',{name:'Title',exact:true}).fill('Classic example');await page.locator('.place-save-dialog').getByRole('button',{name:'Save example'}).click();
 await go('/profile?tab=saved');assert.equal(await page.getByRole('heading',{name:'Classic example'}).count(),1);
 await page.locator('.pu-example').filter({hasText:'Classic example'}).getByRole('link',{name:'Open'}).click();await page.getByRole('button',{name:'Next step'}).waitFor();assert.match(await page.locator('[data-steps]').innerText(),/^Step 2 /);
 await go('/profile?tab=passport');const download=page.waitForEvent('download');await page.getByRole('button',{name:'Download learning record'}).click();assert.equal((await download).suggestedFilename(),'place-ai-learning-record.txt');
 await go('/profile');await page.locator('.pu-preview').waitFor();if(process.env.UNIVERSE_SCREENSHOT)await page.screenshot({path:process.env.UNIVERSE_SCREENSHOT,fullPage:true});
 await page.setViewportSize({width:390,height:844});await go('/profile?tab=universe');await page.getByRole('heading',{name:'DSA Universe',exact:true}).waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile layout overflows viewport');
 assert.deepEqual(errors,[]);
 console.log('PASS: profile, universe, save/reopen, refresh, replay, preference, notebook editing/duplication, classic save/reopen, passport export, mobile width.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
