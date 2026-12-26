import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { T, V, sin, cos, PI, abs, max, min, sqrt, TAU, clamp, mix, makeCanvas, $ } from './shared/core.js';
import { downloadStandalone } from './shared/download.js';
import * as cow from './models/cow/index.js';
import * as bull from './models/bull/index.js';
import * as rooster from './models/rooster/index.js';
import * as duck from './models/duck/index.js';
import * as fish from './models/fish/index.js';
import * as tiger from './models/tiger/index.js';
import * as elephant from './models/elephant/index.js';
import * as giraffe from './models/giraffe/index.js';
import * as crocodile from './models/crocodile/index.js';
import * as dog from './models/dog/index.js';
import * as persian from './models/persian/index.js';
import * as deshi from './models/deshi/index.js';
import * as male from './models/male/index.js';
import * as child from './models/child/index.js';
import * as girl from './models/girl/index.js';
import * as mother from './models/mother/index.js';
import * as man from './models/man/index.js';
import * as woman from './models/woman/index.js';
import * as father from './models/father/index.js';
import { Behaviour } from './models/cow/model.js';
import * as chanderGari from '../vehicles/chander-gari/library.js';

const models = { cow, bull, rooster, duck, dog, persian, deshi, male, child, girl, mother, father, man, woman, fish, tiger, elephant, giraffe, crocodile, chanderGari };
const library = Object.fromEntries(Object.entries(models).map(([key, model]) => [key, model.metadata]));
let originalCowBehaviour = null;

const groups = new Map();
for (const [key, model] of Object.entries(models)) {
 const { category, icon, name } = model.metadata;
 if (!groups.has(category)) {
  const group = document.createElement('optgroup');
  group.label = category;
  $('model').append(group);
  groups.set(category, group);
 }
 const option = document.createElement('option');
 option.value = key;
 option.textContent = `${icon} ${name}`;
 groups.get(category).append(option);
}

// SCENE
// ============================================

const scene=new T.Scene();

scene.background=new T.Color(0xc2dfef);

const fog=new T.FogExp2(0xd9e9ec,.032);

scene.fog=fog;

const camera=new T.PerspectiveCamera(
 34,1,.025,120
);

const renderer=new T.WebGLRenderer({
 antialias:true
});

document.body.prepend(renderer.domElement);

renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;

const orbit=new OrbitControls(
 camera,renderer.domElement
);

orbit.enableDamping=true;
orbit.dampingFactor=.08;
orbit.minDistance=.65;
orbit.maxDistance=22;
orbit.maxPolarAngle=PI*.495;

const sun=new T.DirectionalLight(
 0xfff2db,2.1
);

sun.castShadow=true;

sun.shadow.mapSize.set(2048,2048);

Object.assign(sun.shadow.camera,{
 left:-4,right:4,
 bottom:-4,top:4,
 near:.1,far:24
});

sun.shadow.normalBias=.006;
sun.shadow.bias=-.0002;

scene.add(sun,sun.target);


const hemisphere=new T.HemisphereLight(
  0xfffdfa,0xb5b499,1.7
);
scene.add(hemisphere);


const fill=new T.DirectionalLight(
 0xdceeff,.45
);

fill.position.set(-4,4,5);

scene.add(fill);

// ============================================
// PASTURE ENVIRONMENT
// ============================================

const pasture=new T.Group();

scene.add(pasture);

let randomState=713;

function random(){
 randomState=(
  Math.imul(randomState,1664525)+1013904223
 )>>>0;
 return randomState/4294967296;
}


const grassMap=makeCanvas(
 1024,1024,(ctx,w,h)=>{

  ctx.fillStyle='#83a74e';
  ctx.fillRect(0,0,w,h);

  for(let i=0;i<30000;i++){

   ctx.fillStyle=random()<.5
    ?'#48682a25':'#cbd87528';

   ctx.beginPath();

   ctx.arc(
    random()*w,random()*h,
    random()*(i<400?65:4),
    0,TAU
   );

   ctx.fill();
  }

  for(let i=0;i<170000;i++){

   ctx.fillStyle=random()<.5
    ?'#354d2445':'#e1e89250';

   ctx.fillRect(
    random()*w,random()*h,
    1+random(),1+random()*4
   );
  }
 }
);

