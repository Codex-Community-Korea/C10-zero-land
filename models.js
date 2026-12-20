
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const geometries=new Map(),materials=new Map()
export const cream=0xfff3cf, dark=0x293548, red=0xed4939, blue=0x1768be, mint=0x1db8a1, gold=0xffb51c
const brown=0x95452b,glass=0x33758b
let seed=4
export function reset(){seed=11}
export function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
export function group(parent,x=0,y=0,z=0,angle=0,scale=1){
 let obj=new T.Group();parent.add(obj);obj.position.set(x,y,z);obj.rotation.y=angle;obj.scale.setScalar(scale);return obj
}
function mesh(g,k,fn,c,x,y,z,w,h,d){
 if(!geometries.has(k))geometries.set(k,fn())
 if(typeof c!=='object'&&!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.82}))
 let obj=new T.Mesh(geometries.get(k),typeof c==='object'?c:materials.get(c))
 obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.castShadow=obj.receiveShadow=true;g.add(obj);return obj
}
export function box(g,c,x,y,z,w,h,d,r=0){
 if(r){let a=Math.min(w,h,d)/2;r=Math.min(a,r);return mesh(g,[w,h,d,r].join('/'),()=>new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z,1,1,1)}
 return mesh(g,'cube',()=>new T.BoxGeometry(1,1,1),c,x,y,z,w,h,d)
}
export function ball(g,c,x,y,z,w,h=w,d=w){return mesh(g,'ball',()=>new T.SphereGeometry(1,20,14),c,x,y,z,w,h,d)}
export function tube(g,c,x,y,z,r,h,t=1,n=24){return mesh(g,'cy'+t+','+n,()=>new T.CylinderGeometry(t,1,1,n),c,x,y,z,r,h,r)}
export function ring(g,c,x,y,z,r,b){
 return mesh(g,'ring'+b/r,()=>new T.TorusGeometry(1,b/r,10,36),c,x,y,z,r,r,r)
}
function paint(key,width,height,fn,lit=false){
 if(!materials.has(key)){
 let canvas=document.createElement('canvas');canvas.width=width;canvas.height=height
 let ctx=canvas.getContext('2d');fn(ctx,width,height)
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 let mat=new (lit?T.MeshStandardMaterial:T.MeshBasicMaterial)({map:tex,transparent:true,depthWrite:false})
 materials.set(key,mat)
 }
 return materials.get(key)
}
export function label(g,text,c,x,y,z,w,h){
 let m=paint(text+c,768,192,(ctx,W,H)=>{
 ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 144px Jua,Malgun Gothic,sans-serif'
 ctx.fillText(text,W*.5,H*.56,W*.95)
 })
 let obj=mesh(g,'plane',()=>new T.PlaneGeometry(),m,x,y,z,w,h,1);obj.castShadow=false;return obj
}
export function shadow(g,x,y,z,w,d){
 const mat=paint('shade',128,128,(c)=>{let grad=c.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#392034aa');grad.addColorStop(.56,'#3920344c');grad.addColorStop(1,'#38243100');c.fillStyle=grad;c.fillRect(0,0,128,128)})
 let obj=mesh(g,'plane',()=>new T.PlaneGeometry(),mat,x,y,z,w,d,1);obj.rotation.x=-Math.PI/2;obj.castShadow=false;return obj
}
export function tiles(g,type,x,y,z,w,d){
 let m=paint('tile'+type,512,512,(c,W,H)=>{
 let pix=type==='moss'?'#778665':type==='granite'?'#999992':type==='road'?'#657384':type==='snow'?'#e3f4ff':type==='grass'?'#94cd53':type==='brick'?'#cf7753':type==='wood'?'#bd7c44':'#cfab89'
 c.fillStyle=pix;c.fillRect(0,0,W,H)
 if(['granite','brick','walk','wood'].includes(type)){
 let nx=type==='brick'?6:type==='wood'?2:4,ny=type==='brick'?12:type==='wood'?10:8
 for(let j=0;j<ny;j++)for(let i=-1;i<nx;i++){
 let u=W/nx,v=H/ny,a=(i+(j%2)*.5)*u,b=j*v
 c.fillStyle='rgba(255,242,209,'+(.18+random()*.34)+')';c.fillRect(a+1,b+1,u-2,v-2)
 c.fillStyle='#fff4dd80';c.fillRect(a+1,b+1,u-2,2)
 }
 }
 for(let i=0;i<22000;i++){c.fillStyle=random()>.52?'#ffffff1a':'#43210d10';c.fillRect(random()*512,random()*512,random()*3,random()*3)}
 },true)
 let k=[type,w,d].join('-')
 if(!materials.has(k)){
 let mat=m.clone();mat.map=m.map.clone();mat.map.wrapS=mat.map.wrapT=T.RepeatWrapping;mat.map.repeat.set(w/3,d/3);mat.map.needsUpdate=true;mat.transparent=false;mat.depthWrite=true;materials.set(k,mat)}
 return box(g,materials.get(k),x,y-.05,z,w,.1,d)
}
export function avatar(parent,id,x=0,z=0,rot=0,s=1){
 let g=group(parent,x,0,z,rot,s)
 const color=[0xfff6e2,0xc27942,0xff9044,0xe4bd8b][id],jacket=[gold,mint,0x9961e9,0x5b9ebc][id],ear=[blue,red,0x75c543,0x825235][id]
 shadow(g,0,.014,0,1.75,1.25)
 for(let i of [-1,1]){
 box(g,dark,i*.195,.257,0,.307,.38,.31,.12)
 box(g,ear,i*.205,.145,.06,.345,.24,.485,.112)
 box(g,cream,i*.205,.076,.06,.36,.115,.495,.05)
 box(g,cream,i*.205,.22,.177,.25,.045,.11,.018)
 }
 box(g,red,0,.78,-.345,.82,.82,.48,.19)
 ball(g,jacket,0,.642,0,.451,.55,.39)
 for(let i of [-1,1]){
 const arm=group(g,i*.39,.802,0);arm.rotation.z=i*.47
 ball(arm,jacket,0,-.123,0,.158,.257,.179)
 ball(arm,color,0,-.325,.05,.136,.145,.148)
 ball(g,0x9e4921,.285*i,.79,.25,.056,.234,.06)
 }
 box(g,cream,0,.554,.368,.334,.203,.069,.033)
 ball(g,0xff8736,0,.954,0,.545,.206,.46)
 let head=group(g,0,1.49,.018);head.rotation.x=-.17
 for(let i of [-1,1]){
 let e=group(head,i*.365,.449,-.025);e.rotation.z=-i*(id===0?.145:.33)
 if(id===0){
 ball(e,color,0,.344,0,.191,.527,.163)
 ball(e,0xffa49c,0,.38,.065,.116,.403,.119)
 }else if(id===1){ball(e,color,i*.095,.125,0,.264,.255,.161);ball(e,0xf8b28c,i*.095,.125,.096,.157,.153,.09)}
 else if(id===3){ball(e,0xa67345,i*.11,-.22,0,.18,.37,.14)}
 else {tube(e,color,.08*i,.139,0,.265,.568,.09,5);tube(e,0xff9a96,.08*i,.15,.083,.159,.322,.08,4)}
 }
 ball(head,color,0,0,0,.696,.635,.62)
 ball(head,color,0,-.146,.047,.716,.488,.606)
 let band=ring(head,ear,0,.026,-.074,.69,.069);band.scale.y*=.96
 for(let i of [-1,1]){
 let phone=group(head,.684*i,0,0)
 ball(phone,0x173659,0,0,0,.159,.32,.292)
 ball(phone,ear,i*.077,0,0,.169,.297,.27)
 tube(phone,gold,i*.231,.01,0,.156,.057).rotation.z=1.57
 ball(head,0x34222c,.245*i,.013,.605,.064,.087,.046)
 ball(head,0xffffff,.245*i-.011,.047,.646,.019)
 ball(head,0xff8d83,.39*i,-.109,.542,.112,.06,.038).rotation.y=i*.58
 }
 if(id)ball(head,cream,0,-.112,.588,.23,.156,.09)
 ball(head,id?dark:0x723533,0,-.066,.686,.058,.039,.033)
 for(let i of [-1,1]){let lip=mesh(head,'lip',()=>new T.TorusGeometry(.055,.013,8,18,Math.PI),0x552833,i*.055,-.095,.689,1,1,1);lip.rotation.z=Math.PI}
 g.userData.head=head
 return g
}
export function puppy(parent,x,z,a=0,s=1){
 let g=group(parent,x,0,z,a,s),fur=0xfeb34e
 shadow(g,0,.02,0,1.6,1.5)
 ball(g,fur,0,.469,-.12,.416,.425,.563)
 ball(g,cream,0,.46,.153,.35,.388,.36)
 let tail=group(g,0,.58,-.57);tail.rotation.x=-.82;ball(tail,fur,0,.157,0,.125,.31,.125);ball(tail,cream,0,.411,0,.132,.175,.13)
 for(let i of [-1,1])for(let z of [-.41,.29])ball(g,cream,i*.224,.166,z,.14,.167,.17)
 tube(g,red,0,.692,.868/4,.38,.17)
 ball(g,gold,0,.64,.615,.114);ball(g,dark,0,.60,.713,.033)
 let h=group(g,0,1,.255);h.rotation.x=-.21;h.rotation.z=-.105
 for(let i of [-1,1]){
 let e=group(h,i*.32,.292,0);e.rotation.z=-i*.42
 tube(e,0xbb5930,0,.155,0,.217,.421,.22,5);tube(e,0xf18968,0,.155,.057,.137,.32,.17,5)}
 ball(h,fur,0,.01,0,.533,.481,.461)
 ball(h,cream,0,-.133,.134,.521,.345,.4)
 for(let i of [-1,1]){
 ball(h,dark,i*.226,.034,.455,.049,.064,.035)
 ball(h,cream,i*.23,.152,.426,.075,.036,.035)
 }
 ball(h,0x482029,0,-.182,.53,.102,.108,.044)
 ball(h,0xff7673,0,-.237,.569,.071,.076,.032)
 for(let i of [-1,1])ball(h,cream,i*.074,-.097,.493,.134,.115,.083)
 ball(h,0x342638,0,-.051,.573,.079,.055,.053);return g
}
export function tree(p,x,z,s=1,snow=false){
 let g=group(p,x,0,z,0,s);shadow(g,0,.02,0,3.8,3.4)
 tube(g,brown,0,1.2,0,.2,2.35,.54,10)
 for(let i of [-1,1])tube(g,brown,i*.21,1.62,0,.116,.852,.78,10).rotation.z=-i*.67
 let cl=[0x39934a,0x6cb838,0x93cf3a,0x56b139]
 for(let i=0;i<10;i++){
 let a=i*2.42,r=i<6?.698:.446,b=i<6?2.34:2.98
 let x=Math.cos(a)*r,z=Math.sin(a)*r
 ball(g,cl[i%4],x,b+random()*.32,z,.71,.736,.74)
 if(snow)ball(g,0xf4fdff,x,b+.52,z,.61,.262,.61)
 }
 ball(g,snow?0xf4fdff:0x96d83d,0,3.5,0,.79,.61,.82)
 for(let i=0;i<15;i++){let a=random()*6.28;ball(g,i%3===0?0xff9553:0xb4e652,1.32*Math.cos(a),2.38+random()*.43,1.32*Math.sin(a),.098,.136,.09).rotation.z=a}
}
export function planter(p,x,z,s=1){
 let g=group(p,x,0,z,0,s);shadow(g,0,.02,0,1.1,.8)
 tube(g,0xbb5335,0,.202,0,.24,.4,1.24,12);tube(g,0xf68450,0,.396,0,.34,.114,1,12)
 for(let i=0;i<7;i++){
 let a=6.28*i/7;let stem=group(g,.137*Math.sin(a),.402,.137*Math.cos(a),a)
 ball(stem,i%2?0x43a046:0x77bd28,0,.137,.075,.106,.228,.103).rotation.x=.63
 ball(stem,[0xff4975,0xffdf28,0xffffff][i%3],0,.32+random()*.156,.059,.118)
 }
}
export function lamp(p,x,z){
 let g=group(p,x,0,z);shadow(g,0,.016,0,.98,.85)
 let c=0x21495a
 tube(g,c,0,.14,0,.217,.28,.88)
 tube(g,c,0,1.496,0,.084,2.79,.77)
 for(let y of [.39,2.56,2.77,3.2])tube(g,y===2.56?gold:c,0,y,0,y===2.77?.246:.116,.09)
 tube(g,0xffed9d,0,3.06,0,.194,.556,1.4,8)
 for(let i=0;i<4;i++)tube(g,c,Math.sin(i*1.57)*.227,3.06,Math.cos(i*1.57)*.227,.023,.588)
 tube(g,c,0,3.464,0,.386,.264,.14,8);ball(g,gold,0,3.66,0,.099)
}
export function bench(p,x,z,r=0){
 let g=group(p,x,0,z,r);shadow(g,0,.02,0,2.5,1.1)
 for(let i of [-1,1]){box(g,dark,.76*i,.215,0,.091,.405,.554);box(g,dark,.76*i,.606,-.216,.1,.784,.105)}
 for(let i=0;i<3;i++)box(g,0xe48735,0,.454,i*.2-.219,2.018,.089,.174,.035)
 for(let i=0;i<2;i++)box(g,0xe79037,0,.716+i*.213,-.227,2.046,.18,.091,.026)
}
export function shop(p,x,z,rot,id,title,theme=0,snow=false,s=1){
 let g=group(p,x,0,z,rot,s),wall=[0xffbd77,0x66cabe,0xffa898,0xf6ca59,0x81b5ea][id],accent=[0xe84830,0x008e82,0xb33653,0xda6b19,0x3462c4][id]
 if(theme===2){wall=id%2?0xad99fe:0x9698df;accent=0x5c349a}
 if(theme===1){wall=id%2?0xfe85ad:0xffda42;accent=id%2?0xb22458:0xe45530}
 let trim=0xffedc5,frame=id===0?0x914229:accent
 shadow(g,0,.012,-.395,7.6,3.37)
 box(g,wall,0,2,-1.9,5.55,4,3.8,.114)
 for(let i of [-1,1]){
 box(g,trim,2.617*i,2,0,.267,4,.233,.041)
 for(let k=0;k<5;k++)box(g,0xd77649,i*2.614,.24+k*.683,.118,.283,.176,.047)
 }
 box(g,accent,0,4.075,-1.84,5.89,.375,4.208,.093)
 box(g,trim,0,4.278,-1.84,6.018,.176,4.229,.056)
 box(g,snow?0xf4fdff:id%2?0x54818d:0xb95336,0,4.375,-1.84,5.718,.144,3.95,.06)
 for(let i=-3;i<=3;i++)box(g,snow?0xffffff:accent,i*.793,4.463,-1.84,.067,.075,3.86,.021)
 box(g,0xa85033,1.891,4.732,-2.3,.65,1.04,.67,.044);box(g,cream,1.891,5.211,-2.3,.833,.22,.806,.031)
 box(g,accent,0,.25,.06,5.214,.493,.215)
 box(g,trim,0,.081,.218,5.34,.158,.584,.036)
 box(g,frame,1.283,1.305,.098,1.377,2.585,.187,.047)
 box(g,glass,1.283,1.65,.199,1.062,1.589,.041)
 box(g,trim,1.283,.483,.194,1,.407,.062)
 for(let i of [0,1])box(g,frame,1.28,1.47+i*.513,.26,1.126,.069,.052)
 ball(g,gold,.854,1.158,.281,.079)
 box(g,trim,-.987,1.419,.09,2.656,1.911,.234,.052)
 box(g,glass,-.987,1.465,.2,2.431,1.627,.058)
 for(let i=0;i<3;i++){
 let X=-1.79+i*.797
 box(g,0x55a0b0,X,1.73,.237,.738,.992,.047)
 box(g,0xffcb6e,X,1.042,.273,.743,.609,.043)
 box(g,0xcceae0,X-.11,1.828,.269,.044,.653,.022).rotation.z=-.44
 for(let j of [-1,1])ball(g,id===0?0xda7320:cream,X+.17*j,.97,.368,.17,.163,.155)
 box(g,frame,X-.38,1.439,.293,.067,1.577,.082)
 }
 box(g,frame,-.984,1.32,.3,2.443,.076,.087)
 box(g,trim,-.981,.729,.293,2.743,.169,.444,.047)
 for(let i=0;i<13;i++){
 let c=i%2===0?accent:trim,X=(i-6)*.381
 box(g,c,X,2.565,.532,.389,.141,1.062,.052).rotation.x=.273
 box(g,c,X,2.319,1.025,.385,.287,.125,.058)
 ball(g,c,X,2.23,1.023,.19,.127,.072)
 }
 box(g,trim,0,3.421,.135,4.686,1.071,.263,.166)
 box(g,accent,0,3.421,.266,4.496,.911,.112,.053)
 label(g,title,'#fff9de',.418,3.399,.338,3.229,.822)
 let sign=group(g,-1.675,3.469,.415)
 tube(sign,trim,0,0,0,.556,.181).rotation.x=Math.PI/2
 if(id===0&&theme===0){
 box(sign,0xc56422,0,-.057,.149,.568,.446,.192,.092)
 for(let i=-1;i<=1;i++)ball(sign,0xd98125,.175*i,.12,.162,.173,.19,.124)
 box(sign,0xffcf6c,0,-.032,.267,.451,.377,.07,.033)
 for(let i=-1;i<=1;i++)ball(sign,0xffcf6c,.14*i,.122,.261,.139,.11,.052)
 }else label(sign,['★','♫','♥','☀','♪'][id],'#733450',0,0,.102,.718,.86)
 if(theme===2)for(let i of [-1,1])tube(g,0x8549bf,i*2.27,5,-2,.923,2,.01,8)
 if(theme===1)for(let i=-1;i<=1;i++)ball(g,[mint,red,gold][i+1],i*.61,4.873,-.78,.405,.59,.43)
 planter(g,-2.213,.789,.89);planter(g,2.241,.815,1.095)
 let board=group(g,.036,0,1.18,-.216,.94)
 for(let i of [-1,1])box(board,brown,i*.347,.503,0,.066,1.006,.088)
 box(board,0xcc733e,0,.624,0,.836,.921,.115,.058)
 box(board,0x174544,0,.624,.065,.706,.772,.039)
 label(board,'OPEN','#fffade',0,.796,.092,.629,.231)
 for(let i=0;i<3;i++)box(board,cream,-.029,.604-i*.129,.093,.45-i*.054,.026,.021)
}
export function fountain(p,x,z,t=0){
 let g=group(p,x,0,z);shadow(g,0,.02,0,4.6,4.6)
 tube(g,0xe9d9b7,0,.209,0,1.451,.407);tube(g,0x29bde7,0,.447,0,1.34,.103)
 ring(g,cream,0,.43,0,1.415,.111).rotation.x=Math.PI/2
 tube(g,0xb0dece,0,.903,0,.358,.937,.719)
 tube(g,cream,0,1.342,0,.486,.279,1.61)
 for(let i=0;i<8;i++){let a=i*.7854;let r=group(g,0,0,0,a)
 ball(r,0x74ebff,0,1.169,.717,.056,.643,.063).rotation.x=-.286
 ball(r,0xc9feff,0,.588,.95,.126,.114,.099)
 }
 ball(g,t===2?0xde89ff:0x79e1ff,0,1.839,0,.14,.493,.142);ball(g,gold,0,2.342,0,.152)
 if(t===1){tube(g,red,0,2.687,0,1.48,.768,.046,10);for(let i=0;i<6;i++)tube(g,gold,Math.sin(i*1.05),1.405,Math.cos(i*1.05),.075,1.89)}
}
export function compact(g){
 let batches=new Map()
 g.updateWorldMatrix(true,true)
 let inv=g.matrixWorld.clone().invert(),m=new T.Matrix4()
 g.traverse(o=>{if(!o.isMesh)return
 let k=o.material.uuid+o.geometry.uuid
 if(!batches.has(k))batches.set(k,[])
 batches.get(k).push(o)})
 for(let set of batches.values()){
 if(set.length<2)continue
 let first=set[0],batch=new T.InstancedMesh(first.geometry,first.material,set.length)
 batch.castShadow=first.castShadow;batch.receiveShadow=true
 set.forEach((o,i)=>{batch.setMatrixAt(i,m.multiplyMatrices(inv,o.matrixWorld));o.removeFromParent()})
 g.add(batch)
 }
}

