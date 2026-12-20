import {group,box,tube,ball,label,ring} from './models.js'
export function streetFurniture(parent,site,s){
 const g=group(parent,s.x,0,s.z), color=({'금속':0x52818e,'나무':0x986041,'자갈':0xa48e75,'돌':0x969d98,'잔디':0x648851})[s.material]
 tube(g,0x658595,0,.28,0,s.radius,.56,1,12)
 // Each roadside anchor marks the entrance to its exhibit.
 box(g,0x658595,0,.91,0,.13,1.42,.13)
 box(g,0x203f43,0,1.54,0,1.68,.48,.13,.07)
 label(g,s.name,'#fff3c1',0,1.54,.08,1.55,.38)
 if(s.id.startsWith('west'))return
 const side=s.id==='pool'?1:-1,display=group(g,side*(site===5&&s.id==='pool'?5.3:2.3),0,0)
 if(site===5)display.scale.setScalar(1.3)
 if(site===5&&s.id!=='start'){
 if(s.sound==='duck'){
 ball(display,0x599ca9,0,.12,0,1.12,.12,.87)
 for(let j=0;j<2;j++){const x=j*.59-.32;ball(display,0xeac280,x,.4,0,.33,.19,.22);ball(display,0x507764,x+.2,.63,0,.18);box(display,0xf2aa35,x+.37,.63,0,.18,.08,.13)}
 }else if(s.sound==='parrot'){
 box(display,0x986145,0,.64,0,.14,1.28,.14);box(display,0x835237,0,1.28,0,1.34,.12,.12)
 for(let i=0;i<2;i++){let x=i*.61-.31;ball(display,i?0xe3ad3b:0x4eab83,x,1.56,0,.22,.39,.19);ball(display,0xec6054,x,1.91,0,.22);ball(display,0xd8bd85,x+.18,1.89,.08,.13,.1,.09)}
 }else{
 const tiger=s.sound==='tiger',fur=tiger?0xe1994a:0x946547
 ball(display,fur,0,.7,0,.69,.39,.34);ball(display,fur,.54,1.02,.05,.35)
 for(let x of [-.4,.4])for(let z of [-.19,.19])tube(display,fur,x,.29,z,.105,.56)
 for(let z of [-.18,.18])ball(display,fur,.55,1.32,z,.105)
 ball(display,0xf6d4a3,.79,.95,.12,.14,.13,.16);ball(display,0x322b29,.69,1.11,.32,.047)
 for(let j=0;j<4&&tiger;j++)ball(display,0x453a36,-.44+j*.23,.8,.28,.055,.22,.07)
 const tail=ring(display,fur,-.73,.89,0,.29,.065);tail.scale.y*=1.35
 }
 }else if(site===3&&s.sound==='water'){
 tube(display,0xbbada0,0,.22,0,1.1,.44);tube(display,0x72bac1,0,.46,0,.95,.05)
 tube(display,0xc4bba5,0,.69,0,.19,.56);tube(display,0xa6dce0,0,1.05,0,.48,.16);ball(display,0x98d3dc,0,1.36,0,.11,.4,.11)
 }else if(site===4&&s.sound==='train'){
 box(display,0xd46b4e,0,.54,0,1.49,.65,.66,.12);box(display,0x3f848f,-.36,1.02,0,.64,.64,.7,.06)
 tube(display,0x4a5260,.46,.98,0,.15,.44)
 for(let x of [-.47,.47])for(let z of [-.34,.34])ball(display,0x474950,x,.3,z,.22,.22,.07)
 }else if(site===1&&s.name==='자전거 대여소'){
 // A public tyre pump marks the rental station.
 box(display,0x485766,0,.16,0,.63,.14,.40)
 tube(display,0xc66a45,0,.66,0,.10,.90)
 box(display,0x343d46,0,1.18,0,.55,.11,.12)
 }else if(site===2&&s.material==='나무'){box(display,0x916b4b,0,.76,0,1.8,.13,.15);for(let x of [-.75,.75])box(display,color,x,.44,0,.1,.88,.1)}
}
export function cane(parent){
 const stick=group(parent),shaft=tube(stick,0xf8f2de,0,-.31,.4,.033,1.07)
 shaft.rotation.x=-.9
 ball(stick,0xca5348,0,-.63,.82,.052)
 return stick
}
