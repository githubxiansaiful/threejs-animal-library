import { T, PI, TAU, sin, cos, mix, clamp } from '../../shared/core.js';
import { acquire, release } from './mesh.js';

const actions={
 idle:[0,2.4,0],walk:[1.4,2.45,.18],run:[5.9,4.28,.37],
 drink:[0,2.4,0],look:[0,2.4,0],feed:[0,2.4,0]
};
const restAngle=Math.atan2(2.12,.86);
const drinkAngles=[-.50,-.84,-1.01,-1.09,-1.14,-1.15];
const smooth=T.MathUtils.smoothstep;

export function create(quality='High'){
 const q={Low:0,Medium:1,High:2}[quality]??2;
 const root=new T.Group(), joints=[], bones=[], legs=[], ears=[], neck=[], tail=[];
 root.name='animal_giraffe_01';
 function joint(parent,name,x,y,z=0){
  const bone=new T.Bone();
  bone.name=name;bone.slot=joints.length;joints.push(bone);
  bone.position.set(x,y,z);
  if(parent!==root)bones.push([parent,bone]);
  parent.add(bone);
  return bone;
 }
 const spine=joint(root,'Spine',0,2.44);
 for(let i=0;i<=6;i++)neck.push(joint(i?neck[i-1]:spine,'Neck'+i,i ? .86/6:.76,i?2.12/6:.42));
 const head=joint(neck[6],'Head',0,0);
 const jaw=joint(head,'Jaw',1.958-1.62,-.156);
 for(const s of [-1,1]){
  ears.push({s,ear:joint(head,'Ear'+s,.046,.126,.182*s)});
  for(const front of [true,false]){
   const x=front ? .761:-.824,side=(front?'Fore':'Hind')+(s>0?'L':'R');
   const upper=joint(spine,side+'Upper',x,-.217,.307*s);
   const knee=joint(upper,side+'Knee',0,-1.121);
   const foot=joint(knee,side+'Hoof',0,-.942);
   legs.push({front,s,x,upper,knee,foot});
  }
 }
 for(let i=0;i<=5;i++)tail.push(joint(i?tail[i-1]:spine,'Tail'+i,i?0:-1.283,i?-1.383/5:.11));
 root.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(joints);
 const asset=acquire(q,{spine,neck,head,jaw,legs,ears,tail});
 const material=new T.MeshStandardMaterial({map:asset.map,vertexColors:true,roughness:.87});
 const mesh=new T.SkinnedMesh(asset.geometry,material);
 mesh.bind(skeleton);mesh.castShadow=mesh.receiveShadow=true;
 mesh.boundingSphere=new T.Sphere(new T.Vector3(.9,2.8,0),4.45);
 root.add(mesh);
 let animation='idle',time=0,phase=0,speed=0,stride=2.4,lift=0,drink=0,look=0,feed=0;

 function update(dt){
  const target=actions[animation],ease=1-Math.exp(-4*dt);
  time+=dt;
  // Ease into the wide stance before lowering the neck. Reverse on departure.
  drink=clamp(drink+(animation==='drink'?1:-1)*dt*.54);
  const spread=smooth(drink,0,.78),lower=smooth(drink,.15,1);
  const ready=1-smooth(drink,0,.38);
  speed=mix(speed,target[0]*ready,ease);
  stride=mix(stride,target[1],ease);lift=mix(lift,target[2]*ready,ease);
  look=mix(look,animation==='look'?ready:0,ease);
  feed=mix(feed,animation==='feed'?ready:0,ease);
  phase=(phase+speed*dt/stride)%1;
  const moving=clamp(speed/1.35),fast=clamp((speed-1.4)/4.5),beat=phase*TAU;
  const sway=.069*moving*sin(beat);
  const bob=(1-spread)*(.015*sin(2*time)+moving*(.028+.049*fast)*sin(beat*2))-.163*spread;
  const pitch=-.14*spread+.037*fast*sin(beat*2);
  spine.position.set(0,2.44+bob,sway);
  spine.rotation.z=pitch;
  const c=cos(pitch),d=sin(pitch);
  // Pacing walk, switching to a gallop as speed increases. Translate the
  // stance targets into torso space so body pitch doesn't tip the hooves.
  const stance=.616-.26*fast;
  for(let i=0;i<legs.length;i++){
   const {s,x,front,knee,foot}=legs[i];
   const u=(phase+(s>0 ? .5-.4*fast:0)+(front?0:.092+.395*fast))%1;
   const v=clamp((u-stance)/(1-stance)),swing=sin(PI*v)**2;
   const step=moving*stance*stride*(u<stance ? .5-u/stance:v*v*(3-2*v)-.5);
   const wide=front?spread:0;
   const px=x+step+wide*.33,py=.16+lift*swing-spine.position.y;
   const dx=c*px+d*py-x,dy=c*py-d*px+.217,dz=s*wide*1.017-sway;
   const flex=(front ? .91:-.73)*swing*lift;
   knee.position.set(dx*.49+flex,dy*.54,dz*.54);
   foot.position.set(dx*.51-flex,dy*.46,dz*.46);
   foot.rotation.z=-pitch;
   foot.rotation.x=s*wide*.024;
  }
  let parentAngle=pitch;
  for(let i=0;i<6;i++){
   const angle=mix(restAngle+.025*sin(time*1.45-i*.21)+moving*.051*sin(beat-.27*i)
    +.16*feed-.23*fast,drinkAngles[i],lower);
   neck[i].rotation.z=angle-restAngle-parentAngle;
   parentAngle=angle-restAngle;
  }
  head.rotation.z=mix(.032*sin(time*2.1)+feed*(.41+.065*sin(time*4)), -.59,lower)-parentAngle;
  head.rotation.y=(1-lower)*(.078+.74*look)*sin(time*1.32);
  jaw.rotation.z=-.018-(.014+.118*feed+.047*lower)*(1+sin(time*7));
  for(let i=0;i<ears.length;i++){
   const {s,ear}=ears[i];
   ear.rotation.y=s*(.19*sin(time*2.14+s)+.38*Math.pow(Math.max(0,sin(time*3.11+s)),16));
  }
  for(let i=0;i<tail.length;i++){
   const r=tail[i].rotation;
   r.z=i===0?-.23-.39*fast:.061+.038*sin(time*2-i*.52);
   r.x=.143*sin(time*2.45-i*.49);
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
