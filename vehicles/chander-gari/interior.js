import * as T from 'three';
import {group,PI,cos,sin} from './geometry.js';
import {label} from './finishes.js';

const cushion=['vinyl',0x47392d],edge=['vinyl',0x302922],brown=['vinyl',0x59493a];
const dark=0x202927,metal=['steel',0xb1b1a2],rubber=['rubber',0x191c1b];

export function interior(body,b){
 const {box,rod,bar,tube,ring,low}=b;
 b.use(body);
 // Keep the raised wheel tubs clear all the way to the underside of the benches.
 for(const [start,end,width] of [[-2.2,-1.966,1.622],[-1.966,-.95,1.16],[-.95,.866,1.622]]){
  box(0x224b43,(start+end)/2,.733,0,end-start,.06,width);
  box(rubber,(start+end)/2,.771,0,end-start,.017,width-.018);
 }
 box(dark,.811,1.071,0,.058,.654,1.648);
 box(0x3e4a42,.256,.833,0,1.058,.151,.238,.039);
 for(let i=-5;i<=5;i++)box(0x3b403a,-1.33,.784,i*.087,1.665,.008,.016);
 for(const s of [-1,1]){
  const z=.422*s;
  for(const dz of [-.198,.198])box(dark,.015,.869,z+dz,.452,.202,.04);
  box(edge,.021,.971,z,.504,.107,.537,.044);
  box(cushion,.044,1.026,z,.479,.106,.519,.048);
  box(cushion,-.197,1.259,z,.122,.574,.529,.055,[0,0,.121]);
  if(!low)for(let i=-2;i<=2;i++){
   box(brown,.047,1.077,z+i*.081,.39,.011,.067,.005);
   box(brown,-.135,1.285,z+i*.081,.014,.407,.067,.006,[0,0,.121]);
  }
  group(body,s>0?'DriverSeat':'FrontPassengerSeat',.009,1.082,z);
  box(0x274e44,.168,.899,.793*s,.848,.204,.027,.012);
  rod(metal,.013,[-.121,.931,.776*s],[-.121,.931,.731*s],[.098,.931,.731*s],[.098,.931,.776*s]);
  box(dark,-1.319,.917,.513*s,1.687,.284,.139);
  box(edge,-1.326,1.054,.638*s,1.685,.08,.372,.031);
  for(let i=0;i<3;i++){
   const x=-1.88+i*.551;
   box(cushion,x,1.116,.626*s,.544,.109,.392,.042);
   box(brown,x,1.281,.767*s,.544,.319,.084,.034,[s*.087,0,0]);
   group(body,'RearSeat'+(s>0?'Right':'Left')+(i+1),x,1.171,.623*s).rotation.y=s*PI/2;
   rod(metal,.013,[x-.092,2.122,s*.635],[x-.092,2.007,s*.635],[x+.092,2.007,s*.635],[x+.092,2.122,s*.635]);
  }
  tube(dark,[-2.212,2.102,s*.641],[.665,2.102,s*.641],.018);
 }
 for(const x of [-2.18,-1.326,-.376,.58])box(0x424540,x,2.106,0,.042,.053,1.663);
 // Upright painted dashboard with individual bezels and instrument faces.
 box('body',.692,1.303,0,.176,.311,1.608,.028);
 box(rubber,.655,1.464,0,.199,.054,1.618,.02);
 box(0x28312c,.598,1.319,.345,.027,.241,.717,.012);
 const gauges=[[.404,1.319,.099],[.574,1.319,.059],[.227,1.319,.058],[.083,1.319,.053],[.081,1.191,.039]];
 gauges.forEach(([z,y,r],i)=>{
  tube(metal,[.598,y,z],[.565,y,z],r,low?16:28);
  label(b,[.563,y,z],r*1.94,r*1.94,-1,i+1);
 });
 for(const z of [-.13,-.235,-.34,.23,.57,.704]){
  tube(metal,[.609,1.203,z],[.555,1.203,z],.012);
  tube(rubber,[.556,1.203,z],[.529,1.203,z],.022);
 }
 box(dark,.595,1.348,-.424,.016,.158,.559);
 box('body',.585,1.348,-.424,.012,.149,.549);
 box(metal,.57,1.347,-.424,.022,.024,.101);
 rod(metal,.016,[.63,1.439,-.667],[.498,1.439,-.667],[.498,1.439,-.192],[.63,1.439,-.192]);
 tube(dark,[.729,1.045,.422],[.302,1.414,.422],.038,12);
 for(const z of [.303,.456,.601]){
  bar(metal,[.636,1.118,z],[.564,.893,z],.019,.022);
  box(rubber,.556,.885,z,.029,z>.58?.138:.068,z>.58?.051:.089,.007,[0,0,-.26]);
 }
 for(const [x,y,z] of [[.263,1.176,.024],[.159,1.041,-.037]]){
  tube(rubber,[x+.058,.887,z],[x+.058,.958,z],.062,12,.027);
  tube(metal,[x+.058,.939,z],[x,y,z],.011);
  tube(rubber,[x,y-.026,z],[x,y+.023,z],.033,12);
 }
 rod(dark,.016,[.011,.817,.154],[.047,.945,.154],[.136,.992,.154]);
 tube(rubber,[.113,.982,.154],[.224,1.034,.154],.022);
 const steering=group(body,'SteeringWheel',.298,1.418,.422);
 // Local +Z points up the steering shaft toward the driver's chest.
 steering.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(-.76,.65,0).normalize());
 b.use(steering);
 ring(rubber,[0,0,0],.192,.016,'z',low?24:40);
 for(let i=0;i<3;i++){
  const a=i*2*PI/3-.68;
  bar(dark,[0,0,-.012],[.19*cos(a),.19*sin(a),0],.024,.016);
 }
 tube(dark,[0,0,-.047],[0,0,.021],.054,16);
 tube(metal,[0,0,.021],[0,0,.025],.034,16);
 tube(rubber,[0,0,.025],[0,0,.029],.03,16);
 group(body,'DriverCamera',-.076,1.801,.422);
 group(body,'PassengerCamera',-1.824,1.773,.481);
}

