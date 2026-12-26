import * as T from 'three';
import { builder,group,PI } from './geometry.js';
import { finishes } from './finishes.js';
import { buildWheel,runningGear,radius,axleX,track } from './running-gear.js';
import { coachwork } from './coachwork.js';
import { interior } from './interior.js';

const pool=new Map();
const corners=['FrontLeft','FrontRight','RearLeft','RearRight'];
function template(detail){
 const low=detail==='low',materials=finishes(low);
 const b=builder(low,materials);
 const root=new T.Group();root.name='ChanderGari';
 runningGear(root,b);
 const body=coachwork(root,b);
 interior(body,b);
 const spare=group(body,'SpareWheel',-1.425,1.635,1.027);
 b.use(spare);
 b.box(0x202823,0,0,-.136,.256,.264,.153);
 for(const dir of [-1,1])b.bar(0x202823,[0,0,-.139],[dir*.214,-.302,-.15],.043,.052);
 const wheel=new T.Group();
 buildWheel(wheel,b);
 b.finish();
 spare.add(wheel.clone());
 for(const id of corners){
  const front=id.startsWith('Front'),right=id.endsWith('Right');
  const mount=group(root,'Suspension'+id,front?axleX:-axleX,radius,(right?1:-1)*track/2);
  const hub=front?group(mount,'Steering'+id):mount;
  const orientation=group(hub,'Hub'+id);
  if(!right)orientation.rotation.y=PI;
  const spin=wheel.clone();spin.name='Wheel'+id;
  orientation.add(spin);
 }
 group(root,'DriverEntry',.145,0,1.255);
 group(root,'FrontPassengerEntry',.145,0,-1.255);
 group(root,'RearPassengerEntry',-2.815,0,0);
 group(root,'ChaseTarget',-.22,1.21,0);
 const families=new Map(Object.entries(materials).map(([name,mat])=>[mat,name]));
 return {root,materials,families,users:0};
}
function release(detail,asset){
 if(--asset.users)return;
 const geometries=new Set(),maps=new Set();
 asset.root.traverse(o=>{if(o.isMesh)geometries.add(o.geometry);});
 for(const g of geometries)g.dispose();
 for(const m of Object.values(asset.materials)){if(m.map)maps.add(m.map);m.dispose();}
 for(const map of maps)map.dispose();
 pool.delete(detail);
}

/** Units are metres. +X forward, +Y up, +Z driver's right. Angles in radians. */
export function createChanderGari(options={}){
 const detail=options.detail==='low'?'low':'high';
 if(!pool.has(detail))pool.set(detail,template(detail));
 const asset=pool.get(detail);asset.users++;
 const root=asset.root.clone();
 const materials={...asset.materials};
 const mutable=['body','trim','roof','lamp','red'];
 for(const key of mutable)materials[key]=materials[key].clone();
 materials.body.color.set(options.bodyColor??0x08786c);
 materials.trim.color.set(options.trimColor??0xffcf30);
 materials.roof.color.set(options.roofColor??0xf0e4c5);
 root.traverse(o=>{if(o.isMesh)o.material=materials[asset.families.get(o.material)];});
 const find=name=>root.getObjectByName(name);
 const byCorner=prefix=>Object.fromEntries(corners.map(id=>[id,find(prefix+id)]));
 const wheels=byCorner('Wheel'),suspension=byCorner('Suspension');
 const steering={FrontLeft:find('SteeringFrontLeft'),FrontRight:find('SteeringFrontRight')};
 const steeringWheel=find('SteeringWheel'),rest=steeringWheel.quaternion.clone();
 const spare=find('SpareWheel'),rack=find('RoofRack');
 const doors={driver:find('DriverDoor'),passenger:find('PassengerDoor')};
 function setDoorOpen(amount,side='driver'){
  doors[side].rotation.y=(side==='driver'?1:-1)*1.28*T.MathUtils.clamp(amount,0,1);
 }
 spare.visible=options.spareWheel??true;rack.visible=options.roofRack??true;
 const attachments=Object.fromEntries(['DriverCamera','PassengerCamera','ChaseTarget',
  'DriverSeat','FrontPassengerSeat','DriverEntry','FrontPassengerEntry','RearPassengerEntry',
  'HeadlightLeft','HeadlightRight','TailLightLeft','TailLightRight','ExhaustOutlet'].map(name=>[name,find(name)]));
 attachments.rearSeats=['Left','Right'].flatMap(s=>[1,2,3].map(i=>find('RearSeat'+s+i)));
 for(const key of ['DriverCamera','PassengerCamera'])attachments[key].rotation.y=-PI/2;
 function setSteering(angle){
  const yaw=T.MathUtils.clamp(angle,-.32,.32);
  steering.FrontLeft.rotation.y=steering.FrontRight.rotation.y=yaw;
  steeringWheel.quaternion.copy(rest);
  steeringWheel.rotateZ(yaw*12);
 }
 function setWheelRotation(angle){
  for(const id of corners)wheels[id].rotation.z=id.endsWith('Right')?-angle:angle;
 }
 function setHeadlights(on){
  materials.lamp.emissiveIntensity=on?3.3:0;
  materials.red.emissiveIntensity=on?1.35:0;
 }
 let disposed=false;
 return {root,body:find('Body'),chassis:find('Chassis'),wheels,steering,suspension,steeringWheel,
  spare,rack,attachments,wheelRadius:radius,wheelbase:2*axleX,track,
  setSteering,setWheelRotation,setHeadlights,doors,setDoorOpen,
  setBodyColor:value=>materials.body.color.set(value),
  dispose(){
   if(disposed)return;
   disposed=true;root.removeFromParent();
   for(const key of mutable)materials[key].dispose();
   release(detail,asset);
  }
 };
}
