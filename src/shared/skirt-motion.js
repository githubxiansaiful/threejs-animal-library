import { T, clamp, mix } from './core.js';

const smooth = T.MathUtils.smoothstep;

// The open loft runs from hem to waist, with a duplicate vertex at the back seam.
// All calculations stay in pelvis space, independent of world scale and heading.
export function skirtMotion(mesh, spine, segments, ease=0) {
 const geometry = mesh.geometry;
 const position = geometry.attributes.position;
 const normal = geometry.attributes.normal;
 const rest = position.array.slice();
 const stride = segments+1;
 const last = position.count-stride;
 const rows = position.count/stride;
 const heights = new Float32Array(rows);
 const depths = new Float32Array(rows);
 for(let row=0;row<rows;row++){
  const start=row*stride;
  // Average around the whole ring so a single pleat cannot bias clearance.
  for(let j=0;j<segments;j++){
   heights[row]+=rest[(start+j)*3+1]/segments;
   depths[row]+=2*Math.cos(2*Math.PI*j/segments)*-rest[(start+j)*3+2]/segments;
  }
 }
 const length = -heights[0];
 const waist = rest[3*last+1];
 const point = new T.Vector3(), across = new T.Vector3(), up = new T.Vector3();
 const knees = [new T.Vector3(),new T.Vector3()];
 const shins = [new T.Vector3(),new T.Vector3()];
 const side = new Float32Array(stride), front = new Float32Array(stride);
 const rearWeight = new Float32Array(stride);
 for(let j=0;j<=segments;j++){
  const angle=2*Math.PI*(j/segments-.5);
  side[j]=Math.sin(angle);
  front[j]=Math.cos(angle);
  rearWeight[j]=smooth(-front[j],-.18,.63);
 }
 position.setUsage(T.DynamicDrawUsage);
 normal.setUsage(T.DynamicDrawUsage);
 geometry.boundingSphere=new T.Sphere(new T.Vector3(),length*2);
 let sway=0;

 function normals(){
  for(let i=0;i<=last;i+=stride){
   for(let j=0;j<segments;j++){
    const k=i+j;
    across.fromBufferAttribute(position,i+(j+1)%segments)
     .sub(point.fromBufferAttribute(position,i+(j+segments-1)%segments));
    up.fromBufferAttribute(position,Math.min(last,i+stride)+j)
     .sub(point.fromBufferAttribute(position,Math.max(0,i-stride)+j));
    across.cross(up).normalize();
    normal.setXYZ(k,across.x,across.y,across.z);
   }
   normal.setXYZ(i+segments,normal.getX(i),normal.getY(i),normal.getZ(i));
  }
  normal.needsUpdate=true;
 }

 return function update(legs,dt){
  if(!mesh.visible) return;
  let pitch=0;
  for(let i=0;i<2;i++){
   const {hip,knee,foot}=legs[i];
   const k=knees[i].copy(knee.position).applyQuaternion(hip.quaternion);
   pitch+=Math.atan2(k.z,-k.y)*.5;
   k.add(hip.position);
   shins[i].copy(foot.position).applyQuaternion(knee.quaternion).applyQuaternion(hip.quaternion);
  }
  // Choose a cutting plane through both legs. Each leg then drives its own
  // side of each ring, including the shin where the hem passes the knee.
  pitch=clamp(pitch,-.8,.85+.22*smooth(pitch,1.12,1.6))*smooth(Math.abs(pitch),.05,.35);
  const c=Math.cos(pitch), s=Math.sin(pitch);
  for(let i=0;i<2;i++){
   const k=knees[i], v=shins[i];
   k.set(k.x,-k.y*c+k.z*s,k.z*c+k.y*s);
   v.set(v.x,-v.y*c+v.z*s,v.z*c+v.y*s);
  }

  let drop=length;
  let rearDrop=length;
  for(let n=0;n<2;n++){
   const k=knees[n], v=shins[n];
   const belowKnee=clamp((length-235)/219);
   drop=Math.min(drop,Math.max(70,k.y+12+belowKnee*Math.max(0,v.y-12)));
   // A folded calf can cross a horizontal hem twice. Lift the trailing
   // panel over its path before the ankle starts moving back down.
   const folded=smooth(-v.z,90,195);
   const crossing=clamp((170+k.z)/Math.max(1,-v.z));
   const clearance=k.y-52+Math.min(0,v.y)*crossing;
   rearDrop=Math.min(rearDrop,mix(length,clearance,folded));
  }
  const drift=clamp((knees[0].z-knees[1].z)/240,-1,1);
  sway+= (drift-sway)*(1-Math.exp(-10*dt));
  spine.updateMatrix();
  const backLength=Math.min(drop,Math.max(65,rearDrop));
  const seated=smooth(pitch,.88,1.06);
  for(let i=0;i<=last;i+=stride){
   const y=heights[i/stride];
   const fall=Math.max(0,-y)/length;
   const attach=smooth(y,-25,waist);
   const baseDepth=depths[i/stride];
   const ripple=(sway-drift)*fall*fall*5;
   for(let j=0;j<=segments;j++){
    const k=i+j, offset=3*k;
    let x=rest[offset];
    const z=rest[offset+2];
    const d=fall*mix(drop,backLength,rearWeight[j]);
    const direction=front[j]>=0 ? 1 : -1;
    let extension=0;
    let lateral=0;
    for(let n=0;n<2;n++){
     const knee=knees[n], shin=shins[n];
     const thigh=clamp(d/Math.max(1,knee.y));
     const calf=clamp((d-knee.y)/Math.max(90,shin.y));
     const center=mix(legs[n].hip.position.x,knee.x,thigh)+shin.x*calf;
     const travel=(knee.z*thigh+shin.z*calf)*direction;
     const slope=Math.abs(knee.z)/Math.max(80,knee.y);
     const margin=48+ease+26*slope;
     const outside=Math.max(0,Math.abs(knee.x)-90)*thigh;
     const extent=travel+margin+Math.abs(center)*.32+outside*.15;
     if(center*side[j]>0){
      lateral=Math.max(lateral,(outside+Math.max(0,Math.abs(center)-Math.abs(knee.x))*calf)
       *smooth(Math.abs(side[j]),0,.82));
     }
     const weight=smooth(side[j]*Math.sign(center),-.92,.14);
     extension=Math.max(extension,(extent-baseDepth)*weight);
    }
    x+=Math.sign(x)*lateral;
    let forward=z+front[j]*extension+ripple;
    let down=d-(rest[offset+1]-y)-Math.max(0,y);
    if(attach>0){
     point.set(x,rest[offset+1],z).applyMatrix4(spine.matrix);
     x=mix(x,point.x,attach);
     down=mix(down,-point.y*c+point.z*s,attach);
     forward=mix(forward,point.y*s+point.z*c,attach);
    }
    // For a seated pose, drape the front panel along the lap and around
    // the raised knee instead of extrapolating the thigh past the joint.
    if(seated>0 && front[j]>0){
     const right=smooth(side[j],-.58,.58);
     const kneeHeight=mix(knees[0].z,knees[1].z,right);
     const kneeDepth=mix(knees[0].y,knees[1].y,right);
     const lap=seated*smooth(front[j],0,.78);
     const u=clamp((waist-y)/(waist+length));
     const tip=smooth(u,.68,1);
     const panel=mix(90,kneeHeight+56,smooth(u,0,.8))-tip*40;
     forward=mix(forward,panel,lap*smooth(u,0,.35));
     down=mix(down,(kneeDepth+51)*u,lap*smooth(u,0,.4));
    }
    // Rounded clearance around the knee and folded shin. Deep crouches
    // also bring a thigh close to the fabric above the hip crease.
    const passes=seated>.6 ? 3 : 1;
    for(let pass=0;pass<passes;pass++){
     for(let n=0;n<2;n++){
      const knee=knees[n], shin=shins[n];
      const hipX=legs[n].hip.position.x;
      const vx=knee.x-hipX;
      const u=clamp(((x-hipX)*vx+down*knee.y+forward*knee.z)/
        (vx*vx+knee.y*knee.y+knee.z*knee.z));
      if(u>.15){
       const dx=x-hipX-u*vx, dy=down-u*knee.y, dz=forward-u*knee.z;
       const distanceSq=dx*dx+dy*dy+dz*dz;
      if(distanceSq<(56+ease)**2){
        const distance=Math.sqrt(distanceSq);
       const radius=47+ease-8*u;
        const push=Math.max(0,radius+6-distance);
        const amount=(push<12 ? push*push/24 : push-6)/Math.max(1,distance);
        x+=dx*amount;
        down+=dy*amount;
        forward+=dz*amount;
       }
      }
      if(fall>.25 || seated>0 || knee.y<100){
       const dx=x-knee.x, dy=down-knee.y, dz=forward-knee.z;
       const t=clamp((dx*shin.x+dy*shin.y+dz*shin.z)/shin.lengthSq());
       const rx=dx-t*shin.x, ry=dy-t*shin.y, rz=dz-t*shin.z;
       const distanceSq=rx*rx+ry*ry+rz*rz;
       if(distanceSq<(49+ease)**2){
        const distance=Math.sqrt(distanceSq);
        const push=49+ease-distance;
        const amount=(push<18 ? push*push/36 : push-9)/Math.max(1,distance);
        x+=rx*amount;
        down+=ry*amount;
        forward+=rz*amount;
       }
      }
     }
    }
    position.setXYZ(k,x,-down*c+forward*s,down*s+forward*c);
   }
  }
  position.needsUpdate=true;
  normals();
 };
}
