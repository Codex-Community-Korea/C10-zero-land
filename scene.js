import {streetBackdrop,daylightSky} from './street-front.js'
import {districtScene,movingBike} from './district-scene.js'
import {trafficPosition} from './round.mjs'
import {streetFurniture,cane} from './landmarks.js'
import {amusement} from './amusement.js'
import {seoulPark} from './seoul.js'

import * as T from 'three'
import {palace} from './palace.js'
import {group,box,tube,ball,ring,tiles,tree,planter,bench,lamp,shop,puppy,avatar,compact,reset,fountain,random,shadow,cream,gold,blue,dark,mint,red,label} from './models.js'
import {places,residents} from './travel.mjs'
import {V,towns} from './world.mjs'
const pi=Math.PI
function bellKeeper(stage){
 const robot=group(stage),navy=0x202b48,coral=0xe4554e,brass=0xffcf54
 // A winding-key automaton with a clock face, striped arms and a flared bell for a coat.
 for(const side of [-1,1]){
 ball(robot,navy,side*.24,.13,.05,.19,.13,.23)
 tube(robot,brass,side*.24,.34,0,.09,.32)
 ball(robot,coral,side*.50,.91,0,.14,.14,.14)
 box(robot,navy,side*.56,.69,.04,.16,.30,.17)
 ball(robot,brass,side*.56,.51,.07,.14)
 ring(robot,brass,side*.14,1.24,-.41,.13,.046)
 }
 tube(robot,navy,0,.65,0,.47,.31,.72)
 tube(robot,coral,0,.92,0,.38,.43,.76)
 tube(robot,brass,0,.56,0,.49,.08,.99)
 box(robot,navy,0,1.41,0,.68,.51,.49,.09)
 box(robot,0xf6edbd,0,1.43,.254,.54,.30,.035,.04)
 for(const x of [-.13,.13])box(robot,navy,x,1.44,.28,.064,.12,.025)
 tube(robot,brass,0,1.77,0,.28,.22,.48)
 ball(robot,brass,0,1.92,0,.08)
 label(robot,'술래','#fff4af',0,.94,.37,.56,.22)
 return robot
}
function guideDogModel(stage){
 const dog=group(stage,0,0,0,0,.86),coat=0xeee3bd,shade=0xcab98e,vest=0xffcc19,strap=0x35312e
 ball(dog,coat,0,.67,-.05,.285,.32,.61);ball(dog,coat,0,.85,.35,.24,.34,.23)
 for(const x of [-.18,.18])for(const z of [-.43,.30]){
 ball(dog,coat,x,.35,z,.105,.32,.11);ball(dog,shade,x,.102,z+.04,.10,.095,.14)}
 ball(dog,coat,0,1.12,.47,.245,.225,.27);ball(dog,coat,0,1.055,.71,.166,.13,.206)
 ball(dog,strap,0,1.09,.878,.11,.075,.066)
 for(const x of [-1,1]){ball(dog,shade,x*.221,1.046,.41,.086,.203,.12);ball(dog,strap,x*.146,1.17,.663,.033)}
 const tail=ball(dog,coat,0,.66,-.80,.084,.085,.31);tail.rotation.x=-.23
 ball(dog,vest,0,.71,-.09,.313,.319,.44)
 for(const z of [-.36,.16])ball(dog,strap,0,.716,z,.318,.317,.049)
 // Two rigid side arms and a transverse grip form the open rectangular harness.
 for(const x of [-.255,.255]){const arm=box(dog,0x454a47,x,1.038,-.28,.055,.055,.85);arm.rotation.x=.43}
 box(dog,0xe0e1d8,0,1.216,-.659,.565,.073,.075)
 return dog
}
function lane(g,z){
 tiles(g,'road',0,-.124,z+2.15,76,4.3)
 for(let i=-22;i<=22;i++){
 box(g,0xe6dbca,i*1.148,.004,z-.068,1.138,.192,.283,.028)
 box(g,0xe6dbca,i*1.148,.004,z+4.398,1.138,.192,.283,.028)
 if(i<2||i>3)box(g,0xffda4c,i*2,-.112,z+2.24,1.122,.013,.055)
 }
 for(let i=0;i<8;i++)box(g,0xfff5d6,4.73,-.112,z+.352+i*.523,2.182,.017,.302)
}
function fence(p,x,z,n){
 let g=group(p,x,0,z)
 for(let i=0;i<=n;i++){tube(g,0x156768,i*.484,.408,0,.058,.803);ball(g,0x2b9694,i*.484,.832,0,.079)}
 for(let i of [.26,.708])box(g,0x287a76,n*.242,i,0,n*.484,.068,.071)
}
function cover(stage){
 let g=group(stage)
 tiles(g,'walk',0,0,-6,60,19.5);lane(g,3.75)
 tiles(g,'grass',0,-.039,15,60,13.75)
 for(let i=-13;i<12;i++){
 if(i===4||i===5)continue
 box(g,gold,i+.452,.024,3.078,.985,.05,.461,.016)
 for(let j of [-1,0,1])box(g,0xffd124,i+.452,.061,j*.124+3.078,.921,.037,.074,.016)
 }
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(g,gold,4.026+i*.5,.027,3.343-j*.5,.484,.061,.48,.027)
 shop(g,1.16,-2.04,0,0,'햇살빵집')
 shop(g,7.32,-2.42,0,1,'피아노 교실')
 shop(g,-6.28,-2.89,0,2,'꽃과 나무')
 for(let i=-4;i<5;i++){tree(g,i*3,-7.2,1.52);tree(g,i*3+1,-10,1.86)}
 tree(g,-2.43,-.8,1.25);tree(g,9.486,-.384,1.15)
 tree(g,6.966,.388,1.164)
 bench(g,6.862,1.367,-.14);lamp(g,5.305,-.483)
 tree(g,-.67,2.029,.939)
 fence(g,-2,2.73,7)
 for(let i=0;i<5;i++)planter(g,-.535+i*.524,2.532,.768)
 lamp(g,1.064,2.564)
 planter(g,4.838,-.094,1.12)
 for(let i of [0,1,4,5])tree(g,-1+i*3.2,9.373,.88)
 fence(g,6.68,2.731,8)
 compact(g)
 const a=avatar(stage,0,2.964,1.325,.148,1.22)
 const dog=puppy(stage,4.752,1.691,-.315,1.1)
 return {a,dog}
}
function neighborhood(stage,game){
 let {t,q,map}=game,place=places[game.location]||towns[t],{L,R,D,marks}=place,snow=q===1
 let g=group(stage)
 let motion
 if(place.id===0)palace(g,game,place)
 else if(place.id===1||place.id===2)motion=seoulPark(g,place,game)
 else if(place.id>=3&&place.id<=5)motion=amusement(g,place,game)
 else{tiles(g,snow?'snow':'grass',0,-.037,-18.5,92,53);tiles(g,snow?'snow':'grass',0,-.037,28.25,92,31.5)}
 if(map.buildings)streetBackdrop(g,place)
 const swimmers=map.buildings?districtScene(g,map,place):[]
 for(let e of map.roads){
 const {A,B,ground}=e,w=Math.abs(A.x-B.x),d=Math.abs(A.z-B.z),x=(A.x+B.x)/2,z=(A.z+B.z)/2
 const y=ground==='나무 데크'?.024:(ground==='자갈길'||ground==='회색 보도')?.01:0
 tiles(g,snow?'snow':ground==='나무 데크'?'wood':(ground==='자갈길'||ground==='회색 보도')?'road':ground==='잔디길'?(place.id===0?'moss':'grass'):place.id===0?'granite':'walk',x,y+(d?.004:0),z,w+3.32,d+3.32)
 const span=Math.max(.1,Math.max(w,d)-1.5)
 for(const side of [-1,1])box(g,cream,x+(d?1.57*side:0),.035,z+(w?1.57*side:0),w?span:.10,.065,d?span:.10)
 box(g,gold,x,.043,z,w?span:.27,.026,d?span:.27)
 for(const offset of [-.072,.072])box(g,0xffdd52,x+(d?offset:0),.064,z+(w?offset:0),w?span:.035,.023,d?span:.035)
 }
 for(const sign of map.signs||[])streetFurniture(g,place.id,sign)
 if(place.id===1){
 const x=place.R+3;box(g,0x9c6862,x,.025,-D/2,2.98,.025,D)
 for(let z=-.5;z>-D;z-=1.6)box(g,0xffdfad,x-.72,.045,z,.08,.02,.8)
 }
 for(let n of Object.values(map.nodes)){
 box(g,gold,n.x,.058,n.z,.892,.045,.892,.024)
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)tube(g,0xffd931,n.x+i*.156,.088,n.z+j*.156,.045,.026,1,8)
 }
 if(place.id<=5){compact(g);const moving=[motion,...swimmers].filter(Boolean);for(const m of moving)g.add(m.object);return {update(t){for(const m of moving)m.update(t)}}}

 lane(g,8);tiles(g,'walk',0,0,6.7,56,2.59)
 for(let k=-2;k<=2;k++)shop(g,k*6,15.411,pi,(k+2)%5,['약국','이발소','소리책방','마켓','꽃집'][k+2],t,snow)
 shop(g,-L-2.088,0,pi/2,0,marks[0],t,snow,.91)
 shop(g,-L-2.156,-D/2,pi/2,4,'똑똑 노크 집',t,snow,.78)
 shop(g,-L,-D-2.181,0,1,marks[2],t,snow,.858)
 shop(g,0,-D-2.17,0,3,q===0?'보호자의 집':'방울 초인종 집',t,snow,.817)
 fountain(g,R+2.71,0,t)
 bench(g,R+1.723,-D,-pi/2);lamp(g,R+1.886,-D+3.2)
 for(let i=0;i<4;i++)tree(g,R+3.372,-D+.27*i*D,1+random()*.27,snow)
 if(q!==2){
 if(!map.nodes.court){
 for(let i=-L+2.9;i<R-2.2;i+=2.27){
 tree(g,i,-D+3.65,.848+random()*.26,snow)
 if(i>1)tree(g,i,-3.12,.786,snow)
 }
 fence(g,-L+1.812,-1.871,Math.max(1,Math.floor((R+L-3.731)/.484)))
 }
 bench(g,2.38,-1.751)
 box(g,0x17738e,-2.108,1.684,5.876,.128,3.38,.146)
 box(g,blue,-2.108,2.875,5.876,1.516,.737,.173,.071)
 label(g,marks[3],'white',-2.108,2.824,5.984,1.416,.48)
 bench(g,-2.406,4.742,pi/2)
 for(const r of residents(place))avatar(g,[1,2,0,3][r.kind],r.x,r.z,.462,.701)
 }
 for(let i of [-L-1.6,R+.4]){
 lamp(g,i,1.528);planter(g,i,1.032)
 }
 for(let i=-8;i<9;i++){
 let a=i*3.014
 tree(g,a,-D-7.743,1.2+random()*.67,snow)
 tree(g,R+6.693,a,1.26,snow)
 if(Math.abs(a)>3)tree(g,a,4,1.01,snow)
 }
 for(let i of [1,-1]){
 lamp(g,1.521*i,3.15)
 for(let j=0;j<4;j++)planter(g,i*(1.824+.72*j),1.929,.8)
 }
 if(q===2)for(let i of [-D*.25,-D*.75])for(let j of [-L/2,R/2]){tree(g,j,i,.779);planter(g,j+1,i)}
 
 // Low planting and flower beds keep the centre of each crossing readable.
 function bed(x,z,count){
 for(let i=0;i<count;i++){
 let a=x+i*.648
 ball(g,snow?0xe1f2ff:i%2?0x488d42:0x6bac35,a,.283,z,.448,.364,.382)
 for(let j=0;j<3;j++){
 let b=a+random()*.45-.21,c=z+random()*.273-.029
 ball(g,[0xff637b,0xffbe10,0xfff6c6][j],b,.583,c,.084,.101,.085)
 }
 }
 }
 if(q!==2){
 if(!map.nodes.court)bed(-L+2.18,-2.35,Math.max(1,Math.floor((L+R-4.1)/.65)))
 if(!map.nodes.court)bed(-L+2.17,-D+2.17,Math.max(1,Math.floor((L+R-4.1)/.65)))
 if(D>=12&&!map.nodes.court){
 shop(g,(R-L)*.5,-D*.415,0,2,t===0?'초록 도서관':t===1?'풍선 가게':'달빛 서재',t,snow,.806)
 }
 }
 bed(3.1,-D-2.17,Math.max(2,R-5));bed(R+1.94,-D-2,4)
 for(let j=0;j<100;j++){
 let x=random()*25-9,z=random()*22-17
 if(map.roads.some(({A,B})=>x>Math.min(A.x,B.x)-1.92&&x<Math.max(A.x,B.x)+1.92&&z>Math.min(A.z,B.z)-1.92&&z<Math.max(A.z,B.z)+1.92))continue
 for(let i=0;i<3;i++)ball(g,i===0?0xffd140:i===1?0xffffff:0x69af3e,x+i*.123,.064,z+random()*.122,.067,.109,.072)
 }
 for(let i=-5;i<=5;i++){
 let x=i*5.68
 if(i>1||i<-1)shop(g,x,-D-8.16,0,(i+6)%5,['꽃집','우체국','카페','약국','시장'][(i+6)%5],t,snow,1.14)
 let cl=group(g,x*2.7,7.51+random()*2.1,-D-11.58)
 for(let j=0;j<4;j++)ball(cl,0xffffff,j*1.517,random()*.53,0,1.936,1.124,1.25)
 }
 for(let x of [-6,1.41,11]){
 let car=group(g,x,-.117,x>0?9.269:11.119,x>0?pi*.5:-pi*.5)
 let c=x===-6?0xed4a37:x===11?blue:gold
 shadow(car,0,.014,0,2.866,4.14)
 box(car,c,0,.55,0,1.633,.712,3.22,.236)
 box(car,0x335875,0,1.068,-.174,1.419,.829,2.05,.177)
 box(car,c,0,1.47,-.176,1.505,.167,2.142,.077)
 for(let i of [-1,1]){
 for(let j of [-1,1]){
 tube(car,dark,.765*i,.358,j*1.065,.329,.228).rotation.z=pi/2
 tube(car,cream,.877*i,.358,j*1.065,.145,.053).rotation.z=pi/2
 }
 box(car,c,.714*i,1.123,-.161,.071,.595,.107)
 ball(car,0xffedab,.489*i,.676,1.556,.187,.143,.072)
 }
 }
 const landmark=group(g,R+3.4,0,-D*.52)
 if(place.id===0){
 for(const x of [-2,2])tube(landmark,0xb44234,x,1.8,0,.22,3.6)
 for(let k=0;k<4;k++)box(landmark,k%2?0x263d4e:0x32635a,0,3.65+k*.24,0,5.8-k*.71,.33,3-k*.46,.13)
 }else if(place.id===1){
 tube(landmark,0x9b663f,0,.25,0,2,.5);for(const x of [-1.3,1.3]){
 box(landmark,dark,x,1.05,0,.72,1.15,.6,.1);ball(landmark,0x4b6075,x,.99,.31,.25,.25,.07)}
 }else if(place.id===2){
 for(let k=0;k<12;k++)box(landmark,0xb95536,k%4*.69,Math.floor(k/4)*.34,0,.67,.33,.46)
 tube(landmark,0x763e32,1,2.7,-1,.49,5.4)
 }else if(place.id===3){
 for(let i=0;i<8;i++)planter(landmark,Math.cos(i)*1.5,Math.sin(i)*1.5,1.1)
 }else if(place.id===4){
 for(let k=0;k<3;k++){box(landmark,[red,gold,mint][k],0,.7,k*1.6,1.45,1.03,1.5,.2);box(landmark,blue,0,1.35,k*1.6,1.55,.25,1.6,.1)}
 }else if(place.id===5){
 puppy(landmark,0,0,.55,1.4);fence(landmark,-2,1.4,8)
 }else if(place.id===6){
 for(let k=0;k<7;k++){let x=Math.cos(k)*1.5,z=Math.sin(k)*1.5;tube(landmark,cream,x,.42,z,.14,.84);ball(landmark,k%2?0xf190ff:0x71eecc,x,.84,z,.53,.29,.53)}
 }
 if(game.night)for(let i=-2;i<=2;i++)box(g,0xffdf83,i*6,1.7,15.28,1.12,.8,.2,.08)
 compact(g)
 return g
}
export class View{
 constructor(canvas){
 this.canvas=canvas
 try{this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}catch{return}
 let r=this.renderer;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false
 this.scene=new T.Scene()
 this.scene.background=new T.Color(0xb7e6ff)
 let sky=this.sky=new T.HemisphereLight(0xfff8f1,0xffdfed,1.776)
 this.sun=new T.DirectionalLight(0xfff1cc,2.246)
 let s=this.sun;s.castShadow=true;s.shadow.mapSize.set(2048,2048)
 Object.assign(s.shadow.camera,{near:.5,far:80,left:-15,right:15,top:15,bottom:-15})
 s.shadow.camera.updateProjectionMatrix()
 s.shadow.bias=-.00016;s.shadow.normalBias=.027;s.position.set(-9,18,8)
 this.scene.add(sky,s,s.target,new T.HemisphereLight(0xe6f5ff,0x9586b1,.315))
 this.ortho=new T.OrthographicCamera(-1,1,1,-1,.05,115)
 this.eye=new T.PerspectiveCamera(71,1,.057,80)
 this.mode='title';this.stage=new T.Group();this.scene.add(this.stage)
 reset();this.hero=cover(this.stage);this.cover=this.stage
 window.addEventListener('resize',()=>this.draw())
 this.draw()
 }
 set(mode,game,opt){
 if(!this.renderer)return
 this.mode=mode;this.game=game;this.opt=opt
 this.scene.remove(this.stage)
 if(this.stage!==this.cover)this.stage.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
 this.stage=mode==='title'?this.cover:new T.Group();this.scene.add(this.stage)
 reset()
 if(mode==='choose'){
 this.scene.background=new T.Color(0x112549)
 tube(this.stage,0x1c627d,0,-.144,0,1.318,.27)
 tube(this.stage,0x63dbc5,0,-.012,0,1.29,.055)
 this.a=avatar(this.stage,opt.who,0,0,-.3,1.12)
 if(opt.cane){const stick=cane(this.stage);stick.position.set(.39,1.14,-.1)}
 }else this.scene.background=new T.Color(game?.q===1?0xc3e3fc:0xa5ddfe)
 const outdoors=mode==='game'||mode==='preview'
 if(outdoors){
 if(!game.night)this.scene.background=daylightSky()
 this.landmarkMotion=neighborhood(this.stage,game)
 this.a=avatar(this.stage,opt.who,0,0,0,.716)
 this.hazards=(game.traffic||[]).map(h=>{
 if(h.kind===0)return movingBike(this.stage)
 const obj=group(this.stage)
 ball(obj,0xe97834,0,.48,0,.48);ring(obj,0xffdf88,0,.48,0,.46,.034)
 return obj})
 this.serviceDog=guideDogModel(this.stage)
 this.whiteCane=cane(this.stage)
 this.crates=(game.boxes||[]).map(b=>{const item=group(this.stage,b.x,.06,b.z)
 box(item,0x145c6e,0,.32,0,.69,.61,.58,.08);box(item,0xf9d244,0,.64,0,.75,.13,.65,.05)
 box(item,0xf5d85b,0,.35,.30,.15,.54,.04);ring(item,0x233849,0,.81,0,.13,.035);return item})
 this.dog=puppy(this.stage,0,0,0,.608)
 this.hunter=bellKeeper(this.stage)
 this.pointer=group(this.stage)
 tube(this.pointer,0x102449,0,.132,0,.657,.044)
 tube(this.pointer,0xffec37,0,.168,0,.556,.044)
 for(let [z,r,c] of [[-1.45,.59,0x071538],[-1.45,.423,0xfff832]]){let arrow=tube(this.pointer,c,0,c===0x071538?.149:.203,z,r,.048,1,3);arrow.rotation.y=pi}
 this.snow=group(this.stage)
 if(game.q===1){let a=[];for(let j=0;j<1240;j++)a.push(random()*34-12,random()*10,random()*34-23)
 let cloud=new T.BufferGeometry();cloud.setAttribute('position',new T.Float32BufferAttribute(a,3))
 this.snow.add(new T.Points(cloud,new T.PointsMaterial({color:0xffffff,size:.066})))}
 }
 const darkHour=outdoors&&game?.night;this.sky.color.setHex(darkHour?0x88a3d2:0xfff8f1);this.sky.groundColor.setHex(darkHour?0x373449:0xffdfed);this.sky.intensity=darkHour?.53:1.776;this.sun.intensity=darkHour?.58:2.246;this.sun.color.setHex(outdoors&&game?.night?0xa5b8ff:0xfff1cc);if(outdoors&&game.night)this.scene.background.setHex(0x293654)
 this.draw()
 }
 seesItem(index){
 const mesh=this.crates?.[index],cam=this.lastCamera,g=this.game
 if(!mesh||!cam||!mesh.visible)return false
 const point=mesh.position.clone();point.y+=.55
 const projected=point.clone().project(cam)
 if(Math.abs(projected.x)>.98||Math.abs(projected.y)>.98||Math.abs(projected.z)>1)return false
 if(cam===this.eye){
 const delta=point.clone().sub(cam.position)
 const ray=new T.Raycaster(cam.position,delta.clone().normalize(),.08,delta.length()-.45)
 const hit=ray.intersectObjects(this.stage.children,true).find(h=>{let m=h.object;while(m){if(!m.visible||m===mesh||m===this.a||m===this.whiteCane)return false;m=m.parent}return true})
 if(hit)return false
 }
 return true
 }
 draw(){
 if(!this.renderer)return
 const w=this.canvas.clientWidth,h=this.canvas.clientHeight
 if(!w||!h)return
 let aspect=w/h,cam=this.ortho,H=9.695,at=new T.Vector3(),pos=new T.Vector3(6,11,20),g=this.game
 this.scene.fog=null
 if(this.mode==='title'){
 H=(aspect<=1||w<=860)?Math.min(21.5,10/aspect):Math.min(14.4,Math.max(8.77,16.5/aspect))
 at.set((aspect<=1||w<=860)?2.897:0,(aspect<=1||w<=860)?-4.16:1.183,.417)
 pos.set(6.3,12.68,20)
 }else if(this.mode==='choose'){
 H=4.192;at.set(0,1.457,0);pos.set(0,3.21,18)
 }else{
 let {p,hunter,found,map,q}=g,{cam:view}=this.opt
 if(this.mode==='preview')view=0
 let [x,z]=V[p.dir]
 at.set(p.x,.63,p.z);pos.set(2.36,18,13)
 this.a.position.set(p.x,.202,p.z);this.a.rotation.y=-p.dir*pi/2+pi
 const hand=this.whiteCane
 hand.visible=!!this.opt.cane
 hand.position.set(p.x-z*.29+x*(view?.32:0),view?1.04:.83,p.z+x*.29+z*(view?.32:0))
 hand.rotation.y=Math.PI-p.dir*Math.PI/2+(p.steps%2?-Math.PI/4:Math.PI/4)
 this.hazards.forEach((mesh,i)=>{const h=trafficPosition(g.traffic[i],g.elapsed)
 mesh.visible=h.active;mesh.position.set(h.x,.09+(i===1&&h.moving?.30*Math.abs(Math.sin(g.elapsed*5)):0),h.z);mesh.rotation.y=-h.angle;if(i===1)mesh.rotation.z=g.elapsed*3.1})
 this.serviceDog.visible=g.guideTime>0
 this.serviceDog.position.set(p.x+x*.76-z*.43,.10,p.z+z*.76+x*.43)
 this.serviceDog.rotation.y=this.a.rotation.y
 this.crates.forEach((mesh,i)=>mesh.visible=!g.boxes[i].used)
 this.pointer.position.set(p.x,0,p.z);this.pointer.rotation.y=-p.dir*pi/2
 this.pointer.visible=this.a.visible=!view
 const hiding=map.nodes[g.dogNode]||map.nodes.tree
 this.dog.visible=q===0&&(found||Math.hypot(p.x-hiding.x,p.z-hiding.z)<3.1)
 this.dog.position.set(found?p.x-z*.81:hiding.x,.087,found?p.z+x*.81:hiding.z)
 this.hunter.visible=!!hunter
 if(hunter){this.hunter.position.set(hunter.x,.125,hunter.z);this.hunter.rotation.y=pi-hunter.dir*pi/2}
 if(view){
 cam=this.eye;cam.aspect=aspect
 cam.position.set(p.x,1.554+(this.opt.shake?(p.steps%2)*.039:0),p.z)
 cam.lookAt(p.x+x,1.464,p.z+z)
 this.scene.fog=new T.FogExp2(g.night?0x222f49:0xccecff,g.location===4?.014:.011)
 }else{
 H=aspect<.85?13.8:10.778;at.x+=x*1.79;at.z+=z*1.79
 if(g.location===0){H=aspect<.95?35:29;at.set(p.x*.42,3.6,p.z*.35-12.5);pos.set(6,18,32)}
 if(g.location>=3&&g.location<=5){H=Math.max(26,25/aspect);at.set(p.x*.32,2.8,p.z*.32-11);pos.set(6,17,31)}
 if(g.location===3){H=Math.max(29,26/aspect);at.set(p.x*.34,3.5,p.z*.33-12);pos.set(5,15,34)}
 if(g.location===4){H=Math.max(33,30/aspect);at.set(p.x*.32,4.2,p.z*.32-12)}
 if(g.location===1||g.location===2){
 const tower=g.location===2;H=tower?38:37
 if(aspect<.9)H=Math.max(H,26/aspect)
 at.set(p.x*.38,tower?8:4.8,p.z*.26-(tower?16:22));pos.set(6,tower?17:13,42)
 }
 if(p.z>7){const blend=Math.min(1,(p.z-7)/6);at.z+=(p.z-2-at.z)*blend;at.x+=(p.x*.7-at.x)*blend;H=H*(1-blend)+Math.max(19,22/aspect)*blend}
 this.scene.fog=new T.Fog(g.night?0x222f49:0xd8eeff,g.location<=5?55:29,g.location<=5?109:52)
 }
 this.landmarkMotion?.update?.(this.opt.motion?performance.now()/1000:0)
 this.snow.position.y=this.opt.motion?-((performance.now()/901)%3):0
 }
 if(cam===this.ortho){Object.assign(cam,{left:-H*aspect/2,right:H*aspect/2,top:H/2,bottom:-H/2})
 cam.position.copy(at).add(pos);cam.lookAt(at)}
 this.lastCamera=cam;cam.updateProjectionMatrix()
 this.sun.position.copy(at).add(new T.Vector3(-9,18,8));this.sun.target.position.copy(at)
 let r=this.renderer,ratio=Math.min(window.devicePixelRatio||1,1.65,2100/w)
 if(this.size!==w+':'+h){r.setPixelRatio(ratio);r.setSize(w,h,false);this.size=w+':'+h}
 r.shadowMap.needsUpdate=true;r.render(this.scene,cam)
 }
}

