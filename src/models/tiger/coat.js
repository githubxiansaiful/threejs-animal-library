import { makeCanvas, PI, sin } from '../../shared/core.js';

// One atlas. UVs use the same 1024-unit layout at every resolution.
export function coat(size){
 return makeCanvas(size,size,ctx=>{
  ctx.scale(size/1024,size/1024);
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1024,1024);
  const ink='#251b18';
  function field(x,y,w,h,stops){
   const g=ctx.createLinearGradient(0,y,0,y+h);
   for(const [t,c] of stops)g.addColorStop(t,c);
   ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  }
  function stripe(x,y,dx,dy,width,bend){
   ctx.save();ctx.translate(x,y);ctx.rotate(-Math.atan2(dx,dy));
   const l=Math.hypot(dx,dy);
   ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(-width,0);
   ctx.bezierCurveTo(-width+bend,l*.28,-bend-width*.66,l*.56,0,l);
   ctx.bezierCurveTo(-bend+width,l*.53,bend+width,l*.32,width,0);
   ctx.fill();ctx.restore();
  }
  field(0,0,1024,480,[[0,'#b74b0c'],[.33,'#ed7819'],[.58,'#ff9b31'],[.76,'#ffeed1'],[1,'#fff9e9']]);
  for(let i=0;i<18;i++){
   const x=16+58*i, dx=50*sin(i*1.4)-21;
   stripe(x,-5,dx,208+114*sin(i*2.4)**2,10+5*sin(i)**2,26*sin(i*3.5));
   if(i%3!==1)stripe(x+14,70,dx+27,130+80*sin(i)**2,7,14);
   if(i%2===0)stripe(x+33,334,20,-126,6,-12);
  }
  // Vertical coordinates on the face run from the crown to the chin.
  field(0,496,512,512,[[0,'#b34a0e'],[.32,'#ec7717'],[.51,'#f99b38'],[.69,'#fff2d5'],[1,'#fff9e6']]);
  ctx.save();ctx.translate(6,501);
  for(let i=0;i<5;i++)stripe(56+i*80,0,52,166+45*sin(i),13,13);
  stripe(0,3,0,142,14,0);
  for(let i=0;i<3;i++)stripe(-7,60+i*37,81-i*14,27,10,-5);
  for(let i=0;i<4;i++)stripe(344,116+76*i,-229+13*i,61-21*i,19,23);
  stripe(87,206,76,72,9,16);
  stripe(92,231,25,70,6,-7);
  ctx.restore();
  field(520,496,504,280,[[0,'#dc6513'],[.63,'#fa922c'],[1,'#ffdfaa']]);
  for(let i=0;i<3;i++){
   stripe(515,515+63*i,385-i*35,40,13,29);
   stripe(1028,539+64*i,-242,16,10,-17);
  }
  ctx.fillStyle='#e67923';ctx.fillRect(520,790,504,124);
  for(let i=0;i<10;i++){
   ctx.fillStyle=ink;ctx.fillRect(531+i*51,790,18+i,124);
  }
  ctx.fillRect(984,790,40,124);
 });
}

