import { PI, sin, cos } from '../../shared/core.js';
import { mensWardrobe } from '../../shared/mensWardrobe.js';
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

function father(kit){
 const {shape,oval,arc,hair,detail}=kit;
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

 return {...mensWardrobe(kit,outfits),faceRows,eye,smile,hair:hairstyle};
}