grassMap.wrapS=grassMap.wrapT=T.RepeatWrapping;
grassMap.repeat.set(12,12);
grassMap.anisotropy=8;

const ground=new T.Mesh(
 new T.PlaneGeometry(80,80),
 new T.MeshStandardMaterial({
  map:grassMap,
  roughness:1
 })
);

ground.rotation.x=-PI/2;
ground.receiveShadow=true;

pasture.add(ground);

const sky=new T.Mesh(
 new T.SphereGeometry(85,36,20),
 new T.ShaderMaterial({

  side:T.BackSide,
  depthWrite:false,

  vertexShader:`
   varying vec3 direction;
   void main(){
    direction=position;
    gl_Position=projectionMatrix*
     modelViewMatrix*vec4(position,1.);
   }
  `,

  fragmentShader:`
   varying vec3 direction;
   void main(){
    float h=normalize(direction).y;
    vec3 c=mix(
     vec3(.86,.94,.99),
     vec3(.14,.51,.93),
     smoothstep(-.04,.35,h)
    );
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }
  `
 })
);

pasture.add(sky);

const tmpObject=new T.Object3D();
const tmpColor=new T.Color();

function batch(geometry,items){

 const m=new T.InstancedMesh(
  geometry,
  new T.MeshStandardMaterial({
   roughness:1
  }),
  items.length
 );

 items.forEach((item,i)=>{

  const [x,y,z,a,b,c,color,angle=0]=item;

  tmpObject.position.set(x,y,z);
  tmpObject.scale.set(a,b,c);
  tmpObject.rotation.set(0,angle,0);

  tmpObject.updateMatrix();

  m.setMatrixAt(i,tmpObject.matrix);

  m.setColorAt(i,tmpColor.set(color));
 });

 pasture.add(m);

 return m;
}

const wood=[];
const trees=[];
const hills=[];

for(const side of [-1,1]){

 for(let i=-15;i<=15;i+=2.5){

  wood.push(
   [i,.6,side*15,.14,1.2,.14,0x835934],
   [side*15,.6,i,.14,1.2,.14,0x835934]
  );

  if(i<15){

   for(const y of [.43,.91]){

    wood.push(
     [i+1.25,y,side*15,2.5,.12,.07,0xa67a4c],
     [side*15,y,i+1.25,.07,.12,2.5,0xa67a4c]
    );
   }
  }
 }
}

for(let i=0;i<100;i++){

 const a=random()*TAU;
 const d=20+random()*16;

 const x=cos(a)*d;
 const z=sin(a)*d;
 const h=2+random()*4;

 if(i<34){

  hills.push([
   cos(a)*43,-3,sin(a)*43,
   14,6+random()*4,12,
   0x7ba061
  ]);
 }

 wood.push([
  x,h*.3,z,
  .26,h*.6,.26,0x765333
 ]);

 for(let j=0;j<10;j++){

  const u=random()*TAU;
  const r=h*(.15+random()*.14);

  trees.push([
   x+cos(u)*random()*h*.3,
   h*(.61+random()*.3),
   z+sin(u)*random()*h*.3,
   r,r*1.1,r,
   [0x4c7637,0x72933e,0x5b853c][j%3],
   u
  ]);
 }
}

batch(new T.BoxGeometry(),wood);

batch(
 new T.IcosahedronGeometry(1,1),
 trees
);

batch(
 new T.SphereGeometry(1,20,12),
 hills
);

const grassPositions=[];
const grassColors=[];
const flowers=[];

for(let i=0;i<55000;i++){

 let x=(random()-.5)*32;
 let z=(random()-.5)*32;

 if(i<19000){
  x*=.29;
  z*=.29;
 }

 const h=(.022+random()**3*.085)*
  min(1,.3+.3*(x*x+z*z));

 const a=random()*TAU;

 const dx=.008*cos(a);
 const dz=.008*sin(a);

 const c=new T.Color(
  [0x638d32,0x89aa3e,0xa5c34c,0x739632][i%4]
 );

 grassPositions.push(
  x-dx,0,z-dz,
  x+dx,0,z+dz,
  x+dz*4,h,z-dx*4
 );

 for(const s of [.6,.7,1.2]){
  grassColors.push(c.r*s,c.g*s,c.b*s);
 }

 if(i%100===0&&x*x+z*z>2){

  flowers.push([
   x,h,z,.017,.009,.017,
   i%3?0xfff6d0:0xf8be2a
  ]);
 }
}

