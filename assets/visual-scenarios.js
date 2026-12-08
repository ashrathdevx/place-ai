import {trace} from './visual-engine.js';
import {examples} from './visual-registry.js';

const end=(input,frame)=>frame.values;
const reverse=input=>input.a.toReversed();
const scalar=key=>(input,frame)=>frame.vars[key];
const array=(task,result)=>[task,result];
const specs={
  indexing:array('Read the value at a valid index. Report an invalid position without reading it.',scalar('answer')),
  'time-complexity':array('Calculate the three operation counts for n.',end),
  'space-complexity':array('Calculate the two auxiliary storage counts for n.',end),
  constraints:array('Identify which operation counts fit the model budget.',scalar('answer')),
  memory:array('Model the storage state after leaving the block but before releasing the dynamic allocation. Return [null, dynamicValue]. This is a lifetime exercise, not a C++ memory simulation.',(input,frame,frames)=>frames.find(f=>f.label==='Remove').values),
  pointers:array('Model a pointer read: input.a[0] is the local value and input.a[1] is the live object the pointer points to. Return the value read through the pointer.',(input,frame,frames)=>frames.find(f=>f.label==='Visit').vars.value),
  arrays:array('Return the sum of the numbers in input.a. Use a loop and keep a running total.',scalar('sum')),
  'array-insert':array('Return the array after inserting input.target.value at input.target.index in input.a. Move existing values right as needed.',end),
  'array-delete':array('Return the array after deleting the value at index input.target from input.a.',end),
  'linear-search':array('Return the first zero-based index of input.target in input.a, or -1 if it is absent.',scalar('found')),
  'binary-search':array('Find input.target in sorted input.a using binary search. Return any matching index, or -1 if absent.',scalar('found')),
  'prefix-sum':array('Return an array of cumulative sums of input.a: the result at index i includes every value from 0 through i.',end),
  'two-pointers':array('Return two distinct zero-based indices [left, right] in ascending input.a whose values sum to input.target. Return [] if no pair exists.',(input,frame)=>frame.active),
  'sliding-window':array('Return the largest sum of exactly input.target consecutive values from input.a.',scalar('best')),
  kadane:array('Return the largest sum of any nonempty contiguous subarray in input.a.',scalar('best')),
  insertion:array('Return input.a sorted in ascending order using insertion sort. Shift greater values right to open a slot.',end),
  bubble:array('Return input.a sorted in ascending order using bubble sort. Compare adjacent values and swap only inverted pairs.',end),
  merge:array('Return input.a sorted in ascending order using merge sort. Sort both halves before merging them.',end),
  'heap-sort':array('Return input.a sorted in ascending order using heap sort. Use the remaining heap’s root to place the largest unfinished value.',end),
  'linked-list':array('Treat input.a as a linked list in forward order. Return the first index containing input.target, or -1 if no node matches.',(input,frame)=>frame.vars.index??-1),
  'list-reversal':array('Treat input.a as the forward traversal of a singly linked list. Return the values in the order you would visit after reversing the links.',reverse),
  'doubly-linked-list':array('Input.a lists nodes from head to tail. Return their values after following previous pointers from tail to head.',reverse),
  stack:array('Push input.a values in order; return the order in which the stack pops them.',reverse),
  queue:array('Enqueue input.a values in order; return the order in which the queue dequeues them.',input=>input.a),
  'circular-queue':array('Write all values from input.a into a circular buffer of input.capacity. If full, replace the oldest item. Return the values still in the buffer, oldest first.',(input,frame)=>Array.from({length:frame.vars.size},(_,i)=>frame.values[(frame.vars.front+i)%input.capacity])),
  postfix:array('Evaluate input.tokens as a postfix expression. Return the numeric answer. For a binary operator, pop the right operand first.',(input,frame)=>frame.values[0]),
  'matrix-traversal':array('Return the cells of input.grid in row-major order as one flat array.',end),
  hourglass:array('Return the maximum hourglass sum in input.grid. A window has 3 top cells, 1 center cell, and 3 bottom cells.',scalar('best')),
  'matrix-search':array('Return [row, column] for any cell equal to input.target in input.grid. Return [] if absent. Rows and columns are sorted.',(input,frame)=>frame.vars.found?[Math.floor(frame.active[0]/frame.cols),frame.active[0]%frame.cols]:[]),
  inorder:array('Traverse the binary tree from input.a in left → root → right order. Its children at index i are 2*i+1 and 2*i+2. Return the visit order.',(input,frame)=>frame.order),
  preorder:array('Traverse the binary tree from input.a in root → left → right order. Its children at index i are 2*i+1 and 2*i+2. Return the visit order.',(input,frame)=>frame.order),
  postorder:array('Traverse the binary tree from input.a in left → right → root order. Its children at index i are 2*i+1 and 2*i+2. Return the visit order.',(input,frame)=>frame.order),
  heap:array('Insert input.a into a min-heap in order. Return its level-order array. Stop moving a value upward as soon as its parent is no greater.',end),
  bfs:array('Return an object mapping every input.nodes vertex to its minimum number of edges from input.start. Use null for unreachable vertices. Input.edges has a, b, directed, and weight.',(input,frame)=>Object.fromEntries(input.nodes.map(n=>[n,frame.vars[n]??null]))),
  dfs:array('Return the DFS discovery order starting at input.start. Visit neighbors in input.edges order, following reverse edges only when directed is false.',(input,frame)=>frame.seen),
  dijkstra:array('Return an object mapping every input.nodes vertex to its least total edge weight from input.start, or null when unreachable. Inputs have positive weights.',(input,frame)=>Object.fromEntries(input.nodes.map(n=>[n,frame.vars[n]??null]))),
  adjacency:array('Return the adjacency matrix as nested arrays, using input.nodes order. A directed edge marks only a→b; an undirected edge marks both directions.',(input,frame)=>input.nodes.map((_,i)=>frame.values.slice(i*frame.cols,(i+1)*frame.cols))),
  hash:array('Insert input.a into a hash table of input.capacity using linear probing. Return the slots in index order, with null in empty slots and no duplicate keys.',end),
  combinations:array('Return the number of unordered ways to choose input.k items from input.n distinct items.',scalar('answer')),
};

