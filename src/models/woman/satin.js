import { PI, sin, cos, makeCanvas } from '../../shared/core.js';

// Draw the embroidery once on an opaque lining. The sides of the tile wrap.
function fabric(bra){
 return makeCanvas(1024,160,(ctx,w,h)=>{
  ctx.fillStyle='#820c24';
  ctx.fillRect(0,0,w,h);
  ctx.lineWidth=1;
  for(let i=-h;i<w+h;i+=7){
   ctx.strokeStyle='#b31b35';
   ctx.beginPath();
   ctx.moveTo(i,0);ctx.lineTo(i+h,h);
   ctx.moveTo(i,0);ctx.lineTo(i-h,h);
   ctx.stroke();
  }
  for(let j=0;j<4;j++)for(let i=-1;i<=16;i++){
   ctx.save();
   ctx.translate(64*i+(j%2)*32,16+42*j);
   ctx.rotate(j*.7);
   for(let k=0;k<6;k++){
    ctx.rotate(PI/3);
    ctx.fillStyle=k%2?'#c41532':'#ac0b29';
    ctx.strokeStyle='#f54d5c';
    ctx.lineWidth=1.6;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.bezierCurveTo(-20,-14,-5,-33,0,-23);
    ctx.bezierCurveTo(10,-28,16,-9,0,0);
    ctx.fill();ctx.stroke();
    ctx.strokeStyle='#790c20';
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(1,-15);ctx.stroke();
   }
   ctx.restore();
  }
  if(bra)for(const side of [-1,1]){
   ctx.save();
   ctx.translate(w/2,0);ctx.scale(side,1);
   const satin=ctx.createLinearGradient(0,0,0,h);
   satin.addColorStop(0,'#8c001a');satin.addColorStop(.52,'#e31b36');satin.addColorStop(1,'#97051b');
   ctx.fillStyle=satin;ctx.strokeStyle='#f24651';ctx.lineWidth=3;
   ctx.beginPath();ctx.moveTo(8,130);
   ctx.bezierCurveTo(20,8,145,0,183,117);
   ctx.lineTo(165,143);ctx.quadraticCurveTo(86,160,8,130);
   ctx.fill();ctx.stroke();ctx.clip();
   for(let i=-3;i<=3;i++){
    const x=86+i*17;
    const fold=ctx.createLinearGradient(0,144,0,73);
    fold.addColorStop(0,'#530011');fold.addColorStop(1,'#8b051600');
    ctx.fillStyle=fold;ctx.beginPath();ctx.moveTo(86+i*4,150);
    ctx.lineTo(x,73);ctx.lineTo(92+i*4,150);ctx.fill();
   }
   ctx.restore();
  }
  ctx.fillStyle='#650a1b';ctx.fillRect(0,0,w,6);ctx.fillRect(0,h-5,w,5);
  ctx.fillStyle='#ea3547';ctx.fillRect(0,2,w,2);ctx.fillRect(0,h-4,w,2);
 });
}

export function satinSet({shape,oval,arc,printed,detail,body,spine}){
 const parts=[], maps=[], crimson=0xb70826;
 const segments=detail*3;
 function panel(parent,rows,sculpt,bra=false){
  // Turn the open edges inward so the lining meets the body during bends.
  const inset=([y,w,d,z])=>[y,w*.72,d*.72,z??0];
  const lastRing=(rows.length-1)*3;
  const part=shape(parent,crimson,[inset(rows[0]),...rows,inset(rows.at(-1))],
   (p,a,t)=>sculpt(p,a,Math.max(0,Math.min(1,(t*(lastRing+6)-3)/lastRing))),segments,3);
  printed(part,bra?'satinBra':'satinBriefs',segments);
  // Follow the curved hems with the texture, including the centre dip.
  const uv=part.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
   const row=Math.floor(i/(segments+1))-3;
   uv.setY(i,Math.max(0,Math.min(1,row/lastRing)));
  }
  const mat=part.material;
  if(!mat.map){
   mat.map=fabric(bra);
   mat.color.setHex(0xffffff);
   mat.roughness=bra ? .41 : .62;
   maps.push(mat.map);
  }
  parts.push(part);
 }
 panel(spine,[[164,97,74,1],[182,101,78,4],[205,105,81,5],[230,105,78,4],[249,103,72,2]],
  (p,a,t)=>{
   const front=Math.max(0,cos(a)), cup=sin(2*a)**2*front;
   p.y-=t**2*(33*front**18+37*sin(a)**4+27*Math.max(0,-cos(a)));
   p.y+=(1-t)**3*(9*front**18+2*cos(40*a));
   p.z+=cup*(17*sin(PI*t)+9*t)+9*front**12*t;
  },true);
 panel(body,[[-56,1,1],[-44,59,50],[-20,96,66],[6,104,74],[49,96,70]],
  (p,a,t)=>{p.y-=t**3*(9*Math.max(0,cos(a))**6+1.6*cos(36*a));});
 for(const s of [-1,1]){
  parts.push(arc(spine,crimson,5,[[57*s,230,71],[59*s,247,56],[61*s,274,34],
   [61*s,284,0],[60*s,273,-35],[58*s,246,-53],[54*s,215,-62]]));
  const loop=oval(body,0xe01a32,8*s,34,75,8,6,4);
  loop.rotation.z=s*.26;
  parts.push(loop);
 }
 parts.push(oval(body,crimson,0,34,78,4,5,3),
  oval(spine,0xe5b755,0,211,85,3,3,3),oval(spine,0xffefd3,0,204,87,3.3,5,3));
 return {parts,
  addHip(hip,side){
   panel(hip,[[-31,47,52],[-12,49,55],[8,47,52],[23,36,40]],
    (p,a,t)=>{p.y+=(side*17*sin(a)+1.6*cos(26*a))*(1-t);});
  },
  dispose(){for(const map of maps)map.dispose();}
 };
}
