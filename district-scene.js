import {streetBuilding,ownerHouse} from './street-front.js'
import {group,box,tube,ball,label,ring,tiles} from './models.js'
export function districtScene(g,map,site){
 const swimmers=[]
 const home=map.fixtures.find(f=>f.id==='ownerHome')
 if(home)ownerHouse(g,home,site.id)
 for(const f of map.fixtures.filter(f=>f.foliage)){
 for(let i=0;i<6;i++){const z=f.z+(i-2.5)*.15,x=f.x+.07*Math.sin(i)
 tube(g,0x796245,x,.22,z,.042,.40)
 ball(g,0x4c724b,x,.40,z,.24,.22,.23)
 for(let j=0;j<8;j++){const a=2.4*j+i
 const leaf=ball(g,[0x517f48,0x678f51,0x73995c][(i+j)%3],x+.19*Math.cos(a),.46+.12*Math.sin(a*2),z+.15*Math.sin(a),.12,.055,.081)
 leaf.rotation.z=.37*Math.sin(a)}
 }
 }
 tiles(g,site.id===4?'walk':'moss',(site.R-site.L)/2,-.16,8+map.tiers*map.spacing/2,site.L+site.R+33,map.tiers*map.spacing+18)
 for(const p of map.buildings){
 const b=group(g,p.x,0,p.z),{w,d,kind}=p
 const wall=p.material==='금속'?0x537984:p.material==='돌'?0xacaa98:0xb88860
 if(p.name==='수달 수영장'){
 const rx=w*.48,rz=d*.48
 ball(b,0x455950,0,.14,0,rx,.29,rz)
 ball(b,0x4c9ba2,0,.28,0,rx*.94,.13,rz*.94)
 for(let j=0;j<15;j++){const a=j*Math.PI*2/15
 ball(b,j%3?0x938a75:0xaaa18b,rx*.91*Math.cos(a),.25,rz*.91*Math.sin(a),.22+(j%2)*.09,.18,.25)}
 const bank=ball(b,0x947b54,0,.34,-rz*.58,rx*.7,.27,rz*.35)
 const log=tube(b,0x624d38,0,.68,-rz*.59,.3,rx*.93);log.rotation.z=Math.PI/2
 for(let j=0;j<7;j++)tube(b,0x75875a,rx*.54+j*.045,.60,-rz*.52+Math.sin(j)*.12,.028,.58+j%3*.1)
 const body=group(g),brown=0x604638
 ball(body,brown,0,0,0,.56,.17,.19);ball(body,brown,.46,.10,0,.21,.18,.2)
 ball(body,0xc69e74,.61,.075,0,.14,.09,.15);ball(body,0x312d28,.72,.11,0,.052)
 for(const side of [-1,1]){ball(body,brown,.40,.24,side*.14,.055);ball(body,0x231e1a,.55,.16,side*.15,.032)
 for(const x of [-.32,.27])ball(body,brown,x,-.105,side*.15,.12,.055,.09)
 for(let j=0;j<3;j++){const whisker=box(body,0xd4bd9d,.62+j*.025,.07+j*.02,side*.17,.012,.009,.15);whisker.rotation.y=side*(j-1)*.28}}
 const tail=ball(body,brown,-.69,-.03,0,.39,.087,.10);tail.rotation.y=.21
 body.scale.setScalar(Math.min(1,w/2.5));body.removeFromParent()
 swimmers.push({object:body,update(t){const a=t*.53+p.variant
 body.position.set(p.x+rx*.42*Math.cos(a),.43+.047*Math.sin(2*a),p.z+rz*.35*Math.sin(a))
 body.rotation.y=Math.atan2(-rz*.35*Math.cos(a),-rx*.42*Math.sin(a));tail.rotation.y=.25*Math.sin(3*a)}})
 continue
 }
 if(kind==='연못'||kind==='화단'||kind==='회전컵'){
 box(b,wall,0,.18,0,w,.36,d,.12)
 box(b,kind==='연못'?0x6bb8c0:kind==='화단'?0x789b61:0xebbd7d,0,.38,0,w-.21,.15,d-.21,.12)
 for(let j=0;j<6;j++){
 const x=(j%3-1)*w*.27,z=(j<3?-1:1)*d*.24
 if(kind==='화단'){ball(b,0x578351,x,.57,z,.44,.37,.44);for(let k=0;k<3;k++)ball(b,[0xf6c864,0xed867d,0xb6a0d4][k],x+.2*Math.cos(k*2),.85,z+.2*Math.sin(k*2),.13)}
 if(kind==='연못'){tube(b,0x718954,x,.48,z,.31,.04);ball(b,0xeeb0a2,x,.57,z,.13,.11,.13)}
 if(kind==='회전컵'){tube(b,[0x5aaca6,0xe58278,0xe6ba55][j%3],x,.79,z,.42,.58,1.3);tube(b,0x775c58,x,1.09,z,.4,.035);ring(b,0xd39760,x+.48,.84,z,.19,.055)}
 }
 }else if(kind!=='정자'){streetBuilding(b,p,site);continue}
 else{
 for(let k=0;k<7;k++){const z=(k-3)*d*.115
 box(b,k%2?0xbc8d63:0xc8996e,0,.34,z,w*.89,.065,d*.109)}
 for(const side of [-1,1]){
 box(b,0xb28c63,side*w*.42,.54,0,.31,.11,d*.72)
 box(b,0x7b624d,side*w*.42,.35,0,.11,.30,d*.59)
 box(b,0x83684f,side*w*.43,.92,0,.07,.09,d*.81)
 for(let j=-2;j<=2;j++)box(b,0xb89b77,side*w*.43,.65,j*d*.15,.055,.48,.055)
 }
 const roof=kind==='한옥'?0x455059:kind==='온실'?0x72b8b1:kind==='공방'?0x4e717c:0xc37a56
 const height=kind==='정자'?1.8:1.65+(p.variant%3)*.26
 box(b,wall,0,.17,0,w,.34,d,.06)
 if(kind!=='정자')box(b,kind==='온실'?0x9ec5ba:wall,0,height*.55,0,w,height,d,.05)
 for(const side of [-1,1]){
 for(const x of [-.38,0,.38])box(b,0x624d42,x*w,height*.55,side*(d*.5+.02),.09,height,.09)
 if(kind!=='정자')for(const x of [-.29,.28]){box(b,0x496773,x*w,height*.6,side*(d*.5+.05),w*.26,height*.42,.1);box(b,0xf2d7a4,x*w,height*.6,side*(d*.5+.12),.055,height*.42,.04)}
 const panel=box(b,roof,0,height+.45,side*d*.26,w+.36,.17,d*.55+.17);panel.rotation.x=side*.22
 }
 box(b,roof,0,height+.69,0,w+.43,.16,.23)
 if(kind==='카페'||kind==='공방'){for(let j=0;j<7;j++){const aw=box(b,j%2?0xf7e0b3:0x67998a,(j-3)*w/7,height-.02,d*.5+.26,w/7,.09,.58);aw.rotation.x=.18}}
 }
 if(kind!=='화단'&&kind!=='연못')label(b,p.name,'#fff6c9',0,kind==='회전컵'?.23:1.41,d*.5+.13,Math.min(w-.16,2.55),.35)
 }
 return swimmers
}
export function movingBike(g){
 const bike=group(g)
 for(const x of [-.53,.53])ring(bike,0x3a4149,x,.43,0,.37,.045)
 box(bike,0xe7ad44,0,.54,0,1.03,.09,.09)
 box(bike,0x557786,.42,.66,0,.09,.59,.08).rotation.z=-.21
 ball(bike,0x476487,0,.98,0,.19,.32,.17);ball(bike,0xc58e66,.11,1.42,0,.17)
 ball(bike,0xf1b431,.11,1.52,0,.19,.13,.19)
 return bike
}
