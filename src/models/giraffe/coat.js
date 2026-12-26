import { makeCanvas, mix } from '../../shared/core.js';

// Clip each patch against nearby sites, leaving a narrow cream border.
// Paint once per detail level, independent of the number of animals.
export function coat(size){
 return makeCanvas(size,size,ctx=>{
  ctx.scale(size/1024,size/1024);
  let seed=712;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  function patches(left,top,w,h,step,fade){
   ctx.save();ctx.translate(left,top);
   ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
   ctx.fillStyle='#f9d891';ctx.fillRect(0,0,w,h);
   const sites=[];
   for(let i=-1;i<=w/step+1;i++)for(let j=-1;j<=h/step+1;j++){
    sites.push([(i+.85*random())*step,(j+.85*random())*step]);
   }
   for(const [x,y] of sites){
    let polygon=[[-step,-step],[step,-step],[step,step],[-step,step]];
    for(const [u,v] of sites){
     const dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
     if(!d||d>step*2.75)continue;
     const limit=d*(d*.5-step*.048),next=[];
     let a=polygon.at(-1);
     for(const b of polygon){
      const p=a[0]*dx+a[1]*dy-limit,q=b[0]*dx+b[1]*dy-limit;
      if((p>0)!==(q>0))next.push([mix(a[0],b[0],p/(p-q)),mix(a[1],b[1],p/(p-q))]);
      if(q<=0)next.push(b);
      a=b;
     }
     polygon=next;
    }
    ctx.fillStyle=['#a24c1d','#ae5722','#93431c','#b86226','#97441b'][Math.floor(random()*5)];
    ctx.beginPath();
    polygon.forEach(([px,py],i)=>{
     const prev=polygon[(i+polygon.length-1)%polygon.length];
     const next=polygon[(i+1)%polygon.length];
     ctx.lineTo(x+mix(px,prev[0],.21),y+mix(py,prev[1],.21));
     ctx.quadraticCurveTo(x+px,y+py,x+mix(px,next[0],.21),y+mix(py,next[1],.21));
    });
    ctx.closePath();ctx.fill();
   }
   if(fade){
    const wash=ctx.createLinearGradient(0,h*fade,0,h*.98);
    wash.addColorStop(0,'#ffebbf00');wash.addColorStop(1,'#ffebbf');
    ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
   }
   ctx.restore();
  }
  ctx.fillStyle='#fff';ctx.fillRect(0,0,1024,1024);
  patches(0,0,1024,498,126,.69);
  patches(0,510,424,514,81,0);
  patches(438,510,314,514,65,.56);
  patches(766,510,258,349,47,.49);
 });
}
