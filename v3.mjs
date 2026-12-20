import {hitsBuilding} from './districts.mjs'
const sites=[
 [['궁문','나무','door'],['궁궐 문종','금속','bell'],['돌마당','돌','footfall'],['가야금 회랑','나무','strings'],['돌담','돌','knock']],
 [['공원 입구','돌','footfall'],['자전거 대여소','금속','tapMetal'],['강변 난간','금속','water'],['유람선 선착장','나무','ship'],['갈대 쉼터','잔디','wind']],
 [['숲길 입구','자갈','bird'],['케이블카 승강장','금속','cable'],['전망 데크','나무','wind'],['타워 전망 광장','돌','bell'],['솔숲 울타리','나무','wood']],
 [['정원 문','금속','door'],['바람개비','나무','wind'],['분수 테두리','돌','water'],['온실 입구','금속','bird'],['나무다리','나무','wood']],
 [['놀이관 입구','돌','door'],['미니열차 승강장','금속','train'],['회전목마 울타리','금속','music'],['음악 무대','나무','piano'],['매표소','나무','click']],
 [['동물원 문','나무','door'],['호랑이 돌담','돌','tiger'],['오리 연못 난간','금속','duck'],['앵무새 횃대','나무','parrot'],['원숭이 전망대','나무','monkey']]
]
export function siteMarks(id){return [1,2,3,0].map(i=>sites[id][i])}
export const materialCue={'돌':'tapStone','나무':'tapWood','금속':'tapMetal','잔디':'tapGrass','자갈':'tapGravel'}
export const gearRules={probe:1.2,capacity:2,pickup:.9,alert:4,shoes:10,feather:8,stoneRanges:[3,5,10],investigate:7}
export const consumables=['무소음 운동화','돌멩이','마법 깃털']
const vector=[[0,-1],[1,0],[0,1],[-1,0]]
export function decorate(map,id){
 map.signs=sites[id].map(([name,material,sound],i)=>{
 const key=['start','shop','pool','song','blue'][i],n=map.nodes[key]
 n.name=name;n.snd=sound
 const side=i===2?1:-1
 return {id:key,name,material,sound,snd:sound,x:n.x+side*1.27,z:n.z+.58,radius:.24,condition:'접촉 또는 요청',ambient:i>0}
 })
 const R=map.nodes.pool.x,D=-map.nodes.home.z,L=-map.nodes.shop.x
 map.fixtures=[{id:'bench',name:'쉼터 벤치',material:'나무',x:R+1.74,z:-D+1.35,w:.62,d:1.65}]
 if(id===1||id===2)for(const x of [-L-1.7,R+1.7])map.fixtures.push({id:'lamp'+x,name:'가로등',material:'금속',x,z:1.1,w:.23,d:.23})
 if(id===1)map.fixtures.push({id:'bankRail',name:'강변 난간',material:'금속',x:0,z:-D-5.3,w:57.6,d:.1})
 if(id===0)for(const side of [-1,1])for(let j=0;j<7;j++)map.fixtures.push({id:'rank'+side+'-'+j,name:'품계석',material:'돌',x:side*2.85,z:4-j*2.9,w:.64,d:.52})
 map.fixtures.push({id:'frontShrubs',name:'수풀',foliage:true,material:'잔디',x:1.9,z:3,w:.72,d:1.1},
 {id:'ownerHome',name:'보호자의 집',material:'나무',x:0,z:-D-3.25,w:3.5,d:2.65})
 for(let row=1;row<=map.tiers;row++){
 const n=map.nodes['east'+row]
 map.fixtures.push({id:'hedge'+row,name:'수풀',foliage:true,material:'잔디',x:n.x+1.91,z:n.z-2.2,w:.76,d:1.12})
 }
 map.signs.push(...(map.markers||[]))
 for(const sign of map.signs){sign.contactName="표지판";sign.contactMaterial="금속"}
 return map
}
export function segmentDistance(a,b,c){
 const x=b.x-a.x,z=b.z-a.z,k=Math.min(1,Math.max(0,((c.x-a.x)*x+(c.z-a.z)*z)/(x*x+z*z||1)))
 return Math.hypot(c.x-a.x-k*x,c.z-a.z-k*z)
}
export function barrier(map,a,b){return map.signs?.find(s=>segmentDistance(a,b,s)<s.radius+.16)||map.buildings?.find(s=>hitsBuilding(a,b,s))||map.fixtures?.find(s=>hitsBuilding(a,b,s))}
export function probe(map,p){
 return [-1,0,1].map(side=>{
 const angle=p.dir*Math.PI/2+side*Math.PI/4
 for(let d=.15;d<=gearRules.probe+.001;d+=.15){
 const b={x:p.x+Math.sin(angle)*d,z:p.z-Math.cos(angle)*d}
 const s=barrier(map,p,b);if(s)return s
 if(!map.roads.some(e=>inLane(e,b)))break
 }
 return null
 })
}
function inLane(e,b){
 return b.x>=Math.min(e.A.x,e.B.x)-1.46&&b.x<=Math.max(e.A.x,e.B.x)+1.46&&b.z>=Math.min(e.A.z,e.B.z)-1.46&&b.z<=Math.max(e.A.z,e.B.z)+1.46
}
export function initBoxes(map,rand=Math.random){
 const other=['shop','pool','blue','song','home'].slice(),boxes=[{id:'first',x:0,z:2.5}]
 for(let i=0;i<2;i++){if(i===1&&map.tiers)other.splice(0,other.length,...Object.keys(map.nodes).filter(k=>/^(south|west|east)\d+$/.test(k)));const id=other.splice(Math.floor(rand()*other.length),1)[0];boxes.push({id,x:map.nodes[id].x,z:map.nodes[id].z})}
 return {boxes,items:[],quiet:0,feathers:0}
}
export function collect(g,a,b,rand=Math.random){
 const box=g.boxes.find(x=>!x.used&&segmentDistance(a,b,x)<=gearRules.pickup)
 if(!box)return ''
 const item=Math.floor(rand()*3);box.used=true;g.pickupKind=item
 if(item===0){g.quiet=gearRules.shoes;return '무소음 운동화 획득! 10초 동안 술래가 내 발걸음을 들을 수 없어요.'}
 if(item===2){g.feathers=gearRules.feather;return '마법 깃털 획득! 다음 8걸음은 시끄러운 바닥에서도 조용해요.'}
 g.thrown=[1,3,0,2].map(side=>landing(g.map,b,side,5)).sort((a,b)=>b.length-a.length)[0]
 return '돌멩이 획득! 돌을 던져 술래를 유인해요.' 
}
export function stepNoise(g,ground){
 const amount=g.quiet>0?0:1+(g.feathers?0:({'자갈길':.65,'나무 데크':1,'잔디길':-.4}[ground]||0))
 if(g.feathers>0)g.feathers--
 return amount
}
export function landing(map,p,side,range){
 const [x,z]=vector[(p.dir+side)%4];let end={x:p.x,z:p.z},length=0
 for(let i=1;i<=range*10;i++){let b={x:p.x+x*i/10,z:p.z+z*i/10}
 if(barrier(map,end,b)||!map.roads.some(e=>inLane(e,b)))break
 end=b;length=i/10}
 return {...end,length}
}
export function directions(map,p,target,exclude){
 // Project onto the nearest lane, then search every connected junction.
 const roads=map.roads.map(e=>{
 const x=Math.max(Math.min(e.A.x,e.B.x),Math.min(Math.max(e.A.x,e.B.x),p.x)),z=Math.max(Math.min(e.A.z,e.B.z),Math.min(Math.max(e.A.z,e.B.z),p.z))
 return {e,x,z,offset:Math.hypot(p.x-x,p.z-z)}
 }).sort((a,b)=>a.offset-b.offset)
 const queue=[],visited=new Set()
 for(const r of roads.filter(v=>v.offset<=roads[0].offset+.001))for(const n of [r.e.A,r.e.B]){
 const d=Math.hypot(r.x-n.x,r.z-n.z)
 if(n.id===exclude&&d>.01)continue
 queue.push({n,len:d+r.offset,path:d>.01?[n]:[]})
 }
 while(queue.length){queue.sort((a,b)=>a.len-b.len);const s=queue.shift()
 if(visited.has(s.n.id))continue
 if(s.n.id===target.id)return s
 visited.add(s.n.id)
 for(const w of s.n.ways.filter(Boolean)){if(visited.has(w.to.id)||(!s.path.length&&w.to.id===exclude))continue
 queue.push({n:w.to,len:s.len+w.length,path:[...s.path,w.to]})}
 }
}
export function listenForNoise(g,point,range,stone=false){
 const h=g.hunter,heard=Math.hypot(h.x-point.x,h.z-point.z)
 if(heard>range)return false
 if(!stone&&h.investigating&&h.follow>0&&h.goal&&heard>=Math.hypot(h.x-h.goal.x,h.z-h.goal.z))return false
 h.goal={x:point.x,z:point.z};h.follow=stone?gearRules.investigate:5;h.investigating=stone
 const closest=Object.values(g.map.nodes).sort((a,b)=>Math.hypot(point.x-a.x,point.z-a.z)-Math.hypot(point.x-b.x,point.z-b.z))[0]
 const first=directions(g.map,h,closest)?.path[0]
 if(first===h.from){[h.from,h.to]=[h.to,h.from];h.dir=Math.abs(h.to.x-h.x)>Math.abs(h.to.z-h.z)?(h.to.x>h.x?1:3):(h.to.z>h.z?2:0)}
 return true
}