const grassGeo=new T.BufferGeometry();

grassGeo.setAttribute(
 'position',
 new T.Float32BufferAttribute(grassPositions,3)
);

grassGeo.setAttribute(
 'color',
 new T.Float32BufferAttribute(grassColors,3)
);

grassGeo.computeVertexNormals();

const grass=new T.Mesh(
 grassGeo,
 new T.MeshLambertMaterial({
  side:T.DoubleSide,
  vertexColors:true
 })
);

grass.receiveShadow=true;
pasture.add(grass);

batch(
 new T.IcosahedronGeometry(1,0),
 flowers
);

// ============================================
const actionInfo={
 bite:['⋁','Bite'],
 bask:['☼','Bask'],
 trumpet:['♫','Trumpet'],
 stalk:['⤳','Stalk'],
 roar:['♫','Roar'],
 swim:['≈','Swim'],
 dart:['➜','Dart'],
 rise:['↗','Rise'],
 dive:['↘','Dive'],
 feed:['◌','Feed'],
 idle:['◉','Idle'],
 walk:['♧','Walk'],
 run:['➜','Run'],
 graze:['♧','Graze'],
 drink:['♢','Drink'],
 rest:['☾','Rest'],
 stand:['↑','Stand Up'],
 moo:['♫','Moo'],
 look:['◎','Look'],
 peck:['⌄','Peck'],
 crow:['♫','Crow'],
 quack:['♫','Quack'],
 flap:['⋈','Flap'],
 sit:['♙','Sit'],
 sleep:['☾','Sleep'],
 groom:['♡','Groom'],
 meow:['♫','Meow'],
 stretch:['↔','Stretch'],
  sniff:['◎','Sniff'],
 bark:['♫','Bark'],
 wag:['∿','Wag Tail'],
 wave:['✋','Wave'],

 point:['☞','Point'],

 nod:['↕','Nod'],

 squat:['↓','Squat'],

 bow:['⤵','Bow'],
};

let animal;
let currentType='cow';
let paused=false;
let lastMode='';
let autoTimer=0;
let heading=0;
let currentView='Free';

function config(){
 return library[currentType];
}

// ============================================
// CAMERA
// ============================================

function resize(){

 const w=innerWidth;
 const h=innerHeight;

 const mobile=w<=800;

 const clean=document.body.classList.contains('clean');

 
  const gutter=mobile||clean?0:
    currentType==='cow'?
      (w<=950?294:340):335;


 const vertical=
  mobile&&document.body.classList.contains('open')
   ?h*(currentType==='cow'?.44:.43):0;

 camera.aspect=w/h;

 camera.setViewOffset(
  w,h,gutter/2,vertical/2,w,h
 );

 const available=(w-gutter)/h;

 camera.fov=
  2*Math.atan(
   .302*Math.max(
    1,
    (currentType==='cow'?1.29:1.18)/available,
    vertical?(currentType==='cow'?1.85:1.8):1

   )
  )*180/PI;

 camera.updateProjectionMatrix();

 renderer.setPixelRatio(
  Math.min(
   devicePixelRatio,
   $('quality').value==='High'?(currentType==='cow'?1.7:1.6):1
  )
 );

 renderer.setSize(w,h);
}

