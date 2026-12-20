import {spatial} from './world.mjs'
// Original attraction phrases. Each row defines tempo, pitches and overtone balance.
const scores={
 carousel:[.34,[72,76,79,76,74,71,67,71,74,79,77,74],.48],
 wheel:[.54,[67,0,74,76,0,71,69,0,74,71,0,67],.09],
 train:[.22,[60,60,67,0,64,67,72,0,67,64,62,67,65,62,60,0],.65],
 cups:[.25,[81,76,79,74,77,72,76,0,79,74,77,72,74,71,72,0],.32]}
function phrase(ac,id){
 const [beat,notes,harmonic]=scores[id],rate=24000
 const buffer=ac.createBuffer(1,Math.ceil(notes.length*beat*rate),rate),out=buffer.getChannelData(0)
 notes.forEach((pitch,j)=>{if(!pitch)return
 const start=Math.round(j*beat*rate),freq=440*2**((pitch-69)/12)
 for(let k=0;k<beat*rate&&start+k<out.length;k++){
 const t=k/rate,phase=2*Math.PI*freq*t
 const envelope=Math.min(1,t/.022)*Math.exp(-3*t/beat)*Math.min(1,(beat-t)/.032)
 out[start+k]=envelope*(.24*Math.sin(phase)+.11*harmonic*Math.sin(phase*2)+.045*Math.sin(phase*3))
 }})
 return buffer
}
export function stopRide(audio){
 const old=audio.ride;if(!old)return
 const now=audio.ac.currentTime;old.gain.gain.setTargetAtTime(0,now,.055);old.src.stop(now+.32);audio.ride=null
}
export function rideAudio(audio,g,site){
 if(!audio.ac||g.location!==4||!audio.o.amb){stopRide(audio);return}
 const z=-site.D-5, sources=[{id:'wheel',x:-5,z},{id:'carousel',x:6,z},{id:'train',...g.map.nodes.shop},...g.map.buildings.filter(b=>b.kind==='회전컵').map(b=>({...b,id:'cups'}))]
 sources[2].id='train'
 const near=sources.map(v=>({id:v.id,...spatial(g.p,v)})).sort((a,b)=>a.dist-b.dist)[0]
 if(near.dist>10){stopRide(audio);return}
 const ac=audio.ac,t=ac.currentTime
 if(audio.ride?.id!==near.id){
 stopRide(audio);audio.scores??={}
 const src=ac.createBufferSource(),gain=ac.createGain(),pan=ac.createStereoPanner()
 gain.gain.value=0;src.buffer=audio.scores[near.id]??=phrase(ac,near.id);src.loop=true
 src.connect(pan).connect(gain).connect(audio.out);src.start()
 src.onended=()=>{src.disconnect();gain.disconnect();pan.disconnect()}
 audio.ride={id:near.id,src,gain,pan}
 }
 audio.ride.pan.pan.setTargetAtTime(audio.o.mono?0:near.pan,t,.12)
 audio.ride.gain.gain.setTargetAtTime((1-near.dist/10)*audio.o.amb/100*(audio.speaking||g.hunter&&spatial(g.p,g.hunter).dist<5?.24:.8),t,.15)
}
