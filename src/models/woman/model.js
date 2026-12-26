import { T, PI, sin, cos } from '../../shared/core.js';
import { womensWardrobe } from '../../shared/womensWardrobe.js';
import { satinSet } from './satin.js';
import { create as createFigure } from '../child/model.js';

const outfits = [
 {id:'jamdani',name:'Jamdani Saree',detail:'Violet saree with woven diamond motifs and a fuchsia border'},
 {id:'anarkali',name:'Anarkali & Orna',detail:'Flared coral kameez, cream salwar and deep teal orna'},
 {id:'mustard',name:'Mustard Kurti & Palazzo',detail:'Gold block print with emerald palazzo trousers'},
 {id:'underwear',name:'Bra & Briefs',detail:'Teal sports bra and matching high-waisted briefs with mint trim'},
 {id:'ruby',name:'Ruby Red Bra & Briefs',detail:'Sweetheart neckline, scalloped edging and gold-centred bows'},
 {id:'satin',name:'Crimson Satin & Lace',detail:'Gathered satin bra with floral lace, a pendant and matching bow briefs'}
];
const skin=0xd38c61;
const design={
 blouse:0x94245e,trousers:0x106052,diamonds:true,flare:true,
 sariPrint:['#593795','#d23881','#ffdfa0'],anchal:'#d23881',
 kameez:['#d94854','#9a233c','#ffcf98'],orna:['#086668','#6cdbbb'],
 kurtiPrint:['#e89c21','#106052','#8b401d']
};

export function create(quality='High'){
 return createFigure(quality,{
  name:'human_woman_23_01',scale:.00169,headScale:.94,
  skin,hair:0x27191b,style:woman
 });
}

