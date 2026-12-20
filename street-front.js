import * as T from 'three'
import {group,box,ball,tube,ring,label} from './models.js'

const surfaces=new Map()
function finish(pattern,base){
 const key=pattern+base
 if(surfaces.has(key))return surfaces.get(key)
 const c=document.createElement('canvas');c.width=512;c.height=256
 const ctx=c.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,512,256)
 let seed=17
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let k=0;k<9000;k++){
 ctx.fillStyle=rand()<.5?'rgba(38,24,15,.075)':'rgba(255,251,225,.12)'
 ctx.fillRect(rand()*512,rand()*256,1+rand()*3,1+rand()*2)
 }
 for(let j=0;j<12;j++){
 const y=j*256/12
 ctx.fillStyle=pattern==='brick'?'rgba(241,221,193,.65)':'rgba(42,44,39,.48)'
 ctx.fillRect(0,y,512,pattern==='wood'?2:3)
 for(let k=-1;k<10;k++){const x=k*64+(j%2)*32
 if(pattern!=='wood')ctx.fillRect(x,y,2,22)
 else{ctx.strokeStyle='rgba(78,48,29,.28)';ctx.beginPath();ctx.ellipse(x+32,y+10,15,1.7,0,0,2*Math.PI);ctx.stroke()}}
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshStandardMaterial({map,roughness:.86,bumpMap:map,bumpScale:.016})
 surfaces.set(key,mat);return mat
}
function displayBack(kind){
 const key='display-'+kind
 if(surfaces.has(key))return surfaces.get(key)
 const c=document.createElement('canvas');c.width=512;c.height=384
 const g=c.getContext('2d'),cafe=kind==='카페',wood=kind==='한옥'
 const grad=g.createLinearGradient(0,0,0,384);grad.addColorStop(0,'#58493c');grad.addColorStop(.24,wood?'#bead8b':'#dac6a5');grad.addColorStop(1,'#917251')
 g.fillStyle=grad;g.fillRect(0,0,512,384)
 for(let j=0;j<2;j++){
 const y=142+j*116
 g.fillStyle='#66523d';g.fillRect(10,y+5,492,11);g.fillStyle='#ae8761';g.fillRect(10,y,492,7)
 for(let k=0;k<11;k++){
 const x=14+k*45,h=25+(k*13+j*9)%32
 g.fillStyle=['#8f6551','#7b937a','#a89367','#788a91','#b48a67'][(k+3*j)%5]
 g.fillRect(x,y-h,24,h)
 g.fillStyle=wood?'#efe0bd':'#f5dab1';g.fillRect(x+3,y-h*.68,18,8)
 }}
 if(cafe){
 g.fillStyle='#947658';g.fillRect(121,21,267,99);g.fillStyle='#334541';g.fillRect(128,28,253,85)
 g.fillStyle='#f1dfb3';g.textAlign='center';g.font='bold 26px serif';g.fillText('COFFEE  &  BAKERY',255,63)
 g.font='17px sans-serif';g.fillText('에스프레소   ·   오늘의 빵',255,96)
 }
 const mat=new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:.90});mat.map.colorSpace=T.SRGBColorSpace
 surfaces.set(key,mat);return mat
}
function pane(g,x,y,z,w,h){
 const frame=0xe6d6ad
 for(const s of [-1,1]){
 box(g,frame,x+s*w/2,y,z,.056,h+.09,.075)
 box(g,frame,x,y+s*h/2,z,w+.09,.055,.08)
 }
 box(g,frame,x,y,z,.039,h,.05)
 box(g,frame,x,y+h*.21,z,w,.033,.05)
}
function leaves(g,x,y,z,size){
 tube(g,0xb36b49,x,y+.13*size,z,.20*size,.28*size,.83)
 for(let j=0;j<6;j++){const a=j*2.4
 ball(g,j%2?0x50825b:0x70944b,x+.12*size*Math.cos(a),y+(.32+.05*(j%3))*size,z+.12*size*Math.sin(a),.145*size,.16*size,.14*size)}
}
export function streetBuilding(b,p,site){
 const {w,d,kind}=p,traditional=kind==='한옥',glasshouse=kind==='온실',cafe=kind==='카페'
 const height=traditional?2.62:2.83,accent=[0x475c51,0x386764,0x555e64,0x427455,0x9b4756,0x446e68][site.id]
 const wall=finish(traditional?'wood':'brick',traditional?'#ac8a68':glasshouse?'#97afa2':cafe?'#aa7864':'#a58d73')
 box(b,0x928c7b,0,.13,0,w,.26,d)
 box(b,wall,0,height-.26,0,w,.53,d)
 box(b,0xb6a484,0,1.35,0,w*.29,2.36,d*.40)
 for(let i=0;i<4;i++){
 const side=group(b,0,0,0,i*Math.PI/2),length=i%2?d:w,depth=(i%2?w:d)/2
 const f=group(side,0,0,depth)
 // Recessed display bays have a back, a floor, side reveals and goods at separate depths.
 box(f,wall,0,.45,-.10,length,.63,.22)
 const bays=Math.max(1,Math.round(length/1.48)),width=length/bays
 for(let j=0;j<bays;j++){const x=-length/2+(j+.5)*width
 box(f,wall,x-width*.5+.055,1.46,-.085,.12,2.38,.24)
 if(i%2===0&&j===0&&width>.85){
 box(f,finish('wood','#78583f'),x,1.17,.034,width-.14,2.15,.084)
 box(f,0x6d8d91,x,1.46,.09,width*.61,.94,.04);pane(f,x,1.46,.123,width*.61,.94)
 box(f,0xe0bb7e,x+width*.30,1.04,.159,.039,.22,.052)
 box(f,0xad9c83,x,.105,.105,width-.07,.13,.25);continue
 }
 box(f,displayBack(kind),x,1.49,-.34,width-.10,1.54,.055)
 box(f,0xd1af7f,x,.82,-.13,width-.09,.07,.44)
 box(f,0x9c795b,x,1.29,-.15,width-.12,.047,.35)
 for(let k=0;k<4;k++){const xx=x+(k-1.5)*width*.18
 if(glasshouse)leaves(f,xx,1.32,-.17,.39)
 else if(cafe){tube(f,k%2?0xf6e2bc:0x769998,xx,1.41,-.14,.075,.17,.91);ball(f,0xc89155,xx,.93,-.15,.105,.074,.095)}
 else{const h=.19+.08*((j+k)%3);box(f,[0x99724c,0x879a76,0xb76c52,0x728c9b][k],xx,1.32+h/2,-.15,.09,h,.15)}}
 pane(f,x,1.56,.012,width-.14,1.48)
 if(traditional)for(let k=0;k<4;k++)box(f,0x765a43,x+(k-1.5)*width*.18,1.55,.044,.027,1.36,.04)
 }
 // Rainwater fittings, warm wall lamps and striped fabric can be read from the pavement.
 tube(f,0x67736d,-length*.47,1.34,.105,.045,2.46,1)
 box(f,0x545c55,0,2.69,.08,length+.08,.10,.14)
 for(const sx of [-1,1]){
 const x=sx*length*.39
 box(f,0x4f534a,x,1.99,.14,.095,.24,.17)
 ball(f,0xffdfa1,x,2.01,.24,.078,.12,.074)
 }
 box(f,accent,0,2.43,.035,length,.21,.14)
 if(i===0||i===1){
 const aw=box(f,accent,0,2.34,.18,length*.90,.075,.46);aw.rotation.x=.14
 for(let k=0;k<9;k+=2){const stripe=box(f,0xf8e7be,(k-4)*length*.10,2.385,.184,length*.096,.019,.45);stripe.rotation.x=.14}
 box(f,0xf5dfb8,0,2.26,.39,length*.9,.085,.045)
 label(f,p.name,'#fff5d3',0,2.47,.12,Math.min(length*.86,2.3),.29)
 }
 }
 const roof=finish('tile',traditional?'#495866':glasshouse?'#70948b':'#946855')
 for(const s of [-1,1]){const r=box(b,roof,0,height+.19,s*d*.255,w+.26,.14,d*.53+.16);r.rotation.x=s*.19}
 box(b,accent,0,height+.21+d*.049,0,w+.27,.15,.16)
}
export function ownerHouse(g,h,site){
 const b=group(g,h.x,0,h.z),brick=finish('brick',site===0?'#b19b7f':'#b97b64'),wood=finish('wood','#816853')
 box(b,0x827f74,0,.15,0,3.55,.30,2.71)
 box(b,brick,0,1.35,0,3.5,2.42,2.65)
 for(let s of [-1,1]){
 const roof=box(b,finish('tile',site===0?'#505b60':'#586d73'),s*.90,2.91,0,2.14,.17,3.13);roof.rotation.z=-s*.38
 box(b,0xe2d3b8,s*1.72,1.42,1.34,.09,2.3,.10)
 }
 box(b,0x5b5750,0,3.31,0,.19,.15,3.16)
 for(let k=0;k<8;k++)box(b,wood,0,2.58+.088*k,0,3.43*(1-k/8),.097,2.63)
 box(b,brick,1.06,3.27,-.63,.41,1.03,.47);box(b,0x77766b,1.06,3.80,-.63,.49,.11,.55)
 box(b,wood,-.56,1.11,1.36,.94,1.92,.095)
 box(b,0xbad5c5,-.55,1.5,1.421,.60,.56,.035);pane(b,-.55,1.5,1.45,.60,.56)
 ball(b,0xe5b965,-.21,1.04,1.46,.057)
 for(const [x,y] of [[.83,1.44],[-1.28,1.45]]){
 const width=x>0?.96:.47
 box(b,0x678a93,x,y,1.36,width,.91,.075);pane(b,x,y,1.42,width,.91)
 box(b,wood,x,y-.49,1.45,width+.13,.08,.24)
 }
 for(let s of [-1,1]){const side=group(b,s*1.77,1.4,-.18,s*Math.PI/2);box(side,0x73929b,0,0,0,.99,.92,.05);pane(side,0,0,.045,.99,.92)}
 box(b,0xbcb6a3,-.55,.112,1.47,1.32,.21,.45)
 box(b,0xffe3a5,-1.09,1.9,1.47,.15,.22,.14)
 tube(b,0xd9a141,.05,1.70,1.51,.12,.20,.44);ball(b,0x805e32,.05,1.58,1.51,.043)
 const canopy=box(b,finish('tile','#506a69'),-.55,2.31,1.59,1.43,.115,.67);canopy.rotation.x=.11
 for(const x of [-1.12,.02])box(b,wood,x,2.15,1.46,.075,.28,.25)
 box(b,finish('wood','#857153'),-.55,.23,1.56,.74,.026,.29)
 for(let j=0;j<5;j++)ball(b,j%2?0xd98e8e:0xe5c24c,.82+(j-2)*.145,.99,1.57,.065,.072,.061)
 box(b,wood,.82,.90,1.50,.94,.14,.23)
 leaves(b,1.50,.02,1.50,.85)
}
let skyTexture
export function daylightSky(){
 if(skyTexture)return skyTexture
 const c=document.createElement('canvas');c.width=1024;c.height=512
 const ctx=c.getContext('2d'),img=ctx.createImageData(c.width,c.height)
 function noise(x,y,scale){
 const X=x*scale,Y=y*scale,ix=Math.floor(X),iy=Math.floor(Y)
 const fx=X-ix,fy=Y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy)
 function hash(i,j){const n=Math.sin(((i%scale+scale)%scale)*121.7+j*77.3)*43758.5453;return n-Math.floor(n)}
 return ((1-u)*hash(ix,iy)+u*hash(ix+1,iy))*(1-v)+((1-u)*hash(ix,iy+1)+u*hash(ix+1,iy+1))*v
 }
 for(let y=0;y<c.height;y++){
 const elev=(.5-y/c.height)*Math.PI,alt=Math.max(0,Math.sin(elev)),h=Math.sqrt(alt)
 for(let x=0;x<c.width;x++){
 const u=x/c.width,v=y/c.height
 const cloud=noise(u,v*2,13)*.55+noise(u,v*2,26)*.26+noise(u,v*2,52)*.13+noise(u,v*2,104)*.06
 const opacity=Math.max(0,Math.min(1,(cloud-.45)*4.3))*Math.min(1,alt*12)*.76
 const i=(y*c.width+x)*4
 for(let k=0;k<3;k++){
 const horizon=[217,231,233][k],zenith=[91,161,213][k],sunlit=[252,249,237][k]
 img.data[i+k]=(horizon+(zenith-horizon)*h)*(1-opacity)+sunlit*opacity}
 img.data[i+3]=255
 }}
 ctx.putImageData(img,0,0)
 skyTexture=new T.CanvasTexture(c);skyTexture.mapping=T.EquirectangularReflectionMapping;skyTexture.colorSpace=T.SRGBColorSpace
 return skyTexture
}
export function streetBackdrop(g,site){
 if(site.id===1){
 const panels=finish('tile','#66899b')
 for(const [x,z,w,h] of [[-18,-49,4.4,16],[-11,-50,3.1,20],[6,-52,5.1,19],[14,-52,3.4,14]]){
 box(g,panels,x,h/2,z,w,h,3.3)
 for(let k=0;k<7;k++)box(g,0x9db6bc,x+(k-3)*w/7,h/2,z+1.68,.055,h,.065)
 for(let level=.8;level<h;level+=1.4)box(g,0xbdc6bd,x,level,z+1.71,w+.12,.075,.11)
 for(const s of [-1,1])box(g,x<0?0xa65149:0x6e8590,x+s*w*.5,h*.51,z+1.68,.16,h*1.02,.20)
 box(g,0x9aa9a8,x,h+.18,z,w*.8,.34,2.8)
 }}
 // Human-scale wings close the view along the cross streets, without covering their junctions.
 for(let side of [-1,1])for(let i=0;i<2;i++){
 const x=side*(site.id===0?17:site.id===4?20:Math.max(site.L,site.R)+7.8)
 const z=6+i*8.2
 const b=group(g,x,0,z,-side*Math.PI/2)
 const names=[['서책방','누각 공방'],['강변 매점','자전거 공방'],['숲길 찻집','등산 안내소'],['꽃씨 상점','온실 공방'],['별빛 매점','장난감 가게'],['탐방 안내소','숲속 책방']]
 streetBuilding(b,{w:4.6,d:3.15,kind:site.id===0?'한옥':i?'공방':'카페',name:names[site.id][i]},site)
 }
}
