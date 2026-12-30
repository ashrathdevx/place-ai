(function(root){
'use strict';
const clone=v=>JSON.parse(JSON.stringify(v)),fmt=v=>Array.isArray(v)?'['+v.join(', ')+']':String(v),addr=i=>'0x'+(4096+i*4).toString(16).toUpperCase();
const C={};
const add=(key,name,category,view,input,extra,extraLabel,description,time,space,presets=[])=>C[key]={key,name,category,view,input,extra,extraLabel,description,time,space,presets};
add('array','Array operations','Core','sort','18, 7, 24, 12, 4','read 2, set 1 9, read 1','Operations: read index, set index value','Read and update values at fixed indices.','O(1) per access','O(n)');
add('sort','Bubble sort','Sorting','sort','18, 7, 24, 12, 4','','','Compare neighboring values and swap when out of order.','O(n²)','O(1)');
add('selection','Selection sort','Sorting','sort','18, 7, 24, 12, 4','','','Find the smallest unsorted value and place it at the next position.','O(n²)','O(1)');
add('insertion','Insertion sort','Sorting','sort','18, 7, 24, 12, 4','','','Insert each value into the already-sorted prefix using adjacent swaps.','O(n²)','O(1)');
add('merge','Merge sort','Sorting','sort','18, 7, 24, 12, 4','','','Recursively divide the array and merge sorted segments.','O(n log n)','O(n)');
add('quick','Quick sort','Sorting','sort','18, 7, 24, 12, 4','','','Partition around a pivot, then sort each partition.','O(n log n) avg; O(n²) worst','O(log n) avg recursion');
add('linear','Linear search','Searching','search','2, 5, 8, 12, 17, 23, 30','17','Target','Inspect each position until the target is found.','O(n)','O(1)');
add('search','Binary search','Searching','search','2, 5, 8, 12, 17, 23, 30','17','Target','Halve a sorted search region with each comparison.','O(log n)','O(1)');
add('stack','Stack','Data structures','stack','A, B, C','+D, -, +E, -','Operations (+item, −)','Last in, first out. Add and remove at the top.','O(1) per op','O(n)');
add('queue','Queue','Data structures','queue','P01, P02, P03, P04','-, +P05, -, +P06','Operations (+item, −)','First in, first out. Add at rear, remove at front.','O(1) per op','O(n)');
add('linked','Linked list','Data structures','linked','A, B, C','+D, -, +E','Append (+item), remove head (−)','Follow next pointers and update the head or tail.','O(n) append without tail; O(1) remove head','O(n)');
add('tree','Binary search tree · inorder','Trees','tree','8, 3, 12, 1, 6, 10, 14','','','Insert values, then visit left, root, right.','O(nh) build; O(n) traverse','O(n) tree; O(h) recursion');
add('preorder','Tree preorder','Trees','tree','8, 3, 12, 1, 6, 10, 14','','','Insert values, then visit root, left, right.','O(nh) build; O(n) traverse','O(n) tree; O(h) recursion');
add('postorder','Tree postorder','Trees','tree','8, 3, 12, 1, 6, 10, 14','','','Insert values, then visit left, right, root.','O(nh) build; O(n) traverse','O(n) tree; O(h) recursion');
add('graph','Graph BFS','Graphs','graph','A-B, A-C, B-D, C-E, D-F, E-F','A','Start node','Discover nodes level by level using a queue.','O(V+E)','O(V+E) graph');
add('dfs','Graph DFS','Graphs','graph','A-B, A-C, B-D, C-E, D-F, E-F','A','Start node','Explore a branch before returning to another.','O(V+E)','O(V+E) graph');
add('dijkstra','Dijkstra shortest paths','Graphs','graph','A-B:2, A-C:5, B-C:1, B-D:4, C-D:2','A','Start node','Relax nonnegative weighted edges from the nearest unsettled node.','O(V²+E)','O(V+E) graph');
add('memory','Pointers & memory','Foundations','memory','12, 45, 8, 90, 26','0','Start index','Read contiguous simulated memory and advance a pointer.','O(n) traversal','O(n) array');
add('recursion','Recursion · factorial','Foundations','stack','5','','','Push function calls and return values through the call stack.','O(n)','O(n)');
add('heap','Min-heap insertion','Advanced','tree','18, 7, 24, 12, 4','','','Insert in a complete tree and sift values upward.','O(n log n) build','O(n)');
add('hash','Hash table · linear probing','Advanced','hash','8, 15, 2, 9, 16','7','Table capacity (3–9)','Map keys to buckets and probe on collisions.','O(1) avg; O(n) worst','O(m)');
add('dp','Dynamic programming · Fibonacci','Advanced','dp','7','','','Reuse the previous two computed results in a table.','O(n)','O(n)');
const nums=(raw,min=1,max=10)=>{const a=String(raw).trim()===''?[]:String(raw).split(',').map(x=>x.trim());if(a.length<min||a.length>max||a.some(x=>!/^[-+]?\d{1,4}$/.test(x)))throw Error('Enter '+min+'–'+max+' comma-separated integers, up to four digits.');return a.map(Number)};
const names=raw=>{let a=String(raw).trim()===''?[]:String(raw).split(',').map(x=>x.trim());if(a.length>8||a.some(x=>!/^[\w-]{1,8}$/.test(x)))throw Error('Use up to 8 labels (1–8 letters, digits, underscore or hyphen).');return a};
const int=(v,name='Value')=>{if(!/^[-+]?\d{1,4}$/.test(String(v).trim()))throw Error(name+' must be an integer.');return Number(v)};
const items=a=>a.map((v,i)=>({id:'v'+i,v,color:i}));
const decl=a=>'vector<int> a = {'+a.join(', ')+'};';
const strList=a=>'{'+a.map(v=>JSON.stringify(v)).join(', ')+'}';
const idx=(a,i)=>{if(!Number.isInteger(i)||i<0||i>=a.length)throw Error('Index '+i+' is out of bounds.');return i};
function recorder(meta,source,pseudo,initial){
 let state={items:[],vars:{},active:[],done:[],...clone(initial)},frames=[],metrics={comparisons:0,swaps:0,writes:0,visits:0,operations:0};
 function step(op,line,pl,message,updates={},opts={}){
   if(frames.length>=1500)throw Error('Trace exceeds 1,500 steps. Use a smaller example.');
   const prior=clone(state);
   state={...state,active:[],...clone(updates)};
   if(op==='compare')metrics.comparisons++;
   if(op==='swap')metrics.swaps++;
   if(op==='write')metrics.writes+=updates.writeCount||1;
   if(op==='visit')metrics.visits++;
   if(op!=='start'&&op!=='complete')metrics.operations++;
   const after=clone(state), keys=new Set([...Object.keys(prior.vars||{}),...Object.keys(after.vars||{})]);
   const changes=[...keys].filter(k=>JSON.stringify(prior.vars?.[k])!==JSON.stringify(after.vars?.[k])).map(k=>({key:k,before:prior.vars?.[k],after:after.vars?.[k]}));
   frames.push({...after,stepId:frames.length,op,phase:opts.phase||({start:'Initial state',compare:'Compare values',swap:'Swap positions',write:'Update value',visit:'Visit node',complete:'Complete'}[op]||op),message,line,sourceLine:line,pseudoLine:pl,beforeState:prior,afterState:after,changedVariables:changes,metrics:{...metrics},condition:opts.condition||null,prediction:opts.prediction||null,output:opts.output});
   return frames.at(-1);
 }
 function result(output){return {meta,source,pseudo,frames,output,metrics:{...metrics},view:meta.view};}
 return {step,result,get state(){return state}};
}
const stateArr=(arr,vars={},active=[],done=[],extra={})=>({items:clone(arr),vars:{...vars,'Current array':fmt(arr.map(x=>x.v))},active,done,...extra});
function sortBuild(key,raw){
 const a=nums(raw,0,10),arr=items(a),n=a.length,meta=C[key];let src,ps;
 if(key==='sort'){src=[decl(a),'int n = a.size();','for (int end = n-1; end > 0; --end) {','  for (int j = 0; j < end; ++j) {','    if (a[j] > a[j+1])','      swap(a[j], a[j+1]);','  }','}'];ps=['SET array and n','FOR end from n-1 down to 1','  FOR j from 0 to end-1','    IF A[j] > A[j+1]','      SWAP A[j], A[j+1]','  END pass'];}
 if(key==='selection'){src=[decl(a),'int n = a.size();','for (int i=0; i<n-1; ++i) {','  int m=i;','  for (int j=i+1; j<n; ++j) {','    if (a[j]<a[m]) m=j;','  }','  if (m!=i) swap(a[i],a[m]);','}'];ps=['SET array and n','FOR each unsorted position i','  SET minimum = i','  FOR each remaining j','    IF A[j] < A[min], update min','  SWAP i and min if different','END pass'];}
 if(key==='insertion'){src=[decl(a),'int n = a.size();','for (int i=1; i<n; ++i) {','  int j=i;','  while (j>0 && a[j-1]>a[j]) {','    swap(a[j-1],a[j]);','    --j;','  }','}'];ps=['SET array and n','FOR i from 1 to n-1','  SET j=i','  WHILE j>0 and A[j-1]>A[j]','    SWAP adjacent elements','    DECREMENT j','END pass'];}
 if(key==='merge'){src=[decl(a),'void mergeSort(vector<int>& a,int l,int r) {','  if (l>=r) return;','  int m=(l+r)/2;','  mergeSort(a,l,m); mergeSort(a,m+1,r);','  vector<int> tmp;','  int i=l,j=m+1;','  while(i<=m && j<=r) {','    if(a[i]<=a[j]) tmp.push_back(a[i++]);','    else tmp.push_back(a[j++]);','  }','  while(i<=m) tmp.push_back(a[i++]);','  while(j<=r) tmp.push_back(a[j++]);','  for(int k=l;k<=r;++k) a[k]=tmp[k-l];','}','// Call mergeSort(a,0,a.size()-1);'];ps=['SET array','IF segment has <=1 value, return','SPLIT at midpoint','SORT both halves','COMPARE next candidates','APPEND smaller to temp','APPEND remaining values','COPY merged segment back'];}
 if(key==='quick'){src=[decl(a),'void quickSort(vector<int>& a,int l,int r) {','  if(l>=r) return;','  int p=a[r], i=l;','  for(int j=l;j<r;++j) {','    if(a[j]<p) {','      swap(a[i],a[j]); ++i;','    }','  }','  swap(a[i],a[r]);','  quickSort(a,l,i-1); quickSort(a,i+1,r);','}','// Call quickSort(a,0,a.size()-1);'];ps=['SET array','IF segment has <=1 value, return','SELECT last pivot','FOR j in segment','  IF A[j] < pivot','    SWAP into left partition; i++','PLACE pivot','RECURSE on both partitions'];}
 const r=recorder(meta,src,ps,stateArr(arr));let done=[];
 const emit=(op,l,p,msg,vars={},active=[],extra={},opts={})=>r.step(op,l,p,msg,stateArr(arr,vars,active,done,extra),opts);
 const compare=(l,p,i,j,op,vars={})=>{let x=arr[i].v,y=arr[j].v,yes=op==='>'?x>y:op==='<'?x<y:x<=y,expression=x+' '+op+' '+y;emit('compare',l,p,'Evaluate '+expression+' → '+yes,{...vars,'Left':x,'Right':y,'Condition':yes},[arr[i].id,arr[j].id],{}, {condition:{expression,result:yes},prediction:{question:'Is '+expression+' true?',options:['true','false'],answer:String(yes),explanation:expression+' evaluates to '+yes+'.'}});return yes};
 const swap=(l,p,i,j,vars={})=>{const x=arr[i],y=arr[j];[arr[i],arr[j]]=[y,x];emit('swap',l,p,'Swap '+x.v+' ↔ '+y.v,{...vars,'Swap':x.v+' ↔ '+y.v},[x.id,y.id],{swapIndices:[i,j]},{phase:'Swap positions'});};
 emit('start',0,0,'Initialize the original input. The displayed source declaration stays unchanged.',{n});
 if(key==='sort')for(let end=n-1;end>0;end--){emit('loop',2,1,'Begin pass ending at index '+end,{end});for(let j=0;j<end;j++){emit('loop',3,2,'Compare adjacent indices '+j+' and '+(j+1),{end,j});if(compare(4,3,j,j+1,'>',{end,j,'a[j]':arr[j].v,'a[j+1]':arr[j+1].v}))swap(5,4,j,j+1,{end,j,'a[j]':arr[j+1].v,'a[j+1]':arr[j].v,'Previous condition':true});}done.push(arr[end].id);emit('pass',6,5,'Index '+end+' has reached its final position.',{end,pass:n-end});}
 if(key==='selection')for(let i=0;i<n-1;i++){let m=i;emit('loop',3,2,'Minimum candidate begins at index '+i,{i,min:m},[arr[m].id]);for(let j=i+1;j<n;j++){if(compare(5,4,j,m,'<',{i,j,min:m})){m=j;emit('assign',5,4,'Update the minimum index to '+m,{i,j,min:m},[arr[m].id]);}}if(m!==i)swap(7,5,i,m,{i,min:m});done.push(arr[i].id);emit('pass',8,6,'Sorted prefix advances.',{i,min:m});}
 if(key==='insertion')for(let i=1;i<n;i++){let j=i;emit('loop',3,2,'Insert value at index '+i+' into the sorted prefix.',{i,j});while(j>0&&compare(4,3,j-1,j,'>',{i,j})){swap(5,4,j-1,j,{i,j});j--;emit('assign',6,5,'Move j left to '+j,{i,j});}done=arr.slice(0,i+1).map(x=>x.id);emit('pass',7,6,'Prefix is sorted.',{i,j});}
 if(key==='merge'){
 function merge(l,h){if(l>=h)return;let m=Math.floor((l+h)/2);emit('loop',3,2,'Split ['+l+', '+h+'] at '+m,{l,m,r:h},[],{lo:l,hi:h});merge(l,m);merge(m+1,h);let i=l,j=m+1,tmp=[];while(i<=m&&j<=h){let take=compare(8,4,i,j,'<=',{l,m,r:h,i,j,tmp:fmt(tmp.map(x=>x.v))});tmp.push(take?arr[i++]:arr[j++]);emit('append',take?8:9,5,'Append '+tmp.at(-1).v+' to temporary merge buffer.',{i,j,buffer:fmt(tmp.map(x=>x.v))},[tmp.at(-1).id]);}while(i<=m){tmp.push(arr[i++]);emit('append',11,6,'Append left remainder.',{i,j,buffer:fmt(tmp.map(x=>x.v))},[tmp.at(-1).id]);}while(j<=h){tmp.push(arr[j++]);emit('append',12,6,'Append right remainder.',{i,j,buffer:fmt(tmp.map(x=>x.v))},[tmp.at(-1).id]);}
 // Commit merge atomically for identity-safe visualization; each C++ write is logically represented by the merged segment and write count below.
 arr.splice(l,h-l+1,...tmp);emit('write',13,7,'Copy merged segment ['+l+', '+h+'] back to the array.',{l,r:h,buffer:fmt(tmp.map(x=>x.v)),writes:h-l+1},tmp.map(x=>x.id),{writeCount:h-l+1});}
 merge(0,n-1);}
 if(key==='quick'){function quick(l,h){if(l>=h)return;let p=arr[h].v,i=l;emit('loop',3,2,'Choose pivot '+p+' at index '+h,{l,r:h,p,i},[arr[h].id]);for(let j=l;j<h;j++){if(compare(5,4,j,h,'<',{l,r:h,p,i,j})){if(i!==j)swap(6,5,i,j,{i,j,p});else emit('assign',6,5,'Value already in left partition.',{i,j,p},[arr[i].id]);i++;}}if(i!==h)swap(9,6,i,h,{i,p});done.push(arr[i].id);emit('partition',9,6,'Pivot '+p+' is placed at index '+i,{i,p},[arr[i].id]);quick(l,i-1);quick(i+1,h);}quick(0,n-1);}
 done=arr.map(x=>x.id);emit('complete',src.length-1,ps.length-1,'Sorted output: '+fmt(arr.map(x=>x.v)),{Result:fmt(arr.map(x=>x.v))});return r.result(arr.map(x=>x.v));
}
function searchBuild(key,raw,extra){
 const a=nums(raw,0,12),target=int(extra,'Target'),arr=items(a),n=a.length;if(key==='search'&&a.some((v,i)=>i&&v<a[i-1]))throw Error('Binary search requires ascending input.');let src,ps;
 if(key==='search'){src=[decl(a),'int target = '+target+';','int lo=0, hi=int(a.size())-1, result=-1;','while(lo<=hi) {','  int mid=lo+(hi-lo)/2;','  if(a[mid]==target) { result=mid; break; }','  if(a[mid]<target) lo=mid+1;','  else hi=mid-1;','}'];ps=['INITIALIZE target and search interval','WHILE low <= high','  COMPUTE midpoint','  IF equal, return mid','  IF smaller, search right','  ELSE search left','RETURN result'];}
 else{src=[decl(a),'int target = '+target+', result=-1;','for(int i=0; i<a.size(); ++i) {','  if(a[i]==target) { result=i; break; }','}'];ps=['SET array and target','FOR each index i','  IF equal, return index','END loop'];}
 src.push('return result;');
 if(key==='linear')ps.push('RETURN result');
 let lo=0,hi=n-1,mid=-1,result=-1;const r=recorder(C[key],src,ps,stateArr(arr,{},[],[],{lo,hi,target}));
 const em=(op,line,pl,msg,active=[],vars={},opts={})=>r.step(op,line,pl,msg,stateArr(arr,{low:lo,high:hi,target,...vars},active,result>=0?[arr[result].id]:[],{lo,hi,target}),opts);
 em('start',0,0,'Search target '+target+'.');
 if(key==='linear'){for(let i=0;i<n;i++){lo=i;const eq=a[i]===target;em('compare',3,2,'Compare '+a[i]+' with '+target,[arr[i].id],{i,'a[i]':a[i],Condition:eq},{condition:{expression:a[i]+' == '+target,result:eq},prediction:{question:'Does index '+i+' match target?',options:['true','false'],answer:String(eq),explanation:a[i]+' == '+target+' is '+eq+'.'}});if(eq){result=i;break;}}}
 else while(lo<=hi){mid=Math.floor((lo+hi)/2);em('loop',4,2,'Midpoint is index '+mid+' (value '+a[mid]+').',[arr[mid].id],{mid,'a[mid]':a[mid]});let eq=a[mid]===target;em('compare',5,3,'Evaluate '+a[mid]+' == '+target+' → '+eq,[arr[mid].id],{mid,'a[mid]':a[mid],Condition:eq},{condition:{expression:a[mid]+' == '+target,result:eq},prediction:{question:'Is midpoint the target?',options:['true','false'],answer:String(eq),explanation:'Equality evaluates to '+eq+'.'}});if(eq){result=mid;break;}let smaller=a[mid]<target,empty=smaller?mid===hi:mid===lo;em('compare',6,4,'Evaluate '+a[mid]+' < '+target+' → '+smaller,[arr[mid].id],{mid,Condition:smaller},{condition:{expression:a[mid]+' < '+target,result:smaller},prediction:{question:'Which half remains?',options:['Left','Right','Neither'],answer:empty?'Neither':smaller?'Right':'Left',explanation:empty?'Removing the midpoint leaves no candidates.':'Midpoint '+a[mid]+' is '+(smaller?'smaller':'larger')+' than target.'}});if(smaller)lo=mid+1;else hi=mid-1;em('narrow',smaller?6:7,smaller?4:5,lo>hi?'No candidates remain. Low is now greater than high.':'Keep '+(smaller?'right':'left')+' range ['+lo+', '+hi+'].',[],{mid});}
 if(result===-1&&key==='linear'){lo=n;hi=n-1;}em('complete',src.length-1,ps.length-1,result<0?'Target not found. Return −1.':'Found target at index '+result+'.',result>=0?[arr[result].id]:[],{Result:result},{phase:result>=0?'Target found':'Not found'});return r.result(result);
}
function arrayBuild(raw,extra){
 const a=nums(raw,0,12),arr=items(a),ops=String(extra).split(',').map(x=>x.trim()).filter(Boolean);if(ops.length>20)throw Error('Maximum 20 operations.');
 let list=ops.map(op=>{let m=/^(read|set)\s+(\d+)(?:\s+([-+]?\d{1,4}))?$/.exec(op);if(!m||m[1]==='set'&&m[3]===undefined||m[1]==='read'&&m[3]!==undefined)throw Error('Use read 2, set 1 9.');let i=idx(a,+m[2]);return {kind:m[1],i,v:+m[3]}}),src=[decl(a),...list.map(o=>o.kind==='read'?'cout << a['+o.i+'];':'a['+o.i+'] = '+o.v+';')],ps=['INITIALIZE array','READ value at index','WRITE value at index'],r=recorder(C.array,src,ps,stateArr(arr));r.step('start',0,0,'Allocate indexed array.',stateArr(arr,{size:a.length}));list.forEach((o,k)=>{let old=arr[o.i].v;if(o.kind==='set')arr[o.i].v=o.v;r.step(o.kind==='set'?'write':'read',k+1,o.kind==='set'?2:1,o.kind==='set'?'Write '+o.v+' at index '+o.i+' (was '+old+').':'Read '+old+' at index '+o.i+'.',stateArr(arr,{index:o.i,previous:old,value:arr[o.i].v},[arr[o.i].id]),{phase:o.kind==='set'?'Write value':'Read value'});});return r.result(arr.map(x=>x.v));
}
function linearDS(key,raw,extra){
 const a=names(raw),arr=items(a),ops=String(extra).split(',').map(x=>x.trim()).filter(Boolean).map(x=>x==='−'?'-':x);if(ops.length>20||ops.some(x=>x!=='-'&&!/^\+[\w-]{1,8}$/.test(x)))throw Error('Operations must be +label or − (up to 20).');
 let type=key==='stack'?'stack':key==='queue'?'queue':'list',rem=key==='stack'?'top':key==='queue'?'front':'front';
 const src=[type+'<string> ds;','for (string x : vector<string>'+strList(a)+') ds.'+(key==='linked'?'push_back':'push')+'(x);',...ops.map(x=>x[0]==='+'?'ds.'+(key==='linked'?'push_back':'push')+'('+JSON.stringify(x.slice(1))+');':'if (!ds.empty()) ds.'+(key==='linked'?'pop_front':'pop')+'();')];
 const ps=['INITIALIZE '+key,'ADD at '+(key==='stack'?'top':'rear'),'IF empty, cannot remove','REMOVE '+rem],r=recorder(C[key],src,ps,{items:clone(arr)});let serial=arr.length;
 const state=(more={},active=[],removed=null)=>({items:clone(arr),active,removed,vars:{size:arr.length,[key==='stack'?'top':'front']:arr.length?arr[key==='stack'?arr.length-1:0].v:'Empty',...(key!=='stack'?{rear:arr.at(-1)?.v??'Empty'}:{}),...more,'Current structure':fmt(arr.map(x=>x.v))}});
 r.step('start',1,0,'Initialize '+key+' with '+fmt(a)+'.',state());ops.forEach((op,k)=>{if(op[0]==='+'){if(arr.length>=9)throw Error('Maximum 9 live items. Remove an item before adding.');let it={id:'v'+serial,v:op.slice(1),color:serial++};arr.push(it);r.step('push',k+2,1,'Add '+it.v+' at '+(key==='stack'?'top':'rear')+'.',state({added:it.v},[it.id]),{phase:key==='queue'?'Enqueue':key==='linked'?'Append':'Push'});}
 else if(!arr.length)r.step('underflow',k+2,2,'Container is empty; removal is skipped.',state({operation:'underflow'}),{phase:'Underflow'});
 else{let before=arr.map(x=>x.v),it=key==='stack'?arr.pop():arr.shift(),options=[...new Set([it.v,...before.filter(x=>x!==it.v)])].slice(0,4);if(options.length<2)options.push('None');r.step('pop',k+2,3,'Remove '+it.v+' from '+rem+'.',state({removed:it.v},[],it),{phase:key==='queue'?'Dequeue':key==='linked'?'Remove head':'Pop',prediction:{question:'Which item will be removed next?',options,answer:it.v,explanation:it.v+' is at the '+rem+'.'}});}});return r.result(arr.map(x=>x.v));
}
function graphParse(raw,extra,weighted=false){
 let entries=String(raw).split(',').map(v=>v.trim()).filter(Boolean),edges=[],nodes=[],weights={};const pat=weighted?/^([A-Za-z0-9]{1,3})\s*-\s*([A-Za-z0-9]{1,3})\s*:\s*(\d{1,3})$/:/^([A-Za-z0-9]{1,3})\s*([->])\s*([A-Za-z0-9]{1,3})$/;
 if(!entries.length||entries.length>20)throw Error('Enter 1–20 edges, like A-B'+(weighted?':2':' or A>B for directed edges')+'.');
 let arcs=[];entries.forEach(e=>{let m=pat.exec(e);if(!m)throw Error('Invalid edge '+e);let a=m[1],b=weighted?m[2]:m[3],w=weighted?+m[3]:1,directed=!weighted&&m[2]==='>';if(a===b)throw Error('Use edges between different nodes.');nodes.push(a,b);edges.push([a,b]);arcs.push({a,b,w,directed});weights[a+'|'+b]=w;});nodes=[...new Set(nodes)];if(nodes.length>9)throw Error('Use up to 9 nodes.');let start=extra.trim();if(!nodes.includes(start))throw Error('Start must be an existing node.');let adj=Object.fromEntries(nodes.map(n=>[n,[]]));arcs.forEach(({a,b,w,directed})=>{adj[a].push([b,w]);if(!directed)adj[b].push([a,w]);});return {nodes,edges,adj,start,weights,arcs};
}
function graphBuild(key,raw,extra){
 const {nodes,edges,adj,start,arcs,weights}=graphParse(raw,extra,key==='dijkstra'),arr=nodes.map((v,i)=>({id:v,v,color:i})),adjCode='map<string, vector<string>> adj = {'+nodes.map(n=>'{'+JSON.stringify(n)+', '+strList(adj[n].map(([v])=>v))+'}').join(', ')+'};';
 let src,ps,seen=[],visited=[],frontier=[],dist={};
 if(key==='graph'){src=[adjCode,'string start = '+JSON.stringify(start)+';','queue<string> q; set<string> seen;','q.push(start); seen.insert(start);','while (!q.empty()) {','  string u=q.front(); q.pop();','  for (auto v: adj[u]) {','    if (!seen.count(v)) {','      seen.insert(v); q.push(v);','    }','  }','}'];ps=['INITIALIZE queue and discovered set','WHILE queue not empty','  DEQUEUE & visit u','  FOR neighbor v','    IF undiscovered','      MARK and ENQUEUE'];}
 if(key==='dfs'){src=[adjCode,'set<string> seen;','void dfs(string u) {','  seen.insert(u);','  for (auto v: adj[u]) {','    if (!seen.count(v)) dfs(v);','  }','}','// Call dfs('+JSON.stringify(start)+');'];ps=['INITIALIZE start','MARK and visit u','FOR each neighbor','  IF undiscovered, recurse','RETURN from u'];}
 if(key==='dijkstra'){src=['map<string,vector<pair<string,int>>> adj = {'+nodes.map(n=>'{'+JSON.stringify(n)+', {'+adj[n].map(([v,w])=>'{'+JSON.stringify(v)+', '+w+'}').join(', ')+'}}').join(', ')+'};','string start = '+JSON.stringify(start)+';','map<string,int> d; set<string> done;','for(auto [v,edges]:adj) d[v]=INT_MAX;','d[start]=0;','while(true) {','  string u="";','  for(auto [v,x]:d) if(!done.count(v) && x!=INT_MAX && (u.empty() || x<d[u])) u=v;','  if(u.empty()) break; done.insert(u);','  for(auto [v,w]:adj[u]) {','    if(!done.count(v) && d[u]+w<d[v]) d[v]=d[u]+w;','  }','}'];ps=['SET all distances ∞; start = 0','SELECT nearest unsettled node','SETTLE selected node','FOR each neighbor','  CHECK shorter path','  UPDATE distance'];}
 const r=recorder(C[key],src,ps,{items:arr,edges,seen,visited,frontier,weights,arcs}),st=(vars={},active=[],edge=null)=>({items:arr,edges,seen:[...seen],visited:[...visited],frontier:[...frontier],weights,arcs,dist:{...dist},active,edge,vars:{...vars,Discovered:fmt(seen),Processed:fmt(visited),[key==='dfs'?'Call stack':'Queue / frontier']:fmt(frontier),...(key==='dijkstra'?{Distances:nodes.map(n=>n+': '+(dist[n]===null?'∞':dist[n])).join(' · ')}:{})}});
 if(key==='graph'){seen=[start];frontier=[start];r.step('start',3,0,'Discover '+start+' and enqueue it.',st({start},[start]));while(frontier.length){let options=[...new Set(frontier.concat(nodes.filter(n=>!frontier.includes(n))))].slice(0,4),u=frontier.shift();visited.push(u);r.step('visit',5,2,'Dequeue and process '+u+'.',st({u},[u]),{phase:'Visit '+u,prediction:{question:'Which node is next in the BFS queue?',options,answer:u,explanation:u+' was at the front.'}});for(let [v] of adj[u]){let unseen=!seen.includes(v);r.step('compare',7,4,'Inspect edge '+u+' → '+v+': '+(unseen?'undiscovered':'already discovered')+'.',st({u,v,undiscovered:unseen},[u,v],[u,v]),{condition:{expression:'!seen['+v+']',result:unseen}});if(unseen){seen.push(v);frontier.push(v);r.step('discover',8,5,'Discover '+v+' and enqueue it.',st({u,v},[u,v],[u,v]),{phase:'Discover '+v});}}}}
 else if(key==='dfs'){r.step('start',0,0,'Prepare depth-first traversal from '+start+'.',st({start}));function visit(u){seen.push(u);frontier.push(u);visited.push(u);r.step('visit',3,1,'Visit '+u+' and push its recursive frame.',st({u,depth:frontier.length},[u]),{phase:'Visit '+u});for(let [v] of adj[u]){let unseen=!seen.includes(v);r.step('compare',5,3,'Check neighbor '+v+' of '+u+'.',st({u,v,undiscovered:unseen},[u,v],[u,v]),{condition:{expression:'!seen['+v+']',result:unseen}});if(unseen)visit(v);}frontier.pop();r.step('return',7,4,'Return from '+u+'.',st({u},[u]));}visit(start);}
 else{dist=Object.fromEntries(nodes.map(n=>[n,null]));dist[start]=0;seen=[start];frontier=[start];r.step('start',4,0,'Start distance is 0; all others are unknown.',st({start},[start]));while(true){let u=nodes.filter(n=>!visited.includes(n)&&dist[n]!==null).sort((a,b)=>dist[a]-dist[b]||(a<b?-1:a>b?1:0))[0];if(!u)break;visited.push(u);frontier=frontier.filter(n=>n!==u);r.step('visit',8,2,'Settle '+u+' at distance '+dist[u]+'.',st({u,d:dist[u]},[u]));for(let [v,w] of adj[u]){if(visited.includes(v))continue;let cand=dist[u]+w,yes=dist[v]===null||cand<dist[v];r.step('compare',10,4,'Check '+u+'→'+v+': '+cand+' < '+(dist[v]===null?'∞':dist[v])+' ?',st({u,v,weight:w,candidate:cand},[u,v],[u,v]),{condition:{expression:'candidate < d[v]',result:yes}});if(yes){dist[v]=cand;if(!seen.includes(v))seen.push(v);if(!frontier.includes(v))frontier.push(v);r.step('write',10,5,'Relax '+v+' to distance '+cand+'.',st({u,v,distance:cand},[u,v],[u,v]));}}}}
 let output=key==='dijkstra'?dist:visited;r.step('complete',src.length-1,ps.length-1,key==='dijkstra'?'Shortest reachable distances finalized.':'Traversal: '+visited.join(' → '),st({Result:typeof output==='object'&&!Array.isArray(output)?JSON.stringify(output):fmt(output)}));return r.result(output);
}
function treeBuild(key,raw){
 const a=nums(raw,0,10);if(key!=='heap'&&new Set(a).size!==a.length)throw Error('Use distinct BST values.');let arr=[],edges=[],positions={},visited=[],seen=[],treeRoot=null,nodes={},serial=0;
 let src,ps;
 if(key==='heap'){src=[decl(a),'vector<int> h;','for(int x : a) {','  h.push_back(x); int i=h.size()-1;','  while(i>0 && h[(i-1)/2]>h[i]) {','    swap(h[(i-1)/2],h[i]); i=(i-1)/2;','  }','}'];ps=['INITIALIZE heap','APPEND to next open tree node','COMPARE parent with child','SWAP upward until heap property holds'];}
 else{let order=key==='preorder'?['visit','left','right']:key==='postorder'?['left','right','visit']:['left','visit','right'];let actions={left:'  traverse(node->left);',right:'  traverse(node->right);',visit:'  cout << node->value;'};src=[decl(a),'Node* insert(Node* node,int x) {','  if(!node) return new Node{x,nullptr,nullptr};','  if(x<node->value) node->left=insert(node->left,x);','  else node->right=insert(node->right,x);','  return node;','}','void traverse(Node* node) {','  if(!node) return;',...order.map(x=>actions[x]),'}','// Insert each input then traverse(root).'];ps=['INSERT value into BST','IF smaller, go left; otherwise right','CREATE new node','TRAVERSE node according to selected order','VISIT and output value','RETURN from subtree'];}
 const r=recorder(C[key],src,ps,{items:[],positions:{},edges:[],visited:[],seen:[]});
 function updatePositions(){
  positions={};edges=[];
  if(key==='heap'){arr.forEach((it,i)=>{let level=Math.floor(Math.log2(i+1)),k=i-(2**level-1);positions[it.id]={x:(k+.5)/2**level,level,fraction:true};if(i)edges.push([arr[Math.floor((i-1)/2)].id,it.id]);});}
  else{let order=0;function rec(node,depth=0){if(!node)return;rec(node.left,depth+1);positions[node.id]={x:order++,level:depth};if(node.left)edges.push([node.id,node.left.id]);if(node.right)edges.push([node.id,node.right.id]);rec(node.right,depth+1);}rec(treeRoot);}
 }
 function st(vars={},active=[]){updatePositions();return {items:clone(arr),edges:clone(edges),positions:clone(positions),visited:[...visited],seen:[...seen],active,vars:{...vars,'Output':fmt(visited.map(id=>arr.find(x=>x.id===id)?.v))}};}
 r.step('start',0,0,'Begin with an empty tree.',st({}));
 if(key==='heap'){a.forEach(x=>{let it={id:'n'+serial,v:x,color:serial++};arr.push(it);let i=arr.length-1;r.step('push',3,1,'Append '+x+' at index '+i+'.',st({i},[it.id]));while(i>0){let par=Math.floor((i-1)/2),yes=arr[par].v>arr[i].v;r.step('compare',4,2,'Compare parent '+arr[par].v+' with child '+arr[i].v+'.',st({i,parent:par,condition:yes},[arr[par].id,arr[i].id]),{condition:{expression:'h[parent] > h[i]',result:yes}});if(!yes)break;
 let lhs=arr[par],rhs=arr[i];[arr[par],arr[i]]=[rhs,lhs];r.step('swap',5,3,'Sift '+rhs.v+' upward.',st({i,parent:par},[lhs.id,rhs.id]));i=par;}});r.step('complete',7,3,'Min-heap root is the minimum.',st({Result:fmt(arr.map(x=>x.v))}));return r.result(arr.map(x=>x.v));}
 a.forEach(v=>{let node={id:'n'+serial,v,color:serial++,left:null,right:null};if(!treeRoot){treeRoot=node;arr.push(node);r.step('push',2,2,'Create root '+v+'.',st({value:v},[node.id]));return;}
 let cur=treeRoot;while(true){let left=v<cur.v,field=left?'left':'right';r.step('compare',left?3:4,1,'Compare '+v+' with '+cur.v+'; follow '+field+'.',st({value:v,current:cur.v,direction:field},[cur.id]),{condition:{expression:v+' < '+cur.v,result:left}});if(cur[field])cur=cur[field];else{cur[field]=node;arr.push(node);r.step('push',2,2,'Insert '+v+' as '+field+' child.',st({value:v,parent:cur.v},[node.id,cur.id]));break;}}});
 const order=key==='preorder'?['visit','left','right']:key==='postorder'?['left','right','visit']:['left','visit','right'];
 function trav(node,depth=0){if(!node)return;seen.push(node.id);for(let action of order){let line=9+order.indexOf(action);if(action==='visit'){visited.push(node.id);r.step('visit',line,4,'Visit '+node.v+'; append to traversal output.',st({current:node.v,depth},[node.id]),{phase:'Visit '+node.v});}else{r.step('recurse',line,3,'Explore '+action+' subtree of '+node.v+'.',st({current:node.v,depth,direction:action},[node.id]));trav(node[action],depth+1);}}}
 trav(treeRoot);let out=visited.map(id=>arr.find(x=>x.id===id).v);r.step('complete',12,5,'Traversal output: '+fmt(out),st({Result:fmt(out)}));return r.result(out);
}
function memoryBuild(raw,extra){
 const a=nums(raw,1,10),arr=items(a),start=int(extra||'0','Start index');idx(a,start);
 const src=[decl(a),'int* p = a.data() + '+start+';','for(int i='+start+';i<a.size();++i) {','  cout << *p;','  ++p;','}','// One-past-end: do not dereference.'],ps=['ALLOCATE array','SET pointer to index '+start,'READ value at pointer','INCREMENT pointer','STOP at one-past-end'],r=recorder(C.memory,src,ps,{items:arr,ptr:start});
 const st=(p,active=[],more={})=>({items:arr,ptr:p,active,vars:{p:addr(p),'Index':p,'*p':p<a.length?a[p]:'Not dereferenceable',...more,'Address note':'Simulated 4-byte int cells'}});
 r.step('start',1,1,'Pointer p holds simulated address '+addr(start)+'.',st(start,[arr[start].id]));
 let out=[];for(let i=start;i<a.length;i++){out.push(a[i]);r.step('read',3,2,'Dereference '+addr(i)+' to read '+a[i]+'.',st(i,[arr[i].id]),{prediction:{question:'What is the value at '+addr(i)+'?',options:[...new Set([a[i],...a,a[i]+1])].slice(0,4).map(String),answer:String(a[i]),explanation:'The memory cell contains '+a[i]+'.'}});r.step('move',4,3,'Increment p by one int.',st(i+1,i+1<a.length?[arr[i+1].id]:[]));}
 r.step('complete',6,4,'Pointer is one past the array; reading is invalid.',st(a.length),{phase:'One-past-end'});return r.result(out);
}
function recursionBuild(raw){
 let n=int(raw,'n');if(n<0||n>9)throw Error('Factorial supports n in 0–9.');let stack=[],ret=null,src=['int factorial(int n) {','  if(n<=1) return 1;','  int child = factorial(n-1);','  return n*child;','}','// Call factorial('+n+');'],ps=['CALL factorial(n)','IF n<=1, return 1','CALL factorial(n-1)','MULTIPLY n by child result','RETURN result'],r=recorder(C.recursion,src,ps,{items:[]});
 const st=(vars={},active=[])=>({items:clone(stack),active,vars:{depth:stack.length,...vars}});r.step('start',5,0,'Evaluate factorial('+n+').',st({n}));
 function fact(x){let it={id:'call'+x,v:'f('+x+')',color:x};stack.push(it);r.step('push',0,0,'Push call factorial('+x+').',st({n:x},[it.id]));let v;if(x<=1){v=1;r.step('compare',1,1,'Base case: return 1.',st({n:x,value:1},[it.id]),{condition:{expression:x+' <= 1',result:true}});}else{r.step('compare',1,1,'Not the base case; recurse.',st({n:x},[it.id]),{condition:{expression:x+' <= 1',result:false}});let child=fact(x-1);v=x*child;r.step('assign',3,3,x+' × '+child+' = '+v,st({n:x,child,result:v},[it.id]));}stack.pop();r.step('pop',x<=1?1:3,4,'Return '+v+' to caller.',{...st({returned:v}),removed:it});return v;}
 ret=fact(n);r.step('complete',5,4,'Final factorial = '+ret,st({Result:ret}));return r.result(ret);
}
function hashBuild(raw,extra){
 const a=nums(raw,0,9),m=int(extra,'Capacity');if(m<3||m>9)throw Error('Use capacity 3–9.');if(a.length>m)throw Error('Too many keys for this capacity.');
 let table=Array(m).fill(null),arr=table.map((v,i)=>({id:'b'+i,v:'—',color:i}));let src=[decl(a),'const int m='+m+';','vector<optional<int>> table(m);','for(int key:a) {','  int i=((key%m)+m)%m;','  while(table[i].has_value()) i=(i+1)%m;','  table[i]=key;','}'],ps=['ALLOCATE empty buckets','HASH key to index','WHILE occupied, probe next','INSERT key'],r=recorder(C.hash,src,ps,{items:arr});const st=(vars={},active=[])=>({items:clone(arr),active,vars:{capacity:m,...vars,Table:fmt(table.map(x=>x===null?'—':x))}});r.step('start',2,0,'Allocate '+m+' empty buckets.',st());for(let key of a){let i=((key%m)+m)%m;r.step('assign',4,1,'Hash '+key+' to bucket '+i+'.',st({key,index:i},[arr[i].id]));while(table[i]!==null){r.step('compare',5,2,'Bucket '+i+' occupied by '+table[i]+'. Probe next.',st({key,index:i},[arr[i].id]),{condition:{expression:'table[i] occupied',result:true}});i=(i+1)%m;}table[i]=key;arr[i].v=key;r.step('write',6,3,'Insert '+key+' at bucket '+i+'.',st({key,index:i},[arr[i].id]));}r.step('complete',7,3,'Hash table populated.',st({Result:fmt(table.map(x=>x===null?'—':x))}));return r.result(table);
}
function dpBuild(raw){
 let n=int(raw,'n');if(n<0||n>12)throw Error('Use n in 0–12.');let arr=Array.from({length:n+1},(_,i)=>({id:'d'+i,v:'—',color:i})),f=Array(n+1).fill(null),src=['int n='+n+';','vector<int> dp(n+1);','dp[0]=0;','if(n>=1) dp[1]=1;','for(int i=2;i<=n;++i) {','  dp[i]=dp[i-1]+dp[i-2];','}','// result: dp[n]'],ps=['ALLOCATE table','SET base cases','FOR i from 2 to n','  SUM the two previous values','RETURN dp[n]'],r=recorder(C.dp,src,ps,{items:arr});
 const st=(vars={},active=[],done=[])=>({items:clone(arr),active,done,vars:{n,...vars,Table:fmt(f.map(x=>x===null?'—':x))}});let done=[];r.step('start',1,0,'Allocate '+(n+1)+' DP cells.',st());f[0]=0;arr[0].v=0;done.push(arr[0].id);r.step('write',2,1,'Base case dp[0]=0.',st({i:0},[arr[0].id],done));if(n>=1){f[1]=1;arr[1].v=1;done.push(arr[1].id);r.step('write',3,1,'Base case dp[1]=1.',st({i:1},[arr[1].id],done));}
 for(let i=2;i<=n;i++){r.step('loop',4,2,'Read previously computed dp['+(i-1)+'] and dp['+(i-2)+'].',st({i,left:f[i-1],right:f[i-2]},[arr[i-1].id,arr[i-2].id],done));f[i]=f[i-1]+f[i-2];arr[i].v=f[i];done.push(arr[i].id);r.step('write',5,3,'dp['+i+']='+f[i-1]+'+'+f[i-2]+'='+f[i]+'.',st({i,value:f[i]},[arr[i].id,arr[i-1].id,arr[i-2].id],done),{prediction:{question:'What will dp['+i+'] equal?',options:[...new Set([f[i],f[i]+1,Math.max(0,f[i]-1),f[i]*2])].map(String),answer:String(f[i]),explanation:'Add the two previous table entries.'}});}
 r.step('complete',7,4,'Fibonacci('+n+') = '+f[n]+'.',st({Result:f[n]},[arr[n].id],done));return r.result(f[n]);
}
function build(key,raw,extra=''){
 if(!C[key])throw Error('Unknown concept.');
 if(['sort','selection','insertion','merge','quick'].includes(key))return sortBuild(key,raw);
 if(['linear','search'].includes(key))return searchBuild(key,raw,extra);
 if(key==='array')return arrayBuild(raw,extra);
 if(['stack','queue','linked'].includes(key))return linearDS(key,raw,extra);
 if(['graph','dfs','dijkstra'].includes(key))return graphBuild(key,raw,extra);
 if(['tree','preorder','postorder','heap'].includes(key))return treeBuild(key,raw);
 if(key==='memory')return memoryBuild(raw,extra);
 if(key==='recursion')return recursionBuild(raw);
 if(key==='hash')return hashBuild(raw,extra);
 if(key==='dp')return dpBuild(raw);
}
const api={C,build,addr,recorder,clone,fmt,items};
if(typeof module!=='undefined')module.exports=api;else root.LogicEngine=api;
})(typeof window==='undefined'?globalThis:window);
