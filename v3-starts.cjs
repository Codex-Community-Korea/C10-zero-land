const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict'),path=require('node:path'),url=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-webgl']})
 try{
 const p=await browser.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 await p.goto(url.pathToFileURL(path.resolve(process.argv[2]||'HearTown.html')).href)
 await p.evaluate(()=>localStorage.setItem('HearTown.1',JSON.stringify({done:[0,1,2,3,4,5],reader:true})))
 await p.reload()
 const c=k=>p.locator('button[data-cmd="'+k+'"]:visible').last().evaluate(b=>b.click())
 await c('start');await c('choose');await c('saveStep')
 assert.equal(await p.locator('[data-cmd=region2]').count(),0)
 for(let id=0;id<6;id++)for(const q of [0,2]){
  await c('region'+(id>2?1:0));await c('place'+id);assert.equal(await p.locator('[data-cmd=postcard]').count(),0)
  await c('enterPlace');await c('quest'+q);await c('begin')
  if(!q&&id===0){assert.match(await p.innerText('#caption'),/강아지가 짖는 소리예요/);await p.waitForFunction(()=>document.querySelector('#caption')?.innerText.includes('14미터'))}
  const s=await p.evaluate(()=>JSON.parse(localStorage.getItem('HearTown.1')).travel.run)
  assert.equal(s.place,id);assert.equal(s.q,q);if(q)assert.equal(s.boxes.length,3)
  await c('pause');await c('select')
 }
 assert.deepEqual(errors,[]);console.log('PASS all twelve normal quest starts and spoken-intro text sequence on distribution HTML')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
