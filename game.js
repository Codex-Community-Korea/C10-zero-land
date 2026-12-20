import {hazards,roundState,restoreTraffic,itemSites,trafficPosition,hitTraffic,takeGuide,fleeHeading,guideHeading,guideMessage} from './round.mjs'
import {rideAudio,stopRide} from './ride-audio.js'
import {fieldCredits,creditKeys} from './field-info.js'
import {materialCue,probe,barrier,initBoxes,collect,stepNoise,landing as stoneLanding,gearRules,consumables,directions,listenForNoise} from './v3.mjs'

import {AudioGuide,lines} from './audio.js'
import {places,themes,people,residents,hidingPlace,profile,need,items,categories,rewardLine} from './travel.mjs'
import {View} from './scene.js'
import {direction,cast,quests,games,towns,rel,dist,V,spatial,pretty,load,earn,mapFor,player,near,options,walk,hint,deliver,moveHunter,tagContact,tagResult,rules,chase} from './world.mjs'
import {I,btn as B,escape as E,landing} from './icons.js'
import {stack,row,info,cta,card,settings,character,stride,selection,intro,how,hud,awards,unlockText,toyNames} from './menus.js'
import {duelUI} from './duels.js'
const $=s=>document.querySelector(s), app=$('#app'),modal=$('dialog'),key='HearTown.1'
let raw
try{raw=localStorage.getItem(key)}catch{}
const o=load(raw),sound=new AudioGuide(o)
if(!raw&&matchMedia('(prefers-reduced-motion: reduce)').matches)o.motion=false
let g,t=0,q=0,minutes=1,level=0,screen='title',view,edit=false,stored=true,modalType='',previousFocus,autoID,previewID,voiceTimer,muting=false,drawTime=0,mini=null
let tagCountdown=0,clockStart=0,ambientIndex=0
const travel=profile(raw,o)
const place=()=>places[travel.place]
let browsing=travel.place,section=place().theme,category=0,postcardTimers=[],postcardNodes=[]
function silenceCard(){
 postcardTimers.forEach(clearTimeout);postcardTimers=[]
 postcardNodes.forEach(n=>n?.disconnect());postcardNodes=[]
}
function travelPage(){
 if(screen==='play')save()
 g=null;edit=false
 resetUI('travel',card('테마 선택',stack(info('서울에서 영감을 받은 가상 산책로입니다.'),...themes.map((n,i)=>B('region'+i,n,'pin')),B('rewards','내 보상','star')),'title'),'title','[data-cmd=region'+section+']')
 say('테마를 고르세요.')
}
function placeList(){
 const previous=places[browsing].theme===section?browsing:places.find(p=>p.theme===section).id
 resetUI('places',card('장소 선택',stack(...places.filter(p=>p.theme===section&&p.id<6).map(p=>B('place'+p.id,p.name+' · '+(need(travel,p.id)||'열림'),'pin'))),'select',themes[section]),'title','[data-cmd=place'+previous+']')
 say(themes[section]+'. 장소를 고르세요.')
}
function previewGame(){
 const site=places[browsing],map=mapFor(site,0)
 return {location:site.id,t:site.theme,q:0,map,p:player(map.nodes.start),night:travel.night}
}
function detailPage(auto=true){
 const p=places[browsing],lock=need(travel,browsing)
 const allowed=!lock||lock==='두 곳 중 선택 가능'
 resetUI('detail',card(p.name,stack(info('별 '+travel.stars.length+'개 · '+(lock||'열림')),allowed?cta('enterPlace',lock?'이 장소 열기':'모험 선택'):'',B('places','장소 목록','left')),'places',themes[section]),'preview')
 say(p.name+'. '+lock)
}
function missions(){
 t=place().theme
 resetUI('selection',card('모험 선택',stack(info(place().name+' · 보폭 '+o.cm+'cm'),...[0,2].map(i=>B('quest'+i,quests[i]+(travel.stars.includes(travel.place*3+i)?' · 별 획득':''),['paw','gift','clock'][i])),B('rewards','내 보상','star')),'detail',themes[t]),'title','[data-cmd=quest'+travel.quest+']')
 say('모험을 고르세요.')
}
function cosmetic(cat,preview=false,id=travel.gear[cat]){
 const item=items[id]
 if(!item||!travel.volume||(!preview&&sound.speaking))return
 if(cat===4){if(preview)say(item.sound);else sound.say(item.sound,undefined,false,travel.volume/100);return}
 return sound.sound(cat===3&&item.sound==='잔디길'?'paving':item.sound,null,travel.volume/100,0,false,true)
}
function shopMenu(){
 open('shop','음표 상점',stack(info('보유 '+travel.notes+'음표'),...categories.flatMap((s,i)=>i?[B('shelf'+i,s)]:[]),B('mix','현재 조합 듣기','sound'),B('close','돌아가기','left')),'보유 '+travel.notes+'음표. 분류를 선택하세요.')
}
function shelf(){
 const timing=['주민과 인사할 때','모험에 성공할 때','가방을 열 때','한 걸음을 디딜 때','성공한 캐릭터가 말할 때','친구 선택과 성공 후','성공 장면에서'][category]
 open('shelf',categories[category],stack(info(timing+' · 보유 '+travel.notes+'음표'),...items.filter(i=>i.cat===category).map(i=>row(B('tryitem'+i.id,i.name+' 미리 듣기','sound'),B('pickitem'+i.id,travel.gear[category]===i.id?'장착 중':travel.owned.includes(i.id)?'장착':i.price+'음표 구매'))),B('basic','무료 기본값 장착'),B('store','분류 선택','left')),categories[category]+'. '+timing)
}
function checkpoint(){
 if(!g||screen!=='play'||g.finished)return
 const {map,hunter,sources,bikeBell,nextRiverFrame,...state}=g
 travel.run={...state,place:travel.place,level,minutes,hunter:hunter?{...hunter,to:hunter.to.id,from:hunter.from.id}:null}
}
function restore(){
 const data=travel.run
 if(!data||!places[data.place]||!quests[data.q])return
 travel.place=data.place;t=place().theme;q=data.q;level=data.level;minutes=data.minutes;travel.night=0
 const map=mapFor(place(),q)
 g={...data,itemPoll:0,itemKey:null,itemBell:0,nextAnimal:0,animalDue:{},nextHomeBell:0,nextLandscape:0,nextMutter:0,mutterId:null,nextRiverFrame:0,introducing:false,nextCall:0,night:0,t,map,paused:true,ready:true}
 if(!g.traffic){const legacy={items:g.items||[],feathers:g.feathers||0,quiet:g.quiet||0},oldBoxes=g.boxes;Object.assign(g,roundState(map,g.location),legacy);if(oldBoxes&&g.location!==5)g.boxes=oldBoxes}
 if(g.itemLayout!==3){const used=(g.boxes||[]).filter(b=>b.used).length;g.boxes=itemSites(map,g.location);g.boxes.slice(0,used).forEach(b=>b.used=true);g.itemLayout=3}
 restoreTraffic(g)
 if(data.itemLayout!==3){
 const near=Object.values(map.nodes).sort((a,b)=>dist(a,g.p)-dist(b,g.p))[0]
 Object.assign(g.p,{x:near.x,z:near.z,last:near.id,back:near.id});g.here=near.id
 if(!map.nodes[g.dogNode])g.dogNode=hidingPlace(map)
 if(data.hunter){const n=map.nodes.tree;Object.assign(data.hunter,{x:n.x,z:n.z,to:n.id,from:n.id,follow:0})}
 }
 g.frameStamp=0
 if(!map.nodes[g.p.last])g.p.last=Object.values(map.nodes).sort((a,b)=>dist(a,g.p)-dist(b,g.p))[0].id
 if(!map.nodes[g.p.back])g.p.back=g.p.last
 if(!map.nodes[g.here])g.here=undefined
 if(data.hunter)g.hunter={...data.hunter,to:map.nodes[data.hunter.to]||map.nodes.tree,from:map.nodes[data.hunter.from]||map.nodes.tree,step:0,alert:0}
 resetUI('play',hud(o,g),'game','.playground');resize.observe($('.dock'));refresh();pause()
}
function nearestResident(){
 return residents(place()).sort((a,b)=>dist(a,g.p)-dist(b,g.p))[0]
}
function sceneReward(){
 silenceCard();const line=travel.short?'모험 성공':g.rewardLine
 postcardNodes.push(sound.sound('win'))
 say('모험 성공. '+g.audioBonus+(travel.short?'':' '+line),()=>{
 if(screen!=='result')return
 const equipped=[1,6,5,4].filter(cat=>travel.gear[cat]!=null&&travel.volume>0)
 if(!travel.short)equipped.forEach((cat,index)=>postcardTimers.push(setTimeout(()=>postcardNodes.push(cosmetic(cat)),index*760)))


 })
}
function travelAction(cmd,id){
 if(cmd==='select'){travelPage();return true}
 if(cmd==='places'){placeList();return true}
 if(cmd==='missions'){missions();return true}
 if(cmd.startsWith('region')){section=id;placeList();return true}
 if(cmd.startsWith('place')&&Number.isInteger(id)){browsing=id;detailPage();return true}
 if(cmd==='detail'){browsing=travel.place;detailPage();return true}
 if(cmd==='enterPlace'){
 const lock=need(travel,browsing)
 if(lock==='두 곳 중 선택 가능')travel.choice=browsing
 else if(lock)return true
 travel.place=browsing;save();missions();return true
 }
 if(cmd==='restore'){restore();return true}
 if(cmd==='store'){shopMenu();return true}
 if(id>0&&cmd.startsWith('shelf')){category=id;shelf();return true}
 if(cmd.startsWith('tryitem')){sound.stop();cosmetic(category,true,id);return true}
 if(cmd.startsWith('pickitem')||cmd.startsWith('buyitem')){
 const i=items[id]
 if(!i||i.cat!==category||!['shelf','purchase'].includes(modalType))return true
 if(travel.owned.includes(id)){travel.gear[category]=id;save();shelf();note(i.name+' 장착.');return true}
 if(category===6&&need(travel,id-12)){note(places[id-12].name+' 해금 후 구매할 수 있어요.');return true}
 if(travel.notes<i.price){note('음표가 부족해요.');return true}
 if(cmd.startsWith('pick'))open('purchase','구매 확인',row(cta('buyitem'+id,'구매'),B('shelf'+category,'취소')),i.name+' '+i.price+'음표. 구매할까요?')
 else{travel.notes-=i.price;travel.owned.push(id);save();shelf();note('구매했어요. 장착을 선택하세요.')}
 return true
 }
 if(cmd==='basic'){delete travel.gear[category];save();shelf();note('기본값 장착.');return true}
 if(cmd==='mix'){sound.stop();silenceCard();categories.slice(1).forEach((_,index)=>{const i=index+1;postcardTimers.push(setTimeout(()=>{const node=cosmetic(i,true);if(node)postcardNodes.push(node)},index*900))});return true}
 if(cmd==='record'){open('record','이동 기록',stack(info(g.record),cta('close','결과로')),g.record);return true}
 if(cmd==='replayScene'){sceneReward();return true}
 if(cmd==='skipScene'){sound.stop();silenceCard();return true}
 return false
}

