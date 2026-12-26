import { T, PI, TAU, sin, cos, mix, clamp } from '../../shared/core.js';
import { animalRig } from '../../shared/animal-rig.js';
import { acquire, release } from './mesh.js';

const actions=['idle','walk','run','sit','sleep','sniff','bark','wag','look'];
export function create(quality='High'){
 const {root,q,joint,bind}=animalRig('animal_dog_01',quality);
 const hips=joint(root,'Hips',-.37,.65),chest=joint(hips,'Chest',.685,0);
 const neck=joint(chest,'Neck',.057,.069),head=joint(neck,'Head',.233,.226);
 const jaw=joint(head,'Jaw',.135,-.064);
 const legs=[],ears=[],tail=[];
 for(const s of [-1,1]){
  const ear=joint(head,'Ear'+s,-.04,.09,s*.137);
  const eye=joint(head,'Eye'+s,.186,.04,s*.097);
  ears.push({ear,eye,s});
  for(const front of [true,false]){
   const x=front ? .335:-.392,upper=front?chest:hips;
   const side=(front?'Fore':'Hind')+(s>0?'L':'R');
   const knee=joint(upper,side+'Knee',x-(front ? .315:-.37),-.2,s*.113);
   const h=front ? .162:.254;
   const shin=joint(knee,side+'Shin',0,0);
   const ankle=joint(knee,side+'Ankle',0,h-.45);
   const foot=joint(ankle,side+'Paw',0,.062-h);
   legs.push({front,s,x,upper,knee,shin,ankle,foot,h,paw:new T.Vector3()});
  }
 }
 for(let i=0;i<=8;i++)tail.push(joint(i?tail[i-1]:hips,'Tail'+i,i?-.085:-.129,i?0:.061));
 const actor=bind(acquire(q,{hips,chest,neck,head,jaw,legs,tail,ears}),release,[0,.62,0],1.48);
 let animation='idle',time=0,elapsed=0,speed=0,phase=0,sit=0,sleep=0,sniff=0,look=0,wag=0,voice=0;
 function update(dt){
  const k=1-Math.exp(-6*dt),slow=1-Math.exp(-3.9*dt);
  time+=dt;elapsed+=dt;
  sleep=mix(sleep,animation==='sleep'?1:0,slow);
  sit=mix(sit,animation==='sit'?1:0,slow);
  sniff=mix(sniff,animation==='sniff'?1:0,slow);
  look=mix(look,animation==='look'?1:0,k);
  wag=mix(wag,animation==='wag'?1:0,k);
  voice=mix(voice,animation==='bark'?1:0,k);
  const bark=voice*Math.pow(Math.max(0,sin(elapsed*10.6)),2);
  const ready=clamp(1-2*(sit+sleep+sniff));
  speed=mix(speed,ready*(animation==='run'?2.86:animation==='walk'?.91:0),k);
  const run=clamp((speed-.91)/1.95),moving=clamp(speed/.82);
  const stride=.746+.732*run;
  phase=(phase+speed*dt/stride)%1;
  const beat=TAU*phase;
  const bob=.006*sin(time*3)+moving*((.017+.033*run)*sin(beat*2)-.024);
  const rear=.65+bob-.433*sit-.416*sleep;
  const frontY=.65+bob-.071*sit-.375*sleep-.172*sniff+.024*bark;
  const sway=.017*moving*sin(beat);
  hips.position.set(-.37,rear,sway);
  chest.position.set(.685-.112*sit,frontY-rear,0);
  const tilt=.105*sit-1.268*sleep-1.638*sniff+.125*bark+.024*moving*sin(beat);
  neck.rotation.z=tilt;
  head.rotation.z=.019*sin(2.62*time)+.174*bark-.555*sniff-.076*sleep-tilt;
  head.rotation.x=.265*look*sin(time*2.27)+.08*wag-.156*sleep;
  head.rotation.y=(1-sleep)*(.072+.744*look+.18*sniff)*sin(1.57*time);
  jaw.rotation.z=-(1-sleep-sniff)*(.166+.034*sin(7*time)+.205*run+.093*wag+.377*bark);
  const blink=Math.pow(Math.max(0,cos(time*1.67+1)),290);
  for(const {s,eye,ear} of ears){
   eye.scale.y=mix(1,.076,Math.max(blink,sleep));
   ear.rotation.x=s*(.06*sin(time*3+s)+.19*run*sin(beat)+.422*sleep);
   ear.rotation.z=.114*sin(beat*2)*moving+.17*bark;
  }
  for(let i=0;i<tail.length;i++){
   const r=tail[i].rotation;
   r.z=mix((i===0?-.57:-.364)*(1-.73*run),i===0 ? .157:.015,sleep+sit);
   r.y=(.081+.169*wag)*sin(time*(3.5)+.22*i)+wag*.15*sin(time*11-i*.28)+.115*sleep;
  }
  const stance=.587-.23*run;
  for(const l of legs){
   const {front,s,x,h}=l;
   const u=(phase+(s===1 ? .5-.39*run:0)+(front?0:.17+.33*run))%1;
   const v=clamp((u-stance)/(1-stance)),arc=sin(PI*v)**2;
   const dx=moving*stride*stance*(u<stance ? .5-u/stance:v*v*(3-2*v)-.5);
   const lift=arc*moving*(.096+.107*run);
   const top=front?frontY:rear,shift=front?-.112*sit:0;
   const fold=front?sleep:sit+sleep;
   const fx=dx+(front ? .36*sleep+.055*sniff:.233*fold);
   const kx=.32*dx+(front?-.58:.64)*lift+(front?-.082*sleep-.05*sit:.14*fold);
   const ax=.81*dx+(front?-.58:-.34)*lift+(front ? .224*sleep:.044*fold);
   const ky=mix(.45+.62*(top-.65)+.55*lift,front ? .102:.12,fold);
   const ay=mix(h+.96*lift,.076,fold);
   const out=.059*s*fold;
   l.knee.position.set(x-(front ? .315:-.37)+kx-shift,ky-top,s*.113+out-sway);
   l.ankle.position.set(ax-kx,ay-ky,0);
   l.foot.position.set(fx-ax,.062+lift-ay,0);
   const length=Math.hypot(fx-kx,ky-.062-lift);
   l.shin.position.set((fx-kx)*.5,(.062+lift-ky)*.5,0);
   l.shin.rotation.z=Math.atan2(fx-kx,ky-.062-lift);
   l.shin.scale.set(fold,fold*length/.34,fold);
   l.paw.set(x+fx,.062+lift,s*.113+out);
  }
  root.translateX(speed*dt);
 }
 update(0);
 return {...actor,legs,update,get velocity(){return speed;},get animation(){return animation;},
  setAnimation(id){if(actions.includes(id)){animation=id;elapsed=0;}}
 };
}
