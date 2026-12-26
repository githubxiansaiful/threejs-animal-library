import { PI, sin, cos } from '../../shared/core.js';
import { mensWardrobe } from '../../shared/mensWardrobe.js';
import { create as createFigure } from '../child/model.js';

const outfits = [
 {id:'koti',name:'Koti & Panjabi',detail:'Midnight blue koti, ivory panjabi and pajama with gold trim'},
 {id:'checks',name:'Checked Lungi & Tee',detail:'Maroon check lungi with a mint cotton T-shirt'},
 {id:'fatua',name:'Block Print Fatua & Jeans',detail:'Rust cotton fatua, indigo jeans and lace-up sneakers'}
];
const design={
 tunic:0xfff0d6,vest:0x1a3659,tee:0x73cbb2,trim:0x1a655d,
 checksColors:['#862341','#ed915573','#34152caa','#481532'],
 shirt:0xb74424,fatua:0x672638,pants:0x224365
};

export function create(quality='High'){
 return createFigure(quality,{
  name:'human_man_25_01',scale:.00180,headScale:.94,
  skin:0xc17b50,hair:0x211b1a,style:man
 });
}

function man(kit){
 const {shape,oval,arc,hair,detail}=kit;
 const faceRows=[
  [-9,10,17,22],[-5,23,26,16],[2,35,36,11],[13,46,44,8],
  [28,54,53,5],[42,60,58,2],[52,62,61,0],[60,63,63,-1],
  [76,64,64,-3],[96,64,64,-5],[117,59,59,-7],[135,46,49,-8],[148,22,26,-8],[151,3,4,-8]
 ];
 function eye(eye,head,s){
  eye.scale.x=1.04;
  arc(head,hair,1.5,[[12*s,74,62],[23*s,78,59],[32*s,77,54],[42*s,73,46]]);
 }
 function smile(head){
  arc(head,0x9a4b3e,2,[[-18,24,55],[-9,21,58],[0,20,59],[9,21,58],[18,25,55]]);
  arc(head,0xbc6652,1.6,[[-11,19,57],[0,17,58],[11,19,57]]);
 }
 function hairstyle(head){
  shape(head,hair,[[96,65,65,-5],[116,62,63,-7],[136,50,52,-8],[151,27,31,-8],[155,3,5,-8]]);
  const crown=shape(head,hair,[[91,64,65,-4],[99,67,68,-5],[117,66,67,-5],
   [137,57,59,-6],[153,42,43,-6],[162,18,24,-5],[164,2,4,-5]],(p,a,t)=>{
    const front=cos(a),side=sin(a);
    p.y+=((front>0 ? 12-38*side**4 : -29+34*front)*(1-t)**2)
     +10*sin(PI*t)*side;
    const strand=sin(27*a-7*t)*sin(t*PI);
    p.x+=side*strand+10*t;
    p.z+=front*strand+17*Math.max(0,front)*sin(PI*t);
   },detail*3);
  crown.material.roughness=.54;
  shape(head,hair,[[30,37,18,-36],[45,55,28,-39],[74,64,38,-34],
   [104,65,50,-23],[123,60,54,-15],[141,46,43,-12],[152,27,28,-9],[156,7,10,-7]]);
  for(const s of [-1,1]){
   shape(head,hair,[[48,3,6,10,60*s],[67,7,14,9,60*s],
    [91,8,24,5,59*s],[113,9,22,0,53*s]]);
  }
 }

 return {...mensWardrobe(kit,outfits,design),faceRows,eye,smile,hair:hairstyle};
}