function save(){
 checkpoint()
 try{localStorage.setItem(key,JSON.stringify({...o,travel}));stored=true}catch{if(stored){stored=false;setTimeout(()=>note('기기에 저장할 수 없어요. 현재 창에서 계속할 수 있어요.'),0)}}
}
function apply(){
 document.documentElement.style.fontSize=17*o.size/100+'px';document.body.classList.toggle('big',o.size>=130)
 document.body.classList.toggle('soft',!o.contrast);document.body.classList.toggle('motion',o.motion)
 sizeDock()
}
function focus(el){
 if(!el)return
 muting=true;clearTimeout(voiceTimer);el.focus({preventScroll:true});muting=false
}
function say(s,done,save=true){
 if(g?.introducing&&!done){g.introducing=false;if(q===2&&!g.ready)clockStart=performance.now()}
 clearTimeout(voiceTimer)
 sound.say(s,done,save)
}
function note(s,done){
 let el=modal.open?$('#note'):$('#caption')
 if(el){el.textContent=s;el.scrollTop=0}
 say(s,done)
}
function chooseFirst(parent=app){
 return parent.querySelector('[autofocus]')||parent.querySelector('button[aria-pressed=true]')||parent.querySelector('input,button,select')
}
function stopPreview(){silenceCard();clearInterval(previewID);previewID=null;const button=$('[data-cmd=listen]');if(button)button.innerHTML=I('wave')+'마을 소리 듣기'}
function stopAuto(){
 clearInterval(autoID);autoID=null
 let el=$('[data-cmd=auto]');if(el)el.innerHTML=I('foot')+'계속 걷기'
}
function resetUI(page,html,mode='title',selected=''){
 stopAuto();stopPreview();mini?.cancel();mini=null
 if(modal.open)modal.close()
 modalType='';screen=page
 document.body.dataset.view=mode;app.innerHTML=html
 view?.set(mode,mode==='preview'?previewGame():g,o)
 window.scrollTo(0,0)
 if(page!=='title')focus(selected?$(selected):chooseFirst())
}
function title(){
 if(screen==='play')save()
 sound.stop();g=null;edit=false;resetUI('title',landing());$('.homeactions').insertAdjacentHTML('beforeend',B('credits','현장 녹음 출처'));if(raw||o.configured)$('.homeactions').insertAdjacentHTML('afterbegin',B('fastStart','저장한 설정으로 시작','play'));if(travel.run)$('.homeactions').insertAdjacentHTML('afterbegin',B('restore','지난 모험 이어하기','play'))
}
function stepPage(){
 resetUI('stride',card('내 보폭 설정',stride(o), 'character','첫걸음 · 2 / 2'))
 say(lines[1])
}
function friends(){
 resetUI('character',character(o,edit),'choose')
 document.querySelector('.cast footer').insertAdjacentHTML('beforebegin',B('store','음표 상점','gift'));cosmetic(5);say('함께 걸을 친구를 고르세요. '+cast[o.who][0]+'.')
}
function selectPage(){travelPage()}
function setup(cmd=''){
 resetUI('intro',card(quests[q],intro(o,t,q,minutes,level,place()),'missions',place().name),'title',cmd?'[data-cmd='+cmd+']':'')
 if(!cmd)say('하트 세 개예요. '+(q===2?'방울 소리에서 멀어지세요.':'강아지 소리를 따라가세요.'))
}
function open(type,title,html,voice=title,first='',back='close'){
 if(sound.muttering){sound.muttering.channel.disconnect();sound.muttering=null}sound.stopTraffic();sound.stopBackground();stopRide(sound);sound.stopShore();stopAuto();stopPreview();clearTimeout(voiceTimer)
 if(g){g.paused=true;g.introducing=false}
 if(!modal.open){previousFocus=document.activeElement;modal.showModal()}
 modalType=type
 modal.innerHTML=`<div class="dialoghead"><h2 id="modalTitle">${E(title)}</h2>${back?B(back,'닫기','close'):''}</div><div id="note"></div><div class="sr" id="modalLive" aria-live="polite" aria-atomic="true"></div><div class="dialogbody">${html}</div>`
 modal.scrollTop=0;focus(first?modal.querySelector(first):chooseFirst($('.dialogbody'))||modal.querySelector('button'))
 if(voice)say(voice)
}
function close(resume=true){
 silenceCard()
 if(!modal.open)return
 mini?.cancel();mini=null;sound.stop();modal.close();modalType=''
 if(previousFocus?.isConnected)focus(previousFocus)
 else focus(chooseFirst())
 if(g&&screen==='play'){
 if(!resume){pause();return}
 g.paused=false;g.itemKey=null;g.itemPoll=0;clockStart=performance.now();focus($('.playground'));refresh()
 if(g.q===2&&g.ready===false)countdown()
 }
}
function pause(){
 if(screen!=='play')return
 open('pause','잠시 멈춤',stack(cta('resume','계속하기','play'),row(B('guide','길 안내','pin'),B('camera','시점 전환','camera')),row(B('layout','길 구조 듣기')),row(B('help','도움말','help'),B('settings','설정','settings')),row(B('retry','재도전','back'),B('select','모험 선택','star')),B('title','게임 종료 · 첫 화면','left')),lines[9])
}
function config(){
 open('settings','접근성 설정',stack(settings(o),'<label>꾸미기 음량<input data-travel="volume" type="range" min="0" max="100" value="'+travel.volume+'"></label><label><input type="checkbox" data-travel="short" '+(travel.short?'checked':'')+'>성공 장면 짧게 듣기</label>'),lines[8]+(stored?'':' 저장 공간을 사용할 수 없습니다.'))
}
function sizeDock(){
 if($('.dock'))document.body.style.setProperty('--dock',Math.min(innerHeight*.62,$('.dock').offsetHeight+7)+'px')
}
const resize=new ResizeObserver(()=>{sizeDock();view?.draw()})
function actionName(){
 if(q===2)return dist(g.p,nearestResident())<=2?'주민과 대화':'소리 듣기'
 if(!q&&g.found&&g.here==='home')return '인계하기'
 if(!q&&!g.found&&dist(g.p,objective())<=rules.tolerance)return o.dog+' 부르기'
 if(!q&&dist(g.p,nearestResident())<=1.6)return '주민과 대화'
 if(!q&&!g.found)return o.dog+' 부르기'
 if(q===1&&['home','blue'].includes(g.here))return '배달하기'
 return '소리 듣기'
}
function refresh(draw=true){
 if(screen!=='play')return
 if(q!==2)save()
 const {p}=g
 $('#stats').textContent=places[g.location].name+' · '+p.steps+'걸음 · '+pretty(p.meters)+'m · 하트 '+g.hearts+'/3'+(g.guideTime>0?' · 안내견 '+Math.ceil(g.guideTime)+'초':'')+(q===2?' · '+Math.ceil(g.remain)+'초':'')
 $('[data-cmd=interact]').innerHTML=I('enter')+E(actionName())
 $('header [data-cmd=camera]').innerHTML=I('camera')+(o.cam?'1인칭':'내려다보기')
 if(draw)view?.draw()
}
function particle(name,withFinal,withoutFinal){
 const c=name.charCodeAt(name.length-1)-44032
 return name+(c>=0&&c<11172&&c%28!==0?withFinal:withoutFinal)
}
function begin(){
 const map=mapFor(place(),q),start=map.nodes[q===2?'fork':'start']
 g={t,q,map,location:place().id,night:travel.night,wrap:o.wrap,id:crypto.randomUUID(),used:{},calls:0,closest:999,p:player(start),here:start.id,bag:[0,1],found:false,letter:false,pool:false,detail:false,ready:q!==2,paused:false,remain:minutes*60}
 if(q===0){
 travel.lastHiding={...travel.lastHiding}
 g.dogNode=hidingPlace(map,travel.lastHiding[travel.place])
 travel.lastHiding[travel.place]=g.dogNode
 }
 Object.assign(g,roundState(map,g.location));g.itemLayout=3;recordTrail(start)
 if(q===2){let n=map.nodes.tree;g.hunter={...player(n),to:n,from:n,i:0,follow:0,step:0}}
 resetUI('play',hud(o,g),'game','.playground')
 resize.disconnect();resize.observe($('.dock'));refresh();save()
 if(q===2){g.introducing=true;note(layout()+' 술래의 방울 소리에서 멀어지세요.',()=>{if(g&&!modal.open){g.introducing=false;countdown()}});return}
 dogIntro()
}
function countdown(){
 g.ready=false;tagCountdown=3;clockStart=performance.now()
 note(minutes+'분. '+['쉬움','보통','어려움'][level]+'. 준비.')
}
function navHint(target,anonymous=false){
 const {map,p}=g
 let leg=hint(map,{...p,navigationNode:g.here},o.cm,target)
 if(!leg)return target.name+' 도착.'
 const start=['앞으로','오른쪽으로 돌아','뒤로 돌아','왼쪽으로 돌아'][leg.rel]
 const direction=leg.d
 let meters=leg.meters
 while(leg.first!==target){
 const next=hint(map,{...leg.first,dir:direction},o.cm,target)
 if(!next)break
 if(next.d!==direction){
 const turn=['','오른쪽으로 도세요.','뒤로 돌아주세요.','왼쪽으로 도세요.'][next.rel]
 return start+' '+pretty(meters)+'미터 간 뒤 '+turn
 }
 meters+=next.meters
 leg=next
 }
 return start+' '+pretty(meters)+'미터.'+(anonymous?'':' '+target.name+'까지 가세요.')
}
function routeText(){return navHint(objective())}
function objective(){
 const {nodes:n}=g.map
 if(q===0)return g.found?n.home:n[g.dogNode]||n.tree
 if(q===1)return g.bag.includes(0)?n.home:n.blue
 return n.fork
}
function goal(){
 if(!q)return g.found?'집 앞에서 종이 울려요. 종소리를 따라가세요.':'짖는 소리를 따라가세요. 주민 대결에서 이기면 길을 알려줘요.'
 if(q===1)return g.bag.length?objective().name+'에 '+place().gifts[g.bag.includes(0)?0:1]+' 배달하기.':'배달을 마쳤어요.'
 return '남은 시간 동안 술래를 피하세요. '+hunterText()
}
function clue(detailed){
 if(q===2)return hunterText()
 if(detailed===undefined)return g.lastHint?'주민이 만난 자리에서 준 힌트예요. '+g.lastHint:'주민에게 말을 걸어 보세요.'
 const target=objective(),leg=hint(g.map,{...g.p,navigationNode:g.here},o.cm,target)
 if(!leg)return g.found?'여기서 강아지를 인계하세요.':'여기서 강아지를 부르세요.'
 if(detailed)return witnessRoute(target)
 return ['앞쪽','오른쪽','뒤쪽','왼쪽'][leg.rel]+'에서 소리가 났어요.'
}
function guide(){
 if(q===2)return note(hunterText()+' '+paths())
 note(paths())
}
function paths(){
 let {p,map}=g
 const available=rel.filter((_,i)=>walk(map,{...p,dir:(p.dir+i)%4},o.cm))
 return available.length?'갈 수 있는 방향은 '+available.join(', ')+'.':'제자리에서 돌아보세요.'

}
function where(){
 const {p,map,here}=g
 let n=map.nodes[p.last]
 return '하트 '+g.hearts+'개. '+(here?n.name:n.name+'에서 '+pretty(dist(n,p))+'미터')+'. '+paths()
}
function forkText(){
 const m=place()
 if(q===2)return paths()
 return '중앙 갈림길. '+paths()
}
function arrive(n){
 const {map,p}=g,m=place()
 if(n.id==='fork')return forkText()
 if(q===2)return n.name+'.'
 if(n.id==='pool'&&!q&&!g.found){
 g.pool=true;g.fromPool=p.meters;g.fromStep=p.steps;return n.name+'. '+navHint(map.nodes.tree)
 }
 if(q===1&&n.id==='pool'&&!g.letter&&g.bag.includes(0))return n.name+'. 편지가 있어요. 엔터로 챙기세요. '+paths()
 if(q===1&&n.id==='blue'&&g.bag.includes(0))return routeText()
 if(q===1&&['home','blue'].includes(n.id))return n.name+'. '+(g.bag.includes(n.id==='home'?0:1)?'선물 선택. 엔터를 누르세요.':'배달 완료. '+navHint(objective(),o.begin))
 if(!q&&!g.found&&n.id==='shop')return n.name+'. 긴 소리예요. '+clue()+' 비 키로 되돌아가기.'
 if(!q&&n.id==='tree'&&!g.found)return '데크 위입니다. 멈춰서 '+o.dog+' 부르기. 엔터를 누르세요.'
 if(!q&&g.found&&n.id==='home')return '보호자의 집. 엔터로 인계하세요.'
 return n.name+' 도착. '+routeText()
}
function move(sign=1,guided=false){
 if(g.guideTime>0&&!guided)return
 if(g.introducing){g.introducing=false;sound.stop();clearTimeout(voiceTimer)}
 let {map,p}=g,old=g.here,previous={...p},result=walk(map,p,o.cm,sign)
 if(!result){if(guided)return;stopAuto();const v=V[(p.dir+(sign<0?2:0))%4],hit=barrier(map,p,{x:p.x+v[0]*o.cm/100,z:p.z+v[1]*o.cm/100});if(hit)contact(hit,spatial(p,hit),true);else{sound.sound('collisionThud',null,1.25);note('이쪽으로 더 갈 수 없어요.')}return}
 if(trafficDamage(previous,p))return
 if(q===2&&!g.guideTime&&tagContact(g.hunter,previous,p,level)){resultCaught();return}
 let {node,ground}=result
 g.here=node?.id
 if(node?.id==='pool'&&!travel.seen.includes(travel.place)){travel.seen.push(travel.place);travel.notes+=5;travel.lastEarned='음표 5개';sound.sound('small')}
 cosmetic(3)
 const foot={pan:p.steps%2?.18:-.18}
 sound.sound(ground,foot,1)
 recordTrail(node)
 if(o.cane)caneScan(false,previous)
 let itemNote=takeGuide(g,previous,p)?guideMessage:''
 if(q===2){
 const feathers=g.feathers,noise=stepNoise(g,ground)
 if(feathers&&!g.feathers)sound.sound('tick')
 if(noise>0)listenForNoise(g,p,chase[level].hear*noise)

 }
 if(!q){
 const end=node&&old!==node.id&&!node.ways[(p.dir+(sign<0?2:0))%4]
 if(end){stopAuto();note('이쪽 길은 여기까지예요.')}
 if(node?.id==='home'&&g.found&&old!==node.id){stopAuto();note('보호자가 왔어요. 엔터로 인계하세요.')}
 if(!g.found&&dist(p,objective())<=rules.tolerance){
 if(!g.dogNear){g.dogNear=true;sound.at('dog',p,objective());if(o.begin)stopAuto()}
 }else g.dogNear=false
 }else if(node&&old!==node.id){stopAuto();sound.sound(node.snd,null,.86,.18);note(arrive(node))}
 if(view?.renderer)view.draw()
 const nearItem=!itemNote&&itemBeacon(true)
 if(itemNote){
 stopAuto();g.lastItem=itemNote;sound.sound('guideHarness')
 g.listenAnimal=null
 note(itemNote);save()
 }
 refresh(false)
 if(q!==2&&!guided&&!g.guideTime&&!itemNote&&!nearItem){
 const residentPosition=nearestResident()
 if(g.person!==residentPosition.id){g.person=residentPosition.id;g.heardResident=g.metResident=false}
 const distance=dist(p,residentPosition)
 if(distance>4){g.heardResident=false;g.metResident=false}
 if(distance<=1.6&&!g.metResident&&!(q===0&&!g.found&&dist(g.p,objective())<=rules.tolerance)){
 g.metResident=true
 meeting(residentPosition)
 }
 }
}
function turn(delta){
 stopAuto();let {p,map}=g;p.dir=(p.dir+delta+4)%4
 g.routeTurns=[...(g.routeTurns||[]),delta<0?'왼쪽 회전':'오른쪽 회전'].slice(-6)
 sound.sound('turn',{pan:delta*.77});
 note(walk(map,{...p},o.cm)?(delta<0?'왼쪽':'오른쪽')+' 회전.':'이쪽으로 더 갈 수 없어요.')
 refresh();itemBeacon(true)
}
function backtrack(){
 const {p,map,here}=g,n=map.nodes[here?p.back:p.last]
 if(!n||n.id===here)return note('이전 지점이 없어요.')
 let last=p.last;p.x=n.x;p.z=n.z;p.last=n.id;p.back=last;g.here=n.id
 refresh();note('이전 지점으로 돌아왔어요. '+paths())
}
function hearList(){
 const {p,map}=g
 const groups=new Map()
 for(const s of [...map.signs,...(g.found&&!q?[{...map.nodes.home,snd:"homeBell",sound:"homeBell",name:"집 앞 종소리"}]:[])].sort((a,b)=>dist(p,a)-dist(p,b))){const side=spatial(p,s).side;if(!groups.has(side))groups.set(side,s)}
 const moving=g.traffic.map(h=>({...trafficPosition(h,g.elapsed),name:hazards[h.kind].name,snd:h.kind?'rollingBall':'cycle',hazard:true})).sort((a,b)=>dist(p,a)-dist(p,b))
 g.sources=[...moving,...groups.values()]
 const list=g.sources.map((s,i)=>B('hear'+i,spatial(p,s).side+' · '+s.name,'sound'))
 open('sounds','주변 듣기',stack(...list,B('soundDistances','거리와 걸음 듣기'),cta('close','돌아가기')),g.sources.map(s=>spatial(p,s).side+', '+s.name).join('. '))

}
function sourceText(n){
 let a=spatial(g.p,n)
 return n.name+' · '+(a.dist<.2?'현재 위치':a.side+' '+pretty(a.dist)+'미터')
}
function compare(){
 let {p,map}=g
 sound.at(q===0?'bell':map.nodes.pool.snd,p,map.nodes.pool,1.65)
 sound.at(map.nodes.shop.snd,p,map.nodes.shop,1.65,1.29)
 note(sourceText(map.nodes.pool)+(q===0?' 쪽 목줄은 두 번. ':' 쪽 편지. ')+sourceText(map.nodes.shop)+' 쪽 가게 소리.')
}
function crossing(){
 let m=place()
 open('cross','중앙 갈림길',stack(info(forkText()),B('compare','두 소리 비교','sound'),B('resident',nearestResident().name+' · 주민 대결','star'),row(B('branchL',sourceText(g.map.nodes.shop),'left'),B('branchR',sourceText(g.map.nodes.pool),'right')),B('skip','대결 건너뛰기'),B('close','길로 돌아가기','play')),false)
 compare()
}
function bag(){
 cosmetic(2)
 let m=place()
 if(q!==1)return note(q===0?(g.found?o.dog+'과 함께 있어요.':'목줄 소리. '+clue()):hunterText())
 open('bag','선물 가방',stack(info(clue()),B('bagwrap','포장 변경 · '+(o.wrap?'방울 리본':'바스락 종이')),...g.bag.map(i=>B('sample'+i,m.gifts[i]+' · '+['방울 초인종 집','똑똑 노크 집'][i],'sound')),cta('close','계속하기','play')),'선물 가방. '+g.bag.map(i=>m.gifts[i]+[' 방울 초인종 집',' 똑똑 노크 집'][i]).join('. ')+'. '+clue())
}
function callDog(){
 g.calls++
 const target=objective(),near=dist(g.p,target)<=rules.tolerance
 sound.at('dog',g.p,target,1.45)
 if(near){g.found=true;g.nextHomeBell=0;g.lastHint='';g.detail=false;note('강아지를 만났어요. '+goal());refresh()}
 else{const side=spatial(g.p,target).side;note(o.mono?side+'에서 짖는 소리가 나요.':'강아지가 대답했어요.')}
}
function meeting(person){
 stopAuto()

 const nickname=person.name.split(' ').at(-1)
 const gameName=['주사위 종 게임','토스트 게임','방울 찾기 게임','동물 합창 게임'][person.kind]
 const prompt=particle(person.name,'을','를')+' 만났어요. '+particle(nickname,'과','와')+' '+gameName+'에서 이기면 힌트를 받아요. 대결할까요?'
 open('meeting',person.name,stack(info(prompt),cta('askHint','대결하기','star'),B('passHint','지나가기','foot')),prompt,'',null)
}
function interact(){
 stopAuto()
 if(q===2){
 const r=nearestResident()
 if(dist(g.p,r)>2){sound.at('hunter',g.p,g.hunter,1.18);return note(hunterText())}
 return meeting(r)
 }
 let {here,map}=g
 if(!q){
 if(here==='home'&&g.found)return result(true,particle(o.dog,'을','를')+' 보호자에게 인계했어요.')
 if(!g.found&&dist(g.p,objective())<=rules.tolerance)return callDog()
 if(dist(g.p,nearestResident())<=1.6)return meeting(nearestResident())
 if(!g.found)return callDog()
 sound.at('homeBell',g.p,map.nodes.home,1.5);return note(goal())
 }
 if(q===1){
 if(here==='pool'&&!g.letter&&g.bag.includes(0)){g.letter=true;sound.sound('paper');note('편지를 챙겼어요. '+navHint(map.nodes.tree));return}
 if(here==='home'||here==='blue'){
 let i=here==='home'?0:1
 if(!g.bag.includes(i))return note('이미 배달했어요. '+navHint(objective()))
 open('gift',map.nodes[here].name,stack(info('이 집의 단서 · '+place().gifts[i]),...[...g.bag].sort((a,b)=>Number(b===g.chosenGift)-Number(a===g.chosenGift)).map(j=>B('give'+j,place().gifts[j],'gift')),B('close','돌아가기','left')),map.nodes[here].name+'. 선물을 고르세요.')
 return
 }
 }
 if(here)sound.sound(map.nodes[here].snd)
 note(routeText())
}
function give(i){
 let house=g.here==='home'?0:1,m=place()
 if(!deliver(g.bag,house,i))return note('다른 선물이에요. 이 집은 '+m.gifts[house]+'을 기다려요. 다시 골라주세요.')
 g.detail=false;g.wrap=o.wrap;g.wrapHistory={...g.wrapHistory,[house]:o.wrap};close()
 sound.sound(o.wrap?'bell':'paper');sound.sound(i?'toy':'train',null,.91,.821)
 let text=m.gifts[i]+' 배달 완료. '+(g.letter&&!house?'편지까지 가져왔군요!':'선물 고마워요!')
 if(!g.bag.length)return result(true,text+' '+(g.letter?'편지를 받은 가족이 답장을 썼어요.':'두 집의 불이 환하게 켜졌어요.'))
 note(text+' '+routeText())
}