function view(name='Free'){

 currentView=name;

 const cfg=config();

 const offset=new V(...({
  Free:[.53,.14,-.89],
  Front:[1,.105,0],
  Side:[0,.105,-1],
  Rear:[-1,.105,0]
 })[name]);

 
  if(currentType==='cow'){

 offset.set(...({

  Free:[2.38,.39,-4.14],

  Front:[4.4,.42,0],

  Side:[0,.37,-5],

  Rear:[-4.4,.42,0]

 })[name]);

}else if(currentType==='chanderGari'){
 if(name==='Free')offset.set(.47,.16,1);
 if(name==='Side')offset.set(0,.11,1);
 offset.normalize().multiplyScalar(cfg.distance);
}else if(currentType==='crocodile'&&(name==='Front'||name==='Rear')){
 offset.normalize().multiplyScalar(4.95);
}else if(cfg.category==='Human Characters'){

 offset.set(...({

  Free:[3.62,.15,-1.31],

  Front:[3.78,.09,0],

  Side:[0,.12,-3.85],

  Rear:[-3.78,.09,0]

 })[name]).multiplyScalar(cfg.distance / male.metadata.distance);

}else{

 offset.normalize().multiplyScalar(
  cfg.distance
 );

}


 offset.applyQuaternion(animal.root.quaternion);

 const focus=new V(...cfg.center)
  .applyQuaternion(animal.root.quaternion)
  .add(animal.root.position);

 orbit.target.copy(focus);

 camera.position.copy(focus).add(offset);

 orbit.update();

 for(const b of $('views').children){

  b.classList.toggle(
   'active',
   b.dataset.view===name
  );
 }
}

for(const name of [
 'Free','Front','Side','Rear'
]){

 const button=document.createElement('button');

 button.textContent=name;
 button.dataset.view=name;

 button.onclick=()=>view(name);

 $('views').append(button);
}

const home=document.createElement('button');

home.textContent='↻';
home.onclick=()=>view();

$('views').append(home);

orbit.addEventListener('start',()=>{

 currentView='Free';

 for(const b of $('views').children){

  b.classList.toggle(
   'active',b.dataset.view==='Free'
  );
 }
});

// ============================================
// SKELETON DISPLAY
// ============================================

const skeletonBuffer=new Float32Array(2400);

const skeletonGeo=new T.BufferGeometry();

skeletonGeo.setAttribute(
 'position',
 new T.BufferAttribute(skeletonBuffer,3)
);

const skeleton=new T.LineSegments(
 skeletonGeo,
 new T.LineBasicMaterial({
  color:0xff9f12,
  depthTest:false,
  transparent:true
 })
);

skeleton.frustumCulled=false;
skeleton.renderOrder=100;

scene.add(skeleton);

const va=new V();
const vb=new V();

function drawSkeleton(){

 skeleton.visible=$('bones').checked;

 if(!skeleton.visible)return;

 let index=0;

 for(const [a,b] of animal.bones){

  a.getWorldPosition(va);
  b.getWorldPosition(vb);

  va.toArray(skeletonBuffer,index);
  vb.toArray(skeletonBuffer,index+3);

  index+=6;
 }

 skeletonGeo.setDrawRange(0,index/3);

 skeletonGeo.attributes.position.needsUpdate=true;
}

// ============================================
// WATER AND CONTACT SHADOW
// ============================================

const water=new T.Mesh(
 new T.CircleGeometry(.62,48),
 new T.MeshStandardMaterial({
  color:0x659eaa,
  roughness:.16,
  metalness:.15
 })
);

water.rotation.x=-PI/2;
water.visible=false;

scene.add(water);

const shadowMap=makeCanvas(
 128,128,(ctx)=>{

  const grad=ctx.createRadialGradient(
   64,64,0,64,64,64
  );

  grad.addColorStop(0,'#19261180');
  grad.addColorStop(.6,'#1926113b');
  grad.addColorStop(1,'#19261100');

  ctx.fillStyle=grad;
  ctx.fillRect(0,0,128,128);
 }
);

const contact=new T.Mesh(
 new T.PlaneGeometry(2.6,1.25),
 new T.MeshBasicMaterial({
  map:shadowMap,
  transparent:true,
  depthWrite:false
 })
);

contact.rotation.x=-PI/2;

scene.add(contact);


const cowAOMap=makeCanvas(128,128,ctx=>{

  const grad=ctx.createRadialGradient(
    64,64,0,64,64,64
  );

  grad.addColorStop(0,'#171704a8');
  grad.addColorStop(.52,'#17170461');
  grad.addColorStop(1,'#17170400');

  ctx.fillStyle=grad;
  ctx.fillRect(0,0,128,128);
});

