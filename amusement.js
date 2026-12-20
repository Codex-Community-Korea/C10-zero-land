import {group,box,tube,ball,ring,tree,lamp,bench,tiles,avatar,label} from './models.js'
import {gardenCourt} from './garden-court.js'
import {atrium} from './scenery-detail.js'
import {residents} from './travel.mjs'
const tau=Math.PI*2
function sign(g,x,z,name){
 box(g,0x624529,x,.82,z,.18,1.64,.18)
 box(g,0x193f46,x,1.55,z,2.5,.65,.18,.08)
 label(g,name,'#fff6d7',x,1.55,z+.1,2.3,.46)
}
function flower(g,x,z,i){
 const c=[0xf36171,0xffba31,0xd787ec,0xffecd0][i%4]
 tube(g,0x527347,x,.3,z,.038,.6)
 for(let j=0;j<5;j++){const a=j*tau/5;ball(g,c,x+.13*Math.cos(a),.65,z+.13*Math.sin(a),.15,.12,.15)}
 ball(g,0xf7c548,x,.76,z,.095)
}
function garden(g,p){
 const {hill,back}=gardenCourt(g,p)
 const z=-p.D-6
 // A glasshouse with arched ribs, a long ridge, and a planted central aisle.
 box(g,0xafcfba,0,1.45,z,10.5,2.9,4,.15)
 for(let i=-5;i<=5;i++){
 box(g,0x366b63,i,1.45,z+2,.1,2.9,.12)
 const arch=ring(g,0x517c72,0,2.75,z,2,.075)
 arch.rotation.y=Math.PI/2;arch.position.x=i
 }
 for(let i=-3;i<=3;i++){
 const a=i*Math.PI/7
 box(g,0x8cbbb3,0,2.85+1.8*Math.cos(a),z+1.8*Math.sin(a),10.4,.39,.85).rotation.x=-a
 }
 box(g,0x376556,0,1.2,z+2.1,1.7,2.4,.16)
 for(let side of [-1,1])for(let i=0;i<2;i++){
 const x=side*(p.R+8.6),bz=-i*5.5
 tube(g,0xa97b60,x,.18,bz,1.73,.36,1,16)
 tube(g,0x745b45,x,.37,bz,1.61,.07)
 for(let j=0;j<10;j++){const a=j*tau/10;flower(g,x+1.13*Math.cos(a),bz+1.13*Math.sin(a),i+j)}
 }
 for(let side of [-1,1]){
 const cx=side<0?-p.L*.52:p.R*.52,cz=-p.D*.27
 box(g,0xad8a63,cx,.12,cz,1.75,.24,1.64,.15)
 for(let i=0;i<7;i++){const a=i*tau/7;flower(g,cx+.58*Math.cos(a),cz+.55*Math.sin(a),i)}
 }
 const x=-p.L-2.9
 tube(g,0xf3dfbc,x,1.85,0,.17,3.7)
 const wheel=group(g,x,3.65,.15)
 for(let i=0;i<6;i++){const arm=group(wheel,0,0,0);arm.rotation.z=i*tau/6;box(arm,[0xe77352,0x60b6a8,0xf6bd49][i%3],.24,.65,0,.52,1.12,.1,.08)}
 ball(wheel,0xffe098,0,0,.11,.22)
 const moving=group(g);moving.add(wheel)
 const train=group(moving)
 for(let j=0;j<3;j++){box(train,[0xa53b41,0xe89e42,0x3b8587][j],j*.62,.24,0,.59,.39,.52,.06);ball(train,0xf1ce9a,j*.62,.54,0,.12)}
 return {object:moving,update(t){wheel.rotation.z=t*.65;const x=20*Math.sin(t*.14);train.position.set(x,hill(x)+3,back-9.2);train.rotation.z=Math.atan(hill(x+.5)-hill(x-.5))}}
}
function pavilion(g,p){
 const z=-p.D-5
 for(let side of [-1,1]){
 const x=side*(p.R+4.8)
 box(g,0xb73c53,x,4,-4,.52,8,.6)
 box(g,0xf4b758,x,7.96,-4,1,.5,1)
 }
 atrium(g,p)
 box(g,0x447c8b,0,3.85,z-7.6,33,7.7,.4)
 for(let i=-5;i<=5;i++){
 const x=i*2.85
 box(g,0xf0ce87,x,5.4,z-7.32,2.48,3.25,.2,.19)
 box(g,0x7abccb,x,5.48,z-7.19,2.12,2.9,.12,.12)
 box(g,0x3d6e80,x,5.45,z-7.1,.1,2.88,.07)
 }
 for(let i=0;i<8;i++){
 let x=-p.L-3.4,z1=4-i*2.15
 box(g,0x81485e,x,1.08,z1,1.02,2.16,1.36,.16)
 box(g,0x72b8b9,x+.53,1.42,z1,.06,.84,.92)
 ball(g,0xf2c44c,x+.61,.91,z1,.13)
 }
 const wheel=group(g,-5,4.6,z)
 for(let s of [-1,1]){
 const leg=box(g,0x315c6d,-5+s*1.25,2.3,z+.08,.31,5.1,.38);leg.rotation.z=s*.47
 }
 for(let r of [3.75,3.45])ring(wheel,0xda6342,0,0,0,r,.13)
 const baskets=[]
 for(let i=0;i<10;i++){
 const a=i*tau/10,x=3.67*Math.sin(a),y=3.67*Math.cos(a)
 box(wheel,0xf5bd4f,x/2,y/2,0,.09,3.7,.12).rotation.z=-a
 const basket=group(wheel,x,y,.25)
 box(basket,[0xe35760,0x51aaaa,0xf3ac37][i%3],0,-.44,0,.77,.6,.66,.12)
 box(basket,0x405963,0,-.14,0,.83,.09,.69)
 baskets.push(basket)
 }
 const x=6
 tube(g,0xc96c6a,x,.27,z,2.5,.52);tube(g,0xf3c376,x,3.2,z,2.9,1,.05)
 for(let j=0;j<7;j++){const a=j*tau/7,px=x+1.85*Math.cos(a),pz=z+1.85*Math.sin(a)
 tube(g,0xd4a858,px,1.65,pz,.07,2.6);ball(g,0xf6e7c8,px,1.26,pz,.49,.27,.22);ball(g,0xf2ddbe,px+.33,1.55,pz,.2,.31,.17)}
 return {object:wheel,update(t){wheel.rotation.z=t*.12;for(const b of baskets)b.rotation.z=-wheel.rotation.z}}
}
function zoo(g,p){
 const z=-p.D-6
 ball(g,0x79bdbe,-5,.04,z,5,.18,2.8)
 for(let i=0;i<12;i++){const a=i*tau/12;ball(g,0xaaa58a,-5+4.8*Math.cos(a),.2,z+2.65*Math.sin(a),.57,.37,.49)}
 const elephant=group(g,-5,.16,z)
 ball(elephant,0x829da3,0,1.38,0,1.26,.99,.79)
 for(let x of [-.7,.7])for(let z of [-.46,.46])tube(elephant,0x859da3,x,.58,z,.24,1.16)
 ball(elephant,0x96aab0,.96,1.64,.36,.72,.73,.69)
 ball(elephant,0x7695a3,.61,1.73,.9,.44,.51,.16)
 ball(elephant,0x2a3940,1.14,1.8,.98,.075)
 const trunk=group(elephant,1.46,1.53,.64);ball(trunk,0x92a7ab,0,-.44,0,.21,.62,.2)
 for(let k=0;k<2;k++){
 const body=group(g,5+k*3,.05,z+k*.7,0,k?.72:1)
 ball(body,0xe6b555,0,1.67,0,.83,.57,.49)
 for(let x of [-.5,.53])for(let v of [-.26,.26])tube(body,0xdca44f,x,.76,v,.1,1.51)
 ball(body,0xf2c36b,.59,2.64,0,.29,1.2,.29).rotation.z=-.21
 ball(body,0xefbd63,.97,3.74,.1,.48,.26,.27)
 for(let j of [-1,1]){tube(body,0x966d42,.79,4.03,j*.14,.065,.32);ball(body,0x513d30,1.12,3.8,j*.23,.055)}
 for(let i=0;i<5;i++)ball(body,0x9b683e,-.49+i*.21,1.72+Math.sin(i)*.19,.45,.102,.13,.037)
 }
 for(let i=-6;i<=6;i++){if(Math.abs(i*2.1-p.R)>1.6)box(g,0x8a6846,i*2.1,.6,z+3.35,.18,1.2,.18)}
 box(g,0xb79366,-2.8,.83,z+3.35,19.5,.15,.14)
 return {object:elephant,update(t){trunk.rotation.x=.13*Math.sin(t*1.6);elephant.rotation.y=.12*Math.sin(t*.6)}}
}
export function amusement(g,p,game){
 tiles(g,p.id===4?'walk':'moss',0,-.14,-5,76,66)
 const motion=[garden,pavilion,zoo][p.id-3](g,p)
 if(p.id===5){
 // Terraces, reeds and shaded visitor shelters occupy the landscape outside the trails.
 for(let i=0;i<23;i++){
 const x=(i-11)*2.35,z=-p.D-11-Math.sin(i*.73)*1.4
 ball(g,i%2?0x81916b:0x92967d,x,.48,z,1.74,1.05+(i%4)*.44,1.36)
 if(i%3===0)tree(g,x,z-2.2,1.4)
 }
 for(let i=0;i<24;i++){const x=-9+i*.33,z=-p.D-8+.43*Math.sin(i)
 tube(g,0x788754,x,.43,z,.055,.82);ball(g,0x9c704b,x,.86,z,.074,.18,.074)}
 for(let side of [-1,1]){
 const x=side*(p.R+9),z=-3
 for(let dx of [-1.5,1.5])for(let dz of [-1.2,1.2])tube(g,0x8d6040,x+dx,1.4,z+dz,.11,2.8)
 tube(g,0xa77642,x,3.06,z,2.52,1.03,.13,8);bench(g,x,z)
 }
 }
 if(p.id!==4)for(let s of [-1,1])for(let i=0;i<7;i++)tree(g,s*(p.R+8),8-i*4,1+.15*(i%3))
 bench(g,p.R+1.75,-p.D+1.35,-Math.PI/2);lamp(g,1.8,-p.D);sign(g,-p.L-2.4,-p.D,p.name)
 for(const r of residents(p))avatar(g,[1,2,0,3][r.kind],r.x,r.z,.46,.7)
 motion.object.removeFromParent()
 return motion
}
