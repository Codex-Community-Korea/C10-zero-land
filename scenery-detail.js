import * as T from 'three'
import {group,box,ball,tube,ring,tree,bench,avatar} from './models.js'
function beam(parent,color,a,b,width){
 const first=new T.Vector3(...a),last=new T.Vector3(...b),delta=last.clone().sub(first)
 const mid=first.addScaledVector(delta,.5)
 const mesh=box(parent,color,mid.x,mid.y,mid.z,width,delta.length(),width)
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
}
export function riverfront(g,bank){
 box(g,0x71915e,0,-.40,bank-38,120,.65,20)
 box(g,0x7d8b89,3,1.42,bank-24,104,.28,1.08)
 box(g,0xadb6b6,3,1.66,bank-23.5,104,.12,.10)
 for(let i=-8;i<=8;i++){box(g,0xacb0a5,i*6.3,.46,bank-24,.68,1.8,.95);box(g,0x89958f,i*6.3,1.16,bank-24,1.65,.25,1.12)}
 for(let i=0;i<3;i++)box(g,[0x438eae,0x539bb5,0x63aabe][i],0,-.231+i*.001,bank-18-i*3.5,110,.015,3.6)
 // White apartment slabs, stepped rooftops, and the distant ridge beyond the water.
 for(let j=0;j<3;j++)ball(g,[0x769fa6,0x83a9ae,0x7299a1][j],16+j*9,.4,bank-41,14,4+j%2,6)
 const distant=group(g,26,4.5,bank-40)
 tube(distant,0xe7e7db,0,2.1,0,.23,4.2,.65);tube(distant,0xa77471,0,4.3,0,.43,.48);tube(distant,0xe3e2d3,0,5.2,0,.06,1.7)
 for(let j=0;j<13;j++){
 const x=(j-6)*4.8,z=bank-33-(j%3)*1.4,h=4.8+(j*7%9)
 const facade=[0xd8e0da,0xefead7,0x9eb8c4,0xe1d6c9][j%4]
 box(g,facade,x,h/2,z,3.25,h,2.5);box(g,0xb7c8ca,x+.35,h+.22,z,1.8,.44,1.5)
 for(let floor=1;floor<h-.3;floor+=.83){
 box(g,0x7596a5,x,floor,z+1.26,2.8,.36,.04)
 for(let k=-1;k<=1;k++)box(g,facade,x+k*.86,floor,z+1.29,.12,.46,.045)}
 }
 // Faceted glass towers behind the waterfront blocks, with recessed crowns and braced corners.
 for(const [x,h,w,col] of [[-14,19,3.3,0x497789],[-9,16,2.8,0x6494a0],[6,17,3.6,0x4c7485]]){
 const z=bank-39
 box(g,col,x,h/2,z,w,h,2.9)
 for(let y=.7;y<h;y+=.76)box(g,0xacc2c4,x,y,z+1.46,w,.054,.045)
 for(let k=0;k<7;k++)box(g,0xabb8b4,x+(k-3)*w/7,h/2,z+1.49,.038,h,.03)
 for(const side of [-1,1])box(g,x<0?0xad6252:0xaac0c2,x+side*w*.47,h*.52,z+1.52,.13,h*.99,.11)
 box(g,0xaac1c1,x,h+.23,z,w+.12,.46,3.1)
 if(x>0)for(let k=0;k<3;k++)for(const side of [-1,1])beam(g,0xd7dacf,[x+side*w*.45,h*k/3,z+1.57],[x-side*w*.45,h*(k+1)/3,z+1.57],.09)
 }
 for(let side of [-1,1])for(let j=0;j<4;j++){
 const x=side*(13+j*4.1),z=bank+4+j%2*2.5
 ball(g,0x91ba6a,x,.04,z,3.65,.31,1.65)
 tube(g,0x806246,x,1.6,z,.27,3.1,.74)
 for(let k=0;k<13;k++){const a=k*2.4,r=.48+(k%4)*.39
 ball(g,[0x81a848,0xa1bd53,0x69993f][k%3],x+Math.cos(a)*r,2.75+.45*Math.sin(k),z+Math.sin(a)*r,.64,1.03,.57)}
 }
 for(let j=0;j<6;j++){const x=-24+j*9,z=bank+1.9
 avatar(g,j%3,x,z,.21,.50);if(j%2===0)avatar(g,(j+1)%3,x+.68,z+.25,.21,.46)}
}
export function atrium(g,p){
 const z=-p.D-5,ivory=0xe0e4d6,brass=0xdaaa60
 const glass=new T.MeshStandardMaterial({color:0xc3e7e8,transparent:true,opacity:.125,roughness:.32,depthWrite:false,side:T.DoubleSide})
 const arch=(t,depth)=>[18*Math.cos(t),6+8*Math.sin(t),depth]
 for(let k=0;k<6;k++){
 const depth=z-9+k*3.1
 for(let j=0;j<16;j++){const a=arch(Math.PI*j/16,depth),b=arch(Math.PI*(j+1)/16,depth)
 beam(g,ivory,a,b,.135)
 if(k<5){
 const c=arch(Math.PI*j/16,depth+3.1);beam(g,0x9cb5b8,a,c,.077)
 const span=Math.hypot(b[0]-a[0],b[1]-a[1])
 const panel=box(g,glass,(a[0]+b[0])/2,(a[1]+b[1])/2,depth+1.55,span,.025,3.05)
 panel.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0]);panel.castShadow=false}
 }
 for(const side of [-1,1])tube(g,ivory,side*18,3,depth,.23,6)
 }
 for(let i=0;i<8;i++){
 const x=(i-3.5)*4.2, h=3+(i%3)*.44,back=z-6.65,c=[0xf2d8ae,0xb6d7ce,0xe4b8a8,0xc6d3df][i%4]
 box(g,c,x,h/2,back,3.98,h,2)
 const roof=tube(g,i%2?0x557da1:0xb66366,x,h+.91,back,2.7,1.82,.04,4);roof.rotation.y=Math.PI/4
 for(let k=-1;k<=1;k++){box(g,0x406771,x+k*.95,h*.62,back+1.02,.56,.78,.09)
 box(g,ivory,x+k*.95,h*.62,back+1.08,.047,.8,.04)}
 box(g,brass,x,h*.28,back+1.24,3.9,.14,.65)
 }
 for(let j=0;j<3;j++){const x=-10+9*j, y=8+j%2*1.1,b=group(g,x,y,z+1.5-j*1.2)
 ball(b,[0xf3b441,0xde7664,0x52bcb3][j],0,.33,0,.84,1.10,.84)
 for(let k=0;k<6;k++){const a=k*Math.PI/3;ball(b,0xffdb91,.66*Math.cos(a),.33,.66*Math.sin(a),.18,.84,.18)}
 for(let k of [-1,1])beam(b,brass,[k*.31,-.51,0],[k*.19,-1.18,0],.038)
 box(b,0xa36e48,0,-1.25,0,.53,.34,.48)}
 // Painted gores meet at the finial above the carousel.
 const peak=[6,4.13,z],r=2.94
 for(let j=0;j<20;j++){
 const a=j*Math.PI/10,b=(j+1)*Math.PI/10
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute([...peak,6+r*Math.cos(a),3.03,z+r*Math.sin(a),6+r*Math.cos(b),3.03,z+r*Math.sin(b)],3))
 geom.computeVertexNormals()
 const gore=new T.Mesh(geom,new T.MeshStandardMaterial({color:j%2?0x3a99b4:0xffead0,side:T.DoubleSide}))
 g.add(gore)
 }
 tube(g,brass,6,4.28,z,.085,.48);ball(g,0xffce54,6,4.58,z,.13)
 for(let side of [-1,1])for(let j=0;j<4;j++){
 const x=side*13.8,depth=-2-j*4.3,c=[0xae495f,0x397e88,0xa36593,0xc8803b][j]
 box(g,0xffddb2,x,1.45,depth,2.3,2.9,3.8)
 box(g,c,x-side*.98,2.63,depth,1.2,.24,3.88)
 for(let k=0;k<9;k++){box(g,k%2?c:0xffe6b9,x-side*1.32,2.49,depth+(k-4)*.40,.75,.24,.39)
 ball(g,0xffefb3,x-side*1.64,2.34,depth+(k-4)*.40,.063)}
 for(let k of [-1,1])box(g,0x436479,x-side*1.17,1.40,depth+k*.82,.055,1.2,1.18)
 }
 // Elevated return rail curves around the rides, clear of the walking lanes.
 for(let j=0;j<25;j++){const a=Math.PI*j/25,b=Math.PI*(j+1)/25
 for(const radius of [11.5,12.1])beam(g,0xc69465,[Math.cos(a)*radius,2.05,z-Math.sin(a)*4],[Math.cos(b)*radius,2.05,z-Math.sin(b)*4],.10)
 if(j%4===0)tube(g,ivory,Math.cos(a)*11.8,1,z-Math.sin(a)*4,.12,2)}
 for(let j=0;j<20;j++){const a=j*Math.PI/10
 ball(g,j%2?0xffe18b:0xfff5de,6+2.55*Math.cos(a),2.88,z+2.55*Math.sin(a),.095)}
}