const cowAOMaterial=new T.MeshBasicMaterial({
  map:cowAOMap,
  transparent:true,
  depthWrite:false
});
// ============================================
// DOG CONTACT AND PAW SHADOWS
// ============================================

const dogContact=new T.Group();

scene.add(dogContact);

const dogPawMaterial=new T.MeshBasicMaterial({

 map:cowAOMap,

 transparent:true,

 depthWrite:false,

 opacity:.73

});

function createDogShadow(w,h){

 const shadow=new T.Mesh(

  new T.PlaneGeometry(w,h),

  dogPawMaterial

 );

 shadow.rotation.x=-PI/2;

 dogContact.add(shadow);

 return shadow;

}

const dogBodyShadow=createDogShadow(
 1.59,.72
);

dogBodyShadow.position.set(
 -.045,.009,0
);

const dogPawShadows=Array.from(
 {length:4},
 ()=>createDogShadow(.245,.17)
);

function updateDogShadows(){

 dogContact.visible=
  currentType==='dog'&&
  pasture.visible&&
  $('shadows').checked;

 if(!dogContact.visible)return;

 dogContact.position.copy(
  animal.root.position
 );

 dogContact.rotation.y=
  animal.root.rotation.y;

 for(let i=0;i<4;i++){

  const foot=
   animal.legs[i].paw;

  const shadow=dogPawShadows[i];

  shadow.position.set(
   foot.x+.042,
   .012,
   foot.z
  );

  shadow.visible=foot.y<.137;

  const strength=clamp(
   1-(foot.y-.065)*5
  );

  shadow.scale.setScalar(
   .55+.45*strength
  );

 }

}
const cowContact=new T.Group();

scene.add(cowContact);

function createCowShadow(w,h){

  const plane=new T.Mesh(
    new T.PlaneGeometry(w,h),
    cowAOMaterial
  );

  plane.rotation.x=-PI/2;
  plane.position.y=.009;

  cowContact.add(plane);

  return plane;
}

createCowShadow(3,1.34);

const cowHoofShadows=Array.from(
  {length:4},
  ()=>createCowShadow(.43,.32)
);

function updateCowShadows(){

  cowContact.visible=
    currentType==='cow'&&
    pasture.visible&&
    $('shadows').checked;

  if(!cowContact.visible)return;

  cowContact.position.copy(animal.root.position);

  cowContact.rotation.y=animal.root.rotation.y;

  for(let i=0;i<4;i++){

    const foot=animal.legs[i].foot.position;
    const spot=cowHoofShadows[i];

    spot.position.set(
      foot.x,.012,foot.z
    );

    spot.visible=foot.y<.08;
  }
}



// ============================================
// INTERFACE
// ============================================

function pause(value){

 paused=value;

 $('pause').textContent=
  paused?'▶ Resume':'Ⅱ Pause';
}

const studioBackground=scene.background;
let pond;
function display(){

 if(!animal)return;

 for(const part of animal.parts){

  part.material.wireframe=$('wire').checked;
 }

 const underwater=$('env').checked&&(currentType==='fish'||
  (currentType==='crocodile'&&animal.animation==='swim'));
 pasture.visible=$('env').checked&&!underwater;

 scene.fog=pasture.visible?fog:null;

 studioBackground.set(pasture.visible?0xc2dfef:0xe7ece5);
 scene.background=underwater?(pond??=fish.pondBackground()):studioBackground;

 renderer.shadowMap.enabled=$('shadows').checked;

 sun.castShadow=$('shadows').checked;

 
  contact.visible=
    currentType!=='cow'&&
    currentType!=='dog'&&
    pasture.visible&&
    $('shadows').checked;


 grassGeo.setDrawRange(
  0,
  $('quality').value==='High'?
   Infinity:
   $('quality').value==='Medium'?
    100000:48000
 );
}



