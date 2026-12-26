import { T, makeCanvas, sin, cos, PI } from './core.js';
import { skirtMotion } from './skirt-motion.js';

export function mensWardrobe({shape,oval,arc,printed,limb,body,spine,detail,waistband},outfits,design){
 const [panjabi,lungi,shirtSet]=outfits.map(()=>[]);
 const groups=[panjabi,lungi,shirtSet];
 const {tunic=0x106057,gold=0xe9bf72,cream=0xfff0d6,tee=0xe8a23e,trim=0xba6c23,
  shirt=0x9cc7e6,pants=0x283442,checksColors=['#23497a','#69bec870','#102949a0','#163050'],
  vest,fatua}=design ?? {};
 const tie=0x842a44, leather=0x442a22;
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
  ctx.fillStyle=checksColors[0];ctx.fillRect(0,0,w,h);
  for(let axis=0;axis<2;axis++){
   for(let i=0;i<8;i++){
    const x=i*64;
    ctx.fillStyle=checksColors[1];ctx.fillRect(x,0,25,h);
    ctx.fillStyle=checksColors[2];ctx.fillRect(x+31,0,14,h);
    ctx.fillStyle='#d3e3d8';ctx.fillRect(x+4,0,2,h);ctx.fillRect(x+52,0,2,h);
   }
   ctx.transform(0,1,1,0,0,0);
  }
  ctx.fillStyle=checksColors[3];ctx.fillRect(0,h-22,w,22);
  ctx.fillStyle='#ede3bb';ctx.fillRect(0,h-18,w,3);ctx.fillRect(0,h-9,w,2);
 }
 function embroidery(ctx,w,h){
  ctx.fillStyle='#'+tunic.toString(16).padStart(6,'0');ctx.fillRect(0,0,w,h);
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
 panjabi.push(shape(spine,vest ?? tunic,torso),
  shape(spine,tunic,[[285,57,47],[296,45,43],[310,43,40]]),
  shape(spine,gold,[[306,44,41],[310,44,41]]));
 if(vest){
  panjabi.push(shape(spine,gold,[[87,105,78],[92,106,79]]));
  for(const s of [-1,1])panjabi.push(arc(spine,gold,1.4,[[s*8,88,78],[s*8,120,78],[s*8,148,78]]));
  panjabi.push(oval(spine,gold,0,117,79,3.6,3.6,2.7));
 }
 for(const s of [-1,1]){
  panjabi.push(arc(spine,gold,1.7,[[s*8,147,77],[s*10,205,79],[s*10,243,75],
   [s*10,268,62],[s*9,288,46],[s*9,308,40]]));
 }
 for(const [y,z] of [[157,78],[181,79],[205,80],[229,79],[253,71],[277,55],[300,43]]){
  panjabi.push(oval(spine,gold,0,y,z,3.6,3.6,2.7));
 }
 lungi.push(shape(spine,tee,[[64,113,86],[85,110,83],[100,108,81],...torso.slice(2)]),
  shape(spine,trim,[[284,65,51],[289,55,46],[296,40,38]]));
 shirtSet.push(shape(spine,pants,[[-49,75,52],[-28,103,70],[12,107,76],[28,104,74]]),
  shape(spine,leather,[[13,109,78],[31,109,78]]),
  oval(spine,fatua ? 0xc29361 : 0xbfb9a8,0,22,78,15,9,3));
 if(fatua){
  const top=shape(spine,shirt,[[12,104,75],[35,107,78],...torso]);
  shirtSet.push(print(top,'fatua',makeCanvas(512,512,(ctx,w,h)=>{
   ctx.fillStyle='#'+shirt.toString(16).padStart(6,'0');ctx.fillRect(0,0,w,h);
   ctx.fillStyle='#ffd692';
   for(let y=20;y<h;y+=40)for(let x=8;x<w;x+=32){
    ctx.save();ctx.translate(x+y%80/2,y);ctx.rotate(PI/4);
    ctx.fillRect(-3,-3,6,6);ctx.restore();
   }
   for(const y of [h-6,h-12,h-20])ctx.fillRect(0,y,w,3);
  })),shape(spine,fatua,[[285,57,47],[297,44,42],[305,43,40]]));
  for(const s of [-1,1])shirtSet.push(arc(spine,fatua,3,[[s*9,193,79],[s*9,230,79],[s*9,263,66],[s*9,292,44]]));
  for(const [y,z] of [[207,80],[231,79],[255,70],[279,55]])shirtSet.push(oval(spine,gold,0,y,z,4,4,3));
 }else{
  shirtSet.push(shape(spine,shirt,[[12,104,74],[35,107,78],...torso]),
   shape(spine,tie,[[48,1,1,80],[64,19,4,80],[139,15,4,79],[220,10,4,81],
    [252,9,4,74],[272,8,4,61]]),
   shape(spine,tie,[[259,8,6,69],[276,16,8,59],[282,12,7,53]]));
  for(const s of [-1,1]){
   shirtSet.push(shape(spine,0xcde5f6,[[248,1,2,71,s*32],[270,18,5,60,s*31],
    [287,23,7,41,s*25],[301,13,7,27,s*29]]));
  }
 }
 function shirtLayers(top,hem,collar){
  waistband.visible=top.visible=hem.visible=collar.visible=false;
 }
 function sleeve(arm,elbow,hand,short){
  short.forEach(p=>p.visible=false);
  const side=Math.sign(arm.position.x);
  arm.position.x=side*111;
  hand.scale.setScalar(1.08);
  lungi.push(shape(arm,tee,[[-92,40,41],[-37,41,43],[7,40,41],[26,30,33],[36,12,13]]),
   shape(arm,trim,[[-94,41,42],[-89,41,42]]));
  for(const [group,color,edge] of [[panjabi,tunic,gold],[shirtSet,shirt,fatua ?? 0xcde5f6]]){
   if(group===shirtSet && fatua){
    shirtSet.push(shape(arm,shirt,[[-116,39,40],[-56,41,42],[6,40,41],[27,31,33],[36,10,12]]),
     shape(arm,edge,[[-118,40,41],[-109,40,41]]));
    continue;
   }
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
  shirtSet.push(limb(hip,knee,[[-463,39,43],[-447,42,45],[-390,39,42],[-306,40,44],
   [-234,42,46],[-144,48,51],[-56,53,60],[-8,53,58],[18,40,46]],64,pants));
 }
 function shoe(foot,sandals){
  panjabi.push(...sandals);
  lungi.push(...sandals);
  shirtSet.push(shape(foot,fatua ? 0xfff3dc : 0x231c19,[[-55,32,71,25],[-51,36,76,25],[-43,36,76,25]]),
   shape(foot,fatua ? 0x223355 : leather,[[-44,36,76,25],[-29,35,74,24],[-20,34,67,18],[-5,31,49,2],[10,28,34,0]]));
  for(let i=0;i<3;i++)shirtSet.push(arc(foot,0x241c18,1.8,[[-16,-4-i*5,46+i*10],
   [0,-1-i*5,48+i*10],[16,-4-i*5,46+i*10]]));
 }
 function setOutfit(id){
  for(const group of groups)for(const part of group)part.visible=false;
  for(const part of groups[outfits.findIndex(item=>item.id===id)])part.visible=true;
 }
 return {outfits,shirtLayers,sleeve,shorts,shoe,setOutfit,
  update(head,legs,dt){for(const deform of drapes)deform(legs,dt);},
  dispose(){for(const map of textures)map.dispose();}
 };
}
