import {directions} from './v3.mjs'
import assert from 'node:assert/strict'
import {mapFor,walk,dist,spatial,tagContact} from './world.mjs'
import {places} from './travel.mjs'
import {roundState,restoreTraffic,trafficPosition,hitTraffic,takeGuide,guideHeading,fleeHeading} from './round.mjs'
for(const site of places.slice(0,6))for(const quest of [0,2]){
 const map=mapFor(site,quest),g={map,...roundState(map,site.id,()=>.25)}
 assert.equal(g.hearts,3);assert.equal(new Set(g.traffic.map(h=>h.kind)).size,2)
 assert.deepEqual(g.traffic.map(h=>h.kind),[0,1])
 for(const h of g.traffic){
 const spawn=trafficPosition(h,0)
 for(const start of [map.nodes.start,map.nodes.fork])assert.ok(dist(start,spawn)>=10)
 g.elapsed=6;const pos=trafficPosition(h,g.elapsed);assert.equal(hitTraffic(g,pos,pos),undefined)
 }
 assert.equal(g.hearts,3)
 const duplicate={...g,traffic:[...g.traffic,g.traffic[0]]};restoreTraffic(duplicate);assert.deepEqual(duplicate.traffic.map(h=>h.kind),[0,1])
 for(const h of g.traffic){g.elapsed=h.delay+9;const pos=trafficPosition(h,g.elapsed)
 assert.ok(pos.active&&pos.moving);g.protectedUntil=0;assert.equal(hitTraffic(g,pos,pos),h);assert.equal(hitTraffic(g,pos,pos),undefined)}
 assert.equal(g.hearts,1);g.guideTime=10;const h=g.traffic[0];h.hitPass=-1;g.protectedUntil=0;g.elapsed=h.delay+2;const v=trafficPosition(h,g.elapsed);assert.equal(hitTraffic(g,v,v),undefined);assert.equal(g.hearts,1)
 for(const hazard of g.traffic){
 const lanes=new Set()
 let previous=trafficPosition(hazard,0)
 for(let t=.05;t<=120;t+=.05){
 const point=trafficPosition(hazard,t);lanes.add(point.angle)
 assert.ok(point.active&&dist(previous,point)<=.073,'continuous traffic')
 previous=point
 }
 assert.ok(lanes.size>=3)
 }
 for(const n of Object.values(map.nodes)){
 g.p={...n,dir:0,steps:0,meters:0}
 g.hunter=map.nodes.tree
 const dir=fleeHeading(g,70)
 if(dir!==null){const next={...g.p,dir};assert.ok(walk(map,next,70));assert.ok(dist(next,g.hunter)>dist(g.p,g.hunter))}
 }
 for(const b of g.boxes)for(const origin of [map.nodes.fork,map.nodes.start])assert.ok(directions(map,origin,map.nodes[b.id]).len>=12);const box=g.boxes[0];g.guideTime=0;assert.ok(takeGuide(g,{x:box.x-1,z:box.z+1.55},{x:box.x+1,z:box.z+1.55}));assert.equal(g.guideTime,10);assert.ok(!takeGuide(g,box,box))
 if(site.id===5)for(const b of g.boxes){assert.ok(b.animalName&&b.offset<=7)}
 g.p={...map.nodes.start,dir:0,steps:0,meters:0}
 for(let step=0;step<80&&dist(g.p,map.nodes.home)>1;step++){
 const dir=guideHeading(g,70,map.nodes.home);assert.notEqual(dir,null,site.name);g.p.dir=dir;assert.ok(walk(map,g.p,70))
 }
 assert.ok(dist(g.p,map.nodes.home)<=1,site.name+' guide reaches owner')
}
const playerA={x:-1,z:1.52},playerB={x:1,z:1.52},hunter={x:0,z:0}
assert.equal(tagContact(hunter,playerA,playerB,0),true)
assert.equal(tagContact(hunter,{x:-1,z:2.1},{x:1,z:2.1},0),false)
console.log('PASS two moving threats and guide immunity per round; one heart per pass; guide pickup and path through all six maps')
