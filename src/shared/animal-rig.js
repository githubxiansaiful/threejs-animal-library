import { T } from './core.js';

// Per-instance skeleton and material, with reference-counted mesh assets.
export function animalRig(name,quality){
 const q={Low:0,Medium:1,High:2}[quality]??2;
 const root=new T.Group(),joints=[],bones=[];
 root.name=name;
 function joint(parent,name,x,y,z=0){
  const bone=new T.Bone();
  bone.name=name;bone.slot=joints.length;joints.push(bone);
  bone.position.set(x,y,z);
  if(parent!==root)bones.push([parent,bone]);
  parent.add(bone);
  return bone;
 }
 function bind(asset,release,center,radius){
  root.updateMatrixWorld(true);
  const skeleton=new T.Skeleton(joints);
  const material=new T.MeshStandardMaterial({map:asset.map,vertexColors:true,roughness:.84});
  const mesh=new T.SkinnedMesh(asset.geometry,material);
  mesh.bind(skeleton);mesh.castShadow=mesh.receiveShadow=true;
  mesh.boundingSphere=new T.Sphere(new T.Vector3(...center),radius);
  root.add(mesh);
  let disposed=false;
  return {root,parts:[mesh],bones,
   getBounds(){
    root.updateMatrixWorld(true);mesh.computeBoundingBox();
    return mesh.boundingBox.clone().applyMatrix4(root.matrixWorld);
   },
   dispose(){
    if(disposed)return;
    disposed=true;root.removeFromParent();skeleton.dispose();material.dispose();release(q);
   }
  };
 }
 return {q,root,joint,bind};
}
