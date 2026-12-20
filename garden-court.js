import {group,box,ball,tube,ring,tree,label} from './models.js'
function rail(g,c,x1,y1,x2,y2,z,w){
 const piece=box(g,c,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),w,w)
 piece.rotation.z=Math.atan2(y2-y1,x2-x1)
}
export function gardenCourt(g,p){
 const back=-p.D-6
 // The track follows the wooded ridge behind the village.
 const hill=x=>3.9+2.4*Math.sin(x*.21)+1.2*Math.sin(x*.36+.7)
 for(let j=0;j<22;j++){
 const x=-27+j*2.6,z=back-10-Math.sin(j)*1.7
 ball(g,[0x82935e,0x5d8360,0x808f54][j%3],x,.35,z,4,2.1+j%4*.44,3.8)
 tree(g,x,z-.7,1.05+(j%3)*.2)
 }
 for(let j=0;j<46;j++){
 const x=-23+j,y=hill(x)+3
 for(const z of [back-8.8,back-9.6]){
 rail(g,0x615249,x,y,x+1,hill(x+1)+3,z,.13)
 if(j%2===0){box(g,0xa3845a,x,y/2,z,.13,y,.15);rail(g,0xb19973,x,1,x+2,hill(x+2)+2.8,z,.1)}
 }
 if(!(j%2))box(g,0x8d765d,x,y-.12,back-9.2,.18,.13,1.18)
 }
 for(let j=0;j<11;j++){
 const x=(j-5)*3.35,z=back-4.4+(j%3)*.25,h=2.8+(j%4)*.48
 const wall=[0xe7bb94,0x9ac8bf,0xd99986,0xe6d09a,0x99b6ce][j%5],trim=0xffe8ca,roof=[0xa9584c,0x4b7784,0x786479][j%3]
 box(g,wall,x,h/2,z,3.18,h,2.55)
 const top=tube(g,roof,x,h+.65,z,2.12,1.38,.08,4);top.rotation.y=Math.PI/4
 for(let k=0;k<3;k++){const width=2.35-.55*k
 box(g,wall,x,h+k*.31,z+1.29,width,.36,.17)
 box(g,trim,x,h+.18+k*.31,z+1.38,width+.13,.095,.21)}
 for(let k of [-1,0,1]){
 const wx=x+k*.81
 box(g,trim,wx,h*.67,z+1.33,.64,.92,.12);box(g,0x496b75,wx,h*.67,z+1.41,.49,.76,.06)
 box(g,trim,wx,h*.67,z+1.45,.046,.76,.04);box(g,trim,wx,h*.67,z+1.45,.49,.046,.04)
 box(g,k?0x536858:0x674a42,wx,.66,z+1.33,.61,1.24,.09)
 }
 for(let k=0;k<8;k++)box(g,k%2?roof:trim,x+(k-3.5)*.38,1.55,z+1.60,.385,.13,.62).rotation.x=.16
 }
 // Ribbon beds use repeating bands of flower heads, separated by clipped green hedges.
 for(const side of [-1,1]){
 const x=side*(side>0?p.R+4.2:p.L+4.2)
 for(let j=0;j<3;j++){
 const z=1-j*5.5,bed=group(g,x,.05,z,(j-1)*.13)
 ball(bed,0x507747,0,.12,0,2.45,.29,2.73)
 for(let k=0;k<155;k++){
 const a=k*2.39996,r=Math.sqrt((k+.5)/155),px=r*Math.cos(a)*2.31,pz=r*Math.sin(a)*2.53
 const band=Math.floor((r+.13*Math.cos(a*3))*5+j+6)%5
 ball(bed,[0xffcf42,0xc34462,0xf6edc9,0xaf64b7,0xe78345][band],px,.32+.1*(1-r),pz,.19,.14,.18)
 if(k%3===0){const c=[0xffdf87,0xf498aa,0xfff5d3,0xcf99e1,0xffa36b][band];for(let petal=0;petal<4;petal++){const angle=petal*Math.PI/2+k;ball(bed,c,px+.069*Math.cos(angle),.46+.1*(1-r),pz+.069*Math.sin(angle),.059,.038,.059)}ball(bed,0xffcb51,px,.50+.1*(1-r),pz,.043,.027,.043)}
 }}
 }
 const lake=group(g,-p.L-3.6,0,back+.4)
 ball(lake,0x9e987c,0,.06,0,4.2,.19,2.5);ball(lake,0x538d95,0,.19,0,4,.12,2.33)
 for(let j=0;j<16;j++)box(lake,0xa2ced0,Math.sin(j*2.1)*2.8,.312,j%7*.42-1.25,.35+(j%4)*.16,.014,.035)
 for(let j=0;j<9;j++){const x=(j-4)*.4,y=.47+.20*Math.cos((j-4)*.34)
 box(lake,0xb98862,x,y,0,.39,.11,1.15)
 for(const side of [-1,1]){box(lake,0xeff1dd,x,y+.35,side*.55,.065,.7,.065);box(lake,0xd9d9c1,x,y+.67,side*.55,.43,.065,.06)}}
 // Rose-covered entrances mark the two side promenades.
 for(const side of [-1,1]){
 const cx=side<0?-p.L:p.R,cz=-p.D*.52
 for(const hand of [-1,1]){box(g,0xe4d1a9,cx+hand*1.78,1.18,cz,.11,2.36,.13)}
 for(let k=0;k<21;k++){const a=Math.PI*k/20,x=cx+1.78*Math.cos(a),y=2.32+1.25*Math.sin(a)
 ball(g,0x3f704d,x,y,cz,.22,.19,.19)
 if(k%3!==1)for(let j=0;j<3;j++)ball(g,[0xe0778c,0xf1abb1,0xc75a76][j],x+.095*Math.sin(k+j),y+.087*Math.cos(j),cz+.13,.102,.087,.078)}
 }
 // A planted clock and shallow fountain lend the conservatory a distinct entrance.
 const dial=group(g,0,3.13,back+2.04)
 tube(dial,0xad9155,0,0,.02,.64,.14).rotation.x=Math.PI/2
 ball(dial,0xf1e7ca,0,0,.11,.57,.57,.045)
 for(let j=0;j<12;j++){const a=j*Math.PI/6;ball(dial,0x405443,.46*Math.cos(a),.46*Math.sin(a),.155,.033)}
 box(dial,0x32483d,0,.14,.17,.045,.28,.03);box(dial,0x32483d,.12,.06,.18,.28,.043,.03).rotation.z=.38
 for(let side of [-1,1]){const x=side*3.45,z=back+2.52
 tube(g,0xd7c8ae,x,.26,z,.77,.45);tube(g,0x6aaeb1,x,.5,z,.67,.04)
 for(let j=0;j<7;j++){const a=j*Math.PI*2/7;ball(g,0xbde0dc,x+.27*Math.cos(a),.80,z+.27*Math.sin(a),.046,.31,.046)}}
 return {hill,back}
}
