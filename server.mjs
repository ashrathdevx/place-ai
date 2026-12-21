import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { PASTE_SIGNAL_PATH, reviewPasteRequest } from './integrity/paste-request.mjs';
import { readFile } from 'node:fs/promises';
import { catalogBySlug, fallbackCatalog } from './judge/public-catalog.mjs';
import { handlePlacementFeed } from './placement-feed.mjs';
import { handleEvidence } from './evidence/connectors.mjs';

const pages = new Set(['/home', '/login', '/visualize', '/learn', '/placements', '/marketplace', '/profile', '/profile/edit']);
const assets = new Map([
  ['/assets/app.js', 'text/javascript'],
  ['/assets/page-loader-start.js', 'text/javascript'],
  ['/assets/page-loader.css', 'text/css'],
  ['/assets/dsa-notes.js', 'text/javascript'],
  ['/assets/visual-language.js', 'text/javascript'],
  ['/assets/visual-bfs.js', 'text/javascript'],
  ['/assets/visual-engine.js', 'text/javascript'],
  ['/assets/visual-lessons.js', 'text/javascript'],
  ['/assets/visual-foundations.js', 'text/javascript'],
  ['/assets/visual-generator.js', 'text/javascript'],
  ['/assets/visual-formats.js', 'text/javascript'],
  ['/assets/viz-style-midnight.png', 'image/png'],
  ['/assets/viz-style-blueprint.png', 'image/png'],
  ['/assets/viz-style-notebook.png', 'image/png'],
  ['/assets/viz-style-arcade.png', 'image/png'],
  ['/assets/visual-scenarios.js', 'text/javascript'],
  ['/assets/visual-code.js', 'text/javascript'],
  ['/assets/visual-registry.js', 'text/javascript'],
  ['/assets/visual-workspace.js', 'text/javascript'],
  ['/assets/visual-workspace.css', 'text/css'],
  ['/assets/visualizer-title-lemon.ttf', 'font/ttf'],
  ['/assets/practice-description-brownil.ttf', 'font/ttf'],
  ['/assets/practice-title-superia-bold.ttf', 'font/ttf'],
  ['/assets/compiler-title-kelvinch-italic.ttf', 'font/ttf'],
  ['/assets/practice-problems-merom-sans-bold.ttf', 'font/ttf'],
  ['/assets/practice-title-superia-ofl.txt', 'text/plain'],
  ['/assets/practice-description-brownil-license.txt', 'text/plain'],
  ['/assets/visualizer-label-saigon-sans-semibold.ttf', 'font/ttf'],
  ['/assets/visualizer-card-constructium.ttf', 'font/ttf'],
  ['/assets/visualizer-card-constructium-ofl.txt', 'text/plain'],
  ['/assets/mascot.js', 'text/javascript'],
  ['/assets/knot-scene.js', 'text/javascript'],
  ['/assets/mascot.css', 'text/css'],
  ['/assets/sort-preview.js', 'text/javascript'],
  ['/assets/binary-round.js', 'text/javascript'],
  ['/assets/binary-replay.js', 'text/javascript'],
  ['/assets/knot-intro.mp3', 'audio/mpeg'],
  ['/assets/data.js', 'text/javascript'],
  ['/assets/placement.js', 'text/javascript'],
  ['/assets/placement-data.js', 'text/javascript'],
  ['/assets/placement.css', 'text/css'],
  ['/assets/site.css', 'text/css'],
  ['/assets/glass-navigation.css', 'text/css'],
  ['/assets/glass-navigation.js', 'text/javascript'],
  ['/assets/glass-home.js', 'text/javascript'],
  ['/assets/tokens.css', 'text/css'],
  ['/assets/place-typography.css', 'text/css'],
  ['/assets/absortile-bold.ttf', 'font/ttf'],
  ['/assets/absortile-license.txt', 'text/plain'],
  ['/assets/cagliostro-regular.ttf', 'font/ttf'],
  ['/assets/cagliostro-ofl.txt', 'text/plain'],
  ['/assets/minipax-regular.woff2', 'font/woff2'],
  ['/assets/minipax-ofl.txt', 'text/plain'],
  ['/assets/plata-sans-regular.ttf', 'font/ttf'],
  ['/assets/plata-sans-semibold.ttf', 'font/ttf'],
  ['/assets/plata-sans-bold.ttf', 'font/ttf'],
  ['/assets/plata-sans-ofl.txt', 'text/plain'],
  ['/assets/theme.js', 'text/javascript'],
  ['/assets/profile.js', 'text/javascript'],
  ['/assets/live-progress.js', 'text/javascript'],
  ['/assets/study-plan.js', 'text/javascript'],
  ['/assets/practice-state.js', 'text/javascript'],
  ['/assets/profile-menu.js', 'text/javascript'],
  ['/assets/profile-menu.css', 'text/css'],
  ['/assets/sky-toggle.css', 'text/css'],
  ['/assets/profile-settings.js', 'text/javascript'],
  ['/assets/learning-universe.js', 'text/javascript'],
  ['/assets/universe-dashboard.js', 'text/javascript'],
  ['/assets/universe-dashboard.css', 'text/css'],
  ['/assets/save-example-ui.js', 'text/javascript'],
  ['/assets/mark.svg', 'image/svg+xml'],
  ['/assets/place-ai-logo.png', 'image/png'],
  ['/assets/node-icon.svg', 'image/svg+xml'],
  ['/assets/node-brand.css', 'text/css'],
  ['/assets/node-home.css', 'text/css'],
  ['/assets/home-daily.js', 'text/javascript'],
  ['/assets/node-home-maple.jpg', 'image/jpeg'],
  ['/assets/node-login.css', 'text/css'],
  ['/assets/node-wordmark.png', 'image/png'],
  ['/assets/node-wordmark-dark.png', 'image/png'],
  ['/assets/qr.js', 'text/javascript'],
]);
const studioFiles = new Map([['/logic-studio','logic-studio/index.html'],['/logic-studio/index.html','logic-studio/index.html'],...['style.css','engine.js','renderer.js','interpreter.js','coach.js','app.js','integration.js','guide.html'].map(name=>['/logic-studio/'+name,'logic-studio/'+name])]);
const port = Number(process.env.PORT ?? 4173);
const host = process.env.HOST ?? '127.0.0.1';
const api = process.env.DATABASE_URL ? await import('./judge/api.mjs') : null;
const arenaPage = /^\/arena(?:\/(?:decode|solve|contests)|\/problems\/[^/]+(?:\/editorial)?|\/contests\/[a-z0-9-]+)?$/;
const vendorPath = /^\/vendor\/[a-zA-Z0-9_@.-]+(?:\/[a-zA-Z0-9_@.-]+)*$/;
const types = { js:'text/javascript',css:'text/css',woff2:'font/woff2',ttf:'font/ttf',json:'application/json',gz:'application/gzip',txt:'text/plain' };

