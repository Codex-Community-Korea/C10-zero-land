const assert=require('node:assert/strict'),vm=require('node:vm'),esbuild=require('esbuild')
const code=esbuild.buildSync({entryPoints:['duels.js'],bundle:true,format:'iife',globalName:'Game',write:false}).outputFiles[0].text
function exercise(kind,result){
 let now=0,id=0,tasks=new Map(),voice='',ends=[],uses=0,index=0,title=''
 const context={performance:{now:()=>now},document:{querySelector:()=>({focus(){},innerText:''})},
 setTimeout(fn,ms){tasks.set(++id,{fn,at:now+ms});return id},clearTimeout(i){tasks.delete(i)}}
 vm.runInNewContext(code,context)
 const controller=context.Game.duelUI({o:{slow:false,difficulty:0},person:{id:0,name:'주민',kind},travel:{wins:[]},open(_,t){title=t},note(){},say(s,cb){voice=s;cb?.()},sound:{stop(){},sound(){}},claim(){uses++;return uses===1},done(...v){ends.push(v)}},()=>{
 let i=index++
 if(kind===2)return i%6===4?.1:.99
 if(kind===3){i%=13;return i<4?.99:i<8?0:i===8?.1:.99}
 return .5
 })
 const cmd=controller.handle
 controller.menu();cmd('duelstart')
 if(result==='abort'){cmd('duelabort');assert.equal(ends[0][0],false);return}
 const play=()=>{
 if(kind<2){
 for(let i=0;i<(kind===0?3:5);i++){
 const target=Math.max(...[...tasks.values()].map(t=>t.at))-1795
 now=target+(result==='win'?0:result==='lose'?1200:kind===0?480*.57:480)
 cmd('duelhit')
 if(ends.length||title==='무승부')break
 cmd('duelnext')
 }
 }else{
 while(tasks.size){const [k,t]=[...tasks].sort((a,b)=>a[1].at-b[1].at)[0];tasks.delete(k);now=t.at;t.fn()}
 const input=kind===2?{win:[3,4],lose:[0,1],tie:[3,0]}[result]:{win:[0,1,2,3,4],lose:[2,3,4,0,1],tie:[0,0,0,0,0]}[result]
 input.forEach(n=>cmd('duelp'+n));cmd('duelok')
 }
 }
 play()
 if(result==='tie'){assert.equal(title,'무승부',kind+' tie');cmd('dueltie');play()}
 assert.equal(ends.length,1,kind+' '+result)
 assert.equal(ends[0][0],result==='win');assert.equal(uses,1)
}
for(let k=0;k<4;k++)for(const result of ['win','lose','tie','abort'])exercise(k,result)
console.log('PASS 4 resident games x win/loss/tie/abort, tie decision costs one attempt')
