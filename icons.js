
const paths={
 headphones:'M3 15v-3a9 9 0 0118 0v3 M3 14q0-1 1-1h2q1 0 1 1v6q0 1-1 1H5q-2 0-2-2z M21 14q0-1-1-1h-2q-1 0-1 1v6q0 1 1 1h1q2 0 2-2z',
 sound:'M2 10h4l5-5v14l-5-5H2z M15 8q4 4 0 8 M18 5q7 7 0 14',
 wave:'M2 11v2M6 7v10M10 3v18M14 8v8M18 5v14M22 10v4',
 help:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M9 9a3 3 0 116 0c0 3-3 2-3 5M12 17v.2',
 settings:'M10 2h4l.6 2.3 2.1.9L19 4l2 3-1.4 2 .7 2 2.2 1-.6 3.4-2.3.4-1.6 2 .3 2.2-3.3 1.6-1.6-1.9h-2.8L9 21.6 5.7 20l.3-2.2-1.6-2-2.3-.4L1.5 12l2.2-1 .7-2L3 7l2-3 2.3 1.2 2.1-.9z M15.5 12a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0',
 gift:'M3 12h18v9H3z M2 8h20v4H2z M12 8v13M12 8C2 8 4 2 7 2s5 6 5 6c0 0 2-6 5-6s5 6-5 6',
 star:'M12 2l3 6.5 7 .9-5.2 5 1.3 7L12 18l-6.1 3.4 1.3-7-5.2-5 7-.9z',
 play:'M6 4q0-2 2-1l13 8q1.5 1 0 2L8 21q-2 1-2-1z',
 pause:'M7 5h3v14H7zM15 5h3v14h-3z',
 up:'M12 20V4M4 12l8-8 8 8',down:'M12 4v16m-8-8 8 8 8-8',left:'M20 12H4l7-7M4 12l7 7',right:'M4 12h16l-7-7m7 7-7 7',
 back:'M4 5v6h6 M5 10a8 8 0 11.5 6',
 pin:'M20 10q0 6-8 12-8-6-8-12a8 8 0 1116 0 M15 10a3 3 0 11-6 0 3 3 0 016 0',
 check:'M4 12l5 5L20 6',close:'M5 5l14 14M19 5 5 19',
 camera:'M2 8h5l2-3h6l2 3h5v12H2zM16 13a4 4 0 11-8 0 4 4 0 018 0',
 paw:'M3 17q0-3 6-7 3-2 6 0 6 4 6 7 0 5-6 3-3-1-6 0-6 2-6-3 M5 9a1.5 2 0 11-3 0 1.5 2 0 013 0M10 5a1.5 2.5 0 11-3 0 1.5 2.5 0 013 0M17 5a1.5 2.5 0 11-3 0 1.5 2.5 0 013 0M22 9a1.5 2 0 11-3 0 1.5 2 0 013 0',
 foot:'M9 11H3q-1-9 3-9t3 9 M3 15h6q-3 6-6 0 M21 15h-6q-1-9 3-9t3 9 M15 19h6q-3 6-6 0',
 clock:'M22 12a10 10 0 11-20 0 10 10 0 0120 0 M12 6v6l4 2',
 key:'M2 5h20v14H2zM6 9h.1m4 0h.1m4 0h.1m4 0h.1M6 12h.1m4 0h.1m4 0h.1m4 0h.1M8 15h8',
 enter:'M21 5v10H4l5-5m-5 5 5 5'
}
export const I=(k)=>k?`<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true" fill="${['play','pause','star'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`:''
export const btn=(key,label,icon='',cl='',attr='')=>`<button type="button" data-cmd="${key}" class="${cl}" ${attr}>${I(icon)}${label}</button>`
export const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function landing(){
 return `<section class="landing">
 <div class="logo"><span>${I('headphones')}${I('wave')}</span>HearTown</div>
 <div class="hero">
 <div class="kicker">${I('wave')} 귀로 걷는 도시</div>
 <h1>히어<span>타운</span></h1>
 <p>소리를 따라 길을 찾고,<br>내 보폭으로 거리를 익혀요.</p>
 <div class="homeactions">${btn('start','게임 시작 <kbd>Enter '+I('enter')+'</kbd>','play','prime start','aria-label="게임 시작, 엔터"')}
 <div>${btn('help','조작 방법','key')}${btn('rewards','내 보상','gift')}</div></div>
 </div>
 <nav>${btn('settings','접근성 설정','settings')}${btn('repeat','안내 듣기','sound')}</nav>
 <div class="tip">${I('headphones')}이어폰이나 헤드폰을 착용해 주세요.</div>
 <div class="listen">${btn('listen','마을 소리 듣기','wave')}</div></section>`
}

