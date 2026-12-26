import { T, makeCanvas, clamp, sin } from '../../shared/core.js';
import { skinnedLoft } from '../../shared/skinned-loft.js';

const cache=new Map();
const fur=0xffffff, cream=0xffeacc, cinnamon=0xc16329, cocoa=0x68331c, nose=0x261e1b;

function coat(size){
 return makeCanvas(size,size,ctx=>{
  ctx.scale(size/512,size/512);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,512,512);
  function gradient(x,y,w,h,stops){
   const g=ctx.createLinearGradient(0,y,0,y+h);
   for(const [at,color] of stops)g.addColorStop(at,color);
   ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  }
  gradient(0,0,512,213,[[0,'#994315'],[.39,'#ca6422'],[.64,'#e79042'],[.82,'#ffeaca']]);
  // Mirrored forehead blaze and pale cheek ruff.
  gradient(0,222,255,290,[[0,'#ad521e'],[.51,'#e18032'],[.82,'#f5ab58']]);
  ctx.fillStyle='#ffeccd';ctx.beginPath();ctx.moveTo(0,230);
  ctx.bezierCurveTo(22,254,6,328,19,372);
  ctx.bezierCurveTo(26,402,73,425,148,391);
  ctx.lineTo(216,512);ctx.lineTo(0,512);ctx.fill();
  gradient(264,222,133,290,[[0,'#b55821'],[.42,'#db752c'],[.72,'#efac64'],[.76,'#ffedce']]);
  gradient(405,222,107,189,[[0,'#ca6224'],[.48,'#da762c'],[.73,'#ffeed6']]);
  // Short, low-contrast guard hairs, baked once per quality level.
  let seed=83;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<8200;i++){
   const x=512*random(),y=512*random();
   if(x>400&&y>411)continue;
   ctx.strokeStyle=i%2?'#ffc37921':'#742e111a';
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(y<215?-5:sin(i)),y+(y<215?1:4));ctx.stroke();
  }
 });
}

export function acquire(q,rig){
 let asset=cache.get(q);
 if(!asset){
  asset={geometry:build(q,rig),map:coat([128,256,512][q]),users:0};
  cache.set(q,asset);
 }
 asset.users++;
 return asset;
}
export function release(q){
 const asset=cache.get(q);
 if(--asset.users===0){
  asset.geometry.dispose();asset.map.dispose();cache.delete(q);
 }
}

