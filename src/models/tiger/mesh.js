import { T, sin, cos, TAU, mix, clamp } from '../../shared/core.js';
import { coat } from './coat.js';

const cache=new Map();
const cream=0xfff1d4, black=0x231916, amber=0xe7781b;
const smooth=T.MathUtils.smoothstep;

// Only immutable mesh data is shared. Each actor owns its pose and material.
export function acquire(q,rig){
 let asset=cache.get(q);
 if(!asset){
  asset={geometry:build(q,rig),map:coat([256,512,1024][q]),users:0};
  cache.set(q,asset);
 }
 asset.users++;
 return asset;
}
export function release(q){
 const asset=cache.get(q);
 if(--asset.users===0){
  asset.geometry.dispose();asset.map.dispose();cache.delete(q);
 }
}

function build(q,{body,head,jaw,legs,tail}){
 const p=[],uv=[],colors=[],indices=[],joints=[],weights=[],seams=[];
 const n=[10,16,24][q], small=[6,8,12][q], color=new T.Color();
 const solid=()=>[956,964];
 function vertex(x,y,z,tex,bone,next=bone,t=0){
  p.push(x,y,z);uv.push(tex[0]/1024,1-tex[1]/1024);
  colors.push(color.r,color.g,color.b);
  joints.push(bone.slot,next.slot,0,0);weights.push(1-t,t,0,0);
 }
 // Cross sections [axis, centre, lateral offset, radius, half-width].
 function loft(vertical,rows,segments,tint,paint,binding,steps=1){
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
    const u=j/segments, a=TAU*u, b=c+r*cos(a), index=p.length/3;
    vertex(vertical?b:axis,vertical?axis:b,z+w*sin(a),paint(2*Math.min(u,1-u),axis),...bind);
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
 const fur=(u,x)=>[6+1008*clamp((x+.87)/1.86),6+462*u];
 loft(false,[[-.87,.83,0,0,0],[-.81,.85,0,.19,.135],[-.67,.85,0,.287,.216],
  [-.48,.86,0,.302,.229],[-.22,.86,0,.258,.19],[.06,.84,0,.284,.214],
  [.32,.85,0,.323,.238],[.54,.877,0,.35,.246],[.7,.904,0,.317,.21],
  [.84,.991,0,.256,.188],[.99,1.04,0,.12,.114],[1,1.04,0,0,0]],n,0xffffff,fur,
  x=>[body,head,smooth(x,.6,.99)],q+1);
 for(const {s,front,upper,lower,foot,x,kx} of legs){
  const z=s*.153;
  const rows=front?
   [[.044,x,z,0,0],[.106,x,z,.071,.067],[.23,x-.018,z,.06,.063],
    [.44,kx,z,.078,.075],[.55,kx,z,.115,.097],[.73,.528,z,.145,.113],
    [.914,.535,z,.15,.118],[1.02,.53,s*.122,.124,.095],[1.11,.51,s*.09,0,0]]:
   [[.044,x,z,0,0],[.12,x,z,.075,.068],[.286,-.685,z,.083,.068],
    [.385,-.637,z,.105,.084],[.525,kx,z,.147,.11],[.675,-.514,z,.205,.132],
    [.844,-.575,z,.205,.136],[.993,-.57,s*.121,.162,.102],[1.09,-.56,s*.093,0,0]];
  loft(true,rows,small+2,0xffffff,(u,y)=>[530+483*u,507+254*clamp((1.07-y)/.9)],
   y=>y>.74?[upper,body,smooth(y,.74,1.08)]:y>.25?[lower,upper,smooth(y,.36,.64)]:[foot,lower,smooth(y,.075,.18)],q?2:1);
  oval(foot,0xe99946,x+.028,.078,z,.116,.076,.085);
  for(let j=-1;j<=1;j++)oval(foot,cream,x+.116-.012*Math.abs(j),.054,z+j*.052,.067,.052,.038);
 }
 // Facial mask and side ruffs.
 loft(true,[[.797,1.048,0,0,0],[.85,1.047,0,.127,.15],[.948,1.04,0,.193,.226],
  [1.06,1.034,0,.223,.232],[1.18,1.018,0,.214,.212],[1.274,.99,0,.16,.171],
  [1.318,.985,0,.087,.1],[1.331,.978,0,0,0]],n+4,0xffffff,
  (u,y)=>[6+496*u,501+498*clamp((1.331-y)/.534)],fixed(head),q+1);
 for(const s of [-1,1]){
  oval(head,black,.966,1.273,.184*s,.061,.102,.084,s*.42);
  oval(head,amber,.996,1.272,.184*s,.046,.089,.073,s*.42);
  oval(head,0x68402d,1.025,1.274,.186*s,.024,.064,.052,s*.42);
  oval(head,cream,.91,1.29,.186*s,.013,.04,.035);
  oval(head,cream,1.197,1.15,.104*s,.036,.023,.072,-s*.29);
  oval(head,black,1.208,1.115,.108*s,.037,.036,.056,s*.22);
  oval(head,0xf2b738,1.233,1.114,.11*s,.021,.025,.034,s*.2);
  oval(head,0x151618,1.249,1.114,.111*s,.011,.022,.016);
  oval(head,0xffffff,1.258,1.126,.105*s,.005,.007,.006,0,5);
  oval(head,black,1.231,1.065,.089*s,.021,.057,.013,s*.48);
 }
 oval(head,0xd0762a,1.226,1.04,0,.1,.102,.079,0,n);
 oval(head,black,1.241,.938,0,.102,.036,.124);
 oval(jaw,black,1.229,.925,0,.119,.029,.119);
 oval(jaw,cream,1.217,.906,0,.133,.055,.119);
 for(const s of [-1,1]){
  oval(head,cream,1.26,.981,.066*s,.105,.073,.088,0,n);
  if(q)for(let j=0;j<3;j++)oval(head,0x694533,1.364-j*.006,.987-.017*(j%2),(.081+.016*j)*s,.005,.006,.006,0,4);
  if(q)for(let j=0;j<3;j++){
   const y=.975-j*.011;
   loft(false,[[1.27,y,s*.13,.002,.002],[1.32,y+.006,s*.198,.002,.002],
    [1.34,y-.014*j,s*(.3-.012*j),0,0]],3,cream,solid,fixed(head));
  }
  loft(true,[[.894,1.308,.08*s,0,0],[.944,1.31,.091*s,.014,.014]],6,cream,solid,fixed(head));
 }
 loft(true,[[.99,1.35,0,.016,.009],[1.034,1.338,0,.036,.067],[1.055,1.333,0,.029,.056],
  [1.06,1.32,0,0,0]],small,black,solid,fixed(head));
 oval(head,0x995146,1.362,1.039,0,.015,.013,.046);
 const rings=[];
 for(let i=0;i<=18;i++){
  const t=i/18,r=i===0?0:.032+.032*t;
  rings.push([-1.8+t*1.04,.943,0,r,r]);
  if(!i)rings.push([-1.78,.943,0,.029,.029]);
 }
 loft(false,rings,small,0xffffff,(u,x)=>[523+490*clamp((-.76-x)/1.04),798+104*u],x=>{
  const b=clamp((-.76-x)/.13,0,8),i=Math.min(7,Math.floor(b));
  return [tail[i],tail[i+1],b-i];
 });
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


