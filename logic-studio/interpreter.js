(function(root){
'use strict';
const E=typeof module!=='undefined'?require('./engine.js'):root.LogicEngine;
const DEFAULT='vector<int> a = {18, 7, 24, 12, 4};\nint n = a.size();\nfor (int end = n-1; end > 0; --end) {\n  for (int j = 0; j < end; ++j) {\n    if (a[j] > a[j+1]) {\n      swap(a[j], a[j+1]);\n    }\n  }\n}';
function tokenize(code){
 if(typeof code!=='string'||code.length>8000)throw Error('Code is limited to 8,000 characters.');
 let a=[],i=0,line=0;
 function add(v,k,l=line){a.push({v,k,line:l});if(a.length>2200)throw Error('Program is too large (2,200 tokens).');}
 while(i<code.length){
 let ch=code[i];if(/\s/.test(ch)){if(ch==='\n')line++;i++;continue;}
 if(code.startsWith('//',i)){while(i<code.length&&code[i]!=='\n')i++;continue;}
 if(code.startsWith('/*',i)){i+=2;while(i<code.length&&!code.startsWith('*/',i)){if(code[i]==='\n')line++;i++;}if(i===code.length)throw Error('Unterminated comment.');i+=2;continue;}
 if(ch==='#'){let end=code.indexOf('\n',i);if(end<0)end=code.length;let directive=code.slice(i,end).trim();if(!/^#\s*include\s*<(vector|algorithm|iostream|cstdint)>$/.test(directive))throw Error('Unsupported preprocessor directive on line '+(line+1)+'. Only listed standard headers are accepted.');i=end;continue;}
 let m=/^\d+/.exec(code.slice(i));if(m){add(m[0],'num');i+=m[0].length;continue;}
 m=/^[A-Za-z_]\w*/.exec(code.slice(i));if(m){add(m[0],'id');i+=m[0].length;continue;}
 const op=['++','--','+=','-=','*=','/=','%=','==','!=','<=','>=','&&','||','::'].find(x=>code.startsWith(x,i));if(op){add(op,'op');i+=op.length;continue;}
 if('{}[]();,.<>+-*/%=!'.includes(ch)){add(ch,'op');i++;continue;}
 throw Error('Unsupported character '+JSON.stringify(ch)+' at line '+(line+1)+'.');
 }a.push({v:'<eof>',k:'eof',line});return a;
}
const precedence={'||':1,'&&':2,'==':3,'!=':3,'<':4,'<=':4,'>':4,'>=':4,'+':5,'-':5,'*':6,'/':6,'%':6};
class Parser{
 constructor(ts){this.t=ts;this.i=0;this.depth=0;this.nodes=0;}
 p(v){return v===undefined?this.t[this.i]:this.t[this.i].v===v;}
 take(){return this.t[this.i++];}
 match(v){if(this.p(v)){this.take();return true;}return false;}
 fail(m){throw Error(m+' at line '+(this.p().line+1)+'.');}
 expect(v){if(!this.match(v))this.fail('Expected "'+v+'", got "'+this.p().v+'"');}
 name(){if(this.p().k!=='id')this.fail('Expected variable name');let n=this.take().v;if(['int','bool','vector','if','else','while','for','return','break','continue','true','false','std','main','swap'].includes(n))this.fail('Reserved identifier '+n);return n;}
 enter(){if(++this.depth>36) this.fail('Syntax nesting exceeds limit');if(++this.nodes>4000)this.fail('Program is too complex');}
 exit(n){this.depth--;return n;}
 parse(){let a=[];if(this.match('using')){this.expect('namespace');this.expect('std');this.expect(';');}
 if(this.p('int')&&this.t[this.i+1]?.v==='main'){this.take();this.take();this.expect('(');this.expect(')');const b=this.block();if(!this.p('<eof>'))this.fail('Only one main function or a snippet is supported');return b.a;}
 while(!this.p('<eof>'))a.push(this.stmt());return a;}
 block(){let l=this.p().line;this.expect('{');let a=[];while(!this.p('}')){if(this.p('<eof>'))this.fail('Unclosed block');a.push(this.stmt());}this.expect('}');return {k:'block',a,l};}
 stmt(){this.enter();let t=this.p(),l=t.line,k=t.v,node;
 if(k==='{')node=this.block();
 else if(k==='if'){this.take();this.expect('(');let cond=this.expr();this.expect(')');let yes=this.stmt(),no=this.match('else')?this.stmt():null;node={k:'if',l,cond,yes,no};}
 else if(k==='while'){this.take();this.expect('(');let cond=this.expr();this.expect(')');node={k:'while',l,cond,body:this.stmt()};}
 else if(k==='for'){this.take();this.expect('(');let init=this.p(';')?null:this.simple();this.expect(';');let cond=this.p(';')?{k:'lit',v:1,l}:this.expr();this.expect(';');let increment=this.p(')')?null:this.simple();this.expect(')');node={k:'for',l,init,cond,increment,body:this.stmt()};}
 else if(['break','continue'].includes(k)){this.take();this.expect(';');node={k,l};}
 else if(k==='return'){this.take();let val=this.p(';')?null:this.expr();this.expect(';');node={k:'return',l,val};}
 else if(k===';'){this.take();node={k:'noop',l};}
 else{node=this.simple();this.expect(';');}
 return this.exit(node);}
 simple(){let l=this.p().line;if(this.p('std')&&this.t[this.i+1]?.v==='::'&&this.t[this.i+2]?.v==='vector'){this.take();this.take();}
 let type=this.p().v;
 if(['int','bool','vector'].includes(type)){this.take();if(type==='vector'){this.expect('<');this.expect('int');this.expect('>');}
 let name=this.name(),arr=type==='vector',size=null,val=null;
 if(this.match('[')){if(type!=='int')this.fail('Only int arrays are supported');arr=true;if(!this.p(']'))size=this.expr();this.expect(']');}
 if(this.match('=')){if(this.match('{')){let values=[];if(!this.p('}')){do{values.push(this.expr());}while(this.match(',')&&!this.p('}'));}this.expect('}');val={k:'list',values,l};}else val=this.expr();}
 else if(arr&&type==='vector'&&this.match('(')){size=this.expr();this.expect(')');}
 if(!arr&&!val)this.fail('Initialize scalar variables explicitly');
 return {k:'decl',type,arr,size,val,name,l};}
 if(this.match('++'))return {k:'inc',target:this.expr(7),delta:1,l};
 if(this.match('--'))return {k:'inc',target:this.expr(7),delta:-1,l};
 let target=this.expr();
 if(this.match('++'))return {k:'inc',target,delta:1,l};
 if(this.match('--'))return {k:'inc',target,delta:-1,l};
 if(['=','+=','-=','*=','/=','%='].includes(this.p().v)){let op=this.take().v;return {k:'assign',target,op,val:this.expr(),l};}
 if(target.k==='call'||target.k==='method')return {k:'callstmt',target,l};
 this.fail('Expected assignment, supported function or vector operation');}
 expr(min=0){this.enter();let t=this.take(),x,l=t.line;
 if(t.k==='num'){x={k:'lit',v:Number(t.v),l};}
 else if(t.v==='true'||t.v==='false'){x={k:'lit',v:t.v==='true'?1:0,l};}
 else if(['!','-','+'].includes(t.v)){x={k:'unary',op:t.v,x:this.expr(7),l};}
 else if(t.v==='('){x=this.expr();this.expect(')');}
 else if(t.k==='id'){let name=t.v;if(name==='std'){this.expect('::');name=this.nameOrCall();}x={k:'var',name,l};}
 else this.fail('Expected expression');
 while(true){if(this.match('[')){let index=this.expr();this.expect(']');x={k:'index',obj:x,index,l};}
 else if(this.match('.')){let method=this.nameOrCall();this.expect('(');let args=this.args();x={k:'method',obj:x,method,args,l};}
 else if(this.match('(')){if(x.k!=='var')this.fail('Only named supported functions may be called');x={k:'call',name:x.name,args:this.args(),l};}
 else{let op=this.p().v,prec=precedence[op];if(!prec||prec<min)break;this.take();x={k:'bin',op,a:x,b:this.expr(prec+1),l};}}return this.exit(x);}
 nameOrCall(){if(this.p().k!=='id')this.fail('Expected identifier');return this.take().v;}
 args(){let a=[];if(!this.p(')')){do{a.push(this.expr());}while(this.match(','));}this.expect(')');return a;}
}
const validInt=x=>{if(!Number.isInteger(x)||x< -2147483648||x>2147483647)throw Error('Integer overflow or non-integer arithmetic (signed int model).');return x;};
const stop=(kind,value)=>({logicSignal:kind,value});
function execute(code){
 const tokens=tokenize(code),ast=new Parser(tokens).parse();
 function validate(n){if(!n||typeof n!=='object')return;if(n.k==='decl'&&n.arr&&n.type==='int'&&!n.val)throw Error('Initialize fixed arrays explicitly (e.g. int a[3] = {0};).');if(n.k==='call'&&!['swap','min','max','abs'].includes(n.name))throw Error('Unsupported function '+n.name+'.');if(n.k==='method'&&!['size','empty','front','back','at','push_back','pop_back'].includes(n.method))throw Error('Unsupported vector method '+n.method+'.');Object.values(n).forEach(v=>Array.isArray(v)?v.forEach(validate):validate(v));}
 ast.forEach(validate);const source=code.split('\n'),pseudo=[],mapped=new Map(),meta={name:'Custom C++',view:'code',description:'Restricted C++ integer / vector interpreter. No native execution.',time:'Depends on code',space:'Depends on code'},r=E.recorder(meta,source,pseudo,{items:[]});
 let scopes=[new Map()],serial=0,steps=0,accesses=[],selected=null,loops=[],returned,watchvars={};
 function tick(){if(++steps>1000)throw Error('Execution stopped after 1,000 operations. Check for an infinite loop or reduce input.');}
 function lookup(name){for(let i=scopes.length-1;i>=0;i--)if(scopes[i].has(name))return scopes[i].get(name);throw Error('Unknown variable '+name+'.');}
 function scalar(v){if(typeof v!=='number')throw Error('Expected an integer expression.');return validInt(v);}
 function entry(n){if(n.k!=='var')throw Error('Only named arrays and variables are supported.');return lookup(n.name);}
 function getArray(n){let q=entry(n);if(q.kind!=='array')throw Error(n.name+' is not an array/vector.');selected=q.name;return q;}
 function index(a,i){let x=scalar(i);if(x<0||x>=a.values.length)throw Error('Out-of-bounds access: '+a.name+'['+x+'].');return x;}
 function calc(op,a,b){a=scalar(a);b=scalar(b);switch(op){case '+':return validInt(a+b);case '-':return validInt(a-b);case '*':return validInt(a*b);case '/':if(!b)throw Error('Division by zero.');return validInt(Math.trunc(a/b));case '%':if(!b)throw Error('Modulo by zero.');return validInt(a%b);case '<':return +(a<b);case '>':return +(a>b);case '<=':return +(a<=b);case '>=':return +(a>=b);case '==':return +(a===b);case '!=':return +(a!==b);case '&&':return +(!!a&&!!b);case '||':return +(!!a||!!b);default:throw Error('Unsupported operator '+op);}}
 function evalx(n){if(!n)throw Error('Missing expression.');switch(n.k){
 case 'lit':return validInt(n.v);
 case 'var':{let q=lookup(n.name);if(q.kind==='array')throw Error('Array cannot be used as a scalar.');return q.v;}
 case 'index':{let a=getArray(n.obj),i=index(a,evalx(n.index));accesses.push(a.values[i].id);return a.values[i].v;}
 case 'unary':{let x=scalar(evalx(n.x));return n.op==='!'?+!x:n.op==='-'?validInt(-x):x;}
 case 'bin':{let a=evalx(n.a);if(n.op==='&&'&&!a)return 0;if(n.op==='||'&&a)return 1;return calc(n.op,a,evalx(n.b));}
 case 'method':{let a=getArray(n.obj);if(n.method==='size'&&n.args.length===0)return a.values.length;if(n.method==='empty'&&n.args.length===0)return +(a.values.length===0);if(n.method==='front'&&n.args.length===0){let i=index(a,0);accesses.push(a.values[i].id);return a.values[i].v;}if(n.method==='back'&&n.args.length===0){let i=index(a,a.values.length-1);accesses.push(a.values[i].id);return a.values[i].v;}if(n.method==='at'&&n.args.length===1){let i=index(a,evalx(n.args[0]));accesses.push(a.values[i].id);return a.values[i].v;}throw Error('Unsupported expression method: '+n.method);}
 case 'call':if(['min','max'].includes(n.name)&&n.args.length===2)return Math[n.name](evalx(n.args[0]),evalx(n.args[1]));if(n.name==='abs'&&n.args.length===1)return validInt(Math.abs(evalx(n.args[0])));throw Error('Unsupported function '+n.name+'.');
 default:throw Error('Unsupported expression '+n.k);}
 }
 function ref(n){if(n.k==='var'){let q=entry(n);if(q.kind!=='scalar')throw Error('Whole-array assignment is not supported.');return {get:()=>q.v,set:v=>{q.v=q.type==='bool'?+!!v:scalar(v)},label:q.name};}
 if(n.k==='index'){let a=getArray(n.obj),i=index(a,evalx(n.index));accesses.push(a.values[i].id);return {get:()=>a.values[i].v,set:v=>{a.values[i].v=scalar(v)},array:a,i,label:a.name+'['+i+']'};}throw Error('Assignment requires a variable or array cell.');}
 function newItem(v){return {id:'u'+serial,color:serial++,v:scalar(v)};}
 function visible(){let m=new Map();scopes.forEach(s=>s.forEach((v,k)=>m.set(k,v)));return m;}
 function state(extra={}){let m=visible(),arrays=[...m.values()].filter(x=>x.kind==='array'),a=arrays.find(x=>x.name===selected)||arrays[0];let list=a?a.values:[...m.values()].filter(x=>x.kind==='scalar').slice(0,12).map((v,i)=>({id:'scalar:'+v.name,v:v.v,color:i,label:v.name}));return {items:E.clone(list),active:[...new Set(accesses)],vars:{...Object.fromEntries([...m].map(([k,v])=>[k,v.kind==='array'?E.fmt(v.values.map(x=>x.v)):v.v])),...(a?{'Visualized array':a.name}:{}),...(loops.length?{'Loop depth':loops.length,Iteration:loops.at(-1)}:{}),...extra}}}
 function record(n,op,desc,message,extra={},opts={}){tick();let key=n.l+':'+desc;if(!mapped.has(key)){mapped.set(key,pseudo.length);pseudo.push(desc);}r.step(op,n.l,mapped.get(key),message,state(extra),opts);accesses=[];}
 function scoped(fn){scopes.push(new Map());try{return fn();}finally{scopes.pop();}}
 function condition(n,kind,cond){accesses=[];const value=!!evalx(cond);let expression=source[n.l]?.trim()||'condition';record(n,'compare','EVALUATE '+kind+' condition',kind+' condition → '+value,{Condition:value},{condition:{expression,result:value},prediction:{question:'Will this '+kind+' condition evaluate to true?',options:['true','false'],answer:String(value),explanation:'This condition evaluates to '+value+'.'}});return value;}
 function callstmt(n){let x=n.target;if(x.k==='call'&&x.name==='swap'&&x.args.length===2){let a=ref(x.args[0]),b=ref(x.args[1]),av=a.get(),bv=b.get();if(a.array&&a.array===b.array){[a.array.values[a.i],b.array.values[b.i]]=[b.array.values[b.i],a.array.values[a.i]];}else{a.set(bv);b.set(av);}record(n,'swap','SWAP evaluated operands','Swap '+av+' and '+bv+'.',{'Previous left':av,'Previous right':bv});return;}
 if(x.k==='method'){let a=getArray(x.obj);if(a.type!=='vector')throw Error('push_back/pop_back require a vector.');if(x.method==='push_back'&&x.args.length===1){if(a.values.length>=12)throw Error('At most 12 vector items.');let item=newItem(evalx(x.args[0]));a.values.push(item);accesses.push(item.id);record(n,'push','APPEND value to vector','Append '+item.v+' to '+a.name+'.');return;}if(x.method==='pop_back'&&x.args.length===0){if(!a.values.length)throw Error('Cannot pop_back an empty vector.');let it=a.values.pop();record(n,'pop','REMOVE last vector item','Remove '+it.v+' from '+a.name+'.',{Removed:it.v});return;}}
 throw Error('Only swap(), vector.push_back() and vector.pop_back() are supported as statements.');}
 function exec(n){if(!n)return;tick();accesses=[];switch(n.k){
 case 'noop':return;
 case 'block':return scoped(()=>{for(let s of n.a)exec(s);});
 case 'decl':{let m=scopes.at(-1);if(m.has(n.name))throw Error('Redeclaration of '+n.name+'.');if(visible().size>=40)throw Error('At most 40 live variables.');if(n.arr){let count=[...visible().values()].filter(q=>q.kind==='array').length;if(count>=4)throw Error('At most four arrays/vectors.');let vals=n.val?.k==='list'?n.val.values.map(evalx):[];if(n.val&&n.val.k!=='list')throw Error('Only initializer-list arrays/vectors are supported.');let size=n.size?scalar(evalx(n.size)):vals.length;if(size<vals.length||size<0||size>12)throw Error('Array/vector size must be 0–12 and fit initializers.');while(vals.length<size)vals.push(0);m.set(n.name,{kind:'array',type:n.type==='vector'?'vector':'array',name:n.name,values:vals.map(newItem)});selected=n.name;record(n,'declare','DECLARE '+n.name+' as indexed data','Initialize '+n.name+' = '+E.fmt(vals)+'.');}else{let v=scalar(evalx(n.val));m.set(n.name,{kind:'scalar',type:n.type,name:n.name,v:n.type==='bool'?+!!v:v});record(n,'declare','DECLARE '+n.name,'Initialize '+n.name+' to '+v+'.');}return;}
 case 'assign':{let a=ref(n.target),old=a.get(),val=evalx(n.val);a.set(n.op==='='?val:calc(n.op[0],old,val));record(n,'write','ASSIGN to '+a.label,'Update '+a.label+' from '+old+' to '+a.get()+'.');return;}
 case 'inc':{let a=ref(n.target),v=a.get();a.set(validInt(v+n.delta));record(n,'assign',(n.delta>0?'INCREMENT ':'DECREMENT ')+a.label,'Update '+a.label+' to '+a.get()+'.');return;}
 case 'callstmt':return callstmt(n);
 case 'if':{let yes=condition(n,'if',n.cond);if(yes)scoped(()=>exec(n.yes));else if(n.no)scoped(()=>exec(n.no));return;}
 case 'while':case 'for':return scoped(()=>{if(n.init)exec(n.init);let iter=0;loops.push(0);try{while(condition(n,n.k,n.cond)){loops[loops.length-1]=++iter;if(iter>300)throw Error('Loop exceeded 300 iterations.');try{scoped(()=>exec(n.body));}catch(e){if(e.logicSignal==='break')break;if(e.logicSignal!=='continue')throw e;}if(n.increment)exec(n.increment);}}finally{loops.pop();}});
 case 'break':case 'continue':if(!loops.length)throw Error(n.k+' outside a loop.');throw stop(n.k);
 case 'return':returned=n.val?evalx(n.val):0;record(n,'return','RETURN expression','Return '+returned+'.',{Return:returned});throw stop('return',returned);
 default:throw Error('Unsupported statement '+n.k);}
 }
 const startNode={l:ast[0]?.l||0};record(startNode,'start','START program','Execute the restricted C++ snippet step by step.');
 try{for(let n of ast)exec(n);}catch(e){if(e.logicSignal!=='return')throw e;}
 const finalState=state(),vars=finalState.vars;record({l:ast.at(-1)?.l||0},'complete','END program','Program execution finished.',returned===undefined?{}:{Return:returned});
 return r.result({variables:vars,return:returned});
}
const api={execute,DEFAULT,tokenize,Parser};if(typeof module!=='undefined')module.exports=api;else root.LogicInterpreter=api;
})(typeof window==='undefined'?globalThis:window);
