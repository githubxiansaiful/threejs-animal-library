import { T, makeCanvas, sin, cos, PI } from '../../shared/core.js';
import { skirtMotion } from '../../shared/skirt-motion.js';
import { create as createFigure } from '../child/model.js';

const outfits = [
 {id:'panjabi', name:'Panjabi & Pajama', detail:'Emerald panjabi with gold embroidery, ivory pajama and sandals'},
 {id:'lungi', name:'Lungi & T-shirt', detail:'Blue checked lungi, mustard cotton tee and sandals'},
 {id:'formal', name:'Formal Shirt & Trousers', detail:'Sky blue shirt, burgundy tie, charcoal trousers and leather shoes'}
];

export function create(quality='High'){
 return createFigure(quality,{
  name:'human_father_38_01',scale:.00182,headScale:.925,
  skin:0xbc754a,hair:0x211b1a,style:father
 });
}

function father({shape,oval,arc,printed,limb,body,spine,hair,detail,waistband}){
 const faceRows=[
  [-11,14,18,22],[-7,29,28,15],[1,41,37,10],[13,51,45,7],
  [28,56,53,5],[42,60,58,2],[52,62,61,0],[60,63,63,-1],
  [76,64,64,-3],[96,64,64,-5],[117,59,59,-7],[135,46,49,-8],[148,22,26,-8],[151,3,4,-8]
 ];
 function eye(eye,head,s){
  eye.scale.x=.96;
  arc(head,hair,2.1,[[12*s,74,62],[23*s,77,59],[32*s,77,54],[42*s,73,46]]);
  arc(head,0xa16040,.65,[[17*s,51,59],[26*s,49,56],[35*s,50,51]]);
 }
 function smile(head){
  // Close-cut beard with a lower edge around the mouth and raised sideburns.
  shape(head,0x382925,[[-14,12,14,22],[-9,32,30,15],[0,43,39,10],
   [12,53,47,7],[25,58,55,5],[35,61,57,3]],(p,a,t)=>{
    p.y+=t**3*(27*Math.abs(sin(a))**4-21*Math.max(0,cos(a))**14);
    p.z-=t**2*8*Math.max(0,cos(a))**12;
    p.z+=Math.max(0,-cos(a))*18;
   },detail*2);
  arc(head,0x843e30,1.7,[[-17,23,56],[-8,20,58],[0,20,59],[9,21,58],[17,24,56]]);
  for(const s of [-1,1]){
   oval(head,hair,10*s,27,59,12,4,3).rotation.z=-s*.24;
   oval(head,hair,20*s,23,55,3,6,2.5).rotation.z=s*.42;
  }
 }
 function hairstyle(head){
  const crown=shape(head,hair,[[91,64,65,-4],[99,67,68,-5],[117,66,67,-5],
   [137,57,59,-6],[153,42,43,-6],[162,18,24,-5],[164,2,4,-5]],(p,a,t)=>{
    const front=cos(a),side=sin(a);
    p.y+=((front>0 ? 12-38*side**4 : -29+34*front)*(1-t)**2)
     +6*sin(PI*t)*side;
    const strand=sin(27*a-7*t)*sin(t*PI);
    p.x+=side*strand+8*t;
    p.z+=front*strand;
   },detail*3);
  crown.material.roughness=.54;
  shape(head,hair,[[30,37,18,-36],[45,55,28,-39],[74,64,38,-34],
   [104,65,50,-23],[123,60,54,-15],[141,46,43,-12],[152,27,28,-9],[156,7,10,-7]]);
  for(const s of [-1,1]){
   shape(head,hair,[[48,3,6,10,60*s],[67,7,14,9,60*s],
    [91,8,24,5,59*s],[113,9,22,0,53*s]]);
   for(let i=0;i<3;i++)arc(head,0x69584f,.8,[[63*s,61+i*4,19],[65*s,75+i*4,15],[66*s,83+i*5,4]]);
  }
 }

 const [panjabi,lungi,office]=outfits.map(()=>[]);
 const groups=[panjabi,lungi,office];
 const emerald=0x106057, gold=0xe9bf72, cream=0xfff0d6, mustard=0xe8a23e;
 const sky=0x9cc7e6, charcoal=0x283442, tie=0x842a44, leather=0x442a22;
 const textures=[],drapes=[];
 function print(part,key,map,segments){
  printed(part,key,segments);
  part.material.color.setHex(0xffffff);
  part.material.map=map;
  part.material.side=T.DoubleSide;
  textures.push(map);
  return part;
 }
 function checks(ctx,w,h){
  ctx.fillStyle='#23497a';ctx.fillRect(0,0,w,h);
  for(let axis=0;axis<2;axis++){
   for(let i=0;i<8;i++){
    const x=i*64;
    ctx.fillStyle='#69bec870';ctx.fillRect(x,0,25,h);
    ctx.fillStyle='#102949a0';ctx.fillRect(x+31,0,14,h);
    ctx.fillStyle='#d3e3d8';ctx.fillRect(x+4,0,2,h);ctx.fillRect(x+52,0,2,h);
   }
   ctx.transform(0,1,1,0,0,0);
  }
  ctx.fillStyle='#163050';ctx.fillRect(0,h-22,w,22);
  ctx.fillStyle='#ede3bb';ctx.fillRect(0,h-18,w,3);ctx.fillRect(0,h-9,w,2);
 }
 function embroidery(ctx,w,h){
  ctx.fillStyle='#106057';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#e9bf72';ctx.lineWidth=2;
  for(const y of [h-7,h-13,h-32])ctx.strokeRect(0,y,w,1);
  for(let i=0;i<32;i++){
   ctx.save();ctx.translate(8+16*i,h-22);ctx.rotate(PI/4);
   ctx.strokeRect(-4,-4,8,8);ctx.restore();
  }
 }
 function drape(group,key,length,width,depth,paint){
  const segments=detail*2;
  const cloth=shape(body,cream,[[-length,width,depth],[-length*.92,width-2,depth-2],
   [-length*.6,width-8,depth-9],[-length*.3,124,97],[-36,116,88],
   [18,111,83],[63,106,80],[84,105,78]],(p,a,t)=>{
    const fold=(1-t)*(.024*sin(14*a)+.014*cos(8*a));
    p.x*=1+fold;
    p.z*=1+fold;
   },segments,Math.ceil(detail/8));
  group.push(print(cloth,key,makeCanvas(512,512,paint),segments));
  drapes.push(skirtMotion(cloth,spine,segments,11));
 }
 drape(panjabi,'panjabiHem',214,137,110,embroidery);
 drape(lungi,'lungiChecks',428,149,125,checks);

 const torso=[[65,101,75],[84,104,77],[133,105,76],[190,113,78],
  [228,121,78],[250,122,71],[266,109,62],[282,73,50],[294,39,37]];
 panjabi.push(shape(spine,emerald,torso),
  shape(spine,emerald,[[285,57,47],[296,45,43],[310,43,40]]),
  shape(spine,gold,[[306,44,41],[310,44,41]]));
 for(const s of [-1,1]){
  panjabi.push(arc(spine,gold,1.7,[[s*8,147,77],[s*10,205,79],[s*10,243,75],
   [s*10,268,62],[s*9,288,46],[s*9,308,40]]));
 }
 for(const [y,z] of [[157,78],[181,79],[205,80],[229,79],[253,71],[277,55],[300,43]]){
  panjabi.push(oval(spine,gold,0,y,z,3.6,3.6,2.7));
 }
 lungi.push(shape(spine,mustard,[[64,113,86],[85,110,83],[100,108,81],...torso.slice(2)]),
  shape(spine,0xba6c23,[[284,65,51],[289,55,46],[296,40,38]]));
 office.push(shape(spine,sky,[[12,104,74],[35,107,78],...torso]),
  shape(spine,charcoal,[[-49,75,52],[-28,103,70],[12,107,76],[28,104,74]]),
  shape(spine,leather,[[13,109,78],[31,109,78]]),
  oval(spine,0xbfb9a8,0,22,78,15,9,3),
  shape(spine,tie,[[48,1,1,80],[64,19,4,80],[139,15,4,79],[220,10,4,81],
   [252,9,4,74],[272,8,4,61]]),
  shape(spine,tie,[[259,8,6,69],[276,16,8,59],[282,12,7,53]]));
 for(const s of [-1,1]){
  office.push(shape(spine,0xcde5f6,[[248,1,2,71,s*32],[270,18,5,60,s*31],
   [287,23,7,41,s*25],[301,13,7,27,s*29]]));
 }
 function shirtLayers(top,hem,collar){
  waistband.visible=top.visible=hem.visible=collar.visible=false;
 }
 function sleeve(arm,elbow,hand,short){
  short.forEach(p=>p.visible=false);
  const side=Math.sign(arm.position.x);
  arm.position.x=side*111;
  hand.scale.setScalar(1.08);
  lungi.push(shape(arm,mustard,[[-92,40,41],[-37,41,43],[7,40,41],[26,30,33],[36,12,13]]),
   shape(arm,0xba6c23,[[-94,41,42],[-89,41,42]]));
  for(const [group,color,edge] of [[panjabi,emerald,gold],[office,sky,0xcde5f6]]){
   group.push(limb(arm,elbow,[[-279,24,25],[-249,28,29],[-182,33,34],
    [-139,34,35],[-63,39,41],[4,41,42],[27,31,33],[36,10,12]],50,color),
    shape(elbow,edge,[[-145,24,25],[-137,25,26]]));
  }
  if(side>0){
   shape(hand,leather,[[0,20,20],[15,21,20]]);
   oval(hand,0xd0b990,0,8,20,12,12,4);
   oval(hand,0x203042,0,8,23,10,10,2);
  }
 }
 function shorts(short,hip,knee,leg){
  short.forEach(p=>p.visible=false);
  lungi.push(leg);
  panjabi.push(limb(hip,knee,[[-450,31,33],[-429,33,34],[-367,38,41],[-260,38,39],
   [-234,37,38],[-150,37,39],[-65,38,40],[10,35,37]],64,cream));
  office.push(limb(hip,knee,[[-463,39,43],[-447,42,45],[-390,39,42],[-306,40,44],
   [-234,42,46],[-144,48,51],[-56,53,60],[-8,53,58],[18,40,46]],64,charcoal));
 }
 function shoe(foot,sandals){
  panjabi.push(...sandals);
  lungi.push(...sandals);
  office.push(shape(foot,0x231c19,[[-55,32,71,25],[-51,36,76,25],[-43,36,76,25]]),
   shape(foot,leather,[[-44,36,76,25],[-29,35,74,24],[-20,34,67,18],[-5,31,49,2],[10,28,34,0]]));
  for(let i=0;i<3;i++)office.push(arc(foot,0x241c18,1.8,[[-16,-4-i*5,46+i*10],
   [0,-1-i*5,48+i*10],[16,-4-i*5,46+i*10]]));
 }
 function setOutfit(id){
  for(const group of groups)for(const part of group)part.visible=false;
  for(const part of groups[outfits.findIndex(item=>item.id===id)])part.visible=true;
 }
 return {outfits,faceRows,eye,smile,hair:hairstyle,shirtLayers,sleeve,shorts,shoe,setOutfit,
  update(head,legs,dt){for(const deform of drapes)deform(legs,dt);},
  dispose(){for(const map of textures)map.dispose();}
 };
}
