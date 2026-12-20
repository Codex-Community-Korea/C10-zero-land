const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-webgl']})
 try{
 const p=await browser.newPage()
 const c=k=>p.evaluate(k=>{const e=document.querySelector((document.querySelector('dialog[open]')?'dialog ':'main ')+'[data-cmd="'+k+'"]');assertButton(e,k);function assertButton(e,k){if(!e)throw Error(k+' '+document.body.innerText.slice(-400));e.click()}},k)
 const stored=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('HearTown.1')).travel)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/HearTown.html').href)
 await p.evaluate(()=>localStorage.setItem('HearTown.1',JSON.stringify({cm:100,reader:true})))
 await p.reload()
 for(const k of ['start','choose','saveStep','region0','place0','enterPlace','quest0'])await c(k)
 await p.evaluate(()=>Math.random=()=>0)
 await c('begin')
 assert.equal((await stored()).run.dogNode,'tree')
 await c('clue');assert.match(await p.innerText('#caption'),/주민에게/)
 for(let i=0;i<6;i++){await c('up');if(await p.locator('dialog[open]').count()){
 assert.match(await p.innerText('dialog'),/만났어요.*이기면 힌트를 받아요. 대결할까요/s)
 await c('passHint')
 }}
 await c('right')
 for(let i=0;i<10;i++)await c('up')
 await c('left')
 for(let i=0;i<14;i++){
 await c('up')
 if(await p.locator('dialog[open]').count())await c('passHint')
 }
 await c('interact');assert.equal((await stored()).run.found,true)
 await c('left')
 for(let i=0;i<10;i++)await c('up')
 await c('interact');assert.match(await p.innerText('main'),/모험 성공/)
 await c('retry');assert.notEqual((await stored()).run.dogNode,'tree')
 console.log('PASS exploration without hints, friendly resident consent, recovery and handoff, new hiding place')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