createServer(async (req, res) => {
  const path = (req.url ?? '/').split('?')[0].replace(/\/$/, '') || '/';
  if(path===PASTE_SIGNAL_PATH){
    let result;
    try{
      const forwarded=req.headers['x-forwarded-proto'];
      const protocol=forwarded==='https'||req.socket.encrypted?'https':'http';
      const headers=new Headers();
      for(const [name,value] of Object.entries(req.headers))if(typeof value==='string')headers.set(name,value);
      const init={method:req.method,headers};
      if(req.method==='POST')Object.assign(init,{body:Readable.toWeb(req),duplex:'half'});
      result=await reviewPasteRequest(new Request(protocol+'://'+(req.headers.host||'localhost')+PASTE_SIGNAL_PATH,init));
    }catch{
      result=Response.json({error:'Invalid request.'},{status:400});
    }
    res.writeHead(result.status,Object.fromEntries(result.headers));
    return res.end(await result.text());
  }
  const homeBundle = path.match(/^\/home\/assets\/([A-Za-z0-9_-]+\.(?:js|css|woff2))$/)?.[1];
  if (path === '/' || path === '/landing' || homeBundle) {
    const asset = homeBundle ? 'assets/' + homeBundle : 'index.html';
    try {
      const body = await readFile(new URL('homepage-template/dist/' + asset, import.meta.url));
      res.writeHead(200, {
        'Content-Type': (homeBundle ? types[homeBundle.split('.').pop()] : 'text/html') + '; charset=utf-8',
        'Cache-Control': homeBundle ? 'public, max-age=31536000, immutable' : 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://kedhar-components.pages.dev; font-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      });
      return res.end(body);
    } catch {
      res.writeHead(homeBundle ? 404 : 503, {'Content-Type':'text/plain; charset=utf-8'});
      return res.end(homeBundle ? 'Homepage asset not found' : 'Homepage template has not been built. See docs/DSA-ARCADE.md.');
    }
  }
  if (path === '/api/placement/roles') return handlePlacementFeed(req,res);
  if (path.startsWith('/api/evidence/') && path !== '/api/evidence/arena') return handleEvidence(req,res,path);
  if (path === '/api/runner/health' && !api) {
    res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    return res.end(JSON.stringify({available:false,apiAvailable:false,workerAvailable:false,dockerAvailable:false,judgeImageAvailable:false,architecture:null}));
  }
  if (path.startsWith('/api/')) {
    if (api) return api.handle(req,res,path);
    const fallback = req.method === 'GET' ? fallbackCatalog(path,new URL(req.url,'http://localhost').searchParams) : undefined;
    if (fallback !== undefined) {
      res.writeHead(fallback ? 200 : 404, {'Content-Type':'application/json','Cache-Control':'no-store'});
      return res.end(JSON.stringify(fallback ?? {error:'Problem not found.'}));
    }
    res.writeHead(503, { 'Content-Type':'application/json' });
    return res.end(JSON.stringify({error:'Start Docker Compose to connect the coding arena and judge.'}));
  }
  // Keep legacy bookmarks useful without serving retired feature pages.
  let replacement;
  if (['/proof','/proof/demo','/skill-passport','/passport','/sample-passport','/sample-skill-passport'].includes(path)) {
    replacement = path === '/passport' || path === '/skill-passport' ? '/profile?tab=passport' : '/visualize';
  } else if (path === '/practice') {
    replacement = new URL(req.url,'http://localhost').searchParams.get('view') === 'debugging' ? '/learn' : '/arena/solve';
  } else if (path === '/arena/decode' || /^\/decode(?:\/|$)/.test(path) || /^\/arena\/problems\/decode-/.test(path)) {
    replacement = new URL(req.url,'http://localhost').searchParams.get('view') === 'laptop'
      ? '/arena/problems/array-sum?view=laptop' : '/arena/solve';
  }
  if (replacement) {
    res.writeHead(302,{Location:replacement,'Cache-Control':'no-store'});
    return res.end();
  }
  const arena = arenaPage.test(path);
  const challenge = path.match(/^\/arena\/problems\/([^/]+)/)?.[1];
  const missing = challenge && !catalogBySlug.has(challenge);
  const parts = path.split('/');
  const vendor = vendorPath.test(path) && !parts.some(part => part === '.' || part === '..');
  const studio = studioFiles.get(path);
  const file = studio ?? (arena ? 'arena/index.html' : pages.has(path) ? 'index.html' : assets.has(path) ? path.slice(1) : vendor ? 'generated' + path.slice(7) : null);
  if (!file) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Page not found');
    return;
  }
  try {
    const data = await readFile(new URL(file, import.meta.url));
    res.writeHead(missing ? 404 : 200, {
      'Content-Type': (assets.get(path) ?? (studio ? (types[studio.split('.').pop()] ?? 'text/html') : vendor ? types[path.split('.').pop()] ?? 'application/octet-stream' : 'text/html')) + '; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
      'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; worker-src 'self' blob:; script-src 'self' 'unsafe-eval'; frame-ancestors 'none'; base-uri 'self'",

    });
    res.end(data);
  } catch {
    res.writeHead(vendor || (path === '/assets/knot-intro.mp3') ? 404 : 500);
    res.end('Could not read the requested file');
  }
}).listen(port, host, () => console.log(`Node → http://127.0.0.1:${port}`));
