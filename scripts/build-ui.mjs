import { build } from 'esbuild';
import { cp,mkdir } from 'node:fs/promises';
import './build-browser-clang.mjs';

await mkdir('generated/monaco',{recursive:true});
await cp('node_modules/monaco-editor/min/vs','generated/monaco/vs',{recursive:true});
await build({
  entryPoints:{arena:'arena/src.jsx','topic-code-worker':'arena/topic-code-worker.js','topic-compiler-worker':'arena/topic-compiler-worker.js','paste-guard':'arena/paste-guard.js',pipeline:'arena/pipeline.js',typography:'arena/typography.css','logo-intro':'components/ui/place-intro.jsx','profile-dropdown':'components/ui/profile-dropdown-entry.jsx','sky-toggle':'components/ui/sky-toggle-entry.jsx'},bundle:true,format:'esm',target:['es2022'],splitting:true,
  external:['/vendor/clang-22.0.0-git20695-13/bundle.js?transport=parts-v1'],entryNames:'[name]',chunkNames:'chunks/[name]-[hash]',assetNames:'fonts/[name]-[hash]',
  outdir:'generated',minify:true,jsx:'automatic',loader:{'.woff2':'file','.woff':'file','.svg':'dataurl'},
  define:{'process.env.NODE_ENV':'"production"'},
});
