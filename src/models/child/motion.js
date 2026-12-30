import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const aliases = {
 idle: 'Idle_Loop', walk: 'Walk_Loop', run: 'Sprint_Loop',
 talking: 'Idle_Talking_Loop', impact: 'Hit_Chest', dance: 'Dance_Loop'
};

let library;
async function loadLibrary() {
 const source = document.getElementById('childMotionData')?.textContent ||
  new URL('../../../assets/animations/quaternius/UAL1_Standard.glb', import.meta.url).href;
 const {scene, animations} = await new GLTFLoader().loadAsync(source);
 // Only the bone hierarchy is needed. Never render the library mannequin.
 const meshes = [];
 scene.traverse(o => { if (o.isMesh) meshes.push(o); });
 for (const m of meshes) {
  m.removeFromParent();
  m.geometry.dispose();
  m.skeleton?.dispose();
  m.material.dispose();
 }
 return {scene,animations};
}

// Retarget the source in +Z space. Keep the child's segment lengths and
// remove the source rig's bone roll, as in natural-villege/scripts/bake-motion.mjs.
export function createMotion({body,spine,head,arms,legs,scale}) {
 const rig = [body,spine,head];
 for (let i=0;i<2;i++) rig.push(arms[i].arm,arms[i].elbow,legs[i].hip,legs[i].knee,legs[i].foot);
 const previous = rig.map(()=>new T.Quaternion());
 const previousPosition = new T.Vector3();
 const forward = new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/2);
 const down = new T.Vector3(0,-1,0);
 let mixer, scene, active, clips, elapsed=1, disposed=false;
 const bones = new Map();
 const bone = name => bones.get(name);
 const pos = name => new T.Vector3().setFromMatrixPosition(bone(name).matrixWorld);
 const rot = name => new T.Quaternion().setFromRotationMatrix(bone(name).matrixWorld).normalize();
 const segment = (from,to) => new T.Quaternion().setFromUnitVectors(down,pos(to).sub(pos(from)).normalize());
 const relative = (a,b) => a.clone().invert().multiply(b);
 const bind = {};
 const ready = (library ??= loadLibrary()).then(data=>{
  if (disposed) return [];
  scene = data.scene.clone();
  scene.traverse(node=>bones.set(node.name,node));
  mixer = new T.AnimationMixer(scene);
  clips = new Map(data.animations.map(c=>[c.name,c]));
  const reference = mixer.clipAction(clips.get('A_TPose')).play();
  mixer.update(0);
  scene.updateMatrixWorld(true);
  for (const name of ['pelvis','Head','foot_r','foot_l']) bind[name]=rot(name).invert();
  reference.stop();
  return [...clips.keys()];
 }).catch(error=>{
  library = undefined;
  console.warn('Could not load the Quaternius animation library',error);
  return [];
 });

 let repeat=true;
 function setClipLoop(value) {
  repeat=value;
  active=null;
 }
 function sample(mode,dt,time) {
  const name = aliases[mode] || mode;
  const clip = clips?.get(name);
  if (name!==active || (clip && !mixer.existingAction(clip)?.isScheduled())) {
   mixer?.stopAllAction();
   if (clip) {
    const action=mixer.clipAction(clip).reset();
    const loop=repeat || mode!==name;
    action.clampWhenFinished=!loop;
    action.setLoop(loop?T.LoopRepeat:T.LoopOnce,loop?Infinity:1).play();
   }
   active = name;
   elapsed = dt===0 ? 1 : 0;
   rig.forEach((joint,i)=>previous[i].copy(joint.quaternion));
   previousPosition.copy(body.position);
  }
  elapsed += dt;
  if (!clip) return false;
  mixer.update(dt);
  scene.updateMatrixWorld(true);
  const pelvis = rot('pelvis').multiply(bind.pelvis);
  const idle = name==='Idle_Loop';
  const neutral = new T.Quaternion();
  if (idle) pelvis.slerp(neutral,.62);
  const hips = pos('thigh_r').lerp(pos('thigh_l'),.5);
  const shoulders = pos('upperarm_l').sub(pos('upperarm_r')).normalize();
  const up = pos('upperarm_l').lerp(pos('upperarm_r'),.5).sub(hips).normalize();
  const front = new T.Vector3().crossVectors(shoulders,up).normalize();
  const chest = new T.Quaternion().setFromRotationMatrix(
   new T.Matrix4().makeBasis(shoulders,front.clone().cross(shoulders),front));
  if (idle) chest.slerp(neutral,.45);
  body.quaternion.copy(forward).multiply(pelvis);
  spine.quaternion.copy(relative(pelvis,chest));
  head.quaternion.copy(relative(chest,rot('Head').multiply(bind.Head)));
  head.rotateX(-.18);
  let height = 0;
  for (let i=0;i<2;i++) {
   const side = i===0 ? '_r' : '_l';
   const {s,arm,elbow,hand}=arms[i];
   const {hip,knee,foot}=legs[i];
   const upper = segment('upperarm'+side,'lowerarm'+side);
   const lower = segment('lowerarm'+side,'hand'+side);
   const thigh = segment('thigh'+side,'calf'+side);
   const shin = segment('calf'+side,'foot'+side);
   const shoe = rot('foot'+side).multiply(bind['foot'+side]);
   if (idle) {
    thigh.slerp(neutral,.65);
    shin.slerp(neutral,.65);
    shoe.slerp(neutral,.65);
   }
   arm.quaternion.copy(relative(chest,upper));
   elbow.quaternion.copy(relative(upper,lower));
   hand.rotation.set(0,-s*.55,-s*.08);
   hip.quaternion.copy(relative(pelvis,thigh));
   knee.quaternion.copy(relative(thigh,shin));
   foot.quaternion.copy(relative(shin,shoe));
   if (idle) {
    arm.rotateZ(-s*.09);
    elbow.rotateX(-.08);
   }
   const ankle = hip.position.clone().applyQuaternion(pelvis)
    .add(knee.position.clone().applyQuaternion(thigh))
    .add(foot.position.clone().applyQuaternion(shin));
   for (const z of [-44,92]) {
    height = Math.max(height,-ankle.y-new T.Vector3(0,-55,z).applyQuaternion(shoe).y);
   }
  }
  const air = /Jump|Sprint|Jog|Dance|Roll/.test(name) ? hips.y*.81 : 0;
  body.position.set(0,Math.max(height*scale,air),-hips.x*.82);
  if (name==='Idle_Loop') head.rotateY(.035*Math.sin(time*1.3));
  return true;
 }
 function blend(dt) {
  if (dt===0) return;
  const weight = 1-T.MathUtils.smoothstep(elapsed,0,.22);
  if (!weight) return;
  rig.forEach((joint,i)=>joint.quaternion.slerp(previous[i],weight));
  body.position.lerp(previousPosition,weight);
 }
 return {ready,sample,blend,setClipLoop,dispose(){ disposed=true; mixer?.stopAllAction(); }};
}