export function scenarioSpec(t){
  return specs[t.id][0];
}

export function makeScenario(t,args,label='Custom'){
  if(typeof args[0]!=='string'||args[0].length>350||String(args[1]??'').length>32)throw Error('Use a shorter scenario input.');
  const data=t.parse(...args);
  const frames=trace(t.run,data);
  const input=Array.isArray(data)?{tokens:data}:data;
  return {label,input,expected:specs[t.id][1](input,frames.at(-1),frames),args:[...args]};
}
export function scenarios(t){
  const rare={
    arrays:[['Mixed signs & zero',['-8, 0, 2, 2',null]]],
    'linear-search':[['No match',['1, 3, 5','9']]],
    'binary-search':[['Multiple matches',['1, 4, 4, 4, 7','4']],['Target absent',['1, 4, 8','2']]],
    'two-pointers':[['No pair',['1, 5, 9','7']]],
    'matrix-search':[['No match',['1, 4, 7; 2, 5, 9; 3, 6, 12','10']]],
    kadane:[['All negative',['-3, -8, -2, -6',null]]],
    'sliding-window':[['All negative',['-3, -8, -2, -6','2']]],
    'circular-queue':[['Only one slot',['4, 8, 12','1']]],
    hash:[['Collisions and duplicates',['3, 10, 3, -4','7']]],
  };
  const base=examples(t);
  const candidates=[base[0],...(rare[t.id]??[]),...base.slice(1)];
  return candidates.map(item=>makeScenario(t,item[1],item[0]));
}
const stable=value=>{
  if(Array.isArray(value))return value.map(stable);
  if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])]));
  return value;
};
export function matchesOutput(t,actual,{input,expected}){
  if(t.id==='binary-search'&&expected!==-1)return Number.isInteger(actual)&&actual>=0&&actual<input.a.length&&input.a[actual]===input.target;
  if(t.id==='two-pointers'&&expected.length)return Array.isArray(actual)&&actual.length===2&&actual.every(Number.isInteger)&&actual[0]>=0&&actual[0]<actual[1]&&actual[1]<input.a.length&&input.a[actual[0]]+input.a[actual[1]]===input.target;
  if(t.id==='matrix-search'&&expected.length)return Array.isArray(actual)&&actual.length===2&&actual.every(Number.isInteger)&&actual[0]>=0&&actual[1]>=0&&input.grid[actual[0]]?.[actual[1]]===input.target;
  if(t.id==='postfix'&&typeof actual==='number')return Math.abs(actual-expected)<=1e-10*Math.max(1,Math.abs(expected));
  return JSON.stringify(stable(actual))===JSON.stringify(stable(expected));
}


