import {makeScenario,nativeCase,matchesNative,nativeTask,scenarios} from './visual-scenarios.js';
import {activeTheme} from './theme.js';
import {classifyProgramPaste,PASTE_WARNING} from '/vendor/paste-guard.js';

let editorLoader;
function getMonaco(){
  if(editorLoader)return editorLoader;
  editorLoader=new Promise((resolve,reject)=>{
    function load(){
      if(!window.require?.config){reject(Error('The enhanced editor is unavailable.'));return;}
      window.require.config({paths:{vs:new URL('/vendor/monaco/vs',location.origin).href}});
      window.require(['vs/editor/editor.main'],()=>resolve(window.monaco),reject);
    }
    if(window.require?.config){load();return;}
    const script=document.createElement('script');script.src='/vendor/monaco/vs/loader.js';
    script.onload=load;script.onerror=reject;document.head.append(script);
  });
  return editorLoader;
}
const read=(key,fallback)=>{try{return localStorage.getItem(key)??fallback;}catch{return fallback;}};
const save=(key,value)=>{try{localStorage.setItem(key,value);}catch{}};
const key=(id,lang)=>'place-visual-native-'+lang+'-'+id;
const starter=lang=>lang==='cpp'
  ? '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    // Read the scenario from cin. Print the answer with cout.\n    \n    return 0;\n}\n'
  : '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    // Read the scenario with scanf. Print the answer with printf.\n    \n    return 0;\n}\n';
const fieldLabel={array:'Values',matrix:'Matrix rows (separate with semicolons)',graph:'Edges',expression:'Space-separated postfix tokens',pair:'n, k',size:'Input size n'};
const supportedCpp={arrays:'array-sum','binary-search':'binary-search',stack:'balanced-brackets',bfs:'shortest-path'};
const initialLang=()=>read('place-visual-native-language','cpp')==='c'?'c':'cpp';

