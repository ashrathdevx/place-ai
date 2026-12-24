(function(root){
'use strict';
const lessons={
 array:['A numbered shelf','An array position is an index, not a value. A read does not change the array; a write changes only the specified cell.','Indexing starts at zero. Check bounds before every access.'],
 sort:['Move the largest to the right','After each completed pass, the largest remaining value is at the end of the unsorted region.','Do not swap equal values; do not keep checking the finished suffix.'],
 selection:['Choose the smallest remaining item','Each outer pass selects the minimum in the remaining suffix and fixes one new position.','Finding a new minimum is not the same as swapping it.'],
 insertion:['Build a sorted prefix','Before each insertion, the left prefix is already sorted; move the new value left until it fits.','The prefix grows one item at a time; do not assume the suffix is sorted.'],
 merge:['Divide, solve, combine','Each recursive half is sorted before the merge; always take the smaller next candidate.','Do not overwrite unread values; the temporary buffer holds the merged sequence.'],
 quick:['Use a pivot to partition','Partition moves values around a pivot so that the two resulting regions can be sorted independently.','A partition is not a fully sorted array. Worst-case partitions can be unbalanced.'],
 linear:['Look at every candidate','All positions before the current index have already been checked.','A failed comparison does not mean the target is absent until the scan ends.'],
 search:['Eliminate half the candidates','The remaining search interval is the only region that can still contain the target.','Binary search requires sorted input; update the bounds beyond the midpoint.'],
 stack:['A pile with one opening','The most recently pushed item is at the top and must be removed first.','Never pop from an empty stack.'],
 queue:['A line with two ends','New items enter at the rear and the oldest item exits from the front.','Do not confuse the front with the rear; check for underflow.'],
 linked:['Follow the next reference','Each node holds its own value and a link to the following node; the head names the first node.','Changing a link may disconnect the rest of the chain.'],
 tree:['Left, root, right','Each node of this search tree has smaller values to the left and larger or equal values to the right. Inorder visits left, root, right.','Tree depth affects search and insertion cost.'],
 preorder:['Root comes first','Visit a node before its left and right subtrees.','Preorder is not necessarily sorted.'],
 postorder:['Root comes last','Finish both subtrees before visiting the parent.','Do not visit the root on first encounter.'],
 graph:['Explore by distance in edges','The queue keeps the discovered but not yet processed vertices in discovery order.','Mark nodes discovered when enqueuing to avoid duplicates.'],
 dfs:['Follow a branch deeply','The stack or recursive calls remember the path; backtrack when no new neighbor remains.','A visited set is needed on graphs containing cycles.'],
 dijkstra:['Settle the nearest candidate','The nearest unsettled vertex has the final shortest distance when all edge weights are nonnegative.','Negative edge weights invalidate this algorithm.'],
 memory:['Values live at addresses','Moving a pointer by one integer advances to the next conceptual integer cell, not one byte.','Never dereference a pointer outside the array. These are simulated addresses.'],
 recursion:['A call waits for its child','Every call has its own frame; the base case returns directly and earlier frames resume in reverse order.','The base case must be reachable or recursion does not terminate.'],
 heap:['Keep the smallest at the root','In a min-heap, every parent is at most each of its children. Sift up repairs the one new path.','Heap order is not the same as a completely sorted array.'],
 hash:['Probe until a bucket is free','Keys that hash to an occupied bucket try successive buckets, wrapping at the capacity.','Handle collisions and a full table; a collision is not a duplicate key by itself.'],
 dp:['Reuse the solved subproblems','Each Fibonacci entry depends only on the two previous entries, so no repeated recursion is required.','Initialize the base entries before using the recurrence.']
};
const stringify=v=>v===undefined?'not defined':v===null?'none':Array.isArray(v)?'['+v.join(', ')+']':typeof v==='object'?JSON.stringify(v):String(v);
function guide(t){return t?.meta?.guide||lessons[t?.meta?.key]||['Read the execution trace','Every highlighted statement is evaluated by the supported interpreter; the inspector records its live variables.','Check conditions and indices. Unsupported C++ features are rejected.'];}
function explain(t,f){if(!t||!f)return {why:'Run an example to begin.',spoken:'Run an example to begin.',change:''};let reason='',invariant=guide(t)[1];
 if(f.op==='start')reason=invariant;
 else if(f.condition)reason=f.condition.expression+' evaluates to '+f.condition.result+'. '+(f.condition.result?'The highlighted condition holds.':'The highlighted condition does not hold.')+' Follow the corresponding branch.';
 else if(f.op==='swap'){let before=f.beforeState?.items||[],after=f.afterState?.items||[];const changed=after.filter((i,k)=>before[k]?.id!==i.id);reason=changed.length?'The highlighted values move to their new positions: '+changed.map(i=>i.v).join(', ')+'. '+invariant: 'The operation exchanges two positions. '+invariant;}
 else if(f.op==='complete')reason='Execution has reached its result. '+invariant;
 else if(f.op==='write')reason='The highlighted assignment or copy updates the stored value. '+invariant;
 else if(f.op==='visit')reason='This visit records processed data. '+invariant;
 else if(['push','pop','enqueue','dequeue','underflow'].includes(f.op))reason=invariant;
 else reason=invariant;
 const changes=(f.changedVariables||[]).filter(x=>x.key!=='Output').slice(0,3).map(x=>x.key+': '+stringify(x.before)+' → '+stringify(x.after)).join(' · ');
 let spoken=(f.message||f.phase)+'. '+reason.replace(/→/g,' becomes ').replace(/<=/g,' is less than or equal to ').replace(/>=/g,' is greater than or equal to ').replace(/==/g,' equals ').replace(/>/g,' is greater than ').replace(/</g,' is less than ');
 if(f.op==='complete')spoken+=' Result: '+stringify(t.output)+'.';
 return {why:reason,spoken,change:changes};
}
function intent(value){const s=String(value).trim().toLowerCase().replace(/[?!.,]/g,'').replace(/\s+/g,' ');if(!s)return 'unknown';
 if(/^(why|why this step|why did this happen|explain|explain this|explain this step|what happened|what is happening)$/.test(s))return 'explain';
 if(/^(next|next step|go forward|step forward|forward)$/.test(s))return 'next';
 if(/^(back|go back|previous|previous step|step back|reverse)$/.test(s))return 'back';
 if(/^(play|resume|continue|start playing)$/.test(s))return 'play';
 if(/^(pause|stop|stop playing|pause playback)$/.test(s))return 'pause';
 if(/^(restart|start over|reset)$/.test(s))return 'restart';
 if(/^(what is the result|result|show result|final result)$/.test(s))return 'result';
 if(/^(what is the complexity|complexity|time complexity|space complexity|big o)$/.test(s))return 'complexity';
 if(/^(what is the concept|concept|overview|how does this work|explain the algorithm)$/.test(s))return 'concept';
 if(/^(quiz|test me|practice|challenge)$/.test(s))return 'quiz';
 return 'unknown';
}
function makeQuiz(t){if(!t)return [];let qs=[];const predicted=t.frames.filter(f=>f.prediction);for(let f of predicted){const p=f.prediction;if(qs.some(q=>q.question===p.question))continue;qs.push({question:'At step '+(f.stepId+1)+': '+p.question,options:p.options.map(String),answer:String(p.answer),explanation:p.explanation,step:f.stepId-1});if(qs.length>=2)break;}
 let final=t.frames.at(-1), n=final.metrics.operations;let options=[n,n+1,n+2,n>0?n-1:n+3].map(String);qs.push({question:'How many traced operations does this example perform?',options,answer:String(n),explanation:'The result frame records '+n+' operations (not elapsed time).',step:t.frames.length-1});
 const lesson=t.meta?.guide||lessons[t.meta?.key];
 if(lesson){
  const alternatives=Object.entries(lessons).filter(([key])=>key!==t.meta.key).map(([,value])=>value);
  for(const [index,question] of [[1,'Which principle explains this algorithm?'],[2,'Which precaution is relevant to this concept?']]){
   const wrong=alternatives.filter(value=>value[index]!==lesson[index]).slice(0,3).map(value=>value[index]);
   qs.push({question,options:[lesson[index],...wrong],answer:lesson[index],explanation:lesson[index],step:t.frames.length-1});
  }
 }
 return qs;
}
const api={guide,explain,intent,makeQuiz};if(typeof module!=='undefined')module.exports=api;else root.LogicCoach=api;
})(typeof window==='undefined'?globalThis:window);
