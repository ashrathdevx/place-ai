import { build } from 'esbuild';
import { cp,mkdir,rm } from 'node:fs/promises';

await rm('generated',{recursive:true,force:true});
await mkdir('generated/monaco',{recursive:true});
await cp('node_modules/monaco-editor/min/vs','generated/monaco/vs',{recursive:true});
await build({
  entryPoints:{'home-streak':'components/ui/home-streak-entry.jsx','pendulum-wave':'components/ui/pendulum-wave-entry.jsx','auth-switch':'components/ui/auth-switch.tsx','animated-text':'components/ui/animated-text.tsx','embossed-search':'components/ui/embossed-search-entry.jsx','warp-background':'components/ui/warp-background-entry.jsx','card-carousel':'components/ui/card-carousel-entry.jsx','page-loader':'components/ui/page-loader-entry.jsx',arena:'arena/src.jsx','paste-guard':'arena/paste-guard.js',pipeline:'arena/pipeline.js',typography:'arena/typography.css','logo-intro':'components/ui/place-intro.jsx','profile-dropdown':'components/ui/profile-dropdown-entry.jsx','sky-toggle':'components/ui/sky-toggle-entry.jsx'},bundle:true,format:'esm',target:['es2022'],splitting:true,
  entryNames:'[name]',chunkNames:'chunks/[name]-[hash]',assetNames:'fonts/[name]-[hash]',
  outdir:'generated',minify:true,jsx:'automatic',loader:{'.woff2':'file','.woff':'file','.svg':'dataurl'},
  external: ['/assets/practice-description-brownil.ttf', '/assets/practice-title-superia-bold.ttf', '/assets/compiler-title-kelvinch-italic.ttf', '/assets/practice-problems-merom-sans-bold.ttf'],
  define:{'process.env.NODE_ENV':'"production"'},
});
