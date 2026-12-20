const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const {pathToFileURL}=require('url'),path=require('path'),assert=require('assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1100,height:780}}),url=pathToFileURL(path.resolve('HearTown.html')).href
 const click=k=>p.locator('button[data-cmd="'+k+'"]:visible').last().evaluate(b=>b.click())
 await p.goto(url);await p.evaluate(()=>localStorage.setItem('HearTown.1',JSON.stringify({cm:100,reader:true,cane:true,done:[0,1,2]})));await p.reload()
 for(const k of ['start','choose','saveStep','region0','place1','enterPlace','quest0','begin','camera'])await click(k)
 await p.screenshot({path:'street-hangang.png'})
 await click('pause');await click('title')
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('HearTown.1')))
 saved.travel.run.traffic.push({kind:2});Object.assign(saved.travel.run.p,{x:0,z:-7,dir:0});saved.travel.run.found=true
 await p.evaluate(v=>localStorage.setItem('HearTown.1',JSON.stringify(v)),saved);await p.reload();await click('restore');await click('resume');await p.screenshot({path:'street-house.png'})
 await click('pause');await click('title');assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('HearTown.1')).travel.run.traffic.every(h=>h.kind<2)))
 const {mapFor}=await import('./world.mjs'),{places}=await import('./travel.mjs'),{probe}=await import('./v3.mjs')
 const map=mapFor(places[1],0)
 assert.ok(!probe(map,{x:0,z:3,dir:0}).some(v=>v?.foliage));assert.ok(probe(map,{x:.65,z:3,dir:1})[1]?.foliage)
 console.log('PASS restored two hazards, house approach, pavement versus hedge cane contact')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