function result(win,text){
 if(g.finished)return
 g.finished=true;travel.run=null;stopAuto();sound.stop()
 let phrase=win?'모험 성공':g.hearts===0?'하트가 모두 소진됐어요.':'술래에게 잡혔어요'
 let bonus='',reply=''
 if(win){
 const before=places.map(p=>need(travel,p.id));const stamp=travel.place*3+q,first=!travel.stars.includes(stamp)
 if(first)travel.stars.push(stamp)
 travel.notes+=30
 const toy=q===0&&o.toys<3?++o.toys:0
 travel.lastEarned=['음표 30개',first?'별 1개':'',toy?'장난감 1개':''].filter(Boolean).join(', ')
 g.rewardLine=q===2&&g.lured&&travel.lastLureLine!==true?'분명 저쪽에서 소리가 났는데, 감쪽같이 속았네!':rewardLine(travel,g,first,minutes);travel.lastLureLine=g.rewardLine.includes('감쪽같이')
 bonus='30음표 획득. '
 if(q===2)o.best=Math.max(o.best,minutes)
 g.audioBonus=first?'30음표와 별 하나 획득.':'30음표 획득.'
 if(first)bonus+='별 1개 획득. '
 const unlocked=places.filter(p=>p.id<6&&before[p.id]&&!need(travel,p.id));if(unlocked.length)bonus+=unlocked.map(p=>p.name).join(', ')+' 열림. '
 if(toy)bonus+=toyNames[toy-1]+' 획득. '

 save()
 }
 g.record=(g.distanceSummary||'')+' 전체 '+g.p.steps+'걸음, '+pretty(g.p.meters)+'미터.'
 g.paused=true;save()
 resetUI('result',card(phrase,stack(info(win?E(g.rewardLine):E(text)),info(bonus),reply,win?row(B('replayScene','성공 장면 다시 듣기','sound'),B('skipScene','음성 중지')):'',B('record','이동 기록 듣기'),cta('select','다른 모험 선택'),row(B('retry','재도전'),B('rewards','내 보상','gift'))),'',place().name+' · '+quests[q]))
 if(win)sceneReward();else{sound.sound('lose',null,.8,g.hearts===0?.23:0);if(g.hearts===0)voiceTimer=setTimeout(()=>say(phrase),320);else say(phrase)}

}
function hunterText(){
 const a=spatial(g.p,g.hunter)
 return '술래는 '+a.side+', '+(a.dist<4?'가까움':a.dist<8?'보통':'멀리')+'. '+pretty(a.dist)+'미터. '+(g.hunter.follow>0?'추적 중. ':'순찰 중. ')+'남은 시간 '+Math.ceil(g.remain)+'초.'
}
function trafficDamage(before,after){
 const h=hitTraffic(g,before,after)
 if(!h)return false
 if(before!==after)Object.assign(after,before)
 stopAuto();const pos=spatial(g.p,trafficPosition(h,g.elapsed));sound.sound('collisionThud',pos,1.65);sound.sound(h.kind===0?'tapMetal':'ballImpact',pos,1.25);sound.sound('heartLoss',null,.7,.18)
 if(!g.hearts){result(false,'하트가 모두 소진됐어요.');return true}
 const msg=hazards[h.kind].name+'에 부딪혔어요. 하트 '+g.hearts+'개 남았어요.';$('#caption').textContent=msg;clearTimeout(voiceTimer);voiceTimer=setTimeout(()=>{if(screen==='play'&&!modal.open)note(msg)},230);refresh();save();return true
}
function resultCaught(){result(false,'술래에게 잡혔어요.')}
function roundFrame(now){
 const activeSeconds=g.frameStamp?Math.max(0,(now-g.frameStamp)/1000):0
 const dt=Math.min(.15,activeSeconds)
 g.frameStamp=now
 if(!g.ready||g.introducing)return
 g.elapsed+=dt
 if(trafficDamage(g.p,g.p))return
 for(const h of g.traffic){
 const pos=trafficPosition(h,g.elapsed),a=spatial(g.p,pos)
 sound.traffic(h.kind,pos.moving?a:null)
 if(!pos.moving||a.dist>10)continue
 const spec=hazards[h.kind]
 if(h.warned!==pos.pass){h.warned=pos.pass;$('#caption').textContent=spec.name+' · '+a.side
 if(o.mono&&!sound.speaking)note(spec.name+', '+a.side+' '+Math.round(a.dist)+'미터.')}
 }
 if(g.guideTime>0){
 g.guideTime=Math.max(0,g.guideTime-activeSeconds)
 if(!g.guideTime){note('안내견과 걷기를 마쳤어요.');refresh();save();return}
 if(g.elapsed<(g.guideAt||0))return
 g.guideAt=g.elapsed+.52
 const safe=next=>!g.traffic.some(h=>[0,.25,.52].some(dt=>dist(next,trafficPosition(h,g.elapsed+dt))<1.2))
 const dir=q===2?fleeHeading(g,o.cm,safe):guideHeading(g,o.cm,objective(),safe)
 if(dir!=null){
 g.p.dir=dir;move(1,true)
 }
 }
}
function frame(now){
 requestAnimationFrame(frame)
 if(screen!=='play'||!g||g.paused||modal.open){if(g)g.frameStamp=0;sound.stopTraffic();sound.stopBackground();stopRide(sound);sound.stopShore();return}
 if(g.introducing){g.frameStamp=0;return}
 roundFrame(now);if(screen!=='play'||g.paused)return
 if(now>(g.nextLandscape||0)){
 g.nextLandscape=now+160
 const danger=g.hunter&&dist(g.p,g.hunter)<8||g.traffic.some(h=>{const v=trafficPosition(h,g.elapsed);return v.active&&dist(v,g.p)<6})
 sound.atmosphere([null,null,null,'water','fairground',null][g.location],danger)
 if(sound.animalChannel)sound.animalChannel.gain.setTargetAtTime(o.amb/100*(danger?.032:.47)/(1+.16*(sound.animalDistance||0)),sound.ac.currentTime,.055)
 if(!sound.speaking&&g.ready)itemBeacon()
 rideAudio(sound,g,place())
 if(!q&&g.found&&now>(g.nextHomeBell||0)){
 const pos=spatial(g.p,g.map.nodes.home);sound.sound('homeBell',{...pos,dist:Math.min(15,pos.dist)},sound.speaking?1.15:1.8)
 if(!sound.speaking)$('#caption').textContent=pos.side+'에서 집 앞 종소리.'
 g.nextHomeBell=now+3300
 }
 if(!sound.speaking&&(!g.hunter||dist(g.p,g.hunter)>4)){
 const resident=nearestResident(),d=dist(g.p,resident)
 if(d>7)g.mutterId=null
 if(d<6&&(g.mutterId!==resident.id||now>(g.nextMutter||0))){
 g.mutterId=resident.id;g.nextMutter=now+4600
 sound.at('animal'+resident.kind,g.p,resident,1.6*(1-d/9),0,true)
 if(q===2&&d<=2)$('#caption').textContent=resident.name+' · 주민과 대화'
 }
 if(g.location===5&&now>(g.nextAnimal||0)){
 const animals=[{x:-5,z:-place().D-6,sound:'elephant'},{x:6.5,z:-place().D-6,sound:'giraffe'},...g.map.signs.filter(s=>['duck','tiger','monkey','parrot'].includes(s.sound)),...g.map.buildings.filter(b=>b.name==='수달 수영장').map(b=>({...b,sound:'otter'}))]
 const local=animals.filter(a=>dist(g.p,a)<9).sort((a,b)=>dist(g.p,a)-dist(g.p,b))
 const nearby=local.sort((a,b)=>Number(b.sound===g.listenAnimal)-Number(a.sound===g.listenAnimal)).find(a=>now>=(g.animalDue?.[a.sound]||0))
 if(g.listenAnimal&&now>(g.nextAnimalHint||0)){
 const box=g.boxes.find(b=>!b.used&&b.animal===g.listenAnimal)
 if(box&&dist(g.p,box)>=9){const a=spatial(g.p,box);sound.sound(box.animal,{...a,dist:Math.min(a.dist,17)},danger?.15:.65);if(o.mono&&!danger)note(a.side+' · '+box.animalName);g.nextAnimalHint=now+5600}}
 if(nearby){sound.animalDistance=dist(g.p,nearby);sound.animalChannel=sound.sound(nearby.sound,spatial(g.p,nearby),danger?.09:.56,0,true);g.nextAnimal=now+3400;g.animalDue??={};g.animalDue[nearby.sound]=now+7200}
 }
 }
 }
 if(g.location===1&&now>(g.nextRiverFrame||0)){
 sound.shoreline(g.p,-place().D-6,g.hunter&&dist(g.p,g.hunter)<4)
 g.nextRiverFrame=now+160
 }else if(g.location!==1)sound.stopShore()
 if(q!==2&&now-drawTime>110){view?.draw();drawTime=now}
 if(q!==2)return
 if(!g.ready){
 if(!Number.isFinite(clockStart))return
 let k=Math.ceil(3.7-(now-clockStart)/1000)
 if(k<1){g.ready=true;clockStart=now;sound.sound('pop');note('시작! '+paths());return}
 if(k<=tagCountdown){tagCountdown=k-1;sound.sound('beat');$('#caption').textContent='출발까지 '+k+'초'}
 return
 }
 let dt=Math.max(0,(now-clockStart)/1000);clockStart=now
 let old=Math.ceil(g.remain),caught=false
 while(dt>0){
 let part=Math.min(dt,.05)
 g.remain-=part;g.quiet=Math.max(0,(g.quiet||0)-part);dt-=part
 caught=moveHunter(g,part,level)&&!g.guideTime
 if(caught||g.remain<=0)break
 }
 let end=tagResult(g.remain,caught)
 if(end)return result(end==='win',end==='win'?minutes+'분 동안 술래를 피했어요.':g.map.nodes[g.p.last].name+' 근처에서 잡혔어요. '+Math.floor(minutes*60-g.remain)+'초 동안 피했어요.')
 const h=g.hunter
 g.closest=Math.min(g.closest,dist(g.p,h))
 if(Math.ceil(g.remain)!==old)save()
 if(now-h.step>(dist(g.p,h)<4?660:900)-level*40){
 h.step=now;sound.at('hunter',g.p,h,g.location===5?1.45:1.18)
 if(dist(g.p,h)<4&&now-(h.alert||0)>1534){h.alert=now;$('#caption').textContent=hunterText()}
 }
 if(Math.ceil(g.remain)!==old&&g.remain<=5)sound.sound('beat')
 if(now-drawTime>105){drawTime=now;refresh()}
}
function resident(){
 const person=nearestResident(),key=person.id
 let resolved=false
 mini?.cancel()
 mini=duelUI({o,t,sound,open,note,say,save,person,travel,claim:()=>true,done:(v,desc)=>{
 if(resolved)return
 resolved=true
 if(!v){
 const msg=desc.trim()+' 힌트 획득. '+clue(false)
 open('duelEnd','대결 결과',stack(info(msg),cta('passHint','계속 걷기')),msg);return
 }
 const first=g.used[key]!=='won'&&!(g.used[key]==='finished'&&travel.wins.includes(key));g.used[key]='won';g.hintChoice=true
 if(first){travel.lastEarned='음표 10개'+(travel.wins.includes(key)?'':', 메달 1개');travel.notes+=10;if(!travel.wins.includes(key))travel.wins.push(key)}
 save()
 const msg=(first?'승리. 10음표 획득. ':'승리. ')+'어떤 힌트를 받을까요?'
 hintChoice(msg)
 }})
 mini.menu()
}
function hintChoice(msg='어떤 힌트를 받을까요?'){
 const target=q===2?'술래 위치':g.found?'보호자 집 위치':'강아지 위치'
 open('hintChoice','힌트 선택',stack(info(msg),B('questReward',target),B('itemReward','아이템 위치')),msg+' '+target+', 아이템 위치.','',null)
}
function chosenReward(item){
 if(!g.hintChoice)return
 g.hintChoice=false;let hint,cue
 if(item){
 const box=g.boxes.filter(b=>!b.used).sort((a,b)=>dist(g.p,a)-dist(g.p,b))[0]
 if(box?.animal){cue=g.listenAnimal=box.animal;hint=box.animalName+' 옆에 아이템이 있어요. 이 소리를 따라가세요.'}
 else hint=boxHint()
 }else{g.detail=true;hint=clue(true)}
 g.lastHint=hint;save()
 const msg='힌트 획득. '+hint
 open('duelEnd','힌트 획득',stack(info(msg),cta('passHint','계속 걷기'),B('repeat','다시 듣기')),false);note(msg,()=>{if(cue)sound.sound(cue,null,.56)})
}
function repeat(){
 if(screen==='title'&&!modal.open)return say('게임 시작.')
 sound.say(sound.last)
}
function calibrate(def=false){
 const cm=def?70:Number($('#cm').value)
 if(!(cm>=20&&cm<=150)){let txt='한 걸음은 20에서 150센티미터 사이로 입력하세요.';$('#calc').textContent=txt;say(txt);return}
 o.configured=true;o.cm=+cm.toFixed(2);save()
 const phrase='보폭 '+pretty(o.cm)+'센티미터. '
 if(modal.open){
 if(g&&screen==='play'){
 // Keep within the walking strip after changing stride mid-route.
 let n=g.map.nodes[g.p.last]
 if(g.here){g.p.x=n.x;g.p.z=n.z}
 else{
 let ways=options(g.map,g.p,150)
 let dest=ways.find(Boolean)?.to
 if(dest){
 if(Math.abs(dest.x-g.p.x)>Math.abs(dest.z-g.p.z))g.p.z=n.z
 else g.p.x=n.x
 }
 }
 refresh()
 }
 config();note(phrase)
 }else selectPage(phrase)
}
function layout(site=place()){
 return (q===2?'갈림길에서 시작해요. 뒤로 6미터가 입구예요.':'앞으로 6미터면 갈림길이에요.')+' 왼쪽 '+site.L+'미터, 오른쪽 '+site.R+'미터. 왼쪽 끝은 우회전, 오른쪽 끝은 좌회전해 '+site.D+'미터 가면 두 길을 잇는 가로길이에요.'
}
function dogIntro(){
 const run=g;g.introducing=true
 note('강아지가 짖는 소리예요.',()=>{
 if(g!==run||!g.introducing||modal.open||screen!=='play')return
 sound.sound('dog',{...spatial(g.p,objective()),dist:1},.98)
 voiceTimer=setTimeout(()=>{if(g===run&&g.introducing&&!modal.open&&screen==='play')note('이 소리를 따라가세요. '+layout(),()=>{run.introducing=false;run.nextCall=performance.now()+4200})},1900)
 })
}
function contact(hit,pos,announce){
 sound.sound('collisionThud',pos,1.3)
 sound.sound(hit.foliage?'softStep':materialCue[hit.contactMaterial||hit.material],pos,1.55,.035)
 const text=(hit.contactName||hit.name)+'에 부딪혔어요.'
 $('#caption').textContent=text
 if(announce)say(text)
}
function caneScan(manual=false,previous){
 if(!o.cane){if(manual)note('설정에서 흰지팡이를 켤 수 있어요.');return false}
 const hits=probe(g.map,g.p),hit=hits[1]||hits[g.p.steps%2?2:0]
 if(manual){note(hit?(hit.contactName||hit.name)+' 근처예요.':'앞이 비어 있어요.');return !!hit}
 if(previous&&hits[1]?.foliage&&dist(g.p,hits[1])<dist(previous,hits[1]))sound.at('softStep',g.p,hits[1],.6)
 return false
}
function itemBeacon(force=false){
 if(!g.ready||g.introducing||g.guideTime||modal.open)return false
 const now=performance.now()
 if(!force&&now<(g.itemPoll||0))return false
 g.itemPoll=now+260
 const box=g.boxes.filter((b,i)=>!b.used&&(view?.renderer?view.seesItem(i):dist(b,g.p)<7)).sort((a,b)=>dist(a,g.p)-dist(b,g.p))[0]
 if(!box){g.itemKey=null;return false}
 const pos=spatial(g.p,box),key=box.id+pos.side
 if(key!==g.itemKey&&!sound.speaking){g.itemKey=key;g.itemBell=now+3400;sound.at('itemNear',g.p,box,1.6);note('아이템은 '+pos.side+'에 있어요.');return true}
 if(now>=(g.itemBell||0)){sound.at('itemNear',g.p,box,1.6);g.itemBell=now+3400}
 return false
}
function recordTrail(node){
 if(!node||!g.map.signs.some(s=>s.id===node.id)||g.trail?.at(-1)?.id===node.id)return
 g.trail=[...(g.trail||[]),{id:node.id,name:node.name,steps:g.p.steps,turns:g.routeTurns||[]}].slice(-3)
 g.routeTurns=[]
}
function trailText(){
 return (g.trail||[]).map((v,i,list)=>(i?(v.steps-list[i-1].steps)+'걸음. '+v.turns.join('. ')+' ':'')+v.name).join('. ')||'아직 지나온 지표가 없어요.'
}
const questionNames=['제가 지금 어디에 있나요?','어느 쪽을 보고 있나요?','근처에 어떤 길이 있나요?','강아지를 어디서 보셨나요?','그곳까지 얼마나 걸어야 하나요?','다른 길로도 갈 수 있나요?']
function regionTarget(){
 const target=objective()
 return g.map.signs.map(s=>g.map.nodes[s.id]).filter(n=>n!==target).sort((a,b)=>directions(g.map,target,a).len-directions(g.map,target,b).len)[0]
}
function routeClue(target){
 const route=directions(g.map,g.p,target)
 if(!route||!route.path.length)return g.found?'여기서 보호자를 만나세요.':'이 근처에서 강아지를 불러 보세요.'
 const pos={...g.p},parts=[];let i=0,heading=pos.dir
 while(i<route.path.length&&parts.length<2){
 let next=route.path[i++],d=direction(pos,next),meters=dist(pos,next)
 while(i<route.path.length&&direction(next,route.path[i])===d){meters+=dist(next,route.path[i]);next=route.path[i++]}
 parts.push((parts.length?pos.name+'에서 ':'')+['앞으로','오른쪽으로 돌아','뒤로 돌아','왼쪽으로 돌아'][(d-heading+4)%4]+' '+pretty(meters)+'미터')
 Object.assign(pos,next);heading=d
 }
 const sign=g.map.signs.find(v=>dist(g.p,g.map.nodes[v.id])<=1.6)
 return (sign?sign.name+'에서 ':'')+parts.join('. ')+'.'
}
function witnessRoute(target){
 const route=directions(g.map,g.p,target)
 if(!route?.path.length)return routeClue(target)
 const key=new Set(g.map.signs.map(s=>s.id))
 const landmark=route.path.find(n=>key.has(n.id)&&n!==target&&dist(n,g.p)>1)
 if(!landmark)return routeClue(target)
 const i=route.path.indexOf(landmark),after=route.path[i+1],before=route.path[i-1]||g.p
 if(!after)return routeClue(target)
 const turn=(direction(landmark,after)-direction(before,landmark)+4)%4
 const d=direction(landmark,after);let end=after
 for(const n of route.path.slice(i+2)){if(direction(end,n)!==d)break;end=n}
 return routeClue(landmark)+' '+landmark.name+'에서 '+['그대로','오른쪽으로 돌아','뒤로 돌아','왼쪽으로 돌아'][turn]+' '+pretty(dist(landmark,end))+'미터 가세요.'
}
function answerQuestion(i){
 const {p,map}=g,n=Object.values(map.nodes).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 const signs=map.signs.slice().sort((a,b)=>dist(p,a)-dist(p,b))
 const ways=options(map,{...p,navigationNode:g.here},o.cm)
 const target=g.detail||g.found?objective():regionTarget(),route=directions(map,p,target)
 if(i===0)return place().name+'. '+signs[0].name+' 근처예요.'
 if(i===1)return ways[p.dir]?'정면에는 '+ways[p.dir].to.name+' 방향 길이 있어요.':'정면은 막혀 있어요.'
 if(i===2)return ways.map((w,d)=>rel[(d-p.dir+4)%4]+', '+w.ground+', '+w.to.name+' 방향').filter(Boolean).join('. ')+'.'
 if(i===3)return g.detail?o.dog+'의 마지막 목격 지점이에요. '+witnessRoute(target):o.dog+'가 '+target.name+' 쪽으로 갔어요.'
 if(i===4)return (g.detail?'마지막 목격 지점':'구역 입구 '+target.name)+'까지 '+pretty(route.len)+'미터, 약 '+Math.round(route.len*100/o.cm)+'걸음이에요.'
 const alt=route.path[0]&&directions(map,p,target,route.path[0].id)
 return alt?.path.length&&alt.path[0]!==route.path[0]?'다른 길은 '+alt.path[0].name+' 방향이에요. '+pretty(alt.len)+'미터예요.':'먼저 '+(n.ways.filter(Boolean).length>2?n.name:map.nodes.fork.name)+'에서 길을 고르세요.'
}
function boxHint(){
 const candidates=[]
 for(const box of g.boxes.filter(b=>!b.used)){
 const node=g.map.nodes[box.id]
 if(node){candidates.push(directions(g.map,g.p,node));continue}
 // The starter box is between two junctions. Approach from either end or directly on its lane.
 const road=g.map.roads.find(e=>Math.abs(dist(e.A,box)+dist(box,e.B)-e.length)<.001)
 if(!road)continue
 for(const end of [road.A,road.B]){
 const route=directions(g.map,g.p,end);candidates.push({len:route.len+dist(end,box),path:[...route.path,box]})
 }
 if(Math.abs(g.p.x-box.x)<=1.45&&g.p.z>=Math.min(road.A.z,road.B.z)&&g.p.z<=Math.max(road.A.z,road.B.z))candidates.push({len:dist(g.p,box),path:[box]})
 }
 const route=candidates.sort((a,b)=>a.len-b.len)[0]
 if(!route)return '아이템을 모두 찾았어요.'
 let pos=g.p,heading=pos.dir,legs=[]
 for(const next of route.path){const d=direction(pos,next),n=dist(pos,next);if(n>.05){
 if(legs.length&&legs.at(-1).d===d)legs.at(-1).n+=n
 else legs.push({d,n,turn:(d-heading+4)%4})
 heading=d}pos=next}
 return '아이템까지 '+pretty(route.len)+'미터예요. '+legs.map(v=>['앞으로','오른쪽으로 돌아','뒤로 돌아','왼쪽으로 돌아'][v.turn]+' '+pretty(v.n)+'미터').join('. ')+'.'
}
function itemMenu(){
 const text=effectText()+(g.lastItem?' 최근 안내. '+g.lastItem:'')
 open('inventory','아이템 효과',stack(info(text),...g.items.map((v,i)=>B('useItem'+i,consumables[v])),cta('close','닫기')),text)
}
function effectText(){if(g.guideTime>0)return '안내견과 걷는 중. '+Math.ceil(g.guideTime)+'초.';return [g.quiet>0?'무소음 운동화 '+Math.ceil(g.quiet)+'초.':'',g.feathers?'마법 깃털 '+g.feathers+'걸음.':''].filter(Boolean).join(' ')||'사용 중인 효과가 없어요.'}
let selectionSlot,stoneSide
function finishUse(slot,stone){
 const kind=g.items[slot]
 if(kind==null||kind!==1&&(g.quiet>0||g.feathers)){note(effectText());return}
 if(kind===1&&!stone?.length){note('던질 곳이 없어요. 다른 방향을 고르세요.');return}
 g.items.splice(slot,1);g.boxes.forEach(b=>b.full=false)
 if(kind===0)g.quiet=gearRules.shoes
 if(kind===2)g.feathers=gearRules.feather
 if(kind===1){sound.at('tapStone',g.p,stone);if(listenForNoise(g,stone,chase[level].hear*1.8,true))g.lured=true}
 close(true);save();note(consumables[kind]+' 사용.')
}
function v3Action(cmd,id){
 if(cmd==='questReward'||cmd==='itemReward'){chosenReward(cmd==='itemReward');return true}
 if(cmd==='fastStart'){travelPage();return true}
 if(cmd==='layout'){note(layout());return true}
 if(cmd==='scan'){caneScan(true);return true}
 if(cmd==='trail'){note(trailText());return true}
 if(cmd==='questions'){open('questions','주민에게 질문',stack(...questionNames.map((s,i)=>B('query'+i,s)),B('talkAgain','대화로')),'무엇을 물어볼까요?');return true}
 if(cmd.startsWith('query')){note(answerQuestion(id));return true}
 if(cmd==='talkAgain'){meeting(nearestResident());return true}
 if(cmd==='remember'){note(clue());return true}
 if(cmd==='currentHint'){note(g.detail?routeClue(objective()):answerQuestion(3));return true}
 if(cmd==='itemPractice'){open('itemPractice','안내견과 장애물 소리 연습',stack(B('itemSound0','아이템 근접음'),B('itemSound1','안내견과 걷기'),...hazards.map((h,i)=>B('hazardSample'+i,h.name)),B('close','돌아가기')),'안내견이나 장애물 소리를 고르세요.');return true}
 if(cmd.startsWith('hazardSample')){if(id===0)sound.sound('bikePass');sound.sound(hazards[id].cue);return true}
 if(cmd.startsWith('itemSound')){sound.sound(id?'guideHarness':'itemNear');note(id?guideMessage:'아이템이 근처에 있어요.');return true}
 if(cmd.startsWith('useItem')){selectionSlot=id;const kind=g.items[id]
 if(kind===1)open('throwDir','돌멩이 방향',stack(...rel.map((s,i)=>B('throwDir'+i,s))),'던질 방향을 고르세요.')
 else open('useConfirm',consumables[kind],stack(info(effectText()),cta('activate','사용하고 재개'),B('close','취소')),'사용하고 재개할까요?')
 return true}
 if(cmd==='activate'){finishUse(selectionSlot);return true}
 if(cmd.startsWith('throwDir')){stoneSide=id;open('throwRange','던질 거리',stack(...gearRules.stoneRanges.map(n=>B('throwRange'+n,n+'미터'))),'거리를 고르세요.');return true}
 if(cmd.startsWith('throwRange')){const dest=stoneLanding(g.map,g.p,stoneSide,id)
 open('throwConfirm','착지 위치',stack(info(rel[stoneSide]+' '+pretty(dest.length)+'미터'),dest.length?cta('throwNow'+id,'던지고 재개'):'',B('useItem'+selectionSlot,'다시 선택'),B('close','취소')),rel[stoneSide]+' '+pretty(dest.length)+'미터에 떨어져요.');return true}
 if(cmd.startsWith('throwNow')){finishUse(selectionSlot,stoneLanding(g.map,g.p,stoneSide,id));return true}
 return false
}

