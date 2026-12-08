import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {chooseTheme} from './theme-test-helpers.mjs';
import {lookup} from '../assets/visual-registry.js';
import {trace} from '../assets/visual-engine.js';
import {graphAdjacency} from '../assets/visual-formats.js';

const origin=process.env.BASE_URL??'http://127.0.0.1:4173';
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
try{
  for(const width of [1440,390]){
    const p=await browser.newPage({viewport:{width,height:960},isMobile:width===390,hasTouch:width===390,reducedMotion:width===390?'reduce':'no-preference'});
    p.on('pageerror',e=>errors.push(e.message));
    const click=name=>p.getByRole('button',{name,exact:true}).click();
    const pick=id=>p.locator('button[data-action=diagram-format][data-value="'+id+'"]').click();
    const open=id=>p.goto(origin+'/visualize?topic='+id+'&mode=generate');
    const preview=p.locator('.vw-draft [data-format]');
    const scene=p.locator('.vw-scene [data-format]');
    const args=()=>p.locator('.vw-draft-input dd').allTextContents();
    const layout=(node,id)=>node.and(p.locator('[data-format="'+id+'"]')).waitFor();
    const noOverflow=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);

    await open('insertion');
    await p.locator('[data-generate]').waitFor();
    assert.equal(await p.locator('[data-value=auto]').getAttribute('aria-pressed'),'true');
    await click('Generate preview');
    await layout(preview,'blocks');
    const animation=await preview.locator('[data-build=shape]').first().evaluate(n=>getComputedStyle(n).animationName);
    assert.equal(animation,width===390?'none':'vwDrawStructure');
    const original=await args();
    assert.equal(await preview.locator('.vw-tile').count(),original[0].split(',').length);
    await click('Remix layout');await layout(preview,'bars');assert.deepEqual(await args(),original);
    await click('Remix layout');await layout(preview,'changes');assert.deepEqual(await args(),original);
    await click('Generate another example');
    await layout(preview,'blocks');assert.notDeepEqual(await args(),original);
    await pick('changes');await layout(preview,'changes');
    const before=await preview.locator('.vw-diff-row').first().locator('.vw-tile b').allTextContents();
    await click('Play this example');await layout(scene,'changes');
    assert.deepEqual(await scene.locator('.vw-diff-row').first().locator('.vw-tile b').allTextContents(),before);
    assert.match(await p.locator('.vw-chip').textContent(),/Ready/);
    await click('Options');
    await click('Last step');
    const final=(await scene.locator('.vw-diff-row').last().locator('.vw-tile b').allTextContents()).map(Number);
    assert.deepEqual(final,before.map(Number).toSorted((a,b)=>a-b));
    await noOverflow();

    await open('inorder');
    assert.equal(await p.locator('[data-action=diagram-format][data-value=bars]').count(),0);
    await pick('sideways');await click('Generate preview');await layout(preview,'sideways');
    const treeArgs=await args();
    const sides=await preview.locator('svg.vw-structure circle').evaluateAll(ns=>ns.slice(0,2).map(n=>[Number(n.getAttribute('cx')),Number(n.getAttribute('cy'))]));
    assert.ok(sides[1][0]>sides[0][0]);
    await click('Remix layout');await layout(preview,'calls');assert.deepEqual(await args(),treeArgs);
    await click('Play this example');await layout(scene,'calls');
    assert.match(await scene.locator('.vw-call-layout aside').textContent(),/No calls yet/);
    await click('Next step');
    assert.equal(await scene.locator('.vw-call-layout [data-top=true] b').textContent(),treeArgs[0].split(',')[0].trim());
    await click('Previous step');
    assert.equal(await scene.locator('.vw-call-layout li').count(),0);
    await noOverflow();

    await open('dijkstra');
    await p.locator('[name=request]').fill('Show Dijkstra on a weighted graph with 6 vertices');
    await pick('nodes');await click('Generate preview');await layout(preview,'nodes');
    const source=await args();
    assert.equal(await preview.locator('svg.vw-structure circle').count(),6);
    await click('Remix layout');await layout(preview,'layers');assert.deepEqual(await args(),source);
    assert.equal(await preview.locator('.vw-format-note').textContent(),'Columns show hops from the start, not weighted distance.');
    await click('Remix layout');await layout(preview,'adjacency');assert.deepEqual(await args(),source);
    const t=lookup('dijkstra');
    const expected=graphAdjacency(trace(t.run,t.parse(...source))[0]).flat().map(cell=>cell.length?cell.join(' / '):'—');
    assert.deepEqual(await preview.locator('td').allTextContents(),expected);
    await click('Play this example');await layout(scene,'adjacency');
    assert.deepEqual(await scene.locator('td').allTextContents(),expected);
    await click('Next step');assert.equal(await scene.locator('td').count(),36);
    await chooseTheme(p,'dark');await noOverflow();

    await open('circular-queue');
    await pick('ring');await click('Generate preview');await layout(preview,'ring');
    const [,capacity]=await args();assert.equal(await preview.locator('.vw-ring-node').count(),Number(capacity));
    await click('Play this example');await layout(scene,'ring');await click('Next step');
    assert.match(await scene.locator('svg').getAttribute('aria-label'),/next write/);
    await open('space-complexity');
    await pick('slots');await click('Generate preview');await layout(preview,'slots');
    assert.match(await preview.textContent(),/Input not counted/);
    await click('Remix layout');await layout(preview,'counts');
    await click('Remix layout');await layout(preview,'curves');
    assert.equal(await preview.locator('polyline').count(),2);
    await noOverflow();
    await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Diagram formats verified: different layouts, exact inputs and preview/playback parity for sorting, trees, weighted graphs, buffers and space models on desktop/mobile.');
}finally{await browser.close();}