function applyAnimalLighting(){

  const isCow=currentType==='cow';
  fill.position.set(-4,4,5);

  sun.color.set(
    isCow?0xfff2d9:0xfff2db
  );

  sun.intensity=isCow?2.38:2.1;

  sun.shadow.normalBias=isCow?.008:.006;
  sun.shadow.bias=isCow?-.00025:-.0002;
  sun.shadow.radius=isCow?4:1;

  sun.shadow.camera.near=isCow?.5:.1;
  sun.shadow.camera.far=isCow?26:24;
  sun.shadow.camera.updateProjectionMatrix();

  hemisphere.color.set(
    isCow?0xfffbf5:0xfffdfa
  );

  hemisphere.groundColor.set(
    isCow?0xb5b099:0xb5b499
  );

  hemisphere.intensity=isCow?1.68:1.7;

  fill.intensity=isCow?0:.45;

  fog.color.set(
    isCow?0xd7e9ed:0xd9e9ec
  );

  fog.density=isCow?.026:.032;

  camera.far=isCow?125:120;

  orbit.maxDistance=isCow?24:22;

  camera.updateProjectionMatrix();

  water.material.color.set(
    isCow?0x659da4:0x659eaa
  );

  water.material.metalness=isCow?.25:.15;

  // Mallard-specific lighting.

if(currentType==='duck'){

 sun.color.set(0xfff4df);

 sun.intensity=2.24;

 sun.shadow.normalBias=.005;

 sun.shadow.bias=-.00018;

 hemisphere.color.set(0xfffdf9);

 hemisphere.groundColor.set(0xb1aa8d);

 hemisphere.intensity=1.58;

 fill.color.set(0xd5ebff);

 fill.intensity=.63;

 fog.density=.029;

 water.material.color.set(0x639da9);

 water.material.roughness=.18;

 water.material.metalness=.22;

}else{

 fill.color.set(0xdceeff);

 water.material.roughness=.16;

}
// ============================================
// DOG LIGHTING
// ============================================

if(currentType==='dog'){

 sun.color.set(0xfff4e3);

 sun.intensity=2.13;

 sun.shadow.normalBias=.005;

 sun.shadow.bias=-.00019;

 sun.shadow.camera.near=.1;

 sun.shadow.camera.far=26;

 sun.shadow.camera.updateProjectionMatrix();

 hemisphere.color.set(0xfffcf7);

 hemisphere.groundColor.set(0xb9b49e);

 hemisphere.intensity=1.68;

 fill.color.set(0xdcecff);

 fill.intensity=.59;

 fog.color.set(0xdce8ea);

 fog.density=.028;

 camera.far=125;

 orbit.maxDistance=24;

 camera.updateProjectionMatrix();

}
// ============================================
// HUMAN CHARACTER LIGHTING
// ============================================

if(config().category==='Human Characters'){

 sun.color.set(0xfff3e4);

 sun.intensity=1.94;

 sun.shadow.normalBias=.003;

 sun.shadow.bias=-.00015;

 sun.shadow.camera.near=.1;

 sun.shadow.camera.far=25;

 sun.shadow.camera.updateProjectionMatrix();

 hemisphere.color.set(0xfffaf5);

 hemisphere.groundColor.set(0xb9b5ab);

 hemisphere.intensity=1.46;

 fill.color.set(0xdceaff);

 fill.intensity=.72;

 if(models[currentType].metadata.category==='Human Characters' && currentType!=='male'){
  sun.intensity=1.35;
  hemisphere.intensity=1.85;
  fill.position.set(5,2,3);
  fill.color.set(0xfff6ee);
  fill.intensity=.95;
 }

 fog.color.set(0xdde8ed);

 fog.density=.025;

 camera.far=125;

 orbit.maxDistance=24;

 camera.updateProjectionMatrix();

}
}


