
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const base = process.env.PLACE_URL ?? 'http://127.0.0.1:4173';
const browser = await chromium.launch({channel:process.env.PLACE_BROWSER_CHANNEL});
const page = await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
const errors = [];
page.on('pageerror', e => { if (e.name !== 'Canceled') errors.push(e.message); });
const retired = /Skill Passport|Sample Passport|CSE Debugging|Explore Decode|Try Decode|View Skill Passport|Your Decode progress|How Decode works|Buggy starter|Fix a logic bug/i;
const go = path => page.goto(base+path);
const h1 = name => page.getByRole('heading',{name,level:1});
const noOldLinks = async () => {
  assert.equal(await page.locator('a[href^="/proof"],a[href^="/arena/decode"],a[href^="/arena/problems/decode-"],a[href^="/skill-passport"]').count(),0);
  assert.doesNotMatch(await page.locator('body').innerText(),retired);
};
try {
  await go('/');
  await h1(/Where curiosity becomes logic/).waitFor();
  assert.equal(await page.locator('#gf-place-links a .glow-menu__face--front').first().innerText(),'Visualize');
  await noOldLinks();
  await page.getByRole('button',{name:'Profile options'}).click();
  await page.getByRole('link',{name:'My profile'}).waitFor();
  assert.equal(await page.getByText('My evidence',{exact:true}).count(),0);
  await go('/landing'); await h1('See how algorithms work.').waitFor(); await noOldLinks();
  await go('/learn'); await h1('Data Structures and Algorithms').waitFor(); await noOldLinks();
  const topics = [];
  const cards = page.getByRole('region',{name:'DSA topic cards'});
  const dot = cards.getByRole('button',{name:/^Show /});
  await dot.first().waitFor();
  assert.equal(await dot.count(),5);
  for (const button of await dot.all()) {
    const name = (await button.getAttribute('aria-label')).slice(5);
    await button.click();
    await cards.getByRole('heading',{name,exact:true}).waitFor();
    topics.push(...await cards.getByRole('link').evaluateAll(links => links.map(a => a.getAttribute('href'))));
  }
  assert.equal(new Set(topics).size,16);
  await page.getByRole('searchbox',{name:'Search topics'}).fill('graphs');
  await cards.getByRole('heading',{name:'Trees, graphs & counting',exact:true}).waitFor();
  assert.ok((await cards.getByRole('link').count()) < topics.length);
  for (const path of topics) {
    await go(path);
    await page.locator('.dsa-notebook h1').waitFor();
    await page.locator('.dsa-notebook summary').click();
    assert.ok(await page.locator('.dsa-notebook details p').isVisible());
    await noOldLinks();
  }
  await go('/visualize'); await h1('Data Structures and Algorithms').waitFor(); await noOldLinks();
  for (const [old,next] of Object.entries({
    '/arena/decode':'/arena/solve','/decode/last-reading/editorial':'/arena/solve',
    '/arena/problems/decode-last-reading':'/arena/solve','/practice?view=debugging':'/learn',
    '/practice':'/arena/solve','/proof':'/visualize','/proof/demo':'/visualize',
    '/skill-passport':'/visualize','/sample-passport':'/visualize','/profile':'/profile/edit'
  })) {
    const response = await go(old); assert.equal(response.status(),200);
    assert.equal(new URL(page.url()).pathname,next);
  }
  await go('/arena/solve'); await h1('DSA Practice').waitFor();
  await page.getByRole('link',{name:/Array Sum/}).waitFor();
  await noOldLinks();
  assert.ok(await page.locator('.problem-row').count() > 0);
  await go('/arena/problems/decode-last-reading?view=laptop');
  assert.equal(new URL(page.url()).pathname,'/arena/problems/array-sum');
  await h1('Array Sum').first().waitFor();
  await page.getByRole('button',{name:'Open lid'}).click();
  await page.getByRole('button',{name:'Close lid'}).waitFor();
  await noOldLinks();
  await page.setViewportSize({width:390,height:844});
  await go('/learn?topic=arrays-strings'); await h1('Arrays, C strings & indexing').waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await go('/arena/solve'); await h1('DSA Practice').waitFor();
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  assert.ok(await page.getByRole('link',{name:'Learn',exact:true}).isVisible());
  await noOldLinks();
  assert.deepEqual(errors,[]);
  console.log('DSA smoke passed: homepage, profile menu, 16 lessons, legacy redirects, visualizer, practice, compiler and mobile.');
} finally { await browser.close(); }
