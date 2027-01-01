import {readFile} from 'node:fs/promises';

export const query = "WITH eligible AS ("+
 " SELECT s.id,s.user_id,s.language,s.code,"+
 " row_number() OVER (PARTITION BY s.user_id,s.language ORDER BY s.created_at DESC,s.id DESC) AS rn"+
 " FROM submissions s JOIN problems p ON p.id=s.problem_id LEFT JOIN contests c ON c.id=s.contest_id"+
 " WHERE p.slug=$1 AND ((c.slug=$2 AND $2<>'--practice') OR ($2='--practice' AND s.contest_id IS NULL))"+
 " AND s.custom_input IS NULL AND s.verdict='AC')"+
 " SELECT id,user_id,language,code FROM eligible WHERE rn=1 ORDER BY id LIMIT 201";

const reserved = new Set(('if else elif for while in range do switch case break continue return try except catch throw def class struct void int long float double bool char string vector map set list dict tuple static const auto unsigned public private import from as and or not true false True False None cin cout print input len main scanf printf include using namespace std').split(' '));

function windows(code, language) {
  const scan = /"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|[\p{L}_][\p{L}\p{N}_]*|\d+(?:\.\d+)?|==|!=|<=|>=|>>|<<|&&|\|\||\+\+|--|->|\S/uy;
  const skip = language==='python' ? /(?:\s+|#[^\n]*)/y : /(?:\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/)/y;
  const names = new Map(), tokens = [], result = new Set();
  for(let i=0;i<code.length;){
    skip.lastIndex=i;
    if(skip.test(code)){i=skip.lastIndex;continue}
    scan.lastIndex=i;
    let t=scan.exec(code)[0];
    i=scan.lastIndex;
    if(/^[\p{L}_]/u.test(t) && !reserved.has(t)){
      if(!names.has(t)) names.set(t,names.size);
      t='@'+names.get(t);
    }
    tokens.push(t);
    if(tokens.length>=12) result.add(JSON.stringify(tokens.slice(-12)));
  }
  return result;
}

export function review(rows, starter=''){
  if(rows.length>200) throw Error('Review exceeds 200 entries.');
  const base=new Map(), entries=[], matches=[];
  let bytes=0;
  for(const {id,user_id,language,code} of rows){
    bytes+=Buffer.byteLength(code);
    if(bytes>1500000) throw Error('Review exceeds 1.5 MB.');
    if(!base.has(language)) base.set(language,windows(starter,language));
    const parts=windows(code,language).difference(base.get(language));
    if(parts.size<40) continue;
    for(const other of entries){
      if(language!==other.language || user_id===other.user_id) continue;
      const total=parts.size+other.parts.size;
      if(2*Math.min(parts.size,other.parts.size)<0.85*total) continue;
      const shared=parts.intersection(other.parts).size;
      const score=2*shared/total;
      if(score>=0.85) matches.push({ids:[other.id,id],language,shared,percent:Math.round(score*1000)/10});
    }
    entries.push({id,user_id,language,parts});
  }
  return {notice:'Similarity requires human review. Common algorithms can match independently.',
    selected:rows.length,skippedShort:rows.length-entries.length,matches:matches.sort((a,b)=>b.percent-a.percent)};
}

if(import.meta.main){
  const [problem,scope,file]=process.argv.slice(2);
  if(!problem || !scope || !process.env.DATABASE_URL) throw Error('Set DATABASE_URL and supply problem slug and contest slug or --practice.');
  const starter=file?await readFile(file,'utf8'):'';
  const {Client}=await import('pg');
  const db=new Client({connectionString:process.env.DATABASE_URL,statement_timeout:30000});
  await db.connect();
  try{
    const {rows}=await db.query(query,[problem,scope]);
    console.log(JSON.stringify(review(rows,starter),null,2));
  }finally{await db.end()}
}
