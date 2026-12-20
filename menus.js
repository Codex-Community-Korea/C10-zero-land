
import {btn as B,I,escape as E} from './icons.js'
import {cast,games,quests,towns,rules,pretty} from './world.mjs'
export const cta=(id,label,k='right',attr='')=>B(id,label,k,'prime',attr)
export const choice=(id,label,on,k='',attrs='')=>B(id,label,k,'','aria-pressed="'+on+'" '+attrs)
export const stack=(...c)=>'<div class="stack">'+c.join('')+'</div>'
export const row=(...c)=>'<div class="row">'+c.join('')+'</div>'
export const info=text=>'<p class="info">'+text+'</p>'
export const footer=(back='title')=>'<footer>'+B(back,'돌아가기','left')+B('repeat','다시 듣기','sound')+B('help','도움말','help')+B('settings','설정','settings')+'</footer>'
export const card=(title,body,back='title',tag='히어타운')=>`<section class="center"><div class="sheet"><div class="eyebrow">${I('wave')} ${tag}</div><h1>${title}</h1>${body}${back?footer(back):''}</div></section>`
export const toggle=(o,k,text)=>`<label class="toggle"><input data-option="${k}" type="checkbox" ${o[k]?'checked':''}>${text}</label>`
export const range=(o,k,text,a,b,step=1)=>`<label class="range"><span>${text} <output>${o[k]}</output></span><input type="range" data-option="${k}" min="${a}" max="${b}" step="${step}" value="${o[k]}"></label>`
export const field=(text,id,value,min=0,max=1000,step=.1)=>`<label>${text}<input id="${id}" type="number" step="${step}" min="${min}" max="${max}" value="${value}" inputmode="decimal"></label>`
export function nameField(o){return `<label>강아지 이름<input id="dog" maxlength="16" type="text" placeholder="강아지" value="${o.dog==='강아지'?'':E(o.dog)}" autocomplete="off"></label>`}
export function settings(o){
 return stack(info('설정은 이 기기에 자동으로 저장됩니다.'),
 toggle(o,'cane','흰지팡이 사용'),toggle(o,'caneTalk','지팡이 접촉 설명'),toggle(o,'reader','화면 읽기 프로그램 사용 · 자체 음성 끄기'),
 toggle(o,'begin','강아지 가까이에서 연속 걷기 정지'),
 '<div class="grid">'+[range(o,'voice','음성 음량',0,100),range(o,'cue','발소리·단서음',0,100),range(o,'amb','배경음',0,100),range(o,'rate','음성 속도',.6,1.6,.1),range(o,'size','글자 크기 (%)',100,160,10)].join('')+'</div>',
 toggle(o,'mono','모노 음향 · 좌우 소리 합치기'),toggle(o,'contrast','고대비 화면'),toggle(o,'motion','화면 전환과 눈 내리기'),toggle(o,'shake','1인칭 걸음 흔들림'),toggle(o,'slow','여유 있는 대결 시간'),
 `<label>주민 대결 난이도<select data-option="difficulty">${['쉬움','보통','어려움'].map((a,i)=>`<option value="${i}" ${o.difficulty===i?'selected':''}>${a}</option>`).join('')}</select></label>`,
 '<h3>내 정보</h3>',row(B('appearance',cast[o.who][0]+' · 외형 변경'),B('editstep',pretty(o.cm)+'cm · 보폭 변경','foot')),nameField(o),
 cta('close','완료','check'))
}
export function character(o,edit){
 return `<section class="cast"><div class="sheet">
 <div class="eyebrow">${I('headphones')} ${edit?'내 정보':'첫걸음 · 1 / 2'}</div><h1>함께 걸을 친구</h1>
 ${stack(...cast.map(([n,c],i)=>choice('cast'+i,'<span><b>'+n+'</b><small>'+c+'</small></span>',o.who===i,o.who===i?'check':'')),toggle(o,'cane','흰지팡이 사용'),cta('choose',edit?'변경 완료':'보폭 설정으로'))}${footer(edit?'discard':'title')}</div></section>`
}
export function stride(o,edit=false){
 return stack(info('평소 한 걸음의 길이를 입력하거나 아는 거리로 계산하세요.'),
 field('한 걸음 길이(cm) · 20~150','cm',o.cm,20,150,.01),
 row(cta('saveStep',edit?'저장하기':'이 보폭으로 시작','foot'),B('defaultStep','기본값 70cm')),
 '<h3>거리로 계산하기</h3>',row(field('거리(m)','meters',10,.01,10000,.01),field('걸음 수','count',16,1,50000,1)),
 B('calculate','보폭 계산','foot'),'<output id="calc"></output>')
}
export const unlocked=o=>towns.filter(t=>o.done.length>=t.need)
export const unlockText=o=>{let t=towns.find(t=>t.need>o.done.length);return '누적 별 '+o.done.length+'개. '+(t?'별 '+t.need+'개를 모으면 '+t.name+'에 갈 수 있어요.':'모든 동네가 열렸어요.')}
export function selection(o,t){
 return stack(info('내 보폭 '+pretty(o.cm)+'cm · '+unlockText(o)),
 row(...towns.map((town,i)=>{let locked=o.done.length<town.need;return choice('theme'+i,town.name+(locked?' · 별 '+town.need+'개':''),i===t,'',locked?'aria-label="'+town.name+' 잠김. 별 '+town.need+'개 필요, 현재 '+o.done.length+'개" aria-disabled="true"':'')})),
 ...quests.map((q,i)=>B('quest'+i,'<span><b>'+q+'</b><small>'+['두 번 울리는 방울을 따라가요.','눈 내리는 골목의 두 집을 찾아요.','방울 소리에서 멀어지세요.'][i]+'</small></span>'+(o.done.includes(t*3+i)?'<em>★ 완료</em>':I('right')),['paw','gift','clock'][i],'quest')),
 row(B('rewards','내 보상','star'),B('step','보폭 변경','foot')))
}
export function intro(o,t,q,time,level,m=towns[t]){
 let name=m.marks
 if(q===0)return stack(info('하트 3개 · 자전거와 공의 소리를 듣고 비켜서세요.'),info('이름을 비워 두면 ‘강아지’라고 부릅니다. 강아지가 짖으면 소리가 나는 쪽을 찾아보세요.'),nameField(o),toggle(o,'begin','강아지 가까이에서 연속 걷기 정지'),info('주민 대결에서 이기면 거리와 방향을 들을 수 있어요.'),row(B('testbell','강아지 짖는 소리','sound'),B('housePractice','보호자 집 종소리','sound')),B('itemPractice','안내견과 장애물 소리 연습'),cta('begin','찾으러 가기','play'))
 if(q===1)return stack(info('갈림길에서 '+name[0]+' 쪽은 '+(m.L*2+m.D)+'m, '+name[1]+' 쪽은 '+(m.R*2+m.D)+'m입니다. 긴 길에는 편지가 있어요.'),'<h3>선물 포장 소리</h3>',row(...['바스락 종이','방울 리본'].map((s,i)=>choice('wrap'+i,s,o.wrap===i,'sound'))),info(m.gifts.join(' · ')),cta('begin','배달 시작','play'))
 return stack(info('하트 3개 · 자전거와 공의 소리를 듣고 비켜서세요.'),info('끝까지 잡히지 않으면 승리해요. 술래는 가까이 오거나 데크의 큰 발소리를 들으면 쫓아옵니다. 잔디길은 조용해요.'),'<h3>시간</h3>',row(...rules.tagMinutes.map(i=>choice('time'+i,i+'분',time===i))),'<h3>술래 난이도</h3>',row(...['쉬움','보통','어려움'].map((s,i)=>choice('level'+i,s,level===i))),B('layout','전체 길 구조'),B('itemPractice','안내견과 장애물 소리 연습'),row(B('tagtest','소리와 조작 연습','sound'),cta('begin','시작 · '+time+'분','play')))
}
export const how=`<p>방향키로 메뉴를 탐색하고 Enter로 선택합니다. Tab과 Shift + Tab도 사용할 수 있어요. 화면 읽기 프로그램을 쓴다면 설정에서 자체 음성을 끄고, 게임 중에는 포커스 모드 또는 화면 버튼을 사용하세요.</p>${[
 ['↑ / ↓','앞으로 / 뒤로 한 걸음'],['← / →','왼쪽 / 오른쪽 90도 회전'],['Space','계속 걷기 또는 정지'],['Enter','소리 듣기 · 부르기 · 선택'],['G','갈 수 있는 방향'],['P','위치, 방향, 걸은 거리와 걸음 수'],['S','주변 소리 하나씩 듣기'],['Q / L','목표 / 단서'],['I / B','아이템 또는 강아지 상태 / 되돌아가기'],['V / J / M','지팡이 탐색 / 지나온 길 / 전체 길 구조'],['C','카메라 전환'],['T','술래 방향과 남은 시간'],['R / H','마지막 안내 / 도움말'],['Esc','일시정지 또는 창 닫기']
 ].map(([k,v])=>'<div class="helpRow"><kbd>'+k+'</kbd><span>'+v+'</span></div>').join('')}
 <p>각 방향은 캐릭터가 보는 방향을 기준으로 합니다. 연속 걷기는 길목에서 자동 정지합니다. 강아지 찾기는 길 끝과 주민 앞에서 멈춰요. 직접 멈추고 불러 보세요. 길을 잃으면 G로 안내를 들어 보세요. 소리와의 거리는 직선거리이며 길 안내는 도보 거리입니다.</p>
 <p>이 게임의 도로와 신호는 가상입니다. 실제 보행·횡단 안내로 사용할 수 없습니다. 실생활 훈련 효과는 검증되지 않았습니다.</p>`
