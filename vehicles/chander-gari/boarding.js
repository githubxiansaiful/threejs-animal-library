import * as T from 'three';
import {create as createMan} from '../../src/models/man/model.js';

const smooth=T.MathUtils.smoothstep;
const end=4.4;
// Reversible contact track in vehicle metres. Time, pelvis XYZ, yaw, forward lean,
// right ankle XYZ and left ankle XYZ. Feet land on the step before the floor.
const path=[
 [0,-.19,.913,1.36,1.37,0, -.08,.10,1.39, -.30,.10,1.33],
 [.52,-.19,.883,1.36,1.37,.18, -.08,.10,1.39, -.30,.10,1.33],
 [.96,-.31,.86,1.49,1.18,.16, -.08,.10,1.39, -.45,.164,1.58],
 [1.32,-.28,.889,1.55,1.07,.08, -.14,.166,1.62, -.44,.10,1.54],
 [1.63,-.12,.86,1.43,.98,.16, .029,.10,1.47, -.44,.10,1.54],
 [1.98,.012,.846,1.31,.86,.32, .029,.10,1.47, .157,.762,1.18],
 [2.22,.06,.895,1.22,.77,.39, .029,.10,1.47, .153,.697,.943],
 [2.56,.079,1.153,1.07,.63,.47, .145,.345,1.39, .153,.697,.943],
 [2.84,.068,1.286,.959,.44,.49, .242,.701,1.02, .153,.697,.888],
 [3.14,.052,1.274,.811,.20,.395, .242,.701,1.02, .448,.988,.65],
 [3.42,.019,1.21,.659,.06,.283, .254,.703,1.005, .48,.88,.316],
 [3.72,.013,1.181,.519,-.035,.202, .429,.962,.851, .48,.88,.316],
 [4.04,.013,1.178,.433,0,.107, .472,.881,.561, .48,.88,.316],
 [end,.013,1.178,.422,0,.048, .472,.881,.561, .48,.88,.316]
];
// Cubic interpolation with flat tangents at holds and changes of direction.
const tangent=(a,b)=>a*b<=0?0:2*a*b/(a+b);
function sample(time,out){
 let i=1;
 while(time>path[i][0])i++;
 const a=path[i-1],b=path[i],prev=path[i-2],next=path[i+1];
 const span=b[0]-a[0],t=(time-a[0])/span;
 for(let j=1;j<a.length;j++){
  const d=(b[j]-a[j])/span;
  const u=prev?tangent(d,(a[j]-prev[j])/(a[0]-prev[0])):0;
  const v=next?tangent(d,(next[j]-b[j])/(next[0]-b[0])):0;
  out[j]=a[j]+(b[j]-a[j])*t*t*(3-2*t)+span*t*(1-t)*(u*(1-t)-v*t);
 }
}

