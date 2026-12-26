import { T, sin, cos, clamp, makeCanvas } from '../../shared/core.js';
import { skinnedLoft } from '../../shared/skinned-loft.js';

const cache=new Map();
const smooth=T.MathUtils.smoothstep;
const grey=0x827d7a, dark=0x453e3a, ivory=0xffedd1;

// A single opaque atlas for hide, ear mottling and the trunk's finer folds.
function hide(size){
 return makeCanvas(size,size,ctx=>{
  ctx.scale(size/1024,size/1024);
  let seed=31;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  ctx.fillStyle='#898481';ctx.fillRect(0,0,1024,1024);
  const shade=ctx.createLinearGradient(0,0,0,512);
  shade.addColorStop(0,'#98918a');shade.addColorStop(.55,'#827f80');shade.addColorStop(1,'#676264');
  ctx.fillStyle=shade;ctx.fillRect(0,0,1024,512);
  for(let i=0;i<900;i++){
   const x=rand()*1024,y=rand()*1024;
   ctx.strokeStyle=i%2?'#44393c18':'#f4dfca15';ctx.lineWidth=1+rand()*2;
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+10,y+16,x+rand()*20-9,y+rand()*57);ctx.stroke();
  }
  for(let y=530;y<1010;y+=10+rand()*8){
   ctx.strokeStyle='#392f354c';ctx.lineWidth=2.7;
   ctx.beginPath();ctx.moveTo(0,y);ctx.quadraticCurveTo(208,y+rand()*10,512,y-2);ctx.stroke();
   ctx.strokeStyle='#fee5d528';ctx.lineWidth=1.8;
   ctx.beginPath();ctx.moveTo(0,y+3);ctx.quadraticCurveTo(208,y+6,512,y+1);ctx.stroke();
  }
  for(let i=0;i<2500;i++){
   const ear=i<1800;
   const x=ear?525+rand()*495:rand()*505,y=ear?523+rand()*365:822+rand()*192;
   ctx.fillStyle=rand()<.5?'#eaa69293':'#dda59164';
   ctx.beginPath();ctx.arc(x,y,rand()**2*5+.6,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#fff';ctx.fillRect(890,915,134,109);
 });
}

export function acquire(q,rig){
 let asset=cache.get(q);
 if(!asset){
  asset={geometry:build(q,rig),map:hide([256,512,1024][q]),users:0};
  cache.set(q,asset);
 }
 asset.users++;
 return asset;
}
export function release(q){
 const asset=cache.get(q);
 if(--asset.users===0){
  asset.geometry.dispose();asset.map.dispose();cache.delete(q);
 }
}

function build(q,{spine,head,legs,ears,tail,trunk}){
 const {loft,oval,fixed,solid,finish,n,small}=skinnedLoft(q);
 const skin=0xffffff;
 const panels=q+1;
 const vertical=(u,y)=>[8+u*1004,500-480*clamp(y/2.65)];
 const bindChain=(list,t)=>{
  const f=clamp(t)*(list.length-1),i=Math.min(Math.floor(f),list.length-2);
  return [list[i],list[i+1],f-i];
 };
 loft(false,[[-1.79,1.82,0,0,0],[-1.71,1.84,0,.44,.415],[-1.48,1.81,0,.71,.651],
  [-1.09,1.82,0,.855,.77],[-.53,1.84,0,.936,.814],[.06,1.83,0,.946,.805],
  [.62,1.855,0,.871,.735],[1.06,1.88,0,.798,.706],[1.37,1.91,0,.657,.59],
  [1.6,2.04,0,.475,.44],[1.79,2.09,0,0,0]],n,skin,
  (u,x)=>[10+1000*clamp((x+1.79)/3.58),10+490*u],x=>[spine,head,smooth(x,1.14,1.79)],panels);

 for(const {upper,knee,foot,s,x,front} of legs){
  const z=.471*s,shift=front?-.05:.089;
  loft(true,[[.006,x,z,0,0],[.009,x,z,.245,.218],[.076,x,z,.264,.236],
   [.175,x,z,.256,.224],[.334,x,z,.207,.19],[.56,x-shift*.54,z,.199,.185],
   [.81,x+shift*.26,z,.231,.207],[.99,x+shift,z,.248,.222],
   [1.25,x+shift*.76,z,.305,.248],[1.54,x,z,.392,.288],[1.87,x,.399*s,.411,.316],
   [2.13,x,.35*s,.303,.235],[2.29,x,.3*s,0,0]],small+4,skin,vertical,
   y=>y>1.25?[upper,spine,smooth(y,1.25,2.07)]:y>.55?[knee,upper,smooth(y,.6,1.22)]:[foot,knee,smooth(y,.22,.54)],q?2:1);
  for(let j=-1;j<=1;j++){
   const a=j*.61;
   oval(foot,0xbca899,x+.235*cos(a),.078,z+.2*sin(a),.043,.065,.069,0,6);
  }
 }
 // Domed forehead, tapered jaw and trunk root.
 loft(true,[[1.57,1.765,0,0,0],[1.655,1.817,0,.326,.284],[1.852,1.837,0,.453,.447],
  [2.12,1.82,0,.574,.56],[2.38,1.816,0,.591,.57],[2.65,1.774,0,.524,.522],
  [2.907,1.719,0,.401,.441],[3.027,1.683,0,.238,.328],[3.068,1.663,0,0,0]],
  n+4,skin,(u,y)=>[8+1000*u,494-clamp((y-1.57)/1.5)*480],fixed(head),panels);
 for(const {s,ear} of ears){
  // Tilt each fan back from its root, with a narrow folded lower lobe.
  const shape=[[1.62,1.43,.683,0,0],[1.745,1.44,.698,.073,.135],[2,1.423,.713,.112,.245],
   [2.34,1.425,.738,.14,.336],[2.623,1.484,.729,.131,.316],[2.78,1.555,.651,.105,.245],
   [2.817,1.573,.618,0,0]];
  loft(true,shape.map(([y,x,z,r,w])=>[y,x,z*s,r,w]),n,0xeee6e5,
   (u,y)=>[536+476*u,532+333*clamp((2.82-y)/1.2)],y=>[head,ear,.85+.15*smooth(y,1.7,2.3)],panels,-1.04*s);
  oval(head,0x635958,2.185,2.337,.412*s,.108,.08,.082);
  oval(head,0x35251d,2.226,2.327,.425*s,.073,.064,.069);
  oval(head,0x131419,2.271,2.331,.447*s,.042,.046,.044);
  oval(head,0xfff6dd,2.307,2.348,.459*s,.014,.014,.014,0,6);
  oval(head,grey,2.159,2.405,.414*s,.127,.04,.089,-s*.16);
  oval(head,0x78706a,2.175,1.916,.315*s,.253,.176,.145);
  loft(false,[[2.21,1.901,.308*s,0,0],[2.291,1.856,.33*s,.106,.1],
   [2.502,1.787,.38*s,.082,.08],[2.715,1.772,.425*s,.062,.06],
   [2.93,1.838,.441*s,.038,.036],[3.075,1.971,.433*s,0,0]],small,ivory,solid,fixed(head),panels);
 }
 const rings=[];
 for(let i=0;i<=24;i++){
  const t=i/24,r=.089+.159*t**1.65+.013*cos(i*2.7)*t*(1-t);
  rings.push([.06+t*2.18,2.326,0,r,r*1.03]);
 }
 rings.unshift([.055,2.326,0,0,0]);
 rings.push([2.375,2.235,0,.206,.218],[2.54,2.166,0,.115,.148],[2.58,2.19,0,0,0]);
 loft(true,rings,small+4,skin,(u,y)=>[8+490*u,533+469*clamp((2.3-y)/2.24)],
  y=>bindChain(trunk,(2.24-y)/2.18));
 for(const s of [-1,1])oval(trunk.at(-1),dark,2.326,.055,s*.04,.046,.01,.026,0,6);
 loft(true,[[.417,-1.73,0,.037,.034],[.636,-1.73,0,.04,.036],[1.618,-1.73,0,.066,.06],
  [2.09,-1.7,0,.098,.085],[2.25,-1.596,0,.085,.075]],small,grey,solid,
  y=>bindChain(tail,(2.09-y)/1.673),3);
 loft(true,[[.17,-1.731,0,0,0],[.257,-1.73,0,.064,.051],[.405,-1.73,0,.053,.048],
  [.49,-1.73,0,.027,.027]],small,dark,solid,fixed(tail.at(-1)));
 return finish();
}
