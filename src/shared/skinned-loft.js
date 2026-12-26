import { T, sin, cos, TAU, mix } from './core.js';

// Build an indexed skinned mesh in bind space. The atlas reserves (956,964)
// for untextured details. Bone slots must be stable across instances.
export function skinnedLoft(q){
 const p=[],uv=[],colors=[],indices=[],joints=[],weights=[],seams=[];
 const n=[10,16,24][q], small=[6,8,12][q], color=new T.Color();
 const solid=()=>[956,964];
 function vertex(x,y,z,tex,bone,next=bone,t=0){
  p.push(x,y,z);uv.push(tex[0]/1024,1-tex[1]/1024);
  colors.push(color.r,color.g,color.b);
  joints.push(bone.slot,next.slot,0,0);weights.push(1-t,t,0,0);
 }
 // Cross sections [axis, centre, lateral offset, radius, half-width].
 // A power below one rounds out the corners of a flatter, boxy section.
 function loft(vertical,rows,segments,tint,paint,binding,steps=1,shear=0,power=1){
  color.setHex(tint);
  const count=(rows.length-1)*steps;
  for(let i=0;i<=count;i++){
   const k=Math.min(rows.length-2,Math.floor(i/steps)),t=i/steps-k;
   const [axis,c,z,r,w]=rows[k].map((b,j)=>{
    const a=rows[Math.max(k-1,0)][j],d=rows[k+1][j],e=rows[Math.min(k+2,rows.length-1)][j];
    return mix(b,d,t)+.5*t*(1-t)*((2*b-a-d)*(1-t)+(2*d-b-e)*t);
   });
   const bind=binding(axis);
   seams.push([p.length/3,p.length/3+segments]);
   for(let j=0;j<=segments;j++){
    const u=j/segments, a=TAU*u, index=p.length/3;
    let dx=cos(a),dz=sin(a);
    if(power!==1){
     dx=Math.sign(dx)*Math.pow(Math.abs(dx),power);
     dz=Math.sign(dz)*Math.pow(Math.abs(dz),power);
    }
    const b=c+r*dx+shear*w*dz;
    vertex(vertical?b:axis,vertical?axis:b,z+w*dz,paint(2*Math.min(u,1-u),axis),...bind);
    if(!i||!j)continue;
    const l=index-segments-2;
    if(vertical)indices.push(l,index,l+1,l,index-1,index);
    else indices.push(l,l+1,index,l,index,index-1);
   }
  }
 }
 function oval(bone,tint,x,y,z,rx,ry,rz,tilt=0,seg=small){
  color.setHex(tint);
  const rings=Math.ceil(seg*.6);
  for(let i=0;i<=rings;i++){
   const a=Math.PI*(i/rings-.5);
   for(let j=0;j<seg;j++){
    const b=TAU*j/seg,k=p.length/3,next=j===seg-1?k-seg+1:k+1;
    const dy=ry*sin(a),dz=rz*cos(a)*sin(b);
    vertex(x+rx*cos(a)*cos(b),y+dy*cos(tilt)-dz*sin(tilt),z+dz*cos(tilt)+dy*sin(tilt),solid(),bone);
    if(i>1)indices.push(k-seg,k,next-seg);
    if(i&&i<rings)indices.push(next-seg,k,next);
   }
  }
 }
 const fixed=b=>()=>[b];
 function finish(){
  const g=new T.BufferGeometry();
  // Pack attributes once. The rig has fewer than 256 joints and paired
  // complementary weights, so neither indices nor colours need floats.
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Uint8BufferAttribute(colors.map(x=>Math.round(x*255)),3,true));
  g.setAttribute('uv',new T.Uint16BufferAttribute(uv.map(x=>Math.round(x*65535)),2,true));
  for(let i=0;i<weights.length;i+=4){
   weights[i]=Math.round(weights[i]*255);
   weights[i+1]=255-weights[i];
  }
  g.setAttribute('skinWeight',new T.Uint8BufferAttribute(weights,4,true));
  g.setAttribute('skinIndex',new T.Uint8BufferAttribute(joints,4));
  g.setIndex(indices);g.computeVertexNormals();
  const normal=g.attributes.normal, v=new T.Vector3(), other=new T.Vector3();
  for(const [a,b] of seams){
   v.fromBufferAttribute(normal,a).add(other.fromBufferAttribute(normal,b)).normalize();
   normal.setXYZ(a,v.x,v.y,v.z);normal.setXYZ(b,v.x,v.y,v.z);
  }
  return g;
 }
 return {loft,oval,fixed,solid,finish,n,small};
}
