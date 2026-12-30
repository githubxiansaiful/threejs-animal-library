import { T, V, sin, cos, PI, TAU, mix } from '../../shared/core.js';
import { createMotion } from './motion.js';
import { fabrics, playerOutfits } from './fabrics.js';

export function create(quality = 'High', options = {}) {
 const detail = { High: 32, Medium: 20, Low: 12 }[quality] || 16;
 const parts = [], bones = [], legs = [], arms = [], eyes = [];
 const materials = new Map();
 const sphere = new T.SphereGeometry(1, detail, detail / 2);
 const root = new T.Group();
 root.name = options.name ?? 'human_child_12_01';

 function joint(parent, name, x, y, z = 0) {
  const g = new T.Group();
  g.name = name;
  g.position.set(x, y, z);
  parent.add(g);
  if (parent !== root) bones.push([parent, g]);
  return g;
 }

 function mesh(parent, geometry, color) {
  if (!materials.has(color)) {
   materials.set(color, new T.MeshStandardMaterial({color, roughness: .76}));
  }
  const m = new T.Mesh(geometry, materials.get(color));
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  parts.push(m);
  return m;
 }

 function oval(parent, color, x, y, z, a, b, c) {
  const m = mesh(parent, sphere, color);
  m.position.set(x, y, z);
  m.scale.set(a, b, c);
  return m;
 }

 function arc(parent, color, radius, points) {
  const path = new T.CatmullRomCurve3(points.map(p => new V(...p)));
  return mesh(parent, new T.TubeGeometry(path, detail / 2, radius, 8), color);
 }

 // Interpolate elliptical cross sections [height, width radius, depth radius, z, x].
 function shape(parent, color, rows, sculpt, segments = detail, verticalSteps = Math.ceil(segments/10)) {
  const detail = segments;
  const vertices = [], faces = [];
  const steps = (rows.length - 1) * verticalSteps;
  for (let i = 0; i <= steps; i++) {
   const u = i / steps * (rows.length - 1);
   const k = Math.min(Math.floor(u), rows.length - 2);
   const t = u - k;
   const [y, w, d, z, x] = [0,1,2,3,4].map(axis => {
    const a = rows[Math.max(0,k-1)][axis] ?? 0;
    const b = rows[k][axis] ?? 0;
    const c = rows[k+1][axis] ?? 0;
    const e = rows[Math.min(rows.length-1,k+2)][axis] ?? 0;
    return mix(b,c,t) + .5*t*(1-t)*((2*b-a-c)*(1-t)+(2*c-b-e)*t);
   });
   for (let j = 0; j < detail; j++) {
    const angle = TAU*j/detail;
    const point = new V(x+w*sin(angle), y, z+d*cos(angle));
    if (sculpt) sculpt(point, angle, i/steps);
    vertices.push(point.x,point.y,point.z);
    const p = i*detail+j, q = i*detail+(j+1)%detail;
    if (i) faces.push(p-detail,q-detail,p, p,q-detail,q);
   }
  }
  // Give the end caps separate normals so joints stay smooth.
  const bottom = (steps+1)*detail, top = bottom+detail;
  vertices.push(...vertices.slice(0,3*detail), ...vertices.slice(-3*detail));
  for (let j = 1; j < detail-1; j++) {
   faces.push(bottom,bottom+j+1,bottom+j, top,top+j,top+j+1);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return mesh(parent, geometry, color);
 }

 // Each ring rotates progressively through the bend, keeping the skin continuous.
 const bends = [];
 function limb(parent, pivot, rows, radius, color=skin) {
  const part = shape(parent,color,rows);
  const {geometry} = part;
  const position = geometry.attributes.position;
  const rest = position.clone();
  const point = new V(), rotation = new T.Quaternion();
  const weights = [];
  for (let i=0; i<rest.count; i+=detail) {
   weights.push(T.MathUtils.smoothstep(pivot.position.y-rest.getY(i),-radius,radius));
  }
  bends.push(() => {
   if (!part.visible) return;
   for (let ring=0; ring<weights.length; ring++) {
    if (!weights[ring]) continue;
    rotation.identity().slerp(pivot.quaternion,weights[ring]);
    for (let i=ring*detail; i<(ring+1)*detail; i++) {
     point.fromBufferAttribute(rest,i).sub(pivot.position)
      .applyQuaternion(rotation).add(pivot.position);
     position.setXYZ(i,point.x,point.y,point.z);
    }
   }
   position.needsUpdate = true;
   geometry.computeVertexNormals();
   geometry.computeBoundingSphere();
   geometry.computeBoundingBox();
  });
  return part;
 }

 // Split only the printed fabric triangles so the seam can wrap behind the wearer.
 function printed(part,key,segments=0) {
  const original = part.geometry;
  // Moving garments keep shared vertices, with one duplicate at the UV seam.
  if (segments) {
   const count = original.attributes.position.count - 2*segments;
   const positions = [], indices = [], uv = [];
   original.computeBoundingBox();
   const {min,max} = original.boundingBox;
   for (let i=0;i<count;i+=segments) {
    for (let j=0;j<=segments;j++) {
     const k=i+(j+segments/2)%segments;
     const p=original.attributes.position;
     positions.push(p.getX(k),p.getY(k),p.getZ(k));
     uv.push(j/segments,(p.getY(k)-min.y)/(max.y-min.y));
     if(i && j){
      const b=positions.length/3-1, a=b-segments-1;
      indices.push(a-1,a,b-1,b-1,a,b);
     }
    }
   }
   const geometry=part.geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geometry.setIndex(indices);
   geometry.computeVertexNormals();
  } else {
   printTriangles(part,original);
  }
  original.dispose();
  if (!materials.has(key)) materials.set(key,part.material.clone());
  part.material = materials.get(key);
 }
 function printTriangles(part,original) {
  const geometry = part.geometry = original.toNonIndexed();
  geometry.computeBoundingBox();
  const {min,max} = geometry.boundingBox;
  const p = geometry.attributes.position;
  const uv = [];
  for (let i=0;i<p.count;i+=3) {
   const u = [i,i+1,i+2].map(j=>.5+Math.atan2(p.getX(j),p.getZ(j))/TAU);
   const wraps = Math.max(...u)-Math.min(...u)>.5;
   u.forEach((x,j)=>uv.push(wraps && x<.5 ? x+1 : x,(p.getY(i+j)-min.y)/(max.y-min.y)));
  }
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 }

 const skin = options.skin ?? 0xe0a06d, hair = options.hair ?? 0x211a18;
 const shirt = options.shirt ?? 0xffc05b, trim = options.trim ?? 0xe88b21;
 const navy = 0x193651, cuff = 0x315471, leather = 0x904221;
 // Design units follow the reference silhouette. Face local +Z along viewer +X.
 const body = joint(root, 'Pelvis', 0, 0);
 const scale = options.scale ?? .0015;
 body.scale.setScalar(scale);
 body.rotation.y = PI/2;
 const spine = joint(body, 'Chest', 0, 4);
 const waistband = oval(body, navy, 0, -4, 0, 98, 52, 62);
 const style = options.style?.({shape,oval,arc,mesh,printed,limb,body,spine,hair,shirt,trim,detail,waistband});
 const bell = x => Math.exp(-x*x);
 function drape(p,a) {
  const fold = (1.6*sin(9*a+p.y*.01)+1.2*sin(14*a))*bell((p.y-25)/93)
   + 2.4*sin(p.y*.18+3*sin(a))*bell((p.y-67)/34)*sin(a)**2;
  p.x += fold*sin(a);
  p.z += fold*cos(a);
  p.y += (2*sin(3*a)+1.3*cos(5*a))*bell((p.y-15)/64);
 }
 const top = shape(spine, shirt, [[10,103,67],[28,102,68],[54,98,66],[83,97,66],
  [132,94,64],[192,99,67],[236,105,65],[264,98,57],[278,80,50],[289,45,40],[291,34,34]],drape);
 printed(top,'top');
 const hem = shape(spine, trim, [[9,103,67],[12,104,68],[15,103,68]],drape);
 const collar=shape(spine, trim, [[287,48,44],[295,43,40],[300,32,33]]);
 style?.shirtLayers(top,hem,collar);
 shape(spine, skin, [[290,39,36],[303,33,32],[320,31,31],[356,36,37]]);
 const head = joint(spine, 'Head', 0, 331);
 head.scale.setScalar(options.headScale ?? 1.055);
 // Sculpt the bridge, nostrils, cheeks, eye sockets and chin into one surface.
 function features(x,y) {
  const side = Math.abs(x);
  return 9*bell(x/7)*bell((y-47)/17) + 6*bell(x/8)*bell((y-38)/6)
   + 4*bell((side-7)/4)*bell((y-37)/4)
   + 2.6*bell((side-32)/20)*bell((y-42)/17)
   - 3*bell((side-26)/15)*bell((y-59)/9)
   + 2*bell((side-26)/18)*bell((y-73)/6)
   + 3*bell(x/18)*bell((y-21)/9);
 }
 const face = shape(head,skin,style?.faceRows ?? [[-7,5,10,25],[-4,19,24,17],[2,30,33,15],
  [10,39,40,12],[19,47,46,9],[27,53,51,6],[34,57,55,4],[39,59,57,3],
  [45,61,59,1],[52,62,61,0],[59,63,62,-1],[66,64,63,-2],[74,64,64,-3],
  [85,64,64,-4],[104,62,62,-5],[125,51,53,-6],[140,28,32,-6],[146,3,5,-6]],
  (p,a) => { if(cos(a)>0) p.z += features(p.x,p.y)*(style ? .8 : 1); },detail*3);
 const colors = [];
 const positions = face.geometry.attributes.position;
 for (let i=0; i<positions.count; i++) {
  const x = Math.abs(positions.getX(i)), y = positions.getY(i);
  const blush = bell((x-35)/17)*bell((y-41)/11)*Math.max(0,positions.getZ(i)/60);
  const warmth = blush*(style ? 1.12 : 1)+.45*bell(x/9)*bell((y-38)/8);
  colors.push(1+.05*warmth,1-.28*warmth,1-.17*warmth);
 }
 face.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 face.material = face.material.clone();
 face.material.vertexColors = true;
 materials.set('face',face.material);
 for (const s of [-1,1]) {
  oval(head,skin,61*s,46,-2,10,17,10).rotation.z = -.16*s;
  oval(head,0xb4623d,65*s,47,5,4,10,3);
  oval(head,skin,63*s,43,7,3,5,3);
  oval(head,0x995032,5*s,35,66,2.2,.85,1);
  const eye = new T.Group();
  eye.position.set(26*s,59,style ? 55 : 53.6);
  eye.rotation.y = s*.43;
  if (style) eye.scale.set(1.07,1.14,1);
  head.add(eye);
  eyes.push(eye);
  oval(eye,0xfff5e9,0,0,0,13.5,6.5,3.8);
  oval(eye,0x533223,-1.7*s,0,3,6.2,6.25,1.4);
  oval(eye,0x211512,-1.7*s,.3,4,3.8,4.2,.9);
  const glint = oval(eye,0xffffff,-1.7*s-1.7,2.5,4.9,1.4,1.4,.5);
  glint.material.emissive.setHex(0x999999);
  glint.castShadow = false;
  arc(eye,0x542d21,1.1,[[-14*s,0,0],[-9*s,4,2.4],[0,6,3],[9*s,5,2],[14*s,2,0]]);
  arc(eye,0xc37348,.85,[[-12*s,-2,1],[0,-6,2],[11*s,-3,1]]);
  if (style) style.eye(eye,head,s);
  // Taper each brow toward the temple.
  shape(head,0x35231d,[[0,1,1],[5,2.4,1.6],[14,2.6,1.5],
   [23,1.9,1.2],[33,.15,.15]],p=>{
    const u=p.y/33;
    if (style) p.x *= .7;
    p.set(s*(12+p.y),73-s*p.x+(style ? 5.8 : 4.1)*sin(PI*u),p.z+62-3*u-15*u*u);
   });

 }
 if (style) style.smile(head);
 else {
 arc(head,0xbc6346,1.8,[[-15,23,55],[-6,22,58.5],[0,21.5,59],[6,22,58.5],[15,23,55]]);
 arc(head,0xdf8d68,2,[[-13,21,55],[-7,19,57],[0,18.5,57],[7,19,57],[13,21,55]]);
 arc(head,0x8f452f,.85,[[-17,24,55],[-8,21,59],[0,20.5,60],[8,21,59],[17,24,55]]);
 }
 if (style) style.hair(head);
 else {
  // Sweep the fringe to one side and follow the skull down to the nape.
  const cap = shape(head,hair,[[88,62,61,-4],[95,67,67,-4],[108,70,70,-3],
   [123,67,67,-4],[136,59,60,-6],[147,44,48,-8],[155,23,28,-9],[158,3,4,-9]],
   (p,a,t) => {
    const front = cos(a), side = sin(a);
    const sweep = a+.64*(1-t)**2;
    const groove = .8*sin(28*sweep)+.45*sin(52*sweep);
    const fringe = 8 + 7*side - 16*bell((side+.25)/.26) + 2*sin(12*sweep);
    const edge = front>0 ? fringe-32*bell(front/.32) : -32+23*front;
    const taper = Math.max(0,-front)*(1-t)**5;
    p.z += 23*taper;
    p.x *= 1-.18*taper;
    p.y += edge*(1-t)**2 + side*3*sin(PI*t);
    p.x += side*groove*sin(PI*t)+4*t;
    p.z += front*groove*sin(PI*t);
   },detail*4);
  cap.material.roughness = .53;
  for (let i=0; i<8; i++) {
   const x = [-51,-43,-33,-24,-16,-7,5,18][i];
   const tip = [88,90,91,79,81,86,91,95][i];
   const depth = x => Math.sqrt(1-(x/72)**2);
   shape(head,i%2 ? 0x241d1a : hair,[
    [tip,.6,1,62*depth(x),x],[tip+7,6,5,62*depth(x+5),x+5],
    [111,10,7,61*depth(x+15),x+15],[129,9,6,58*depth(x+21),x+21],
    [143,4,4,39*depth(x+22),x+22]
   ],(p,a,t)=>{
    const ridge = sin(PI*t)*(.28*sin(11*a+2*t)+.16*sin(6*a-t));
    p.x += sin(a)*ridge;
    p.z += cos(a)*ridge;
   });
  }
 }

 const casual = [hem], formal = [], sandals = [], shoes = [], shades = [], socks = [];
 const suit = 0x1b2e4b, shoe = 0xf4f5f6, sole = 0xe2e4e6;
 formal.push(oval(spine,0x10213a,0,284,52,9,9,7));
 shades.push(arc(head,0x392a21,2,[[-13,60,64],[0,64,69],[13,60,64]]));
 for (const s of [-1,1]) {
  formal.push(oval(spine,suit,16*s,284,49,15,11,7));
  const lens = oval(head,0x28242a,28*s,58,59,23,16,4);
  lens.rotation.y = s*.42;
  shades.push(lens,arc(head,0x392a21,2,[[46*s,62,50],[58*s,61,35],[65*s,60,0]]));
  const side = s<0 ? 'Right' : 'Left';
  const arm = joint(spine, side+' shoulder', 98*s, 242);
  const elbow = joint(arm, side+' elbow', 0,-139);
  const hand = joint(elbow, side+' wrist', 0,-146);
  arms.push({s, arm, elbow, hand});
  // The cuff sits closer to horizontal when the arm hangs relaxed.
  function sleeve(p,a) {
   p.y -= 8*s*sin(a)*bell((p.y+90)/60);
   p.z += 1.3*sin(6*a)*bell((p.y+90)/32);
  }
  const sleeveStart = parts.length;
  shape(arm,shirt,[[-91,39,43,0,11*s],[-62,39,42,0,9*s],[-12,39,41,0,3*s],
   [18,36,36,0,-4*s],[34,29,26,0,-9*s],[40,13,14,0,-12*s]],sleeve);
  shape(arm,trim,[[-93,39,43,0,11*s],[-90,40,44,0,11*s],[-87,39,43,0,11*s]],sleeve);
  limb(arm,elbow,[[-292,14,12],[-282,15,14],[-250,17,16],[-210,21,21,0,2*s],
   [-173,24,24,1,2*s],[-151,22,22],[-139,21,21,-1],[-126,22,22],
   [-96,25,26,0,4*s],[-60,27,28,0,5*s]],40);
  casual.push(...parts.slice(sleeveStart));
  style?.sleeve(arm,elbow,hand,parts.slice(sleeveStart,sleeveStart+2));
  formal.push(limb(arm,elbow,[[-279,22,22],[-245,25,25],[-185,30,31],[-139,30,30],
   [-92,34,35],[-35,38,40],[10,39,40],[34,31,30,0,-6*s],[42,10,12,0,-8*s]],48,suit),
   shape(hand,0xf7f9fb,[[-3,20,20],[12,21,21]]));
  shape(hand,skin,[[-46,14,8],[-40,20,11],[-25,20,13],[-9,16,14],[0,15,14],[6,14,12]]);
  for (let i=0; i<4; i++) {
   const len = [32,36,32,25][i], x = (i-1.5)*s;
   const r = [5,5.2,4.8,4.2][i], tip = -40-len;
   shape(hand,skin,[[tip,1,1,8,x*11],[tip+3,r*.85,r*.85,7,x*11],
    [tip+10,r*.9,r,3,x*11],[-50,r,r,0,x*10.5],[-37,r*1.16,r*1.15,0,x*9]]);
  }
  shape(hand,skin,[[-51,2,2,12,-26*s],[-47,6,6,11,-26*s],[-36,7,7,9,-22*s],
   [-24,9,9,6,-16*s],[-12,6,6,4,-11*s]]);

  const hip = joint(body,side+' hip',55*s,0);
  const knee = joint(hip,side+' knee',0,-234);
  const foot = joint(knee,side+' ankle',0,-219);
  legs.push({s, hip, knee, foot});
  const shortsStart = parts.length;
  printed(shape(hip,navy,[[-145,53,59],[-125,54,61],[-19,52,59],[6,43,49],[21,25,29]]),'shorts');
  shape(hip,cuff,[[-148,51,57],[-144,54,60],[-140,54,60]]);
  limb(hip,knee,[[-473,24,31,7],[-454,20,22],[-433,21,23,-1],[-389,26,27,-4],
   [-342,31,33,-6,-2*s],[-306,31,34,-5,-2*s],[-266,28,30,-1],
   [-244,28,30,0],[-234,28,30,0],[-219,29,31,0],[-184,33,35],[-133,37,39],[-110,36,37]],55);
  casual.push(...parts.slice(shortsStart));
  style?.shorts(parts.slice(shortsStart,shortsStart+2),hip,knee,parts[shortsStart+2]);
  formal.push(limb(hip,knee,[[-458,33,35],[-442,35,36],[-370,36,39],[-295,38,41],
   [-234,39,42],[-173,46,47],[-85,52,55],[-17,54,61],[16,35,36]],70,suit));
  const sandalStart = parts.length;
  shape(foot,0x342620,[[-55,30,68,24],[-52,34,72,24],[-43,34,72,24],[-40,32,70,24]]);
  oval(foot,0xda9256,0,-40,24,34,5,72);
  shape(foot,skin,[[-39,23,54,19],[-34,29,61,20],[-24,29,59,20],
   [-16,26,45,12],[-7,22,29,4],[2,20,22],[8,18,19]]);
  for (let i=0; i<5; i++) {
   oval(foot,skin,s*[-21,-7,5,16,25][i],-31,76-i*2,8-i*.8,9-i*.6,16);
  }
  for (const z of [26,55]) {
   const h = z===26 ? -4 : -14;
   arc(foot,leather,6,[[-29,-37,z],[-24,h-8,z],[0,h,z],[24,h-8,z],[29,-37,z]]);
  }
  sandals.push(...parts.slice(sandalStart));
  style?.shoe(foot,parts.slice(sandalStart));
  const sock = shape(knee,0xffffff,[[-231,24,25],[-193,23,26],[-175,25,27]]);
  printed(sock,'socks');
  socks.push(sock);
  shoes.push(shape(foot,sole,[[-55,32,69,23],[-50,36,73,23],[-38,36,73,23]]),
   shape(foot,shoe,[[-39,36,73,23],[-25,35,72,23],[-16,33,67,20],
    [-4,30,45,6],[10,28,32,0],[15,25,29,0]]));
  for (let j=0;j<3;j++) {
   shoes.push(arc(foot,0xfdfbf5,2,[[-16,4-j*6,36+j*11],[0,8-j*6,40+j*11],[16,4-j*6,36+j*11]]));
  }
 }

 const textures = new Map();
 let outfit;
 function paint(key,color,pattern) {
  const mat = materials.get(key);
  if (pattern && !textures.has(pattern)) {
   const map = pattern();
   map.wrapS = T.RepeatWrapping;
   textures.set(pattern,map);
  }
  mat.map = textures.get(pattern) || null;
  mat.color.set(mat.map ? 0xffffff : color);
  mat.needsUpdate = true;
 }
 function setOutfit(id) {
  if (outfit===id || !outfits.some(item=>item.id===id)) return;
  outfit = id;
  if(style?.setOutfit){
   for(const part of [...formal,...shoes,...socks,...shades]) part.visible=false;
   style.setOutfit(id);
  } else {
   dressPlayer(id);
  }
  for (const bendLimb of bends) bendLimb();
  style?.update(head,legs,0);
 }
 function dressPlayer(id) {
  const dress = id==='navy-suit', lime = id==='bunny-tee', teal = id==='elephant-shirt';
  const topColor = lime ? 0x9cd92a : teal ? 0x00999e : dress ? suit : shirt;
  const bottom = lime ? 0x7ca2cb : teal ? 0xf3f4f0 : dress ? suit : navy;
  paint('top',topColor,lime ? fabrics.bunnyTeeTexture : teal ? fabrics.elephantShirtTexture : dress ? fabrics.navySuitTexture : null);
  paint(shirt,topColor);
  paint(trim,dress ? 0xffffff : teal ? 0x027e80 : lime ? 0x75b622 : trim);
  paint(navy,bottom);
  paint('shorts',bottom,lime ? fabrics.denimTexture : null);
  paint(cuff,teal ? 0xd7d9da : lime ? 0xaec9e2 : cuff);
  paint(shoe,dress ? 0xe6ddc8 : lime ? 0x1f3354 : shoe);
  paint(sole,dress ? 0x664934 : sole);
  paint('socks',0xffffff,lime ? fabrics.checkerSockTexture : null);
  for (const [items,visible] of [[casual,!dress],[formal,dress],[shades,dress||teal],
   [sandals,id==='classic'],[shoes,id!=='classic'],[socks,lime]]) {
   for (const item of items) item.visible = visible;
  }
  style?.setClassic(id==='classic');
 }
 const outfits=style?.outfits ?? playerOutfits;
 setOutfit(outfits[0].id);
 const motion = createMotion({body,spine,head,arms,legs,scale});

 let animation = 'idle', velocity = 0, time = 0, phase = 0;
 const weights = {run:0, wave:0, point:0, look:0, nod:0, squat:0, bow:0};
 const rig = {body,spine,head,arms,legs,scale};
 function update(dt,adjustPose) {
  time += dt;
  const blend = 1-Math.exp(-6*dt);
  for (const key in weights) {
   weights[key] = mix(weights[key], Number(key===animation), blend);
  }
  velocity = mix(velocity, animation==='walk' ? 1.08 : animation==='run' ? 2.65 : 0, blend);
  root.translateX(velocity*dt);
  const blink = Math.min(1,Math.abs((time+1)%3.7-1.85)*13);
  for (const eye of eyes) eye.scale.y = Math.max(.05,blink);
  spine.scale.y = 1+.006*sin(time*2.6);
  if (!motion.sample(animation,dt,time)) proceduralPose(dt);
  motion.blend(dt);
  // Apply optional contact constraints before the sleeves and legs deform.
  adjustPose?.(rig);
  for (const bendLimb of bends) bendLimb();
  style?.update(head,legs,dt);
 }
 function proceduralPose(dt) {
  const {run,wave,point,look,nod,squat,bow} = weights;
  body.rotation.set(0,PI/2,0);
  const stride = Math.min(1,velocity/1.08);
  const cadence = 6.5+3.4*run;
  phase += dt*cadence;
  const swing = stride*sin(phase);
  const bend = squat*.87;
  const step = velocity/(scale*cadence);
  const stance = PI/2-.46*run;
  const travel = step*Math.min(stance,Math.abs(Math.asin(sin(phase))));
  const height = Math.sqrt(453**2-travel**2)*cos(bend)-stride*(5+25*run);
  body.position.y = scale*(55+height);
  body.position.z = scale*(stride*12*cos(phase)+4*sin(time*1.4)*(1-stride));
  spine.rotation.x = .78*bow+.4*squat+.16*run;
  const rest = (1-stride)*(1-squat)*(1-bow);
  const sway = .018*sin(time*1.4)+.012*sin(time*.7);
  spine.rotation.y = -.14*swing+rest*(.045+sway);
  spine.rotation.z = .045*swing+rest*(.022+sway);
  head.rotation.y = look*.84*sin(time*2)+.07*sin(time*1.4)-.05;
  head.rotation.z = -.035-.025*sin(time*1.1)-.04*swing;
  head.rotation.x = nod*.28*sin(time*6)-.3*squat-.1*run+.022*sin(time*2.6);
  for (const {s,hip,knee,foot} of legs) {
   hip.rotation.set(0,0,0);
   knee.rotation.set(0,0,0);
   foot.rotation.set(0,0,0);
   // Move the planted foot back at ground speed and solve both leg angles.
   const angle = Math.atan2(s*sin(phase),s*cos(phase));
   const flight = PI-stance;
   const u = T.MathUtils.clamp(angle/flight,-1,1);
   const lift = stride*cos(u*PI/2)**2;
   const forward = step*(Math.abs(angle)<flight
    ? stance*u+.5*PI*u*(1-u*u)
    : Math.sign(angle)*(PI-Math.abs(angle)));
   const down = height-lift*(53+91*run);
   const reach = Math.min(453,Math.hypot(forward,down));
   knee.rotation.x = Math.acos((reach**2-234**2-219**2)/(2*234*219));
   hip.rotation.x = -Math.atan2(forward,down)-
    Math.atan2(219*sin(knee.rotation.x),234+219*cos(knee.rotation.x));
   foot.rotation.x = -hip.rotation.x-knee.rotation.x+lift*(.2+.47*run-.45*u);
   foot.rotation.y = s*.1*(1-stride);
  }
  for (const {s,arm,elbow,hand} of arms) {
   const greeting = s<0 ? wave : 0;
   arm.rotation.set(0,0,0,'ZXY');
   elbow.rotation.set(0,0,0);
   arm.rotation.z = s*(.24+greeting*1.96+.014*sin(time*2+s)+.025*s);
   arm.rotation.x = .12+s*swing*(.38+.3*run)-1.85*squat-(s<0 ? 1.55*point : 0)+.63*bow;
   elbow.rotation.x = -.31-.78*run-.24*greeting+.05*sin(time*1.5+s);
   elbow.rotation.z = s*(-.12+greeting*(.98+.39*sin(time*8)));
   hand.rotation.y = s*(-.55+.55*greeting);
   hand.rotation.z = s*(-.17+greeting*.34*sin(time*8));
  }
 }
 update(0);
 return {
  root, parts, bones, legs, update, setOutfit, outfits, clips:motion.ready, setClipLoop:motion.setClipLoop,
  get outfit() { return outfit; },
  setAnimation(name) { animation = name; },
  get animation() { return animation; },
  get velocity() { return velocity; },
  getBounds() { return new T.Box3().setFromObject(root); },
  dispose() {
   motion.dispose();
   style?.dispose();
   for (const map of textures.values()) map.dispose();
   root.removeFromParent();
   for (const geometry of new Set(parts.map(p=>p.geometry))) geometry.dispose();
   for (const material of materials.values()) material.dispose();
  }
 };
}