function run(cmd){
 if(!cmd)return
 sound.enable();clearTimeout(voiceTimer)
 let id=+cmd.match(/\d+$/)?.[0]
 if(cmd.startsWith('rawSample')){sound.sound(creditKeys[id]);return}
 if(cmd==='credits'){open('credits','현장 녹음 출처',fieldCredits()+cta('close','돌아가기'),'현장 녹음 출처');return}
 if(v3Action(cmd,id)||travelAction(cmd,id))return
 if(cmd.startsWith('duel')){mini?.handle(cmd);return}
 if(cmd.startsWith('cast')){
 o.who=id;save();if(screen==='character')view?.set('choose',g,o)
 ;(modal.open?modal:app).querySelectorAll('[data-cmd^=cast]').forEach((el,i)=>{el.setAttribute('aria-pressed',String(i===id));el.querySelector('svg')?.remove();if(i===id)el.insertAdjacentHTML('afterbegin',I('check'))})
 say(cast[id].join('. ')+(modal.open?' 선택 완료.':'. 다음, 보폭 설정으로.'))
 return
 }
 if(cmd.startsWith('quest')){if(id!==0&&id!==2)return;q=id;travel.quest=id;save();setup();return}
 if(cmd.startsWith('theme')){
 if(o.done.length<towns[id].need)return say('잠김. '+towns[id].name+'. 별 '+towns[id].need+'개 필요. 현재 '+o.done.length+'개.')
 t=id;selectPage(place().name+' 선택 완료.','theme'+id);return
 }
 if(/^time\d/.test(cmd)){minutes=id;setup(cmd);say(id+'분 선택 완료.');return}
 if(cmd.startsWith('level')){level=id;setup(cmd);say(['쉬움','보통','어려움'][id]+' 선택 완료.');return}
 if(cmd==='bagwrap'){o.wrap=1-o.wrap;g.wrap=o.wrap;save();sound.sound(o.wrap?'bell':'paper');bag();return}
 if(cmd.startsWith('wrap')){o.wrap=id;save();setup(cmd);sound.sound(id?'bell':'paper');say(id?'방울 리본':'바스락 종이');return}
 if(/^give\d/.test(cmd))return give(id)
 if(cmd.startsWith('hear')){let n=g.sources[id];sound.at(n.snd,g.p,n,1.34);note(n.hazard?sourceText(n):spatial(g.p,n).side+', '+n.name);return}
 if(cmd.startsWith('sample')){g.chosenGift=id;save();sound.sound(id?'toy':'train');note(place().gifts[id]+' · '+['방울 초인종 집','똑똑 노크 집'][id]);return}
 if(cmd.startsWith('visit')){sound.sound('knock');const reply=g.replies[id];if(!o.letters.includes(reply)){o.letters.push(reply);save()}return open('reply','받은 답장',stack(info(E(reply)),cta('close','결과로')),reply)}
 if(cmd.startsWith('letter'))return note(o.letters[id])
 if(cmd.startsWith('medal'))return note(towns[Math.floor(id/4)].host+' · '+games[id%4]+' 첫 승리 메달. 변형 규칙으로 도전할 수 있어요.')
 if(cmd.startsWith('toy')){

 sound.sound(['toy','bell','paper'][id])
 for(let i=0;i<5;i++)sound.sound('포장도로',{pan:id===1?i*.22:0},id===1?1-i*.144:.25+i*.143,.416+i*.139)
 sound.sound('dog',{pan:id===1?.91:0},.75,1.167)
 return note(o.dog+(id===1?'이 공을 따라 오른쪽으로 달려가요.':'이 다가와요.'))
 }
 if(cmd==='close'&&['settings','editstep'].includes(modalType)&&$('#dog'))o.dog=$('#dog').value.trim().slice(0,16)||'강아지'
 switch(cmd){
 case 'start':case 'character':edit=false;friends();break
 case 'choose':case 'discard':
 if(edit){edit=false;resetUI('play',hud(o,g),'game','.playground');resize.observe($('.dock'));refresh();pause()}
 else stepPage();break
 
 case 'appearance':
 if(g&&screen==='play'){edit=true;friends()}
 else open('appearance','함께 걸을 친구',stack(...cast.map(([s,d],i)=>B('cast'+i,s+' · '+d,o.who===i?'check':'')),cta('settings','설정으로','left')));break
 case 'title':title();focus($('[data-cmd=start]'));say('게임 시작. 엔터를 누르세요.');break
 case 'step':stepPage();break
 case 'editstep':open('editstep','보폭 변경',stride(o,true),lines[1]);break
 case 'calculate':{
 let n=+$('#count').value,l=+$('#meters').value,cm=+(100*l/n).toFixed(2)
 let ok=Number.isInteger(n)&&n>0&&l>0&&cm>=20&&cm<=150
 if(ok)$('#cm').value=cm
 let s=ok?'보폭 '+cm+'센티미터. 위의 저장 버튼으로 확정하세요.':'거리와 걸음 수를 확인하세요. 한 걸음은 20~150cm입니다.'
 $('#calc').textContent=s;say(s);if(ok)focus($('[data-cmd=saveStep]'));break}
 case 'saveStep':case 'defaultStep':calibrate(cmd==='defaultStep');break
 case 'settings':config();break
 case 'help':open('help','조작 방법',stack(how,cta('close','돌아가기','left')),lines[4]+' 에스 주변 소리, 씨 시점 전환, 큐 목표, 엘 단서, 브이 지팡이 탐색, 제이 지나온 길, 엠 길 구조, 아이 아이템, 비 되돌아가기, 티 술래 확인. 알 다시 듣기. 모든 도로는 가상입니다. 실제 보행 안내에 사용하지 마세요.');break
 case 'rewards':{
 const total='현재 음표 '+travel.notes+'개, 별 '+travel.stars.length+'개, 메달 '+travel.wins.length+'개, 장난감 '+o.toys+'개예요.'
 const last=travel.lastEarned?'최근 획득 · '+travel.lastEarned:''
 open('rewards','내 보상',stack(last?info(last):'',info(total),B('store','음표 상점','gift')),[last,total].filter(Boolean).join('. '));break}

 case 'close':case 'resume':{
 if(g?.hintChoice&&screen==='play'){hintChoice();return}
 if(modalType==='duel'&&mini?.spent){mini.handle('duelabort');return}
 let prev=modalType;save()
 if(prev==='editstep'||prev==='appearance'){config();return}
 if(prev==='settings'&&screen==='stride')$('#cm').value=o.cm
 if(prev==='settings'&&screen==='intro'&&q===0){$('#dog').value=o.dog;$('main [data-option=begin]').checked=o.begin}
 if(prev==='settings'&&screen==='character'){friends();return}
 if(prev==='settings'&&screen==='selection'){selectPage('설정 저장 완료.');return}
 close(screen!=='play'||q!==2||prev==='pause'||prev==='itemQuestion'||prev==='tagtest')
 if(prev==='itemQuestion'&&!modal.open&&g.listenAnimal){sound.sound(g.listenAnimal,null,.52);break}
 if(screen==='play'&&!modal.open&&g.ready)note('계속하기. '+(q===2?hunterText():paths()))
 break}
 case 'pause':pause();break
 case 'repeat':repeat();break
 case 'listen':{
 let b=$('[data-cmd=listen]')
 if(previewID){stopPreview();b.innerHTML=I('wave')+'마을 소리 듣기';say('소리 정지.');break}
 b.innerHTML=I('pause')+'소리 정지'
 let j=0;const play=()=>{let a=j++%4;sound.sound(['water','door','piano','bird'][a],{pan:[.64,-.69,-.32,.43][a]},1,0,true)}
 play();previewID=setInterval(play,1710);break}
 case 'select':selectPage();break
 case 'testbell':sound.sound('dog');break
 case 'housePractice':sound.sound('homeBell');break
 case 'testdoor':sound.sound(place().sounds[0]);say(place().marks[0]);break
 case 'tagtest':open('tagtest','술래잡기 연습',stack(info('가벼운 발은 내 발소리, 높은 방울 소리는 술래예요. 나무 데크에서는 술래가 소리에 반응해요. 길목에서 자동 정지합니다.'),row(B('myfoot','내 발소리'),B('theirfoot','술래 방울 소리'),B('deck','데크와 경고')),B('close','선택으로','left')),'내 발소리, 술래 방울 소리, 데크와 경고를 미리 들어 보세요. 데크에서는 술래가 소리를 따라와요. 방울에서 멀어지세요.');break
 case 'myfoot':sound.sound('포장도로');break
 case 'theirfoot':sound.sound('hunter');break
 case 'deck':sound.sound('wood');sound.sound('alert',null,1,.42);break
 case 'begin':if(!q)o.dog=$('#dog').value.trim().slice(0,16)||'강아지';save();begin();break
 case 'retry':begin();break
 case 'up':case 'down':stopAuto();move(cmd==='up'?1:-1);break
 case 'left':case 'right':turn(cmd==='left'?-1:1);break
 case 'auto':{
 if(g.guideTime>0){g.guideTime=0;stopAuto();note('안내견이 멈췄어요.');refresh();save();return}
 if(autoID){stopAuto();note('정지.');return}
 sound.sound('tick');$('[data-cmd=auto]').innerHTML=I('pause')+'정지'
 autoID=setInterval(()=>move(),q===2?349:rules.interval);move();break}
 case 'position':note(where());break
 case 'goal':note(goal());break
 case 'guide':guide();break
 case 'clue':note(clue());break
 case 'timer':note(q===2?hunterText():where());break
 case 'interact':interact();break
 case 'camera':o.cam=1-o.cam;save();refresh();note(o.cam?'일인칭':'내려다보기');break
 case 'return':stopAuto();if(q===2)note('술래잡기에서는 직접 돌아가세요. '+paths());else backtrack();break
 case 'sounds':hearList();break
 case 'bag':if(q===2)itemMenu();else bag();break
 case 'soundDistances':note(g.sources.map(v=>v.name+' 직선 '+pretty(dist(g.p,v))+'미터, 약 '+Math.round(dist(g.p,v)*100/o.cm)+'걸음').join('. '));break
 case 'compare':compare();break
 case 'branchL':case 'branchR':close();g.p.dir=cmd==='branchL'?3:1;refresh();note(navHint(g.map.nodes[cmd==='branchL'?'shop':'pool']));break
 case 'askHint':resident();break
 case 'passHint':close();break
 case 'skip':close();note(clue(false));break
 case 'resident':resident();break
 }
}
function command(cmd){
 if(screen==='play'&&!modal.open&&!g.ready&&!['pause','help','camera','repeat'].includes(cmd))return
 run(cmd)
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-cmd]');if(b){command(b.dataset.cmd);if(screen==='play'&&!modal.open&&e.detail>0)focus($('.playground'))}})
document.addEventListener('input',e=>{
 let el=e.target,k=el.dataset.option
 if(el.dataset.travel){travel[el.dataset.travel]=el.type==='checkbox'?el.checked:Number(el.value);save();return}
 if(!k)return
 o[k]=el.type==='checkbox'?el.checked:Number(el.value)
 if(k==='cane'){if(screen==='character')view?.set('choose',g,o);else view?.draw()}
 if(el.type==='range')el.parentElement.querySelector('output').value=el.value
 save();apply()
})
document.addEventListener('change',e=>{
 let el=e.target
 if(el.id==='dog'&&modalType==='settings'){o.dog=el.value.trim()||'강아지';save()}
 if(!el.dataset.option)return
 if(el.dataset.option==='cue')sound.sound('bell')
 if(el.dataset.option==='amb')sound.sound('bird',null,1,0,true)
 say(el.labels[0].innerText+(el.type==='checkbox'?(el.checked?' 켜짐':' 꺼짐'):''))
})
function describe(el){return el.getAttribute('aria-label')||el.labels?.[0]?.innerText||el.innerText||''}
document.addEventListener('focusin',e=>{
 const el=e.target
 clearTimeout(voiceTimer)
 if(muting||!el.matches('button,select,input')||o.reader||mini?.busy)return
 if(!sound.ac)return
 voiceTimer=setTimeout(()=>{if(el===document.activeElement)say(describe(el)+(el.getAttribute('aria-pressed')==='true'?' 선택됨':''),null,false)},146)
})
const keys={ArrowUp:'up',ArrowDown:'down',ArrowRight:'right',ArrowLeft:'left',' ':'auto',Enter:'interact',g:'guide',p:'position',s:'sounds',t:'timer',b:'return',i:'bag',l:'clue',q:'goal',c:'camera',v:'scan',j:'trail',m:'layout'}
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.key.length===1?e.key.toLowerCase():e.key,el=e.target,form=el.matches('input,select,textarea'),cmd
 if(k==='Enter'&&screen==='character'&&!modal.open&&el.dataset.cmd?.startsWith('cast')){
 e.preventDefault()
 if(!e.repeat){o.who=Number(el.dataset.cmd.slice(4));save();run('choose')}
 return
 }
 if(k==='Escape'){
 e.preventDefault();if(e.repeat)return
 if(modal.open){
 if(modalType==='pause'&&q===2)return
 if(modalType==='duel'&&mini?.spent){mini.handle('duelabort')}else run('close')
 }else if(screen==='play')run('pause')
 else if(screen==='intro')run('missions');else if(screen==='detail')run('places');else if(screen==='selection')run('detail');else if(screen==='places'||screen==='result')run('select')
 else if(screen==='character'&&edit)run('discard')
 else if(screen!=='title')run('title')
 return
 }
 if(form){
 if(k==='Enter'&&!e.repeat&&el.type!=='checkbox'&&el.tagName!=='SELECT'){
 e.preventDefault();if(el.id==='dog')command(modal.open?'close':'begin')
 if(el.id==='cm')run('saveStep');if(['count','meters'].includes(el.id))run('calculate')
 }
 return
 }
 if(mini?.busy&&(k==='Enter'||k===' ')){e.preventDefault();if(!e.repeat)mini.handle('duelhit');return}
 if(mini?.busy&&['h','r'].includes(k))return
 if(k==='r'&&!mini?.busy)cmd='repeat'
 else if(k==='h'&&!modal.open)cmd='help'
 else if(screen==='play'&&!modal.open&&(!el.matches('button')||e.key.length===1&&k!==' '))cmd=keys[k]
 else if(screen==='title'&&!modal.open&&k==='Enter'&&!el.matches('button'))cmd='start'
 else if(k.startsWith('Arrow')){
 let list=[...(modal.open?modal:app).querySelectorAll('button:not(:disabled),input,select')]
 let index=list.indexOf(el),next=index+(k==='ArrowDown'||k==='ArrowRight'?1:-1)
 e.preventDefault();sound.enable();list[(next+list.length)%list.length]?.focus();return
 }
 if(cmd){e.preventDefault();if(!e.repeat)command(cmd)}
})
modal.addEventListener('cancel',e=>{e.preventDefault();run('close')})
function blur(){
 if(screen!=='play')return
 if(modalType==='duel'&&mini?.spent){mini.handle('duelabort');return}
 if(mini){mini.cancel();mini=null;pause();return}
 if(!modal.open)pause()
}
window.addEventListener('blur',blur)
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
setInterval(()=>{
 if(screen!=='play'||modal.open||g.paused||!g.ready||g.introducing||sound.speaking)return
 if(q===2&&dist(g.p,g.hunter)<4)return
 let n=g.map.signs.filter(s=>s.ambient&&dist(s,g.p)<18&&!(g.location===1&&(s.id==='shop'||s.sound==='water')))
 if(!q&&!g.found&&!g.introducing&&performance.now()>=(g.nextCall||0)){
 const target=objective();sound.at('dog',g.p,target,1.6)
 const side=spatial(g.p,target).side
 $('#caption').textContent=side+'에서 '+'강아지가 짖는 소리'+'.'
 if(o.mono)say($('#caption').textContent)
 g.nextCall=performance.now()+6200+Math.random()*2500;return
 }
 if(n.length&&g.location!==5){let a=n[ambientIndex++%n.length];sound.at(a.sound,g.p,a,1.23,0,true);if(o.mono&&g.location===5)say(spatial(g.p,a).side+', '+a.name)}
},1731)
title();apply()
window.addEventListener('pagehide',()=>{if(screen==='play')save()})
document.fonts.load('1em Jua','히어타운').then(()=>{
 view=new View($('canvas'))
 if(screen!=='title')view.set(document.body.dataset.view,screen==='detail'?previewGame():g,o)
 if(!view.renderer){let txt=document.createElement('p');txt.textContent='3D 화면을 사용하려면 Chrome의 그래픽 가속을 켜세요. 소리와 버튼으로 계속할 수 있습니다.';txt.className='warning';document.body.append(txt)}
})
requestAnimationFrame(frame)







