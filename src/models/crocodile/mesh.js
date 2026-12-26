import { T, clamp, mix } from '../../shared/core.js';
import { skinnedLoft } from '../../shared/skinned-loft.js';
import { hide } from './hide.js';

const cache=new Map();
const smooth=T.MathUtils.smoothstep;
const skin=0xffffff,olive=0x59613f, charcoal=0x27271c, ivory=0xffedbf;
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

function build(q,{spine,head,jaw,legs,tail}){
 const {loft,oval,solid,fixed,finish,n,small}=skinnedLoft(q);
 const steps=q+1;
 // Continuous surface from the tail tip to the nape.
 const rows=[[-2.94,.109,0,0,0],[-2.84,.113,0,.046,.024],[-2.54,.122,0,.094,.048],
  [-2.14,.153,0,.124,.076],[-1.74,.211,0,.158,.131],[-1.31,.287,0,.201,.205],
  [-.91,.351,0,.242,.29],[-.67,.383,0,.262,.344],[-.34,.394,0,.286,.39],
  [.056,.402,0,.296,.408],[.412,.409,0,.274,.373],[.633,.428,0,.241,.324],
  [.8,.453,0,.206,.294],[.995,.479,0,.191,.264],[1.134,.494,0,.128,.192],
  [1.19,.49,0,0,0]];
 function trunk(x){
  if(x>-.69)return [spine,head,smooth(x,.61,1.064)];
  const f=clamp((-.69-x)/2.25)*(tail.length-1),i=Math.min(tail.length-2,Math.floor(f));
  return [tail[i],tail[i+1],f-i];
 }
 loft(false,rows,n,skin,(u,x)=>[9+1004*clamp((x+2.94)/4.13),10+512*u],trunk,steps,0,.82);

 // Two saw-toothed keels merge into one along the thin end of the tail.
 function ridge(from,to,count,offset,height){
  const strip=[];
  for(let i=0;i<=count*3;i++){
   const x=mix(from,to,i/(count*3));
   let j=1;
   while(rows[j][0]<x)j++;
   const a=rows[j-1],b=rows[j],t=(x-a[0])/(b[0]-a[0]);
   const w=mix(a[4],b[4],t),r=mix(a[3],b[3],t);
   const z=offset*w*smooth(x,-2.22,-1.61);
   const y=mix(a[1],b[1],t)+r*(1-.46*(z/w)**2);
   const h=height*(i%3===1?1:i%3===2 ? .54:.21)*smooth(x,-2.9,-2.5);
   strip.push([x,y+h*.29-.015,z,h*.71+.018,Math.min(.039,w*.2)]);
  }
  loft(false,strip,q===2?6:4,0x51583b,solid,trunk);
 }
 ridge(-2.85,-2.11,6,0,.102);
 for(const s of [-1,1]){
  ridge(-2.12,.84,19,.34*s,.102);
  if(q)ridge(-1.06,.69,11,.7*s,.055);
 }

 for(const {s,front,x,upper,knee,foot} of legs){
  const elbow=front?-.143:.181;
  const sections=[[.041,.013,.526,.041,.04],[.089,0,.521,.075,.064],
   [.16,elbow*.42,.546,.068,.066],[.237,elbow,.554,.097,.087],
   [.29,elbow*.91,.491,.123,.104],[.352,elbow*.55,.396,.158,.121],
   [.417,0,.31,.149,.112],[.476,0,.275,0,0]];
  loft(true,sections.map(([y,dx,z,r,w])=>[y,x+dx,s*z,r,w]),small+2,skin,
   (u,y)=>[626+385*u,561+320*clamp(1-y/.47)],
   y=>y>.23?[knee,upper,smooth(y,.231,.403)]:[foot,knee,smooth(y,.087,.238)],steps);
  oval(foot,olive,x+.059,.054,s*.53,.137,.05,.089);
  for(let j=-1;j<=1;j++){
   const end=x+.257-Math.abs(j)*.024;
   loft(false,[[x+.077,.05,s*(.53+j*.043),.034,.031],
    [end-.047,.033,s*(.53+j*.078),.028,.027],[end,.012,s*(.53+j*.092),.008,.008]],
    5,olive,solid,fixed(foot));
   if(q)loft(false,[[end-.029,.025,s*(.53+j*.083),.018,.018],
    [end+.022,.006,s*(.53+j*.094),0,0]],4,charcoal,solid,fixed(foot));
  }
 }

 const upper=[[.773,.519,0,0,0],[.926,.547,0,.154,.272],[1.106,.55,0,.172,.289],
  [1.263,.525,0,.112,.238],[1.447,.512,0,.087,.186],[1.619,.495,0,.075,.154],
  [1.797,.497,0,.078,.17],[1.938,.508,0,.091,.155],[2.03,.488,0,.067,.091],
  [2.049,.482,0,0,0]];
 const faceUV=(u,x)=>[12+575*clamp((x-.77)/1.28),784+444*(u-.5)*(1-smooth(x,1.937,2.049))];
 loft(false,upper,n,skin,faceUV,fixed(head),steps,0,.66);
 loft(false,[[.865,.406,0,0,0],[.999,.349,0,.102,.241],[1.188,.346,0,.086,.232],
  [1.405,.356,0,.062,.191],[1.619,.361,0,.05,.148],[1.805,.363,0,.05,.151],
  [1.951,.376,0,.044,.121],[2.011,.4,0,0,0]],n,skin,
  (u,x)=>[12+575*clamp((x-.77)/1.28),832+173*u],fixed(jaw),steps,0,.67);
 // Gum lines, tongue and roof of the mouth follow their own hinges.
 for(const [bone,y] of [[head,.431],[jaw,.404]]){
  loft(false,[[1.015,y,0,0,0],[1.14,y,0,.033,.229],[1.41,y,0,.021,.172],
   [1.621,y,0,.021,.145],[1.813,y,0,.019,.146],[1.957,y,0,.017,.116],[2.01,y,0,0,0]],
   small+2,0x774039,solid,fixed(bone),steps,0,.65);
 }
 oval(jaw,0xbb7260,1.46,.426,0,.364,.035,.122,0,n);
 for(const s of [-1,1]){
  oval(head,olive,1.131,.672,.186*s,.151,.112,.104);
  oval(head,0x352e19,1.184,.703,.241*s,.088,.073,.058);
  oval(head,0xe7ae39,1.209,.709,.262*s,.063,.056,.047);
  oval(head,0x171912,1.238,.709,.294*s,.014,.053,.015);
  oval(head,0xfffbe5,1.247,.734,.298*s,.009,.01,.008,0,6);
  oval(head,olive,1.143,.76,.204*s,.124,.032,.082,-s*.08);
  oval(head,olive,1.924,.595,.084*s,.07,.04,.055);
  oval(head,0x262717,1.945,.619,.088*s,.035,.021,.029);
  for(const j of [0,1]){
   const x=2.021-.031*j,z=s*(.033+.058*j);
   loft(true,[[.376+.017*j,x,z,0,0],[.46,x-.012,z,.019,.018]],5,ivory,solid,fixed(head));
  }
  for(let i=0;i<11;i++){
   const x=1.243+i*.072;
   const z=.141+.081*clamp((1.59-x)/.35)+.016*Math.exp(-((x-1.81)**2)/.008);
   const h=i===3||i===9 ? .076:.045;
   loft(true,[[.449-h,x-.011,z*s,0,0],[.47,x,z*s,.024,.019]],q===2?6:4,ivory,solid,fixed(head));
   if(q||i%2===1)loft(true,[[.39,x+.031,(z-.01)*s,.017,.017],
    [i===2 ? .491:.444,x+.042,(z-.01)*s,0,0]],4,ivory,solid,fixed(jaw));
  }
 }
 return finish();
}
