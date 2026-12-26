import * as T from 'three';
import { PI, sin, cos } from './geometry.js';

function canvas(w,h,draw){
 const c=document.createElement('canvas');
 c.width=w;c.height=h;
 draw(c.getContext('2d'));
 const tex=new T.CanvasTexture(c);
 tex.colorSpace=T.SRGBColorSpace;
 return tex;
}
function lettering(){
 return canvas(1024,512,c=>{
  c.fillStyle='#222420';c.fillRect(0,0,1024,512);
  c.textAlign='center';c.textBaseline='middle';
  // Fictional district plate, enamel on pressed metal.
  c.fillStyle='#ede7cb';c.fillRect(0,0,512,256);
  c.strokeStyle='#252824';c.lineWidth=6;c.strokeRect(7,7,498,242);
  c.fillStyle='#171914';
  c.font='bold 82px "Nirmala UI", "Noto Sans Bengali", sans-serif';
  c.fillText('বান্দরবান-ঘ',256,77,462);
  c.font='bold 100px "Nirmala UI", "Noto Sans Bengali", sans-serif';
  c.fillText('১১-০৪৭২',256,184,456);
  function dial(x,y,r,label,ticks,reading){
   c.save();c.translate(x,y);c.scale(r/120,r/120);
   for(const [radius,color] of [[120,'#111210'],[114,'#c7bfa8'],[109,'#292c28'],[101,'#171a17']]){
    c.beginPath();c.arc(0,0,radius,0,2*PI);c.fillStyle=color;c.fill();
   }
   c.fillStyle='#fff1cf';c.font='bold 16px monospace';
   for(let i=0;i<=ticks;i++){
    const a=2.34+4.74*i/ticks;
    c.save();c.rotate(a);c.fillRect(i%5?90:82,-1.4,i%5?8:16,2.8);c.restore();
    if(i%5===0&&ticks>20)c.fillText(String(i*2),68*cos(a),68*sin(a));
   }
   c.fillText(label,0,-30);
   if(ticks>20){c.fillStyle='#f1e5c6';c.fillRect(-41,24,82,18);c.fillStyle='#171a17';c.fillText('068413',0,34);}
   c.rotate(reading);c.fillStyle='#ea6a36';c.fillRect(-14,-2,101,4);
   c.fillStyle='#c0af8b';c.beginPath();c.arc(0,0,8,0,2*PI);c.fill();c.restore();
  }
  dial(256,384,126,'km/h',60,2.42);
  dial(640,128,126,'FUEL',15,5.51);
  dial(896,128,126,'TEMP',15,4.23);
  dial(640,384,126,'OIL',15,4.79);
  dial(896,384,126,'AMP',15,4.69);
 });
}
export function label(b,center,w,h,side,index){
 const [x,y,width]=[[1,1,510],[129,257,254],[513,1,254],[769,1,254],[513,257,254],[769,257,254]][index];
 const geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(x+width*uv.getX(i))/1024,1-(y+254*(1-uv.getY(i)))/512);
 b.put(geo,'labels',center,[0,side*PI/2,0]);
}
export function finishes(low){
 let seed=6581;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const size=low?128:256;
 const grain=canvas(size,size,c=>{
  c.fillStyle='#faf8f4';c.fillRect(0,0,size,size);
  for(let i=0;i<size*size/3;i++){
   c.fillStyle='rgba(119,100,76,'+rand()*.16+')';
   c.fillRect(rand()*size,rand()*size,1,1);
  }
  for(let i=0;i<32;i++){
   c.fillStyle='rgba(85,72,52,'+rand()*.31+')';
   c.fillRect(rand()*size,rand()*size,rand()*5,.68);
  }
 });
 grain.wrapS=grain.wrapT=T.RepeatWrapping;
 const mat=(color,metalness,roughness,props={})=>new T.MeshStandardMaterial({color,metalness,roughness,vertexColors:true,...props});
 const worn={map:grain,roughnessMap:grain};
 return {
  body:mat(0x087467,.35,.49,worn),trim:mat(0xffcc29,.22,.43),roof:mat(0xebe2c6,.06,.72),
  painted:mat(0xffffff,.24,.59,worn),steel:mat(0xffffff,.78,.35,worn),
  rubber:mat(0xffffff,.015,.87,worn),vinyl:mat(0xffffff,.035,.62),
  glass:mat(0x92c4cb,.13,.17,{side:T.DoubleSide,transparent:true,opacity:.22,depthWrite:false,forceSinglePass:true}),
  lamp:mat(0xfff6e0,.16,.2,{emissive:0xffdc92,emissiveIntensity:0}),
  red:mat(0xb62316,.1,.26,{emissive:0xff1905,emissiveIntensity:0}),
  labels:mat(0xffffff,.04,.6,{map:lettering()})
 };
}
