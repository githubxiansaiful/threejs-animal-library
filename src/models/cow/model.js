import { T, sin, cos, makeCanvas } from '../../shared/core.js';

const THREE=T;

// ORIGINAL COWKIT SOURCE
const CowKit=(()=>{
const T=THREE,V=T.Vector3,{sin,cos,PI,sqrt,abs,pow}=Math,TAU=PI*2,clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),mix=(a,b,t)=>a+(b-a)*t;
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
const shared=new Map();
// PROCEDURAL TEXTURES — seeded 3-D field sampled on the actual loft surface.
function field(seed){const r=rng(seed),a=Float32Array.from({length:65536},()=>r()-.5),get=(i,j)=>a[(i&255)+((j&255)<<8)];return (x,y)=>{const i=Math.floor(x),j=Math.floor(y);x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y);return mix(mix(get(i,j),get(i+1,j),x),mix(get(i,j+1),get(i+1,j+1),x),y)}}
function acquire(seed,q){const key=seed+'_'+q;if(shared.has(key)){let p=shared.get(key);p.refs++;return p}
const pool={refs:1,key,geos:new Map(),mats:new Map(),textures:[]};shared.set(key,pool);const noise=field(seed),r=rng(seed+42);
function texture(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h);for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){let rgb=paint(i/(w-1),j/(h-1));for(let v of rgb)im.data[k++]=v;im.data[k++]=255}g.putImageData(im,0,0);let t=new T.CanvasTexture(c);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;pool.textures.push(t);return t}
const fur=texture(128,128,()=>{let b=165+r()*90;return [b,b,b]});fur.wrapS=fur.wrapT=T.RepeatWrapping;fur.repeat.set(12,14);fur.colorSpace=T.NoColorSpace;
pool.paint=(name,at)=>{let n=name==='body'?[384,768,1024][q]:[192,256,512][q];let p=new V();return texture(n,n,(u,v)=>{at(u,v,p);let {x,y,z}=p;let X=x+.58*z,Y=y-.33*z;const oct=f=>noise(f*X,f*Y)+.56*noise(f*(z-.4*x),f*(y+.4*x));let wob=oct(5)*.32+oct(11)*.16+oct(22)*.08+oct(48)*.042+oct(97)*.021+oct(197)*.011;const oval=(a,b,c,d)=>1-((x-a)/c)**2-((y-b)/d)**2;let val;
if(name==='body')val=Math.max(oval(-.87,1.32,.41,.67),oval(-.47,1.49,.26,.28),oval(.43,1.43,.34,.55),oval(.72,1.15,.35,.53),oval(-.04,1.01,.205,.23),oval(-.24,1.68,.22,.14))*.31+wob;
else if(name==='face')val=Math.max(abs(z)-(.029+.069*Math.exp(-((x-.09)**2)/.009))+.32*Math.min(y,0),-y-.005)+wob*.26;
else if(name==='neck')val=.19+wob-.22*Math.exp(-((x-.29)**2)/.008)*clamp(y*7);
else val=y-(name==='rear'?.69:.78)+wob*.51;
let black=clamp(.5+val*150),grain=(r()-.5)*14+oct(26)*6+oct(6)*9;let shade=name==='body'?clamp((y-.6)*1.8):.86;let b=mix(209+shade*36,14+shade*13,black)+grain;return [b+3-black*5,b+1,b-6+black*8]})};
// MATERIALS
pool.mat=(id,color,roughness=.83,extra={})=>{if(!pool.mats.has(id))pool.mats.set(id,new T.MeshStandardMaterial({color,roughness,...extra}));return pool.mats.get(id)};pool.fur=fur;return pool}
// BODY GEOMETRY — cubic anatomical sections: axial location, centre, depth, half-width, lateral offset.
function interpolate(rows,u,out){let k=clamp(u)*(rows.length-1),i=Math.min(rows.length-2,Math.floor(k)),f=k-i;let a=rows[Math.max(i-1,0)],b=rows[i],c=rows[i+1],d=rows[Math.min(i+2,rows.length-1)];for(let j=0;j<5;j++){let A=a[j]||0,B=b[j]||0,C=c[j]||0,D=d[j]||0;out[j]=B+.5*f*(C-A+f*(2*A-5*B+4*C-D+f*(3*(B-C)+D-A)))}}
function surface(rows,axis){let s=[];return (u,v,p)=>{interpolate(rows,u,s);let a=v*TAU,h=cos(a)*s[2],w=sin(a)*s[3];if(axis==='y')return p.set(s[1]+h,s[0],s[4]+w);if(axis==='z')return p.set(s[4]+w,s[1]+h,s[0]);return p.set(s[0],s[1]+h,s[4]+w)}}
function grid(n,m,at,reverse){let g=new T.BufferGeometry(),pos=[],uv=[],idx=[],v=new V();for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){at(i/n,j/m,v);pos.push(v.x,v.y,v.z);uv.push(i/n,j/m);let k=i*(m+1)+j;if(i<n&&j<m)idx.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}if(reverse)idx.reverse();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g}
function build({scale=1,seed=123,quality='high',coat='black-white'}={}){
const q=({low:0,medium:1,high:2})[quality]??2,pool=acquire(seed,q),mat=pool.mat,rand=rng(seed),joints={},dynamic=[];
function group(parent,name,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);if(name){joints[name]=g;g.name=name}return g}
const root=group(null,'root'),body=group(root,'spine');root.scale.setScalar(scale);root.name='animal_cow_01';
function geo(id,fn){if(!pool.geos.has(id))pool.geos.set(id,fn());return pool.geos.get(id)}
function mesh(parent,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);o.castShadow=o.receiveShadow=true;return o}
function ball(parent,m,x,y,z,a,b,c){let o=mesh(parent,geo('sphere',()=>new T.SphereGeometry(1,12+q*6,8+q*3)),m,x,y,z);o.scale.set(a,b,c);return o}
function loft(parent,id,rows,m,axis='x',paint='',moving=false){let at=surface(rows,axis),n=(rows.length-1)*(q+2),s=12+q*8;let make=()=>grid(n,s,at,axis!=='x');let g=moving?make():geo(id,make);if(paint&&!pool.mats.has(paint))m=mat(paint,0xffffff,.89,{map:pool.paint(paint,at),bumpMap:pool.fur,bumpScale:.0012});else if(paint)m=pool.mats.get(paint);let o=mesh(parent,g,m);if(moving){dynamic.push(g);o.frustumCulled=false;let v=new V();o.reshape=()=>{let a=g.attributes.position;for(let i=0,k=0;i<=n;i++)for(let j=0;j<=s;j++,k++){at(i/n,j/s,v);a.setXYZ(k,v.x,v.y,v.z)}a.needsUpdate=true;g.computeVertexNormals()}}return o}
const dark=mat('dark',0x19191b),white=mat('white',0xf1ebdb),skin=mat('skin',0xe6afa0,.62),pink=mat('nose',0xd48e83,.33,{bumpMap:pool.fur,bumpScale:.001}),lip=mat('lip',0x633d39,.53),black=mat('black',0x100e0e),horn=mat('horn',0xd6bf95,.57),hoof=mat('hoof',0x443932,.61),inner=mat('inner',0x8b6057),eye=mat('eye',0x321d13,.16),pupil=mat('pupil',0x090708,.11),glint=mat('glint',0xffffff,.1,{emissive:0xcccccc});
const ribs=loft(body,'torso',[[-1.05,1.22,.002,.002],[-1.01,1.23,.21,.22],[-.91,1.21,.35,.34],[-.72,1.2,.437,.405],[-.53,1.17,.44,.39],[-.32,1.135,.458,.412],[-.06,1.12,.48,.445],[.21,1.14,.457,.42],[.43,1.18,.433,.38],[.60,1.21,.424,.355],[.74,1.19,.37,.32],[.83,1.2,.27,.245],[.88,1.24,.13,.12],[.9,1.28,.001,.001]],dark,'x','body');
const neck=group(body,'neck',.58,1.32);loft(neck,'neckGeo',[[-.23,0,.02,.02],[-.08,-.04,.34,.29],[.07,-.052,.36,.31],[.22,-.065,.328,.265],[.38,-.066,.289,.21],[.54,-.046,.24,.18],[.66,-.018,.206,.155],[.74,.01,.102,.105],[.77,.02,.001,.001]],dark,'x','neck');
loft(body,'udder',[ [.405,-.68,.01,.01],[.44,-.68,.164,.114],[.52,-.675,.253,.186],[.64,-.674,.291,.207],[.78,-.683,.283,.195],[.87,-.69,.108,.12],[.9,-.7,.001,.001]],skin,'y');
for(let s of [-1,1])for(let t of [-1,1])loft(body,'teat'+s+t,[[.326,-.67+t*.11,.001,.001,s*.103],[.34,-.67+t*.11,.02,.02,s*.103],[.408,-.67+t*.097,.027,.026,s*.094],[.48,-.67+t*.09,.043,.045,s*.09]],pink,'y');
// HEAD GEOMETRY — poll, tapered cheeks, nasal bridge and mobile lower jaw.
const head=group(neck,'head',.653,.006),jaw=group(head,'jaw',.18,-.086);
loft(head,'skull',[[-.149,.015,.002,.002],[-.12,.016,.123,.127],[-.049,0,.181,.181],[.044,-.012,.205,.19],[.131,-.018,.197,.171],[.219,-.013,.163,.142],[.32,.006,.123,.117],[.42,.008,.104,.108],[.49,.01,.074,.095],[.52,.02,.005,.004]],dark,'x','face');
loft(jaw,'mandible',[[-.09,-.036,.01,.01],[0,-.049,.072,.13],[.106,-.054,.055,.107],[.236,-.042,.041,.094],[.31,-.029,.032,.094],[.343,-.018,.006,.02]],dark);
ball(jaw,lip,.272,-.004,0,.089,.024,.104);ball(jaw,skin,.291,-.029,0,.064,.029,.096);
loft(head,'muzzle',[[.395,.009,.068,.09],[.439,.007,.098,.117],[.492,.007,.103,.135],[.536,.011,.088,.126],[.561,.021,.057,.088],[.569,.024,.005,.006]],pink);
let ears=[],eyes=[];
for(let s of [-1,1]){let side=group(head,null);side.scale.z=s;
let nost=group(side,null,.534,.051,.079);nost.rotation.y=-.64;nost.rotation.z=.36;ball(nost,lip,0,0,0,.014,.036,.027).rotation.x=.5;ball(nost,black,.003,0,0,.014,.029,.021).rotation.x=.5;
ball(side,dark,.132,.078,.135,.082,.065,.041);let socket=group(side,'eye'+s,.145,.077,.161);socket.rotation.y=.29;socket.rotation.z=-.61;ball(socket,black,0,0,0,.045,.029,.019);let lid=group(socket,null);eyes.push(lid);ball(lid,eye,0,0,.007,.036,.024,.019);ball(lid,pupil,.002,0,.015,.029,.014,.013);ball(lid,glint,.011,.01,.026,.005,.004,.003);ball(lid,glint,-.012,.006,.026,.002,.002,.002);
let ear=group(side,'ear'+s,-.046,.019,.139);ears.push(ear);ear.rotation.z=-.48;
loft(ear,'ear',[[0,0,.022,.034],[.058,.006,.042,.05,-.018],[.125,.009,.071,.047,-.032],[.194,.016,.066,.036,-.039],[.254,.031,.036,.024,-.043],[.283,.048,.001,.001,-.05]],dark,'z');ball(ear,inner,.006,.014,.157,.012,.048,.092).rotation.y=-.15;
loft(side,'horn',[[.096,.118,.045,.045,-.025],[.146,.152,.041,.038,-.044],[.187,.192,.028,.027,-.066],[.205,.239,.016,.014,-.079],[.206,.28,.001,.001,-.08]],horn,'z');}
// LEG GEOMETRY — deform continuous profiles around carpal, hock and fetlock landmarks.
const legs=[];
for(let front of [true,false])for(let side of [-1,1]){const x=front?.568:-.737,z=side*(front?.225:.246),id=(front?'front':'rear')+(side<0?'L':'R'),hip=group(root,id+'Hip',x,1.28,z),knee=group(root,id+'Knee'),ankle=group(root,id+'Ankle'),foot=group(root,id+'Hoof');
const rows=front?[[.076,.029,.043,.044],[.134,.012,.067,.064],[.195,-.004,.052,.054],[.32,.002,.048,.049],[.473,.015,.063,.062],[.54,.019,.076,.071],[.619,-.006,.074,.07],[.775,-.041,.107,.095],[.935,-.04,.16,.132],[1.127,.003,.184,.145],[1.33,.003,.159,.115],[1.473,0,.015,.018]]:[[.076,.029,.044,.045],[.134,.008,.071,.069],[.2,-.009,.055,.053],[.331,-.051,.048,.05],[.46,-.094,.061,.055],[.538,-.106,.09,.074],[.605,-.073,.087,.081],[.732,.003,.137,.119],[.9,.038,.217,.164],[1.105,.008,.253,.177],[1.31,-.009,.233,.155],[1.493,0,.099,.087],[1.54,0,.003,.003]];
let base=rows.map(r=>r.slice()),leg=loft(root,id,rows,white,'y',front?'fore':'rear',true);
for(let s of [-1,1]){let toe=loft(foot,'toe',[[.005,.027,.085,.034],[.014,.028,.094,.038],[.043,.024,.089,.036],[.082,.012,.069,.032],[.108,.005,.052,.025],[.119,.001,.002,.002]],hoof,'y');toe.position.z=s*.038;toe.rotation.y=-s*.08}
const foldedX=front?[-.23,-.16,-.073,.118,.32,.364,.326,.222,.13,.06,.06,.06]:[.53,.45,.34,.17,-.038,-.104,-.077,.059,.19,.113,.053,.051,.054];
const foldedY=front?[.083,.105,.115,.123,.132,.145,.18,.226,.31,.49,.73,.88]:[.085,.113,.131,.137,.142,.143,.172,.211,.28,.48,.71,.89,.94];
legs.push({x,z,side,front,hip,knee,ankle,foot,leg,rows,base,foldedX,foldedY,phase:front?(side===1?.25:.75):(side===1?0:.5)})}
// SKELETON AND JOINTS
const tailRows=Array.from({length:15},(_,i)=>[i*.074,-1.06,.02,.02,0]),tail=loft(body,'tail',tailRows,white,'y','',true),tuft=group(body,'tailTip');loft(tuft,'brush',[[-.265,.012,.001,.001],[-.199,0,.034,.037],[-.098,-.009,.048,.047],[-.026,0,.033,.031],[.03,0,.017,.018]],dark,'y');
for(let i=0;i<10;i++){const strand=ball(tuft,dark,.026*cos(i*2.4),-.151-.028*rand(),.026*sin(i*2.4),.008,.103,.009);strand.rotation.x=.12*sin(i*2.4)}
// ANIMATION CONTROLLER
let mode='idle',speed=1,movement=1,time=0,elapsed=0,phase=0,velocity=0,rest=0,feed=0,run=0,moo=0,look=0,swish=0,flick=0,nextBlink=2,blink=1,nextEar=3,nextTail=4,step=0;
function setAnimation(name){mode=({standUp:'stand',grazing:'graze',walking:'walk',running:'run',resting:'rest',drinking:'drink'})[name]||name;elapsed=0;if(mode==='swish')swish=1;if(mode==='flick')flick=1}
function update(dt){dt=Math.max(0,dt)*speed;time+=dt;elapsed+=dt;let t=time,ease=(v,b,k)=>mix(v,b,1-Math.exp(-dt*k));if(t>=nextBlink){blink=0;nextBlink=t+2+rand()*5}blink+=dt;for(let eye of eyes)eye.scale.y=1-.96*Math.max(0,1-abs(blink-.09)/.09);
if(t>nextEar){flick=1;nextEar=t+1+rand()*5}if(t>nextTail){swish=1;nextTail=t+2+rand()*6}swish=Math.max(0,swish-dt*.64);flick=Math.max(0,flick-dt*2.5);
rest=ease(rest,mode==='rest'&&velocity<.08?1:0,1.68);let down=rest*rest*(3-2*rest);let drinking=mode==='drink',grazing=mode==='graze';feed=ease(feed,grazing||drinking?1:0,2.1);moo=ease(moo,mode==='moo'?1:0,4);look=ease(look,mode==='look'?1:0,2);run=ease(run,mode==='run'?1:0,3);
let target=mode==='run'?3.55:mode==='walk'?1.04:grazing&&elapsed>3&&sin(elapsed*1.1)>.69?.31:0;
velocity=ease(velocity,rest<.1?target*movement:0,3.6);let distance=velocity*dt,activity=clamp(velocity/.54);root.translateX(distance*scale);let duty=.64-.24*run,stride=(.76+.18*run)/duty;phase=(phase+distance/stride)%1;step+=dt*velocity;
let bob=activity*(.014+.039*run)*sin(phase*TAU*2),shift=.012*sin(t*1.43)+.024*activity*sin(phase*TAU),dy=-.595*down+bob;body.position.set(.058*down,dy,shift);ribs.scale.z=1+.012*sin(t*2.36);ribs.scale.y=1+.003*sin(t*2.36);
let bite=sin(t*6.5),raise=grazing?.44*pow(Math.max(0,sin(elapsed*.76)),12):0;let angle=.294+.025*sin(t*1.6)+.025*activity*sin(phase*TAU*2)+moo*.21+down*.14;
neck.position.y=1.32-feed*(drinking?.075:.103)*(1-raise);
neck.rotation.order='YXZ';neck.rotation.y=(.07+.026*sin(.84*t)+look*.65*sin(elapsed*1.3))*(1-feed);neck.rotation.z=mix(angle,-1.28+raise+.021*bite,feed);
head.rotation.order='YXZ';head.rotation.z=mix(-1.19+.046*sin(t*1.28)+moo*.17,-.21-.65*raise+.028*bite,feed);head.rotation.y=(.136+.05*sin(t*.93)+look*.28*sin(elapsed*1.3))*(1-feed);jaw.rotation.z=-.025*feed*(1+bite)-moo*(.13+.055*sin(t*5));jaw.position.z=.009*feed*cos(t*6.5);
ears.forEach((o,i)=>{o.rotation.x=.13+.09*sin(t*1.5+i*3)+flick*.61*sin(flick*10+i);o.rotation.y=-.12+.075*sin(t*2+i)+flick*.39});
for(let i=0;i<15;i++){let f=1-i/14,a=tailRows[i];a[0]=1.535-f*(1.03-.34*down)+.12*swish*f*f;a[1]=-.913-.177*(1-Math.exp(-7*f))-.069*f-.09*swish*f*f;a[2]=a[3]=.017+.025*(1-f)**4;a[4]=f*f*(.075*sin(t*1.8-2*f)+.57*swish*sin(t*6-2*f))}tail.reshape();tuft.position.fromArray([tailRows[0][1],tailRows[0][0],tailRows[0][4]]);tuft.rotation.x=-tailRows[0][4]*1.5;
for(let L of legs){let {front,x,z,side,rows,base}=L;let off=L.phase+(front?run*(side===1?.30:.27):run*(side===1?0:-.44));let a=(phase+off)%1,swing=clamp((a-duty)/(1-duty)),lift=sin(PI*swing)*activity,reach=(a<duty?.5-a/duty:-.5+swing*swing*(3-2*swing))*stride*duty*activity;
let footX=x+reach+side*.057*(1-activity),footY=lift*(.143+.15*run),footZ=z;footX=mix(footX,x+(front?-.235:.511),down);footZ+=side*down*(front?.097:.143);footY+=.009*down;L.foot.position.set(footX,footY,footZ);L.foot.rotation.z=lift*.27;
for(let i=0;i<rows.length;i++){let p=rows[i],b=base[i],h=b[0],w=clamp((h-.14)/1.03),k=sin(w*PI);let px=mix(footX,x,w)+b[1]+k*lift*(front?.17:-.134)+k*abs(reach)*.13,py=h+mix(footY,dy,w),pz=mix(footZ,z+shift,w);
const foldX=L.foldedX,foldY=L.foldedY;
p[0]=mix(py,foldY[i],down);p[1]=mix(px,x+foldX[i],down);p[4]=pz;p[2]=b[2]*(1-.26*down*k);if(i===5)L.knee.position.set(p[1],p[0],pz);if(i===1)L.ankle.position.set(p[1],p[0],pz);if(i===10)L.hip.position.set(p[1],p[0],pz)}L.leg.reshape()}
if((mode==='stand'&&elapsed>2.3)||(mode==='moo'&&elapsed>2.7)||(['swish','flick'].includes(mode)&&elapsed>1.7))setAnimation('idle')}
// COLLISION BOUNDS — conservative world AABB including head and tail.
function getBounds(){root.updateWorldMatrix(true,false);return new T.Box3(new V(-1.4,0,-.84),new V(1.92,2.18-.55*rest,.84)).applyMatrix4(root.matrixWorld)}
function dispose(){root.removeFromParent();dynamic.forEach(g=>g.dispose());if(--pool.refs===0){for(let g of pool.geos.values())g.dispose();for(let m of pool.mats.values())m.dispose();pool.textures.forEach(t=>t.dispose());shared.delete(pool.key)}}
// PUBLIC MODEL API
update(0);return {root,joints,setAnimation,setAnimationSpeed(v){speed=clamp(v,0,5)},setMovementSpeed(v){movement=clamp(v,0,3)},update,getBounds,dispose,get animation(){return mode},get velocity(){return velocity}}}
return build})();
function createCow(options){return CowKit(options)}

