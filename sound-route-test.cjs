const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path')
;(async()=>{
 const {mapFor}=await import('./world.mjs'),{places,residents}=await import('./travel.mjs')
 const field=require('./field-audio.json'),voices=require('./resident-audio.json')
 const frames=(key)=>Buffer.from(field[key]||voices[key],'base64').length/2
 const browser=await chromium.launch({channel:'chrome',args:['--disable-webgl']})
 try{
 const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
 window.clips=[];window.freq=[]
 const set=AudioParam.prototype.setValueAtTime;AudioParam.prototype.setValueAtTime=function(value,...a){window.freq.push(value);return set.call(this,value,...a)}
 const start=AudioBufferSourceNode.prototype.start,osc=OscillatorNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...a){window.clips.push([this.buffer?.length,this.loop]);return start.apply(this,a)}
 OscillatorNode.prototype.start=function(...a){return osc.apply(this,a)}
 })
 const url=pathToFileURL(path.resolve('HearTown.html')).href
 await p.goto(url);await p.evaluate(()=>localStorage.setItem('HearTown.1',JSON.stringify({reader:true,cane:true,cm:100})));await p.reload()
 const click=k=>p.locator('button[data-cmd="'+k+'"]:visible').last().evaluate(e=>e.click())
 for(const k of ['start','choose','saveStep','region0','place0','enterPlace','quest0','begin'])await click(k)
 const baseline=await p.evaluate(()=>JSON.parse(localStorage.getItem('HearTown.1')))
 async function enter(site,pos,found=false){
 await p.goto('about:blank');await p.goto(url)
 const state=structuredClone(baseline);const run=state.travel.run;Object.assign(run,{location:site,place:site,found});state.travel.place=site;Object.assign(run.p,pos)
 await p.evaluate(v=>localStorage.setItem('HearTown.1',JSON.stringify(v)),state);await p.reload();await click('restore');await click('resume')
 }
 async function sample(k){await p.waitForFunction(n=>clips.some(v=>v[0]===n),frames(k),{timeout:11000})}
 await enter(0,{x:0,z:4},true);await p.waitForFunction(()=>freq.filter(f=>Math.abs(f-622)<1).length>=2,null,{timeout:8500})
 await click('pause');assert.equal(await p.locator('[data-cmd=practiceSigns]').count(),0)
 const zoo=mapFor(places[5],0),pool=zoo.buildings.find(b=>b.name==='수달 수영장')
 await enter(5,{x:pool.x+pool.w/2+.5,z:pool.z});await sample('otter')
 for(const [x,z,beats,tempo] of [[-5,-20,12,.54],[6,-20,12,.34],[-8,0,16,.22]]){
 await enter(4,{x,z});await p.waitForFunction(n=>clips.some(([len,loop])=>len===n&&loop),Math.ceil(beats*tempo*24000))
 }
 const cups=mapFor(places[4],0).buildings.find(b=>b.kind==='회전컵');await enter(4,{x:cups.x,z:cups.z});await p.waitForFunction(()=>clips.some(([len,loop])=>len===96000&&loop))
 assert.deepEqual(errors,[]);console.log('PASS recurring home bell, proximity voice, cane practice, otter recording and four independent ride music loops')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
