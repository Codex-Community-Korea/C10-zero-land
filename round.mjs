import {directions,segmentDistance} from './v3.mjs'
import {direction,dist,walk} from './world.mjs'
export const hazards=[
 {name:'자전거',cue:'bikeWarning',speed:1.45},
 {name:'굴러오는 공',cue:'rollingBall',speed:1.0}]
export const guideMessage='아이템 획득! 안내견이 10초 동안 함께 걸어요.'
const openingProtection=8
function newTraffic(map,elapsed,rand){
 const {song,tree,home,blue,pool}=map.nodes
 const starts=rand()<.5?[song,tree]:[tree,song]
 return starts.map((a,kind)=>{
 const b=rand()<.5?home:(a===tree?pool:blue)
 const h={kind,ax:a.x,az:a.z,bx:b.x,bz:b.z,delay:elapsed+2+kind*2,offset:0}
 connectTraffic(map,h,elapsed,rand)
 return h
 })
}
export function roundState(map,site,rand=Math.random){
 return {hearts:3,traffic:newTraffic(map,0,rand),trafficVersion:2,protectedUntil:openingProtection,elapsed:0,guideTime:0,boxes:itemSites(map,site,rand),items:[],quiet:0,feathers:0}
}
export function restoreTraffic(g){
 const old=g.traffic||[]
 if(g.trafficVersion===2&&old.length===2&&old[0].kind===0&&old[1].kind===1)return
 const fresh=newTraffic(g.map,g.elapsed||0,Math.random)
 g.traffic=g.trafficVersion===2?fresh.map(h=>old.find(v=>v.kind===h.kind)||h):fresh
 g.trafficVersion=2
 g.protectedUntil=Math.max(g.protectedUntil||0,(g.elapsed||0)+openingProtection)
}
export function itemSites(map,site,rand=Math.random){
 const {nodes}=map
 const far=Object.values(nodes).filter(n=>[nodes.start,nodes.fork].every(p=>directions(map,p,n).len>=12))
 let choices=far.map(n=>({id:n.id,x:n.x,z:n.z}))
 if(site===5){
 const animals=[...map.signs.filter(s=>['monkey','duck','parrot','tiger'].includes(s.sound)),
 ...map.buildings.filter(b=>b.sound==='otter'),{x:-5,z:nodes.home.z-6,sound:'elephant'},{x:6.5,z:nodes.home.z-6,sound:'giraffe'}]
 const names={monkey:'원숭이',duck:'오리',parrot:'앵무새',tiger:'호랑이',otter:'수달',elephant:'코끼리',giraffe:'기린'}
 choices=choices.map(b=>{const n=animals.reduce((a,c)=>dist(b,c)<dist(b,a)?c:a)
 return {...b,animal:n.sound,animalName:names[n.sound],offset:dist(b,n)}}).filter(b=>b.offset<=7).sort((a,b)=>a.offset-b.offset)
 }
 const boxes=[]
 while(choices.length&&boxes.length<3){
 const i=site===5?0:Math.floor(rand()*choices.length),b=choices.splice(i,1)[0]
 boxes.push(b);choices=choices.filter(c=>dist(b,c)>=4&&(!b.animal||b.animal!==c.animal))
 }
 return boxes
}
// The seed and road graph also reproduce future turns for sound, drawing and guide prediction.
const itineraries=new WeakMap()
export function connectTraffic(map,h,elapsed,rand=Math.random){
 if(h.lanes)return
 const nodes=Object.values(map.nodes)
 let a=nodes.find(n=>n.x===h.ax&&n.z===h.az),b=nodes.find(n=>n.x===h.bx&&n.z===h.bz)
 if(!a||!b||!a.ways.some(w=>w?.to===b))return
 if(elapsed>h.delay){
 const current=trafficPosition(h,elapsed)
 if(current.pass%2)[a,b]=[b,a]
 h.offset=dist(a,current);h.delay=elapsed;delete h.hitPass
 }
 h.first=[a.id,b.id];h.seed=Math.floor(rand()*4294967295)
 h.lanes=Object.fromEntries(nodes.map(n=>[n.id,{x:n.x,z:n.z,neighbors:n.ways.filter(Boolean).map(w=>w.to.id)}]))
}
function roamingPosition(h,age){
 let course=itineraries.get(h)
 if(!course){course={ids:[...h.first],ends:[dist(h.lanes[h.first[0]],h.lanes[h.first[1]])],seed:h.seed};itineraries.set(h,course)}
 const distance=age*hazards[h.kind].speed+h.offset,{ids,ends}=course
 while(ends.at(-1)<=distance){
 const at=h.lanes[ids.at(-1)],options=at.neighbors.filter(id=>id!==ids.at(-2))
 course.seed=(Math.imul(course.seed,1664525)+1013904223)>>>0
 const next=options[Math.floor(course.seed/4294967296*options.length)]||ids.at(-2)
 ids.push(next);ends.push(ends.at(-1)+dist(at,h.lanes[next]))
 }
 let lo=0,hi=ends.length-1
 while(lo<hi){const mid=(lo+hi)>>>1;if(ends[mid]<=distance)lo=mid+1;else hi=mid}
 const a=h.lanes[ids[lo]],b=h.lanes[ids[lo+1]],f=1-(ends[lo]-distance)/dist(a,b)
 return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,active:true,moving:age>0,pass:lo,angle:Math.atan2(b.z-a.z,b.x-a.x)}
}
export function trafficPosition(h,elapsed){
 if(h.lanes)return roamingPosition(h,Math.max(0,elapsed-h.delay))
 const length=Math.hypot(h.bx-h.ax,h.bz-h.az)
 const age=Math.max(0,elapsed-h.delay),progress=(age*hazards[h.kind].speed+h.offset)/length
 const pass=Math.floor(progress),fraction=progress-pass,u=pass%2?1-fraction:fraction
 return {x:h.ax+(h.bx-h.ax)*u,z:h.az+(h.bz-h.az)*u,active:true,moving:age>0,pass,angle:Math.atan2(h.bz-h.az,h.bx-h.ax)+(pass%2?Math.PI:0)}
}
export function hitTraffic(g,before,after){
 for(const h of g.traffic){
 const pos=trafficPosition(h,g.elapsed)
 if(!pos.active||!pos.moving||g.elapsed<(g.protectedUntil||0)||h.hitPass===pos.pass)continue
 if(segmentDistance(before,after,pos)>.64)continue
 h.hitPass=pos.pass;if(g.guideTime>0)continue
 g.protectedUntil=g.elapsed+2.4;g.hearts--;return h
 }
}
export function takeGuide(g,before,after){
 if(g.guideTime>0)return false
 const box=g.boxes.find(b=>!b.used&&segmentDistance(before,after,b)<=1.65)
 if(!box)return false
 box.used=true;g.guideTime=10;g.guideAt=g.elapsed;g.guideTarget=null
 return true
}
export function guideHeading(g,cm,target,safe=()=>true){
 const {p,map}=g
 if(!target||dist(p,target)<=cm/175)return null
 const route=directions(map,p,target)
 if(!route)return null
 for(const n of route.path){
 if(dist(p,n)<=cm/165)continue
 const d=direction(p,n),alt=Math.abs(p.x-n.x)>.08? n.x>p.x?1:3 : n.z>p.z?2:0
 for(const dir of [d,alt,(d+1)%4,(d+3)%4]){
 const test={...p,dir}
 if(walk(map,test,cm)&&safe(test)&&dist(test,n)<dist(p,n)-.001)return dir
 }
 }
 return null
}

export function fleeHeading(g,cm,safe=()=>true){
 const initial=dist(g.p,g.hunter)
 let best=initial,heading=null
 for(const dir of [g.p.dir,(g.p.dir+1)%4,(g.p.dir+3)%4,(g.p.dir+2)%4]){
 const next={...g.p,dir}
 if(!walk(g.map,next,cm)||!safe(next)||dist(next,g.hunter)<=initial+.001)continue
 for(let i=0;i<3;i++){if(!walk(g.map,next,cm))break}
 const score=dist(next,g.hunter)
 if(score>best){best=score;heading=dir}
 }
 return heading
}
