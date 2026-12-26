import { T, V, PI, TAU, sin, cos, clamp, mix, makeCanvas } from '../../shared/core.js';

function scales(){
 return makeCanvas(1024,512,(ctx,w,h)=>{
  const tone=ctx.createLinearGradient(0,0,0,h);
  for(const [y,color] of [[0,'#273e40'],[.22,'#53695e'],[.43,'#9ba38c'],
    [.58,'#c8bf98'],[.77,'#e4ded0'],[1,'#f7edde']])tone.addColorStop(y,color);
  ctx.fillStyle=tone;ctx.fillRect(0,0,w,h);
  // Stagger crescent-shaped rows and fade them out at the gill covers.
  for(let row=0;row<19;row++){
   const y=13+row*27;
   for(let i=0;i<29;i++){
    const x=i*27+(row%2)*13;
    ctx.globalAlpha=clamp((758-x-65*sin(y/h*PI))/58)*sin(y/h*PI)**.7;
    ctx.beginPath();ctx.arc(x,y,19,PI*.59,PI*1.41);
    ctx.strokeStyle='#21352d88';ctx.lineWidth=2.5;ctx.stroke();
    ctx.beginPath();ctx.arc(x+2,y-1,17,PI*.71,PI*1.32);
    ctx.strokeStyle='#ffffe77a';ctx.lineWidth=2;ctx.stroke();
   }
  }
  ctx.globalAlpha=1;
  for(const [x,color] of [[0,'#344838'],[5,'#ffffdb']]){
   ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();
   ctx.moveTo(791+x,110);ctx.bezierCurveTo(651+x,219,707+x,376,820+x,407);ctx.stroke();
  }
 });
}

const modes={
 // tail beats per second, bend, forward speed, pitch, vertical offset
 idle:[.86,.058,0,0,0], swim:[1.8,.14,.76,0,0], dart:[3.8,.22,2.15,0,0],
 rise:[1.65,.12,.49,.34,.23], dive:[1.7,.12,.57,-.38,-.24], feed:[1.32,.085,.07,-.52,-.18]
};