export function hud(o,g){
 return `<section class="game"><header><div class="status"><b>${I(['paw','gift','clock'][g.q])} ${quests[g.q]}</b><span id="stats"></span></div><div class="quick">${B('camera',o.cam?'1인칭':'내려다보기','camera')}${B('pause','일시정지','pause')}</div></header>
 <div class="playground" tabindex="0" role="application" aria-label="걷기 모드. 방향키로 이동, 엔터로 상호작용. 에이치 도움말."></div>
 <div class="dock">
 <div class="readout"><div id="caption"></div>${B('repeat','다시 듣기','sound')}</div>
 <div class="controls">${B('left','좌회전','left')}${B('up','전진','up')}${B('down','후진','down')}${B('right','우회전','right')}${B('auto','계속 걷기','foot')}${cta('interact','소리 듣기','enter')}</div>
 <div class="tools">${B('scan','지팡이 탐색')}${B('trail','지나온 길')}${B('layout','전체 길 구조')}${B('guide','길 안내','pin')}${B('sounds','주변 소리','wave')}${B('position','위치')}${B('goal','목표')}${B('clue','단서')}${B('bag',g.q===2?'아이템 효과':'강아지 상태')}${B('return','되돌아가기','back')}${g.q===2?B('timer','술래와 시간','clock'):''}${B('help','도움말','help')}</div>
 </div></section>`
}
export const toyNames=['삑삑이','방울 공','바스락 인형']
export function awards(o){
 return stack(
 '<h3>'+E(o.dog)+' 장난감 · '+o.toys+'/3</h3>',o.toys?row(...toyNames.slice(0,o.toys).map((n,i)=>B('toy'+i,n,'sound'))):info('강아지를 찾을 때마다 하나씩 모아요.'),
 '<h3>주민 대결 메달 · '+o.medals.length+'개</h3>',o.medals.length?stack(...o.medals.map(i=>B('medal'+i,towns[Math.floor(i/4)].host+' · '+games[i%4]+' 첫 승리','star'))):info('주민 대결에서 처음 이기면 받아요.'),info('술래잡기 최고 기록 · '+o.best+'분'),cta('close','돌아가기','left'))
}