export function createBoarding(vehicle,quality='Medium'){
 const actor=createMan(quality);
 actor.setOutfit('fatua');
 const {root}=actor;
 root.name='Driver';
 let t=0,direction=0,hiddenHead=false;
 const frame=new Float32Array(12);
 const vec=()=>new T.Vector3(),q=()=>new T.Quaternion();
 const up=vec().set(0,1,0),down=vec().set(0,-1,0);
 const base=q(),chest=q(),upper=q(),lower=q(),shoe=q();
 const gripPose=q().setFromAxisAngle(up,Math.PI/2)
  .multiply(q().setFromAxisAngle(vec().set(1,0,0),-2.42));
 const palms=[1,-1].map(side=>gripPose.clone().multiply(q().setFromAxisAngle(up,side*1.33)));
 const origin=vec(),target=vec(),pole=vec(),axis=vec(),bend=vec(),mid=vec(),aim=vec();
 // Solve in the vehicle frame, so moving the vehicle root doesn't move the targets.
 function chain(first,second,tip,parent,from,to,hint,scale,weight){
  const a=second.position.length()*scale,b=tip.position.length()*scale;
  axis.subVectors(to,from);
  const d=T.MathUtils.clamp(axis.length(),Math.abs(a-b)+.001,a+b-.0001);
  axis.normalize();
  const x=(a*a-b*b+d*d)/(2*d);
  bend.copy(hint).addScaledVector(axis,-hint.dot(axis)).normalize();
  mid.copy(axis).multiplyScalar(x).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-x*x)));
  upper.setFromUnitVectors(down,aim.copy(mid).normalize());
  lower.setFromUnitVectors(down,aim.copy(axis).multiplyScalar(d).sub(mid).normalize());
  first.quaternion.slerp(base.copy(parent).invert().multiply(upper),weight);
  second.quaternion.slerp(base.copy(upper).invert().multiply(lower),weight);
 }
 function constrain({body,spine,head,arms,legs,scale}){
  sample(t,frame);
  const yaw=frame[4],lean=frame[5],weight=smooth(t,0,.4);
  const drive=smooth(t,3.94,end);
  const turn=Math.PI/2+yaw;
  body.quaternion.setFromAxisAngle(up,turn);
  body.position.fromArray(frame,1);
  spine.quaternion.slerp(base.identity(),weight-.13*drive);
  spine.rotateX(lean);
  chest.copy(body.quaternion).multiply(spine.quaternion);
  head.rotateX(-lean*.72);
  head.rotateY(-.28*smooth(t,.8,1.65)*(1-smooth(t,2.7,3.9)));
  head.visible=!hiddenHead;
  if(!weight)return;
  for(let i=0;i<2;i++){
   const {hip,knee,foot}=legs[i],side=i?-1:1;
   origin.copy(hip.position).multiplyScalar(scale).applyQuaternion(body.quaternion).add(body.position);
   target.fromArray(frame,i?9:6);
   pole.set(Math.cos(yaw),.08,-Math.sin(yaw)+side*.13);
   chain(hip,knee,foot,body.quaternion,origin,target,pole,scale,weight);
   shoe.setFromAxisAngle(up,turn-side*.085);
   foot.quaternion.slerp(base.copy(lower).invert().multiply(shoe),weight);

   const {arm,elbow,hand}=arms[i];
   origin.copy(arm.position).multiplyScalar(scale).applyQuaternion(chest).add(body.position);
   origin.y+=spine.position.y*scale;
   const reach=i?smooth(t,1.56,2.79):smooth(t,3.54,4.36);
   if(i){
    target.set(.12,0,-.231).applyAxisAngle(up,yaw).add(body.position);
    target.y=origin.y-.473;
   }else{
    // Track the outer latch, release, then pull the upper edge on the way in.
    const grip=smooth(t,1.24,1.92);
    target.set(-.83+.602*grip,.99+.32*grip,.057-.125*grip)
     .applyQuaternion(vehicle.doors.driver.quaternion).add(vehicle.doors.driver.position);
   }
   target.lerp(aim.set(.302,1.428,.422+side*.194),reach);
   pole.set(-.63,-1,side*.57);
   chain(arm,elbow,hand,chest,origin,target,pole,scale,weight);
   hand.rotation.set(-.16*reach,side*.52,side*.12);
   hand.quaternion.slerp(base.copy(lower).invert().multiply(palms[i]),reach);
  }
 }
 function update(dt){
  if(direction){
   t=T.MathUtils.clamp(t+direction*dt,0,end);
   if(t===end||t===0)direction=0;
  }
  vehicle.setDoorOpen(smooth(t,.47,1.39)*(1-smooth(t,3.39,4.28)));
  const clip=t<.08?'Idle_Loop':t<1.55?'Interact':t>4.03?'Driving_Loop':
   direction<0?'Sitting_Exit':'Sitting_Enter';
  if(actor.animation!==clip)actor.setAnimation(clip);
  actor.update(dt,constrain);
 }
 update(0);
 return {root,actor,update,
  get busy(){return direction!==0;},
  get entering(){return direction>0;},
  get seated(){return t===end;},
  get progress(){return t/end;},
  toggle(){if(!direction)direction=t===0?1:-1;},
  setVehicle(v){vehicle=v;update(0);},
  hideHead(value){hiddenHead=value;},
  dispose(){actor.dispose();}
 };
}
