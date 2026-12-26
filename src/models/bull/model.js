import { T, PI, TAU, sin, cos, mix, clamp } from '../../shared/core.js';
import { animalRig } from '../../shared/animal-rig.js';
import { acquire, release } from './mesh.js';

const actions=['idle','walk','run','graze','drink','rest','stand','moo','look'];
const smooth=T.MathUtils.smoothstep;
export function create(quality='High'){
 const {root,q,joint,bind}=animalRig('animal_bull_01',quality);
 const spine=joint(root,'Spine',0,1.14);
 const neck=joint(spine,'Neck',.73,.17);
 const head=joint(neck,'Head',.564,.068);
 const jaw=joint(head,'Jaw',.097,-.236);
 const legs=[],ears=[],tail=[];
 for(const s of [-1,1]){
  ears.push({s,ear:joint(head,'Ear'+s,-.04,.119,s*.255)});
  for(const front of [true,false]){
   const x=front ? .666:-.706,side=(front?'Fore':'Hind')+(s>0?'L':'R');
   const upper=joint(spine,side+'Upper',x,.032,.315*s);
   const knee=joint(upper,side+'Knee',0,-.61);
   const shin=joint(knee,side+'Shin',0,0);
   const foot=joint(knee,side+'Hoof',0,-.42);
   legs.push({upper,knee,shin,foot,front,s,x});
  }
 }
 for(let i=0;i<=6;i++)tail.push(joint(i?tail[i-1]:spine,'Tail'+i,i?0:-1.011,i?-.2:.389));
 const actor=bind(acquire(q,{spine,neck,head,jaw,legs,ears,tail}),release,[.33,1.02,0],2.26);
 let animation='idle',time=0,phase=0,speed=0,lower=0,rest=0,look=0,moo=0,drink=0;
 function update(dt){
  const k=1-Math.exp(-4*dt),slow=1-Math.exp(-3.25*dt);
  time+=dt;
  rest=clamp(rest+dt*(animation==='rest'?1:-1)*.68);
  const folded=smooth(rest,0,1);
  const feeding=animation==='graze'||animation==='drink';
  lower=mix(lower,feeding?1:0,slow);
  drink=mix(drink,animation==='drink'?1:0,k);
  look=mix(look,animation==='look'?1:0,k);
  moo=mix(moo,animation==='moo'?1:0,k);
  const ready=clamp(1-2*folded-lower);
  speed=mix(speed,ready*(animation==='walk'?1.12:animation==='run'?4.17:0),k);
  const run=clamp((speed-1.12)/3.05),moving=clamp(speed);
  const stride=1.47+run*1.18;
  phase=(phase+speed*dt/stride)%1;
  const beat=TAU*phase,sway=.039*moving*sin(beat);
  const bob=(1-lower)*(.008*sin(time*2.7)+moving*((.023+.029*run)*sin(beat*2)-.028));
  const drop=.526*folded+.156*lower*(1-folded)-bob;
  spine.position.set(0,1.14-drop,sway);
  const stance=.605-.239*run;
  for(const {front,s,knee,shin,foot} of legs){
   const u=(phase+(s>0 ? .5-.39*run:0)+(front?0:.21+.29*run))%1;
   const v=clamp((u-stance)/(1-stance)),lift=moving*(.121+.19*run)*sin(PI*v)**2;
   const dx=moving*stride*stance*(u<stance ? .5-u/stance:v*v*(3-2*v)-.5);
   const kx=.545*dx+lift*(front ? .94:-.59)+folded*(front ? .205:-.08);
   const ky=mix(.562-.5*drop+.54*lift,.177,folded);
   const kz=folded*s*.095;
   knee.position.set(kx,ky-1.172+drop,kz-.47*sway);
   const fx=dx+folded*(front?-.22:.302)-kx,fy=.142+lift-ky;
   foot.position.set(fx,fy,-.53*sway);
   shin.position.set(fx*.5,fy*.5,0);
   shin.rotation.z=Math.atan2(fx,-fy);
   shin.scale.set(folded,folded*Math.hypot(fx,fy)/.42,folded);
  }
  const call=moo*(.72+.28*sin(time*4));
  neck.position.set(.73+.26*lower,.17-.008*lower,0);
  neck.rotation.z=(1-lower)*(.023*sin(time*2)+.04*moving*cos(beat)+.18*call)-1.28*lower;
  head.rotation.y=.06*sin(time*1.6)+look*.63*sin(time*1.44)+lower*(1-drink)*.21*sin(time*2);
  head.rotation.z=.014*sin(time*2.3)+.143*call+.022*lower;
  jaw.rotation.z=-.016-.246*call-lower*(.054+.04*sin(time*7.2));
  for(const {ear,s} of ears)ear.rotation.x=s*(.081*sin(time*2.5)+.36*Math.max(0,sin(time*3+s))**12);
  for(let i=0;i<tail.length;i++){
   const r=tail[i].rotation;
   r.z=i===0?-.165-.19*run-.19*lower-.59*folded:-.084*folded-.025*lower;
   r.x=.153*sin(time*2.45-i*.52);
  }
  root.translateX(speed*dt);
 }
 update(0);
 return {...actor,legs,update,get velocity(){return speed;},get animation(){return animation;},
  setAnimation(id){if(actions.includes(id))animation=id;}
 };
}
