import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {query,review} from '../integrity/similarity.mjs';
const code=Array.from({length:20},(_,i)=>'total += values['+i+'] * 3;').join('\n');
const pair=(second,language='cpp')=>[code,second].map((code,i)=>({id:i,user_id:'student'+i,code,language}));
test('renames, formatting and comments, no source or identity in report',()=>{
 for(const lang of ['c','cpp','python']){
  const result=review(pair((lang==='python'?'# note\n':'/* note */ // note\n')+code.replaceAll('total','sum').replaceAll(' ','  '),lang));
  assert.equal(result.matches[0].percent,100);
  assert.doesNotMatch(JSON.stringify(result),/student|values/);
 }
});
test('exclude template, short, unrelated, same author and different languages',()=>{
 assert.equal(review(pair(code),code).skippedShort,2);
 assert.equal(review(pair('return 1;')).skippedShort,1);
 assert.equal(review(pair(code.replaceAll('*','/'))).matches.length,0);
 for(const update of [{language:'python'},{user_id:'student0'}]){
  const rows=pair(code);Object.assign(rows[1],update);assert.equal(review(rows).matches.length,0);
 }
 assert.throws(()=>review(Array(201)));
});
test('practice, contest, custom input, latest accepted and problem boundaries',()=>{
 const db=new DatabaseSync(':memory:');
 db.exec("CREATE TABLE problems(id,slug);INSERT INTO problems VALUES(1,'sum'),(2,'other');CREATE TABLE contests(id,slug);INSERT INTO contests VALUES(1,'round');CREATE TABLE submissions(id,user_id,language,code,created_at,problem_id,contest_id,custom_input,verdict);");
 for(const [id,p,c,input,v] of [[1,1,null],[2,1,1],[3,1,1],[4,2,1],[5,1,1,'x'],[6,1,1,null,'WA']])
 db.prepare("INSERT INTO submissions VALUES(?,1,'cpp','x',?,?,?,?,?)").run(id,id,p,c,input??null,v??'AC');
 for(const [scope,id] of [['round',3],['--practice',1]])
 assert.deepEqual(db.prepare(query).all({$1:'sum',$2:scope}).map(r=>r.id),[id]);
 db.close();
});
