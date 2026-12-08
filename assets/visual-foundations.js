// Counts are explicit models, not promises about elapsed time or machine capacity.
export const growthSizes=[1,2,4,8,16,32,64,128,256,512,1000,10000,100000];
export const workCounts=n=>[n,Math.floor(Math.log2(n)),n*n];
export const spaceCounts=n=>[1,n+1];
export const budgetFlags=n=>[n<=1000000?1:0,n*n<=1000000?1:0];

export function modelSize(raw){
  const text=raw.trim();
  if(!/^\d{1,6}$/.test(text)||+text<1||+text>100000)throw Error('Choose an input size from 1 to 100,000.');
  return +text;
}
export function offsetTrace({a,target},e){
  e('Ready','Start with '+a.length+' slots. The first index is 0.',a,[],{length:a.length},{kind:'index-lab'});
  e('Compare','Check 0 ≤ '+target+' < '+a.length+' before reading the array.',a,[],{index:target,length:a.length},{kind:'index-lab'});
  const valid=target>=0&&target<a.length;
  e('Done',valid?'a['+target+'] is '+a[target]+'. The index chooses the slot; the value is what is stored there.':'Index '+target+' is outside the valid range. No read was performed.',a,valid?[target]:[],{answer:valid?a[target]:'invalid',index:target},{kind:'index-lab',invalid:!valid});
}
export function sizeTrace(kind){
  return ({n},e)=>{
    const format=number=>number.toLocaleString('en-US');
    const spec={
      time:{
        rows:['One pass','Repeated halving','Visit every ordered pair'],
        forms:['n operations','floor(log₂ n) halvings','n² operations'],
        values:workCounts(n),
        setup:'Use the same input size for three different algorithms.',
        inspect:'Count one visit per item for a scan, one per halving while n > 1, and one per ordered pair for nested loops.',
        take:'At n = '+format(n)+', a scan visits '+format(n)+' items, halving takes '+format(workCounts(n)[1])+' steps, and the nested loops visit '+format(n*n)+' pairs.',
      },
      space:{
        rows:['Keep a running total','Keep a copy and a running total'],
        forms:['1 extra slot','n + 1 extra slots'],
        values:spaceCounts(n),
        setup:'Both methods start with the same '+format(n)+' input values. Count only the extra storage each method needs.',
        inspect:'The first method keeps one accumulator. The second keeps that accumulator plus a copy of all n values.',
        take:'The input still has '+format(n)+' slots. Extra storage is 1 versus '+format(n+1)+' slots. These are counts of value slots, not bytes.',
      },
      constraints:{
        rows:['Linear scan','Nested pair loop'],
        forms:['n visits','n² visits'],
        values:[n,n*n],
        setup:'Compare two candidate approaches against an illustrative budget of 1,000,000 visits.',
        inspect:'Use the largest allowed n, not the sample size. Compare each estimate with the same operation budget.',
        take:'At n = '+format(n)+', the linear scan needs '+format(n)+' visits and the pair loop needs '+format(n*n)+' visits. The budget is only a model, not a timing guarantee.',
      },
    }[kind];
    const extra={kind:'foundation-bars',model:kind,n,rows:spec.rows,forms:spec.forms,budget:1000000};
    e('Ready',spec.setup,spec.values,[],{n},extra);
    e('Compare',spec.inspect,spec.values,[],{n},extra);
    e('Done',spec.take,spec.values,spec.values.map((_,i)=>i),{n,...(kind==='constraints'?{answer:budgetFlags(n)}:{})},extra);
  };
}

