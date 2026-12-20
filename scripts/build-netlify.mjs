import { cp,mkdir,readFile,rm,writeFile } from 'node:fs/promises'
import { join,dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { bank } from '../judge/problems.mjs'
import { publicProblem,publicSummary } from '../judge/public-catalog.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const out=join(root,'netlify-dist')
const from=(file)=>join(root,file)
const put=async (file,data)=>{
  const path=join(out,file)
  await mkdir(dirname(path),{recursive:true})
  await writeFile(path,data)
}
const copy=async (source,target=source)=>{
  const path=join(out,target)
  await mkdir(dirname(path),{recursive:true})
  await cp(from(source),path,{recursive:true})
}
const json=(file,value)=>put(file,JSON.stringify(value)+'\n')

// Export only browser assets and the public practice catalog. No judge, source archive,
// environment files, test fixtures, server credentials, or student data enter this directory.
await rm(out,{recursive:true,force:true})
await mkdir(out,{recursive:true})
await copy('homepage-template/dist/index.html','index.html')
await copy('homepage-template/dist/assets','home/assets')
await copy('generated','vendor')
await copy('index.html','_pages/site.html')
await copy('arena/index.html','_pages/arena.html')
for(const file of [
  'absortile-bold.ttf','cagliostro-regular.ttf','compiler-title-kelvinch-italic.ttf','minipax-regular.woff2','plata-sans-bold.ttf','plata-sans-regular.ttf','plata-sans-semibold.ttf','practice-description-brownil.ttf','practice-problems-merom-sans-bold.ttf','practice-title-mckitrick.woff2','practice-title-superia-bold.ttf','visualizer-card-constructium.ttf','visualizer-label-saigon-sans-semibold.ttf','visualizer-title-lemon.ttf',
  'logic-universe.js','app.js','dsa-notes.js','visual-engine.js','visual-bfs.js','visual-language.js','visual-lessons.js','visual-foundations.js','visual-code.js','visual-scenarios.js','visual-registry.js','visual-workspace.js','visual-generator.js','visual-formats.js','viz-style-midnight.png','viz-style-blueprint.png','viz-style-notebook.png','viz-style-arcade.png','visual-workspace.css','mascot.js','knot-scene.js','mascot.css','sort-preview.js',
  'binary-round.js','binary-replay.js','data.js','placement.js','placement-data.js','placement.css',
  'site.css','glass-navigation.css','glass-navigation.js','glass-home.js','tokens.css','theme.js',
  'page-loader-start.js','page-loader.css','profile-menu.js','profile-menu.css','sky-toggle.css','profile-settings.js','mark.svg','place-ai-logo.png','node-icon.svg','node-brand.css','node-wordmark.png','node-wordmark-dark.png','node-home.css','node-home-maple.jpg','node-login.css','place-typography.css'
]) await copy('assets/'+file)
try{await copy('assets/knot-intro.mp3')}catch(error){if(error.code!=='ENOENT')throw error}

const practice=bank.filter(problem=>problem.kind!=='decode')
const retired=bank.filter(problem=>problem.kind==='decode')
await json('_data/problems.json',practice.map(problem=>({...publicSummary(problem),solved:null})))
await json('_data/contests.json',[])
await json('_data/roles.json',{connected:[],roles:[]})
await json('_data/unavailable.json',{error:'This preview does not run or grade submitted code.'})
for(const problem of practice){
  if(!/^[a-z0-9-]+$/.test(problem.slug))throw Error('Invalid public slug')
  const data=publicProblem(problem)
  if('starter' in data || 'starters' in data)throw Error('A repair problem entered the public build')
  await json('_data/problems/'+problem.slug+'.json',{...data,offline:true})
}

const redirects=[
  '/landing /index.html 200',
  ...['home','login','visualize','learn','placements','marketplace','profile/edit'].map(route=>'/'+route+' /_pages/site.html 200'),
  '/profile /profile/edit 302',
  ...['proof','proof/demo','skill-passport','passport','sample-passport','sample-skill-passport'].map(route=>'/'+route+' /visualize 302'),
  '/practice view=debugging /learn 302',
  '/practice /arena/solve 302',
  '/arena/decode /arena/solve 302',
  '/decode /arena/solve 302',
  '/decode/* /arena/solve 302',
  ...retired.flatMap(({slug})=>[
    '/arena/problems/'+slug+' view=laptop /arena/problems/array-sum?view=laptop 302',
    '/arena/problems/'+slug+' /arena/solve 302',
    '/arena/problems/'+slug+'/editorial /arena/solve 302',
  ]),
  ...['arena','arena/solve','arena/contests'].map(route=>'/'+route+' /_pages/arena.html 200'),
  ...practice.flatMap(({slug})=>[
    '/arena/problems/'+slug+' /_pages/arena.html 200',
    '/arena/problems/'+slug+'/editorial /_pages/arena.html 200',
    '/api/problems/'+slug+' /_data/problems/'+slug+'.json 200',
  ]),
  '/api/problems /_data/problems.json 200',
  '/api/contests /_data/contests.json 200',
  '/api/placement/roles /_data/roles.json 200',
  '/api/editor-integrity/paste /.netlify/functions/editor-integrity-paste 200',
  '/api/* /_data/unavailable.json 404',
  '/arena/problems/* /_pages/arena.html 404',
]
await put('_redirects',redirects.join('\n')+'\n')
await put('_headers',[
  '/*',
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: same-origin',
  "  Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://kedhar-components.pages.dev; font-src 'self' data:; worker-src 'self' blob:; script-src 'self' 'unsafe-eval'; frame-ancestors 'none'; base-uri 'self'",
  '/home/assets/*',
  '  Cache-Control: public, max-age=31536000, immutable',
].join('\n')+'\n')
const homepage=await readFile(join(out,'index.html'),'utf8')
if(!homepage.includes('/home/assets/'))throw Error('Build the homepage with --base=/home/')
for(const asset of ['vendor/arena.js','vendor/arena.css','vendor/paste-guard.js','vendor/monaco/vs/loader.js','vendor/logo-intro.css']){
  await readFile(join(out,asset))
}
console.log('Netlify static preview built with '+practice.length+' practice problems; no code judge or database.')