function build(q,{hips,chest,neck,head,jaw,ears,legs,tail}){
 const {loft,oval,solid,fixed,finish,n,small}=skinnedLoft(q);
 const smooth=T.MathUtils.smoothstep,steps=q+1;
 loft(false,[[-.575,.651,0,0,0],[-.548,.65,0,.105,.096],[-.481,.643,0,.163,.142],
  [-.357,.646,0,.18,.147],[-.196,.652,0,.155,.127],[-.045,.638,0,.167,.144],
  [.126,.613,0,.209,.172],[.275,.621,0,.222,.175],[.389,.65,0,.205,.158],
  [.472,.692,0,.139,.124],[.503,.698,0,0,0]],n,fur,
  (u,x)=>[10+998*clamp((x+.575)/1.078),9+404*u],x=>[hips,chest,smooth(x,-.412,.31)],steps);
 // A cream bib tapers up into the collar.
 loft(true,[[.447,.342,0,0,0],[.51,.363,0,.096,.093],[.619,.38,0,.126,.134],
  [.738,.411,0,.139,.143],[.814,.477,0,.121,.127],[.9,.537,0,.118,.121],
  [.978,.581,0,.103,.109],[1.01,.596,0,0,0]],n,fur,
  (u,y)=>[480,398-280*smooth(u,.09,.53)],y=>[chest,neck,smooth(y,.56,.855)],steps);
 const collar=[[.781,.456,0,.144,.147],[.789,.461,0,.15,.151],
  [.839,.492,0,.141,.145],[.845,.495,0,.135,.139]];
 loft(true,collar,n,0x116461,solid,fixed(neck),2);
 oval(neck,0xd79a36,.614,.766,0,.014,.044,.042);
 oval(neck,0xffdd81,.627,.766,0,.006,.033,.032);

 loft(true,[[.81,.655,0,0,0],[.84,.655,0,.113,.108],[.893,.643,0,.164,.163],
  [.948,.636,0,.18,.181],[1.006,.625,0,.172,.175],[1.064,.608,0,.149,.156],
  [1.104,.599,0,.103,.118],[1.13,.592,0,0,0]],n+4,fur,
  (u,y)=>[8+488*u,451+560*clamp((1.13-y)/.32)],fixed(head),steps);
 for(const {s,ear,eye} of ears){
  function flap(inner){
   const x=inner ? .019:0;
   const rows=inner?
    [[1.048,.59,.14,.019,.042],[1.099,.574,.161,.022,.055],
     [1.185,.546,.189,.014,.031],[1.226,.535,.203,0,0]]:
    [[.988,.562,.111,0,0],[1.027,.557,.13,.067,.08],[1.091,.546,.156,.058,.076],
     [1.196,.532,.19,.036,.046],[1.254,.546,.206,.019,.02],[1.272,.55,.212,0,0]];
   loft(true,rows.map(([y,c,z,r,w])=>[y,c+x,s*z,r,w]),small+2,inner?0x773a2b:cinnamon,solid,fixed(ear),2,-.31*s);
  }
  flap(false);flap(true);
  oval(head,0xf8c883,.755,1.039,.091*s,.021,.011,.036,s*.28);
  oval(eye,0x351f14,.763,.986,.093*s,.036,.042,.044);
  oval(eye,0x9e5621,.777,.983,.102*s,.031,.035,.035);
  oval(eye,0x191517,.79,.989,.102*s,.024,.031,.028);
  oval(eye,fur,.81,1.002,.108*s,.008,.009,.009,0,6);
  oval(eye,0xffdeb3,.809,.978,.089*s,.004,.004,.004,0,5);
 }
 // Muzzle, mouth lining, lower jaw and tongue.
 loft(false,[[.711,.915,0,.089,.124],[.787,.91,0,.067,.111],
  [.86,.914,0,.055,.086],[.909,.923,0,.046,.073],[.931,.927,0,0,0]],
  n,cream,solid,fixed(head),steps);
 oval(head,0x42221e,.821,.866,0,.103,.023,.094);
 oval(jaw,cream,.812,.842,0,.111,.036,.087);
 oval(jaw,0x542225,.817,.86,0,.111,.024,.089);
 oval(jaw,0xf27b80,.884,.867,0,.082,.019,.053);
 oval(jaw,0xf58d8e,.932,.861,0,.036,.018,.047);
 oval(head,nose,.924,.942,0,.042,.036,.067,0,n);
 for(const s of [-1,1]){
  oval(head,0x100e0c,.957,.944,.03*s,.01,.011,.014);
  if(q)for(let j=0;j<3;j++)oval(head,cocoa,.825+.024*j,.901+.009*(j%2),s*(.1-.01*j),.004,.004,.004,0,5);
 }
 oval(head,0x62554b,.946,.969,0,.009,.004,.026);
 for(const {front,s,x,upper,knee,shin,ankle,foot} of legs){
  const z=.113*s;
  const rows=front?
   [[.042,x,z,0,0],[.091,x,z,.044,.046],[.162,x-.022,z,.036,.04],[.356,x-.041,z,.049,.047],
    [.435,x-.078,z,.064,.061],[.545,x-.041,z,.083,.078],[.676,x-.025,z,.101,.08],
    [.738,x-.021,z*.88,.073,.06],[.778,x-.022,z*.74,0,0]]:
   [[.043,x,z,0,0],[.084,x,z,.044,.046],[.224,x-.069,z,.039,.042],[.273,x-.079,z,.052,.046],
    [.342,x-.037,z,.059,.054],[.46,x+.066,z,.097,.071],[.574,x+.034,z,.137,.089],
    [.671,x,z*.92,.121,.084],[.749,x,z*.72,.079,.055],[.788,x,z*.59,0,0]];
  const h=front ? .162:.254;
  loft(true,rows,small+2,fur,(u,y)=>[538+243*u,459+550*clamp((.791-y)/.74)],
   y=>y>=.45?[knee,upper,clamp((y-.45)/.2)]:y>h?[ankle,knee,clamp((y-h)/(.45-h))]:[foot,ankle,clamp((y-.062)/(h-.062))],q?2:1);
  oval(shin,0xf3ba79,x,.45,z,.043,.205,.041);
  oval(foot,cream,x+.025,.048,z,.073,.045,.052);
  for(let j=-1;j<=1;j++)oval(foot,cream,x+.076-.008*Math.abs(j),.029,z+j*.03,.036,.027,.022,0,6);
 }
 const plume=[];
 for(let i=0;i<=24;i++){
  const t=i/24,r=i===0?0:.025+.032*t+.014*sin(3.14*t);
  plume.push([-1.179+.68*t,.711,0,r,r*.92]);
 }
 loft(false,plume,small+2,fur,(u,x)=>[824+182*u,455+340*clamp((-.499-x)/.68)],x=>{
  const b=8*clamp((-.499-x)/.68),i=Math.min(7,Math.floor(b));
  return [tail[i],tail[i+1],b-i];
 });
 return finish();
}
