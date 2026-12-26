import { T, PI, sin, cos, makeCanvas, mix } from './core.js';
import { skirtMotion } from './skirt-motion.js';

export function womensWardrobe({shape,oval,arc,printed,limb,body,spine,detail,waistband,mesh},styles,hairstyle,design){
 const outfits=[...styles,{id:'burqa',name:'Black Burqa & Hijab',detail:'Full-length black burqa, draped hijab, niqab and black shoes'}];
 const burqaIndex=outfits.length-1;
 const black=0x15171f, scarf=0x1a1d26, edging=0x2c303b;
 const uncovered=[];
 const {blouse=0xa62435, trousers=0xaa3454,
  sariPrint=['#ffedcb','#ae2036','#bb674b'], anchal='#b22437',
  kameez=['#087674','#06474d','#8dd1ba'], orna=['#f7ac43','#bf4b29'],
  kurtiPrint=['#303d78','#a53252','#e6b475'], flare=false, diamonds=false}=design ?? {};
 const gold=0xe6ac4e, ivory=0xffedcb;
 const tunic=parseInt(kameez[0].slice(1),16), top=parseInt(kurtiPrint[0].slice(1),16);
 const groups=outfits.map(()=>[]);
 const burqa=groups[burqaIndex];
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
    if(diamonds){
     ctx.rotate(PI/4);
     ctx.fillRect(-5,-5,10,10);
     ctx.fillStyle=base;ctx.fillRect(-2,-2,4,4);
    }else for(let k=0;k<4;k++){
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
 lower(sari,'cotton',444,151,128,cloth(...sariPrint,16,11));
 lower(salwar,'kameez',flare?302:226,flare?168:139,flare?138:118,cloth(...kameez,12,6));
 lower(kurti,'blockPrint',174,137,111,cloth(...kurtiPrint,16,6));
 lower(burqa,'burqa',449,159,135,makeCanvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#15171f';ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#292c36';ctx.fillRect(0,h-5,w,2);
 }));
 // Soft folds continue from the waist under the shoulder drape.
 function folds(p,a,t){
  const pleat=(1-t)*(.036*sin(11*a+2*t)+.023*cos(17*a-3*t));
  p.x*=1+pleat;p.z*=1+pleat;
 }
 burqa.push(
  shape(spine,black,[[76,93,68],[103,98,72],[166,108,82],[225,112,84],[260,108,70],[288,62,48]],folds,detail*2),
  shape(spine,scarf,[[164,112,99],[189,116,100],[232,126,94],[270,119,81],
   [294,93,74],[315,76,64],[337,57,51]],(p,a,t)=>{
    folds(p,a,t);
    p.y+=(1-t)**2*(70*sin(a)**2+9*sin(3*a));
   },detail*2));

 function hair(head){
  const start=head.children.length;
  hairstyle(head);
  uncovered.push(...head.children.slice(start));
  // The eye slit and veil follow head turns independently of the shoulders.
  burqa.push(
   shape(head,black,[[70,75,74,-2],[95,74,75,-4],[122,67,69,-6],
    [144,51,54,-7],[159,29,31,-7],[164,3,4,-7]],null,detail*2),
   shape(head,scarf,[[15,80,56,-22],[50,77,62,-19],[76,75,63,-15],[98,71,61,-14]],
    (p,a)=>{p.z+=12*sin(a)**2;},detail*2),
   shape(head,black,[[-86,105,113],[-42,91,94],[1,80,79],[31,76,77],[49,75,74]],
    (p,a,t)=>{folds(p,a,t);p.y+=(41*sin(a)**2+6*sin(2*a))*(1-t)**2;},detail*2),
   shape(head,edging,[[47,76,75],[50,75,75]],null,detail*2));
 }

 const bodice=[[87,94,68],[100,96,72],[133,94,71],[175,101,76,3],
  [208,106,80,5],[235,105,74,3],[259,102,63],[278,76,48],[292,40,37]];
 keep(sari,shape(spine,blouse,bodice));
 fabric(shape(spine,tunic,bodice),salwar,'tealTop',cloth(kameez[0],kameez[0],kameez[2],12,5));
 fabric(shape(spine,top,bodice),kurti,'blueTop',cloth(kurtiPrint[0],kurtiPrint[0],kurtiPrint[2],16,6));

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
 ],sariPrint[0],anchal);
 wrap(salwar,[
  [-85,263,-39,-43,285,-22,-9],[-96,277,10,-41,295,6,5],
  [-91,239,52,-37,268,61,9],[-71,192,74,-29,241,82,7],
  [0,153,86,0,221,91,5],[73,197,75,32,244,81,8],
  [94,248,44,39,274,55,5],[96,281,4,43,296,0,5],
  [100,242,-44,43,261,-61,-6],[88,92,-67,23,85,-84,-7],
  [98,-45,-77,33,-54,-107,-5]
 ],...orna);
 for(const s of [-1,1]){
  keep(kurti,arc(spine,gold,3,[[46*s,289,17],[38*s,271,48],[23*s,252,68],[0,231,83]]));
 }
 keep(kurti,arc(spine,gold,2,[[0,233,83],[0,209,87],[0,174,81]]));
 for(let i=0;i<4;i++)keep(kurti,oval(spine,blouse,0,228-i*15,86,4,4,3));
 uncovered.push(arc(spine,gold,1.8,[[-36,302,0],[-34,286,35],[0,262,64],[34,286,35],[36,302,0]]),
  oval(spine,gold,0,258,67,6,8,3));
 function sleeve(arm,elbow,hand,short){
  short.forEach(p=>p.visible=false);
  keep(sari,shape(arm,blouse,[[-104,34,36],[-65,36,38],[0,38,40],[30,29,30],[40,10,13]]));
  keep(sari,shape(arm,gold,[[-106,35,37],[-99,35,37]]));
  for(const [group,color,end] of [[salwar,tunic,-258],[kurti,top,-192]]){
   keep(group,limb(arm,elbow,[[end,29,29],[-170,32,32],[-132,32,33],[-62,35,36],
    [0,38,40],[28,30,29],[40,10,11]],45,color));
   keep(group,shape(elbow,gold,[[end+137,30,30],[end+145,30,30]]));
  }
  for(const [y,color] of [[2,gold],[8,blouse],[13,gold]])uncovered.push(shape(hand,color,[[y,19,19],[y+4,19,19]]));
  burqa.push(limb(arm,elbow,[[-285,21,22],[-267,25,26],[-249,37,38],[-219,39,40],
   [-164,38,40],[-130,38,40],[-59,41,43],[0,42,44],[29,32,33],[39,12,13]],50,black),
   shape(elbow,edging,[[-145,22,23],[-139,24,25]]));
 }
 function shorts(short,hip,knee,leg){
  short.forEach(p=>p.visible=false);
  leg.visible=false;
  burqa.push(limb(hip,knee,[[-461,29,31],[-437,34,35],[-348,39,41],[-234,38,40],
   [-139,37,39],[-40,37,39],[12,31,32]],60,black));
  const loose=limb(hip,knee,[[-454,25,25],[-433,29,31],[-370,42,43],[-279,41,43],
   [-234,37,38],[-181,36,37],[-80,36,37],[10,32,33]],60,ivory);
  sari.push(loose);
  salwar.push(loose);
  keep(kurti,limb(hip,knee,[[-455,49,49],[-388,48,49],[-272,42,43],[-234,39,40],
   [-162,36,38],[-70,36,37],[8,32,33]],60,trousers));
  keep(kurti,shape(knee,gold,[[-222,50,50],[-215,50,50]]));
 }
 function shirtLayers(top,hem,collar){
  waistband.visible=top.visible=hem.visible=collar.visible=false;
 }
 function shoe(foot,sandals){
  uncovered.push(...sandals);
  burqa.push(shape(foot,0x0e1015,[[-55,32,71,25],[-50,36,76,25],[-43,36,76,25]]),
   shape(foot,0x242631,[[-44,36,76,25],[-28,35,74,24],[-16,33,63,16],[-4,29,48,3],[12,27,32]]));
 }
 function setOutfit(id){
  for(const group of groups) for(const part of group) part.visible=false;
  const selected=groups[outfits.findIndex(item=>item.id===id)];
  for(const part of uncovered)part.visible=selected!==burqa;
  for(const part of selected)part.visible=true;
 }
 return {outfits,shirtLayers,sleeve,shorts,shoe,hair,
  setOutfit,update(head,legs,dt){for(const deform of drapes)deform(legs,dt);},
  dispose(){for(const map of fabrics)map.dispose();}
 };
}