class Behaviour{constructor(){this.left=0;this.heading=0;this.turning=false}update(c,dt,auto){let r=c.root,p=r.position;this.left-=dt;if(auto&&this.left<=0){let a=['walk','walk','graze','graze','idle','look','rest'][Math.floor(Math.random()*7)];c.setAnimation(a);this.left=3+Math.random()*6+(a==='rest'?6:0);this.heading=r.rotation.y+(Math.random()-.5)*2.7}
if(Math.max(Math.abs(p.x),Math.abs(p.z))>10.5&&!this.turning){this.turning=true;this.heading=Math.atan2(p.z,-p.x)}if(Math.max(Math.abs(p.x),Math.abs(p.z))<9)this.turning=false;
if(this.turning||auto){if(this.turning)this.heading=Math.atan2(p.z,-p.x);let d=this.heading-r.rotation.y;d=Math.atan2(sin(d),cos(d));r.rotation.y+=Math.sign(d)*Math.min(Math.abs(d),dt*(this.turning?2.2:1.06));c.setMovementSpeed(this.turning&&Math.abs(d)>1.25?.12:1)}else c.setMovementSpeed(1);p.clampScalar(-12.6,12.6);p.y=0}}




// ============================================
// ORIGINAL REALISTIC COW — LIBRARY ADAPTER
// ============================================

