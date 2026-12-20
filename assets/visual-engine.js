// Deterministic browser-only traces. Work counts are teaching metrics, not timings.
export const LIMIT=24;
export function ints(raw,max=LIMIT,min=1) {
  const tokens=raw.trim().split(/[\s,]+/);
  if(tokens.length<min || tokens.length>max || tokens.some(v=>!/^[-+]?\d{1,3}$/.test(v))) throw Error('Enter '+min+' to '+max+' whole numbers from −999 to 999.');
  return tokens.map(Number);
}
export const scalar=raw=>ints(raw,1)[0];
export function rows(raw) {
  const grid=raw.trim().split(/[;\n]+/).map(r=>ints(r,6));
  if(grid.length>6||grid.some(r=>r.length!==grid[0].length)) throw Error('Enter a rectangle up to 6 × 6; separate rows with semicolons.');
  return grid;
}
export function trace(run,data) {
  const frames=[];
  let count=0;
  const emit=(label,message,values,active=[],vars={},extra={})=>{
    if(frames.length>=2500) throw Error('This trace exceeded its step limit. Try a smaller input.');
    if(label!=='Ready'&&label!=='Done') count++;
    frames.push(structuredClone({label,message,values,active,vars,count,...extra}));
  };
  run(data,emit);
  return frames;
}
export function arrayRun(kind) {
  return ({a,target},e)=>{
    const v=[...a], start=[...a], ids=a.map((_,i)=>i);
    let comparisons=0,writes=0;
    const step=(label,msg,active=[],vars={},extra={})=>e(label,msg,v,active,{comparisons,writes,...vars},{ids,...extra});
    const write=(index,value)=>{v[index]=value;writes++};
    const swap=(i,j)=>{if(i!==j){const temp=v[i];write(i,v[j]);write(j,temp)}};
    step('Ready','Start with '+v.length+' values.',[],target==null?{}:{target});
    if(kind==='sum'||kind==='prefix') {
      let sum=0;
      for(let i=0;i<v.length;i++){sum+=start[i];if(kind==='prefix')write(i,sum);step('Accumulate','Add '+start[i]+'. The running total is now '+sum+'.',[i],{index:i,sum});}
      return step('Done',kind==='prefix'?'Prefix totals: '+v.join(', '):'The total is '+sum+'.',[],{sum});
    }
    if(kind==='linear'||kind==='binary'||kind==='two-pointer'){
      let lo=0,hi=v.length-1, found=-1, pair=[];
      while(lo<=hi && (kind!=='two-pointer'||lo<hi)){
        const i=kind==='binary'?lo+Math.floor((hi-lo)/2):lo;
        const value=kind==='two-pointer'?v[lo]+v[hi]:v[i];
        const active=kind==='two-pointer'?[lo,hi]:[i];
        const vars={lo,hi,index:i,target,value};
        comparisons++;
        step('Compare',kind==='two-pointer'?v[lo]+' + '+v[hi]+' = '+value+'. Target '+target+'.':'Compare '+value+' at index '+i+' with target '+target+'.',active,vars,{range:[lo,hi],operation:'compare'});
        if(value===target){found=i;pair=active;break;}
        let reason;
        if(kind==='linear'){lo++;reason=value+' is not the target, so check the next slot.';}
        else if(value<target){lo=kind==='two-pointer'?lo+1:i+1;reason=kind==='two-pointer'?'This sum is too small. Moving the left pointer right can increase it.':value+' is below '+target+'. Values to its left are no larger, so rule out that half.';}
        else {hi=kind==='two-pointer'?hi-1:i-1;reason=kind==='two-pointer'?'This sum is too large. Moving the right pointer left can decrease it.':value+' is above '+target+'. Values to its right are no smaller, so rule out that half.';}
        step('Narrow',lo<=hi?reason+' Keep indices '+lo+' through '+hi+'.':reason+' No candidates remain.',[],{lo,hi,target},{range:[lo,hi],operation:value<target?'raise-low':'lower-high'});
      }
      return step('Done',found<0?'No match was found.':kind==='two-pointer'?'Found a pair at indices '+pair.join(' and ')+'.':'Found the target at index '+found+'.',pair,{found,target},{range:[lo,hi],operation:found<0?'missing':'found'});
    }
    if(kind==='window'||kind==='kadane'){
      let sum=0,best=-Infinity,lo=0,win=[];
      for(let i=0;i<v.length;i++){
        if(kind==='window'){
          sum+=v[i];
          if(i>=target)sum-=v[i-target];
          lo=Math.max(0,i-target+1);
          if(i+1>=target&&sum>best){best=sum;win=[lo,i];}
        } else {
          if(i===0||sum<0){sum=v[i];lo=i;}else sum+=v[i];
          if(sum>best){best=sum;win=[lo,i];}
        }
        step('Accumulate','The range from '+lo+' to '+i+' sums to '+sum+'.',[i],{sum,best:Number.isFinite(best)?best:'—'},{range:[lo,i]});
      }
      return step('Done','Largest sum: '+best+' (indices '+win.join('–')+').',win,{best},{range:win});
    }
    const cmp=(i,j,less=false)=>{comparisons++; step('Compare','Compare '+v[i]+' and '+v[j]+'.',[i,j]);return less?v[i]<v[j]:v[i]>v[j];};
    const exchange=(i,j)=>{if(i!==j){swap(i,j);[ids[i],ids[j]]=[ids[j],ids[i]];step('Write','Exchange the values at '+i+' and '+j+'.',[i,j]);}};
    if(kind==='bubble') {
      for(let j=v.length-1;j>0;j--){let changed=false;for(let i=0;i<j;i++){if(cmp(i,i+1)){exchange(i,i+1);changed=true;}}if(!changed)break;}
    } else if(kind==='merge'){
      const merge=(l,r,depth=0)=>{
        if(r-l<2)return;
        const m=Math.floor((l+r)/2);merge(l,m,depth+1);merge(m,r,depth+1);
        const left=v.slice(l,m),right=v.slice(m,r), origins=ids.slice(l,r);
        let i=0,j=0;
        for(let k=l;k<r;k++){
          if(i<left.length&&j<right.length){comparisons++;step('Compare','Merge: compare '+left[i]+' and '+right[j]+'.',[k],{depth},{range:[l,r-1]});}
          const takeLeft=j>=right.length||(i<left.length&&left[i]<=right[j]);
          ids[k]=origins[takeLeft?i:m-l+j];
          const x=takeLeft?left[i++]:right[j++];
          write(k,x);step('Write','Write '+x+' at index '+k+'.',[k],{depth},{range:[l,r-1]});
        }
      };merge(0,v.length);
    } else if(kind==='heap-sort'){
      const sift=(i,n)=>{
        for(;;){
          let big=i,l=i*2+1,r=l+1;
          if(l<n&&cmp(l,big))big=l;
          if(r<n&&cmp(r,big))big=r;
          if(big===i)break;exchange(i,big);i=big;
        }
      };
      for(let i=Math.floor(v.length/2)-1;i>=0;i--)sift(i,v.length);
      for(let n=v.length-1;n>0;n--){exchange(0,n);sift(0,n);}
    } else {
      for(let i=1;i<v.length;i++){
        const key=v[i], keyId=ids[i];let j=i;
        while(j>0){
          comparisons++;step('Compare','Compare held value '+key+' with '+v[j-1]+'.',[j-1,j],{key});
          if(v[j-1]<=key)break;
          ids[j]=ids[j-1];write(j,v[j-1]);step('Write','Shift '+v[j]+' one slot right.',[j],{key});j--;
        }
        if(j!==i){ids[j]=keyId;write(j,key);step('Write','Insert '+key+' at index '+j+'.',[j]);}
      }
    }
    step('Done','Sorted in ascending order.',[]);
  };
}
export function arrayEdit({a,target,kind},e){
  const ids=a.map((_,i)=>i), v=[...a]; e('Ready','Array slots are numbered from zero.',v,[],{},{ids});
  const at=kind==='delete'?target:target.index;
  if(kind==='delete'){
    const old=v[at];
    for(let i=at;i<v.length-1;i++){ids[i]=ids[i+1];v[i]=v[i+1];e('Write','Shift index '+(i+1)+' left into '+i+'.',v,[i],{},{ids,source:i+1});}
    ids.pop();v.pop();e('Done','Removed '+old+'.',v,[],{},{ids});
  }else{
    v.push(null);
    for(let i=v.length-1;i>at;i--){ids[i]=ids[i-1];v[i]=v[i-1];e('Write','Move index '+(i-1)+' right to open a slot.',v,[i],{},{ids,source:i-1});}
    ids[at]=a.length;v[at]=target.value;e('Done','Inserted '+target.value+' at index '+at+'.',v,[at],{},{ids});
  }
}
export function linked(kind){
  return ({a,target},e)=>{
    const v=[...a], links=v.map((_,i)=>[i,i+1]).slice(0,-1);
    const draw=(msg,active=[],vars={})=>e(vars.done?'Done':active.length?'Visit':'Ready',msg,v,active,vars,{kind:'linked',links,back:kind==='double'});
    draw('Start at the head, index 0.',[],{head:0});
    if(kind==='reverse'){
      for(let i=0;i<v.length;i++){
        if(i<v.length-1)links.splice(links.findIndex(([x,y])=>x===i&&y===i+1),1);
        if(i>0)links.push([i,i-1]);
        draw(i?'Link node '+i+' back to '+(i-1)+'.':'Point the old head at null.',[i],{previous:i,current:i+1<v.length?i+1:'null'});
      }
      return draw('The new head is node '+(v.length-1)+'. Follow the arrows back.',[v.length-1],{head:v.length-1,done:true});
    }
    if(kind==='double'){
      for(let i=v.length-1;i>=0;i--)draw('Read '+v[i]+' and follow its previous pointer.',[i],{node:i});
      return draw('Backward order: '+v.toReversed().join(', ')+'.',[],{done:true});
    }
    for(let i=0;i<v.length;i++){draw('Read node '+i+': '+v[i]+'.',[i],{node:i});if(v[i]===target)return draw('Found the first matching node.',[i],{index:i,done:true});}
    draw('Reached null without a match.',[],{done:true});
  };
}
export function container(kind){
  return ({a,capacity},e)=>{
    const q=[], slots=Array(capacity??Math.max(1,a.length)).fill(null);
    let front=0,size=0;
    const draw=(label,msg,active=[])=>e(label,msg,kind==='circle'?slots:q,active,kind==='circle'?{front,next:(front+size)%slots.length,size}:{size:q.length});
    draw('Ready','Start empty.');
    for(const n of a){
      if(kind==='circle'){
        if(size===slots.length){slots[front]=null;draw('Remove','Buffer full. Reuse the oldest slot.',[front]);front=(front+1)%slots.length;size--;}
        const at=(front+size)%slots.length;slots[at]=n;size++;draw('Insert','Place '+n+' at slot '+at+'.',[at]);
      } else {q.push(n);draw('Insert',(kind==='queue'?'Enqueue ':'Push ')+n+'.',[q.length-1]);}
    }
    if(kind==='circle')return draw('Done','The newest '+size+' items remain in the buffer.');
    while(q.length){const n=kind==='queue'?q.shift():q.pop();draw('Remove',(kind==='queue'?'Dequeue ':'Pop ')+n+'.');}
    draw('Done','The structure is empty.');
  };
}
export function postfix(tokens,e){
  const s=[];e('Ready','Read postfix tokens from left to right.',s);
  for(const token of tokens){
    if(/^[-+]?\d{1,3}$/.test(token)){s.push(Number(token));e('Insert','Push '+token+'.',s,[s.length-1]);continue;}
    if(s.length<2)throw Error('Each operator needs two earlier operands.');
    const right=s.pop(),left=s.pop();
    if(token==='/'&&!right)throw Error('Division by zero is not defined.');
    const n=token==='+'?left+right:token==='-'?left-right:token==='*'?left*right:left/right;
    if(!Number.isFinite(n)||Math.abs(n)>1e9)throw Error('The result is too large for this lesson.');
    s.push(n);e('Write','Evaluate '+left+' '+token+' '+right+' → '+n+'.',s,[s.length-1],{left,right});
  }
  if(s.length!==1)throw Error('A complete expression must leave exactly one result.');
  e('Done','Result: '+s[0]+'.',s,[0]);
}
export function matrix(kind){
  return ({grid,target},e)=>{
    const cols=grid[0].length;
    const draw=(label,msg,active=[],vars={})=>e(label,msg,grid.flat(),active,vars,{kind:'matrix',cols});
    draw('Ready','Rows and columns are both zero-indexed.');
    if(kind==='hourglass'){
      let best=-Infinity, cells=[];
      for(let r=0;r<grid.length-2;r++)for(let c=0;c<cols-2;c++){
        const ids=[0,1,2,cols+1,2*cols,2*cols+1,2*cols+2].map(i=>i+r*cols+c);
        const sum=ids.reduce((n,i)=>n+grid[Math.floor(i/cols)][i%cols],0);
        if(sum>best){best=sum;cells=ids}
        draw('Accumulate','This seven-cell hourglass sums to '+sum+'.',ids,{row:r,column:c,sum,best});
      }
      return draw('Done','Maximum hourglass sum: '+best+'.',cells,{best});
    }
    if(kind==='matrix-search'){
      let r=0,c=cols-1;
      while(r<grid.length&&c>=0){
        const value=grid[r][c];draw('Compare','Compare '+value+' with '+target+'.',[r*cols+c],{row:r,column:c});
        if(value===target)return draw('Done','Found the target at row '+r+', column '+c+'.',[r*cols+c],{found:true});
        if(value>target)c--;else r++;
      }
      return draw('Done','Target not found.',[],{found:false});
    }
    for(let r=0;r<grid.length;r++)for(let c=0;c<cols;c++)draw('Visit','Read row '+r+', column '+c+': '+grid[r][c]+'.',[r*cols+c],{row:r,column:c});
    draw('Done','Visited every cell exactly once.');
  };
}
export function tree(kind){
  return ({a},e)=>{
    const links=a.flatMap((_,i)=>i?[[Math.floor((i-1)/2),i]]:[]),order=[],visitedIndices=[],stack=[];
    const rule={
      preorder:'In preorder, record a node before exploring either child.',
      inorder:'In inorder, record a node after its left subtree and before its right subtree.',
      postorder:'In postorder, record a node only after both subtrees are done.',
    }[kind];
    const draw=(label,msg,active=[],edge,vars={})=>
      e(label,msg,a,active,vars,{kind:'tree',links,order,visitedIndices,stack,edge,direction:label==='Return'?'up':'down',traversal:true});
    draw('Ready','Start at the root. '+rule);
    function walk(i,side='root'){
      const parent=stack.at(-1)?.index;
      stack.push({index:i,value:a[i],phase:'Enter'});
      const depth=stack.length-1;
      const vars={'Node index':i,depth,'Live calls':stack.length};
      draw('Enter',parent==null?'Enter the call for root '+a[i]+'.':'Follow the '+side+' link from '+a[parent]+' to '+a[i]+'.',[i],parent==null?undefined:[parent,i],vars);
      const visit=()=>{
        stack.at(-1).phase='Record value';
        order.push(a[i]);visitedIndices.push(i);
        draw('Visit','Record '+a[i]+' in the output. '+rule,[i],undefined,vars);
      };
      const child=(index,which)=>{
        stack.at(-1).phase='After '+which+' call';
        if(index<a.length)walk(index,which);
      };
      if(kind==='preorder')visit();
      child(i*2+1,'left');
      if(kind==='inorder')visit();
      child(i*2+2,'right');
      if(kind==='postorder')visit();
      stack.pop();
      draw('Return',parent==null?'Return from the root. No calls are waiting.':'Return from '+a[i]+' to '+a[parent]+'. Resume the parent’s '+kind+' rule.',parent==null?[]:[parent],parent==null?undefined:[parent,i],{'Returned from':a[i],'Live calls':stack.length});
    }
    walk(0);
    draw('Done','Visit order: '+order.join(' → ')+'.');
  };
}
export function graphInput(raw,startRaw,vertices=null) {
  const from=raw.trim().split(/[\s,]+/).filter(Boolean);
  const start=startRaw.trim().toUpperCase();
  if(!/^[A-H]$/.test(start)||from.length>20||from.some(x=>!/^[A-H][->][A-H](?::[1-9]\d?)?$/i.test(x)))throw Error('Use up to 20 edges like A-B, A>C or B-C:4, with vertices A through H.');
  const explicit=vertices!==null;
  const names=explicit?vertices.trim().toUpperCase().split(/[\s,]+/).filter(Boolean):[start];
  if(explicit&&(!names.length||names.some(node=>!/^[A-H]$/.test(node))||new Set(names).size!==names.length))
    throw Error('Vertices must be distinct letters A through H.');
  const nodes=new Set(names), keys=new Set(), edges=[];
  if(!nodes.has(start))throw Error('Start must be one of the listed vertices.');
  for(const token of from){
    const [pair,weight='1']=token.toUpperCase().split(':');const [a,dir,b]=pair;
    if(explicit&&(!nodes.has(a)||!nodes.has(b)))throw Error('Every edge endpoint must be a listed vertex.');
    if(a===b)throw Error('Use distinct endpoints for each edge.');
    const key=dir==='>'?a+'>'+b:[a,b].sort().join('-');
    if(keys.has(key))throw Error('Remove repeated edge '+key+'.');
    keys.add(key);nodes.add(a);nodes.add(b);edges.push({a,b,directed:dir==='>',weight:Number(weight)});
  }
  return {nodes:[...nodes].sort(),edges,start};
}
export function graph(kind){
  return ({nodes,edges,start},e)=>{
    const marked=new Set(),seen=new Set(),dist={[start]:0}, indices=Object.fromEntries(nodes.map((n,i)=>[n,i]));
    let inspected=0;
    const pending=[start], parents={};
    const draw=(label,msg,node,vars={})=>e(label,msg,nodes,node==null?[]:[indices[node]],{...vars,visited:seen.size,'edges inspected':inspected},{kind:'graph',edges,start,seen:[...seen],queue:kind==='bfs'?[...pending]:undefined,distances:kind==='bfs'?{...dist}:undefined,parents:kind==='bfs'?{...parents}:undefined,weighted:kind==='dijkstra'});
    const adj=new Map(nodes.map(n=>[n,[]]));
    for(const {a,b,directed,weight} of edges){adj.get(a).push([b,weight]);if(!directed)adj.get(b).push([a,weight]);}
    const neighbors=v=>adj.get(v);
    draw('Ready','Start from '+start+'.',start);
    if(kind==='adjacency'){
      const mat=nodes.map(()=>nodes.map(()=>0));
      for(const {a,b,directed} of edges){
        mat[indices[a]][indices[b]]=1;
        if(!directed)mat[indices[b]][indices[a]]=1;
        e('Write','Mark '+a+' → '+b+(directed?'':' and its reverse')+'.',mat.flat(),[indices[a]*nodes.length+indices[b]],{}, {kind:'matrix',cols:nodes.length,headers:nodes});
      }
      return e('Done','1 denotes an edge; 0 means there is none.',mat.flat(),[],{}, {kind:'matrix',cols:nodes.length,headers:nodes});
    }
    marked.add(start);
    if(kind==='dfs'){
      const visit=(v,depth)=>{
        if(seen.has(v))return;
        seen.add(v);draw('Visit','Visit '+v+' before exploring its neighbors.',v,{depth,order:[...seen].join(' → ')});
        for(const [n] of neighbors(v)){inspected++;visit(n,depth+1);}
      };visit(start,0);
    } else while(pending.length){
      if(kind==='dijkstra')pending.sort((a,b)=>dist[a]-dist[b]);
      const v=pending.shift();
      seen.add(v);draw('Visit','Visit '+v+' at distance '+dist[v]+'.',v,{pending:pending.join(', ')||'empty',distance:dist[v]});
      for(const [n,w] of neighbors(v)){
        inspected++;
        const next=dist[v]+(kind==='dijkstra'?w:1);
        if(kind==='dijkstra'?next<(dist[n]??Infinity):!marked.has(n)){
          marked.add(n);dist[n]=next;parents[n]=v;if(!pending.includes(n))pending.push(n);
          draw('Add','Reach '+n+' via '+v+' with '+(kind==='dijkstra'?'total weight ':'distance ')+next+'.',n,{pending:pending.join(', ')});
        }
      }
    }
    draw('Done',kind==='dfs'?'Visited: '+[...seen].join(' → ')+'.':'Minimum distances: '+nodes.map(n=>n+'='+ (dist[n]??'unreachable')).join(', ')+'.',null,{...dist});
  };
}
export function heap({a},e){
  const v=[], links=[];
  const draw=(label,msg,active=[])=>e(label,msg,v,active,{}, {kind:'tree',links});
  draw('Ready','Start with an empty min-heap.');
  for(const n of a){
    let i=v.length;v.push(n);if(i)links.push([Math.floor((i-1)/2),i]);
    draw('Insert','Append '+n+' to the next open leaf.',[i]);
    while(i>0){
      const p=Math.floor((i-1)/2);draw('Compare','Compare '+v[i]+' with its parent '+v[p]+'.',[p,i]);if(v[i]>=v[p])break;
      [v[p],v[i]]=[v[i],v[p]];draw('Write','Move the smaller value above its parent.',[p,i]);i=p;
    }
  }
  draw('Done','The minimum is at the root: '+v[0]+'.',[0]);
}
export function hash({a,capacity},e){
  const v=Array(capacity).fill(null);
  e('Ready','Start with '+capacity+' empty slots.',v);
  for(const n of a){
    let i=((n%capacity)+capacity)%capacity;
    while(v[i]!==null&&v[i]!==n){e('Compare','Slot '+i+' is busy. Probe the next slot.',v,[i],{key:n});i=(i+1)%capacity;}
    if(v[i]===n){e('Compare','Key '+n+' is already present.',v,[i]);continue;}
    v[i]=n;e('Write','Place '+n+' in slot '+i+'.',v,[i]);
  }
  e('Done','The table now contains the distinct keys.',v);
}
export function combinations({n,k},e){
  const vals=[];e('Ready','Build Pascal’s triangle through row '+n+'.',vals,[], {},{kind:'pascal'});
  for(let r=0;r<=n;r++){
    const row=[];vals.push(row);
    for(let c=0;c<=r;c++){
      const boundary=c===0||c===r;
      row.push(boundary?1:vals[r-1][c-1]+vals[r-1][c]);
      const message=boundary?`Row ${r}, column ${c} is an edge, so it equals 1.`:`Row ${r}, column ${c}: ${vals[r-1][c-1]} + ${vals[r-1][c]} = ${row[c]}.`;
      e('Accumulate',message,vals,[r],{row:r,column:c},{kind:'pascal',cell:{row:r,column:c}});
    }
  }
  e('Done','Choose '+k+' from '+n+': '+vals[n][k]+'.',vals,[n],{answer:vals[n][k]}, {kind:'pascal'});
}
export function memory(kind){
  return ({a},e)=>{
    const mem=[null,null];
    e('Ready','This is a model of object lifetime, not a C++ execution.',mem,[],{}, {kind:'memory'});
    mem[0]=a[0];e('Insert','Create the local object when the block starts.',mem,[0],{scope:'inside'}, {kind:'memory'});
    mem[1]=a[1];e('Insert','Allocate another object with dynamic lifetime.',mem,[1],{pointer:'slot 1'}, {kind:'memory'});
    if(kind==='pointer')e('Visit','Dereference the pointer to read '+mem[1]+'.',mem,[1],{pointer:'slot 1',value:mem[1]}, {kind:'memory'});
    mem[0]=null;e('Remove','Leaving the block ends the local object’s lifetime; the dynamic object still needs an owner.',mem,[0],{scope:'outside'}, {kind:'memory'});
    mem[1]=null;e('Done','Release the dynamic object. Do not dereference a pointer to it now.',mem,[1],{pointer:'invalid'}, {kind:'memory'});
  };
}

