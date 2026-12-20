import {siteMarks} from './v3.mjs'
import {towns} from './world.mjs'
export const themes=['서울','놀이공원']
const rows=[
 ['경복궁 궁궐길',0,6,10,14,'궁궐 문종|돌마당|가야금 회랑|궁문','door bird strings knock','footfall strings bird','cricket wind strings'],
 ['한강',0,5,8,10,'자전거 쉼터|강변 데크|선착장|공원 입구','bell water door bird','water bell bird','guitar music shutter'],
 ['남산타워',0,7,11,16,'케이블카 승강장|전망 쉼터|타워 광장|숲길 입구','door wind bell bird','wind bird bell','small shutter piano'],
 ['야외정원',1,6,9,12,'바람개비|꽃밭|유리 온실|정원 문','wind bird door bell','water wind bird','water click cricket'],
 ['실내 놀이관',1,8,10,15,'대관람차|회전목마|음악 무대|놀이관 입구','magic train music bus','bus train magic','music bell shutter'],
 ['동물원',1,5,9,13,'먹이통|코끼리 물가|기린 울타리|동물원 문','knock water bird duck','bird knock water','cat water cricket'],
 ['노래하는 숲',2,7,12,14,'마법 상점|시냇물|버섯 다리|숲의 문','magic water sing wood','bell water magic','wood sing music']
]
export const places=rows.map(([name,theme,L,R,D,marks,sounds,day,night],id)=>({...towns[theme],id,name,theme,L,R,D,marks:id<6?siteMarks(id).map(a=>a[0]):marks.split('|'),sounds:id<6?siteMarks(id).map(a=>a[2]):sounds.split(' '),post:[day.split(' '),night.split(' ')]})).concat(towns.map((p,i)=>({...p,id:7+i,theme:i,name:p.name+' · 기존 산책로',post:[p.sounds.slice(0,3),p.sounds.slice(1)]})))
export const people=['거리 음악가 다솜','제빵사 보늬','공방 주인 두리','수의사 새봄']
export function residents(p){
 const spots=[[-.85,-.75],[-p.L+.55,-1],[p.R+.6,-p.D/2],[.7-p.L,-p.D+.5]]
 return spots.map(([x,z],i)=>{const kind=(p.id+i)%4
 return {id:i<2?p.id*2+i:100+p.id*2+i-2,kind,name:people[kind],x,z}
 })
}
export function hidingPlace(map,previous){
 const candidates=['tree','shop','song','blue','pool','end','court',...Object.keys(map.nodes).filter(k=>/^(south|west|east)\d+$/.test(k))].filter(id=>map.nodes[id]&&id!==previous)
 return candidates[Math.floor(Math.random()*candidates.length)]
}
export function profile(raw,old){
 let data;try{data=JSON.parse(raw)?.travel}catch{}
 const legacy=old.done.map(i=>[0,3,6][Math.floor(i/3)]*3+i%3)
 const initial={version:2,stars:legacy,legacyOpen:old.done.length>=6?2:old.done.length>=3?1:0,choice:-1,notes:0,owned:[],gear:{},seen:[],wins:[],history:[[],[],[]],place:0,night:0,quest:0,preview:true,short:false,volume:65,run:null}
 if(![2,3].includes(data?.version))return {...initial,version:3,opened:old.done.length?[0,1,2]:[0]}
 const result={...initial,...data}
 for(const k of ['stars','owned','wins','seen'])result[k]=Array.isArray(data[k])?[...new Set(data[k].filter(Number.isInteger))]:initial[k]
 if(!Array.isArray(result.history)||result.history.length!==3)result.history=initial.history
 if(!places[result.place])result.place=0
 if(!Number.isSafeInteger(result.notes)||result.notes<0)result.notes=0
 if(!result.gear||typeof result.gear!=='object')result.gear={}
 result.opened=data.version===2?[0,1,2,...[3,4,5].filter(i=>result.legacyOpen>=1&&(i===3||result.stars.length>=i)||result.stars.length>=i)]:data.opened||[0]
 result.version=3
 if(result.place>=6)result.place=0
 if(result.run?.place>=6)result.run=null
 result.night=0
 if(result.quest===1)result.quest=0
 if(result.run?.q===1)result.run=null
 if(result.place===7)result.place=0
 if(result.run?.place===7)result.run=null
 delete result.gear[0]
 return result
}
export function need(v,i){
 const stars=v.stars.length
 if(i===0||v.opened?.includes(i))return ''
 if(i<=2)return stars>=2||v.choice===i?'':stars===1&&v.choice<0?'두 곳 중 선택 가능':'별 1개 더 필요'
 return stars>=i?'':'별 '+(i-stars)+'개 더 필요'
}
export const categories=['인사와 웃음','성공 리액션','가방 액세서리','신발','목소리','개인 테마곡','지역 한정 리액션']
export const items=[
 ['방울 인사','bell'],['새소리 인사','bird'],['두 번 박수','doubleclap'],['작은 콧노래','humming'],['나무 키링','wood'],['조개 장식','small'],['나무 굽','wood'],['부드러운 운동화','잔디길'],['밝은 목소리','좋아요!'],['차분한 목소리','참 기뻐요.'],['오르골','music'],['피아노','piano'],['궁궐 가야금','strings'],['강변 물결','water'],['남산 바람','wind']
].map(([name,sound],id)=>({name,sound,id,cat:Math.min(6,Math.floor(id/2)),price:[30,50,50,80,100,150,200][Math.min(6,Math.floor(id/2))]}))
export const dialogue=[
 ['찾아주셔서 정말 고마워요.','이제 같이 집에 갈 수 있겠어요.','기다리던 방울 소리네요!','처음 보는 길인데도 찾아오셨네요.','한 번 부르니까 쏜살같이 달려왔네요!','주민의 단서가 도움이 됐군요.','밤길을 함께 돌아와 줘서 고마워요.','다시 부르는 목소리를 알아들었나 봐요.'],
 ['첫 번째 손님은 산타예요. 출발합니다!','오늘은 인형에게 이불을 덮어 줄래요.','두 집 모두 따뜻한 하루가 되겠어요.','우리 집에 처음 오셨네요!','내 편지도 찾아왔잖아!','방울 리본은 문에 걸어 둘래요.','포장지로 종이배를 접어 볼래요.','늦은 밤까지 선물을 전해 주셨네요.'],
 ['다음에는 내가 먼저 달릴게!','발소리가 어느 순간 사라졌어.','끝까지 잘 피했네!','첫 경주부터 제법인데!','한 걸음만 더 가면 잡을 수 있었는데!','오 분 내내 한 번도 못 잡았네!','밤 산책길에서 또 만나자!','마지막까지 가만히 있었구나!']
]
export function rewardLine(v,g,first,minutes){
 let conditions=[[g.calls===1,g.detail,g.night,g.calls>1],[g.letter,g.wrap===1,g.wrap===0,g.night],[g.closest<2,minutes===5,g.night,g.p.steps===0]][g.q]
 let candidates=[0,1,2,...[first,...conditions].flatMap((yes,i)=>yes?[i+3]:[])]
 const recent=v.history[g.q]||[]
 let available=candidates.filter(i=>!recent.includes(i))
 let special=available.filter(i=>i>=3)
 let pool=special.length?special:available
 let id=pool[Math.floor(Math.random()*pool.length)]??0
 v.history[g.q]=[id,...recent].slice(0,2)
 return dialogue[g.q][id]
}
