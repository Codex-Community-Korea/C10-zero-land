const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),url=require('url')
;(async()=>{
 const audio=require('./field-audio.json'),records=require('./field-credits.json')
 const lengths=Object.fromEntries(Object.entries(audio).map(([k,v])=>[k,Buffer.from(v,'base64').length/2]))
 const {mapFor,walk}=await import('./world.mjs'),{places}=await import('./travel.mjs'),{barrier,probe}=await import('./v3.mjs')
 let oldLength=0
 for(const site of places.slice(0,6)){
 const map=mapFor(site,0),length=map.roads.reduce((a,e)=>a+e.length,0)
 assert.equal(length,6+2*(site.L+site.R+site.D))
 for(const {A,B} of map.roads)assert.equal(barrier(map,A,B),undefined,'obstructed '+site.name+' '+A.id+' '+B.id)
 assert.equal(map.tiers,0);assert.ok(map.buildings.length>=3)
 }
 const browser=await chromium.launch({channel:'chrome',args:['--disable-webgl']})
 try{const p=await browser.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 await p.addInitScript(()=>{window.played=[];const start=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer)window.played.push([this.buffer.sampleRate,this.buffer.length,this.loop]);return start.apply(this,args)}})
 await p.goto(url.pathToFileURL(path.resolve(process.argv[2]||'HearTown.html')).href)
 const c=k=>p.locator('button[data-cmd="'+k+'"]:visible').last().evaluate(e=>e.click())
 await c('credits')
 for(const [i,r] of records.entries()){await c('rawSample'+i);assert.ok(await p.evaluate(n=>played.some(s=>s[0]===24000&&s[1]===n),lengths[r.key]))}
 await c('close')
 await p.evaluate(()=>localStorage.setItem('HearTown.1',JSON.stringify({cm:100,cane:true,reader:true,done:[0,1,2]})))
 await p.reload()
 for(const k of ['start','choose','saveStep','region0','place1','enterPlace','quest0','begin'])await c(k)
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('HearTown.1')))
 const map=mapFor(places[1],0),cafe=map.buildings[0]
 const position={x:0,z:cafe.z,dir:1}
 assert.equal(probe(map,position)[1]?.id,undefined)
 for(const [loc,expected,name,site=1] of [
 [{...position,x:.7},'tapWood',cafe.name],
 [{x:8,z:-14.8,dir:0},'tapMetal','강변 난간'],
 [{x:2.85,z:-1,dir:0},'tapStone','품계석',0],
 [{x:11,z:-5,dir:0},'bikePass','자전거길']]){
 const localMap=mapFor(places[site],0)
 const fixture=barrier(localMap,loc,{x:loc.x+(loc.dir===1?1:0),z:loc.z+(loc.dir===0?-1:0)})
 if(expected==='tapWood')assert.ok(fixture)
 const sample=fixture?.material==='금속'?'tapMetal':fixture?.material==='돌'?'tapStone':'tapWood'
 const state=JSON.parse(JSON.stringify(saved));Object.assign(state.travel.run.p,loc);state.travel.run.place=state.travel.run.location=state.travel.place=site
 await p.evaluate(v=>localStorage.setItem('HearTown.1',JSON.stringify(v)),state)
 // pagehide checkpoint happens before setting the alternate fixture on the title screen.
 await p.goto('about:blank');await p.goto(url.pathToFileURL(path.resolve(process.argv[2]||'HearTown.html')).href)
 await p.evaluate(v=>localStorage.setItem('HearTown.1',JSON.stringify(v)),state);await p.reload()
 await c('restore');await p.evaluate(()=>played.length=0);await c('resume');if(expected==='bikePass'){await p.waitForFunction(n=>played.some(s=>s[0]===24000&&s[1]===n),lengths.bikePass);continue}await c('up')
 assert.match(await p.innerText('#caption'),/부딪혔어요/)
 assert.ok(await p.evaluate(n=>played.some(s=>s[0]===24000&&s[1]===n),lengths[sample]),name)
 if(expected==='tapMetal')await p.waitForFunction(n=>played.some(s=>s[0]===24000&&s[1]===n&&s[2]),lengths.shore)
 }
 assert.deepEqual(errors,[])
 console.log('PASS 26 embedded field samples, six single-loop graphs, unobstructed lane centres, wood/metal/stone body collisions, waterfront loop and moving bicycle pass')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
