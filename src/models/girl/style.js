import { T, sin, cos, PI, makeCanvas } from '../../shared/core.js';
import { skirtMotion } from '../../shared/skirt-motion.js';

export function styleGirl({shape,oval,arc,printed,limb,body,spine,hair,shirt,trim,detail}) {
 const faceRows = [
  [-7,6,10,24],[-4,18,23,17],[2,28,32,16],[10,37,40,13],[19,45,47,9],
  [27,52,52,6],[34,58,56,4],[39,61,58,3],[45,63,60,1],[52,63,62,0],
  [59,63,63,-1],[66,64,64,-2],[74,64,64,-3],[85,64,64,-4],[104,62,62,-5],
  [125,51,53,-6],[140,28,32,-6],[146,3,5,-6]
 ];
 function eye(eye,head,s) {
  arc(eye,0x2c1715,1.05,[[4*s,5.8,3],[10*s,5,2],[14*s,2,0],[16*s,3,-1]]);
  oval(head,0xffdfb2,65*s,34,6,2.6,2.6,2.6);
 }
 function smile(head) {
  arc(head,0xbc6346,1.6,[[-17,25,54],[-8,22,59],[0,21,60],[8,22,59],[17,25,54]]);
  arc(head,0xe59178,2,[[-15,24,55],[-7,20,59],[0,19,59],[7,20,59],[15,24,55]]);
  arc(head,0x813e31,.85,[[-18,25,54],[-9,22,59],[0,21,61],[9,22,59],[18,25,54]]);
 }
 const back = new T.Group();
 spine.add(back);
 function hairstyle(head) {
  // The lower section follows the shoulders while the crown turns with the head.
  shape(back,hair,[[86,29,11,-79],[101,66,21,-83],[150,90,27,-83],
   [219,87,29,-79],[284,77,31,-66],[332,69,32,-48],[368,64,36,-37],
   [398,62,34,-37],[426,49,25,-36],[447,29,14,-30]],
   (p,a,t)=>{
    p.x += 5*sin(t*10+a*2);
    p.y += 9*cos(a*5)*(1-t)**4;
    p.z += 2.4*sin(13*a+t*7);
   },detail*2);
  const crown = shape(head,hair,[[86,66,65,-4],[102,69,69,-4],[121,65,66,-5],
   [138,56,57,-6],[151,39,41,-7],[158,18,22,-7],[160,3,4,-7]],(p,a,t)=>{
    const side=sin(a), front=cos(a);
    const part = Math.exp(-((side+.15)**2)/.025);
    p.y += (front>0 ? 9+23*part-24*side**2 : -55+18*side**2)*(1-t)**2;
    p.y -= 3*part*Math.max(0,front)*sin(PI*t);
    const wave=1.3*sin(24*a+4*t*side)*sin(PI*t);
    p.x += wave*side;
    p.z += wave*front;
   },detail*4);
  crown.material.roughness=.5;
  for(const s of [-1,1]) {
   shape(head,hair,[[-51,3,5,-63,72*s],[-36,11,17,-55,69*s],[-12,18,24,-43,62*s],
    [10,20,25,-32,59*s],[48,17,26,-25,59*s],[83,15,26,-9,58*s],
    [105,15,24,7,51*s],[125,14,16,21,38*s],[139,6,8,34,22*s]]);
   shape(head,0x302122,[[35,1,2,13,66*s],[64,7,10,23,63*s],[87,12,12,31,55*s],
    [107,14,10,42,42*s],[120,13,9,47,27*s],[128,5,5,49,9*s]]);
   for(let j=0;j<3;j++){
    const x=41+j*12;
    arc(back,0x382723,1.3,[[s*x,323,-69],[s*(x+4),265,-87],
     [s*(x+7),212,-99],[s*(x+2),157,-102],[s*(x-5),110,-97]]);
   }
  }
  const clip = new T.Group();
  head.add(clip);
  clip.position.set(-55,99,45);
  clip.rotation.y=-.75;
  for(let i=0;i<5;i++){
   const a=i*2*PI/5;
   const petal=oval(clip,0xffb5ce,7*sin(a),7*cos(a),0,5,8,3);
   petal.rotation.z=-a;
  }
  oval(clip,0xffe4a3,0,0,3,4,4,3);
 }
 const dress=[], hidden=[];
 const dots = makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#172d50';
  ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#fff3ec';
  for(let row=0;row<18;row++)for(let col=0;col<32;col++){
   ctx.beginPath();
   ctx.arc((col+.25+.5*(row%2))*16,(row+.5)*h/18,2.4,0,2*PI);
   ctx.fill();
  }
 });
 function dotted(part, repeat=1, segments=0) {
  printed(part,'pinafore'+repeat,segments);
  if (!part.material.map) {
   const map=repeat===1 ? dots : dots.clone();
   map.wrapT=T.RepeatWrapping;
   map.repeat.y=repeat;
   part.material.map=map;
  }
  part.material.color.setHex(0xffffff);
  dress.push(part);
 }
 const skirt=shape(body,0x172d50,[[-235,166,144],[-221,164,142],[-165,144,123],
  [-85,123,104],[-12,113,87],[52,109,78],[93,107,75],[103,106,74]],(p,a,t)=>{
   const fold=(1-t)**2*(.055*cos(16*a)+.022*sin(8*a));
   p.x*=1+fold;
   p.z*=1+fold;
   p.y+=5*cos(8*a)*(1-t)**3;
  },detail*3,Math.ceil(detail/10));
 dotted(skirt,1,detail*3);
 skirt.material.side=T.DoubleSide;
 const deform=skirtMotion(skirt,spine,detail*3);
 dotted(shape(spine,0x172d50,[[83,106,77],[107,105,75],[146,104,74],
  [166,105,74],[177,99,73],[183,81,69]]),.35);
 for(const s of [-1,1]){
  const strap=shape(spine,0x172d50,[[166,18,10,53,60*s],[187,16,10,57,55*s],
   [215,19,11,58,58*s],[239,20,11,51,63*s],[253,17,10,46,64*s],[260,8,6,42,62*s]]);
  dress.push(strap);
  for(let j=0;j<5;j++){
   const y=184+j*15;
   const x=55+Math.max(0,j-1)*3;
   const z=[67,68,68,65,61][j];
   dress.push(oval(spine,0xfff3ec,s*x,y,z,2,2,1.5));
  }
  const wing=oval(spine,0xffb6d0,s*17,138,77,16,16,7);
  wing.rotation.z=s*.3;
  dress.push(wing);
 }
 dress.push(oval(spine,0xf183ae,0,138,81,8,9,6));
 function sleeve(arm,elbow,hand,shortSleeves){
  hidden.push(...shortSleeves);
  dress.push(limb(arm,elbow,[[-283,19,19],[-249,21,21],[-178,28,29],[-139,28,29],
   [-105,31,32],[-44,34,35],[8,36,37],[31,29,27],[41,12,12]],45,shirt),
   shape(hand,trim,[[-3,18,18],[5,19,19]]));
 }
 function shoe(foot,sandals){
  hidden.push(...sandals);
  dress.push(shape(foot,0xe2ccc1,[[-55,31,69,24],[-51,35,73,24],[-42,35,73,24]]),
   shape(foot,0xfffaf6,[[-44,35,73,24],[-31,35,72,24],[-19,32,65,20],[-14,30,58,22]]),
   arc(foot,0xfffaf6,5,[[-30,-28,30],[-21,-6,30],[0,1,30],[21,-6,30],[30,-28,30]]));
 }
 let shirtGeometry, shirtStart, shirtEnd;
 function shirtLayers(top,hem){
  hidden.push(hem);
  shirtGeometry=top.geometry;
  const p=shirtGeometry.attributes.position;
  // The shirt loft is ordered bottom to top. End it inside the bib.
  shirtStart=0;
  while(shirtStart<p.count && p.getY(shirtStart)<112) shirtStart+=3;
  shirtEnd=p.count-6*(detail-2);
 }
 function setClassic(active){
  shirtGeometry.setDrawRange(active ? shirtStart : 0,active ? shirtEnd-shirtStart : Infinity);
  for(const part of dress) part.visible=active;
  if(active) for(const part of hidden) part.visible=false;
 }
 function update(head,legs,dt){
  back.rotation.y=head.rotation.y*.15;
  deform(legs,dt);
 }
 return {faceRows,eye,smile,hair:hairstyle,sleeve,shoe,shorts:parts=>hidden.push(...parts),
  shirtLayers,setClassic,update,dispose:()=>new Set(dress.map(part=>part.material.map)).forEach(map=>map?.dispose())};
}