const selectedOutfits=new Map();
function showPlayerControls(model){
 $('wardrobe').hidden=!model.outfits;
 $('motionLibrary').hidden=!model.clips;
 if(!model.outfits)return;
 const outfit=$('outfit');
 outfit.replaceChildren(...model.outfits.map(item=>new Option(item.name,item.id)));
 const selection=selectedOutfits.get(currentType) || $('outfit').dataset.initial;
 outfit.value=model.outfits.some(item=>item.id===selection) ? selection : model.outfit;
 outfit.onchange=()=>{
  selectedOutfits.set(currentType,outfit.value);
  model.setOutfit(outfit.value);
  $('outfitDetail').textContent=model.outfits.find(item=>item.id===model.outfit).detail;
 };
 outfit.onchange();
 const clip=$('clip');
 clip.disabled=true;
 clip.replaceChildren(new Option('Loading animations…',''));
 model.clips.then(names=>{
  if(animal!==model)return;
  const placeholder=new Option(names.length ? 'Choose from '+names.length+' clips' : 'Could not load animations','');
  placeholder.disabled=true;
  clip.replaceChildren(placeholder,...names.map(name=>new Option(name.replaceAll('_',' '),name)));
  clip.value='';
  clip.disabled=!names.length;
 });
 clip.onchange=()=>{
  $('auto').checked=false;
  model.setAnimation(clip.value);
  pause(false);
 };
}

const syncBoarding=chanderGari.bindBoarding($('board'),()=>animal?.driver,()=>pause(false));
function load(){

 animal?.dispose();

 
  currentType=$('model').value;

  originalCowBehaviour=
    currentType==='cow'?new Behaviour():null;

  applyAnimalLighting();


 const cfg=config();

 animal=models[currentType].create($('quality').value);
 syncBoarding();
 $('auto').parentElement.style.display=animal.driver?'none':'';
 $('animations').parentElement.querySelector('h2').textContent=animal.driver?'Driver interaction':'Animation';
 showPlayerControls(animal);

 scene.add(animal.root);

 $('name').textContent=cfg.name;
 $('assetId').textContent=cfg.id;
 $('category').textContent=cfg.category;
 $('badge').textContent=cfg.icon;
 $('badge').style.background=cfg.background;

 $('animations').replaceChildren();

 for(const key of cfg.actions){

  const button=document.createElement('button');

  button.dataset.mode=key;

  const [symbol,label]=actionInfo[key]??[
   '•',key.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase())
  ];

  button.innerHTML=
   '<span>'+symbol+'</span>'+label;

  button.onclick=()=>{

   $('auto').checked=false;

   animal.setAnimation(key);

   pause(false);
  };

  $('animations').append(button);
 }

 lastMode='';
 autoTimer=0;
 heading=0;

 $('auto').checked=false;

 pause(false);

 if(currentType==='chanderGari'){
  contact.scale.set(1.86,1.45,1);
 }else if(currentType==='bull'){
  contact.scale.set(1.22,1.14,1);
 }else if(currentType==='crocodile'){
  contact.scale.set(1.65,1.16,1);
 }else if(currentType==='giraffe'){
  contact.scale.set(1.45,1.15,1);
 }else if(currentType==='elephant'){
  contact.scale.set(1.9,1.8,1);
 }else if(currentType==='duck'){

 contact.scale.set(
  .92,
  .76,
  1
 );

}else{

 contact.scale.setScalar(
  currentType==='cow'||currentType==='tiger'?1:.73
 );

}

 display();
 resize();
 view('Free');
}

$('model').onchange=()=>{

 load();

 if(innerWidth<=800){

  document.body.classList.remove('open');

  resize();
 }
};

$('quality').onchange=load;

$('pause').onclick=()=>pause(!paused);

$('reset').onclick=()=>{

 $('speed').value=1;
 $('speedValue').textContent='1.0×';

 load();
};

$('speed').oninput=()=>{

 const n=Number($('speed').value);

 $('speedValue').textContent=
  n.toFixed(
   Number.isInteger(n*10)?1:2
  )+'×';
};


$('auto').onchange=()=>{

  if(originalCowBehaviour){
    originalCowBehaviour.left=0;
  }


 autoTimer=0;

 if(!$('auto').checked){

  animal.setAnimation('idle');
 }

 pause(false);
};

for(const id of ['wire','env','shadows']){
 $(id).onchange=display;
}

$('menu').onclick=()=>{

 document.body.classList.toggle('open');

 resize();
};

$('clean').onclick=()=>{

 document.body.classList.toggle('clean');

 resize();
};

window.addEventListener('keydown',e=>{

 if(e.key==='Escape'){

  document.body.classList.remove('open','clean');

  resize();
 }
});

window.addEventListener('resize',resize);

