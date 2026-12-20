
import {games,towns} from './world.mjs'
import {stack,row,cta,info} from './menus.js'
import {btn as B} from './icons.js'
import {roll,bells,choir,shuffle,beatPlan,timingScore,matchCount} from './rules.mjs'
const animals=['강아지','오리','고양이','소','양'], sounds=['dog','duck','cat','cow','sheep']
const instructions=[
 '두 주사위 합보다 한 번 적게 종이 울려요. 다음 빈 박자에 엔터를 누르세요. 목표에 가까운 쪽이 1점, 세 판 중 두 점을 먼저 얻으면 이겨요.',
 '팝 소리가 들리면 바로 엔터를 누르세요. 미리 누르면 주민이 가져갑니다. 다섯 개 중 더 많이 모으면 이겨요.',
 '방울 다섯 개 중 두 번만 나온 소리의 번호 두 개를 고르세요. 다시 눌러 취소할 수 있어요.',
 '다섯 동물의 울음소리를 듣고 이름을 순서대로 고르세요. 마지막 입력은 취소할 수 있어요.'
]
const optionNames=['일번','이번','삼번','사번','오번']
export function duelUI({o,t,sound,open,note,say,save,done,person,travel,claim},rand=Math.random){
 let kind=0,practice=false,variant=false,round=0,mine=0,npc=0,answer,picks,rival,history=[],tasks=[],version=0,active=false,ready=false,target,other
 let consumed=false,tiebreak=false
 const name=person.name
 const key=()=>person.id
 const later=(fn,ms)=>tasks.push(setTimeout(fn,ms))
 function cancel(){
 version++;for(let id of tasks)clearTimeout(id);tasks=[];active=ready=false;sound.stop()
 }
 function menu(){
 cancel()
 kind=person.kind
 open('duel',name,stack(info(games[kind]),cta('duelstart','본 대결','play'),B('duelrules','규칙 듣기'),B('duelpractice','연습'),B('duelgame'+(kind===2?3:2),'시간제한 없는 대체 종목'),travel.wins.includes(key())?B('duelvariant','메달 변형판'):'',B('duelskip','건너뛰기')),'본 대결을 시작하거나 규칙을 먼저 들어 보세요.')

 }
 function rules(){
 cancel()
 let txt=instructions[kind]
 open('duel',games[kind],stack(info(txt),row(cta('duelstart','도전','play'),B('duelpractice','짧은 연습')),B('duelrules','규칙 다시 듣기','sound'),travel.wins.includes(key())?B('duelvariant',['빠른 박자 도전','빠른 주민 도전','낮은 방울 찾기','거꾸로 기억하기'][kind],'star'):'',B('duelmenu','다른 대결','left'),B('duelskip','건너뛰기')),txt+' 도전, 짧은 연습, 규칙 다시 듣기, 건너뛰기.')
 }
 function start(prac=false,alt=false){
 if(!prac&&!consumed){if(!claim())return;consumed=true}
 cancel();practice=prac;variant=alt;round=mine=npc=0;history=[]
 if(kind<2)timed()
 else{
 answer=kind===2?bells(rand):choir(rand);picks=[]
 if(kind===2){
 let truth=answer.map((v,i)=>v===1?i:-1).filter(i=>i>=0)
 let rest=answer.map((v,i)=>!v?i:-1).filter(i=>i>=0)
 rival=truth.map(i=>rand()<[.34,.56,.81][o.difficulty]?i:rest.pop())
 }else{
 let correct=variant?answer.slice().reverse():answer
 let random=choir(rand)
 rival=correct.map((v,i)=>rand()<[.18,.45,.71][o.difficulty]?v:random[i])
 }
 memory(true)
 }
 }
 function memory(listen=false){
 cancel()
 let summary='선택 · '+(picks.map(n=>kind===2?optionNames[n]:animals[n]).join(', ')||'없음')
 let items=kind===2?Array.from({length:5},(_,i)=>B('duelp'+i,optionNames[i]+(picks.includes(i)?' 선택됨':''),'','',`aria-pressed="${picks.includes(i)}"`)):animals.map((n,i)=>B('duelp'+i,n))
 open('duel',games[kind],stack(info(variant&&kind===3?'거꾸로 순서를 채우세요.':instructions[kind]),'<div id="signal">'+summary+'</div>',B('duellisten','순서대로 다시 듣기','sound'),row(...items),row(B('duelundo','입력 취소','back'),cta('duelok','선택 확정','check')),kind===3?row(...animals.map((n,i)=>B('duelsound'+i,n+' 예시','sound'))):'',B('duelmenu','대결 목록','left')),false)
 if(listen)playSequence()
 }
 function playSequence(){
 cancel();active=true
 let index=0,token=version
 function next(){
 if(token!==version)return
 if(index===5){active=false;document.querySelector('#signal').textContent='재생 완료';note('재생 완료. '+(variant&&kind===3?'역순으로 고르세요.':'선택하세요.'));return}
 let i=index++,n=answer[i],label=optionNames[i]
 document.querySelector('#signal').textContent=label
 say(label,()=>{
 if(token!==version)return
 sound.sound(kind===2?(n!==Number(variant)?'large':'small'):sounds[n])
 later(next,kind===2?710:1010)
 })
 }
 say('준비. '+(variant&&kind===3?'거꾸로 기억하세요.':''),next)
 }
 function toaster(){
 return '<div class="toastStage" aria-hidden="true"><div class="toastShadow"></div><div class="toasterSlot"></div><div class="breadSlice"><i></i></div><div class="toasterShell"><i></i><b></b></div><div class="toastLever"></div></div>'
 }
 function diceTray(values){
 const faces=['⚀','⚁','⚂','⚃','⚄','⚅']
 const faceAngles=['rotateY(0deg)','rotateY(90deg)','rotateX(90deg)','rotateX(-90deg)','rotateY(-90deg)','rotateY(180deg)']
 const rests=['rotateY(0deg)','rotateY(-90deg)','rotateX(-90deg)','rotateX(90deg)','rotateY(90deg)','rotateY(180deg)']
 return '<div class="diceTray rolling" aria-hidden="true">'+values.map(value=>'<div class="dieSeat"><div class="dieCube" style="--rest:'+rests[value-1]+'">'+faces.map((face,i)=>'<span style="transform:'+faceAngles[i]+' translateZ(24px)">'+face+'</span>').join('')+'</div></div>').join('')+'</div>'
 }
 function timed(){
 cancel();active=true;round++
 let dice=roll(rand),startMsg=kind===0?'첫 주사위 '+dice[0]+', 둘째 주사위 '+dice[1]+'. 합계 '+(dice[0]+dice[1])+'번 박자에 누르세요.':'팝 소리에 누르세요.'
 const speed=(o.slow?1.46:1)*(variant?.76:1)
 let reaction=([480,322,207][o.difficulty]+(rand()-.5)*139)*speed
 let token=version
 open('duel',games[kind]+' · '+round+'회',stack(!kind?diceTray(dice):toaster(), '<div id="diceResult">'+(kind?startMsg:'주사위를 굴려요.')+'</div>','<div id="signal">준비</div>',B('duelhit','누르기','play','prime hit'),info('나 '+mine+'점 · '+name+' '+npc+'점'),B('duelmenu','그만두기','left')),false)
 const announce=()=>say(startMsg+' 준비.',()=>{
 if(token!==version)return
 let ac=sound.ac,now=()=>ac?ac.currentTime*1000:performance.now(),t0=now()+612
 const signal=s=>{let el=document.querySelector('#signal');if(el)el.textContent=s}
 ready=true;let offset=rand()>.5?1:-1
 sound.sound('tick')
 if(!kind){
 let plan=beatPlan(dice,t0,Math.round(548*speed));target=plan.target
 other=target+offset*reaction*.57
 plan.times.forEach((t,i)=>later(()=>{sound.sound('beat',null,1,Math.max(0,(t-now())/1000));later(()=>signal('종 '+(i+1)),Math.max(0,t-now()))},Math.max(0,t-now()-74)))
 }else{
 target=t0+721+rand()*2229;other=target+reaction
 later(()=>{
 target=now();other=target+reaction
 sound.sound('pop')
 document.querySelector('.toastStage')?.classList.add('popped')
 signal('팝!')
 },target-now())
 }
 later(()=>hit(Infinity),target-now()+1795)
 })
  if(kind){announce();return}
 for(const [i,ms] of [0,85,176,282,410,554].entries())later(()=>sound.sound('diceRattle',{pan:i%2?.32:-.38},.9),ms)
 later(()=>sound.sound('diceLand',{pan:-.38},1.2),720)
 later(()=>sound.sound('diceLand',{pan:.32},1.3),920)
 later(()=>{
 document.querySelector('.diceTray')?.classList.remove('rolling')
 document.querySelector('#diceResult').textContent=startMsg
 announce()
 },950)
 }
 function hit(when){
 if(!active||kind>1||!ready)return
 let time=when??(sound.ac?sound.ac.currentTime*1000:performance.now())
 let outcome=timingScore(kind,time,other,target)
 let label=kind===1&&time<target?'신호 전 입력. ':time===Infinity?'입력 없음. ':''
 if(outcome===1)mine++
 if(outcome===-1)npc++
 let r=label+(outcome===1?'내가':outcome===-1?name+' 님이':'무승부')+(outcome?(kind?' 토스트 획득.':' 1점 획득.'):'')
 if(!kind&&isFinite(time))r+=' 오차 '+Math.round(Math.abs(time-target))+'밀리초, 주민 '+Math.round(Math.abs(other-target))+'밀리초.'
 history.push(round+'회 '+r);cancel()
 const showResult=()=>{
 if(practice||tiebreak||round===(kind?5:3)||(!kind&&Math.max(mine,npc)>=2)){finish();return}
 open('duel','이번 결과',stack(info(r),info('나 '+mine+'점 · 주민 '+npc+'점'),cta('duelnext','다음 라운드','play'),B('duelmenu','그만두기','left')),r+' 다음 라운드는 엔터.')
 }
 if(kind===1&&Number.isFinite(time)&&time>=target){
 document.querySelector('.toastStage')?.classList.add('popped')
 later(showResult,Math.max(0,450-(time-target)))
 }else showResult()
 }
 function finish(){
 cancel()
 let w=mine>npc
 let s=(practice?'연습. ':'')+(w?'승리.':mine===npc?'무승부.':'패배.')
 // Round results are announced when each round ends.
 sound.sound(w?'celebrate':'lose')
 if(practice){open('duel','연습 결과',stack(info(s),cta('duelrules','규칙과 도전','left')),s);return}
 if(mine===npc&&!tiebreak){tiebreak=true;open('duel','무승부',row(cta('dueltie','결정전'),B('duelskip','약한 단서 받기')),'무승부. 결정전을 할까요?');return}
 done(w,s)
 }
 function handle(c){
 let j=+c.slice(-1)
 if(c==='duelabort'){cancel();done(false,'대결 중단.')}else if(c==='dueltie')start();else if(c==='duelmenu'&&consumed){cancel();done(false,'대결 중단.')}else if(c==='duelmenu')menu()
 else if(c==='duelskip'){cancel();done(false,'건너뛰기.')}
 else if(c.startsWith('duelgame')){kind=j;rules()}
 else if(c==='duelstart')start()
 else if(c==='duelvariant')start(false,true)
 else if(c==='duelpractice')start(true)
 else if(c==='duelrules')rules()
 else if(c==='duelnext')timed()
 else if(c==='duelhit')hit()
 else if(c==='duellisten')playSequence()
 else if(!active&&c.startsWith('duelsound'))sound.sound(sounds[j])
 else if(!active&&(c.startsWith('duelp')||c==='duelundo')){
 if(c==='duelundo')picks.pop()
 else if(kind===2&&picks.includes(j))picks.splice(picks.indexOf(j),1)
 else if(picks.length<(kind===2?2:5))picks.push(j)
 memory()
 let el=document.querySelector('[data-cmd="'+c+'"]');el?.focus()
 note(document.querySelector('#signal').innerText)
 }else if(!active&&c==='duelok'){
 if(picks.length!==(kind===2?2:5))return note(kind===2?'번호 두 개를 선택하세요.':'다섯 자리를 채워주세요.')
 let truth=variant&&kind===3?answer.slice().reverse():answer
 mine=matchCount(kind,picks,truth);npc=matchCount(kind,rival,truth);finish()
 }
 }
 return {menu,handle,cancel,get busy(){return active},get spent(){return consumed}}
}

