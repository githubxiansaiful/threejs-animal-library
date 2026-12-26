import { T, clamp, cos, sin } from '../../shared/core.js';
import { skinnedLoft } from '../../shared/skinned-loft.js';
import { coat } from './coat.js';

const cache=new Map();
const smooth=T.MathUtils.smoothstep;
const gold=0xe3aa59, cream=0xffeac1, chestnut=0x66371e, dark=0x392620;
const skin=0xffffff;
export function acquire(q,rig){
 let asset=cache.get(q);
 if(!asset){
  asset={geometry:build(q,rig),map:coat([256,512,1024][q]),users:0};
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

function build(q,{spine,neck,head,jaw,ears,legs,tail}){
 const {loft,oval,solid,fixed,finish,n,small}=skinnedLoft(q);
 function chain(list,t){
  const f=clamp(t)*(list.length-1),i=Math.min(list.length-2,Math.floor(f));
  return [list[i],list[i+1],f-i];
 }
 // The withers sit higher than the rump.
 loft(false,[[-1.29,2.33,0,0,0],[-1.21,2.35,0,.334,.28],
  [-1.02,2.376,0,.51,.428],[-.78,2.39,0,.567,.47],
  [-.38,2.398,0,.55,.451],[.04,2.436,0,.612,.49],[.45,2.54,0,.674,.514],
  [.73,2.62,0,.666,.461],[.958,2.64,0,.551,.373],[1.115,2.676,0,.334,.269],
  [1.187,2.69,0,0,0]],n,skin,(u,x)=>{
   const width=1-smooth(x,.95,1.187)-smooth(-x,1.02,1.29);
   return [8+1008*clamp((x+1.29)/2.48),248+478*(u-.5)*width];
  },fixed(spine),q+1);
 const neckBind=y=>chain(neck,(y-2.86)/2.12);
 const rows=[[2.53,.62,0,0,0],[2.75,.704,0,.38,.337],[2.95,.788,0,.424,.36],
  [3.21,.891,0,.356,.31],[3.54,1.036,0,.305,.263],[3.88,1.176,0,.272,.222],
  [4.22,1.315,0,.239,.199],[4.6,1.47,0,.221,.181],[4.89,1.601,0,.215,.17],
  [5.04,1.644,0,.155,.13],[5.12,1.659,0,0,0]];
 loft(true,rows,n,skin,(u,y)=>[8+406*u,1014-494*clamp((y-2.73)/2.39)],neckBind,q+2);
 // A single dark crest follows the same joints as the neck.
 const mane=[];
 for(let i=0;i<=27;i++){
  const t=i/27,y=3.07+t*1.93;
  const x=.76+(y-2.86)*.406-(.19+.21*(1-t)**2);
  const w=i===0||i===27?0:1;
  mane.push([y,x,0,w*(.084+.015*(i%2)),w*.056]);
 }
 loft(true,mane,6,chestnut,solid,neckBind);
 for(const {front,s,x,upper,knee,foot} of legs){
  const z=s*.307;
  const hock=front ? .027:-.147, joint=front?-.135:.155;
  loft(true,[[.08,x,z,0,0],[.15,x,z,.093,.084],[.302,x-.025,z,.092,.082],
   [.465,x-.042,z,.065,.065],[.864,x+hock*.72,z,.068,.064],
   [1.05,x+hock,z,.106,.088],[1.19,x+hock*.84,z,.094,.086],
   [1.52,x+joint*.27,z,.123,.103],[1.798,x+joint,z,.174,.144],
   [2.045,x+.7*joint,z,front ? .209:.27,.183],[2.307,x,.291*s,front ? .244:.324,.204],
   [2.585,x,.236*s,.203,.162],[2.78,x,.206*s,0,0]],small+2,skin,
   (u,y)=>[448+294*u,520+490*clamp((2.71-y)/2.5)],
   y=>y>1.102?[knee,upper,clamp((y-1.102)/1.121)]:[foot,knee,clamp((y-.16)/.942)],q?2:1);
  for(const toe of [-1,1]){
   const side=z+toe*.05;
   loft(true,[[.004,x+.046,side,0,0],[.008,x+.046,side,.146,.057],
    [.074,x+.038,side,.131,.056],[.162,x,side,.092,.049],[.193,x,side,0,0]],
    6,dark,solid,fixed(foot));
  }
 }
 // Cheeks, bridge, blunt muzzle and separate chewing jaw.
 loft(false,[[1.414,4.983,0,0,0],[1.508,4.974,0,.202,.17],[1.686,4.978,0,.292,.238],
  [1.864,4.993,0,.311,.25],[1.989,4.972,0,.252,.209],[2.113,4.924,0,.18,.156],
  [2.258,4.827,0,.146,.14],[2.4,4.775,0,.11,.127],[2.453,4.764,0,0,0]],
  n,skin,(u,x)=>[777+234*clamp((x-1.414)/.99),520+325*u],fixed(head),q+1);
 oval(jaw,cream,2.138,4.709,0,.282,.094,.146,0,n);
 oval(jaw,dark,2.289,4.71,0,.169,.034,.154);
 oval(head,0xc09365,2.328,4.778,0,.176,.109,.172,0,n);
 for(const {s,ear} of ears){
  oval(ear,gold,1.644,5.2,.349*s,.079,.247,.114,s*1.047);
  oval(ear,0x8b5434,1.699,5.201,.36*s,.038,.191,.075,s*1.047);
  loft(true,[[5.179,1.804,.117*s,.084,.07],[5.33,1.78,.146*s,.051,.046],
   [5.485,1.759,.162*s,.048,.041],[5.535,1.756,.166*s,0,0]],small,gold,solid,fixed(head));
  oval(head,dark,1.755,5.498,.166*s,.067,.072,.061);
  oval(head,cream,1.976,5.053,.196*s,.124,.117,.068);
  oval(head,dark,1.993,5.069,.227*s,.094,.091,.065);
  oval(head,0x552d17,2.023,5.062,.259*s,.067,.069,.047);
  oval(head,0x181516,2.047,5.068,.276*s,.049,.057,.038);
  oval(head,0xfffdee,2.074,5.092,.298*s,.015,.016,.014,0,6);
  oval(head,0x512e20,1.994,5.142,.237*s,.111,.025,.057);
  oval(head,0x50342b,2.448,4.805,.109*s,.035,.028,.039,s*.4);
 }
 loft(true,[[1.167,-1.283,0,.026,.028],[1.546,-1.295,0,.037,.04],
  [2.304,-1.283,0,.054,.059],[2.55,-1.228,0,.086,.078],[2.635,-1.12,0,.09,.09]],
  6,gold,solid,y=>chain(tail,(2.55-y)/1.383),3);
 loft(true,[[.79,-1.335,0,0,0],[.97,-1.309,0,.077,.078],[1.179,-1.285,0,.071,.061],
  [1.286,-1.284,0,0,0]],small,dark,solid,fixed(tail.at(-1)));
 return finish();
}
