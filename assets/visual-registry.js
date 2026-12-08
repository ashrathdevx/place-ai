import {growthSizes,modelSize,offsetTrace,sizeTrace} from './visual-foundations.js';
import {ints,scalar,rows,arrayRun,arrayEdit,linked,container,postfix,matrix,tree,graph,graphInput,heap,hash,combinations,memory} from './visual-engine.js';
import {lessons} from './dsa-notes.js';

export const groups={
  basics:'Start here: DSA basics',
  foundations:'C++ foundations', arrays:'Arrays & search', sorting:'Sorting', lists:'Linked lists',
  stacks:'Stacks & queues', matrix:'Matrices', trees:'Trees & heaps', graphs:'Graphs', other:'Hashing & counting',
};
const codeLines={
  arrays:{Ready:'sum = 0',Accumulate:'for each value: sum += value',Done:'return sum'},
  'linear-search':{Ready:'i = 0',Compare:'if a[i] == target: return i',Narrow:'advance i',Done:'return matching index or −1'},
  'binary-search':{Ready:'lo = 0; hi = n − 1',Compare:'mid = lo + (hi − lo) / 2; compare a[mid]',Narrow:'lo = mid + 1 or hi = mid − 1',Done:'return matching index or −1'},
  'two-pointers':{Ready:'lo = 0; hi = n − 1',Compare:'compare a[lo] + a[hi] with target',Narrow:'increase lo if too small, otherwise decrease hi',Done:'return pair or no match'},
  'prefix-sum':{Ready:'sum = 0',Accumulate:'sum += a[i]; a[i] = sum',Done:'return prefix sums'},
  'sliding-window':{Ready:'sum = 0',Accumulate:'sum += a[i]; if i >= k: sum -= a[i−k]',Done:'return best valid window'},
  kadane:{Ready:'best = −∞',Accumulate:'sum = max(a[i], sum + a[i]); best = max(best, sum)',Done:'return best'},
  insertion:{Ready:'a[0] starts the sorted prefix',Compare:'compare a[j−1] with key',Write:'shift larger value right, or insert key',Done:'return sorted array'},
  bfs:{Ready:'enqueue source and mark it',Visit:'v = dequeue()' ,Add:'mark and enqueue each unseen neighbor',Done:'return distances'},
  dfs:{Ready:'start recursive visit(source)',Visit:'mark v; recursively visit each unseen neighbor',Done:'return visit order'},
  dijkstra:{Ready:'distance[source] = 0',Visit:'v = frontier vertex with minimum distance',Add:'update neighbor if d[v] + weight < d[neighbor]',Done:'return minimum distances'},
  pointer:{Ready:'stage objects for the lifetime model',Visit:'read the value through a valid pointer'},
  postfix:{Ready:'stack = empty',Insert:'stack.push(operand)',Write:'right = pop(); left = pop(); push(left op right)',Done:'return the only remaining value'},
};
const labels={Ready:'Set up the initial state', Done:'Return or read the result', Compare:'Compare candidates', Narrow:'Discard ruled-out candidates', Accumulate:'Update the running result', Write:'Update the data structure', Visit:'Visit the current element', Add:'Add a candidate to the frontier', Insert:'Insert the next value', Remove:'Remove a value'};
const note=id=>lessons.find(l=>l[0]===id);
const def=(id,group,title,defaults,parse,run,opts)=>({id,group,title,defaults,parse,run,difficulty:'Beginner',minutes:5,labels:{...labels,...codeLines[id]},...opts});
const inputError=(ok,msg)=>{if(!ok)throw Error(msg);};
const array=(id,group,title,raw,target,kind,lesson,cost,idea,steps,opts={})=>def(id,group,title,[raw,target],(text,extra)=>{
  const a=ints(text), t=target==null?null:scalar(extra);
  if(opts.sorted)inputError(!a.some((n,i)=>i&&n<a[i-1]),'This algorithm needs ascending input. Sort it in Studio or try Linear Search.');
  if(kind==='window')inputError(t>=1&&t<=a.length,'Window size must be between 1 and the number of values.');
  return {a,target:t};
},arrayRun(kind),{lesson,cost,idea,steps,format:'array',extra:opts.extra??'Target',...opts});
const sort=(id,title,cost,idea,opts={})=>array(id,'sorting',title,'5, 2, 4, 1, 3',null,id,'sorting',cost,idea,['Compare','Write'],opts);
const list=(id,title,kind,lesson,idea)=>def(id,'lists',title,['8, 3, 5, 2',kind==='find'?'5':null],(raw,target)=>({a:ints(raw,12),target:kind==='find'?scalar(target):null}),linked(kind),{lesson,idea,cost:kind==='find'?['O(1)','O(n)','O(n)','O(1)']:['O(n)','O(n)','O(n)','O(1)'],steps:['Visit'],format:'array',extra:'Target'});
const stack=(id,title,kind,lesson,idea)=>def(id,'stacks',title,['2, 7, 4, 9, 1',kind==='circle'?'3':null],(raw,t)=>{
  const a=ints(raw);const capacity=kind==='circle'?scalar(t):a.length;
  inputError(capacity>=1&&capacity<=24,'Capacity must be from 1 to 24.');
  return {a,capacity};
},container(kind),{lesson,idea,cost:['O(n)','O(n)','O(n)',kind==='circle'?'O(k)':'O(n)'],spaceNote:'The full sequence processes n values. Each conceptual operation takes O(1); pushes in a growing array are amortized. The displayed container is included in space.',steps:['Insert','Remove'],format:'array',extra:'Buffer capacity k'});
const mat=(id,title,kind,idea)=>def(id,'matrix',title,[kind==='matrix-search'?'1, 4, 7; 2, 5, 9; 3, 6, 12':'1, 2, 3, 4; 5, 6, 7, 8; 9, 0, 1, 2; 3, 4, 5, 6',kind==='matrix-search'?'6':null],(raw,t)=>{
  const grid=rows(raw);
  if(kind==='hourglass')inputError(grid.length>=3&&grid[0].length>=3,'An hourglass needs at least 3 rows and 3 columns.');
  if(kind==='matrix-search')inputError(!grid.some((row,r)=>row.some((v,c)=>(r>0&&v<grid[r-1][c])||(c>0&&v<row[c-1]))),'Rows and columns must each be sorted in ascending order.');
  return {grid,target:kind==='matrix-search'?scalar(t):null};
},matrix(kind),{lesson:kind==='hourglass'?'matrices':null,idea,cost:kind==='matrix-search'?['O(1)','O(R+C) upper bound','O(R+C)','O(1)']:['O(R×C)','O(R×C)','O(R×C)','O(1)'],steps:[kind==='matrix-search'?'Compare':kind==='hourglass'?'Accumulate':'Visit'],format:'matrix',extra:'Target'});
const traversal=(id,title,idea)=>def(id,'trees',title,['4, 2, 7, 1, 3, 6, 9',null],raw=>({a:ints(raw,15)}),tree(id),{lesson:'trees',idea,cost:['O(n)','O(n)','O(n)','O(h)'],spaceNote:'h is the tree height. Output and teaching snapshots are excluded.',steps:['Enter','Visit','Return'],format:'array',labels:{Ready:'Start from the root',Enter:'Push a new recursive call',Visit:'Record this node’s value',Return:'Pop the call and resume its parent',Done:'Read the visit order'}});
const g=(id,title,kind,idea,cost)=>def(id,'graphs',title,[kind==='dijkstra'?'A-B:4 B-C:2 A-C:9 C-D:1 B-E:5 D-E:3':'A-B A-C B-D C-E D-E','A'],(a,t)=>{
  const data=graphInput(a,t);
  inputError(!['bfs','dfs'].includes(kind)||data.edges.every(edge=>edge.weight===1),'Use unweighted edges for this traversal, or open Dijkstra for positive weights.');
  return data;
},graph(kind),{lesson:kind==='adjacency'?'graph-matrices':kind==='bfs'?'graphs':null,idea,cost,steps:kind==='adjacency'?['Write']:kind==='dfs'?['Visit']:['Visit','Add'],format:'graph',extra:'Start vertex',difficulty:kind==='dijkstra'?'Intermediate':'Beginner'});
export const topics=[
  def('indexing','basics','Indexing',['8, 3, 5, 2','2'],(raw,t)=>({a:ints(raw,12),target:scalar(t)}),offsetTrace,{idea:'An index names the position, not the value stored there. Check both ends of the valid range before reading.',cost:['O(1)','O(1)','O(1)','O(1)'],steps:['Compare'],format:'array',extra:'Index',aliases:'index array indexing zero based bounds off by one',minutes:3}),
  ...[
    ['time-complexity','Time complexity','time','Count a repeatable operation and compare how its count grows with n.','tc big o linear quadratic logarithmic'],
    ['space-complexity','Space complexity','space','Count extra storage separately from the input. Then see whether it grows as n grows.','sc auxiliary extra space memory big o'],
    ['constraints','Constraints','constraints','Read the largest input size, value range and limits before choosing an approach.','limits constraints time limit maximum size input'],
  ].map(([id,title,kind,idea,aliases])=>def(id,'basics',title,['1000',null],raw=>({n:modelSize(raw)}),sizeTrace(kind),{idea,aliases,cost:null,steps:['Compare'],format:'size',minutes:4,model:kind})),

  def('memory','foundations','Stack, heap & lifetime',['12, 42',null],raw=>({a:ints(raw,2,2)}),memory('lifetime'),{lesson:'cpp-memory',idea:'Storage and lifetime are different ideas. A block-local object usually ends at the closing brace. Dynamically allocated storage lasts until released. Use RAII: let an owner, such as a vector or unique_ptr, clean up automatically.',cost:null,steps:['Insert','Remove'],format:'array'}),
  def('pointers','foundations','Pointers & structures',['12, 42',null],raw=>({a:ints(raw,2,2)}),memory('pointer'),{lesson:'pointers',idea:'A pointer holds an address, not the object itself. Dereference only while it points to a live object. A node can store a pointer to another node of the same type; it does not physically contain the next node.',cost:null,steps:['Insert','Visit','Remove'],format:'array'}),
  array('arrays','arrays','Arrays, C strings & indexing','2, -3, 8, 1',null,'sum','arrays-strings',['O(n)','O(n)','O(n)','O(1)'],'An array is a row of equal-sized slots. The first slot is index 0. This trace visits each slot once and keeps just a running sum. A C string is a character array with a terminating null character.',['Accumulate'],{aliases:'traversal linear scan running sum c++'}),
  def('array-insert','arrays','Array insertion',['4, 8, 12','1, 6'],(raw,t)=>{const a=ints(raw,23),[index,value]=ints(t,2,2);inputError(index>=0&&index<=a.length,'Index must be from 0 through the array length.');return {a,target:{index,value},kind:'insert'};},arrayEdit,{idea:'To insert without overwriting, shift trailing elements right starting at the last element. In a fixed C++ array you need spare capacity; this model adds an empty slot.',cost:['O(1)','O(n)','O(n)','O(1)'],steps:['Write'],format:'array',extra:'Index, value'}),
  def('array-delete','arrays','Array deletion',['4, 8, 12','1'],(raw,t)=>{const a=ints(raw),target=scalar(t);inputError(target>=0&&target<a.length,'Choose an index that exists.');return {a,target,kind:'delete'};},arrayEdit,{idea:'Remove a slot by moving trailing elements one position left. The array’s logical size decreases by one.',cost:['O(1)','O(n)','O(n)','O(1)'],steps:['Write'],format:'array',extra:'Index to remove'}),
  array('linear-search','arrays','Linear search','8, 3, 5, 2, 17','5','linear',null,['O(1)','O(n)','O(n)','O(1)'],'Start at the first index and check one slot at a time. This works on unsorted arrays and returns the first matching index.',['Compare','Narrow']),
  array('binary-search','arrays','Binary search','1, 3, 4, 4, 8, 11, 17','8','binary','search',['O(1)','O(log n)','O(log n)','O(1)'],'On a sorted array, compare the midpoint with the target. All values on one side are then ruled out. This version returns any match; for the first occurrence, continue left after finding a match.',['Compare','Narrow'],{sorted:true}),
  array('prefix-sum','arrays','Prefix sum','3, -1, 5, 2',null,'prefix',null,['O(n)','O(n)','O(n)','O(1)'],'Overwrite each slot with the sum from index 0 to that slot. An inclusive range sum then takes O(1): P[r] minus P[l−1], or just P[r] if l is zero.',['Accumulate']),
  array('two-pointers','arrays','Two pointers: pair sum','1, 3, 5, 8, 12','11','two-pointer',null,['O(1)','O(n)','O(n)','O(1)'],'On sorted numbers, moving the left pointer inward increases or preserves the sum; moving the right one inward decreases or preserves it. Use two distinct indices.',['Compare','Narrow'],{sorted:true}),
  array('sliding-window','arrays','Sliding window','3, -1, 5, 2, 8, -2','3','window',null,['O(n)','O(n)','O(n)','O(1)'],'Track the sum of k consecutive values. Add the incoming value and subtract the outgoing one instead of adding each window from scratch.',['Accumulate'],{extra:'Window size k'}),
  array('kadane','arrays','Kadane’s algorithm','-2, 1, -3, 4, -1, 2, 1, -5',null,'kadane',null,['O(n)','O(n)','O(n)','O(1)'],'At each position, choose between extending the previous subarray and starting fresh. Save the largest sum seen so far. Use a nonempty subarray, even when every value is negative.',['Accumulate'],{difficulty:'Intermediate',aliases:'maximum subarray'}),
  sort('insertion','Insertion sort',['O(n)','O(n²)','O(n²)','O(1)'],'Keep a sorted prefix. Hold the next value, shift larger values right, then insert it in the resulting gap.'),
  sort('bubble','Bubble sort',['O(n)','O(n²)','O(n²)','O(1)'],'Swap neighboring elements if they are out of order. Each pass settles the largest unsorted entry; stop early after a pass with no swaps.',{lesson:null}),
  sort('merge','Merge sort',['O(n log n)','O(n log n)','O(n log n)','O(n)'],'Divide into halves, sort each half, then merge by taking the smaller front value. The demo counts writes to the main array, not to temporary buffers.',{lesson:null,difficulty:'Intermediate'}),
  sort('heap-sort','Heap sort',['O(n)','O(n log n)','O(n log n)','O(1)'],'Build a max-heap, move its root into the last unsorted slot and restore the heap. All-equal inputs in this implementation take linear time; distinct-key cases generally take n log n.',{lesson:null,difficulty:'Intermediate'}),
  list('linked-list','Singly linked list','find','linked-lists','Think of a treasure hunt: every node gives you the address of the next one. To find an item, follow next pointers from the head.'),
  list('list-reversal','Reverse a linked list','reverse','list-reversal','Save the next node before reversing the current link. Otherwise you lose the path to the rest of the list.'),
  list('doubly-linked-list','Doubly linked list','double','doubly-linked-lists','Every node knows its previous and next neighbor. This trace walks from the tail toward the head.'),
  stack('stack','Stack','stack','stacks','Think of plates: the last plate put on top is the first one off.'),
  stack('queue','Queue','queue',null,'Think of a line: the first element to arrive is the first one served.'),
  stack('circular-queue','Circular buffer','circle','queues','Wrap the index with modulo capacity. This overwrite-on-full variant drops the oldest value so the next value can reuse that slot.'),
  def('postfix','stacks','Postfix expression evaluation',['5 2 3 * +',null],raw=>{const tokens=raw.trim().split(/\s+/);inputError(tokens.length<=40&&tokens.every(t=>/^[-+]?\d{1,3}$|^[+\-*/]$/.test(t)),'Use up to 40 space-separated integers or + − * / (type - for minus).');return tokens;},postfix,{lesson:'expressions',idea:'Push operands. When you see an operator, pop the right operand first, then the left, apply it, and push the result. Division here uses real numbers, not C++ integer truncation.',cost:['O(n)','O(n)','O(n)','O(n)'],steps:['Insert','Write'],difficulty:'Intermediate',format:'expression'}),
  mat('matrix-traversal','Matrix traversal','matrix','A grid has two indices. Hold the row fixed while scanning its columns, then move to the next row.'),
  mat('hourglass','Hourglass sum','hourglass','Move a seven-cell stencil over every valid 3 × 3 window. Start the maximum from the first real window sum, not zero.'),
  mat('matrix-search','Search a sorted matrix','matrix-search','Start at the top right of a row-and-column sorted grid. Too large? Go left. Too small? Go down. Each step eliminates a full row or column of the remaining rectangle.'),
  traversal('inorder','Binary tree: inorder','Visit left subtree, then node, then right subtree. This yields ascending order only if the tree is a binary search tree.'),
  traversal('preorder','Binary tree: preorder','Visit node, then left subtree, then right subtree. Parents appear before descendants.'),
  traversal('postorder','Binary tree: postorder','Visit both subtrees before the parent. This order helps when deleting an owned tree or combining subtree results.'),
  def('heap','trees','Min-heap insertion',['8, 3, 7, 1, 6, 2',null],raw=>({a:ints(raw,15)}),heap,{group:'trees',title:'Min-heap insertion',idea:'A min-heap has shape (a complete binary tree) and order (parent ≤ each child). After appending a leaf, bubble it up until the order is restored.',cost:['O(1)','Depends on insertion order','O(log n)','O(1)'],spaceNote:'Per insertion, excluding the heap itself. Building with n individual inserts can take O(n log n).',steps:['Insert','Compare','Write'],format:'array',difficulty:'Intermediate'}),
  g('bfs','Breadth-first search (BFS)','bfs','A queue explores vertices in distance layers. In an unweighted graph the first discovered path to a vertex is shortest.',['O(1)','O(V+E) upper bound','O(V+E)','O(V)']),
  g('dfs','Depth-first search (DFS)','dfs','Follow one branch before trying the next. Keep a visited set so even a graph with cycles terminates. DFS discovery order does not give shortest paths.',['O(1)','O(V+E) upper bound','O(V+E)','O(V)']),
  g('dijkstra','Dijkstra’s shortest paths','dijkstra','Always expand the unsettled vertex with the smallest known distance. Relax its outgoing edges. This model uses positive weights and a small sorted frontier.',['O(1)','Depends on input','O(V² log V + E) upper bound','O(V)']),
  g('adjacency','Graph adjacency matrix','adjacency','Give each vertex a row and column. An edge A→B marks one cell; an undirected edge also marks B→A.',['O(V²+E)','O(V²+E)','O(V²+E)','O(V²) including output']),
  def('hash','other','Hash table: linear probing',['3, 10, 17, -4','7'],(raw,t)=>{const a=ints(raw),capacity=scalar(t);inputError(capacity>=1&&capacity<=24&&new Set(a).size<=capacity,'Capacity must be 1–24 and fit all distinct keys.');return {a,capacity};},hash,{idea:'Use a hash to choose the first slot. On collision, move forward one slot and wrap at the end. A crowded table increases the number of probes.',cost:['O(1)','Expected O(1) at low load','O(k)','O(1) per insertion'],steps:['Compare','Write'],format:'array',extra:'Table capacity k',difficulty:'Intermediate'}),
  def('combinations','other','Counting & combinations',['6, 3',null],raw=>{const [n,k]=ints(raw,2,2);inputError(n>=0&&n<=10&&k>=0&&k<=n,'Choose 0 ≤ k ≤ n ≤ 10.');return {n,k};},combinations,{lesson:'counting',idea:'A combination picks a group where order does not matter. Pascal’s triangle splits groups into those that include a designated item and those that do not.',cost:['O(n²)','O(n²)','O(n²)','O(n²)'],steps:['Accumulate'],format:'pair'}),
];
export const defaultTopic=topics.find(t=>t.id==='arrays');
export const lessonTopics=Object.fromEntries(lessons.map(l=>[l[0],topics.find(t=>t.lesson===l[0])?.id]).filter(([,id])=>id));
export function lookup(id){
  return topics.find(t=>t.id===id)??topics.find(t=>t.id===lessonTopics[id])??null;
}
export const lessonFor=t=>note(t.lesson);
export function examples(t){
  const proposed=[['Standard',t.defaults]];
  if(t.format==='array'){
    const [data,arg]=t.defaults;const a=ints(data);
    if(!['memory','pointers'].includes(t.id)){
      proposed.push(['Already sorted',[a.toSorted((a,b)=>a-b).join(', '),arg]],['Reverse order',[a.toSorted((a,b)=>b-a).join(', '),arg]],['Duplicate values',[a.map(()=>a[0]).join(', '),arg]],['Minimum',['4',arg]],['Larger input',[Array.from({length:['inorder','preorder','postorder','heap','linked-list','list-reversal','doubly-linked-list'].includes(t.id)?12:23},(_,i)=>i-5).join(', '),arg]]);
    }else proposed.push(['Zero and a negative',['0, -9',null]]);
  }
  if(t.format==='matrix')proposed.push(['All negative',['-9,-8,-7;-6,-5,-4;-3,-2,-1',t.defaults[1]]],['Single cell',['6',t.defaults[1]]]);
  if(t.format==='graph')proposed.push(['One-way cycle',['A>B B>C C>A','A']],['No outgoing edge',['B-C C-D','A']]);
  if(t.format==='expression')proposed.push(['Operand order',['8 3 -',null]],['Nested operations',['7 3 - 2 * 5 +',null]]);
  if(t.id==='indexing')proposed.push(['Just outside the array',['8, 3, 5, 2','4']],['Negative index',['8, 3, 5, 2','-1']]);
  if(t.format==='size')proposed.push(...[growthSizes[0],16,10000,100000].map(n=>['n = '+n,[String(n),null]]));
  if(t.format==='pair')proposed.push(['Choose no items',['5, 0',null]],['Choose every item',['5, 5',null]]);
  const seen=new Set();
  return proposed.filter(([,args])=>{const key=String(args);if(seen.has(key))return false;seen.add(key);try{t.parse(args[0],args[1]);return true;}catch{return false;}});
}
export function compareOptions(t){
  const ids=t.group==='sorting'?['insertion','bubble','merge','heap-sort']:['binary-search','linear-search'].includes(t.id)?['binary-search','linear-search']:['bfs','dfs'].includes(t.id)?['bfs','dfs']:[];
  return ids.filter(id=>id!==t.id).map(lookup);
}
export function explain(t,label){return t.labels[label]??label;}

