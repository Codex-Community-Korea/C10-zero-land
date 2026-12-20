import voicesPCM from './resident-audio.json'
import field from './field-audio.json'

import clips from './speech.json'
import {spatial} from './world.mjs'
const fragments=Object.keys(clips).filter(k=>!(/^\d+$/.test(k))).sort((a,b)=>b.length-a.length)
export const lines=Object.keys(clips).filter(k=>!/^\d+$/.test(k))
const synth=window.speechSynthesis
let ko
function voices(){ko=synth?.getVoices().find(v=>v.lang?.toLowerCase().startsWith('ko'))}
voices();synth?.addEventListener('voiceschanged',voices)
export class AudioGuide{
 constructor(o){this.o=o;this.seq=0;this.last='';this.speaking=false;this.mutedUntil=0}
 enable(){
 if(!this.ac){
 try{
 let ac=this.ac=new AudioContext()
 this.noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
 let data=this.noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 this.out=ac.createDynamicsCompressor()
 this.out.threshold.value=-13;this.out.ratio.value=6;this.out.connect(ac.destination)
 }catch{}
 }
 this.ac?.resume().catch(()=>{});voices()
 }
 stop(){
 ++this.seq;this.speaking=false
 clearTimeout(this.wait)
 if(synth)synth.cancel()
 if(this.rec){this.rec.onended=null;this.rec.onerror=null;this.rec.pause()}
 }
 say(text,done,save=true,scale=1){
 if(!text){done?.();return}
 this.decoration?.disconnect()
 this.stop()
 const seq=this.seq,o=this.o
 if(save)this.last=text
 const live=document.querySelector('dialog[open] #modalLive')||document.getElementById('live')
 if(o.reader||!ko||!o.voice){live.textContent='';setTimeout(()=>{if(this.seq===seq)live.textContent=text},30)}
 const finish=()=>{if(seq!==this.seq)return;this.speaking=false;clearTimeout(this.wait);done?.()}
 if(o.reader||!o.voice){this.wait=setTimeout(finish,done?Math.max(700,text.length*118):20);return}
 this.speaking=true
 const fallback=()=>{
 if(this.seq!==seq)return
 let list=[]
 let s=text.replace(/(\d+)\.(\d+)/g,(_,a,b)=>a+'점'+b.split('').join(' ')).replaceAll('cm','센티미터').replace(/(\d)m/g,'$1미터')
 for(let i=0;i<s.length;){
 let part=s.slice(i).match(/^\d{1,3}/)?.[0]||fragments.find(k=>s.startsWith(k,i))
 if(part&&clips[part]){list.push(part);i+=part.length}
 else i++
 }
 const play=()=>{
 if(this.seq!==seq)return
 if(!list.length){finish();return}
 const a=this.rec=new Audio('data:audio/mpeg;base64,'+clips[list.shift()])
 a.playbackRate=o.rate;a.volume=o.voice/100*scale;a.onended=play;a.onerror=finish
 a.play().catch(finish)
 }
 play()
 }
 if(!ko){fallback();return}
 const u=this.u=new SpeechSynthesisUtterance(text.replace(/(\d)cm/g,'$1센티미터').replace(/(\d)m/g,'$1미터'))
 u.lang='ko-KR';u.voice=ko;u.volume=o.voice/100*scale;u.rate=o.rate
 u.onend=finish;u.onerror=fallback
 synth.speak(u)
 }
 get offline(){return !ko&&!this.o.reader}
 sample(type){
 const aliases={knock:'tapWood',wood:'tapWood',tapGravel:'gravel',tapGrass:'softStep','나무 데크':'deckStep','자갈길':'gravel',bellBike:'cycle'}
 const id=aliases[type]||type
 const data=field[id]||voicesPCM[id];if(!data)return
 this.samples??=new Map()
 if(!this.samples.has(id)){
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0)),pcm=new Int16Array(bytes.buffer)
 const b=this.ac.createBuffer(1,pcm.length,24000),ch=b.getChannelData(0)
 for(let i=0;i<pcm.length;i++)ch[i]=pcm[i]/32768
 this.samples.set(id,b)
 }
 return this.samples.get(id)
 }
 atmosphere(key,duck){
 if(!this.ac)return
 if((this.background?.key??null)!==(key??null)){this.stopBackground();if(!key)return
 const src=this.ac.createBufferSource(),gain=this.ac.createGain()
 src.buffer=this.sample(key);src.loop=true;gain.gain.value=0
 src.connect(gain).connect(this.out);src.start();src.onended=()=>{src.disconnect();gain.disconnect()}
 this.background={key,src,gain}}
 if(this.background)this.background.gain.gain.setTargetAtTime(this.o.amb/100*(duck||this.speaking?.045:.16),this.ac.currentTime,.10)
 }
 stopTraffic(){
 for(const c of this.trafficAudio?.values()||[])c.src.stop()
 this.trafficAudio?.clear()
 }
 traffic(kind,pos){
 if(!this.ac)return
 this.trafficAudio??=new Map()
 let c=this.trafficAudio.get(kind)
 if(!pos||pos.dist>=15||!this.o.cue){if(c){c.src.stop();this.trafficAudio.delete(kind)}return}
 const ac=this.ac,t=ac.currentTime
 if(!c){
 const src=ac.createBufferSource(),gain=ac.createGain(),pan=ac.createPanner(),filter=ac.createBiquadFilter()
 pan.rolloffFactor=0
 src.buffer=this.sample(['bikePass','rollingBall'][kind]);src.loop=true
 gain.gain.value=0;src.connect(filter).connect(pan).connect(gain).connect(this.out)
 c={src,gain,pan,filter,nextBell:0};this.trafficAudio.set(kind,c)
 src.onended=()=>{src.disconnect();filter.disconnect();pan.disconnect();gain.disconnect()};src.start()
 }
 c.pan.panningModel=this.o.mono?'equalpower':'HRTF'
 c.pan.positionX.setTargetAtTime(this.o.mono?0:pos.pan,t,.018)
 c.pan.positionZ.setTargetAtTime(this.o.mono?-1:-pos.front,t,.018)
 c.src.playbackRate.setTargetAtTime(kind===1?.90:1,t,.08)
 c.gain.gain.setTargetAtTime((kind?2.1:1.75)*this.o.cue/100*(1-pos.dist/15)**1.3/(1+.095*pos.dist),t,.035)
 c.filter.frequency.setTargetAtTime(kind?(pos.behind?670:1150):pos.behind?2600:11000,t,.04)
 if(!kind&&pos.dist<9&&t>=c.nextBell){
 const bell=ac.createBufferSource();bell.buffer=this.sample('cycle')
 bell.connect(c.filter);bell.onended=()=>bell.disconnect();bell.start()
 c.nextBell=t+(pos.dist<4?2.2:3.6)
 }
 }
 stopBackground(){if(this.background){this.background.src.stop();this.background=null}}
 stopShore(){
 if(!this.shore)return
 const {src,gain}=this.shore,now=this.ac.currentTime
 gain.gain.cancelScheduledValues(now);gain.gain.setTargetAtTime(0,now,.04);src.stop(now+.18);this.shore=null
 }
 shoreline(p,z,quiet){
 if(!this.ac)return
 const source={x:Math.max(-48,Math.min(48,p.x)),z},a=spatial(p,source)
 if(a.dist>25||!this.o.amb){this.stopShore();return}
 if(!this.shore){
 const ac=this.ac,src=ac.createBufferSource(),gain=ac.createGain(),pan=ac.createStereoPanner()
 src.buffer=this.sample('shore');src.loop=true;gain.gain.value=0
 src.connect(pan).connect(gain).connect(this.out);src.start();src.onended=()=>{src.disconnect();pan.disconnect();gain.disconnect()};this.shore={src,gain,pan}
 }
 const now=this.ac.currentTime
 this.shore.pan.pan.setTargetAtTime(this.o.mono?0:a.pan,now,.08)
 this.shore.gain.gain.setTargetAtTime((1-a.dist/25)**.9*this.o.amb/100*(quiet||this.speaking?.58:1.35),now,.13)
 }
 sound(type,pos=null,v=1,delay=0,ambient=false,cosmetic=false){
 let ac=this.ac;if(!ac)return
 if(type==='bikeWarning'){this.sound('cycle',pos,v*.68,delay+.20);return this.sound('cycle',pos,v*.86,delay)}
 const t=ac.currentTime+delay
 const gain=ac.createGain(),pan=ac.createStereoPanner(),filter=ac.createBiquadFilter()
 pan.pan.value=this.o.mono?0:Math.max(-1,Math.min(1,pos?.pan||0))
 filter.type='lowpass';filter.frequency.value=pos?.behind?1580:14000
 const base=cosmetic?1:(ambient?this.o.amb:this.o.cue)/100
 if(cosmetic){this.decoration?.disconnect();this.decoration=gain}else if(['bell','hunter','alert','beat','pop'].includes(type)){this.decoration?.disconnect()}
 gain.gain.value=base*v*(ambient&&this.speaking?.15:1)*(.82/(1+.156*(pos?.dist||0)))
 gain.connect(filter).connect(pan).connect(this.out)
 const recorded=this.sample(type)
 if(recorded){
 const src=ac.createBufferSource();src.buffer=recorded;src.connect(gain);src.start(t)
 gain.spatialPan=pan;src.onended=()=>{if(this.muttering?.channel===gain)this.muttering=null;src.disconnect();gain.disconnect();filter.disconnect();pan.disconnect()}
 return gain
 }
 function tone(f,d,g=.2,at=0,shape='sine',end=f){
 let sig=ac.createOscillator(),amp=ac.createGain(),a=t+at
 sig.type=shape;sig.frequency.setValueAtTime(f,a);sig.frequency.exponentialRampToValueAtTime(end,a+d)
 amp.gain.setValueAtTime(.0001,a);amp.gain.exponentialRampToValueAtTime(g,a+.008);amp.gain.exponentialRampToValueAtTime(.0001,a+d)
 sig.connect(amp).connect(gain);sig.start(a);sig.stop(a+d+.02)
 }
 const noise=(f,d,g=.24,at=0)=>{
 let src=ac.createBufferSource(),amp=ac.createGain(),flt=ac.createBiquadFilter(),a=t+at
 src.buffer=this.noise;flt.type='bandpass';flt.frequency.value=f;flt.Q.value=.92
 amp.gain.setValueAtTime(.0001,a);amp.gain.linearRampToValueAtTime(g,a+.022);amp.gain.exponentialRampToValueAtTime(.0001,a+d)
 src.connect(flt).connect(amp).connect(gain);src.start(a,Math.random()*.21,d+.03)
 }
 function ding(f,at,d=.42){tone(f,d,.245,at);tone(f*2.52,d*.52,.066,at);tone(f*1.5,d*.74,.082,at)}
 function melody(notes,gap=.19,d=.61){notes.forEach((n,i)=>ding(n,i*gap,d))}
 const voice=(f,end,d=.34,at=0)=>{tone(f,d,.234,at,'triangle',end);tone(f*2.01,d,.089,at,'sawtooth',end*2);noise(1250,d,.135,at)}
 switch(type){
 case 'diceRattle':noise(2250,.041,.32);tone(830,.04,.14,.024,'triangle',424);break
 case 'diceLand':noise(1150,.067,.59);tone(348,.085,.37,0,'triangle',170);break
 case 'deepBounce':tone(125,.18,.81,0,'sine',43);noise(290,.09,.37);break
 case 'homeBell':ding(622,0,.96);ding(466,.38,1.25);break
 case 'pickup0':melody([660,880,1109],.08,.32);break
 case 'pickup1':melody([392,523,784],.1,.28);break
 case 'pickup2':melody([784,988,1175,1568],.08,.39);break
 case 'tapStone':noise(730,.075,.43);tone(168,.07,.19);break
 case 'tapWood':tone(380,.14,.3,0,'triangle',215);break
 case 'tapMetal':ding(1050,0,.39);break
 case 'tapGrass':noise(1400,.18,.19);break
 case 'tapGravel':for(let i=0;i<5;i++)noise(810+i*390,.065,.22,i*.03);break
 case 'tiger':noise(190,.82,.46);voice(98,53,.76);voice(84,48,.47,.77);break
 case 'monkey':for(let i=0;i<4;i++)voice(540+i*44,810,.15,i*.21);break
 case 'parrot':for(let t of [0,.36])voice(1320,2400,.19,t);break
 case 'cycle':ding(980,0,.38);ding(1140,.12,.29);break
 case 'ship':tone(172,.9,.23,0,'triangle');tone(218,.83,.16);break
 case 'cable':noise(540,.92,.27);ding(690,.75);break
 case 'itemNear':melody([988,740,988],.14,.22);break
 case 'guideHarness':melody([659,831,988],.10,.38);break
 case 'collisionThud':tone(154,.30,.88,0,'sine',47);tone(269,.12,.32,0,'triangle',84);noise(330,.15,.73);break
 case 'heartLoss':tone(299,.26,.38,0,'triangle',176);break
 case 'crate':noise(470,.13,.26);melody([349,466],.115,.19);break
 case 'strings':case 'guitar':case 'tune':{
 const notes=type==='tune'?[196,198,196]:type==='strings'?[294,330,440,392]:[196,247,294,392]
 notes.forEach((f,i)=>{tone(f,.72,.29,i*.28,'triangle',f*.996);tone(f*2,.29,.07,i*.28)});break}
 case 'clap':case 'doubleclap':for(let i=0;i<(type==='clap'?7:2);i++)noise(1440,.12,.57,i*.174);break
 case 'humming':case 'wind':case 'cricket':if(type==='wind')noise(540,1.8,.33);else if(type==='humming')melody([330,392,440],.24);else for(let j=0;j<7;j++)tone(2330,.1,.15,j*.19);break
 case 'steam':noise(3100,1.5,.39);tone(121,.65,.12,0,'triangle');break
 case 'shutter':for(let i=0;i<8;i++)noise(420+i*58,.16,.41,i*.09);break
 case 'bell':ding(1440,0,.284);ding(1440,.196,.26);break
 case 'door':ding(783,0,1.72);tone(979,1.47,.147,.01);break
 case 'beat':ding(878,0,.236);break
 case 'piano':melody([392,493.88,587,784],.212,.92);break
 case 'water':case 'sing':noise(2800,1.61,.26);noise(660,1.71,.188);for(let i=0;i<6;i++)tone(550+i*56,.126,.092,i*.139,'sine',900+i*106);if(type==='sing')melody([392,659,523]);break
 case 'train':case 'bus':for(let t of [0,.303]){tone(type==='train'?555:315,.48,.209,t,'triangle');tone(type==='train'?740:378,.41,.154,t)}noise(200,1,.28,.159);break
 case 'music':melody([880,1109,1319,1175,988,880],.154);break
 case 'bird':case 'sugar':for(let at of [0,.199,.531])tone(type==='bird'?1450:850,.17,.109,at,'sine',2440);break
 case 'magic':melody([523,1046,784,1568,1318],.104);break
 case 'celebrate':
 for(let i=0;i<5;i++)noise(1550+i*100,.09,.19,i*.079)
 melody([523,659,784,1047],.105,.64);break
 case 'win':melody([523,659,784,1047],.136,.812);break
 case 'lose':melody([440,370,277],.192);break
 case 'alert':melody([880,698],.128,.281);break
 case 'paper':case 'snow':case '눈길':for(let i=0;i<(type==='paper'?13:4);i++)noise(1500+Math.random()*2400,.196,.29,.052*i);noise(320,.364,.31);break
 case '자갈길':for(let i=0;i<7;i++)noise(400+Math.random()*3200,.115,.391,.025*i);break
 case '잔디길':tone(115,.13,.25,0,'sine',64);break
 case 'wood':case '나무 데크':case 'knock':tone(212,.249,.291,0,'triangle',89);noise(616,.165,.411);tone(375,.15,.104,.056);if(type==='knock')tone(192,.269,.29,.234,'triangle',91);break
 case 'hunter':tone(1090,.38,.20);tone(1794,.19,.046);tone(1210,.28,.105,.095);break
 case 'footfall':tone(142,.19,.45,0,'sine',54);noise(530,.105,.48);tone(103,.103,.24,.077,'triangle',61);break
 case '회색 보도':case '포장도로':tone(148,.15,.48,0,'sine',69);noise(610,.046,.23);tone(104,.08,.15,.066,'sine',66);break
 case 'blocked':tone(184,.251,.29,0,'triangle',93);tone(165,.253,.276,.133,'triangle',88);break
 case 'pop':noise(1990,.186,.54);tone(304,.233,.411,0,'triangle',1523);tone(824,.147,.121,.062);break
 case 'residentDog':voice(340,200,.14);voice(385,235,.17,.21);break
 case 'dog':voice(401,131,.24);voice(539,220,.259,.304);break
 case 'duck':for(let t of [0,.274]){voice(636,310,.212,t);tone(470,.202,.17,t,'square',290)}break
 case 'cat':voice(575,914,.31);voice(920,367,.51,.227);break
 case 'bear':voice(210,163,.23);voice(246,184,.24,.31);break
 case 'rabbit':for(let t of [0,.26]){tone(320,.14,.24,t,'triangle',555);tone(174,.075,.19,t+.12,'sine',95)}break
 case 'cow':voice(126,95,.941);tone(167,.986,.274,0,'triangle',118);break
 case 'sheep':for(let i=0;i<5;i++)voice(344,256,.206,i*.121);break
 case 'toy':tone(661,.262,.22,0,'triangle',1369);tone(1369,.324,.25,.136,'triangle',466);break
 case 'tick':tone(679,.13,.104);break
 case 'turn':tone(405,.135,.181,0,'sine',603);break
 case 'small':ding(517,0,.551);break
 case 'large':ding(1191,0,.551);break
 default:ding(655,0,.353)
 }
 return gain
 }
 at(s,p,b,v=1,delay=0,bg=false){this.sound(s,spatial(p,b),v,delay,bg)}
}


