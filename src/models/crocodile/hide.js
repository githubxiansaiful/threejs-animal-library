import { makeCanvas, sin, cos } from '../../shared/core.js';

// Rows of overlapping scutes. A fixed seed keeps markings stable across LODs.
export function hide(size){
 return makeCanvas(size,size,ctx=>{
  ctx.scale(size/1024,size/1024);
  let seed=237;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function tiles(x,y,w,h,cols,rows,belly){
   ctx.save();ctx.translate(x,y);
   ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
   const tone=ctx.createLinearGradient(0,0,0,h);
   tone.addColorStop(0,'#414937');tone.addColorStop(.36,'#616d46');
   tone.addColorStop(.54,'#8b925a');tone.addColorStop(.675,belly?'#cdbd86':'#878855');
   tone.addColorStop(1,belly?'#f5dfaa':'#b1a870');
   ctx.fillStyle=tone;ctx.fillRect(0,0,w,h);
   const dy=h/rows;
   for(let i=0;i<rows;i++){
    const dx=w/cols*(i<rows*.35?1.27:i<rows*.65 ? .86:1);
    let left=-rand()*dx;
    while(left<w){
     const width=dx*(.81+.38*rand());
     const t=i/rows, band=sin(left*.038+2*cos(t*8))+sin(left*.074-t*6);
     const dark=t<.65&&band+rand()>.99;
     ctx.beginPath();ctx.roundRect(left+1,i*dy+1,width-2,dy-1,Math.min(width,dy)*.23);
     ctx.fillStyle=dark?'rgba(22,29,19,'+(.21+.36*rand())+')':'rgba(255,243,165,'+(.035+.14*rand())+')';
     ctx.fill();ctx.lineWidth=1.45;ctx.strokeStyle='#2d302353';ctx.stroke();
     ctx.beginPath();ctx.moveTo(left+width*.23,i*dy+3);ctx.lineTo(left+width*.74,i*dy+3);
     ctx.strokeStyle='#fffed735';ctx.stroke();
     left+=width;
    }
   }
   ctx.restore();
  }
  ctx.fillStyle='#fff';ctx.fillRect(0,0,1024,1024);
  tiles(0,0,1024,535,42,15,true);
  tiles(0,550,602,474,20,14,true);
  tiles(616,550,408,350,14,11,false);
 });
}
