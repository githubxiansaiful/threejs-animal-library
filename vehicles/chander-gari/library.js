import * as T from 'three';
import { createChanderGari } from './chander-gari.js';
import { createBoarding } from './boarding.js';

export const metadata={
 name:'Chander Gari',id:'vehicle_chander_gari_01',icon:'🚙',category:'Vehicles',
 background:'#cfeae1',center:[0,1.12,.22],distance:9.45,
 actions:[],auto:[]
};

export function create(quality){
 const vehicle=createChanderGari({detail:quality==='Low'?'low':'high'});
 const driver=createBoarding(vehicle,quality==='Low'?'Low':'Medium');
 const root=new T.Group(),parts=[];
 root.add(vehicle.root,driver.root);
 root.traverse(o=>{if(o.isMesh)parts.push(o);});
 return {
  root,parts,vehicle,bones:driver.actor.bones,driver,velocity:0,
  get animation(){return driver.busy?'boarding':driver.seated?'seated':'idle';},
  update:driver.update,
  dispose(){driver.dispose();vehicle.dispose();root.removeFromParent();}
 };
}

export function bindBoarding(button,current,onStart=()=>{}){
 function toggle(){
  const driver=current();
  if(!driver||driver.busy)return;
  onStart();
  driver.toggle();
  refresh();
 }
 button.onclick=toggle;
 window.addEventListener('keydown',e=>{
  if(e.target.matches?.('input,select,textarea')||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.code!=='KeyF'||e.target.isContentEditable)return;
  if(current()){e.preventDefault();toggle();}
 });
 function refresh(){
  const driver=current();
  button.hidden=!driver;
  if(!driver)return;
  const text=driver.busy?(driver.entering?'Entering…':'Exiting…'):driver.seated?'F · Exit vehicle':'F · Enter vehicle';
  if(button.textContent!==text)button.textContent=text;
  if(button.disabled!==driver.busy)button.disabled=driver.busy;
 }
 return refresh;
}