// Native programs use standard input and output, consistent with the Arena compiler.
const nativeTasks={
  indexing:'Read n values and the zero-based index. Print the value at that index. If it is out of bounds, print invalid.',
  'time-complexity':'Given n, print the three counts in this order: n, integer halvings until n is at most 1, then n squared. Use a 64-bit integer for the last count.',
  'space-complexity':'Given n, print the auxiliary value slots for one running total, then for a working array of size n plus one running total.',
  constraints:'Given n, print two flags: whether n fits a budget of one million operations, then whether n squared fits. Print 1 for yes and 0 for no.',
  memory:'Model the two storage slots after leaving the block, before releasing the dynamic object. Print null followed by the dynamic value.',
  pointers:'The two values denote the local object and the live object a pointer refers to. Print the value read through that pointer.',
  arrays:'Read the signed integers and print their sum. Keep one running total.',
  'array-insert':'Insert the given value at the zero-based index. Print the resulting array in order.',
  'array-delete':'Delete the value at the given zero-based index. Print the remaining array in order, or leave output empty if nothing remains.',
  'linear-search':'Print the first zero-based index of the target, or -1 if absent.',
  'binary-search':'Use binary search on the ascending array. Print any matching zero-based index, or -1 if absent.',
  'prefix-sum':'Print one cumulative sum per input position, from left to right.',
  'two-pointers':'Print two distinct zero-based indices, smaller first, whose values sum to the target. Print -1 if no pair exists.',
  'sliding-window':'Print the largest sum among all contiguous windows of the given width.',
  kadane:'Print the largest sum of a nonempty contiguous subarray.',
  insertion:'Print the array in ascending order using insertion sort.',
  bubble:'Print the array in ascending order using bubble sort.',
  merge:'Print the array in ascending order using merge sort.',
  'heap-sort':'Print the array in ascending order using heap sort.',
  'linked-list':'Read the node values from head to tail. Print the first zero-based position containing the target, or -1 if absent.',
  'list-reversal':'Treat the values as a singly linked list in head-to-tail order. Print the traversal after reversing the links.',
  'doubly-linked-list':'Treat the values as a doubly linked list in head-to-tail order. Print the values from tail to head.',
  stack:'Push the given values in order. Print the order in which they pop.',
  queue:'Enqueue the given values in order. Print the order in which they dequeue.',
  'circular-queue':'Write the values into a fixed-capacity buffer, overwriting the oldest when full. Print the values left in the buffer from oldest to newest.',
  postfix:'Evaluate the postfix expression and print its numeric result. Division is real, not integer-truncated.',
  'matrix-traversal':'Print the grid in row-major order as a flat sequence.',
  hourglass:'Print the maximum hourglass sum. An hourglass uses three top cells, one center cell, and three bottom cells.',
  'matrix-search':'Print the zero-based row and column of any matching cell, or -1 if absent. Rows and columns are ascending.',
  inorder:'Treat the input as a level-order binary tree. Print the inorder traversal: left, root, right.',
  preorder:'Treat the input as a level-order binary tree. Print the preorder traversal: root, left, right.',
  postorder:'Treat the input as a level-order binary tree. Print the postorder traversal: left, right, root.',
  heap:'Insert the values into a min-heap in order. Print its level-order array; only bubble up when strictly smaller than the parent.',
  bfs:'Print the shortest unweighted distance to each vertex in the given vertex order. Print -1 for unreachable vertices.',
  dfs:'Print the DFS discovery order from the start, visiting neighbors in the order the edges were given.',
  dijkstra:'Print the least total edge weight to each vertex in the given vertex order. Print -1 for unreachable vertices.',
  adjacency:'Print the adjacency matrix in the given vertex order, one row per line. A directed edge marks only a→b.',
  hash:'Insert the values with linear probing. Print slots in index order, using null for empty slots. Ignore duplicate keys.',
  combinations:'Print how many ways there are to choose k of n distinct items without counting different orders.',
};
export const nativeTask=t=>nativeTasks[t.id];

