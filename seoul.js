import {group,box,tube,ball,label,bench,tree,tiles,avatar,lamp,random} from './models.js'
import {riverfront} from './scenery-detail.js'
import {residents} from './travel.mjs'

function skyline(g,z){
 for(let i=-10;i<=10;i++){
  const x=i*4.3,h=3+8*random(),w=2+random()*1.5
  box(g,[0xbbbdb6,0x9aaeb6,0xabbac0][(i+12)%3],x,h/2,z,w,h,3)
  for(let y=1;y<h-.5;y+=1.1)box(g,0x6f919f,x,y,z+1.52,w*.81,.4,.05)
 }
}
function sign(g,x,z,name){
 box(g,0x564c46,x,.68,z,.13,1.37,.13)
 box(g,0x224947,x,1.31,z,1.96,.54,.14)
 label(g,name,'#fff5cb',x,1.31,z+.08,1.8,.4)
}
function river(g,p){
 const bank=-p.D-6
 tiles(g,'moss',0,-.14,bank+25,110,50)
 box(g,0x378baf,0,-.48,bank-14,112,.48,28)
 for(let i=0;i<260;i++)box(g,i%3?0x67acca:0x99ced6,(random()-.5)*108,-.227,bank-random()*27,.3+random()*1.5,.018,.05+random()*.09)
 for(let j=0;j<4;j++)box(g,0xb8ada0,0,-.18-j*.12,bank-j*.38,100,.27,.85)
 skyline(g,bank-37);riverfront(g,bank)
 // A multi-span river crossing angles away from the near bank.
 const bridge=group(g,-14,0,bank-14,-.36)
 box(bridge,0x5d7280,0,2.34,0,2.5,.36,35)
 for(let i=-3;i<=3;i++){
  box(bridge,0xb9bbb8,0,.92,i*5,1.36,2.98,.65,.12)
  box(bridge,0x8d9898,0,2.05,i*5,2.5,.36,1)
 }
 for(let side of [-1,1]){
  box(bridge,0x98b1ba,side*1.18,2.8,0,.09,.12,35)
  for(let z=-17;z<=17;z+=1.4)box(bridge,0x899eaa,side*1.18,2.62,z,.08,.48,.08)
 }
 for(let i=-6;i<=6;i++){
  const x=i*4.8
  tube(g,0x586263,x,.43,bank+.7,.09,.95)
  box(g,0x738584,x+2.4,.83,bank+.7,4.8,.09,.09)
  if(i%2===0)bench(g,x,bank+2.1,Math.PI)
 }
 for(let i=0;i<8;i++)tree(g,-p.L-4-(i%2)*1.8,3+i*3.4,1.18)
 const ferry=group(g,1,-.22,bank-7)
 ball(ferry,0x174b6a,0,.23,0,2.5,.43,.8)
 box(ferry,0xffecce,0,.64,0,3.65,.62,1.35,.16)
 for(let i=-2;i<=2;i++)box(ferry,0x315a6c,i*.57,.73,.69,.43,.34,.04)
 box(ferry,0xc75640,0,1.04,0,3.7,.13,1.45,.05)
 return {object:ferry,update(t){ferry.position.x=3+6*Math.sin(t*.12);ferry.position.y=-.22+.04*Math.sin(t*2)}}
}
function mountain(g,p){
 const z=-p.D-7
 tiles(g,'moss',0,-.15,-2,110,95)
 skyline(g,z-24)
 ball(g,0x74935e,0,-.48,z-2,14,4.1,6.9)
 for(let i=0;i<44;i++){
  const x=(random()-.5)*52,depth=z-5-random()*9
  tree(g,x,depth,.85+random()*.9)
 }
 const tower=group(g,0,3.25,z-2)
 tube(tower,0xc9c5b6,0,.45,0,2.3,.9,.95)
 tube(tower,0xe0ddd2,0,5,0,.88,9.6,.57)
 tube(tower,0x98999a,0,9.91,0,.85,1.45,2.5)
 tube(tower,0x486777,0,10.99,0,2.15,.86,1)
 for(let i=0;i<28;i++){
  let a=i*2*Math.PI/28
  box(tower,0xd6d6cb,2.15*Math.sin(a),11,2.15*Math.cos(a),.06,.86,.06)
 }
 for(let y of [10.53,11.47,11.85])tube(tower,0xe3dccb,0,y,0,2.23,.17)
 tube(tower,0xc6bbb0,0,11.7,0,2.1,.4,.9)
 tube(tower,0xd2d3ca,0,13.1,0,.55,2.6,.67)
 for(let i=0;i<8;i++)tube(tower,i%2?0xf1e5d1:0xbf564a,0,14.65+i*.57,0,.31-i*.028,.59,.94)
 const cx=-10
 for(let i=0;i<2;i++){
  const x=cx-4+i*8
  box(g,0x6f786f,x,2.03,z+4,.31,4.3,.33)
 }
 box(g,0x434f54,cx,4.15,z+4,10.8,.06,.06)
 const car=group(g,cx,3.15,z+4)
 box(car,0xb33831,0,0,0,1.85,.89,.95,.12);box(car,0x385869,0,.15,.48,1.56,.41,.04)
 box(car,0xeee5d0,0,.49,0,1.95,.12,1.04);box(car,0x515c60,0,.76,0,.09,.52,.09)
 for(let side of [-1,1])for(let j=0;j<7;j++)tree(g,side*(p.R+3+random()*2),5-j*3.5,.97+random()*.45)
 return {object:car,update(t){car.position.x=cx+3.7*Math.sin(t*.23)}}
}
export function seoulPark(g,place,game){
 const motion=place.id===1?river(g,place):mountain(g,place)
 bench(g,place.R+1.7,-place.D+1.35,-Math.PI/2)
 lamp(g,-place.L-1.7,1.1);lamp(g,place.R+1.7,1.1)
 sign(g,-place.L-1.8,-place.D,place.marks[2])
 for(const r of residents(place))avatar(g,[1,2,0,3][r.kind],r.x,r.z,.46,.7)
 // Keep moving parts outside the static instancing pass.
 motion.object.removeFromParent()
 return motion
}
