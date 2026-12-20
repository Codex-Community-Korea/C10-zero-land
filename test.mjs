
import assert from 'node:assert/strict'
import {mapFor,player,walk,hint,towns,load,earn,rules,tagResult,deliver,options,stepsFor,roadLength,spatial,near,dist} from './world.mjs'
import {bells,choir,roll,beatPlan,timingScore,randomSeed} from './rules.mjs'
for(let [steps,m] of [[28,19.6],[29,20.3]]){
 let P=player({x:0,z:0,id:'here'}),A={x:0,z:0,ways:[]},B={x:0,z:-32,ways:[]}
 A.ways[0]={to:B,ground:'walk'}
 let map={nodes:{A,B},roads:[{A,B}]}
 for(let i=0;i<steps;i++)walk(map,P,70)
 assert.equal(P.meters,m);assert.equal(-P.z,m);assert.equal(roadLength(steps,70),m)
}
assert.equal(stepsFor(20,70),29)
let routes=0
for(let town of towns)for(let q of [0,1,2])for(let cm of [20,25,35,46.8,50,55,60,62.5,66,70,75,80,90,100,110,120,129,140,150]){
 let map=mapFor(town,q),n=map.nodes,p=player(n.start||n.fork)
 let list=q===0?['fork','pool','tree','home']:q===1?['fork','shop','blue','song','home','tree','pool','fork']:['home','song','blue','mid','tree','home','fork']

 for(let to of list){
 let total=0
 while(near(map,p,cm/200)!==n[to]){
 let a=hint(map,p,cm,n[to])
 if(!a||total++>155)throw Error(JSON.stringify([town.name,q,cm,p,to,a?.first.id]))
 p.dir=a.d
 assert.ok(walk(map,p,cm),JSON.stringify([town.name,q,cm,p,to]))
 }
 }
 assert.equal(p.meters,+(p.steps*cm/100).toFixed(7))
 routes++
}
let M=mapFor(towns[0],0),P=player(M.nodes.start)
assert.equal(walk(M,{...P,z:7.4},70,-1),false);assert.equal(P.steps,0);assert.equal(P.meters,0)
assert.ok(spatial(P,M.nodes.pool).pan>0)
let sample=spatial(P,M.nodes.pool);P.dir=2;assert.ok(spatial(P,M.nodes.pool).behind);assert.ok(sample.pan>0)
let o=load('bad')
assert.deepEqual([load('{"who":55,"done":["1",8,8],"cm":-4}').who,load('{"cm":0}').cm],[0,70])
for(let i=0;i<9;i++){
 let t=Math.floor(i/3),q=i%3,r=earn(o,t,q)
 assert.equal(r.first,true);assert.equal(earn(o,t,q).first,false)
 assert.equal(o.done.length,i+1)
 assert.equal(!!r.bonus,i===2||i===5)
}
assert.deepEqual(load(JSON.stringify(o)),o)
let bag=[0,1]
assert.equal(deliver(bag,1,0),false);assert.equal(deliver(bag,0,0),true)
assert.equal(deliver(bag,0,0),false);assert.equal(deliver(bag,1,1),true)
assert.deepEqual(bag,[])
let rand=randomSeed(15)
for(let i=0;i<1000;i++){
 let b=bells(rand)
 assert.equal(b.filter(x=>x).length,2);assert.equal(b.length,5)
 assert.deepEqual(choir(rand).sort(),[0,1,2,3,4])
}
for(let k of [1,6]){
 let plan=beatPlan(roll(()=>k===1?0:.9999),100,550)
 assert.equal(plan.times.length,2*k-1)
 assert.equal(plan.target,100+(2*k-1)*550)
}
assert.deepEqual([930,1100,1350,999,1230].map(x=>timingScore(1,x,1280,1000)),[-1,1,-1,-1,1])
assert.equal(tagResult(0,true),'win');assert.equal(tagResult(.00001,true),'caught');assert.equal(tagResult(1,false),null)
assert.deepEqual(rules.tagMinutes,[1,2,3,4,5])
console.log('PASS',routes,'routes + distances, barriers, headings, games, rewards, storage, gifts, time bounds')



const early=player(M.nodes.start)
for(let i=0;i<5;i++)assert.ok(walk(M,early,100))
assert.equal(early.z,1)
early.dir=1
for(let i=0;i<8;i++)assert.ok(walk(M,early,100))
assert.equal(early.x,8)
assert.equal(early.last,'pool')
early.dir=0
for(let i=0;i<13;i++)assert.ok(walk(M,early,100))
assert.equal(early.last,'tree')
console.log('PASS turn one metre before tactile junction and follow the pavement to the deck')
