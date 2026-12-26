import { T, PI, TAU, sin, cos, mix, clamp } from '../../shared/core.js';
import { acquire, release } from './mesh.js';

// Forward speed, distance per cycle and toe lift in metres.
const actions={
 idle:[0,.76,0],walk:[.74,.78,.099],run:[2.45,1.17,.142],
 swim:[1.58,1.71,0],bite:[0,.76,0],bask:[0,.76,0]
};

export function create(quality='High'){
 const q={Low:0,Medium:1,High:2}[quality]??2;
 const root=new T.Group(),joints=[],bones=[],legs=[],tail=[];
 root.name='animal_crocodile_saltwater_01';
 function joint(parent,name,x,y,z=0){
  const bone=new T.Bone();
  bone.name=name;bone.slot=joints.length;joints.push(bone);
  bone.position.set(x,y,z);
  if(parent!==root)bones.push([parent,bone]);
  parent.add(bone);
  return bone;
 }
 const spine=joint(root,'Spine',0,.394);
 const head=joint(spine,'Neck',.807,.061);
 const jaw=joint(head,'Jaw',.208,-.034);
 for(const s of [-1,1])for(const front of [true,false]){
  const x=front ? .592:-.648,name=(front?'Fore':'Hind')+(s>0?'L':'R');
  const upper=joint(spine,name+'Upper',x,0,.298*s);
  const knee=joint(upper,name+'Knee',front?-.143:.181,-.157,.256*s);
  const foot=joint(knee,name+'Foot',front ? .143:-.181,-.183,-.024*s);
  legs.push({upper,knee,foot,x,s,front});
 }
 for(let i=0;i<=12;i++)tail.push(joint(i?tail[i-1]:spine,'Tail'+i,i?-2.25/12:-.69,0));
 root.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(joints);
 const asset=acquire(q,{spine,head,jaw,legs,tail});
 const material=new T.MeshStandardMaterial({map:asset.map,vertexColors:true,roughness:.77});
 const mesh=new T.SkinnedMesh(asset.geometry,material);
 mesh.bind(skeleton);mesh.castShadow=mesh.receiveShadow=true;
 mesh.boundingSphere=new T.Sphere(new T.Vector3(-.4,.41,0),2.98);
 root.add(mesh);
 let animation='idle',time=0,elapsed=0,speed=0,phase=0,stride=.76,lift=0,swim=0,bask=0,gape=0;
 const smooth=T.MathUtils.smoothstep;
 function update(dt){
  time+=dt;elapsed+=dt;
  const goal=actions[animation],ease=1-Math.exp(-6*dt);
  swim=mix(swim,animation==='swim'?1:0,ease);
  bask=mix(bask,animation==='bask'?1:0,ease);
  speed=mix(speed,goal[0],ease);stride=mix(stride,goal[1],ease);lift=mix(lift,goal[2],ease);
  phase=(phase+speed*dt/stride)%1;
  const beat=TAU*phase,fast=clamp((speed-.74)/1.71),land=clamp(speed/.72)*(1-swim);
  const sway=.057*land*sin(beat)+.085*swim*sin(beat);
  const bob=.006*sin(time*2.31)-.087*bask+.022*land*sin(2*beat)+swim*(.075+.015*cos(beat));
  spine.position.set(0,.394+bob,sway);
  // Diagonal pairs support the body on land. Fold the feet back beside
  // the flanks as propulsion transfers to the tail in water.
  const stance=.63-.16*fast;
  for(let i=0;i<legs.length;i++){
   const {knee,foot,s,front}=legs[i];
   const u=(phase+((s>0)===front ? .5:0))%1;
   const v=clamp((u-stance)/(1-stance)),swing=sin(PI*v)**2;
   const dx=land*stride*stance*(u<stance ? .5-u/stance:v*v*(3-2*v)-.5);
   const elbow=front?-.143:.181;
   const kx=mix(elbow+.39*dx,-.222,swim);
   const ky=mix(-.157+.47*(lift*swing-bob),-.027,swim);
   const kz=mix(.256+.039*swing*land+.041*bask,.168,swim);
   knee.position.set(kx,ky,kz*s-.49*sway);
   foot.position.set(mix(dx,-.42,swim)-kx,mix(-.34+lift*swing-bob,-.091,swim)-ky,
    (mix(.232+.047*bask,.172,swim)-kz)*s-.51*sway);
   foot.rotation.y=-s*swim*2.67;
  }
  const cycle=elapsed%2.18;
  const strike=animation==='bite'?smooth(cycle,0,.51)*(1-smooth(cycle,.61,.77)):0;
  gape=mix(gape,strike,1-Math.exp(-24*dt));
  head.rotation.z=.014*sin(2*time)+.375*gape+.117*bask+.046*swim;
  head.rotation.y=.037*sin(time*1.23)+.087*land*sin(beat)+.117*swim*sin(beat-.26);
  jaw.rotation.z=-.012-.73*gape-.32*bask;
  for(let i=0;i<tail.length;i++){
   const rotation=tail[i].rotation;
   rotation.y=(1-swim)*(.042*sin(1.11*time-.32*i)+.088*land*sin(beat-.5*i))+
    swim*(.113+.014*i)*sin(beat-.51*i);
   // Counter the torso drop near the hips so the tail rests on the bank.
   const bankPitch=i===0 ? -.083*bask-.009*land : i===5 ? .054*bask : 0;
   rotation.z=bankPitch-swim*.019*(1+.23*sin(beat-.45*i));
  }
  root.translateX(speed*dt);
 }
 update(0);
 let disposed=false;
 return {root,parts:[mesh],bones,legs,update,
  get animation(){return animation;},get velocity(){return speed;},
  setAnimation(id){if(Object.hasOwn(actions,id)){animation=id;elapsed=0;}},
  getBounds(){root.updateMatrixWorld(true);mesh.computeBoundingBox();return mesh.boundingBox.clone().applyMatrix4(root.matrixWorld);},
  dispose(){
   if(disposed)return;
   disposed=true;root.removeFromParent();skeleton.dispose();material.dispose();release(q);
  }
 };
}
