import { T, PI, TAU, sin, cos, mix, clamp } from '../../shared/core.js';
import { acquire, release } from './mesh.js';

const actions={
 idle:[0,1.85,0],walk:[1.24,1.92,.149],run:[3.85,2.87,.248],
 drink:[0,1.85,0],trumpet:[0,1.85,0],look:[0,1.85,0]
};

export function create(quality='High'){
 const q={Low:0,Medium:1,High:2}[quality]??2;
 const root=new T.Group(), joints=[], bones=[], legs=[], ears=[], trunk=[], tail=[];
 root.name='animal_elephant_asian_01';
 function joint(parent,name,x,y,z=0){
  const bone=new T.Bone();
  bone.name=name;bone.slot=joints.length;joints.push(bone);
  bone.position.set(x,y,z);
  if(parent!==root)bones.push([parent,bone]);
  parent.add(bone);
  return bone;
 }
 const spine=joint(root,'Spine',0,1.85);
 const head=joint(spine,'Head',1.35,.25);
 for(const s of [-1,1]){
  ears.push({s,ear:joint(head,'Ear'+s,.4,.26,.426*s)});
  for(const front of [true,false]){
   const x=front?1.012:-1.104, side=(front?'Fore':'Hind')+(s>0?'L':'R');
   const upper=joint(spine,side+'Upper',x,-.12,s*.471);
   const knee=joint(upper,side+'Knee',0,-.826);
   const foot=joint(knee,side+'Foot',0,-.756);
   legs.push({front,s,x,upper,knee,foot});
  }
 }
 for(let i=0;i<=12;i++)trunk.push(joint(i?trunk[i-1]:head,'Trunk'+i,i?0:.976,i?-2.18/12:.14));
 for(let i=0;i<=5;i++)tail.push(joint(i?tail[i-1]:spine,'Tail'+i,i?0:-1.73,i?-1.673/5:.24));
 root.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(joints);
 const asset=acquire(q,{spine,head,legs,ears,tail,trunk});
 const material=new T.MeshStandardMaterial({map:asset.map,vertexColors:true,roughness:.91});
 const mesh=new T.SkinnedMesh(asset.geometry,material);
 mesh.bind(skeleton);mesh.castShadow=mesh.receiveShadow=true;
 mesh.boundingSphere=new T.Sphere(new T.Vector3(.93,1.75,0),4.05);
 root.add(mesh);
 let animation='idle',time=0,phase=0,speed=0,stride=1.85,lift=0,drink=0,trumpet=0,look=0;

 function update(dt){
  const goal=actions[animation],k=1-Math.exp(-4*dt);
  speed=mix(speed,goal[0],k);stride=mix(stride,goal[1],k);lift=mix(lift,goal[2],k);
  drink=mix(drink,animation==='drink'?1:0,k);
  trumpet=mix(trumpet,animation==='trumpet'?1:0,k);
  look=mix(look,animation==='look'?1:0,k);
  time+=dt;phase=(phase+speed*dt/stride)%1;
  const amount=clamp(speed),fast=clamp((speed-1.24)/2.61),beat=TAU*phase;
  const bob=.013*sin(time*2.1)+amount*(.029+.032*fast)*sin(beat*2);
  const sway=.052*amount*sin(beat);
  spine.position.set(0,1.85+bob,sway);
  // Offset diagonal pairs by a quarter cycle. During stance the planted
  // foot cancels the root's travel and the torso's vertical and lateral sway.
  const stance=.64-.19*fast;
  for(let i=0;i<legs.length;i++){
   const l=legs[i],u=(phase+(l.s>0 ? .5:0)+(l.front?0:.25))%1;
   const v=clamp((u-stance)/(1-stance));
   const dx=amount*stride*stance*(u<stance ? .5-u/stance:v*v*(3-2*v)-.5);
   const dy=lift*sin(PI*v)**2;
   const bend=.51*dx+dy*(l.front?-.83:.94);
   l.knee.position.set(bend,-.826+.52*(dy-bob),-.45*sway);
   l.foot.position.set(dx-bend,-.756+.48*(dy-bob),-.55*sway);
  }
  head.rotation.y=(.033+.41*look)*sin(1.36*time)*(1-drink);
  head.rotation.z=(.018*sin(time*1.97)+.026*amount*cos(beat*2))*(1-drink)+.172*trumpet-.031*drink;
  for(let i=0;i<ears.length;i++){
   const {s,ear}=ears[i];
   ear.rotation.y=s*(.06+(.127+.22*trumpet)*sin(time*3.4+.21*s)+.13*amount*cos(beat));
   ear.rotation.x=s*.041*sin(3*time);
  }
  for(let i=0;i<trunk.length;i++){
   const r=trunk[i].rotation;
   const wave=sin(2*time-i*.34), gait=sin(beat-i*.32);
   const rest=i===0 ? .16:i<6?-.041:i<9 ? .078:.32;
   const raised=i===0 ? .46:i<7 ? .174:.255;
   r.z=mix(rest+.026*wave+.052*amount*gait,raised+.022*wave,trumpet);
   r.z=mix(r.z,i===0 ? .166:-.006,drink);
   r.x=.024*sin(1.52*time-i*.23)*(1-drink);
  }
  for(let i=0;i<tail.length;i++){
   const r=tail[i].rotation;
   r.z=i===0?-.29:.089+.045*sin(2*time-i*.38);
   r.x=.117*sin(2.48*time-i*.51);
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
