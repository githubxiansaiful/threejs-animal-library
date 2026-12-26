import * as T from 'three';
import { group,PI,cos,sin } from './geometry.js';

export const radius=.432, axleX=1.456, track=1.53;
const iron=0x353938, black=0x212523, bolt=['steel',0xaaa89d], rim=['steel',0x85877d];
export function runningGear(root,b){
 const {box,bar,tube,rod,low}=b;
 const chassis=group(root,'Chassis');
 b.use(chassis);
 for(const s of [-1,1]){
  box(iron,0,.584,.438*s,4.48,.13,.089);
  for(const x of [-2.09,-.58,.71,2.1])box(black,x,.51,.438*s,.105,.074,.09);
 }
 for(const x of [-2.1,-.69,.1,.8,2.12])box(iron,x,.59,0,.096,.105,1.44);
 box(black,-.69,.677,0,3.03,.078,1.132);
 box(black,1.515,.677,0,1.38,.078,.966);
 box(iron,1.438,.854,0,1.287,.334,.912,.044);
 box(iron,.39,.502,0,.76,.219,.422,.045);
 box(iron,-.62,.514,-.22,.714,.187,.315,.04);
 for(const x of [-axleX,axleX]){
  tube(iron,[x,radius,-.791],[x,radius,.791],.058,12);
  tube(black,[x-.102,radius,0],[x+.102,radius,0],.127,12);
  tube(iron,[x,radius,0],[0,.498,0],.037,8);
  for(const s of [-1,1]){
   const z=.438*s;
   tube(black,[x,radius,.59*s],[x,radius,.765*s],.098,12);
   // Laminated spring packs with eyes, axle saddles and angled dampers.
   for(let i=0;i<(low?1:3);i++){
    const y=.486-.014*i,l=.55-i*.091;
    for(const d of [-1,1])bar(iron,[x,y,z],[x+l*d,y+.091,z],.014,.066);
   }
   box(black,x,.467,z,.135,.087,.095);
   for(const d of [-1,1]){
    tube(rim,[x+d*.55,.572,z-.046],[x+d*.55,.572,z+.046],.033,8);
    if(!low)box(rim,x+d*.051,.454,z,.012,.11,.109);
   }
   tube(iron,[x,.434,z],[x-.234,.634,z],.031);
  }
 }
 rod(rim,.034,[.72,.446,.287],[-1.07,.448,.298],[-1.36,.538,.316],[-1.83,.53,.36],[-2.309,.437,.397]);
 tube(iron,[-.57,.448,.294],[-1.02,.448,.298],.079,10);
 tube(black,[-2.31,.437,.397],[-2.314,.437,.397],.028);
 group(chassis,'ExhaustOutlet',-2.314,.437,.397);
}

// Tyre and rim share a spindle along Z. The moulded tread is part of the
// rubber buffer, so individual blocks never become individual draw calls.
export function buildWheel(wheel,b){
 const {low,box,ring,put,tube}=b;
 b.use(wheel);
 const count=low?20:36;
 function lathe(m,profile){
  put(new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),count),m,[0,0,0],[PI/2,0,0]);
 }
 lathe(['rubber',0x252624],[[.213,-.102],[.239,-.118],[.341,-.129],[.389,-.119],
  [.411,-.093],[.414,.093],[.389,.119],[.347,.13],[.265,.124],[.222,.107],[.213,.093]]);
 const lugs=low?22:36;
 for(let i=0;i<lugs;i++){
  const a=2*PI*i/lugs;
  for(const s of [-1,1]){
   const t=a+s*.018;
   box(['rubber',i%3?0x30302d:0x2b2c29],(low?.4122:.4144)*cos(t),(low?.4122:.4144)*sin(t),s*.063,.032,low?.081:.048,.128,0,[s*.28,0,t,'ZXY']);
  }
 }
 if(!low){
  ring(['rubber',0x343532],[0,0,.127],.314,.004,'z',count);
  ring(['rubber',0x191b1b],[0,0,.12],.375,.006,'z',count);
 }
 lathe(rim,[[0,-.097],[.23,-.097],[.237,.104],[.221,.12],[.195,.112],[.193,.059],[.138,.095],[0,.096]]);
 tube(['steel',0x38413d],[0,0,.087],[0,0,.134],.107,low?12:24);
 tube(rim,[0,0,.119],[0,0,.157],.071,low?10:20);
 tube(['steel',black],[0,0,.157],[0,0,.16],.05,12);
 for(let i=0;i<6;i++){
  const a=i*PI/3,x=.163*cos(a),y=.163*sin(a);
  tube(['steel',0x141514],[x,y,.064],[x,y,.09],.024,low?6:10);
  tube(bolt,[x*.735,y*.735,.09],[x*.735,y*.735,.118],.014,6);
 }
}
