import { T, PI, sin, cos, makeCanvas, mix } from '../../shared/core.js';
import { skirtMotion } from '../../shared/skirt-motion.js';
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

function mother({shape,oval,arc,mesh,printed,limb,body,spine,hair,detail,waistband}){
 const gold=0xe6ac4e, red=0xa62435, ivory=0xffedcb, teal=0x087674, blue=0x303d78;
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

 const groups=outfits.map(()=>[]);
 const [sari,salwar,kurti]=groups;
 const fabrics=[], drapes=[];
 const keep=(group,part)=>{group.push(part);return part;};
 function fabric(part,group,key,map,segments=0){
  printed(part,key,segments);
  part.material.map=map;
  part.material.color.setHex(0xffffff);
  part.material.side=T.DoubleSide;
  fabrics.push(map);
  return keep(group,part);
 }
 function cloth(base,border,motif,columns,rows){
  return makeCanvas(512,512,(ctx,w,h)=>{
   ctx.fillStyle=base;
   ctx.fillRect(0,0,w,h);
   ctx.fillStyle=motif;
   for(let j=0;j<rows;j++) for(let i=0;i<columns;i++){
    const x=w*(i+.25+.5*(j%2))/columns,y=h*(j+.5)/rows;
    ctx.save();
    ctx.translate(x,y);
    for(let k=0;k<4;k++){
     ctx.rotate(PI/2);
     ctx.beginPath();ctx.ellipse(0,6,2.3,4,0,0,2*PI);ctx.fill();
    }
    ctx.restore();
   }
   ctx.fillStyle=border;ctx.fillRect(0,h-46,w,46);
   ctx.fillStyle='#edb852';
   for(const offset of [4,10,37,46,54])ctx.fillRect(0,h-offset,w,3);
   for(let i=0;i<32;i++){
    ctx.beginPath();ctx.moveTo(i*16,h-24);ctx.lineTo(i*16+8,h-32);
    ctx.lineTo(i*16+16,h-24);ctx.lineTo(i*16+8,h-16);ctx.fill();
   }
  });
 }
 function lower(group,key,length,width,depth,map){
  const segments=detail*2;
  const skirt=shape(body,ivory,[[-length,width,depth],[-length*.92,width-4,depth-3],
   [-length*.65,width-12,depth-12],[-length*.32,126,98],[-35,117,88],
   [20,111,81],[76,99,72],[100,96,69]],(p,a,t)=>{
    const pleat=(.032*cos(18*a)+.028*cos(28*a)*Math.max(0,cos(a))**8)*(1-t);
    p.x*=1+pleat;p.z*=1+pleat;
   },segments,Math.ceil(detail/8));
  fabric(skirt,group,key,map,segments);
  drapes.push(skirtMotion(skirt,spine,segments,13));
 }
 lower(sari,'cotton',444,151,128,cloth('#ffedcb','#ae2036','#bb674b',16,11));
 lower(salwar,'kameez',226,139,118,cloth('#087674','#06474d','#8dd1ba',12,6));
 lower(kurti,'blockPrint',174,137,111,cloth('#303d78','#a53252','#e6b475',16,6));

 const bodice=[[87,94,68],[100,96,72],[133,94,71],[175,101,76,3],
  [208,106,80,5],[235,105,74,3],[259,102,63],[278,76,48],[292,40,37]];
 keep(sari,shape(spine,red,bodice));
 fabric(shape(spine,teal,bodice),salwar,'tealTop',cloth('#087674','#087674','#8dd1ba',12,5));
 fabric(shape(spine,blue,bodice),kurti,'blueTop',cloth('#303d78','#303d78','#e6b475',16,6));

 // Each row runs from one edge of the folded cloth to the other.
 function wrap(group,rows,color,border){
  const vertices=[],uv=[],faces=[],steps=24;
  rows.forEach(([ax,ay,az,bx,by,bz,bulge],i)=>{
   for(let j=0;j<=steps;j++){
    const t=j/steps, k=vertices.length/3;
    const x=mix(ax,bx,t), y=mix(ay,by,t);
    let z=mix(az,bz,t)+bulge*sin(PI*t);
    // Fit the inner surface of the wrap to the curved blouse.
    if(y<277){
     let row=1;
     while(row<bodice.length-1 && y>bodice[row][0]) row++;
     const low=bodice[row-1], high=bodice[row];
     const u=T.MathUtils.clamp((y-low[0])/(high[0]-low[0]),0,1);
     const radius=mix(low[1],high[1],u)+7;
     const depth=mix(low[2],high[2],u)+7;
     const floor=depth*Math.sqrt(Math.max(0,1-(x/radius)**2));
     z=Math.sign(z)*Math.max(Math.abs(z),floor+mix(low[3]||0,high[3]||0,u)*Math.sign(z));
    }
    vertices.push(x,y,z+2*sin(8*PI*t));
    uv.push(t,1-i/(rows.length-1));
    if(i&&j) faces.push(k-steps-2,k-1,k,k-steps-2,k,k-steps-1);
   }
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(faces);g.computeVertexNormals();
  const map=makeCanvas(256,512,(ctx,w,h)=>{
   ctx.fillStyle=color;ctx.fillRect(0,0,w,h);
   for(const x of [0,w-37]){
    ctx.fillStyle=border;ctx.fillRect(x,0,37,h);
    ctx.fillStyle='#f7bd57';
    for(const dx of [3,8,31])ctx.fillRect(x+dx,0,2,h);
   }
   ctx.fillStyle=border;
   for(let y=0;y<h;y+=32)for(let x=60;x<215;x+=44){
    ctx.beginPath();ctx.ellipse(x,y,4,2,.7,0,2*PI);ctx.fill();
   }
  });
  const part=mesh(spine,g,group===sari?0xffeaca:0xe9912b);
  part.material.color.setHex(0xffffff);part.material.map=map;part.material.side=T.DoubleSide;
  fabrics.push(map);keep(group,part);
 }
 wrap(sari,[
  [-97,92,5,97,92,12,67],[-100,162,7,100,117,14,73],
  [-79,182,60,104,158,13,48],[-34,216,85,108,187,11,34],
  [9,251,77,108,225,12,29],[35,279,48,107,261,9,20],
  [41,293,9,105,279,-9,9],[35,279,-43,111,252,-32,-12],
  [12,227,-81,104,190,-47,-12],[10,131,-77,99,117,-42,-13],
  [16,61,-85,100,55,-51,-12]
 ],'#ffedcb','#b22437');
 wrap(salwar,[
  [-85,263,-39,-43,285,-22,-9],[-96,277,10,-41,295,6,5],
  [-91,239,52,-37,268,61,9],[-71,192,74,-29,241,82,7],
  [0,153,86,0,221,91,5],[73,197,75,32,244,81,8],
  [94,248,44,39,274,55,5],[96,281,4,43,296,0,5],
  [100,242,-44,43,261,-61,-6],[88,92,-67,23,85,-84,-7],
  [98,-45,-77,33,-54,-107,-5]
 ],'#f7ac43','#bf4b29');
 for(const s of [-1,1]){
  keep(kurti,arc(spine,gold,3,[[46*s,289,17],[38*s,271,48],[23*s,252,68],[0,231,83]]));
 }
 keep(kurti,arc(spine,gold,2,[[0,233,83],[0,209,87],[0,174,81]]));
 for(let i=0;i<4;i++)keep(kurti,oval(spine,red,0,228-i*15,86,4,4,3));
 arc(spine,gold,1.8,[[-36,302,0],[-34,286,35],[0,262,64],[34,286,35],[36,302,0]]);
 oval(spine,gold,0,258,67,6,8,3);
 function sleeve(arm,elbow,hand,short){
  short.forEach(p=>p.visible=false);
  keep(sari,shape(arm,red,[[-104,34,36],[-65,36,38],[0,38,40],[30,29,30],[40,10,13]]));
  keep(sari,shape(arm,gold,[[-106,35,37],[-99,35,37]]));
  for(const [group,color,end] of [[salwar,teal,-258],[kurti,blue,-192]]){
   keep(group,limb(arm,elbow,[[end,29,29],[-170,32,32],[-132,32,33],[-62,35,36],
    [0,38,40],[28,30,29],[40,10,11]],45,color));
   keep(group,shape(elbow,gold,[[end+137,30,30],[end+145,30,30]]));
  }
  for(const [y,color] of [[2,gold],[8,red],[13,gold]])shape(hand,color,[[y,19,19],[y+4,19,19]]);
 }
 function shorts(short,hip,knee,leg){
  short.forEach(p=>p.visible=false);
  leg.visible=false;
  const loose=limb(hip,knee,[[-454,25,25],[-433,29,31],[-370,42,43],[-279,41,43],
   [-234,37,38],[-181,36,37],[-80,36,37],[10,32,33]],60,ivory);
  sari.push(loose);
  salwar.push(loose);
  keep(kurti,limb(hip,knee,[[-455,49,49],[-388,48,49],[-272,42,43],[-234,39,40],
   [-162,36,38],[-70,36,37],[8,32,33]],60,0xaa3454));
  keep(kurti,shape(knee,gold,[[-222,50,50],[-215,50,50]]));
 }
 function shirtLayers(top,hem,collar){
  waistband.visible=top.visible=hem.visible=collar.visible=false;
 }
 function setOutfit(id){
  for(const group of groups) for(const part of group) part.visible=false;
  const selected=groups[outfits.findIndex(item=>item.id===id)];
  for(const part of selected)part.visible=true;
 }
 return {outfits,faceRows,eye,smile,hair:hairstyle,shirtLayers,sleeve,shorts,shoe(){},
  setOutfit,update(head,legs,dt){for(const deform of drapes)deform(legs,dt);},
  dispose(){for(const map of fabrics)map.dispose();}
 };
}
