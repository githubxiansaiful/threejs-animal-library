import { T, clamp, makeCanvas } from '../../shared/core.js';
import { skinnedLoft } from '../../shared/skinned-loft.js';

const cache=new Map();
const smooth=T.MathUtils.smoothstep;
const fur=0xffffff, dark=0x291a16, hide=0x78341b, tan=0xac5a2f;
function coat(size){
 return makeCanvas(size,size,ctx=>{
  ctx.scale(size/512,size/512);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,512,512);
  function wash(x,y,w,h,tones){
   const g=ctx.createLinearGradient(0,y,0,y+h);
   for(const [t,color] of tones)g.addColorStop(t,color);
   ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  }
  wash(0,0,512,220,[[0,'#723019'],[.32,'#ac5125'],[.68,'#9e441e'],[1,'#622612']]);
  const shade=ctx.createLinearGradient(230,0,485,0);
  shade.addColorStop(0,'#34100a00');shade.addColorStop(1,'#34170cb0');
  ctx.fillStyle=shade;ctx.fillRect(220,0,292,220);
  wash(0,226,210,286,[[0,'#592818'],[.35,'#883a1e'],[.75,'#b05c32'],[1,'#e8bb87']]);
  ctx.fillStyle='#ffe4b3';ctx.beginPath();
  ctx.moveTo(0,253);ctx.lineTo(14,282);ctx.lineTo(5,319);ctx.lineTo(0,327);ctx.fill();
  wash(217,226,144,286,[[0,'#8c3e1b'],[.36,'#9c461f'],[.74,'#71321b'],[1,'#402115']]);
  wash(368,226,144,203,[[0,'#241a14'],[.22,'#624634'],[.46,'#dec394'],[.82,'#f1deba'],[1,'#ab875f']]);
  let seed=83;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<8200;i++){
   const x=512*random(),y=512*random();
   if(x>362&&y>220)continue;
   ctx.strokeStyle=i%2?'#ffd8a410':'#3d160f17';
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(y<220?-5:0),y+3);ctx.stroke();
  }
 });
}
export function acquire(q,rig){
 let asset=cache.get(q);
 if(!asset){
  asset={geometry:build(q,rig),map:coat([128,256,512][q]),users:0};
  cache.set(q,asset);
 }
 asset.users++;
 return asset;
}
export function release(q){
 const asset=cache.get(q);
 if(--asset.users===0){asset.geometry.dispose();asset.map.dispose();cache.delete(q);}
}

