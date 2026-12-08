export type Track = 'time' | 'space'
export type Lane = 0 | 1 | 2
type Stage = {
  prompt: string
  options: readonly [string,string,string]
  answer: Lane
  barrier: Lane
  hint: string
  why: string
  comparison: string
  unit: string
  count: (size:number)=>number
}
export const WIDTH = 360, HEIGHT = 166
export const RUN_SECONDS = 3.45, BARRIER_AT = 1.65
export const trackInfo = {
  time: {title:'Time Complexity', short:'Time track', color:'#ffd49a', description:'How does the work grow?', focus:'Count operations, not seconds.'},
  space: {title:'Space Complexity', short:'Space track', color:'#a4f3d6', description:'How does extra memory grow?', focus:'Count peak extra storage, not the input.'}
} as const

export const tracks: Record<Track, readonly Stage[]> = {
  time: [
    {prompt:'Read the first item in a list.',options:['O(n)','O(1)','O(n²)'],answer:1,barrier:0,
      hint:'Does a longer list make you read any extra items?',why:'Whether the list has 4 items or 400, accessing the first item takes one read. The work does not grow with n.',
      comparison:'We count the read of the first item, not the time your computer takes.',unit:'item reads',count:()=>1},
    {prompt:'Scan the list and add each item to a running total.',options:['O(1)','O(log n)','O(n)'],answer:2,barrier:1,
      hint:'If the list doubles, does the number of additions double too?',why:'There is one addition per item. Double the list and you double the additions: linear time.',
      comparison:'This is the same scan you’ll see on the Space track. Its work grows, but its running total takes constant extra space.',unit:'additions',count:n=>n},
    {prompt:'Use binary search on a sorted list.',options:['O(log n)','O(n)','O(n²)'],answer:0,barrier:2,
      hint:'Follow the number of candidates: 16 → 8 → 4 → 2 → 1.',why:'Every check rules out about half the remaining items. Doubling the list adds at most one more comparison in this binary-search example.',
      comparison:'These counts show the worst case for ordinary binary search on lists of these sizes. A lucky search can find the target earlier.',unit:'max comparisons',count:n=>Math.floor(Math.log2(n))+1},
    {prompt:'Check each distinct pair of items once.',options:['O(log n)','O(n²)','O(n)'],answer:1,barrier:0,
      hint:'For each item, there are about n others to pair it with.',why:'The exact count is n(n − 1)/2. The dominant term is proportional to n², so doubling n eventually means about four times as many checks.',
      comparison:'Each unordered pair is checked only once. Big-O ignores the constant factor and smaller terms.',unit:'pair checks',count:n=>n*(n-1)/2},
  ],
  space: [
    {prompt:'Scan the list using just one running total.',options:['O(1)','O(n)','O(n²)'],answer:0,barrier:0,
      hint:'Do you keep all the previous totals, or overwrite the same total?',why:'The accumulator is reused. With a fixed number of variables, extra space does not grow with n, even though the scan takes O(n) time.',
      comparison:'The sample counts just the accumulator. A loop index and other fixed-size bookkeeping do not change the growth rate.',unit:'accumulator slots',count:()=>1},
    {prompt:'Copy every item into a new scratch list.',options:['O(log n)','O(1)','O(n)'],answer:2,barrier:1,
      hint:'How many extra slots does a separate copy need for n items?',why:'The scratch list needs one new slot per item. The input already exists; the extra copy accounts for the linear space.',
      comparison:'Count the separate scratch list, not the original input. This assumes a fixed amount of storage per item.',unit:'scratch slots',count:n=>n},
    {prompt:'Recursively halve the search range using indices, without copying.',options:['O(n)','O(log n)','O(1)'],answer:1,barrier:2,
      hint:'Each call holds one stack frame and makes only one further call on half the range.',why:'Only one chain of calls is live at a time. Its depth grows by one when the input doubles, so the extra stack space is logarithmic.',
      comparison:'The example stops at one candidate. It counts simultaneously active calls on the deepest path, with no tail-call elimination or array slicing.',unit:'peak stack frames',count:n=>Math.floor(Math.log2(n))+1},
    {prompt:'Allocate an n × n scratch grid.',options:['O(n²)','O(n)','O(log n)'],answer:0,barrier:0,
      hint:'There are n rows, and every row has n cells.',why:'The grid keeps n × n extra cells in memory at once. When each side doubles, the number of cells quadruples.',
      comparison:'This grid is working storage, not part of the existing input. Each cell is assumed to take constant space.',unit:'scratch cells',count:n=>n*n},
  ]
}
export const sampleSizes = [4,8,16,32] as const
export type SampleSize = typeof sampleSizes[number]
export type Runner = {lane:Lane; drawLane:number; jump:number; elapsed:number; world:number; stun:number; bumped:boolean}
export function newRunner(lane: Lane = 1, world = 0): Runner { return {lane,drawLane:lane,jump:0,elapsed:0,world,stun:0,bumped:false} }
export function steer(s:Runner,lane:number){s.lane=Math.max(0,Math.min(2,lane)) as Lane}
export function hop(s:Runner){if(s.jump<=0)s.jump=.62}
export function step(s:Runner,barrier:Lane,dt:number):'run'|'bump'|'gate' {
  const prev=s.elapsed
  s.drawLane+=(s.lane-s.drawLane)*Math.min(1,dt*15)
  s.jump=Math.max(0,s.jump-dt)
  s.stun=Math.max(0,s.stun-dt)
  const speed=s.stun>0?.34:1
  s.elapsed+=dt*speed
  s.world+=dt*speed
  if(!s.bumped&&prev<BARRIER_AT&&s.elapsed>=BARRIER_AT&&s.lane===barrier&&s.jump<.10){
    s.bumped=true
    s.stun=.46
    return 'bump'
  }
  return s.elapsed>=RUN_SECONDS?'gate':'run'
}