function woman(kit){
 const {shape,oval,arc,hair,detail}=kit;
 const gold=0xe6ac4e;
 const faceRows=[
  [-9,7,12,23],[-6,18,23,18],[2,32,33,15],[14,44,42,12],
  [28,54,52,6],[40,58,57,3],[52,60,61,1],[60,62,63,-1],[75,63,64,-3],
  [94,63,63,-4],[114,58,59,-6],[134,45,47,-6],[145,22,26,-7],[148,4,5,-7]
 ];
 function eye(eye,head,s){
  eye.scale.x=1.08;
  arc(eye,0x30191a,1.25,[[-12*s,2,1],[0,6,3],[10*s,5,2],[16*s,4,0]]);
  oval(head,gold,64*s,33,8,3,4,3);
  oval(head,0x12887e,64*s,24,8,4,7,4);
  oval(head,0xffedd0,64*s,18,8,2.6,3,2.6);
 }
 function smile(head){
  oval(head,0x75254b,0,80,61,2.5,2.5,1.7);

  arc(head,0xa64841,2,[[-16,24,55],[-6,22,59],[0,21,60],[6,22,59],[16,24,55]]);
  arc(head,0xcc675d,2.3,[[-14,22,55],[0,18.5,58],[14,22,55]]);
  arc(head,0x763635,.8,[[-16,24,55],[0,20.5,60],[16,24,55]]);
 }
 function hairstyle(head){
  const crown=shape(head,hair,[[85,63,62,-4],[99,67,67,-5],[119,64,64,-6],
   [139,53,55,-8],[151,35,39,-8],[156,14,17,-8],[157,2,3,-8]],(p,a,t)=>{
    const front=cos(a), side=sin(a);
    p.y+=(front>0 ? 22-39*side**2 : -17+38*front)*(1-t)**2;
    const ridge=.95*sin(34*a+10*t*side)*sin(t*PI);
    p.x+=ridge*side;
    p.z+=ridge*front;
   },detail*3);
  crown.material.roughness=.49;
  oval(head,hair,0,62,-50,59,52,33);
  // Gathered ponytail with a gold band and tapered, wavy locks.
  oval(head,hair,0,87,-76,37,35,30);
  shape(head,gold,[[68,27,23,-92],[80,28,25,-92]]);
  shape(head,hair,[[-171,2,3,-112,16],[-146,21,18,-118,8],[-98,32,23,-119,-4],
   [-43,38,30,-112,3],[12,41,33,-106],[48,36,31,-99],[71,24,22,-93]],(p,a,t)=>{
    const strand=sin(19*a+5*t)*1.4;
    p.z+=strand*cos(a);p.x+=strand*sin(a);
   },detail*2);
  for(const s of [-1,1]){
   shape(head,hair,[[46,2,4,5,60*s],[70,8,17,10,59*s],[92,12,23,20,53*s],
    [107,16,19,33,41*s],[118,16,12,42,24*s],[125,5,6,45,6*s]]);
  }
  shape(head,hair,[[64,2,3,37,-54],[84,8,10,49,-46],[104,16,10,56,-29],
   [118,20,11,55,-10],[129,13,8,47,10],[139,5,6,32,18]]);
 }

 const wardrobe=womensWardrobe(kit,outfits,design);
 const {spine,body}=kit;
 const teal=0x105363, mint=0x79d9c6;
 // The rig normally stops beneath the sleeves and skirt. Complete those
 // sections for both sets, using the same joint frames as the limbs.
 const base=[
  shape(spine,skin,[[28,85,58],[56,90,64],[98,84,60],[131,86,62],[165,94,69],
   [210,97,72,4],[239,99,68,2],[259,98,58],[275,82,47],[288,48,37],[296,34,32]])
 ];
 const sport=[
  shape(spine,teal,[[157,95,71],[179,99,75,3],[206,103,79,5],[228,104,75,4],
   [243,103,68,2]],(p,a,t)=>{p.y-=t**3*(19*sin(a)**4+8*cos(a)**12);}),
  shape(spine,mint,[[154,95,71],[158,96,72],[164,97,73]]),
  shape(body,teal,[[-55,18,31],[-44,66,51],[-25,96,65],[1,103,73],
   [29,101,72],[58,94,68]]),
  shape(body,mint,[[51,97,70],[60,95,69],[64,94,68]])
 ];
 // Keep the waist inside the pelvis-mounted band as the chest bends.
 const torso=base[0].geometry;
 const position=torso.attributes.position;
 const rest=position.clone();
 const inverse=new T.Quaternion(), anchored=new T.Vector3(), point=new T.Vector3();
 const weights=new Float32Array(position.count);
 for(let i=0;i<weights.length;i++){
  weights[i]=1-T.MathUtils.smoothstep(rest.getY(i),56,152);
 }
 const ruby=0xc61436, wine=0x800e2b, rose=0xff8690;
 const neckline=a=>23*sin(a)**4+24*cos(a)**22+9*Math.max(0,-cos(a));
 const red=[
  shape(spine,ruby,[[166,97,74,1],[187,101,78,4],[209,105,80,5],
   [231,105,77,4],[246,103,71,2]],(p,a,t)=>{p.y-=t**3*neckline(a);},detail*2),
  shape(spine,rose,[[240,105,76,3],[246,104,73,2]],(p,a,t)=>{
   p.y-=neckline(a)+2*(1-t)*cos(24*a);
   p.z+=9*cos(a)**15;
  },detail*3,2),
  shape(spine,wine,[[158,96,72],[167,98,75,1],[172,99,76,2]],
   (p,a,t)=>{p.y+=2*(1-t)*cos(24*a);},detail*3,2),
  shape(body,ruby,[[-55,18,31],[-43,58,49],[-20,95,65],[4,104,74],[37,100,72]]),
  shape(body,wine,[[29,102,74],[39,101,73],[48,98,71]],
   (p,a,t)=>{p.y-=10*Math.max(0,cos(a))**10+2*t*cos(24*a);},detail*3,2)
 ];
 for(const [parent,y,z] of [[spine,217,86],[body,31,75]]){
  for(const s of [-1,1]){
   red.push(oval(parent,rose,s*8,y+1,z,7,5,3));
   red.at(-1).rotation.z=s*.42;
  }
  red.push(oval(parent,gold,0,y,z+3,3.8,3.8,3));
 }
 for(const s of [-1,1]){
  sport.push(arc(spine,teal,8,[[50*s,225,65],[54*s,246,56],[57*s,273,37],
   [58*s,285,0],[57*s,273,-37],[54*s,246,-53],[50*s,222,-62]]));
  red.push(arc(spine,ruby,5,[[56*s,235,65],[58*s,249,54],[60*s,273,35],
   [61*s,284,0],[60*s,273,-35],[58*s,246,-53],[54*s,220,-62]]));
 }
 const satin=satinSet(kit);
 return {...wardrobe,faceRows,eye,smile,hair:hairstyle,
  dispose(){
   satin.dispose();
   wardrobe.dispose();
  },
  update(head,legs,dt){
   if(!base[0].visible)return wardrobe.update(head,legs,dt);
   inverse.copy(spine.quaternion).invert();
   for(let i=0;i<weights.length;i++){
    if(!weights[i])continue;
    point.fromBufferAttribute(rest,i);
    anchored.copy(point).applyQuaternion(inverse);
    point.lerp(anchored,weights[i]);
    position.setXYZ(i,point.x,point.y,point.z);
   }
   position.needsUpdate=true;
   torso.computeVertexNormals();
  },
  sleeve(arm,elbow,hand,short){
   wardrobe.sleeve(arm,elbow,hand,short);
   const s=Math.sign(arm.position.x);
   base.push(shape(arm,skin,[[-80,25,26,0,5*s],[-61,27,28,0,5*s],
    [-28,29,31,0,3*s],[2,32,34],[21,27,28,0,-5*s],[32,12,13,0,-10*s],[34,3,4,0,-12*s]]));
  },
  shorts(short,hip,knee,leg){
   wardrobe.shorts(short,hip,knee,leg);
   base.push(leg,shape(hip,skin,[[-131,36,38],[-111,37,39],[-80,41,44],
    [-48,45,48],[-22,44,47],[-8,35,38]]));
   sport.push(shape(hip,teal,[[-54,46,50],[-30,49,55],[-5,49,56],[16,42,49],[28,23,30]]));
   const side=Math.sign(hip.position.x);
   satin.addHip(hip,side);
   red.push(shape(hip,ruby,[[-32,47,52],[-12,49,55],[8,47,52],[23,36,40]],
    (p,a,t)=>{p.y+=side*16*sin(a)*(1-t);}));
  },
  setOutfit(id){
   wardrobe.setOutfit(id);
   for(const part of base)part.visible=id==='underwear'||id==='ruby'||id==='satin';
   for(const part of satin.parts)part.visible=id==='satin';
   for(const part of sport)part.visible=id==='underwear';
   for(const part of red)part.visible=id==='ruby';
  }
 };
}
