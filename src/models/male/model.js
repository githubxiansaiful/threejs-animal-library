import { T, V, sin, cos, PI, abs, max, min, sqrt, TAU, clamp, mix, makeCanvas } from '../../shared/core.js';

function createMaleHuman(quality='High'){

 const q={
  Low:0,
  Medium:1,
  High:2
 }[quality]??2;

 const root=new T.Group();

 root.name='human_male_01';

 const parts=[];
 const bones=[];
 const legs=[];

 const geometries=new Set();
 const materials=new Set();
 const textures=new Set();

 let seed=7351;

 function rand(){

  seed=(
   Math.imul(seed,1664525)+1013904223
  )>>>0;

  return seed/4294967296;

 }

 // ==========================================================
 // BASIC HELPERS
 // ==========================================================

 function geo(g){

  geometries.add(g);

  return g;

 }

 function material(color,roughness=.8,extra={}){

  const m=new T.MeshStandardMaterial({
   color,
   roughness,
   ...extra
  });

  materials.add(m);

  return m;

 }

 function group(parent,x=0,y=0,z=0,name=''){

  const g=new T.Group();

  g.position.set(x,y,z);

  g.name=name;

  parent.add(g);

  return g;

 }

 function mesh(parent,g,m){

  const o=new T.Mesh(g,m);

  o.castShadow=true;
  o.receiveShadow=true;

  parent.add(o);

  parts.push(o);

  return o;

 }

 const sphere=geo(
  new T.SphereGeometry(
   1,
   [12,20,30][q],
   [8,14,20][q]
  )
 );

 function ball(parent,m,x,y,z,a,b,c){

  const o=mesh(parent,sphere,m);

  o.position.set(x,y,z);

  o.scale.set(a,b,c);

  return o;

 }

 function cube(parent,m,x,y,z,a,b,c){

  const o=mesh(
   parent,
   geo(new T.BoxGeometry(a,b,c)),
   m
  );

  o.position.set(x,y,z);

  return o;

 }

 function curve(parent,m,points,r){

  const path=new T.CatmullRomCurve3(
   points.map(p=>new V(...p))
  );

  return mesh(
   parent,
   geo(
    new T.TubeGeometry(
     path,
     [6,10,16][q],
     r,
     [5,7,9][q],
     false
    )
   ),
   m
  );

 }

 const unitY=new V(0,1,0);

 const direction=new V();

 function rod(parent,m,a,b,r1,r2=r1){

  const start=new V(...a);

  const end=new V(...b);

  const g=geo(
   new T.CylinderGeometry(
    r2,
    r1,
    1,
    [8,12,18][q]
   )
  );

  const o=mesh(parent,g,m);

  direction.subVectors(end,start);

  o.position.copy(start).lerp(end,.5);

  o.scale.y=direction.length();

  o.quaternion.setFromUnitVectors(
   unitY,
   direction.normalize()
  );

  return o;

 }

 // ==========================================================
 // PROCEDURAL CLOTHING TEXTURES
 // ==========================================================

 function fabricTexture(base,light,dark,denim=false){

  const size=[128,256,512][q];

  const texture=makeCanvas(
   size,size,
   (ctx,w,h)=>{

    ctx.fillStyle=base;

    ctx.fillRect(0,0,w,h);

    for(let i=0;i<w*h*.32;i++){

     const x=rand()*w;
     const y=rand()*h;

     ctx.fillStyle=
      rand()>.5?light:dark;

     ctx.fillRect(
      x,y,
      .7+rand()*1.2,
      .6+rand()*1.4
     );

    }

    if(denim){

     ctx.strokeStyle='#a2b3c222';

     ctx.lineWidth=.65;

     for(let i=-w;i<w*2;i+=3){

      ctx.beginPath();

      ctx.moveTo(i,0);

      ctx.lineTo(i-w,h);

      ctx.stroke();

     }

    }

   }
  );

  texture.wrapS=T.RepeatWrapping;
  texture.wrapT=T.RepeatWrapping;

  texture.repeat.set(3,4);

  texture.anisotropy=4;

  textures.add(texture);

  return texture;

 }

 const shirtMap=fabricTexture(
  '#979696',
  '#eeeeee40',
  '#28282832'
 );

 const jeansMap=fabricTexture(
  '#202e42',
  '#879bb440',
  '#080f193b',
  true
 );

 const leatherMap=fabricTexture(
  '#74462c',
  '#ce946c35',
  '#321b1238'
 );

 // ==========================================================
 // MATERIALS
 // ==========================================================

 const skin=material(
  0xb97854,.73
 );

 const skinLight=material(
  0xc78964,.74
 );

 const skinDark=material(
  0x935536,.76
 );

 const lips=material(
  0x954f44,.62
 );

 const mouthDark=material(
  0x492520,.67
 );

 const hair=material(
  0x171412,.84
 );

 const hairLight=material(
  0x29211b,.85
 );

 const eyebrow=material(
  0x2b1c14,.81
 );

 const eyeWhite=material(
  0xe9e2d8,.31
 );

 const iris=material(
  0x472b1c,.23
 );

 const pupil=material(
  0x100d0b,.13
 );

 const shine=material(
  0xffffff,.12,{
   emissive:0xaaaaaa
  }
 );

 const tshirt=material(
  0xffffff,.94,{
   map:shirtMap,
   bumpMap:shirtMap,
   bumpScale:.00028
  }
 );

 const shirtSeam=material(
  0x737374,.93
 );

 const jeans=material(
  0xffffff,.92,{
   map:jeansMap,
   bumpMap:jeansMap,
   bumpScale:.00034
  }
 );

 const denimLight=material(
  0x304054,.94
 );

 const denimSeam=material(
  0x425064,.89
 );

 const belt=material(
  0x30251e,.72
 );

 const buckle=material(
  0x99928a,.34,{
   metalness:.74
  }
 );

 const leather=material(
  0xffffff,.63,{
   map:leatherMap,
   bumpMap:leatherMap,
   bumpScale:.00022
  }
 );

 const sole=material(
  0x30251e,.84
 );

 const lace=material(
  0x9d7555,.79
 );

 // ==========================================================
 // SMOOTH HUMAN ANATOMICAL LOFT
 //
 // Rows:
 // [height, forward offset, depth, half width]
 // Character faces positive X.
 // ==========================================================

 function loft(parent,rows,m,deform=null){

  const positions=[];
  const uv=[];
  const indices=[];

  const segments=[16,24,36][q];

  const steps=
   (rows.length-1)*[2,3,4][q];

  function sample(t){

   const k=t*(rows.length-1);

   const i=Math.min(
    rows.length-2,
    Math.floor(k)
   );

   const f=k-i;

   const a=rows[Math.max(i-1,0)];
   const b=rows[i];
   const c=rows[i+1];
   const d=rows[Math.min(i+2,rows.length-1)];

   return b.map((B,j)=>{

    const A=a[j];
    const C=c[j];
    const D=d[j];

    return B+.5*f*(
     C-A+
     f*(
      2*A-5*B+4*C-D+
      f*(3*(B-C)+D-A)
     )
    );

   });

  }

  const point=new V();

  for(let i=0;i<=steps;i++){

   const [y,x,rx,rz]=sample(i/steps);

   for(let j=0;j<=segments;j++){

    const angle=TAU*j/segments;

    point.set(
     x+cos(angle)*max(.0001,rx),
     y,
     sin(angle)*max(.0001,rz)
    );

    if(deform){

     deform(
      point,
      angle,
      i/steps
     );

    }

    positions.push(
     point.x,
     point.y,
     point.z
    );

    uv.push(
     j/segments,
     i/steps
    );

    if(i<steps&&j<segments){

     const k=i*(segments+1)+j;

     const n=k+segments+1;

     indices.push(
      k,n,k+1,
      k+1,n,n+1
     );

    }

   }

  }

  const g=geo(new T.BufferGeometry());

  g.setAttribute(
   'position',
   new T.Float32BufferAttribute(
    positions,3
   )
  );

  g.setAttribute(
   'uv',
   new T.Float32BufferAttribute(
    uv,2
   )
  );

  g.setIndex(indices);

  g.computeVertexNormals();

  return mesh(parent,g,m);

 }

 // ==========================================================
 // HUMANOID SKELETON
 // ==========================================================

 const pelvis=group(
  root,0,.915,0,'Pelvis'
 );

 const spine=group(
  pelvis,0,.035,0,'Spine'
 );

 const neck=group(
  spine,0,.509,0,'Neck'
 );

 const head=group(
  neck,.008,.104,0,'Head'
 );

 bones.push(
  [pelvis,spine],
  [spine,neck],
  [neck,head]
 );

 // ==========================================================
 // PELVIS AND JEANS WAIST
 // ==========================================================

 loft(
  pelvis,
  [
   [-.111,0,.062,.103],
   [-.084,-.006,.104,.139],
   [-.040,-.009,.122,.156],
   [ .012,-.008,.126,.157],
   [ .070,-.004,.116,.148],
   [ .105,0,.107,.139]
  ],
  jeans
 );

 loft(
  pelvis,
  [
   [.054,-.003,.119,.151],
   [.064,-.003,.120,.152],
   [.085,-.003,.119,.151],
   [.095,-.003,.116,.148]
  ],
  belt
 );

 cube(
  pelvis,buckle,
  .119,.073,0,
  .009,.026,.038
 );

 // ==========================================================
 // GREY T-SHIRT AND TORSO
 // ==========================================================

 const torso=loft(
  spine,
  [
   [.018,.000,.119,.149],
   [.039,.002,.126,.155],
   [.076,.001,.124,.153],
   [.119,.001,.117,.146],
   [.166,.003,.111,.143],
   [.212,.005,.110,.146],
   [.258,.006,.118,.154],
   [.309,.006,.130,.164],
   [.357,.004,.136,.177],
   [.403,.001,.129,.188],
   [.441,-.002,.116,.193],
   [.468,-.003,.098,.172],
   [.489,-.002,.078,.126],
   [.506,.000,.062,.080],
   [.512,.000,.054,.061]
  ],
  tshirt,
  (p,a,t)=>{

   // Natural fabric wrinkles.

   const folds=
    .0034*sin(p.y*128+a*2.6)+
    .0019*sin(p.y*211-a*3.3);

   const amount=
    1-clamp((p.y-.10)*3.3);

   p.x+=folds*cos(a)*amount;

   p.z+=folds*sin(a)*amount;

   // V-neck opening.

   const front=max(0,cos(a));

   const neckline=clamp(
    (t-.88)/.12
   );

   p.y-=.046*
    Math.pow(front,5)*
    neckline;

  }
 );

 // Shirt lower hem.

 loft(
  spine,
  [
   [.017,.000,.121,.151],
   [.020,.000,.123,.153],
   [.026,.000,.123,.153],
   [.029,.000,.122,.152]
  ],
  shirtSeam
 );

 // Neckline stitching.

 for(const side of [-1,1]){

  curve(
   spine,shirtSeam,
   [
    [.109,.455,0],
    [.095,.470,side*.027],
    [.073,.487,side*.050],
    [.036,.503,side*.064],
    [-.023,.501,side*.066]
   ],
   .0032
  );

 }

 // ==========================================================
 // NECK
 // ==========================================================

 loft(
  neck,
  [
   [-.059,.000,.063,.068],
   [-.023,.000,.064,.066],
   [ .019,.000,.057,.057],
   [ .059,.003,.055,.054],
   [ .096,.006,.058,.058],
   [ .126,.008,.063,.061],
   [ .147,.009,.046,.047]
  ],
  skin
 );

 // ==========================================================
 // HUMAN HEAD
 // ==========================================================

 const skull=loft(
  head,
  [
   [-.028,.031,.020,.025],
   [-.019,.029,.043,.042],
   [-.003,.021,.058,.058],
   [ .019,.013,.070,.069],
   [ .044,.007,.080,.077],
   [ .070,.003,.087,.082],
   [ .098,.000,.091,.085],
   [ .126,-.003,.091,.085],
   [ .153,-.006,.086,.081],
   [ .177,-.009,.074,.072],
   [ .196,-.010,.053,.054],
   [ .207,-.011,.030,.031],
   [ .211,-.011,.003,.003]
  ],
  skin,
  (p,a)=>{

   // Eye socket indentation.

   const face=max(0,cos(a));

   const eyeSocket=
    Math.exp(
     -(
      ((p.y-.094)/.018)**2+
      ((abs(p.z)-.033)/.024)**2
     )
    );

   p.x-=.0055*eyeSocket*face;

   // Subtle cheek volume.

   const cheek=
    Math.exp(
     -(
      ((p.y-.061)/.025)**2+
      ((abs(p.z)-.045)/.024)**2
     )
    );

   p.x+=.0043*cheek*face;

   // Human chin.

   p.x+=.004*
    Math.exp(
     -((p.y+.009)**2)/.0003
    )*face;

  }
 );

 // ==========================================================
 // HUMAN EYES
 // ==========================================================

 const eyes=[];

 for(const side of [-1,1]){

  const eye=group(
   head,.078,.096,side*.032
  );

  eye.rotation.y=-side*.34;

  eyes.push(eye);

  // Sclera.

  ball(
   eye,eyeWhite,
   .001,0,0,
   .0075,.0065,.0145
  );

  // Brown iris.

  ball(
   eye,iris,
   .0062,0,0,
   .0043,.0057,.0062
  );

  // Pupil.

  ball(
   eye,pupil,
   .0091,0,0,
   .0023,.0035,.0035
  );

  // Catchlight.

  ball(
   eye,shine,
   .0115,.0021,side*.0018,
   .0009,.0012,.0012
  );

  // Upper eyelid.

  curve(
   eye,skinDark,
   [
    [.004,.000,-.014],
    [.008,.005,-.007],
    [.009,.006,0],
    [.008,.004,.008],
    [.004,-.001,.014]
   ],
   .00145
  );

  // Lower eyelid.

  curve(
   eye,skin,
   [
    [.004,-.001,-.014],
    [.008,-.005,0],
    [.004,-.001,.014]
   ],
   .0011
  );

  // Eyebrows.

  curve(
   head,eyebrow,
   [
    [.086,.113,side*.015],
    [.084,.117,side*.026],
    [.079,.119,side*.038],
    [.073,.116,side*.050],
    [.067,.112,side*.056]
   ],
   .0027
  );

 }

 // ==========================================================
 // SCULPTED NOSE
 // ==========================================================

 loft(
  head,
  [
   [.051,.087,.004,.008],
   [.055,.090,.010,.014],
   [.062,.093,.014,.014],
   [.069,.092,.012,.011],
   [.079,.089,.009,.009],
   [.091,.086,.007,.008],
   [.103,.084,.005,.007],
   [.111,.081,.002,.005]
  ],
  skinLight
 );

 for(const side of [-1,1]){

  ball(
   head,skin,
   .091,.058,side*.0105,
   .009,.0063,.0071
  );

  ball(
   head,skinDark,
   .097,.055,side*.0105,
   .0036,.0021,.0032
  );

 }

 // ==========================================================
 // MOUTH AND LIPS
 // ==========================================================

 const jaw=group(
  head,.074,.031,0,'Jaw'
 );

 curve(
  jaw,lips,
  [
   [.004,.001,-.023],
   [.011,.003,-.011],
   [.013,.002,0],
   [.011,.003,.011],
   [.004,.001,.023]
  ],
  .0027
 );

 curve(
  jaw,mouthDark,
  [
   [.005,.001,-.023],
   [.011,-.001,-.012],
   [.013,-.001,0],
   [.011,-.001,.012],
   [.005,.001,.023]
  ],
  .0013
 );

 curve(
  jaw,lips,
  [
   [.005,0,-.021],
   [.010,-.004,-.009],
   [.011,-.005,0],
   [.010,-.004,.009],
   [.005,0,.021]
  ],
  .0028
 );

 bones.push([head,jaw]);

 // ==========================================================
 // EARS
 // ==========================================================

 for(const side of [-1,1]){

  const ear=group(
   head,-.009,.078,side*.081
  );

  ear.rotation.x=side*.12;

  ball(
   ear,skin,
   0,0,0,
   .015,.030,.011
  );

  ball(
   ear,skinDark,
   .001,.003,side*.007,
   .009,.019,.005
  );

  ball(
   ear,skinLight,
   .002,-.018,side*.003,
   .011,.012,.009
  );

 }

 // ==========================================================
 // SHORT BLACK HAIR
 // ==========================================================

 loft(
  head,
  [
   [.106,-.012,.080,.081],
   [.128,-.008,.091,.087],
   [.153,-.009,.092,.086],
   [.177,-.011,.082,.079],
   [.197,-.011,.064,.063],
   [.212,-.012,.041,.042],
   [.220,-.013,.008,.009]
  ],
  hair,
  (p,a,t)=>{

   const front=max(0,cos(a));

   const rear=max(0,-cos(a));

   // Raise the hairline above the forehead.

   p.y+=.045*
    Math.pow(front,2)*
    (1-t);

   // Lower the rear hairline.

   p.y-=.042*
    rear*
    (1-t);

   p.y+=.002*
    sin(a*7+t*5);

  }
 );

 // Hair texture strands.

 const strandCount=[35,100,220][q];

 const strandPositions=[];

 const strandColors=[];

 for(let i=0;i<strandCount;i++){

  const a=rand()*TAU;

  const elevation=.15+rand()*1.29;

  const r=cos(elevation);

  const x=-.010+.092*r*cos(a);

  const y=.126+.093*sin(elevation);

  const z=.087*r*sin(a);

  const length=.003+rand()*.006;

  strandPositions.push(
   x,y,z,
   x-.003,
   y+length,
   z+.0015*sin(a)
  );

  const shade=.008+rand()*.014;

  strandColors.push(
   shade,shade*.82,shade*.72,
   shade,shade*.82,shade*.72
  );

 }

 const hairGeo=geo(
  new T.BufferGeometry()
 );

 hairGeo.setAttribute(
  'position',
  new T.Float32BufferAttribute(
   strandPositions,3
  )
 );

 hairGeo.setAttribute(
  'color',
  new T.Float32BufferAttribute(
   strandColors,3
  )
 );

 const hairLinesMaterial=
  new T.LineBasicMaterial({
   vertexColors:true
  });

 materials.add(hairLinesMaterial);

 const hairLines=new T.LineSegments(
  hairGeo,
  hairLinesMaterial
 );

 head.add(hairLines);

 // ==========================================================
 // ARMS AND HANDS
 // ==========================================================

 const arms=[];

 for(const side of [-1,1]){

  const shoulder=group(
   spine,
   0,.426,side*.181,
   side<0?'RightShoulder':'LeftShoulder'
  );

  const elbow=group(
   shoulder,
   0,-.287,0,
   'Elbow'
  );

  const wrist=group(
   elbow,
   0,-.252,0,
   'Wrist'
  );

  // T-shirt sleeves.

  loft(
   shoulder,
   [
    [-.148,.002,.053,.054],
    [-.141,.002,.057,.057],
    [-.112,.000,.059,.060],
    [-.075,.000,.063,.064],
    [-.034,.000,.069,.066],
    [ .002,.000,.066,.063],
    [ .031,.000,.052,.050],
    [ .049,.000,.029,.029],
    [ .055,.000,.004,.004]
   ],
   tshirt
  );

  loft(
   shoulder,
   [
    [-.151,.002,.055,.056],
    [-.149,.002,.057,.058],
    [-.143,.002,.057,.058],
    [-.141,.002,.055,.056]
   ],
   shirtSeam
  );

  // Upper arm and biceps.

  loft(
   shoulder,
   [
    [-.301,0,.027,.028],
    [-.286,0,.034,.033],
    [-.259,.002,.037,.035],
    [-.222,.004,.043,.039],
    [-.185,.005,.046,.042],
    [-.145,.002,.049,.046],
    [-.105,0,.048,.045],
    [-.064,0,.041,.042]
   ],
   skin
  );

  // Elbow.

  ball(
   elbow,skin,
   -.004,0,0,
   .034,.035,.033
  );

  // Forearm.

  loft(
   elbow,
   [
    [-.261,.003,.023,.023],
    [-.245,.002,.025,.024],
    [-.211,.002,.027,.026],
    [-.166,.001,.030,.029],
    [-.115,.000,.035,.032],
    [-.074,.001,.040,.036],
    [-.038,.000,.039,.035],
    [-.008,.000,.034,.033],
    [ .012,.000,.025,.025]
   ],
   skin
  );

  // Palm.

  const palm=loft(
   wrist,
   [
    [-.091,.003,.029,.014],
    [-.079,.003,.037,.017],
    [-.056,.002,.039,.018],
    [-.034,.000,.034,.018],
    [-.012,.000,.027,.020],
    [ .005,.000,.023,.022]
   ],
   skin
  );

  const fingers=[];

  // Four separate fingers.

  const fingerLengths=[
   .070,.078,.073,.059
  ];

  for(let i=0;i<4;i++){

   const finger=group(
    wrist,
    .029-i*.018,
    -.076,
    0
   );

   const length=fingerLengths[i];

   rod(
    finger,skin,
    [0,0,0],
    [0,-length*.56,0],
    .009,.0078
   );

   const fingertip=group(
    finger,
    0,-length*.56,0
   );

   rod(
    fingertip,skin,
    [0,0,0],
    [0,-length*.44,0],
    .0078,.0061
   );

   ball(
    fingertip,skinLight,
    0,-length*.44,0,
    .0064,.007,.006
   );

   fingers.push({
    finger,
    fingertip
   });

  }

  // Thumb.

  const thumb=group(
   wrist,.032,-.034,-side*.006
  );

  rod(
   thumb,skin,
   [0,0,0],
   [.025,-.030,-side*.011],
   .012,.009
  );

  ball(
   thumb,skinLight,
   .025,-.030,-side*.011,
   .009,.011,.009
  );

  arms.push({
   shoulder,
   elbow,
   wrist,
   side,
   fingers,
   thumb
  });

  bones.push(
   [spine,shoulder],
   [shoulder,elbow],
   [elbow,wrist]
  );

 }

 // ==========================================================
 // JEANS AND LEGS
 // ==========================================================

 for(const side of [-1,1]){

  const hip=group(
   pelvis,0,-.006,side*.089,
   side<0?'RightHip':'LeftHip'
  );

  const knee=group(
   hip,0,-.429,0,'Knee'
  );

  const ankle=group(
   knee,0,-.409,0,'Ankle'
  );

  const foot=group(
   ankle,0,0,0,'Foot'
  );

  // Upper thigh.

  loft(
   hip,
   [
    [-.442,.000,.057,.052],
    [-.421,.000,.063,.058],
    [-.382,.000,.066,.060],
    [-.321,.000,.073,.065],
    [-.250,.001,.080,.070],
    [-.179,.000,.087,.074],
    [-.104,-.005,.095,.078],
    [-.042,-.006,.096,.079],
    [ .019,-.004,.089,.075],
    [ .061,.000,.069,.069]
   ],
   jeans,
   (p,a)=>{

    const wrinkle=
     .0018*sin(p.y*123+a*3);

    p.x+=wrinkle*cos(a);

    p.z+=wrinkle*sin(a);

   }
  );

  // Knee area.

  ball(
   knee,jeans,
   .002,0,0,
   .064,.066,.057
  );

  // Lower leg denim.

  loft(
   knee,
   [
    [-.414,.000,.054,.051],
    [-.398,.000,.056,.052],
    [-.371,.000,.051,.049],
    [-.338,-.002,.050,.047],
    [-.291,-.004,.049,.046],
    [-.234,-.008,.052,.048],
    [-.177,-.011,.058,.052],
    [-.112,-.008,.064,.056],
    [-.064,-.002,.063,.056],
    [-.024,.000,.060,.055],
    [ .012,.000,.058,.053]
   ],
   jeans,
   (p,a)=>{

    const ankleWrinkle=
     clamp((-p.y-.23)*6);

    const fold=
     .0032*
     sin(p.y*157+a*2.4)*
     ankleWrinkle;

    p.x+=fold*cos(a);

    p.z+=fold*sin(a);

   }
  );

  // Jeans stitching along outside.

  curve(
   hip,denimSeam,
   [
    [0,-.016,side*.078],
    [0,-.116,side*.078],
    [0,-.249,side*.070],
    [0,-.365,side*.061],
    [0,-.419,side*.057]
   ],
   .0013
  );

  curve(
   knee,denimSeam,
   [
    [0,-.012,side*.056],
    [-.004,-.104,side*.055],
    [-.008,-.214,side*.049],
    [-.003,-.322,side*.047],
    [0,-.402,side*.051]
   ],
   .0013
  );

  // Jeans folded hem.

  loft(
   knee,
   [
    [-.411,0,.055,.052],
    [-.406,0,.057,.054],
    [-.394,0,.057,.054],
    [-.389,0,.055,.052]
   ],
   denimLight
  );

  // ========================================================
  // BROWN LEATHER SHOES
  // ========================================================

  const shoe=group(foot);

  // Sole.

  loft(
   shoe,
   [
    [-.071,.049,.123,.047],
    [-.068,.049,.132,.052],
    [-.059,.049,.134,.053],
    [-.049,.049,.131,.052]
   ],
   sole
  );

  // Leather shoe body.

  loft(
   shoe,
   [
    [-.050,.047,.130,.052],
    [-.042,.047,.130,.052],
    [-.025,.042,.122,.050],
    [-.009,.030,.106,.048],
    [ .007,.013,.087,.046],
    [ .022,.001,.068,.045],
    [ .035,-.006,.058,.044],
    [ .039,-.006,.046,.040]
   ],
   leather
  );

  // Heel.

  ball(
   shoe,leather,
   -.044,-.008,0,
   .034,.043,.045
  );

  // Shoe laces.

  if(q>0){

   for(let i=0;i<4;i++){

    const x=.023+i*.018;

    const y=.025-i*.007;

    curve(
     shoe,lace,
     [
      [x,y,-.033],
      [x+.004,y+.005,0],
      [x,y,.033]
     ],
     .0017
    );

   }

  }

  legs.push({
   hip,
   knee,
   ankle,
   foot,
   side,
   phase:side<0?0:.5
  });

  bones.push(
   [pelvis,hip],
   [hip,knee],
   [knee,ankle],
   [ankle,foot]
  );

 }

 // ==========================================================
 // HUMAN ANIMATION CONTROLLER
 // ==========================================================

 let mode='idle';

 let time=0;
 let elapsed=0;
 let phase=0;
 let velocity=0;

 let running=0;
 let waving=0;
 let pointing=0;
 let looking=0;
 let nodding=0;
 let squatting=0;
 let bowing=0;

 let blinkTime=1;
 let nextBlink=2.4;

 function setAnimation(name){

  mode=name;

  elapsed=0;

 }

 function update(dt){

  time+=dt;
  elapsed+=dt;

  const t=time;

  const ease=(value,target,k)=>
   mix(
    value,
    target,
    1-Math.exp(-dt*k)
   );

  // --------------------------------------------------------
  // SMOOTH TRANSITIONS
  // --------------------------------------------------------

  running=ease(
   running,
   mode==='run'?1:0,
   4.2
  );

  waving=ease(
   waving,
   mode==='wave'?1:0,
   5
  );

  pointing=ease(
   pointing,
   mode==='point'?1:0,
   4
  );

  looking=ease(
   looking,
   mode==='look'?1:0,
   3.4
  );

  nodding=ease(
   nodding,
   mode==='nod'?1:0,
   5
  );

  squatting=ease(
   squatting,
   mode==='squat'?1:0,
   3
  );

  bowing=ease(
   bowing,
   mode==='bow'?1:0,
   3.4
  );

  // --------------------------------------------------------
  // MOVEMENT
  // --------------------------------------------------------

  const target=
   mode==='walk'?1.27:
   mode==='run'?3.45:0;

  velocity=ease(
   velocity,target,4.6
  );

  const distance=velocity*dt;

  root.translateX(distance);

  const activity=clamp(
   velocity/.84
  );

  const stride=
   1.30+.73*running;

  phase=(phase+distance/stride)%1;

  const gait=phase*TAU;

  // --------------------------------------------------------
  // BODY AND BREATHING
  // --------------------------------------------------------

  const breath=sin(t*2.33);

  const sway=
   .020*activity*sin(gait);

  const bob=
   activity*(
    .018+.032*running
   )*abs(sin(gait));

  pelvis.position.set(
   -.190*squatting,
   .915-
   .042*activity+
   bob-
   .380*squatting,
   sway
  );

  pelvis.rotation.y=
   .058*activity*sin(gait);

  pelvis.rotation.x=
   .021*activity*sin(gait);

  spine.rotation.order='YXZ';

  spine.rotation.y=
   -.103*activity*sin(gait)+
   .018*sin(t*.8);

  spine.rotation.z=
   -.026-
   .156*running-
   .282*squatting-
   .746*bowing+
   .008*breath;

  torso.scale.x=
   1+.011*breath;

  torso.scale.z=
   1+.006*breath;

  // --------------------------------------------------------
  // NECK AND HEAD
  // --------------------------------------------------------

  neck.rotation.order='YXZ';

  neck.rotation.y=
   .039*sin(t*.76)+
   .43*looking*sin(elapsed*1.13);

  neck.rotation.z=
   .017+
   .013*sin(t*1.64)+
   .093*running+
   .177*squatting-
   .086*bowing;

  head.rotation.order='YXZ';

  head.rotation.y=
   .041*sin(t*.93)+
   .49*looking*sin(elapsed*1.13)-
   .139*pointing;

  head.rotation.z=
   .012*sin(t*1.51)-
   .184*nodding*(
    .55+.45*sin(elapsed*5.8)
   )+
   .018*activity*sin(gait*2);

  head.rotation.x=
   .012*sin(t*.94)+
   .093*looking*sin(t*1.61);

  // --------------------------------------------------------
  // BLINKING
  // --------------------------------------------------------

  if(t>=nextBlink){

   blinkTime=0;

   nextBlink=t+2.1+rand()*4.6;

  }

  blinkTime+=dt;

  const blink=max(
   0,
   1-abs(blinkTime-.079)/.079
  );

  for(const eye of eyes){

   eye.scale.y=max(
    .038,
    1-.97*blink
   );

  }

  // --------------------------------------------------------
  // ARM ANIMATION
  // --------------------------------------------------------

  for(const A of arms){

   const {
    side,
    shoulder,
    elbow,
    wrist
   }=A;

   const right=side<0;

   const armSwing=
    side*cos(gait)*
    (.35+.41*running)*
    activity;

   const wave=right?waving:0;

   const point=right?pointing:0;

   shoulder.rotation.order='ZXY';

   shoulder.rotation.z=
    -.066+
    armSwing+
    1.046*squatting+
    .491*bowing+
    1.66*point+
    1.29*wave;

   shoulder.rotation.x=
    -side*(
     .096+
     .014*sin(t*1.68+side)+
     .068*activity+
     .90*wave
    );

   shoulder.rotation.y=
    side*.031;

   elbow.rotation.z=
    .133+
    .104*activity+
    .787*running+
    1.304*wave+
    .055*point;

   elbow.rotation.x=
    -side*.042+
    wave*.177*sin(t*8);

   wrist.rotation.x=
    wave*.434*sin(t*8.7);

   wrist.rotation.z=
    -.062+
    wave*.127*sin(t*8.7);

   // Finger articulation.

   for(let i=0;i<A.fingers.length;i++){

    const {
     finger,
     fingertip
    }=A.fingers[i];

    const curl=
     .151+
     .084*activity+
     .364*running+
     (i===0?0:1.04)*point;

    finger.rotation.x=
     side*curl*(1-wave);

    fingertip.rotation.x=
     side*curl*.74*(1-wave);

    finger.rotation.z=
     (i-1.5)*.025+
     wave*(i-1.5)*.093;

   }

  }

  // --------------------------------------------------------
  // TWO-BONE LEG INVERSE KINEMATICS
  // --------------------------------------------------------

  const thighLength=.429;

  const shinLength=.409;

  for(const L of legs){

   const a=(phase+L.phase)%1;

   const duty=.61-.22*running;

   const swing=clamp(
    (a-duty)/(1-duty)
   );

   const lift=
    sin(PI*swing)*activity;

   const reach=(
    a<duty?
     .5-a/duty:
     -.5+swing*swing*(3-2*swing)
   )*stride*duty*activity;

   const targetX=
    reach+
    .009*L.side+
    .190*squatting;

   const targetY=
    .071+
    lift*(.103+.154*running);

   const hipHeight=
    pelvis.position.y-.006;

   const dx=targetX;

   const dy=hipHeight-targetY;

   const length=clamp(
    sqrt(dx*dx+dy*dy),
    .091,
    thighLength+shinLength-.0001
   );

   const hipOffset=Math.acos(
    clamp(
     (
      thighLength*thighLength+
      length*length-
      shinLength*shinLength
     )/
     (
      2*thighLength*length
     ),
     -1,1
    )
   );

   const kneeAngle=Math.acos(
    clamp(
     (
      thighLength*thighLength+
      shinLength*shinLength-
      length*length
     )/
     (
      2*thighLength*shinLength
     ),
     -1,1
    )
   );

   const hipAngle=
    Math.atan2(dx,dy)+hipOffset;

   const bend=PI-kneeAngle;

   L.hip.rotation.z=hipAngle;

   L.knee.rotation.z=-bend;

   L.ankle.rotation.z=
    -hipAngle+bend+
    .166*lift;

   L.hip.rotation.x=
    -L.side*(
     .025+
     .054*squatting
    );

   L.foot.rotation.y=
    -L.side*.088;

  }

  // --------------------------------------------------------
  // AUTOMATIC ONE-SHOT COMPLETION
  // --------------------------------------------------------

  if(
   (mode==='wave'&&elapsed>3.6)||
   (mode==='point'&&elapsed>4.2)||
   (mode==='nod'&&elapsed>2.8)||
   (mode==='bow'&&elapsed>3.1)
  ){

   setAnimation('idle');

  }

 }

 // ==========================================================
 // CLEANUP
 // ==========================================================

 function dispose(){

  root.removeFromParent();

  geometries.forEach(
   g=>g.dispose()
  );

  materials.forEach(
   m=>m.dispose()
  );

  textures.forEach(
   t=>t.dispose()
  );

  geometries.clear();
  materials.clear();
  textures.clear();

 }

 function getBounds(){

  return new T.Box3().setFromObject(
   root
  );

 }

 update(0);

 // ==========================================================
 // PUBLIC HUMAN MODEL API
 // ==========================================================

 return {

  root,
  parts,
  bones,
  legs,

  setAnimation,

  update,

  getBounds,

  dispose,

  get animation(){
   return mode;
  },

  get velocity(){
   return velocity;
  }

 };

}

// ============================================================
// END OF HUMAN KIT
// ============================================================


export { createMaleHuman as create };
