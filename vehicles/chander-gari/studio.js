import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createChanderGari } from './chander-gari.js';
import { createBoarding } from './boarding.js';
import { bindBoarding } from './library.js';

const $=id=>document.getElementById(id),stage=$('stage');
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.07;
stage.prepend(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.018,150);
scene.background=new T.Color(0xe5e7df);
scene.fog=new T.Fog(0xe5e7df,10,29);
const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
scene.environment=pmrem.fromScene(room,.035).texture;
scene.environmentIntensity=.62;room.dispose();pmrem.dispose();
scene.add(new T.HemisphereLight(0xfffafa,0xe1d4c7,.94));
const key=new T.DirectionalLight(0xfff4df,2.43);
key.position.set(4.3,8.2,5);key.castShadow=true;
key.shadow.mapSize.set(2048,2048);
Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:20});
key.shadow.normalBias=.009;key.shadow.bias=-.00029;
scene.add(key);
const fill=new T.DirectionalLight(0xd6ebff,1.07);
fill.position.set(-3,5,-5);scene.add(fill);
const floor=new T.Mesh(new T.PlaneGeometry(170,170),new T.MeshStandardMaterial({color:0xb5b3a9,roughness:.99}));
floor.rotation.x=-Math.PI/2;scene.add(floor);
const ao=document.createElement('canvas');ao.width=512;ao.height=256;
const ctx=ao.getContext('2d');
function patch(x,z,w,h,alpha){
 ctx.save();ctx.translate(256+x*80,128-z*80);ctx.scale(w*80,h*80);
 const grad=ctx.createRadialGradient(0,0,0,0,0,1);
 grad.addColorStop(0,'rgba(22,17,12,'+alpha+')');grad.addColorStop(.54,'rgba(22,17,12,'+alpha*.58+')');grad.addColorStop(1,'rgba(22,17,12,0)');
 ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
patch(-.11,-.08,3.17,1.5,.68);
patch(.08,.02,2.4,1.08,.39);
for(const x of [-1.456,1.456])for(const z of [-.765,.765]){patch(x,z,.491,.282,.91);patch(x,z,.244,.174,1);}
const contact=new T.Mesh(new T.PlaneGeometry(6.4,3.2),new T.MeshBasicMaterial({map:new T.CanvasTexture(ao),transparent:true,depthWrite:false}));
contact.rotation.x=-Math.PI/2;contact.position.y=.003;scene.add(contact);
const controls=new OrbitControls(camera,renderer.domElement);
controls.maxDistance=52;controls.maxPolarAngle=Math.PI*.498;controls.autoRotateSpeed=1.08;
const views={
 'Front three-quarter':[.84,.169,.72],Front:[1,.029,0],Right:[0,.105,1],
 'Rear three-quarter':[-.81,.24,.78],Rear:[-1,.058,0],Left:[0,.105,-1],Top:[0,1,.0001],
 'Driver interior':'DriverCamera','Passenger interior':'PassengerCamera'
};
for(const name of Object.keys(views))$('camera').add(new Option(name,name));
let vehicle,driver,spin=0,paint='#08786c',interior=false,dirty=true,frameCalls=0;
const wire=new T.MeshBasicMaterial({color:0x114d47,wireframe:true});
function showWire(){
 vehicle.root.traverse(o=>{if(o.isMesh)o.material=$('wire').checked?wire:o.userData.finish;});

 dirty=true;
}
function build(){
 vehicle?.dispose();
 vehicle=createChanderGari({bodyColor:paint,detail:$('detail').value,roofRack:$('rack').checked,spareWheel:$('spare').checked});
 scene.add(vehicle.root);
 if(driver)driver.setVehicle(vehicle);
 else{
  driver=createBoarding(vehicle);
  scene.add(driver.root);
 }
 vehicle.root.traverse(o=>{
  if(o.isMesh){
   o.userData.finish=o.material;
   o.onAfterRender=()=>{frameCalls++;};
  }
 });
 vehicle.setHeadlights($('lights').checked);
 vehicle.setWheelRotation(spin);steer();showWire();
}
function steer(){
 const a=Number($('steer').value);
 $('degrees').value=a===0?'0°':Math.abs(a)+'° '+(a<0?'L':'R');
 vehicle.setSteering(-a*Math.PI/180);dirty=true;
}
function view(){
 const preset=views[$('camera').value];
 interior=typeof preset==='string';
 controls.minDistance=interior?.085:1.4;
 controls.maxPolarAngle=interior?Math.PI-.04:Math.PI*.498;
 camera.fov=interior?80:33;
 camera.updateProjectionMatrix();
 if(interior){
  $('auto').checked=controls.autoRotate=false;
  vehicle.attachments[preset].getWorldPosition(camera.position);
  const occupied=preset==='DriverCamera'&&driver.seated;
  if(occupied)camera.position.add(new T.Vector3(.17,.075,0));
  controls.target.copy(camera.position).add(new T.Vector3(1,preset==='DriverCamera'?(occupied?-.67:-.48):-.176,preset==='DriverCamera'?0:-.395).multiplyScalar(.31));
 }else{
  const dir=new T.Vector3(...preset).normalize();
  controls.target.set(0,1.17,0);
  const overhead=dir.y>.999;
  const span=overhead?2.51:2.43*Math.abs(dir.z)+1.07*Math.abs(dir.x);
  const depth=2.43*Math.abs(dir.x)+1.07*Math.abs(dir.z);
  const height=overhead?1.17:1.26+dir.y*depth;
  const clearance=stage.clientHeight<540 && !document.body.classList.contains('open')?1.68:1.32;
  const distance=Math.max(height*clearance/.296+depth*.65,span*(overhead?1.24:1.13)/(.296*camera.aspect)+depth*.57,6.9);
  camera.position.copy(controls.target).addScaledVector(dir,distance);
 }
 controls.update();dirty=true;
}
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight;
 renderer.setSize(w,h);camera.aspect=w/h;view();
}
controls.addEventListener('change',()=>{dirty=true;});
$('camera').onchange=view;
for(const [id,d] of [['next',1],['prev',-1]])$(id).onclick=()=>{
 const sel=$('camera');sel.selectedIndex=(sel.selectedIndex+d+sel.length)%sel.length;view();
};
$('reset').onclick=()=>{$('camera').selectedIndex=0;$('auto').checked=controls.autoRotate=false;view();};
$('auto').onchange=()=>{
 if(interior){$('camera').selectedIndex=0;view();}
 controls.autoRotate=$('auto').checked;dirty=true;
};
function syncPanel(){
 $('inspect').setAttribute('aria-expanded',String($('panel').offsetWidth>0));
}
$('inspect').onclick=()=>{
 document.body.classList.toggle(innerWidth<=800?'open':'collapsed');
 syncPanel();
 resize();
};
$('performance').onclick=()=>{
 $('metrics').hidden=!$('metrics').hidden;
 $('performance').setAttribute('aria-expanded',String(!$('metrics').hidden));
};
window.addEventListener('resize',syncPanel);
syncPanel();
function colour(button,value){
 paint=value;vehicle.setBodyColor(value);dirty=true;
 for(const el of document.querySelectorAll('#paints button'))el.setAttribute('aria-pressed',String(el===button));
 $('custom').classList.toggle('active',!button);
 $('custom').value=value;
 $('paintName').value=button?.title??value.toUpperCase();
}
for(const button of document.querySelectorAll('#paints button')){
 button.setAttribute('aria-label',button.title);
 button.onclick=()=>colour(button,button.style.getPropertyValue('--c'));
}
$('custom').oninput=e=>colour(null,e.target.value);
$('rack').onchange=e=>{vehicle.rack.visible=e.target.checked;dirty=true;};
$('spare').onchange=e=>{vehicle.spare.visible=e.target.checked;dirty=true;};
$('lights').onchange=e=>{vehicle.setHeadlights(e.target.checked);dirty=true;};
$('wire').onchange=showWire;
$('detail').onchange=build;
$('steer').oninput=steer;
$('center').onclick=()=>{$('steer').value=0;steer();};
build();resize();
const syncBoarding=bindBoarding($('board'),()=>driver,()=>{
 $('auto').checked=controls.autoRotate=false;
 if(interior){$('camera').selectedIndex=0;view();}
});
new ResizeObserver(resize).observe(stage);
let last=performance.now();
function draw(now){
 const dt=Math.min(.07,(now-last)/1000);last=now;
 driver.hideHead($('camera').value==='Driver interior'&&driver.progress>.65);
 const moving=driver.busy;
 driver.update(dt);
 if(moving&&!driver.busy&&interior)view();
 syncBoarding();dirty=true;
 if($('spin').checked){spin=(spin+dt*1.86)%(Math.PI*2);vehicle.setWheelRotation(spin);dirty=true;}
 if(controls.autoRotate)controls.update(dt);
 if(dirty){
  const distance=controls.getDistance();
  scene.fog.near=Math.max(9,distance+3.4);scene.fog.far=scene.fog.near+14;
  frameCalls=0;renderer.render(scene,camera);
  let meshes=0,tri=0;
  vehicle.root.traverseVisible(o=>{if(o.isMesh){meshes++;tri+=o.geometry.index.count/3;}});
  $('tri').textContent=tri.toLocaleString('en-US');
  $('meshes').textContent=meshes;
  $('calls').textContent=frameCalls;
  dirty=false;
 }
 requestAnimationFrame(draw);
}
$('loading').remove();draw(last);
