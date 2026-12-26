import { T, PI, TAU, sin, cos, mix, clamp } from '../../shared/core.js';
import { acquire, release } from './mesh.js';

// Metres per second, stride length, paw lift, body crouch.
const actions={
 idle:[0,.82,0,0],walk:[.92,.84,.106,.018],run:[3.3,1.58,.218,.095],
 stalk:[.49,.74,.077,.163],look:[0,.82,0,0],roar:[0,.82,0,.035]
};

export function create(quality='High'){
 const q={Low:0,Medium:1,High:2}[quality]??2;
 const root=new T.Group(), joints=[], bones=[], legs=[], tail=[];
 root.name='animal_tiger_bengal_01';
 function joint(parent,name,x,y,z=0){
  const bone=new T.Bone();
  bone.name=name;bone.slot=joints.length;joints.push(bone);
  bone.position.set(x,y,z);
  if(parent!==root)bones.push([parent,bone]);
  parent.add(bone);
  return bone;
 }
 const body=joint(root,'Spine',0,.86);
 const head=joint(body,'Neck',.777,.14);
 const jaw=joint(head,'Jaw',.332,-.063);
 for(const front of [true,false])for(const s of [-1,1]){
  const hx=front ? .54:-.55,hy=front ? .88:.87;
  const kx=front ? .465:-.445,ky=front ? .49:.525,x=front ? .59:-.62;
  const name=(front?'Fore':'Hind')+(s===1?'L':'R');
  const upper=joint(body,name+'Upper',hx,hy-.86,s*.153);
  const lower=joint(upper,name+'Lower',kx-hx,ky-hy);
  const foot=joint(lower,name+'Paw',x-kx,.11-ky);
  legs.push({s,front,upper,lower,foot,x,kx,hx,hy,a:lower.position.length(),b:foot.position.length(),
   restA:Math.atan2(kx-hx,hy-ky),restB:Math.atan2(x-kx,ky-.11)});
 }
 for(let i=0;i<=8;i++)tail.push(joint(i?tail[i-1]:body,'Tail'+i,i?-.13:-.76,i?0:.083));
 root.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(joints);
 const asset=acquire(q,{body,head,jaw,legs,tail});
 const material=new T.MeshStandardMaterial({map:asset.map,vertexColors:true,roughness:.81});
 const mesh=new T.SkinnedMesh(asset.geometry,material);
 mesh.bind(skeleton);mesh.castShadow=mesh.receiveShadow=true;
 mesh.boundingSphere=new T.Sphere(new T.Vector3(-.18,.78,0),1.99);
 root.add(mesh);
 let animation='idle',speed=0,stride=.82,lift=0,crouch=0,time=0,phase=0,look=0,roar=0,run=0;

 // Two-link inverse kinematics in each leg's sagittal plane. Stance travel
 // cancels forward motion, then the paw swings forward along a lifted arc.
 function step(leg,bob,amount){
  const {front,s,hx,hy,a,b,restA,restB,upper,lower,foot,x}=leg;
  const u=(phase+(s===1 ? .5-.38*run:0)+(front?0:.18+.31*run))%1;
  const stance=.56-.2*run;
  const swing=clamp((u-stance)/(1-stance));
  const travel=stride*stance*amount;
  const dx=x-hx+travel*(u<stance ? .5-u/stance:swing*swing*(3-2*swing)-.5);
  const dy=hy+bob-.11-lift*sin(PI*swing)**2;
  const d=clamp(Math.hypot(dx,dy),Math.abs(a-b)+.0001,a+b-.0001);
  const angle=Math.atan2(dx,dy),sign=front?-1:1;
  const alpha=angle+sign*Math.acos((a*a+d*d-b*b)/(2*a*d))-restA;
  const beta=angle-sign*Math.acos((b*b+d*d-a*a)/(2*b*d))-restB;
  upper.rotation.z=alpha;lower.rotation.z=beta-alpha;
  foot.rotation.z=-beta-1.65*lift*sin(PI*swing)**2*sin(TAU*swing);
 }
 function update(dt){
  const target=actions[animation],ease=1-Math.exp(-7*dt);
  time+=dt;
  speed=mix(speed,target[0],ease);stride=mix(stride,target[1],ease);
  lift=mix(lift,target[2],ease);crouch=mix(crouch,target[3],ease);
  look=mix(look,animation==='look'?1:0,ease);
  roar=mix(roar,animation==='roar'?1:0,ease);
  run=mix(run,animation==='run'?1:0,ease);
  phase=(phase+dt*speed/stride)%1;
  const amount=clamp(speed/.45);
  const bob=-crouch+.007*sin(2.8*time)+amount*(.013+.035*run)*sin(2*TAU*phase);
  body.position.y=.86+bob;
  for(let i=0;i<4;i++)step(legs[i],bob,amount);
  head.rotation.z=.025*sin(time*2)-crouch*.88+roar*(.25+.06*sin(time*6));
  head.rotation.y=(.048+.71*look)*sin(time*1.7)+.04*amount*sin(phase*TAU);
  jaw.rotation.z=-.016-.012*sin(time*3)-roar*(.43+.14*sin(time*6));
  for(let i=0;i<tail.length;i++){
   const rot=tail[i].rotation;
   rot.z=(i===0 ? .48:i<4 ? .198:-.316)*(1-.6*run)+.043*sin(time*2.1-i*.52);
   rot.y=.13*sin(time*1.85-i*.38)+.05*amount*sin(phase*TAU-i*.6);
  }
  root.translateX(speed*dt);
 }
 update(0);
 return {root,parts:[mesh],bones,legs,update,
  get animation(){return animation;},get velocity(){return speed;},
  setAnimation(id){if(Object.hasOwn(actions,id))animation=id;},
  getBounds(){root.updateMatrixWorld(true);mesh.computeBoundingBox();return mesh.boundingBox.clone().applyMatrix4(root.matrixWorld);},
  dispose(){root.removeFromParent();skeleton.dispose();material.dispose();release(q);}
 };
}

