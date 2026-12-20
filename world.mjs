import {districtMap} from './districts.mjs'
import {decorate,barrier,segmentDistance} from './v3.mjs'

export const cast=[
 ['모아','노란 후드와 파란 헤드폰을 쓴 흰 토끼','차분하게 한 걸음씩 걸어요.'],
 ['보리','민트색 멜빵과 빨간 헤드폰을 쓴 갈색 곰','신나는 리듬을 좋아해요.'],
 ['루루','보라색 재킷과 연두색 헤드폰을 쓴 주황 고양이','작은 소리도 놓치지 않아요.']
]
export const quests=['강아지 찾기','산타 선물 배달','방울 술래잡기']
export const games=['주사위 종 대결','토스트 쟁탈전','소수 방울 찾기','동물 합창단']
export const towns=[
 {name:'기본 도시',need:0,L:5,R:8,D:12, host:'다솜',greeting:'햇살 골목에 어서 와요!',marks:['햇살빵집','별빛분수','피아노 교실','버스 정류장'],sounds:['door','water','piano','bus'], gifts:['장난감 기차','곰 인형']},
 {name:'놀이공원',need:3,L:7,R:10,D:10, host:'두리',greeting:'축제가 시작됐어요!',marks:['솜사탕 가게','회전목마','미니열차','매표소'],sounds:['sugar','music','train','click'], gifts:['태엽 열차','토끼 인형']},
 {name:'판타지랜드',need:6,L:6,R:11,D:14,host:'새봄',greeting:'달빛 숲의 소원을 들어 볼래요?',marks:['마법 상점','노래하는 분수','숲속 다리','요정 정류장'],sounds:['magic','sing','wood','bird'],gifts:['별빛 기관차','용 인형']}
]
export const chase=[{speed:1.04,hear:5,see:5,catch:.85},{speed:1.38,hear:7,see:7,catch:1},{speed:1.87,hear:10,see:9,catch:1.18}]
export const rules={tolerance:1.2, interval:480, tagMinutes:[1,2,3,4,5], starMax:9}
export const dirs=['북','동','남','서'], rel=['앞','오른쪽','뒤','왼쪽'], V=[[0,-1],[1,0],[0,1],[-1,0]]
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const pretty=n=>String(+n.toFixed(2))
export const stepsFor=(m,cm)=>Math.round(m*100/cm)
export const roadLength=(s,cm)=>s*cm/100
export const defaults={configured:false,cane:false,caneTalk:true,who:0,cm:70,dog:'강아지',voice:90,cue:72,amb:32,rate:1,mono:false,contrast:true,size:100,shake:false,motion:true,reader:false,begin:true,slow:true,difficulty:0,cam:0,wrap:0}
export function load(raw){
 let v;try{v=JSON.parse(raw)}catch{}
 let o={...defaults,done:[],medals:[],letters:[],toys:0,best:0}
 if(!v||typeof v!=='object')return o
 for(let k in defaults)if(typeof v[k]===typeof o[k])o[k]=v[k]
 for(let [k,l,h] of [['who',0,2],['cm',20,150],['rate',.6,1.6],['cam',0,1],['voice',0,100],['cue',0,100],['amb',0,100],['size',100,160],['difficulty',0,2],['wrap',0,1]]){
 if(!(o[k]>=l&&o[k]<=h)||(!['rate','cm'].includes(k)&&!Number.isInteger(o[k])))o[k]=defaults[k]
 }
 o.dog=o.dog.trim().slice(0,16)||'강아지'
 for(let [k,n] of [['done',9],['medals',12]])if(Array.isArray(v[k]))o[k]=[...new Set(v[k].filter(i=>Number.isInteger(i)&&i>=0&&i<n))]
 o.letters=Array.isArray(v.letters)?v.letters.filter(x=>typeof x==='string'&&x.length<220).slice(0,24):[]
 if(Number.isInteger(v.toys)&&v.toys>0)o.toys=Math.min(3,v.toys)
 if(rules.tagMinutes.includes(v.best))o.best=v.best
 return o
}
export function earn(o,t,q){
 let id=t*3+q,first=!o.done.includes(id),before=o.done.length
 if(first)o.done.push(id)
 let bonus=towns.find(t=>t.need>before&&t.need<=o.done.length)
 let toy=q===0&&o.toys<3?++o.toys:0
 return {first,bonus,toy}
}
export function mapFor(t,q){
 const active=Number.isInteger(t.id)&&t.id<6&&q!==1
 if(active)q=0
 let {L,R,D,marks:m,sounds:a}=t, nodes={},roads=[]
 function n(id,x,z,name,snd){nodes[id]={x,z,name,snd,id,ways:[]}}
 if(q!==2)n('start',0,6,m[3],a[3])
 n('fork',0,0,'중앙 갈림길','bird')
 n('shop',-L,0,m[0],a[0])
 n('pool',R,0,m[1],a[1])
 n('song',-L,-D,m[2],a[2])
 n('home',0,-D,q===1?'방울 초인종 집':'보호자의 집',q===1?'bell':'homeBell')
 n('tree',R,-D,q===0?'데크 벤치':'데크 쉼터',q===0?'bell':'wood')
 n('blue',-L,-D/2,q===1?'똑똑 노크 집':'산책길 쉼터','knock')
 if(q===0&&!active)n('end',R,-D-4,'산책길 끝','bird')
 function edge(s,d,ground='포장도로'){
 let A=nodes[s],B=nodes[d];if(!A||!B)return
 let length=dist(A,B),dir=direction(A,B)
 roads.push({A,B,length,ground})
 A.ways[dir]={to:B,length,ground};B.ways[(dir+2)%4]={to:A,length,ground}
 }
 edge('start','fork');edge('fork','shop');edge('fork','pool')
 edge('pool','tree','나무 데크');edge('tree','home');edge('home','song')
 edge('song','blue',active?'회색 보도':'자갈길');edge('blue','shop',active?'회색 보도':'자갈길');edge('tree','end','나무 데크')
 if(q===2){n('mid',R,-D/2,'나무 쉼터','wood')
 // Split the deck into two walkable sections, with a cross-park shortcut.
 roads.splice(roads.findIndex(e=>e.A.id==='pool'),1)
 edge('pool','mid','나무 데크');edge('mid','tree','나무 데크')
 n('green',0,-D/2,'잔디 갈림길','bird');edge('blue','green','나무 데크');edge('green','mid','나무 데크');edge('fork','green','잔디길');edge('green','home','잔디길')}
 if(!active&&Number.isInteger(t.id)&&t.id<7&&q!==2){
 const x=t.id%2===0?0:-L/2, z=-D/2
 n('court',x,z,['궁궐 마당','강변 산책길','숲속 광장','정원 쉼터','중앙 홀','먹이 마당','버섯 뜰'][t.id],t.post[0][0])
 edge('blue','court',t.id===0?'자갈길':'나무 데크')
 if(x===0)edge('court','home','잔디길')
 else{n('alley',x,0,'샛길 입구','wood');edge('court','alley','나무 데크')
 const old=roads.findIndex(e=>e.A.id==='fork'&&e.B.id==='shop')
 roads.splice(old,1);edge('fork','alley');edge('alley','shop')}
 }
 const map={nodes,roads,short:L*2+D,long:R*2+D}
 if(active)Object.assign(map,districtMap(t,nodes,roads,n,edge))
 return active?decorate(map,t.id):map
}
export function direction(a,b){return Math.abs(b.x-a.x)>Math.abs(b.z-a.z)?(a.x<b.x?1:3):(a.z>b.z?0:2)}
export function spatial(p,b){
 let angle=Math.atan2(b.x-p.x,p.z-b.z)-p.dir*Math.PI/2
 let idx=(Math.round(angle*4/Math.PI)+16)%8
 return {pan:Math.sin(angle),front:Math.cos(angle),behind:Math.cos(angle)<-.25,dist:dist(p,b),side:['앞','오른쪽 앞','오른쪽','오른쪽 뒤','뒤','왼쪽 뒤','왼쪽','왼쪽 앞'][idx]}
}
export function player(node){return {x:node.x,z:node.z,dir:0,steps:0,meters:0,last:node.id,back:node.id}}
export function near(map,p,radius){return Object.values(map.nodes).find(n=>Math.max(Math.abs(n.x-p.x),Math.abs(n.z-p.z))<=radius+1e-6)}
export function onRoad(e,p,w=.78){
 return p.x>=Math.min(e.A.x,e.B.x)-w&&p.x<=Math.max(e.A.x,e.B.x)+w&&p.z>=Math.min(e.A.z,e.B.z)-w&&p.z<=Math.max(e.A.z,e.B.z)+w
}
export function options(map,p,cm){
 const w=cm/200+.00001,n=map.nodes[p.navigationNode]||near(map,p,w)
 if(n)return n.ways
 let a=[]
 for(let e of map.roads){
 if(!onRoad(e,p,walkingWidth))continue
 const horizontal=e.A.z===e.B.z
 for(let to of [e.A,e.B]){
 const offset=horizontal?to.x-p.x:to.z-p.z
 if(Math.abs(offset)<w)continue
 const d=horizontal?(offset>0?1:3):(offset>0?2:0)
 if(!a[d]||Math.abs(offset)<a[d].length)a[d]={to,length:Math.abs(offset),ground:e.ground}
 }
 }
 return a
}
// The pavement is 3.32 m wide. Leave 0.2 m on each side for the avatar.
export const walkingWidth=1.46
export function walk(map,p,cm,sign=1){
 const d=(p.dir+(sign<0?2:0))%4
 const [x,z]=V[d],s=cm/100,ax=p.x+x*s,az=p.z+z*s
 const road=map.roads.find(e=>onRoad(e,{x:ax,z:az},walkingWidth))
 if(!road||barrier(map,p,{x:ax,z:az}))return false
 if(map.signs)for(let d=.12;d<s;d+=.12){
 if(!map.roads.some(edge=>onRoad(edge,{x:p.x+x*d,z:p.z+z*d},walkingWidth)))return false
 }
 p.x=+ax.toFixed(7);p.z=+az.toFixed(7);p.steps++;p.meters=+(p.meters+s).toFixed(7)
 let node=Object.values(map.nodes).find(n=>Math.abs(n.x-p.x)<=(x?s/2:walkingWidth)+1e-6&&Math.abs(n.z-p.z)<=(z?s/2:walkingWidth)+1e-6)
 if(node&&node.id!==p.last){p.back=p.last;p.last=node.id}
 return {node,ground:road.ground}
}
export function hint(map,p,cm,target){
 const opts=options(map,p,cm),queue=[],seen=new Set()
 const here=map.nodes[p.navigationNode]||near(map,p,cm/200)
 if(here===target)return null
 if(Math.max(Math.abs(target.x-p.x),Math.abs(target.z-p.z))<=walkingWidth && !here){
 const dx=target.x-p.x,dz=target.z-p.z
 const d=direction(p,target),meters=Math.abs(d%2?dx:dz)
 return {first:target,d,rel:(d-p.dir+4)%4,meters,l:Math.abs(dx)+Math.abs(dz)}
 }
 opts.forEach(({to},d)=>queue.push({to,d,first:to,l:Math.abs(d%2?to.x-p.x:to.z-p.z)}))
 while(queue.length){
 queue.sort((a,b)=>a.l-b.l)
 let o=queue.shift()
 if(seen.has(o.to))continue
 if(o.to===target)return {...o,rel:(o.d-p.dir+4)%4,meters:Math.abs(o.d%2?o.first.x-p.x:o.first.z-p.z)}
 seen.add(o.to)
 o.to.ways.forEach(({to,length})=>queue.push({...o,to,l:o.l+length}))
 }
}
export function deliver(bag,house,gift){
 if(house!==gift||!bag.includes(gift))return false
 bag.splice(bag.indexOf(gift),1);return true
}
export function tagResult(remaining,caught){return remaining<=0?'win':caught?'caught':null}
export function tagContact(hunter,from,to,level){
 return segmentDistance(from,to,hunter)<=chase[level].catch+.76
}
export function moveHunter(g,dt,level){
 let {hunter:h,map,p}=g,c=chase[level],before={x:h.x,z:h.z}
 if(!g.boxes&&dist(p,h)<c.see){h.follow=4;h.goal={x:p.x,z:p.z}}
 h.follow=Math.max(0,h.follow-dt)
 let n=h.to
 if(g.boxes&&h.follow>0&&h.goal){
 // If the impact lies on this lane, investigate its actual landing point.
 const lane=map.roads.find(e=>onRoad(e,h,.35)&&onRoad(e,h.goal,1.46))
 if(lane){
 const horizontal=lane.A.z===lane.B.z,key=horizontal?'x':'z'
 const target=Math.min(Math.max(lane.A[key],lane.B[key]),Math.max(Math.min(lane.A[key],lane.B[key]),h.goal[key]))
 const delta=target-h[key];h.dir=horizontal?(delta>0?1:3):(delta>0?2:0)
 h[key]+=Math.sign(delta)*Math.min(Math.abs(delta),dt*c.speed*1.15)
 h.to=delta>=0?(lane.A[key]>lane.B[key]?lane.A:lane.B):(lane.A[key]<lane.B[key]?lane.A:lane.B)
 h.from=h.to===lane.A?lane.B:lane.A
 if(Math.abs(delta)<.06)h.follow=0
 return tagContact(p,before,h,level)
 }
 }
 if(dist(h,n)<.0001){
 let ways=n.ways.filter(Boolean).map(w=>w.to),next
 if(h.follow>0){
 let route=hint(map,h,70,near(map,h.goal,2)||Object.values(map.nodes).sort((a,b)=>dist(a,h.goal)-dist(b,h.goal))[0])
 if(!route&&g.boxes)h.follow=0
 next=route?.first||ways.sort((a,b)=>dist(a,h.goal)-dist(b,h.goal))[0]
 }
 else {let list=ways.filter(x=>x!==h.from);next=list[h.i++%list.length]||ways[0]}
 h.from=n;h.to=next;n=next;h.dir=direction(h,n)
 }
 let m=Math.min(dt*c.speed*(h.follow>0?1.15:1),dist(h,n))
 h.x+=V[h.dir][0]*m;h.z+=V[h.dir][1]*m
 return tagContact(p,before,h,level)
}




