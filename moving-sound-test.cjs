const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),assert=require('node:assert/strict')
const path=require('path'),{pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-webgl']})
 try{
 const p=await browser.newPage()
 const source=require('esbuild').buildSync({stdin:{contents:"export {AudioGuide} from './audio.js';export {spatial} from './world.mjs'",resolveDir:process.cwd()},bundle:true,format:'iife',globalName:'GameSound',write:false}).outputFiles[0].text
 await p.goto(pathToFileURL(path.resolve('HearTown.html')).href)
 await p.addScriptTag({content:source})
 const rows=await p.evaluate(async()=>{
 const s=new GameSound.AudioGuide({mono:false,cue:100}),results=[];s.enable();await s.ac.resume()
 for(let kind=0;kind<2;kind++){
 const sample=['bikePass','rollingBall'][kind],obj={x:1,z:0}
 const measure=async(p)=>{s.traffic(kind,GameSound.spatial(p,obj));await new Promise(r=>setTimeout(r,210));const c=s.trafficAudio.get(kind);return [c.gain.gain.value,c.pan.positionX.value,c.src.buffer===s.sample(sample),c.pan.positionZ.value]}
 results.push([await measure({x:-10,z:0,dir:0}),await measure({x:0,z:0,dir:0}),await measure({x:2,z:0,dir:0}),await measure({x:1,z:2,dir:0}),await measure({x:1,z:-2,dir:0})])
 s.stopTraffic()
 }
 return results})
 for(const [far,near,left,front,back] of rows){assert.ok(far[2]&&near[2]&&left[2]);assert.ok(near[0]>4*far[0]);assert.ok(near[1]>.9&&left[1]<-.9);assert.ok(front[3]<-.9&&back[3]>.9)}
 console.log('PASS both moving sources use recordings, louder at 1 m than 11 m, with opposing stereo bearings')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
