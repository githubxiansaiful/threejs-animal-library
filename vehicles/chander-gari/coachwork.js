import * as T from 'three';
import { V,group,PI,cos,sin } from './geometry.js';
import { label } from './finishes.js';
import { axleX } from './running-gear.js';

const paint='body',yellow='trim',black=0x1d2625,shadow=0x0e1617;
const chrome=['steel',0xc6c8be],alloy=['steel',0x969d95],rubber=['rubber',0x202422];
const amber=0xf38524;
function bonnet(b){
 // Crown and rolled shoulders, tapering toward the radiator.
 const sections=[[.705,.708,1.49],[.837,.694,1.482],[1.722,.586,1.405],[2.083,.55,1.368],[2.138,.535,1.358]];
 const positions=[],faces=[],steps=b.low?4:8;
 const stride=2*steps+5;
 for(const [x,width,h] of sections){
  const contour=[];
  for(let i=0;i<=steps;i++){
   const a=i*PI/(2*steps);
   contour.push([h-.12+.12*sin(a),-width+.128*(1-cos(a))]);
  }
  contour.unshift([1.061,-width]);
  const full=[...contour,[h+.021,0],...contour.reverse().map(([y,z])=>[y,-z])];
  const k=positions.length/3;
  for(const [y,z] of full)positions.push(x,y,z);
  if(k)for(let j=k;j<k+stride-1;j++)faces.push(j-stride,j+1-stride,j,j,j+1-stride,j+1);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(faces);g.computeVertexNormals();
 b.put(g,paint);
 b.box(black,1.41,1.139,0,1.35,.336,1.044,.035);
 b.box(paint,2.123,1.321,0,.075,.089,1.014,.039);
 for(const s of [-1,1]){
  b.rod(black,.008,...sections.map(([x,w,h])=>[x,h-.143,(w+.003)*s]));
  b.rod(yellow,.009,...sections.map(([x,w,h])=>[x,h-.175,(w+.006)*s]));
  b.box(chrome,.83,1.492,.31*s,.19,.019,.064,0,[0,0,-.045]);
  b.tube(black,[.787,1.501,.26*s],[.787,1.501,.355*s],.015);
  for(const x of [1.032,1.92]){
   const z=(x<1.1?.679:.576)*s;
   b.box(black,x,1.187,z,.045,.139,.027,.007);
   b.tube(chrome,[x,1.139,z+.016*s],[x,1.238,z+.016*s],.012);
  }
 }
}
function front(body,b){
 const {box,ring,tube,panel,low}=b;
 bonnet(b);
 // The recess is backed by a dark radiator. Individual uprights form real slots.
 box(shadow,2.155,1.026,0,.071,.614,.758,.034);
 for(let i=0;i<9;i++)box(0x303839,2.19,.78+i*.061,0,.006,.008,.718);
 box(paint,2.151,1.33,0,.103,.103,.91,.04);
 box(paint,2.147,.745,0,.105,.104,.847,.029);
 for(let i=-3;i<=3;i++){
  const z=i*.103;
  box(paint,2.197,1.037,z,.022,.548,.037,.009);
 }
 for(const s of [-1,1]){
  panel(paint,[[s*.34,.696],[s*.573,.696],[s*.628,.921],[s*.68,1.129],[s*.665,1.214],
   [s*.608,1.306],[s*.508,1.352],[s*.34,1.369]],2.118,.151,.012,true);
  const z=.503*s;
  // Enamel flashes on the flat cheek panels.
  panel(yellow,[[.769,1.281],[.79,1.359],[.923,1.283]],.87*s,.006);
  tube(black,[2.181,1.125,z],[2.229,1.125,z],.145,low?16:32);
  ring(chrome,[2.229,1.125,z],.126,.018,'x');
  tube('lamp',[2.228,1.125,z],[2.249,1.125,z],.113,low?16:32);
  if(!low)for(let i=-4;i<=4;i++){
   const h=Math.sqrt(.0118-(i*.023)**2);
   box(['steel',0xd0d4c5],2.25,1.125,z+i*.023,.002,2*h,.0025);
  }
  ring(chrome,[2.207,.843,z],.054,.008,'x',16);
  tube(amber,[2.189,.843,z],[2.222,.843,z],.049,16);
  group(body,s>0?'HeadlightRight':'HeadlightLeft',2.255,1.125,z);
 }
 box(black,2.25,.619,0,.146,.14,1.894,.022);
 box(chrome,2.289,.633,0,.113,.125,1.92,.016);
 for(const s of [-1,1]){
  box(paint,2.349,.636,s*.613,.018,.12,.534);
  box(yellow,2.35,.636,s*.919,.018,.121,.076);
  box(black,2.282,.658,.358*s,.167,.224,.074,.016);
  for(const z of [.357,.812])tube(chrome,[2.356,.639,z*s],[2.373,.639,z*s],.018,6);
  ring(black,[2.322,.523,s*.35],.055,.013,'z',12);
 }
 plate(b,1,2.363,.643);
}
function plate(b,s,x,y){
 b.box(black,x,y,0,.03,.227,.457,.014);
 label(b,[x+.016*s,y,0],.436,.212,s,0);
 for(const z of [-.198,.198])b.tube(alloy,[x,y,z],[x+.022*s,y,z],.009,6);
}
function fenders(body,b,s){
 const {panel,rod,box}=b;
 const front=[[.73,.705],[.862,.705],[.972,.927],[1.067,1.028],[1.166,1.071],[1.807,1.071],
  [1.921,1.055],[2.029,1.002],[2.136,.908],[2.186,.901],[2.173,.959],[2.152,1.006],[2.093,1.073],[2.024,1.128],
  [1.9,1.17],[1.787,1.182],[1.033,1.182],[.862,1.24],[.73,1.24]];
 panel(paint,front,.73*s,.411,.007);
 const arch=front.slice(1,10);
 rod(yellow,.016,...arch.map(([x,y])=>[x,y,.938*s]));
 panel(black,[[.8,.706],[.866,.699],[.914,.238],[.873,.213]],.77*s,.264);
 // Rear tub below the open windows, with a folded wheel lip.
 const rear=[[-2.237,.704],[-2.006,.704],[-1.931,.887],[-1.823,.982],[-1.733,1.013],
  [-1.18,1.013],[-1.092,.982],[-.99,.887],[-.91,.704],[-.339,.704],[-.339,1.362],[-2.237,1.362]];
 panel(paint,rear,.841*s,.068,.005);
 rod(yellow,.015,...rear.slice(0,10).map(([x,y])=>[x,y,.878*s]));
 rod(black,.012,...rear.slice(1,9).map(([x,y])=>[x,y+.017,.839*s]));
 box(paint,-axleX,1.026,.73*s,.997,.05,.272,.019);
 box(black,-2.039,.437,.762*s,.041,.519,.279);
 box(black,-axleX,.872,.592*s,1.084,.342,.055);
 for(const x of [-1.968,-.95])box(paint,x,.864,.728*s,.045,.331,.247);
 // Low scalloped cutaway doors leave the front cabin open above the sill.
 const hinge=group(body,s>0?'DriverDoor':'PassengerDoor',.709,0,.902*s);
 // Panels are drawn in body coordinates. Offset the assembly to its hinge.
 b.use(group(hinge,'DoorPanel',-.709,0,-.902*s));
 const door=[[-.321,.708],[.711,.708],[.711,1.369],[.587,1.369],[.526,1.33],
  [.42,1.094],[.334,1.036],[.237,1.016],[-.098,1.016],[-.195,1.061],[-.253,1.265],[-.321,1.31]];
 panel(paint,door,.837*s,.068,.006);
 rod(black,.012,...door.slice(2).map(([x,y])=>[x,y,.87*s]));
 rod(chrome,.014,[-.207,.959,.876*s],[-.207,.959,.917*s],[-.05,.959,.917*s],[-.05,.959,.876*s]);
 box(black,-.127,.956,.878*s,.211,.052,.012);
 box(0x274e44,.168,.899,.793*s,.848,.204,.027,.012);
 rod(chrome,.013,[-.121,.931,.79*s],[-.121,.931,.731*s],[.098,.931,.731*s],[.098,.931,.79*s]);
 b.use(body);
 box(black,.195,.765,.847*s,1.115,.027,.073);
 box(yellow,.242,.713,.88*s,1.23,.032,.019);
 box(alloy,.152,.556,.919*s,1.201,.045,.199,.016);
 box(rubber,.154,.586,.918*s,1.13,.024,.165);
 for(const x of [-.293,.56])box(black,x,.614,.685*s,.058,.113,.54);
 for(const y of [.837,1.209]){
  box(paint,.703,y,.882*s,.135,.048,.028);
  b.tube(chrome,[.709,y-.04,.902*s],[.709,y+.04,.902*s],.016);
 }
 panel(paint,[[.722,.709],[.855,.709],[1.012,1.048],[.989,1.262],[.722,1.454]],.822*s,.095,.007);
}
function rails(b,s){
 const {box,rod,tube}=b;
 box(paint,-1.283,1.372,.84*s,1.938,.052,.081,.015);
 box(yellow,-1.284,1.362,.883*s,1.924,.014,.008);
 box(black,-1.283,1.738,.843*s,1.853,.022,.025);
 for(let i=0;i<=5;i++){
  const x=-2.197+i*.365;
  box(i===0||i===5?paint:black,x,1.756,.843*s,.036,.766,.036);
  if(i<5)for(const sign of [-1,1]){
   tube(black,[x,1.754+sign*.361,s*(.832+sign*.011)],[x+.365,1.754-sign*.361,s*(.832+sign*.011)],.012);
  }
 }
 box(paint,-.358,1.427,.841*s,.063,1.425,.075);
 box(paint,-.754,2.126,.843*s,3.011,.068,.063);
 box(yellow,-.754,2.113,.881*s,3.011,.022,.015);
 rod(chrome,.014,[.713,1.542,.81*s],[.624,1.542,.762*s],[.579,1.901,.762*s],[.688,1.901,.81*s]);
}
function windshield(b){
 const {box,rod,tube}=b;
 box(paint,.745,1.405,0,.133,.183,1.73,.042);
 box(paint,.662,2.112,0,.103,.099,1.741,.039);
 box(black,.719,1.79,0,.054,.651,.04,0,[0,0,.136]);
 for(const s of [-1,1]){
  box(paint,.72,1.765,.833*s,.102,.721,.079,.026,[0,0,.136]);
  box('glass',.721,1.79,.404*s,.012,.628,.795,0,[0,0,.136]);
  const edge=[[.02,1.472],[.736,1.472],[.786,1.49],[.807,1.544],[.807,2.012],[.786,2.053],[.734,2.071],[.02,2.071]];
  for(const [mat,r,offset] of [[black,.025,.032],[yellow,.017,.053]]){
   rod(mat,r,...edge.map(([z,y])=>[.721+(1.79-y)*.137+offset,y,s*z]));
  }
  tube(black,[.812,1.459,.601*s],[.8,1.572,.317*s],.01);
  rod(black,.014,[.811,1.513,.113*s],[.786,1.628,.556*s]);
  tube(chrome,[.745,1.558,.852*s],[.808,1.706,1.028*s],.014);
  box(black,.806,1.789,1.036*s,.057,.212,.137,.025,[0,.24*s,0]);
  box(chrome,.776,1.789,1.043*s,.01,.18,.109,0,[0,.24*s,0]);
 }
}
function rear(body,b){
 const {box,rod,tube}=b;
 box(black,-2.294,.613,0,.128,.131,1.828,.017);
 box(chrome,-2.36,.617,0,.029,.096,1.779);
 box(alloy,-2.389,.416,0,.235,.058,.912,.015);
 box(rubber,-2.398,.45,0,.197,.021,.876);
 for(const s of [-1,1]){
  box(black,-2.322,.527,.363*s,.045,.19,.063);
  box(paint,-2.202,1.038,.664*s,.087,.665,.407,.015);
  box(paint,-2.202,1.746,.836*s,.07,.788,.071);
  box(paint,-2.205,1.743,.467*s,.06,.781,.041);
  for(const h of [1.407,1.747,2.09])box(black,-2.203,h,.658*s,.027,.027,.36);
  rod(chrome,.017,[-2.241,1.162,s*.521],[-2.313,1.162,s*.521],[-2.313,1.628,s*.521],[-2.203,1.628,s*.467]);
  box(black,-2.254,1.008,s*.708,.028,.297,.162,.013);
  for(const [y,m] of [[.949,'red'],[1.08,amber]]){
   tube(m,[-2.264,y,.708*s],[-2.292,y,.708*s],.059,16);
  }
  group(body,s>0?'TailLightRight':'TailLightLeft',-2.295,.949,s*.708);
  box(yellow,-2.249,.74,.674*s,.012,.024,.398);
 }
 box(paint,-2.205,2.119,0,.068,.069,1.741);
 box(alloy,-2.186,.752,0,.158,.044,.923);
 plate(b,-1,-2.381,.623);
}
export function coachwork(root,b){
 const body=group(root,'Body');
 b.use(body);
 front(body,b);rear(body,b);windshield(b);
 for(const s of [-1,1]){fenders(body,b,s);rails(b,s);}
 b.box('roof',-.753,2.189,0,3.113,.115,1.857,.052);
 b.box(paint,-.753,2.144,0,3.134,.035,1.869,.014);
 b.box(0xbc5726,-.753,2.163,0,3.103,.017,1.845,.008);
 const rack=group(body,'RoofRack');
 b.use(rack);
 for(const s of [-1,1]){
  b.box(black,-.755,2.288,s*.812,2.972,.034,.04);
  for(const x of [-2.151,-1.317,-.316,.61])b.box(black,x,2.253,s*.813,.06,.079,.046);
  for(const y of [2.396,2.483]){
   b.rod(black,.014,[-2.224,y,s*.775],[-2.18,y,s*.812],[.674,y,s*.812],[.721,y,s*.775]);
   b.tube(black,[s>0?.721:-2.224,y,-.775],[s>0?.721:-2.224,y,.775],.014);
  }
  for(let i=0;i<=6;i++)b.tube(black,[-2.183+i*.476,2.291,s*.811],[-2.183+i*.476,2.486,s*.811],.014);
  for(const z of [-.72,-.29,.29,.72]){
   const x=s>0?.721:-2.224;
   b.tube(black,[x,2.282,z],[x,2.488,z],.013);
  }
 }
 for(let i=0;i<12;i++)b.box(black,-2.224+i*.268,2.285,0,.04,.027,1.632);
 return body;
}