export function create(quality='High'){
 const n={Low:12,Medium:20,High:32}[quality]??24;
 const root=new T.Group(), pivot=new T.Group(), parts=[], bones=[], chain=[];
 root.name='animal_fish_rohu_01';
 root.add(pivot);
 // Bind in local coordinates before placing the fish at its preview height.
 const stations=[.55,.28,0,-.28,-.54,-.78,-1.05,-1.34];
 for(const [i,x] of stations.entries()){
  const joint=new T.Bone();
  joint.position.x=x-(stations[i-1]??0);
  (chain[i-1]??pivot).add(joint);
  if(i)bones.push([chain[i-1],joint]);
  chain.push(joint);
 }
 root.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(chain);
 function attach(part,parent){
  parts.push(part);parent.add(part);part.castShadow=true;
  return part;
 }
 function skin(geometry,material){
  const p=geometry.attributes.position;
  const ids=new Uint16Array(p.count*4), weights=new Float32Array(p.count*4);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i);
   let j=0;
   while(j<stations.length-2&&x<stations[j+1])j++;
   const t=clamp((stations[j]-x)/(stations[j]-stations[j+1]));
   ids[i*4]=j;ids[i*4+1]=j+1;weights[i*4]=1-t;weights[i*4+1]=t;
  }
  geometry.setAttribute('skinIndex',new T.BufferAttribute(ids,4));
  geometry.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
  const part=attach(new T.SkinnedMesh(geometry,material),pivot);
  part.bind(skeleton,new T.Matrix4());
  part.frustumCulled=false;
 }
 function grid(cols,rows,sample){
  const vertices=[],uv=[],faces=[];
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const [x,y,z,u,v]=sample(j/cols,i/rows);
   vertices.push(x,y,z);uv.push(u,v);
   const k=i*(cols+1)+j;
   if(i&&j)faces.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(faces);g.computeVertexNormals();
  return g;
 }
 // Longitudinal sections give the carp a deep shoulder and narrow tail base.
 const profile=new T.CatmullRomCurve3([
  [-.86,0,0],[-.79,.103,.047],[-.64,.119,.063],[-.4,.197,.103],
  [-.09,.295,.157],[.22,.34,.197],[.48,.324,.196],[.68,.269,.168],
  [.88,.192,.131],[1.04,.105,.079],[1.1,.049,.042],[1.11,0,0]
 ].map(row=>new V(...row)),false,'catmullrom',.42);
 const map=scales();
 const body=grid(n,n*2,(u,t)=>{
  const {x,y,z}=profile.getPoint(t),a=TAU*u;
  const offset=.036*sin(PI*t)-.061*t**6;
  return [x,offset+y*cos(a),z*sin(a),(x+.86)/1.97,Math.abs(2*u-1)];
 });
 // Match the normals at the duplicated seam along the back.
 const normal=body.attributes.normal, seam=new V(), other=new V();
 for(let i=0;i<normal.count;i+=n+1){
  seam.fromBufferAttribute(normal,i).add(other.fromBufferAttribute(normal,i+n)).normalize();
  normal.setXYZ(i,seam.x,seam.y,seam.z);
  normal.setXYZ(i+n,seam.x,seam.y,seam.z);
 }
 skin(body,new T.MeshStandardMaterial({map,roughness:.45,metalness:.12}));
 const rays=makeCanvas(256,128,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#803e30');g.addColorStop(.36,'#f48b58');g.addColorStop(1,'#96513a');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=16){
   ctx.fillStyle='#512f3480';ctx.fillRect(i,0,2,h);
   ctx.fillStyle='#ffdeb677';ctx.fillRect(i+2,0,1,h);
  }
 });
 const finMat=new T.MeshStandardMaterial({map:rays,side:T.DoubleSide,roughness:.56});
 const dorsal=finMat.clone();dorsal.color.setHex(0x969fa2);
 function fin(start,end,edge,mat=finMat){
  const rim=new T.CatmullRomCurve3(edge.map(p=>new V(...p)));
  const surface=grid(n,4,(u,v)=>{
   const r=rim.getPoint(u);
   return [mix(mix(start[0],end[0],u),r.x,v),mix(mix(start[1],end[1],u),r.y,v),
    mix(mix(start[2],end[2],u),r.z,v)+.009*sin(PI*v)*sin(PI*u),u,v];
  });
  skin(surface,mat);
 }
 fin([-.74,.09,0],[-.74,-.09,0],[[-.82,.1,0],[-1.26,.337,0],[-1.19,.197,0],
  [-1.026,.003,0],[-1.205,-.204,0],[-1.29,-.313,0],[-.82,-.088,0]]);
 fin([.37,.327,0],[-.38,.19,0],[[.37,.35,0],[.15,.575,0],[.055,.511,0],
  [-.13,.406,0],[-.42,.344,0],[-.35,.209,0]],dorsal);
 fin([-.24,-.2,0],[-.55,-.102,0],[[-.24,-.224,0],[-.57,-.345,0],[-.64,-.32,0],[-.54,-.11,0]]);
 const sphere=new T.SphereGeometry(1,n,Math.max(8,n/2));
 function oval(parent,color,x,y,z,w,h,d){
  const m=attach(new T.Mesh(sphere,new T.MeshStandardMaterial({color,roughness:.38})),parent);
  m.position.set(x,y,z);m.scale.set(w,h,d);return m;
 }
 const head=chain[0], fins=[];
 for(const s of [-1,1]){
  fin([.147,-.21,.074*s],[.015,-.205,.072*s],[[.15,-.224,.084*s],
   [-.09,-.415,.135*s],[-.205,-.395,.135*s],[.005,-.205,.082*s]]);
  const fan=new T.Group();head.add(fan);fan.position.set(-.01,-.058,.153*s);
  const rim=new T.CatmullRomCurve3([new V(-.095,.005,.085),new V(-.375,-.09,.19),
   new V(-.39,-.145,.19),new V(-.25,-.18,.158),new V(-.063,-.105,.072)]);
  const g=grid(n,4,(u,v)=>{
   const r=rim.getPoint(u);
   return [r.x*v,mix(-.072*u,r.y,v),(v*r.z+.018*sin(PI*v))*s,u,v];
  });
  attach(new T.Mesh(g,finMat),fan);fins.push(fan);
  const eye=new T.Group();head.add(eye);eye.position.set(.305,.043,.133*s);eye.rotation.y=.34*s;
  oval(eye,0x333325,0,0,0,.065,.065,.023);
  oval(eye,0xf1bc58,0,0,.011*s,.056,.056,.019);
  oval(eye,0x121b20,.006,0,.023*s,.039,.041,.015);
  oval(eye,0xffffff,.017,.016,.037*s,.009,.009,.004);
  oval(head,0x384034,.464,.023,.084*s,.012,.008,.006);
 }
 oval(head,0x472b24,.539,-.047,0,.024,.022,.06);
 oval(head,0xb88a67,.544,-.034,0,.021,.013,.063);
 const jaw=oval(head,0xdeb28a,.536,-.064,0,.027,.015,.063);
 let animation='idle',time=0,phase=0,velocity=0,rate=.86,bend=.058,pitch=0,level=0,feeding=0;
 function update(dt){
  const target=modes[animation], ease=1-Math.exp(-5*dt);
  rate=mix(rate,target[0],ease);bend=mix(bend,target[1],ease);
  velocity=mix(velocity,target[2],ease);pitch=mix(pitch,target[3],ease);
  level=mix(level,target[4],ease);feeding=mix(feeding,animation==='feed'?1:0,ease);
  time+=dt;phase+=TAU*rate*dt;
  pivot.position.y=1.15+level+.025*sin(2*time)+feeding*.045*cos(7*time);
  pivot.rotation.z=pitch+.016*sin(2*time)+feeding*.06*cos(7*time);
  pivot.rotation.y=bend*.26*sin(phase);
  for(let i=1;i<chain.length;i++)chain[i].rotation.y=bend*(.16+.21*i)*sin(phase-.68*i);
  fins[0].rotation.y=.26*sin(phase+.5);fins[1].rotation.y=-fins[0].rotation.y;
  jaw.position.y=-.064-(.003+.013*feeding)*(1+sin(7*time));
  root.translateX(velocity*dt);
 }
 update(0);
 return {root,parts,bones,legs:[],update,
  setAnimation(id){if(Object.hasOwn(modes,id))animation=id;},
  get animation(){return animation;},get velocity(){return velocity;},
  getBounds(){return new T.Box3().setFromObject(root);},
  dispose(){
   root.removeFromParent();skeleton.dispose();map.dispose();rays.dispose();
   for(const g of new Set(parts.map(p=>p.geometry)))g.dispose();
   for(const m of new Set(parts.map(p=>p.material)))m.dispose();
  }
 };
}