export function nativeCase(t,scenario){
  const {input,expected}=scenario;
  let lines, guide, output=expected;
  if(t.format==='graph'){
    lines=[input.nodes.length+' '+input.edges.length+' '+input.start,input.nodes.join(' '),...input.edges.map(e=>[e.a,e.b,e.directed?1:0,e.weight].join(' '))];
    guide='First line: vertex count, edge count, start label. Second: vertex labels. Then one edge per line: from, to, directed (1 or 0), weight.';
    if(t.id==='bfs'||t.id==='dijkstra')output=input.nodes.map(n=>expected[n]??-1);
  }else if(t.format==='matrix'){
    lines=[input.grid.length+' '+input.grid[0].length,...input.grid.map(row=>row.join(' '))];
    if(input.target!=null)lines.push(String(input.target));
    guide='First line: row and column counts. Next: the grid, one row per line.'+(input.target!=null?' Last line: target.':'');
  }else if(t.format==='size'){
    lines=[String(input.n)];guide='One line: n, from 1 to 100,000.';
  }else if(t.format==='pair'){
    lines=[input.n+' '+input.k];guide='One line: n and k.';
  }else if(t.format==='expression'){
    lines=[String(input.tokens.length),input.tokens.join(' ')];guide='First line: token count. Second: space-separated tokens.';
  }else{
    lines=[String(input.a.length),input.a.join(' ')];
    let tail='';
    if(input.target!=null){
      if(typeof input.target==='object'){lines.push(input.target.index+' '+input.target.value);tail=' Last line: index and value.';}
      else {lines.push(String(input.target));tail=' Last line: '+(t.extra??'target').toLowerCase()+'.';}
    }else if(['hash','circular-queue'].includes(t.id)){lines.push(String(input.capacity));tail=' Last line: capacity.';}
    guide='First line: number of values. Second: the values.'+tail;
  }
  if(['two-pointers','matrix-search'].includes(t.id)&&expected.length===0)output=[-1];
  const asText=value=>value===null?'null':String(value);
  const stdout=Array.isArray(output)?
    output.map(row=>Array.isArray(row)?row.map(asText).join(' '):asText(row)).join(output.some(Array.isArray)?'\n':' '):asText(output);
  return {...scenario,stdin:lines.join('\n')+'\n',stdout,guide};
}

export function matchesNative(t,output,chosen){
  const tokens=s=>s.trim()?s.trim().split(/\s+/):[];
  const actual=tokens(output), expected=tokens(chosen.stdout);
  if(actual.length!==expected.length)return false;
  const relative=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  if(t.id==='postfix')return actual.length===1&&relative.test(actual[0])&&Math.abs(Number(actual[0])-chosen.expected)<=1e-6*Math.max(1,Math.abs(chosen.expected));
  const int=/^[+-]?\d+$/;
  if(['binary-search','two-pointers','matrix-search'].includes(t.id)){
    if(expected.length===1&&expected[0]==='-1')return actual[0]==='-1';
    if(!actual.every(v=>int.test(v)))return false;
    const nums=actual.map(Number);
    return matchesOutput(t,t.id==='binary-search'?nums[0]:nums,chosen);
  }
  return actual.every((v,i)=>int.test(expected[i])?int.test(v)&&Number(v)===Number(expected[i]):v===expected[i]);
}
