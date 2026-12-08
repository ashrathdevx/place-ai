export const MAX_GUESSES = 3;
export const rounds = [
  {values:[3,8,14,21,32,46,58],target:46},
  {values:[5,11,19,27,38,49,67],target:11},
  {values:[2,9,16,25,37,52,74],target:74},
  {values:[6,13,20,29,43,57,82],target:6},
];
export function traceState(round, guesses) {
  let lo=0,hi=round.values.length-1,found=false;
  const steps=[];
  for(const index of guesses.slice(0,MAX_GUESSES)){
    if(found || !Number.isInteger(index)||index<lo||index>hi)break;
    const value=round.values[index];
    const result=value===round.target?'found':value<round.target?'higher':'lower';
    const middle=Math.floor((lo+hi)/2);
    if (result==='found') found=true;
    else if(result==='higher') lo=index+1;
    else hi=index-1;
    steps.push({index,value,result,lo,hi,middle});
  }
  return {lo,hi,found,steps,finished:found||steps.length===MAX_GUESSES};
}
export function explainGuess(step,target){
  if(step.result==='found')return 'Found '+target+' at index '+step.index+'.';
  return step.value+(step.result==='higher'?' is less than ':' is greater than ')+target+
    '. Rule out index '+step.index+' and everything to its '+(step.result==='higher'?'left.':'right.');
}
