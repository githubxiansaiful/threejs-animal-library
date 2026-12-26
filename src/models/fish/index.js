import { makeCanvas } from '../../shared/core.js';
export { create } from './model.js';

export const metadata={
 name:'Rohu (Rui)', id:'animal_fish_rohu_01', icon:'\u{1F41F}',
 category:'Freshwater Fish',background:'#ccece7',
 center:[-.09,1.15,0],distance:4.25,
 actions:['idle','swim','dart','rise','dive','feed'],
 auto:['idle','swim','swim','dart','rise','dive','feed']
};

// Preview only. A single background texture keeps scenery out of the model.
export function pondBackground(){
 return makeCanvas(1024,768,(ctx,w,h)=>{
  const water=ctx.createLinearGradient(0,0,0,h);
  water.addColorStop(0,'#93dfcd');
  water.addColorStop(.45,'#398e91');
  water.addColorStop(1,'#113d53');
  ctx.fillStyle=water;
  ctx.fillRect(0,0,w,h);
  const sun=ctx.createLinearGradient(0,0,0,h*.84);
  sun.addColorStop(0,'#f0ffe329');sun.addColorStop(1,'#d9fff000');
  ctx.fillStyle=sun;
  for(const x of [94,120,245,300,315,470,705,730,965]){
   ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+14,0);
   ctx.lineTo(x-120,h);ctx.lineTo(x-295,h);ctx.fill();
  }
  let seed=103;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<420;i++){
   ctx.fillStyle='rgba(226,255,239,'+random()*.36+')';
   ctx.beginPath();ctx.arc(random()*w,random()*h,.3+random()**4*2,0,Math.PI*2);ctx.fill();
  }
 });
}
