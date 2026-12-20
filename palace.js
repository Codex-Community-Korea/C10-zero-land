import * as T from 'three'
import {group,box,tube,ball,label,avatar,bench,tiles,tree} from './models.js'
import {residents} from './travel.mjs'

const stone=0xb7afa1, red=0x9c382b, jade=0x37634e, ink=0x29333c, ivory=0xe5dbc1
const cache=new Map()
function roofMaterial(){
 if(cache.has('tile'))return cache.get('tile')
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256
 const c=canvas.getContext('2d')
 for(let x=0;x<256;x++){
 const wave=(1+Math.cos(x*Math.PI/16))/2
 const value=Math.round(50+32*wave**3+10*Math.sin(x*Math.PI/16))
 c.fillStyle='rgb('+value+','+(value+7)+','+(value+11)+')';c.fillRect(x,0,1,256)
 }
 for(let row=0;row<8;row++){c.fillStyle='#101c224a';c.fillRect(0,row*32,256,3);c.fillStyle='#bbc3c42e';c.fillRect(0,row*32+3,256,2)}
 const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const mat=new T.MeshStandardMaterial({map:tex,roughness:.88,side:T.DoubleSide});cache.set('tile',mat);return mat
}
function roof(parent,w,d,y,h){
 const key=[w,d,h].join('/')
 let geometry=cache.get(key)
 if(!geometry){
 const xyz=[],uv=[],indices=[],ridge=Math.max(.2,w-d*.89)
 // Sweep the four sloping tile fields from lifted eaves to the central ridge.
 for(let side=0;side<4;side++){
 const front=side<2,sign=side%2?1:-1,cols=Math.ceil((front?w:d)*8),rows=12,base=xyz.length/3
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
 const u=i/cols*2-1,v=j/rows,edge=1-v
 const x=front?u*(edge*w+v*ridge)/2:sign*(edge*w+v*ridge)/2
 const z=front?sign*edge*d/2:u*edge*d/2
 const flare=(front?Math.pow(Math.abs(u),5):Math.pow(Math.abs(u),3))*edge*edge*.18*h
 xyz.push(x,h*(.35*v+.65*v*v)+flare,z)
 uv.push(u*(front?w:d)*.33,v*(d*.37))
 if(i<cols&&j<rows){let a=base+j*(cols+1)+i,b=a+cols+1
 if((front&&sign<0)||(!front&&sign>0))indices.push(a,b,a+1,a+1,b,b+1);else indices.push(a,a+1,b,a+1,b+1,b)}
 }
 }
 geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();cache.set(key,geometry)
 }
 const mesh=new T.Mesh(geometry,roofMaterial());mesh.position.y=y;mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
 box(parent,ink,0,y+h+.08,0,Math.max(.35,w-d*.89)+.45,.18,.23)
}
const lightPaper=new T.MeshBasicMaterial({color:0xffd98c})
function timber(g,w,d,y,h,bays,night,open=false){
 box(g,0x795347,0,y+h-.18,0,w+.65,.31,d+.65)
 for(const side of [-1,1]){
 const z=side*d/2
 for(let i=0;i<=bays;i++){
 const x=-w/2+i*w/bays
 tube(g,red,x,y+h/2,z,.16,h,1,12);tube(g,stone,x,y+.11,z,.23,.22)
 for(let j=0;j<3;j++)box(g,[jade,0x9e5434,0x477965][j],x,y+h-.48+j*.15,z,.46+j*.19,.12,.59+j*.16)
 if(i===bays||open)continue
 const cx=x+w/bays/2,b=w/bays-.36
 box(g,night?lightPaper:ivory,cx,y+h*.49,z,b,h*.69,.12)
 for(let j=1;j<7;j++)box(g,jade,x+.18+j*b/7,y+h*.49,z+side*.08,.045,h*.69,.043)
 for(let j=0;j<5;j++)box(g,jade,cx,y+h*(.18+.15*j),z+side*.08,b,.045,.05)
 }
 for(let j=0;j<4;j++)box(g,[jade,0xb98c55,0x953e30,0x47765e][j],0,y+h+j*.074,z,w+.58,.08,.57)
 }
 if(!open)for(let s of [-1,1])box(g,ivory,s*w/2,y+h/2,0,.2,h*.84,d)
}
function hall(parent,x,z,night){
 const g=group(parent,x,0,z)
 for(let i=0;i<2;i++){
 let w=17-i*1.8,d=11-i*1.7,y=.32+i*.62
 box(g,stone,0,y,0,w,.64,d)
 box(g,0xd5cdbd,0,y+.33,0,w+.18,.11,d+.18)
 for(let s of [-1,1])for(let j=-3;j<=3;j++){let px=j*2
 if(Math.abs(px)<1.8&&s===1)continue
 if(j<3&&(s<0||px>=2||px<=-4))box(g,stone,px+1,y+.82,s*(d/2-.15),2,.15,.16)
 tube(g,stone,px,y+.63,s*(d/2-.15),.13,.59);ball(g,ivory,px,y+.98,s*(d/2-.15),.145)
 }
 }
 for(let j=0;j<7;j++)box(g,stone,0,.095*(j+1),6.7-j*.39,3.8,.19*(j+1),.47)
 timber(g,12.6,7.1,1.36,2.55,5,night)
 roof(g,15.4,9.5,4.22,1.73)
 timber(g,10.5,5.35,4.86,1.86,5,night)
 roof(g,14,8.05,7,2.26)
 box(g,0x352e29,0,6.36,2.9,1.97,.7,.12);label(g,'勤政殿','#f4cf7b',0,6.36,2.98,1.79,.57)
}
function gallery(g,x,z,w,rotation,night){
 const wing=group(g,x,0,z,rotation)
 box(wing,stone,0,.18,0,w+.35,.37,2.06)
 timber(wing,w,1.45,.37,1.65,Math.round(w/2),night,true)
 box(wing,ivory,0,1.09,-.72,w,1.45,.16)
 roof(wing,w+1.1,2.8,2.25,.92)
}
function lantern(g,x,z,night){
 const body=group(g,x,0,z)
 box(body,stone,0,.22,0,.62,.44,.62)
 tube(body,0x514137,0,.96,0,.1,1.52)
 box(body,night?lightPaper:ivory,0,1.88,0,.49,.65,.49)
 for(const a of [-1,1])for(const b of [-1,1])box(body,ink,a*.234,1.88,b*.234,.048,.71,.048)
 roof(body,.8,.8,2.25,.26)
 if(night){
 const lamp=new T.PointLight(0xffac52,12,7,1.8);lamp.position.set(0,1.88,0);body.add(lamp)
 }
}
export function palace(g,game,place){
 const night=game.night,D=place.D
 tiles(g,game.q===1?'snow':'moss',0,-.16,-5,100,96)
 tiles(g,game.q===1?'snow':'granite',0,-.033,-6,30,46)
 for(const side of [-1,1]){
 for(let i=0;i<13;i++)tree(g,side*(17.4+2.4*Math.sin(i*1.4)**2),15-i*3.7,1+.35*Math.sin(i)**2,game.q===1)
 for(let i=0;i<3;i++){
 const wing=group(g,side*27,0,9-i*14)
 timber(wing,8,4,0,2.35,3,night);roof(wing,10,6.1,2.7,1.65)
 }
 }
 hall(g,0,-D-8.25,night)
 for(const side of [-1,1]){
 gallery(g,side*15,-4,40,side<0?Math.PI/2:-Math.PI/2,night)
 gallery(g,side*10.8,16,8.5,0,night)
 gallery(g,side*10.7,-D-14,8.8,0,night)
 for(let i=0;i<7;i++){
 const x=side*2.85,z=4-i*2.9
 box(g,stone,x,.095,z,.64,.19,.52)
 box(g,0xb9b1a3,x,.51,z,.45,.72,.25,.07)
 label(g,['正一品','從一品','正二品','從二品','正三品','從三品','正四品'][i],'#57554e',x,.53,z+.133,.34,.34)
 }
 lantern(g,side*4.4,2.3,night);lantern(g,side*6,-D-1.65,night)
 }
 const gate=group(g,0,0,16)
 timber(gate,8.1,2.8,0,2.9,3,night,true);roof(gate,10.2,4.65,3.22,1.25)
 timber(gate,6.15,1.92,3.78,1.29,3,night);roof(gate,8.9,3.92,5.36,1.58)
 for(let i=0;i<15;i++){
 const x=(i-7)*6.4,z=-46-Math.cos(i*.78)*3.8
 const mountain=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:night?0x283942:0x617765,flatShading:true}))
 mountain.position.set(x,-1,z);mountain.scale.set(9,7+7*Math.abs(Math.sin(i*.92)),7);g.add(mountain)
 }
 bench(g,place.R+1.73,-D+1.35,-Math.PI/2)
 for(const r of residents(place))avatar(g,[1,2,0,3][r.kind],r.x,r.z,.46,.7)
 for(const [id,text] of [['home',game.q===1?'방울 초인종':'근정전 앞'],['blue','서쪽 회랑'],['pool','돌마당']]){
 const n=game.map.nodes[id],x=n.x+(id==='blue'?-1.75:1.75),z=n.z
 box(g,0x56443a,x,.64,z,.11,1.28,.11);box(g,0x33483c,x,1.22,z,1.39,.43,.1)
 label(g,text,'#fff0d2',x,1.22,z+.061,1.27,.33)
 }
}
