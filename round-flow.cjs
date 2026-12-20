const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disable-webgl']})
 try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url=pathToFileURL(path.resolve('HearTown.html')).href,click=k=>p.locator('button[data-cmd="'+k+'"]:visible').last().evaluate(e=>e.click())
 await p.goto(url);await p.evaluate(()=>localStorage.setItem('HearTown.1',JSON.stringify({reader:true,cm:100,done:[0,1,2,3,4,5]})));await p.reload()
 for(const k of ['start','choose','saveStep','region1','place5','enterPlace','quest2','begin'])await click(k)
 const baseline=await p.evaluate(()=>JSON.parse(localStorage.getItem('HearTown.1')))
 async function restore(change){
 await p.goto('about:blank');await p.goto(url)
 const state=structuredClone(baseline);change(state.travel.run)
 await p.evaluate(v=>localStorage.setItem('HearTown.1',JSON.stringify(v)),state);await p.reload();await click('restore');await click('resume')
 }
 await restore(()=>{});await click('interact');assert.equal(await p.locator('dialog button').count(),2);await click('passHint')
 await restore(g=>{g.hintChoice=true});await click('itemReward');assert.match(await p.innerText('dialog'),/옆에 아이템/);await click('passHint')
 await restore(g=>{g.q=0;g.dogNode='home';g.hearts=1;g.protectedUntil=0;g.traffic=[g.traffic[0],{kind:1,ax:0,az:0,bx:8,bz:0,delay:0,offset:0}];g.elapsed=.14;Object.assign(g.p,{x:.35,z:0})})
 await p.getByRole('heading',{name:'하트가 모두 소진됐어요.'}).waitFor()
 await click('retry');assert.match(await p.innerText('#stats'),/하트 3\/3/)
 assert.deepEqual(errors,[]);console.log('PASS resident animal clue, resume, final heart ends round and retry resets hearts')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
