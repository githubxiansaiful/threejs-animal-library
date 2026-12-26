import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const {PI,sin,cos}=Math;
export const V=(...p)=>new T.Vector3(...p);
const up=V(0,1,0);
const identity=new T.Quaternion();
export function group(parent,name,x=0,y=0,z=0){
 const node=new T.Group();
 node.name=name;
 node.position.set(x,y,z);
 parent.add(node);
 return node;
}

// Bake static parts into one indexed buffer per material family per moving assembly.
// Numeric colours are multiplied into the fixed finishes through vertex colours.
export function builder(low,materials){
 const buckets=new Map();
 let parent;
 const point=V(),normal=V(),colour=new T.Color();
 const use=node=>{parent=node;};
 function put(geometry,finish,pos=[0,0,0],rotation=identity,scale=[1,1,1]){
  const [family,tint=0xffffff]=typeof finish==='number'?['painted',finish]:
   typeof finish==='string'?[finish]:finish;
  if(!buckets.has(parent))buckets.set(parent,new Map());
  const bins=buckets.get(parent);
  if(!bins.has(family))bins.set(family,{p:[],n:[],c:[],uv:[],idx:[]});
  const b=bins.get(family),base=b.p.length/3;
  const q=rotation.isQuaternion?rotation:new T.Quaternion().setFromEuler(new T.Euler(...rotation));
  const {position,normal:n,uv}=geometry.attributes;
  const origin=V(...pos),stretch=V(...scale);
  colour.setHex(tint);
  for(let i=0;i<position.count;i++){
   point.fromBufferAttribute(position,i).multiply(stretch).applyQuaternion(q).add(origin);
   normal.fromBufferAttribute(n,i).divide(stretch).applyQuaternion(q).normalize();
   point.toArray(b.p,b.p.length);
   b.n.push(Math.round(normal.x*32767),Math.round(normal.y*32767),Math.round(normal.z*32767));
   const dusty=family==='body'||family==='steel'||family==='rubber'||family==='painted';
   if(dusty){
    const lowDown=1-T.MathUtils.smoothstep(point.y,.5,1.28);
    const wear=family==='body'?lowDown*.13:lowDown*.042;
    b.c.push(...[colour.r*(1+wear),colour.g*(1-.42*wear),colour.b*(1-wear)].map(x=>Math.round(255*Math.min(x,1))));
    // Local metre coordinates keep grain consistent on thin and long parts.
    b.uv.push(point.x+.681*point.z,point.y+.733*point.z);
   }else{
    b.c.push(Math.round(colour.r*255),Math.round(colour.g*255),Math.round(colour.b*255));
    b.uv.push(uv?.getX(i)??0,uv?.getY(i)??0);
   }
  }
  if(geometry.index)for(const i of geometry.index.array)b.idx.push(base+i);
  else for(let i=0;i<position.count;i++)b.idx.push(base+i);
  geometry.dispose();
 }
 function box(m,x,y,z,w,h,d,r=0,rot=identity){
  const round=r>0&&(!low||r>=.034);
  put(round?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,[x,y,z],rot);
 }
 function tube(m,a,b,r,sides=low?5:8,end=r){
  const start=V(...a),delta=V(...b).sub(start),len=delta.length();
  if(len<1e-6)return;
  const mid=start.addScaledVector(delta,.5);
  put(new T.CylinderGeometry(end,r,len,sides,1,r<=.017 && sides<=8 && sides!==6),m,mid.toArray(),new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
 }
 function rod(m,r,...pts){
  for(let i=1;i<pts.length;i++){
   tube(m,pts[i-1],pts[i],r);
   if(!low && i<pts.length-1 && m[0]==='steel')put(new T.SphereGeometry(r,6,4),m,pts[i]);
  }
 }
 function bar(m,a,b,w,d){
  const start=V(...a),delta=V(...b).sub(start);
  const len=delta.length(),mid=start.addScaledVector(delta,.5);
  box(m,...mid.toArray(),w,len,d,0,new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
 }
 function ring(m,p,r,t,axis='z',segments=low?16:32){
  put(new T.TorusGeometry(r,t,low?4:6,segments),m,p,axis==='x'?[0,PI/2,0]:axis==='y'?[PI/2,0,0]:identity);
 }
 // Extruded side profile in XY, or a transverse panel with local X along Z.
 function panel(m,points,at,thickness,bevel=0,across=false){
  const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  const b=low?0:bevel;
  const geo=new T.ExtrudeGeometry(path,{depth:thickness-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1});
  geo.translate(0,0,-thickness/2+b);
  put(geo,m,across?[at,0,0]:[0,0,at],across?[0,-PI/2,0]:identity);
 }
 function finish(){
  for(const [node,bins] of buckets)for(const [family,b] of bins){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
   geo.setAttribute('normal',new T.Int16BufferAttribute(b.n,3,true));
   geo.setAttribute('color',new T.Uint8BufferAttribute(b.c,3,true));
   geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
   geo.setIndex(b.idx);
   const mesh=new T.Mesh(geo,materials[family]);
   mesh.name=node.name+' / '+family;
   mesh.castShadow=mesh.receiveShadow=family!=='glass'&&family!=='labels';
   node.add(mesh);
  }
  buckets.clear();
 }
 return {low,use,put,box,tube,rod,bar,ring,panel,finish};
}
