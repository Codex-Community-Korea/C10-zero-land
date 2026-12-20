
export function randomSeed(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
export function roll(random=Math.random){return [1+Math.floor(random()*6),1+Math.floor(random()*6)]}
export function shuffle(v,random=Math.random){
 let a=v.slice()
 for(let i=a.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[a[j],a[i]]=[a[i],a[j]]}
 return a
}
export const bells=(random=Math.random)=>shuffle([0,0,0,1,1],random)
export const choir=(random=Math.random)=>shuffle([0,1,2,3,4],random)
export const beatPlan=(dice,t0,gap)=>{
 let count=dice[0]+dice[1]-1
 return {times:Array.from({length:count},(_,i)=>t0+i*gap),target:t0+count*gap}
}
export function timingScore(kind,player,resident,target){
 if(kind===1&&player<target)return -1
 let p=Math.abs(player-target),r=Math.abs(resident-target)
 return r===p?0:p<r?1:-1
}
export function matchCount(mode,guesses,answer,minor=1){return guesses.reduce((n,v,i)=>n+Number(mode===2?answer[v]===minor:answer[i]===v),0)}