function createOriginalCowForLibrary(quality){

  const animal=createCow({
    scale:1,
    seed:123,
    quality:String(quality).toLowerCase(),
    coat:'black-white'
  });

  const joints=animal.joints;

  animal.parts=[];
  animal.bones=[];
  animal.legs=[];

  animal.root.traverse(object=>{
    if(object.isMesh){
      animal.parts.push(object);
    }
  });

  function link(a,b){
    if(joints[a]&&joints[b]){
      animal.bones.push([
        joints[a],joints[b]
      ]);
    }
  }

  for(const id of [
    'frontL','frontR','rearL','rearR'
  ]){

    link(id+'Hip',id+'Knee');
    link(id+'Knee',id+'Ankle');
    link(id+'Ankle',id+'Hoof');
    link(id+'Hip','neck');

    animal.legs.push({
      hip:joints[id+'Hip'],
      knee:joints[id+'Knee'],
      ankle:joints[id+'Ankle'],
      foot:joints[id+'Hoof']
    });
  }

  link('neck','head');
  link('head','jaw');
  link('rearLHip','tailTip');

  // The master already scales dt using the speed slider.
  // Keep the internal multiplier at 1 to avoid double speed.
  animal.setAnimationSpeed(1);

  return animal;
}

// ============================================================

export { Behaviour, createOriginalCowForLibrary as create };
