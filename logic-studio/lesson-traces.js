// The older catalogue has deterministic, topic-specific traces. Adapt those
// snapshots to Logic Studio's execution contract; do not approximate a topic
// with a different algorithm or claim these teaching models execute C++.
import {lookup} from '../assets/visual-registry.js';
import {trace} from '../assets/visual-engine.js';

const arr=a=>'vector<int> a = {'+a.join(', ')+'};';
const matrix=a=>'vector<vector<int>> a = {'+a.map(r=>'{'+r.join(', ')+'}').join(', ')+'};';
const spec=(view,category,guide,source,pseudo,line)=>({view,category,guide,source,pseudo,line});
const at=(map,f)=>map[f.label]??0;
const S={
 indexing:spec('sort','Foundations',['Index before access','A valid index is between zero and size − 1.','Never read an out-of-bounds cell.'],d=>[arr(d.a),'int i = '+d.target+';','bool valid = 0 <= i && i < (int)a.size();','if (valid) cout << a[i]; else cout << "invalid";'],['INITIALIZE indexed slots','SET requested index','CHECK index bounds','READ only if valid'],f=>at({Ready:0,Compare:2,Done:3},f)),
 'time-complexity':spec('growth','Foundations',['Compare growth rates','A scan grows linearly, halving logarithmically, and all ordered pairs quadratically.','Operation counts are a model, not elapsed time.'],d=>['long long n = '+d.n+';','long long scan = n;','int halves = 0; for (int m = n; m > 1; m /= 2) ++halves;','long long pairs = n * n;','// Compare the three counts.'],['SET input size','COUNT one visit per item','COUNT repeated halvings','COUNT ordered pairs','INSPECT growth rates'],f=>at({Ready:0,Compare:4,Done:4},f)),
 'space-complexity':spec('growth','Foundations',['Count auxiliary storage','An accumulator uses one extra value slot; retaining a full copy uses n + 1.','Do not count the original input as auxiliary storage.'],d=>['long long n = '+d.n+';','long long accumulator = 1;','long long copyAndAccumulator = n + 1;','// Compare extra value slots, not bytes.'],['SET original input size','COUNT accumulator','COUNT copy and accumulator','COMPARE auxiliary slots'],f=>at({Ready:0,Compare:3,Done:3},f)),
 constraints:spec('growth','Foundations',['Estimate the largest input','Compare predicted work with the same illustrative operation budget.','A visit budget is not a promise about runtime.'],d=>['long long n = '+d.n+', budget = 1000000;','long long scan = n, pairs = n * n;','bool scanFits = scan <= budget;','bool pairsFit = pairs <= budget;','// Compare both approaches against the budget.'],['SET maximum input and budget','ESTIMATE work for both approaches','CHECK linear estimate','CHECK quadratic estimate','READ model outcome'],f=>at({Ready:0,Compare:4,Done:4},f)),
 'object-lifetime':spec('lifetime','Foundations',['Follow object lifetime','Block-local lifetime ends at scope exit; a dynamic object must be released by its owner.','Never dereference a pointer after the object is released.'],d=>['int* p = nullptr;','{ int local = '+d.a[0]+';','  p = new int('+d.a[1]+');','} // local lifetime ends','delete p; p = nullptr;'],['START without live objects','CREATE local object','ALLOCATE dynamic object','EXIT block','RELEASE dynamic object'],f=>f.label==='Insert'?(f.active[0]===0?1:2):at({Ready:0,Remove:3,Done:4},f)),
 'array-insert':spec('sort','Array techniques',['Open a slot','Shift from right to left so unread values are not overwritten.','Allow one additional slot and validate the insertion index.'],d=>[arr(d.a),'int index = '+d.target.index+', value = '+d.target.value+';','a.resize(a.size() + 1);','for (int i = a.size()-1; i > index; --i)','  a[i] = a[i-1];','a[index] = value;'],['INITIALIZE array','SET index and value','EXTEND by one slot','MOVE backwards','SHIFT next value right','WRITE inserted value'],f=>at({Ready:0,Write:4,Done:5},f)),
 'array-delete':spec('sort','Array techniques',['Close the gap','Copy later values one slot left, then remove the final duplicate.','Check that the deletion index exists.'],d=>[arr(d.a),'int index = '+d.target+';','for (int i = index; i+1 < (int)a.size(); ++i)','  a[i] = a[i+1];','a.pop_back();'],['INITIALIZE array','SET index','WALK towards end','SHIFT value left','REMOVE last slot'],f=>at({Ready:0,Write:3,Done:4},f)),
 'prefix-sum':spec('sort','Array techniques',['Reuse partial totals','Each stored prefix is the sum from index zero through that index.','Use a wide integer for accumulated sums.'],d=>[arr(d.a),'long long sum = 0;','for (int i=0; i<(int)a.size(); ++i) {','  sum += a[i]; a[i] = sum;','}','// a now stores prefix totals.'],['SET total to zero','FOR each index: add original value, then store total','RETURN prefix totals'],f=>at({Ready:0,Accumulate:3,Done:5},f)),
 'two-pointers':spec('search','Array techniques',['Narrow a sorted array','Increase the left pointer for a small sum, decrease the right pointer for a large sum.','The input must be sorted and the two indices must differ.'],d=>[arr(d.a),'int target = '+d.target+', lo = 0, hi = a.size()-1;','while (lo < hi) {','  int sum = a[lo] + a[hi];','  if (sum == target) return pair{lo,hi};','  if (sum < target) ++lo;','  else --hi;','}','return pair{-1,-1};'],['INITIALIZE sorted input','SET target and pointers','LOOP while pointers differ','COMPUTE pair sum','RETURN matching pair','MOVE left pointer','MOVE right pointer','END loop','RETURN no pair'],f=>f.label==='Narrow'?(f.operation==='raise-low'?5:6):f.label==='Done'?(f.operation==='found'?4:8):at({Ready:1,Compare:3},f)),
 'sliding-window':spec('sort','Array techniques',['Maintain one window','Add the incoming value and subtract the outgoing value to reuse the previous sum.','Only update the best result once the window has k elements.'],d=>[arr(d.a),'int k = '+d.target+'; long long sum=0, best=LLONG_MIN;','for (int i=0; i<(int)a.size(); ++i) {','  sum += a[i]; if (i>=k) sum -= a[i-k];','  if (i>=k-1) best = max(best,sum);','}','return best;'],['INITIALIZE array','SET window size and accumulators','WALK indices','ADD incoming, drop outgoing','UPDATE best full window','END loop','RETURN maximum'],f=>at({Ready:0,Accumulate:3,Done:6},f)),
 kadane:spec('sort','Array techniques',['Best ending here','Extend the current subarray only if its sum helps; otherwise start at the current value.','Use a nonempty subarray even when all values are negative.'],d=>[arr(d.a),'long long ending = 0, best = LLONG_MIN;','for (int x : a) {','  ending = max((long long)x, ending+x);','  best = max(best,ending);','}','return best;'],['INITIALIZE values','SET accumulators','ITERATE values','RESTART or extend current sum','UPDATE global maximum','END loop','RETURN best'],f=>at({Ready:0,Accumulate:3,Done:6},f)),
 'heap-sort':spec('sort','Sorting',['Restore a max heap','Compare children with the current largest, swap as needed, then move the largest into the finished suffix.','The heap boundary shrinks after each root exchange.'],d=>[arr(d.a),'// Sift a max heap inside the active boundary.','if (a[child] > a[largest]) largest = child;','swap(a[i], a[j]); // sift exchange or root-to-end exchange','// Move the largest to the shrinking suffix','// Repeat until the array is sorted.'],['INITIALIZE values','BUILD and restore max heap','COMPARE candidate child','SWAP selected positions','MOVE root to sorted suffix','READ ascending result'],f=>at({Ready:0,Compare:2,Write:3,Done:5},f)),
 'list-reversal':spec('linked-map','Linked lists',['Reverse the links','Save the next pointer before redirecting the current node toward the previous one.','Do not lose the unprocessed suffix.'],d=>['// List values: '+d.a.join(' -> '),'Node* prev = nullptr; Node* current = head;','while (current) {','  Node* next = current->next;','  current->next = prev; prev = current; current = next;','}','return prev;'],['INITIALIZE linked nodes','SET previous and current','LOOP while current exists','SAVE next pointer','REVERSE the link and advance','END loop','RETURN new head'],f=>at({Ready:1,Visit:4,Done:6},f)),
 'doubly-linked-list':spec('linked-map','Linked lists',['Follow previous links','Every node stores both next and previous links, allowing a backward traversal from the tail.','Stop when the previous pointer is null.'],d=>['// List values: '+d.a.join(' <-> '),'for (Node* p = tail; p; p = p->prev)','  cout << p->value;','// Traversal stops at null.'],['INITIALIZE doubly linked nodes','BEGIN at tail, move to previous','VISIT value','STOP at null'],f=>at({Ready:0,Visit:2,Done:3},f)),
 'circular-queue':spec('ring','Queues',['Wrap around capacity','When the buffer is full, discard its oldest slot before inserting the newest value.','Use modulo capacity for the front and insertion position.'],d=>[arr(d.a),'int capacity = '+d.capacity+', front = 0, size = 0;','for (int value : a) {','  if (size == capacity) { front=(front+1)%capacity; --size; }','  buffer[(front+size)%capacity] = value; ++size;','}','// Newest items remain.'],['INITIALIZE values','SET ring capacity and cursors','PROCESS each value','REMOVE oldest if full','INSERT at wrapped slot','END loop','READ remaining buffer'],f=>at({Ready:1,Remove:3,Insert:4,Done:6},f)),
 postfix:spec('stack','Stacks',['Operands before operators','Push values; for an operator pop right, then left, and push the result.','A valid expression leaves exactly one result; never divide by zero.'],d=>['// Tokens: '+d.join(' '),'stack<double> s;','if (is_number(token)) s.push(parse_number(token));','else { double right=s.top(); s.pop();','  double left=s.top(); s.pop();','  s.push(apply(token,left,right)); }','return s.top();'],['READ postfix input','CREATE stack','PUSH numeric operand','POP right operand','POP left operand','APPLY operator and push','RETURN only remaining value'],f=>at({Ready:1,Insert:2,Write:5,Done:6},f)),
 'matrix-traversal':spec('matrix','Matrices',['Rows and columns','Hold the row fixed while scanning all its columns, then advance the row.','Both indices start at zero; respect each dimension.'],d=>[matrix(d.grid),'for (int r=0; r<(int)a.size(); ++r)','  for (int c=0; c<(int)a[r].size(); ++c)','    cout << a[r][c];','// Every cell visited once.'],['INITIALIZE grid','LOOP through rows','LOOP through columns','VISIT cell','END traversal'],f=>at({Ready:0,Visit:3,Done:4},f)),
 hourglass:spec('matrix','Matrices',['Slide a seven-cell stencil','At every valid top-left corner, sum the three top, one center and three bottom cells.','Initialize best below every possible sum, including negative sums.'],d=>[matrix(d.grid),'long long best = LLONG_MIN;','for (int r=0; r+2<(int)a.size(); ++r)','  for (int c=0; c+2<(int)a[r].size(); ++c) {','    long long sum=a[r][c]+a[r][c+1]+a[r][c+2]+a[r+1][c+1]+a[r+2][c]+a[r+2][c+1]+a[r+2][c+2];','    best = max(best,sum);','  }','return best;'],['INITIALIZE grid','SET best','ITERATE valid rows','ITERATE valid columns','SUM hourglass cells','UPDATE maximum','END loops','RETURN best'],f=>at({Ready:0,Accumulate:4,Done:7},f)),
 'matrix-search':spec('matrix','Matrices',['Eliminate a row or column','Start at the top right; a large value rules out its column, a small value rules out its row.','Every row and column must be sorted.'],d=>[matrix(d.grid),'int target='+d.target+', r=0, c=a[0].size()-1;','while (r<(int)a.size() && c>=0) {','  if (a[r][c]==target) return pair{r,c};','  if (a[r][c]>target) --c; else ++r;','}','return pair{-1,-1};'],['INITIALIZE sorted grid','SET target and top-right position','CHECK bounds','COMPARE and return if equal','ELIMINATE a row or column','END loop','RETURN not found'],f=>f.label==='Done'?(f.vars.found?3:6):at({Ready:1,Compare:3},f)),
 adjacency:spec('matrix','Graphs',['Encode graph edges','A matrix cell is one when an edge exists; undirected edges mark symmetric cells.','Directed edges must not automatically mark the reverse cell.'],d=>['// Vertices: '+d.nodes.join(', '),'vector<vector<int>> adj('+d.nodes.length+', vector<int>('+d.nodes.length+', 0));','for (auto [u,v,directed] : edges) {','  adj[u][v] = 1; if (!directed) adj[v][u] = 1;','}','// Read adjacency matrix.'],['MAP vertex labels to indices','INITIALIZE all cells to zero','LOOP through edges','MARK edge and reverse only if undirected','END loop','READ matrix'],f=>at({Ready:1,Write:3,Done:5},f)),
 combinations:spec('pascal','Dynamic programming',['Build Pascal’s triangle','Boundary cells are one; all interior cells add the two cells above.','Only request k between zero and n.'],d=>['int n='+d.n+', k='+d.k+';','vector<vector<int>> choose(n+1, vector<int>(n+1));','for (int r=0; r<=n; ++r)','  for (int c=0; c<=r; ++c)','    if (c==0 || c==r) choose[r][c]=1;','    else choose[r][c]=choose[r-1][c-1]+choose[r-1][c];','return choose[n][k];'],['SET n and k','ALLOCATE table','LOOP over rows','LOOP over columns','SET boundary to one','ADD two previous cells','RETURN requested combination'],f=>f.label==='Accumulate'?(f.vars.column===0||f.vars.column===f.vars.row?4:5):at({Ready:0,Done:6},f)),
};
export const lessonTraceKeys=Object.freeze(Object.keys(S));
const topicFor=k=>lookup(k==='object-lifetime'?'memory':k);
const value=v=>v===null?'·':v;
const opMap={Ready:'start',Compare:'compare',Narrow:'move',Accumulate:'write',Write:'write',Visit:'visit',Insert:'push',Remove:'pop',Done:'complete'};
function stateFor(k,f,d,ids){
  let values=f.values,cols=f.cols,headers=f.headers;
  if(k==='adjacency'&&f.kind==='graph'){headers=f.values;cols=headers.length;values=Array(cols*cols).fill(0);}
  let active=f.active||[],pascal=f.kind==='pascal';
  if(pascal){values=f.values.flat();active=f.cell?[f.cell.row*(f.cell.row+1)/2+f.cell.column]:f.label==='Done'?[d.n*(d.n+1)/2+d.k]:[];}
  if(k==='adjacency'&&f.label==='Ready')active=[];
  if(['sliding-window','kadane'].includes(k)&&f.range){active=Array.from({length:f.range[1]-f.range[0]+1},(_,i)=>f.range[0]+i);}
  const items=values.map((v,i)=>({id:ids?.[i]??'v'+i,v:value(v),color:i,label:headers?headers[Math.floor(i/cols)]+','+headers[i%cols]:undefined}));
  const vars={...f.vars};
  if((f.kind==='foundation-bars'))f.rows.forEach((name,i)=>vars[name]=f.values[i]);
  if(k==='array-insert'||k==='array-delete'){vars.index=k==='array-insert'?d.target.index:d.target;if(active.length)vars['Write index']=active[0];}
  if(d.target!=null&&typeof d.target==='number')vars.target=d.target;
  if(k==='matrix-traversal'||k==='hourglass'||k==='matrix-search'){vars.rows=d.grid.length;vars.columns=d.grid[0].length;}
  if(k==='circular-queue')vars.capacity=d.capacity;
  if(k==='combinations'){vars.n=d.n;vars.k=d.k;}
  if(k==='postfix'&&f.label==='Write')vars.result=f.values.at(-1);
  return {items,vars,active:active.map(i=>items[i]?.id).filter(Boolean),done:[],lo:f.range?.[0]??0,hi:f.range?.[1]??items.length-1,target:d.target,cols,headers,rows:pascal?f.values:undefined,cell:f.cell,labels:f.rows,forms:f.forms,model:f.model,budget:f.budget,links:f.links,back:f.back,front:f.vars.front,next:f.vars.next,range:f.range,legacyKind:f.kind};
}
export function buildLessonTrace(key,raw,extra=''){
 const s=S[key],t=topicFor(key);if(!s||!t)throw Error('Unknown lesson');
 const d=t.parse(String(raw),t.defaults[1]===null?null:String(extra)),legacy=trace(t.run,d),meta=lessonMetadata(key),source=s.source(d),pseudo=s.pseudo;
 let previous=null,ids=[],comparisons=0,writes=0,swaps=0,visits=0;
 const frames=legacy.map((f,i)=>{
  const swapped=key==='heap-sort'&&f.label==='Write'&&f.active.length===2;
  if(!i)ids=f.values.map((_,j)=>'h'+j);
  if(swapped){const [a,b]=f.active;[ids[a],ids[b]]=[ids[b],ids[a]];}
  const state=stateFor(key,f,d,key==='heap-sort'?ids:null);
  let op=swapped?'swap':opMap[f.label]||'visit';
  if(f.label==='Compare')comparisons++;
  // Count modeled storage writes, including equal-value copies.
  if(typeof f.vars.writes==='number')writes=f.vars.writes;
  else if(f.label==='Write'||(key==='combinations'&&f.label==='Accumulate')||
          (key==='array-insert'&&f.label==='Done'))writes++;
  if(f.label==='Accumulate'&&!['prefix-sum','combinations'].includes(key))op='accumulate';
  if(swapped)swaps++;
  if(f.label==='Visit')visits++;
  const beforeState=previous||state,changedVariables=Object.keys(state.vars).filter(k=>JSON.stringify(beforeState.vars[k])!==JSON.stringify(state.vars[k])).map(k=>({key:k,before:beforeState.vars[k],after:state.vars[k]}));
  let line=s.line(f),prediction=null;
  let pseudoLine=line;
  if(key==='prefix-sum'){
    pseudoLine=({Ready:0,Accumulate:1,Done:2})[f.label];
  }
  if(key==='kadane'&&f.label==='Accumulate'){
    const prior=previous.vars.sum;
    if(typeof prior==='number')prediction={
      question:'Should we extend the previous range or start here?',
      options:['Extend','Restart','Either gives the same sum'],
      answer:prior<0?'Restart':prior===0?'Either gives the same sum':'Extend',
      explanation:prior===0?'Adding zero leaves the sum unchanged.':'The previous sum is '+prior+'. '+(prior<0?'It would lower the new sum.':'It improves the new sum.')
    };
  }
  if(!prediction&&i>0&&i<legacy.length-1){
    const variable=['sum','best','result','next','row'].find(k=>typeof state.vars[k]==='number');
    if(variable){const answer=state.vars[variable];prediction={question:'What will '+variable+' be after this step?',options:[answer,answer+1,answer-1,answer+2].map(String),answer:String(answer),explanation:f.message};}
  }
  const result={...state,stepId:i,op,phase:f.label==='Ready'?'Initial state':f.label==='Done'?'Complete':f.label,message:f.message,line,sourceLine:line,pseudoLine,beforeState,afterState:state,changedVariables,metrics:{operations:f.count,comparisons,swaps,writes,visits},condition:null,prediction};
  previous=state;return result;
 });
 const last=legacy.at(-1),output=last.vars.answer??last.vars.best??last.vars.result??(key==='postfix'?last.values[0]:last.message);
 frames.at(-1).output=output;
 return {meta,source,pseudo,frames,output,metrics:frames.at(-1).metrics,view:s.view};
}
function lessonMetadata(key){
 const s=S[key],t=topicFor(key),isSize=t.format==='size';
 return {key,name:t.title,category:s.category,view:s.view,input:t.defaults[0],extra:t.defaults[1]??'',extraLabel:t.defaults[1]===null?'':key==='array-insert'?'Index, value':key==='array-delete'||key==='indexing'?'Index':key==='sliding-window'?'Window size k':t.extra||'Target',description:t.idea,time:t.cost?.[2]??(isSize?'Depends on algorithm':'O(1) model steps'),space:t.cost?.[3]??(isSize?'Depends on algorithm':'O(1) model slots'),presets:[['Default',...t.defaults]],lessonTrace:true,guide:s.guide,inputLabel:t.format==='matrix'?'Matrix (rows separated by ;)':isSize?'Input size n':key==='postfix'?'Postfix expression':key==='combinations'?'n, k':key==='adjacency'?'Edges / graph':'Example input'};
}
export function registerLessonTraces(engine){
 if(engine.C['indexing']?.lessonTrace)return;
 for(const key of lessonTraceKeys)engine.C[key]=lessonMetadata(key);
 const nativeBuild=engine.build;
 engine.build=(key,raw,extra)=>Object.hasOwn(S,key)?buildLessonTrace(key,raw,extra):nativeBuild(key,raw,extra);
}
