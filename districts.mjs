const plots=[
 [['서고','한옥','나무'],['궁궐 화계','화단','돌']],
 [['강변 카페','카페','나무'],['자전거 수리소','공방','금속'],['물빛 쉼터','정자','나무']],
 [['전망 찻집','카페','나무'],['돌계단 화단','화단','돌'],['산책 안내소','공방','나무']],
 [['씨앗 가게','카페','나무'],['수련 연못','연못','돌'],['정원사의 온실','온실','금속']],
 [['회전컵 승강장','회전컵','금속'],['인형 가게','카페','나무'],['기념품 공방','공방','금속']],
 [['수달 수영장','연못','돌'],['사육사 쉼터','정자','나무'],['먹이 준비실','공방','나무'],['새 관찰 온실','온실','금속']]
]
// New blocks extend behind the entrance and reconnect to the original main circuit.
export function districtMap(site,nodes,roads,n,edge){
 const id=site.id,tiers=0,spacing=9+id,buildings=[],markers=[]
 const left=-site.L,right=site.R
 const addPlot=(x,z,w,d,index)=>{
 const [name,kind,material]=plots[id][index%plots[id].length]
 buildings.push({id:'plot'+buildings.length,name,kind,material,...(name==='수달 수영장'?{sound:'otter',snd:'otter'}:{}),x,z,w,d,variant:index})
 }
 // Occupied islands within the original loop are visible as soon as play starts.
 addPlot(right*(id===0?.62:.5),-site.D*.42,id===0?2.8:Math.max(1.3,right-3.05),Math.min(4,site.D*.36),0)
 if(id!==0&&left<-5)addPlot(left*.5,-site.D*.76,Math.max(1.3,-left-3.2),Math.max(1.3,site.D*.5-3.15),1)
 addPlot(left*.53,4.3,Math.min(3.6,site.L-2.9),3,2)
 addPlot(right*.57,4.7,Math.min(4,site.R-2.9),3.5,3)
 return {tiers,spacing,buildings,markers}
}
export function hitsBuilding(a,b,o){
 const depth=p=>Math.min(o.w/2+.16-Math.abs(p.x-o.x),o.d/2+.16-Math.abs(p.z-o.z))
 if(depth(a)>0&&depth(b)<depth(a)-1e-7)return false
 // Segment versus the rectangular wall footprint expanded by the avatar radius.
 let lo=0,hi=1
 for(const [axis,span] of [['x',o.w],['z',o.d]]){
 const min=o[axis]-span/2-.16,max=o[axis]+span/2+.16,v=b[axis]-a[axis]
 if(Math.abs(v)<1e-8){if(a[axis]<min||a[axis]>max)return false;continue}
 const t0=(min-a[axis])/v,t1=(max-a[axis])/v
 lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1))
 if(lo>hi)return false
 }
 return true
}
