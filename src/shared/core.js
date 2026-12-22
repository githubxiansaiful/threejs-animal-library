import * as T from 'three';


const $=id=>document.getElementById(id);

const V=T.Vector3;

const {
 sin,cos,PI,abs,max,min,sqrt
}=Math;

const TAU=PI*2;

const clamp=(x,a=0,b=1)=>max(a,min(b,x));

const mix=(a,b,t)=>a+(b-a)*t;


function makeCanvas(w,h,paint){

 const c=document.createElement('canvas');

 c.width=w;
 c.height=h;

 paint(c.getContext('2d'),w,h);

 const t=new T.CanvasTexture(c);

 t.colorSpace=T.SRGBColorSpace;

 return t;
}

export { T, V, sin, cos, PI, abs, max, min, sqrt, TAU, clamp, mix, makeCanvas, $ };
