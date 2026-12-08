export const PASTE_WARNING = 'Full-program paste blocked. Type your own solution or paste only a small snippet.'
const languages = new Set(['c','cpp','python'])
const maxSample = 100_000
const large = 1_000_000
const rules = new Set(['native-main','python-entry','python-io'])
const keys = new Set(['version','language','characters','lines','signal'])

function facts(raw, language) {
  if (typeof raw !== 'string' || !languages.has(language)) return null;
  const sample = raw.slice(0,maxSample);
  // Keep newlines and braces outside literals; comments and quoted code aren't programs.
  const blank = value => value.replace(/[^\r\n]/g,' ');
  const tokens = language === 'python'
    ? /(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\\r\n]|\\.)*"|'(?:[^'\\\r\n]|\\.)*'|#[^\r\n]*)/g
    : /("(?:[^"\\\r\n]|\\.)*"|'(?:[^'\\\r\n]|\\.)*'|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/)/g;
  let hasEntry = false;
  const shape = sample.replace(tokens,(match,index)=>{
    if(language === 'python' && (match==='"__main__"' || match==="'__main__'")){
      const prior=sample.slice(sample.lastIndexOf('\n',index-1)+1,index);
      const next=sample.slice(index+match.length,index+match.length+16);
      if(/^\s*if\s+__name__\s*==\s*$/.test(prior)&&/^\s*:/.test(next))hasEntry=true;
    }
    return blank(match);
  });
  const lines = shape.split(/\r?\n/).filter(line=>line.trim());
  const meaningful = lines.length;
  let signal = null;
  if (language === 'python') {
    if(hasEntry && meaningful >= 2)signal='python-entry';
    else {
      const input = /\binput\s*\(|\b(?:sys\.)?stdin\s*\.\s*(?:read|readline|readlines)\b/.test(shape);
      const output = /\bprint\s*\(|\b(?:sys\.)?stdout\s*\.\s*write\b/.test(shape);
      const top = lines.filter(line=>/^\S/.test(line)).join('\n');
      const topIO = /\b(?:input|print)\s*\(|\b(?:stdin|stdout)\s*\./.test(top);
      const invokesFunction = [...shape.matchAll(/(?:^|\n)[ \t]*(?:async +)?def\s+([a-zA-Z_]\w*)\s*\(/g)]
        .some(([,name])=>new RegExp('(?:^|\n)'+name+'\\s*\\(').test(top));
      if(input && output && meaningful>=2 && (topIO||invokesFunction))signal='python-io';
    }
  } else {
    const main = /\b(?:int|signed(?:\s+int)?|auto|void)\s+main\s*\([^()]{0,300}\)\s*(?:->\s*int\s*)?\{/.exec(shape);
    if(main){
      let depth=1;
      for(let i=main.index+main[0].length;i<shape.length;i++){
        if(shape[i]==='{')depth++;
        if(shape[i]==='}'&&--depth===0){signal='native-main';break;}
      }
    }
  }
  return signal ? {
    version:1,language,characters:Math.min(raw.length,large),lines:meaningful,signal
  } : null;
}

export function classifyProgramPaste(text, language) {
  return facts(text, language);
}

export function reviewPasteMetadata(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) ||
      Object.keys(payload).length!==keys.size || Object.keys(payload).some(key=>!keys.has(key)) ||
      payload.version !== 1 || !languages.has(payload.language) || !rules.has(payload.signal) ||
      !Number.isInteger(payload.characters) || payload.characters<12 || payload.characters>large ||
      !Number.isInteger(payload.lines) || payload.lines<1 || payload.lines>maxSample || payload.lines>payload.characters) return null;
  if ((payload.language==='python') !== payload.signal.startsWith('python-')) return null;
  if (payload.language==='python'&&payload.lines<2) return null;
  // This is a client-reported signal, not a plagiarism verdict or a trusted submission record.
  return {detected:true,warning:PASTE_WARNING};
}
