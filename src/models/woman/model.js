import { PI, sin, cos } from '../../shared/core.js';
import { womensWardrobe } from '../../shared/womensWardrobe.js';
import { create as createFigure } from '../child/model.js';

const outfits = [
 {id:'jamdani',name:'Jamdani Saree',detail:'Violet saree with woven diamond motifs and a fuchsia border'},
 {id:'anarkali',name:'Anarkali & Orna',detail:'Flared coral kameez, cream salwar and deep teal orna'},
 {id:'mustard',name:'Mustard Kurti & Palazzo',detail:'Gold block print with emerald palazzo trousers'}
];
const design={
 blouse:0x94245e,trousers:0x106052,diamonds:true,flare:true,
 sariPrint:['#593795','#d23881','#ffdfa0'],anchal:'#d23881',
 kameez:['#d94854','#9a233c','#ffcf98'],orna:['#086668','#6cdbbb'],
 kurtiPrint:['#e89c21','#106052','#8b401d']
};

export function create(quality='High'){
 return createFigure(quality,{
  name:'human_woman_23_01',scale:.00169,headScale:.94,
  skin:0xd38c61,hair:0x27191b,style:woman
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

 return {...womensWardrobe(kit,outfits,design),faceRows,eye,smile,hair:hairstyle};
}