function build(q,{spine,neck,head,jaw,ears,legs,tail}){
 const {loft,oval,solid,fixed,finish,n,small}=skinnedLoft(q);
 const steps=q+1;
 const bodyUV=(u,x)=>[9+1004*clamp((x+1.1)/2.1),8+421*u];
 const legUV=(u,y)=>[444+265*u,462+544*clamp((1.54-y)/1.43)];
 // Narrow loin between the rounded hindquarters and deep shoulder girdle.
 loft(false,[[-1.094,1.135,0,0,0],[-1.017,1.126,0,.297,.264],[-.866,1.128,0,.421,.379],
  [-.645,1.126,0,.464,.437],[-.398,1.115,0,.434,.389],[-.175,1.072,0,.465,.412],
  [.11,1.083,0,.515,.451],[.38,1.136,0,.574,.497],[.594,1.166,0,.607,.523],
  [.776,1.164,0,.552,.465],[.932,1.216,0,.405,.373],[1.055,1.236,0,.18,.212],
  [1.107,1.263,0,0,0]],n,fur,bodyUV,fixed(spine),steps,0,.88);
 loft(false,[[.041,1.467,0,0,0],[.19,1.536,0,.175,.21],[.349,1.613,0,.281,.298],
  [.544,1.663,0,.323,.341],[.707,1.631,0,.251,.29],[.863,1.519,0,.152,.237],
  [.949,1.47,0,0,0]],n,fur,bodyUV,fixed(spine),steps);
 const neckBind=x=>[spine,neck,smooth(x,.596,1.17)];
 loft(false,[[.486,1.268,0,0,0],[.719,1.255,0,.477,.436],[.932,1.26,0,.439,.412],
  [1.165,1.322,0,.354,.351],[1.385,1.312,0,.271,.259],[1.465,1.35,0,0,0]],
  n,fur,(u,x)=>[590+408*clamp((x-.486)/.98),8+416*u],neckBind,steps);
 // Pendulous folds below the neck.
 loft(false,[[.643,.829,0,0,0],[.794,.849,0,.237,.13],[.947,.916,0,.211,.099],
  [1.047,1.013,0,.228,.123],[1.141,1.049,0,.204,.085],[1.25,1.111,0,.152,.064],
  [1.331,1.143,0,0,0]],small+2,0x602816,solid,neckBind,steps);
 for(const {front,x,s,upper,knee,shin,foot} of legs){
  const z=.315*s;
  const rows=[[.06,x,z,0,0],[.133,x,z,.087,.077],[.226,x-.02,z,.082,.074],
   [.384,x-(front ? .031:.115),z,.068,.068],[.555,x-(front ? .026:.157),z,.105,.083],
   [.694,x-(front ? .05:.095),z,.12,.096],[.856,x+(front?-.095:.052),z,.175,.147],
   [1.033,x+(front?-.042:.063),z,.232,.183],[1.224,x,z*.947,front ? .252:.287,front ? .223:.193],
   [1.393,x-.026,z*.84,.22,.163],[1.533,x-.041,z*.635,.134,.108],[1.57,x-.063,z*.523,0,0]];
  loft(true,rows,small+2,front?0xd9cec2:fur,legUV,
   y=>y>.562?[knee,upper,clamp((y-.562)/.61)]:[foot,knee,clamp((y-.142)/.42)],q?2:1);
  oval(shin,hide,x,.562,z,.091,.249,.077);
  // Chest and triceps extend past the ribs and taper into the foreleg.
  if(front)loft(true,[[.718,.64,.32*s,0,0],[.869,.699,.367*s,.144,.128],
   [1.076,.768,.378*s,.196,.162],[1.265,.739,.389*s,.189,.143],
   [1.448,.678,.329*s,.173,.12],[1.596,.613,.235*s,0,0]],
   small+3,0xe0cac0,legUV,y=>[knee,spine,smooth(y,.59,1.17)],steps);
  for(const toe of [-1,1]){
   const zz=z+toe*.048;
   loft(true,[[.004,x+.032,zz,0,0],[.007,x+.035,zz,.134,.055],[.07,x+.034,zz,.128,.052],
    [.129,x,zz,.091,.045],[.161,x,zz,0,0]],small,dark,solid,fixed(foot),1,0,.74);
  }
 }
 loft(true,[[.947,1.566,0,0,0],[1.029,1.585,0,.172,.174],[1.169,1.484,0,.223,.214],
  [1.32,1.407,0,.249,.279],[1.499,1.367,0,.258,.302],[1.623,1.315,0,.231,.287],
  [1.717,1.304,0,.163,.201],[1.76,1.298,0,0,0]],n+4,fur,
  (u,y)=>[9+401*u,461+548*clamp((1.76-y)/.82)],fixed(head),steps,0,.85);
 loft(false,[[1.328,1.134,0,0,0],[1.407,1.056,0,.098,.141],
  [1.527,.972,0,.092,.169],[1.669,.95,0,.068,.153],[1.754,.955,0,0,0]],small+2,0x955836,solid,fixed(jaw),2);
 oval(jaw,dark,1.61,.994,0,.171,.033,.165,0,small+2);
 oval(head,0x49312a,1.678,1.057,0,.147,.106,.205,0,small+4);
 for(const {ear,s} of ears){
  oval(head,0x201614,1.789,1.074,.111*s,.023,.032,.043,s*.46);
  oval(head,0x512418,1.513,1.415,.226*s,.108,.072,.066);
  oval(head,0x1e1511,1.55,1.413,.251*s,.068,.054,.049);
  oval(head,0x9d542a,1.598,1.415,.263*s,.032,.038,.029);
  oval(head,0x1c1311,1.612,1.415,.272*s,.023,.032,.018);
  oval(head,0xfff4cd,1.629,1.431,.275*s,.009,.01,.009,0,6);
  oval(head,hide,1.501,1.491,.247*s,.135,.048,.084,-s*.32);
  oval(ear,hide,1.245,1.466,s*.39,.086,.235,.108,s*1.804);
  oval(ear,0x4f261d,1.303,1.46,s*.411,.045,.183,.067,s*1.804);
  const horn=[[1.526,1.316,.215,.118],[1.619,1.307,.293,.113],[1.695,1.293,.406,.089],
   [1.814,1.293,.49,.06],[1.964,1.345,.519,.036],[2.102,1.431,.487,0]];
  loft(true,horn.map(([y,x,w,r])=>[y,x,s*w,r,r]),small+2,fur,
   (u,y)=>[751+256*u,466+375*clamp((2.1-y)/.56)],fixed(head),steps);
 }
 const tailRows=[];
 for(let i=0;i<=12;i++)tailRows.push([.329+i*.1,-1.092+.081*(i/12)**6,0,.022+.04*(i/12)**3,.024+.034*(i/12)**3]);
 tailRows.push([1.523,-.929,0,.047,.051],[1.538,-.852,0,0,0]);
 loft(true,tailRows,small,hide,solid,y=>{
  const f=clamp((1.529-y)/1.2)*6,i=Math.min(5,Math.floor(f));
  return [tail[i],tail[i+1],f-i];
 });
 loft(true,[[.136,-1.14,0,0,0],[.236,-1.121,0,.049,.051],[.341,-1.091,0,.052,.045],
  [.452,-1.09,0,.019,.022]],small,dark,solid,fixed(tail.at(-1)),2);
 return finish();
}