export function mountTopicCode(root,t,visualArgs,{autoLoad=false,language:preferredLanguage,onLanguageChange}={}){
  const options=scenarios(t).map(item=>nativeCase(t,item));
  let language=preferredLanguage==='c'||preferredLanguage==='cpp'?preferredLanguage:initialLang(), selected=options[0], current=read(key(t.id,language),starter(language));
  let editor, changeListener, pasteListener, disposed=false, compiler, runner, cancelPending, sequence=0, saved=null, pending=false, lastSignal=-Infinity;
  root.innerHTML='<section class="vc-lab" aria-label="Topic code"><header class="vc-header"><div><span class="vw-kicker">PRACTICE</span><h2>Try it in code</h2><p data-task></p></div><label>Language <select data-language><option value="cpp">C++20</option><option value="c">C17</option></select></label></header><div class="vc-case-controls"><label>Scenario <select data-case></select></label><button type="button" data-visual>Use visual input</button></div><form class="vc-custom" hidden><label>'+fieldLabel[t.format]+'<input name="values" maxlength="350" required></label>'+(t.defaults[1]==null?'':'<label><span data-extra-label></span><input name="extra" maxlength="32" required></label>')+'<button type="submit">Load scenario</button></form><p class="vc-io" data-guide></p><div class="vc-contract"><section><h3>Standard input</h3><pre data-input></pre></section><section><h3>Expected output</h3><pre data-expected></pre></section></div><div class="vc-editor-box"><div class="vc-editor-label"><b>Solution</b><small>Draft saved on this browser</small></div><div data-monaco hidden></div><label class="vc-fallback"><span class="vw-sr">Solution code</span><textarea spellcheck="false" maxlength="16000"></textarea></label></div><div class="vc-run"><button type="button" data-run>Run scenario</button><button type="button" data-all>Check examples</button><button type="button" data-stop hidden>Stop</button></div><small>Runs in this browser. The first run downloads about 26 MB of compiler files.</small><p class="vc-notice" role="status" data-notice></p><div class="vc-results" data-results></div>'+(supportedCpp[t.id]?'<p class="vc-cpp"><a href="/arena/problems/'+supportedCpp[t.id]+'">Open related Arena problem →</a></p>':'')+'</section>';
  const $=selector=>root.querySelector(selector);
  const dropdown=$('[data-case]'), langMenu=$('[data-language]'), fallback=$('textarea'), host=$('[data-monaco]'), custom=$('.vc-custom');
  const note=msg=>{$('[data-notice]').textContent=msg;};
  $('[data-task]').textContent=nativeTask(t);
  if(t.extra)$('[data-extra-label]')?.append(document.createTextNode(t.extra));
  for(const [i,option] of options.entries())dropdown.add(new Option(option.label,String(i)));
  dropdown.add(new Option('My custom scenario','custom'));
  fallback.value=current;langMenu.value=language;
  function display(){
    $('[data-guide]').textContent=selected.guide;
    $('[data-input]').textContent=selected.stdin;
    $('[data-expected]').textContent=selected.stdout||'(empty output)';
  }
  function settle(active){
    $('[data-run]').disabled=active;$('[data-all]').disabled=active;
    $('[data-stop]').hidden=!active;
  }
  function stop(){
    sequence++;
    cancelPending?.();
    if(runner){runner.terminate();runner=null;}
    settle(false);
  }
  const deadCompiler=()=>{compiler?.terminate();compiler=null;};
  function request(worker,payload,ms,onAbort,error){
    return new Promise(resolve=>{
      const finish=value=>{
        clearTimeout(timer);
        worker.onmessage=null;worker.onerror=null;worker.onmessageerror=null;
        if(cancelPending===abort)cancelPending=null;
        resolve(value);
      };
      const abort=()=>{onAbort();finish({stopped:true});};
      const timer=setTimeout(()=>{onAbort();finish({error});},ms);
      cancelPending=abort;
      worker.onmessage=e=>finish(e.data);
      worker.onerror=()=>{onAbort();finish({error:'Could not start the browser compiler or runtime.'});};
      worker.onmessageerror=()=>{onAbort();finish({error:'Could not read the browser compiler or runtime result.'});};
      try{worker.postMessage(payload);}catch{onAbort();finish({error:'Could not send the program to the browser runtime.'});}
    });
  }
  function result(item,chosen){
    const passed=!item.error&&matchesNative(t,item.stdout??'',chosen);
    const node=document.createElement('section');
    node.className='vc-result';node.dataset.passed=String(passed);
    const title=document.createElement('h3');title.textContent=(passed?'✓ Pass · ':item.error?'! Error · ':'× Check output · ')+chosen.label;
    node.append(title);
    const pre=document.createElement('pre');
    pre.textContent=item.error??('Printed: '+(item.stdout?.trim()||'(nothing)')+(passed?'':'\nExpected: '+(chosen.stdout||'(empty)'))+(item.stderr?'\nStderr: '+item.stderr.trim():''));
    node.append(pre);
    $('[data-results]').append(node);
    return passed;
  }
  async function execute(runAll=false){
    stop();$('[data-results]').replaceChildren();
    const id=sequence;
    if(!current.trim()){note('Write your program with a main function first.');return;}
    if(current.length>16000){note('Use at most 16,000 characters of code.');return;}
    const chosen=runAll?options:[selected];
    settle(true);note(compiler?'Compiling…':'Loading compiler and compiling…');
    try{
      compiler??=new Worker('/vendor/topic-compiler-worker.js',{type:'module'});
      const compiled=await request(compiler,{language,code:current},65000,deadCompiler,'Compiler timed out. Retry once the toolchain has downloaded.');
      if(id!==sequence)return;
      if(compiled.error||!compiled.module){note('Compilation failed.');result({error:compiled.error??'No executable was produced.'},chosen[0]);return;}
      let passes=0;
      for(const item of chosen){
        note('Running '+item.label.toLowerCase()+'…');
        runner=new Worker('/vendor/topic-code-worker.js',{type:'module'});
        const response=await request(runner,{module:compiled.module,stdin:item.stdin},1700,()=>runner?.terminate(),'Time limit reached. Check loops and recursion.');
        if(id!==sequence)return;
        runner.terminate();runner=null;
        if(result(response,item))passes++;
      }
      if(compiled.warnings){
        const detail=document.createElement('details'), summary=document.createElement('summary'), warnings=document.createElement('pre');
        summary.textContent='Compiler warnings';warnings.textContent=compiled.warnings;detail.append(summary,warnings);
        $('[data-results]').append(detail);
      }
      note(passes+' of '+chosen.length+' '+(chosen.length===1?'scenario':'scenarios')+' passed.');
    }catch{
      if(id===sequence)note('Code execution is not available in this browser.');
    }finally{
      if(id===sequence){runner?.terminate();runner=null;settle(false);}
    }
  }
  function setCustom(args){
    selected=nativeCase(t,makeScenario(t,args));
    dropdown.value='custom';custom.hidden=false;
    custom.elements.namedItem('values').value=args[0];
    if(custom.elements.namedItem('extra'))custom.elements.namedItem('extra').value=args[1]??'';
    display();$('[data-results]').replaceChildren();note('');
  }
  dropdown.onchange=()=>{
    stop();
    if(dropdown.value==='custom'){setCustom(saved??selected.args);return;}
    custom.hidden=true;selected=options[Number(dropdown.value)];display();$('[data-results]').replaceChildren();note('');
  };
  langMenu.onchange=()=>{
    stop();save(key(t.id,language),editor?.getValue()??fallback.value);
    language=langMenu.value==='c'?'c':'cpp';
    save('place-visual-native-language',language);
    onLanguageChange?.(language);
    current=read(key(t.id,language),starter(language));
    fallback.value=current;
    if(editor){window.monaco.editor.setModelLanguage(editor.getModel(),language);editor.setValue(current);}
    $('[data-results]').replaceChildren();note('');
  };
  custom.onsubmit=e=>{
    e.preventDefault();stop();
    try{
      const args=[custom.elements.namedItem('values').value,custom.elements.namedItem('extra')?.value??null];
      setCustom(args);saved=args;
    }catch(err){note(err.message);}
  };
  $('[data-visual]').onclick=()=>{stop();try{setCustom(visualArgs);saved=[...visualArgs];}catch(err){note(err.message);}};
  $('[data-run]').onclick=()=>void execute();
  $('[data-all]').onclick=()=>void execute(true);
  $('[data-stop]').onclick=()=>{stop();note('Run stopped.');};
  function change(code){current=code;save(key(t.id,language),code);}
  function signal(metadata){
    note(PASTE_WARNING);
    if(performance.now()-lastSignal<15000)return;
    lastSignal=performance.now();
    void fetch('/api/editor-integrity/paste',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(metadata)}).catch(()=>{});
  }
  function capturePaste(e){
    const metadata=classifyProgramPaste(e.clipboardData?.getData('text/plain'),language);
    if(!metadata)return;
    e.preventDefault();e.stopPropagation();signal(metadata);
  }
  root.addEventListener('paste',capturePaste,true);
  fallback.oninput=()=>change(fallback.value);
  const theme=()=>window.monaco?.editor.setTheme(activeTheme()==='dark'?'vs-dark':'vs');
  window.addEventListener('place-theme',theme);
  if(autoLoad){
    const matching=options.findIndex(o=>String(o.args)===String(visualArgs));
    if(matching>=0){selected=options[matching];dropdown.value=String(matching);display();}
    else {try{setCustom(visualArgs);}catch{display();}}
  }else display();
  getMonaco().then(monaco=>{
    if(disposed)return;
    host.hidden=false;fallback.parentElement.hidden=true;
    editor=monaco.editor.create(host,{
      value:current,language,theme:activeTheme()==='dark'?'vs-dark':'vs',ariaLabel:'Solution code',
      automaticLayout:true,minimap:{enabled:false},lineHeight:23,fontSize:14,scrollBeyondLastLine:false,wordWrap:'on',
      accessibilitySupport:'auto',padding:{top:10,bottom:10},tabSize:4,
    });
    changeListener=editor.onDidChangeModelContent(()=>{
      if(pending)return;pending=true;
      queueMicrotask(()=>{pending=false;if(!disposed&&editor.getValue()!==current)change(editor.getValue());});
    });
    pasteListener=editor.onDidPaste(event=>{
      const model=editor.getModel();
      const metadata=classifyProgramPaste(model?.getValueInRange(event.range),language);
      if(!metadata)return;
      if(model.getValue()!==current)editor.setValue(current);
      signal(metadata);
    });
  }).catch(()=>{});
  return ()=>{
    disposed=true;stop();deadCompiler();
    root.removeEventListener('paste',capturePaste,true);window.removeEventListener('place-theme',theme);
    changeListener?.dispose();pasteListener?.dispose();
    if(editor){const model=editor.getModel();editor.dispose();model?.dispose();}
  };
}

