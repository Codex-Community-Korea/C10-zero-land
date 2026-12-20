const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({hasTouch:true,viewport:{width:1100,height:780}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 const c=k=>p.locator((k==='close'?'dialog ':'')+'button[data-cmd="'+k+'"]:visible').last().tap()
 const url=require('url').pathToFileURL(process.cwd()+'/HearTown.html').href
 await p.goto(url)
 await p.evaluate(()=>localStorage.setItem('HearTown.1',JSON.stringify({reader:true,mono:true,done:[0,1,2,3,4,5],cm:100})))
 await p.reload()
 await c('start');await c('choose');await c('saveStep')
 for(let [i,theme] of [[0,0],[1,0],[2,0],[3,1],[4,1],[5,1]]){
 await c('region'+theme);await c('place'+i);assert.equal(await p.locator('[data-cmd=practiceSigns]').count(),0)
 assert.equal(await p.locator('[data-cmd=day1]').count(),0);await c('enterPlace');assert.equal(await p.locator('[data-cmd=quest1]').count(),0);await c('quest0');await c('begin')
 if(i===0)assert.equal(await p.locator('[data-cmd=quest1]').count(),0);let before=await p.innerText('#stats')
 if(i===1||i>=3&&i<=5)await p.screenshot({path:'v3park-'+i+'.png'});await c('camera');await p.screenshot({path:'street-eye-'+i+'.png'});await c('camera');assert.equal(await p.innerText('#stats'),before)
 await c('up');await c('pause');await c('select')
 }
 assert.deepEqual(errors,[])
 console.log('PASS six rendered scenes, removed landmark practice, both cameras, touch and mono')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
