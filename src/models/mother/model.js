import { PI, sin, cos } from '../../shared/core.js';
import { womensWardrobe } from '../../shared/womensWardrobe.js';
import { create as createFigure } from '../child/model.js';

const outfits = [
 {id:'lal-paar',name:'Lal Paar Saree',detail:'Ivory cotton, red and gold border, pleated anchal'},
 {id:'salwar',name:'Salwar Kameez',detail:'Teal floral kameez, cream salwar and saffron orna'},
 {id:'kurti',name:'Kurti & Palazzo',detail:'Indigo block print, embroidered neckline and wide trousers'}
];

export function create(quality='High'){
 return createFigure(quality,{
  name:'human_mother_33_01',scale:.0017,headScale:.91,
  skin:0xc88254,hair:0x21171a,style:mother
 });
}

function mother(kit){
 const {shape,oval,arc,hair,detail}=kit;
 const gold=0xe6ac4e;
 const faceRows=[
  [-9,7,12,23],[-6,18,23,18],[2,29,33,15],[14,41,42,12],
  [28,52,52,6],[40,58,57,3],[52,60,61,1],[60,62,63,-1],[75,63,64,-3],
  [94,63,63,-4],[114,58,59,-6],[134,45,47,-6],[145,22,26,-7],[148,4,5,-7]
 ];
 function eye(eye,head,s){
  eye.scale.x=.98;
  arc(eye,0x30191a,1.25,[[-12*s,2,1],[0,6,3],[10*s,5,2],[16*s,4,0]]);
  oval(head,gold,64*s,33,8,3,4,3);
  oval(head,gold,64*s,24,8,6,6,5);
  oval(head,0xffedd0,64*s,18,8,2.6,3,2.6);
 }
 function smile(head){
  oval(head,0xa8192a,0,80,61,3.5,4,1.7);
  oval(head,gold,-8,37,66,1.7,1.7,1.6);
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
  shape(head,0x291d20,[[5,12,10,-78],[14,33,25,-81],[36,42,35,-85],
   [58,38,29,-84],[74,18,16,-79],[76,4,5,-79]],(p,a,t)=>{
    const strand=sin(12*a+6*t)*1.6;
    p.z+=strand*cos(a);
    p.x+=strand*sin(a);
   },detail*2);
  for(const s of [-1,1]){
   shape(head,hair,[[46,2,4,5,60*s],[70,8,17,10,59*s],[92,12,23,20,53*s],
    [107,16,19,33,41*s],[118,16,12,42,24*s],[125,5,6,45,6*s]]);
  }
  for(let i=-3;i<=3;i++) oval(head,0xffefd2,i*8,58-1.1*i*i,-107+i*i,5,5,5);
 }

 return {...womensWardrobe(kit,outfits),faceRows,eye,smile,hair:hairstyle};
}