$('download').onclick=()=>downloadStandalone();

// ============================================
// AUTO BEHAVIOUR
// ============================================


function behaviour(dt){

  if(currentType==='cow'&&originalCowBehaviour){

    originalCowBehaviour.update(
      animal,
      dt,
      $('auto').checked
    );

    return;
  }


 const root=animal.root;
 const p=root.position;

 const automatic=$('auto').checked;

 if(automatic){

  autoTimer-=dt;

  if(autoTimer<=0){

   const choices=config().auto;

   const selected=choices[
    Math.floor(Math.random()*choices.length)
   ];

   animal.setAnimation(selected);

   autoTimer=
    ['sleep','rest'].includes(selected)?
    7+Math.random()*6:
    2.8+Math.random()*5;

   heading=root.rotation.y+
    (Math.random()-.5)*2.6;
  }
 }

 const nearEdge=
  max(abs(p.x),abs(p.z))>10.2;

 if(nearEdge){

  heading=Math.atan2(p.z,-p.x);
 }

 if(
  nearEdge||
  (automatic&&animal.velocity>.02)
 ){

  const d=heading-root.rotation.y;

  const angle=Math.atan2(sin(d),cos(d));

  root.rotation.y+=
   Math.sign(angle)*
   min(abs(angle),dt*(nearEdge?2.8:1.3));
 }

 p.x=clamp(p.x,-12.5,12.5);
 p.z=clamp(p.z,-12.5,12.5);
}

// ============================================
// START LIBRARY
// ============================================

const initialModel=location.hash.slice(1) || $('model').dataset.initial;
if(Object.hasOwn(models,initialModel)) $('model').value=initialModel;
load();

$('loading')?.remove();

let previous=performance.now();

let sample=previous;
let frames=0;

const oldPosition=new V();
const motion=new V();
const lightOffset=new V(4,8,-4);

function frame(now){

 const dt=min(.06,(now-previous)/1000);

 previous=now;

 const position=animal.root.position;

 oldPosition.copy(position);

 if(!paused){

  const scaledTime=
   dt*Number($('speed').value);

  if(!animal.driver)behaviour(scaledTime);

  animal.update(scaledTime);
  if(animal.driver)syncBoarding();
 }

 motion.subVectors(position,oldPosition);

 camera.position.add(motion);

 orbit.target.add(motion);

 orbit.update();

 sky.position.copy(camera.position);

 sun.position.copy(position).add(lightOffset);

 sun.target.position.copy(position);

 contact.position.copy(position);

 contact.position.y=.008;

 contact.rotation.order='YXZ';
 contact.rotation.y=animal.root.rotation.y;

 water.visible=
  animal.animation==='drink'&&pasture.visible;

if(water.visible){

 const isCow=currentType==='cow';
 const isRooster=currentType==='rooster';
 const isDuck=currentType==='duck';

 const waterX=
  currentType==='bull'?.97:
  currentType==='giraffe'?2.68:
  currentType==='elephant'?2.55:
  isCow?.84:
  isRooster?1.01:
  isDuck?1.57:
  1.19;

 const waterY=
  isCow?.052:
  isDuck?.046:
  .036;

 water.position.set(
  waterX,
  waterY,
  0
 ).applyQuaternion(
  animal.root.quaternion
 ).add(position);

 water.scale.setScalar(
  isRooster?.62:
  isDuck?.78:
  1
 );

}

 drawSkeleton();

 if(lastMode!==animal.animation){

  if(currentType==='crocodile')display();
  lastMode=animal.animation;
  if(animal.clips && $('clip').value!==lastMode) $('clip').value='';

  for(const button of $('animations').children){

   button.classList.toggle(
    'active',
    button.dataset.mode===lastMode
   );
  }
 }

 
  updateCowShadows();
  updateDogShadows();

  renderer.render(scene,camera);


 frames++;

 if(now-sample>500){

  $('fps').textContent=Math.round(
   frames*1000/(now-sample)
  );

  $('tris').textContent=
   renderer.info.render.triangles
    .toLocaleString('en-US');

  $('calls').textContent=
   renderer.info.render.calls;

  frames=0;
  sample=now;
 }

 requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
