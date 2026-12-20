import assert from 'node:assert/strict'
import {mapFor,load,player,walk,moveHunter,spatial} from './world.mjs'
import {places,profile,need} from './travel.mjs'
import {gearRules,initBoxes,collect,stepNoise,landing,directions,probe,barrier} from './v3.mjs'
for(let q of [0,2]){
 const progress=profile(null,load(null))
 for(const place of places.slice(0,6)){
  const lock=need(progress,place.id)
  if(lock==='두 곳 중 선택 가능')progress.choice=place.id
  assert.ok(!need(progress,place.id))
  const map=mapFor(place,q),other=mapFor(place,q===0?2:0)
  assert.deepEqual(map.signs,other.signs)
  assert.deepEqual(map.roads.map(e=>[e.A.id,e.B.id]),other.roads.map(e=>[e.A.id,e.B.id]))
  for(const target of Object.values(map.nodes))assert.ok(directions(map,map.nodes.start,target))
  progress.stars.push(place.id*3+q)
 }
}
const old=JSON.stringify({travel:{version:2,place:6,stars:[1,1,3],notes:12,night:1,run:{q:1}}})
const migrated=profile(old,load(old))
assert.equal(migrated.run,null);assert.equal(migrated.place,0);assert.deepEqual(migrated.stars,[1,3]);assert.deepEqual(profile(JSON.stringify({travel:migrated}),load(null)),migrated)
const map=mapFor(places[5],0),p=player(map.nodes.start)
for(let i=0;i<10;i++)assert.ok(walk(map,p,70));assert.equal(p.meters,7)
const obj=map.signs[0],a={x:obj.x,z:obj.z+.8,dir:0};assert.ok(probe(map,a)[1]);assert.ok(barrier(map,a,{x:a.x,z:a.z-1.5}))
assert.equal(spatial(a,obj).side,'앞');assert.equal(spatial({...a,dir:2},obj).side,'뒤')
for(let kind=0;kind<3;kind++){
 const g=initBoxes(map,()=>.25),b=g.boxes[0]
 assert.equal(new Set(g.boxes.map(x=>x.id)).size,3)
 g.map=map
 const dest={...b,dir:0}
 assert.match(collect(g,dest,dest,()=>kind/3+.01),/획득/)
 assert.equal(g.pickupKind,kind);assert.deepEqual(g.items,[]);assert.equal(collect(g,dest,dest),'')
 if(!kind)assert.equal(g.quiet,10)
 if(kind===1)assert.ok(g.thrown.length>0)
 if(kind===2)assert.equal(g.feathers,8)
}
const g={quiet:5,feathers:0};assert.equal(stepNoise(g,'나무 데크'),0);g.quiet=0;g.feathers=8
for(let i=0;i<8;i++)assert.equal(stepNoise(g,'나무 데크'),1)
assert.equal(stepNoise(g,'나무 데크'),2);assert.equal(landing(map,player(map.nodes.start),2,10).length,10)
const h={...player(map.nodes.fork),from:map.nodes.start,to:map.nodes.fork,follow:6,i:0,goal:{x:4,z:0}}
moveHunter({hunter:h,p:map.nodes.song,map,boxes:[]},.1,0);assert.ok(h.x>0)
console.log('PASS six maps x two quests, progression, migration, landmarks, cane, stride, pickups, effects and lure')
