import { T, V, sin, cos, PI, abs, max, min, sqrt, TAU, clamp, mix, makeCanvas } from './core.js';

export function createSharedAnimal(type,quality='High'){

 const root=new T.Group();

 const q={
  Low:0,Medium:1,High:2
 }[quality]??2;

 const parts=[];
 const bones=[];
 const materials=new Set();
 const geometries=new Set();

 const cow=type==='cow';
 const rooster=type==='rooster';
 const persian=type==='persian';
 const deshi=type==='deshi';
 const cat=persian||deshi;

 let seed=1234;

 function rand(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
 }

 function geo(g){
  geometries.add(g);
  return g;
 }

 function mat(color,roughness=.8,extra={}){

  const m=new T.MeshStandardMaterial({
   color,roughness,...extra
  });

  materials.add(m);

  return m;
 }

 function group(parent,x=0,y=0,z=0){

  const g=new T.Group();

  g.position.set(x,y,z);

  parent.add(g);

  return g;
 }

 function mesh(parent,g,m){

  const o=new T.Mesh(g,m);

  parent.add(o);

  o.castShadow=true;
  o.receiveShadow=true;

  parts.push(o);

  return o;
 }

 const sphere=geo(
  new T.SphereGeometry(
   1,[12,20,30][q],[8,14,20][q]
  )
 );

 const cylinder=geo(
  new T.CylinderGeometry(
   1,1,1,[7,12,16][q]
  )
 );

 function ball(parent,m,x,y,z,a,b,c){

  const o=mesh(parent,sphere,m);

  o.position.set(x,y,z);
  o.scale.set(a,b,c);

  return o;
 }

 const unitY=new V(0,1,0);
 const direction=new V();

 function place(o,a,b,r){

  direction.subVectors(b,a);

  o.position.copy(a).lerp(b,.5);

  o.scale.set(
   r,max(.001,direction.length()),r
  );

  o.quaternion.setFromUnitVectors(
   unitY,direction.normalize()
  );
 }

 function rod(parent,m,a,b,r1,r2=r1){

  const g=geo(
   new T.CylinderGeometry(
    r2,r1,1,[7,10,14][q]
   )
  );

  const o=mesh(parent,g,m);

  const p=new V(...a);
  const end=new V(...b);

  direction.subVectors(end,p);

  o.position.copy(p).lerp(end,.5);
  o.scale.y=direction.length();

  o.quaternion.setFromUnitVectors(
   unitY,direction.normalize()
  );

  return o;
 }

 function curve(parent,m,points,r){

  const path=new T.CatmullRomCurve3(
   points.map(p=>new V(...p))
  );

  return mesh(
   parent,
   geo(new T.TubeGeometry(
    path,[7,12,18][q],r,6,false
   )),
   m
  );
 }

 const white=mat(0xf8f5eb,.94);
 const cream=mat(0xece6d9,.96);
 const dark=mat(0x191b1e,.81);
 const black=mat(0x090b0d,.26);
 const pink=mat(0xe4a69c,.59);
 const nose=mat(0xd99189,.43);
 const horn=mat(0xd7c39d,.59);
 const hoof=mat(0x413831,.72);
 const ginger=mat(0xdda665,.86);
 const red=mat(0xe32028,.55);
 const copper=mat(0xb34715,.71);
 const brown=mat(0x682416,.78);
 const green=mat(0x173b31,.4,{metalness:.18});
 const legColor=mat(0xb6a17b,.72);
 const yellow=mat(0xd6a85c,.5);
 const eyeColor=mat(
  cow?0x452719:
  rooster?0xe5a233:
  persian?0x5faaca:0x949a79,.2
 );

 const shine=mat(0xffffff,.12,{
  emissive:0xeeeeee
 });

 // Painted ellipsoids for natural colour patches.

 function painted(parent,x,y,z,a,b,c,kind){

  const g=geo(
   new T.SphereGeometry(
    1,[30,54,84][q],[20,36,56][q]
   )
  );

  const positions=g.attributes.position;

  const colors=[];

  for(let i=0;i<positions.count;i++){

   const X=positions.getX(i);
   const Y=positions.getY(i);
   const Z=positions.getZ(i);

   const noise=
    .095*sin(X*13+Z*7+Y*5)+
    .045*cos(Y*21-Z*12)+
    .026*sin(X*37+Y*31);

   const patch=(px,py,rx,ry)=>
    1-((X-px)/rx)**2-((Y-py)/ry)**2;

   let value=-1;

   if(kind==='cow'){

    value=max(
     patch(-.7,.26,.43,.9),
     patch(.54,.47,.39,.79),
     patch(.78,-.1,.36,.72),
     patch(-.05,-.29,.23,.48),
     patch(-.22,.91,.29,.3)
    )+noise*2.4;

   }else if(kind==='cowFace'){

    value=abs(Z)-.23+.12*noise;

    if(Y<-.37)value=.7;

   }else if(kind==='catHead'){

    value=min(
     Y-.2+.15*abs(Z),
     abs(Z)-.15
    )+noise*.42;

   }else if(kind==='catBody'){

    value=max(
     patch(-.57,.07,.28,.42),
     patch(.46,.87,.23,.36),
     patch(-.18,.95,.14,.15)
    )+noise*.72;
   }

   const blend=clamp(.5+value*12);

   const color=new T.Color(0xf7f4e9);

   color.lerp(
    new T.Color(
     kind.startsWith('cow')
      ?0x17191c:0xe0aa69
    ),
    blend
   );

   color.multiplyScalar(.98+rand()*.04);

   colors.push(color.r,color.g,color.b);
  }

  g.setAttribute(
   'color',
   new T.Float32BufferAttribute(colors,3)
  );

  const o=mesh(
   parent,g,mat(0xffffff,.91,{vertexColors:true})
  );

  o.position.set(x,y,z);
  o.scale.set(a,b,c);

  return o;
 }

 // Fluffy Persian coat.

 function fur(parent,x,y,z,a,b,c,count,length){

  const pos=[],normals=[],colors=[];

  count=Math.round(count*[.2,.5,1][q]);

  for(let i=0;i<count;i++){

   const u=rand()*TAU;
   const h=rand()*2-1;
   const r=sqrt(max(0,1-h*h));

   const nx=r*cos(u);
   const nz=r*sin(u);

   const p=new V(
    x+a*nx,y+b*h,z+c*nz
   );

   const n=new V(nx/a,h/b,nz/c).normalize();

   const across=new V(-sin(u),0,cos(u));

   const width=length*(.1+rand()*.25);
   const len=length*(.6+rand()*.75);

   const tip=p.clone().addScaledVector(n,len);

   tip.y-=len*.23;

   const v1=p.clone().addScaledVector(across,width);
   const v2=p.clone().addScaledVector(across,-width);

   const brightness=.79+rand()*.19;

   for(const point of [v1,v2,tip]){

    pos.push(point.x,point.y,point.z);
    normals.push(n.x,n.y,n.z);

    colors.push(
     brightness,
     brightness*.98,
     brightness*.92
    );
   }
  }

  const g=geo(new T.BufferGeometry());

  g.setAttribute(
   'position',new T.Float32BufferAttribute(pos,3)
  );

  g.setAttribute(
   'normal',new T.Float32BufferAttribute(normals,3)
  );

  g.setAttribute(
   'color',new T.Float32BufferAttribute(colors,3)
  );

  mesh(parent,g,mat(0xffffff,.96,{
   vertexColors:true,
   side:T.DoubleSide
  }));
 }

// ============================================
// ASSET 005 — REALISTIC MALE MALLARD DUCK
// ============================================

if(type==='duck'){

 root.name='animal_duck_01';

 // --------------------------------------------
 // MATERIALS
 // --------------------------------------------

 const emerald=mat(0x083b30,.31,{
  metalness:.28
 });

 const emeraldLight=mat(0x11604a,.36,{
  metalness:.23
 });

 const crown=mat(0x10272a,.36,{
  metalness:.21
 });

 const neckBlack=mat(0x10251e,.48);

 const collar=mat(0xf7f5e9,.91);

 const chest=mat(0x442823,.84);

 const flank=mat(0xb6b2a7,.93);

 const belly=mat(0xd4cfc1,.94);

 const back=mat(0x71685b,.88);

 const wingBrown=mat(0x716354,.84);

 const wingLight=mat(0x95897a,.87);

 const wingDark=mat(0x443b33,.82);

 const speculum=mat(0x283e78,.35,{
  metalness:.35
 });

 const tailBlack=mat(0x141619,.62);

 const billGold=mat(0xd6b33f,.48);

 const billEdge=mat(0xb99736,.53);

 const billTip=mat(0x30312b,.4);

 const mouth=mat(0x67402d,.69);

 const orange=mat(0xd96d30,.65);

 const orangeLight=mat(0xeb8843,.66);

 const webColor=mat(0xc96c3d,.73,{
  side:T.DoubleSide
 });

 const nail=mat(0x493329,.6);

 const duckEye=mat(0x160f0d,.13);

 const iris=mat(0x39251b,.22);

 const jointList=[];

 // --------------------------------------------
 // SMOOTH ANATOMICAL LOFT GEOMETRY
 //
 // Rows:
 // [height, forward position, depth, half width]
 // --------------------------------------------

 function duckLoft(parent,rows,material,paint=null){

  const positions=[];
  const colors=[];
  const indices=[];

  const around=[18,30,44][q];
  const steps=(rows.length-1)*[2,3,5][q];

  function sample(t){

   const k=t*(rows.length-1);

   const i=Math.min(
    rows.length-2,
    Math.floor(k)
   );

   const f=k-i;

   const a=rows[Math.max(0,i-1)];
   const b=rows[i];
   const c=rows[i+1];
   const d=rows[Math.min(rows.length-1,i+2)];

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

  for(let i=0;i<=steps;i++){

   const [y,x,rx,rz]=sample(i/steps);

   for(let j=0;j<around;j++){

    const a=TAU*j/around;

    const px=x+Math.max(.001,rx)*cos(a);
    const pz=Math.max(.001,rz)*sin(a);

    positions.push(px,y,pz);

    if(paint){

     const c=paint(px,y,pz,a);

     colors.push(c.r,c.g,c.b);

    }

    if(i<steps){

     const k=i*around+j;
     const next=i*around+(j+1)%around;

     indices.push(
      k,k+around,next,
      next,k+around,next+around
     );

    }

   }

  }

  const g=geo(new T.BufferGeometry());

  g.setAttribute(
   'position',
   new T.Float32BufferAttribute(positions,3)
  );

  if(paint){

   g.setAttribute(
    'color',
    new T.Float32BufferAttribute(colors,3)
   );

   material.vertexColors=true;

  }

  g.setIndex(indices);
  g.computeVertexNormals();

  return mesh(parent,g,material);

 }

 // --------------------------------------------
 // BODY AND BREAST
 // --------------------------------------------

 const body=group(root,0,.81,0);

 const bodyPaint=mat(0xffffff,.91,{
  vertexColors:true
 });

 const torso=duckLoft(
  body,
  [
   [-.455,-.05,.020,.015],
   [-.420,-.06,.350,.187],
   [-.350,-.08,.592,.288],
   [-.240,-.08,.764,.367],
   [-.100,-.08,.868,.419],
   [ .045,-.10,.925,.438],
   [ .165,-.12,.907,.411],
   [ .260,-.11,.824,.371],
   [ .355,-.08,.681,.312],
   [ .417, .01,.464,.231],
   [ .452, .18,.228,.150],
   [ .466, .26,.010,.008]
  ],
  bodyPaint,
  (x,y,z)=>{

   const c=new T.Color(0xbcb8ae);

   const underneath=clamp(
    (-y-.10)*4
   );

   c.lerp(
    new T.Color(0xd9d4c7),
    underneath
   );

   const dorsal=clamp(
    (y-.13)*4
   );

   c.lerp(
    new T.Color(0x756b5e),
    dorsal
   );

   const breast=clamp(
    (x-.29+y*.22)*10+.30
   );

   c.lerp(
    new T.Color(0x492c26),
    breast
   );

   const texture=
    .955+
    rand()*.068+
    .017*sin(y*174+x*19+z*23);

   c.multiplyScalar(texture);

   return c;

  }
 );

 // Rounded dark chest.

 const breast=duckLoft(
  body,
  [
   [-.340,.36,.025,.021],
   [-.285,.42,.195,.190],
   [-.175,.46,.293,.294],
   [-.020,.49,.332,.356],
   [ .128,.48,.319,.337],
   [ .255,.46,.278,.286],
   [ .375,.43,.226,.226],
   [ .490,.41,.182,.179],
   [ .575,.405,.147,.151],
   [ .590,.405,.119,.124]
  ],
  mat(0xffffff,.86,{vertexColors:true}),
  (x,y,z)=>{

   const c=new T.Color(0x482a23);

   c.lerp(
    new T.Color(0x35201d),
    clamp(y+.18)
   );

   c.multiplyScalar(
    .91+rand()*.15+
    .025*cos(y*135+z*22)
   );

   return c;

  }
 );

 // --------------------------------------------
 // NECK
 // --------------------------------------------

 const neck=group(body,.39,.29,0);

 duckLoft(
  neck,
  [
   [-.055,.01,.185,.183],
   [ .040,.018,.193,.189],
   [ .149,.025,.175,.169],
   [ .245,.023,.151,.150],
   [ .310,.018,.143,.141],
   [ .360,.015,.139,.138],
   [ .440,.013,.137,.136],
   [ .540,.018,.143,.141],
   [ .625,.039,.158,.156],
   [ .704,.069,.172,.166],
   [ .757,.099,.147,.144]
  ],
  mat(0xffffff,.39,{
   vertexColors:true,
   metalness:.14
  }),
  (x,y,z)=>{

   const c=new T.Color(0x40251f);

   if(y>.29){

    c.set(0x102820);

    c.lerp(
     new T.Color(0x0b4937),
     clamp((y-.35)*2.4)
    );

   }

   c.multiplyScalar(.95+rand()*.09);

   return c;

  }
 );

 // Distinct white Mallard neck ring.

 duckLoft(
  neck,
  [
   [.282,.020,.145,.146],
   [.290,.020,.153,.153],
   [.308,.019,.154,.153],
   [.327,.017,.151,.151],
   [.339,.016,.147,.147],
   [.344,.016,.140,.140]
  ],
  collar
 );

 // --------------------------------------------
 // EMERALD HEAD
 // --------------------------------------------

 const head=group(neck,.17,.77,0);

 const headMaterial=mat(0xffffff,.31,{
  metalness:.26,
  vertexColors:true
 });

 duckLoft(
  head,
  [
   [-.218,-.045,.016,.018],
   [-.193,-.034,.112,.121],
   [-.143,-.018,.166,.167],
   [-.075,-.006,.198,.187],
   [ .006, .000,.208,.193],
   [ .084,-.009,.192,.182],
   [ .149,-.021,.166,.157],
   [ .205,-.029,.115,.116],
   [ .237,-.037,.062,.064],
   [ .247,-.038,.008,.008]
  ],
  headMaterial,
  (x,y,z,a)=>{

   const c=new T.Color(0x0b4233);

   c.lerp(
    new T.Color(0x087053),
    clamp(
     .24+
     abs(sin(a))*.73-
     abs(y)*2.3
    )
   );

   c.lerp(
    new T.Color(0x10262a),
    clamp((y-.035)*5.7)
   );

   c.lerp(
    new T.Color(0x10231d),
    clamp((-y-.07)*7)
   );

   c.multiplyScalar(
    .96+rand()*.075
   );

   return c;

  }
 );

 // --------------------------------------------
 // EYES
 // --------------------------------------------

 const eyes=[];

 for(const side of [-1,1]){

  const eye=group(
   head,.083,.045,side*.169
  );

  eye.rotation.y=side*.33;

  eyes.push(eye);

  ball(
   eye,iris,
   0,0,0,
   .034,.031,.017
  );

  ball(
   eye,duckEye,
   .003,.002,side*.006,
   .028,.026,.016
  );

  ball(
   eye,shine,
   .011,.012,side*.018,
   .006,.006,.004
  );

  ball(
   eye,shine,
   -.007,.005,side*.020,
   .0028,.0028,.002
  );

 }

 // --------------------------------------------
 // FLATTENED YELLOW BILL
 // --------------------------------------------

 function duckBill(parent,rows,m){

  const positions=[];
  const indices=[];

  const n=[16,24,36][q];

  for(let i=0;i<rows.length;i++){

   const [x,y,h,w]=rows[i];

   for(let j=0;j<n;j++){

    const a=j*TAU/n;

    positions.push(
     x,
     y+cos(a)*h,
     sin(a)*w
    );

    if(i<rows.length-1){

     const k=i*n+j;
     const next=i*n+(j+1)%n;

     indices.push(
      k,next,k+n,
      next,next+n,k+n
     );

    }

   }

  }

  const g=geo(new T.BufferGeometry());

  g.setAttribute(
   'position',
   new T.Float32BufferAttribute(positions,3)
  );

  g.setIndex(indices);
  g.computeVertexNormals();

  return mesh(parent,g,m);

 }

 const beak=group(head,.115,-.045,0);

 duckBill(
  beak,
  [
   [-.018,.012,.054,.075],
   [ .022,.009,.069,.083],
   [ .061,-.005,.063,.093],
   [ .112,-.025,.049,.102],
   [ .175,-.043,.037,.108],
   [ .235,-.053,.029,.113],
   [ .286,-.057,.025,.112],
   [ .323,-.062,.022,.101],
   [ .349,-.066,.018,.076],
   [ .367,-.068,.013,.039],
   [ .372,-.070,.004,.006]
  ],
  billGold
 );

 // Dark line separating upper and lower bill.

 ball(
  beak,mouth,
  .201,-.078,0,
  .171,.009,.103
 );

 const jaw=group(beak,.012,-.043,0);

 duckBill(
  jaw,
  [
   [.000,.002,.021,.071],
   [.050,-.014,.023,.085],
   [.125,-.029,.019,.099],
   [.202,-.038,.017,.108],
   [.279,-.043,.015,.104],
   [.329,-.043,.013,.071],
   [.352,-.041,.004,.007]
  ],
  billEdge
 );

 // Black nail at tip of bill.

 ball(
  beak,billTip,
  .352,-.065,0,
  .026,.016,.039
 );

 // Nostrils.

 for(const side of [-1,1]){

  const nostril=ball(
   beak,billTip,
   .108,.012,side*.053,
   .021,.006,.011
  );

  nostril.rotation.z=-.24;

 }

 // --------------------------------------------
 // LAYERED WINGS
 // --------------------------------------------

 const wings=[];

 for(const side of [-1,1]){

  const wing=group(body,.224,.243,side*.255);

  wings.push({wing,side});

  const baseWing=ball(
   wing,wingBrown,
   -.38,-.058,side*.081,
   .568,.213,.121
  );

  baseWing.rotation.z=.095;

  const cover=ball(
   wing,wingLight,
   -.271,.007,side*.099,
   .422,.144,.109
  );

  cover.rotation.z=.105;

  // Primary flight feathers.

  const featherCount=[6,10,15][q];

  for(let i=0;i<featherCount;i++){

   const f=i/(featherCount-1);

   const feather=ball(
    wing,
    i%3===0?wingDark:wingBrown,
    -.536-.125*f,
    -.086+.155*f,
    side*(.113+.011*sin(f*PI)),
    .324-.039*f,
    .038+.011*sin(PI*f),
    .032
   );

   feather.rotation.z=
    .075+.125*f;

  }

  // Blue-purple Mallard speculum.

  const stripe=ball(
   wing,speculum,
   -.598,-.120,side*.171,
   .207,.055,.019
  );

  stripe.rotation.z=.121;

  const whiteEdge=ball(
   wing,collar,
   -.614,-.165,side*.164,
   .201,.014,.015
  );

  whiteEdge.rotation.z=.121;

  // Feather coverts.

  const rows=[2,3,4][q];

  for(let row=0;row<rows;row++){

   const count=[5,8,11][q];

   for(let j=0;j<count;j++){

    const f=j/(count-1);

    const x=-.079-.51*f;

    const y=.074-row*.043+
     .045*sin(f*PI);

    const z=side*(
     .144+
     .046*sin(f*PI)-
     .008*abs(row-1)
    );

    const feather=ball(
     wing,
     (j+row)%3===0?
      wingBrown:wingLight,
     x,y,z,
     .099,.034,.021
    );

    feather.rotation.z=
     .11+.10*f;

   }

  }

  bones.push([body,wing]);

 }

 // --------------------------------------------
 // TAIL AND CURLED DRAKE FEATHERS
 // --------------------------------------------

 const tail=group(body,-.85,.105,0);

 const tailBase=ball(
  tail,tailBlack,
  -.068,.028,0,
  .225,.127,.263
 );

 tailBase.rotation.z=-.14;

 for(let i=-3;i<=3;i++){

  const f=i/3;

  const feather=ball(
   tail,
   abs(i)===3?collar:tailBlack,
   -.157,
   .021-.028*abs(f),
   f*.175,
   .196-.024*abs(f),
   .032,
   .052
  );

  feather.rotation.y=f*.26;
  feather.rotation.z=-.11;

 }

 // Characteristic curled Mallard tail.

 for(const side of [-1,1]){

  curve(
   tail,tailBlack,
   [
    [-.065,.068,side*.046],
    [-.190,.112,side*.052],
    [-.239,.192,side*.052],
    [-.203,.249,side*.046],
    [-.137,.248,side*.042],
    [-.124,.208,side*.043]
   ],
   .018
  );

  curve(
   tail,tailBlack,
   [
    [-.096,.058,side*.108],
    [-.224,.094,side*.111],
    [-.272,.151,side*.108],
    [-.258,.207,side*.101],
    [-.218,.219,side*.098]
   ],
   .013
  );

 }

 // --------------------------------------------
 // ORANGE LEGS AND WEBBED FEET
 // --------------------------------------------

 const legs=[];

 for(const side of [-1,1]){

  const hip=group(root,-.101,.565,side*.149);

  const ankle=group(root,-.139,.303,side*.163);

  const foot=group(root,-.074,.047,side*.174);

  const upper=mesh(root,cylinder,orange);

  const lower=mesh(root,cylinder,orange);

  ball(
   ankle,orange,
   0,0,0,.048,.054,.047
  );

  ball(
   foot,orange,
   0,.006,0,.049,.041,.047
  );

  const toes=[
   [.232,-.128],
   [.305,.006],
   [.243,.133]
  ];

  // Webbing between the three forward toes.

  for(let i=0;i<2;i++){

   const a=toes[i];
   const b=toes[i+1];

   const centerX=(a[0]+b[0])*.46;
   const centerZ=(a[1]+b[1])*.5;

   const webGeo=geo(new T.BufferGeometry());

   webGeo.setAttribute(
    'position',
    new T.Float32BufferAttribute([
     .008,-.004,0,
     a[0]*.96,-.022,a[1]*.96,
     centerX,-.029,centerZ,
     b[0]*.96,-.022,b[1]*.96
    ],3)
   );

   webGeo.setIndex([
    0,1,2,
    0,2,3
   ]);

   webGeo.computeVertexNormals();

   mesh(foot,webGeo,webColor);

  }

  // Three forward toes.

  for(const [x,z] of toes){

   rod(
    foot,orangeLight,
    [0,.004,0],
    [x*.55,-.012,z*.55],
    .022,.016
   );

   rod(
    foot,orange,
    [x*.55,-.012,z*.55],
    [x,-.024,z],
    .016,.010
   );

   rod(
    foot,nail,
    [x,-.024,z],
    [x+.025,-.028,z],
    .011,.001
   );

  }

  // Rear toe.

  rod(
   foot,orange,
   [-.011,.011,0],
   [-.081,-.014,side*.027],
   .018,.007
  );

  // Scaled leg detailing.

  const scales=[];

  for(let i=0;i<[3,6,9][q];i++){

   const ring=mesh(
    root,
    geo(
     new T.TorusGeometry(
      .032,.0028,4,12
     )
    ),
    orangeLight
   );

   scales.push(ring);

  }

  legs.push({
   hip,
   ankle,
   knee:ankle,
   foot,
   upper,
   lower,
   scales,
   side,
   phase:side<0?0:.5
  });

  bones.push(
   [body,hip],
   [hip,ankle],
   [ankle,foot]
  );

 }

 bones.push(
  [body,neck],
  [neck,head],
  [head,jaw],
  [body,tail]
 );

 // --------------------------------------------
 // DUCK ANIMATION CONTROLLER
 // --------------------------------------------

 let mode='idle';

 let time=0;
 let elapsed=0;
 let phase=0;
 let velocity=0;

 let running=0;
 let resting=0;
 let feeding=0;
 let looking=0;
 let speaking=0;
 let flapping=0;

 let blinkTime=1;
 let nextBlink=2;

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

  running=ease(
   running,mode==='run'?1:0,4
  );

  resting=ease(
   resting,mode==='rest'?1:0,3.2
  );

  feeding=ease(
   feeding,
   mode==='peck'||mode==='drink'?1:0,
   4
  );

  looking=ease(
   looking,mode==='look'?1:0,3.4
  );

  speaking=ease(
   speaking,mode==='quack'?1:0,6
  );

  flapping=ease(
   flapping,mode==='flap'?1:0,5
  );

  // ------------------------------------------
  // LOCOMOTION
  // ------------------------------------------

  const target=
   mode==='walk'?.73:
   mode==='run'?1.92:0;

  velocity=ease(velocity,target,5);

  const distance=velocity*dt;

  root.translateX(distance);

  const activity=clamp(velocity/.48);

  const stride=.51+.18*running;

  phase=(phase+distance/stride)%1;

  const gait=phase*TAU;

  const waddle=sin(gait)*activity;

  const bob=
   abs(sin(gait))*activity*
   (.029+.026*running);

  // ------------------------------------------
  // BREATHING AND FEEDING
  // ------------------------------------------

  const breathing=.006*sin(t*2.71);

  const drinking=mode==='drink';

  const dip=feeding*(
   drinking?
    .84+.16*sin(t*3.4):
    .52+.48*Math.pow(
     .5+.5*sin(t*6.8),1.5
    )
  );

  body.position.set(
   0,
   .81+
   bob+
   breathing-
   .302*resting-
   .105*dip,
   .054*waddle
  );

  body.rotation.x=
   .113*waddle;

  body.rotation.y=
   .045*waddle;

  body.rotation.z=
   -.106*running-
   .50*dip+
   .045*resting;

  torso.scale.z=
   1+.009*sin(t*2.71);

  breast.scale.x=
   1+.007*sin(t*2.71);

  // ------------------------------------------
  // NATURAL NECK AND HEAD MOVEMENT
  // ------------------------------------------

  neck.rotation.order='YXZ';

  neck.rotation.y=
   .083*sin(t*.87)+
   .72*looking*sin(elapsed*1.37)+
   .98*resting;

  neck.rotation.z=
   .024*sin(t*1.74)-
   .121*running-
   1.36*dip+
   .15*speaking-
   .34*resting;

  neck.position.x=
   .39+
   .032*activity*sin(gait*2);

  head.rotation.order='YXZ';

  head.rotation.y=
   .095*sin(t*.95)+
   .44*looking*sin(elapsed*1.31);

  head.rotation.z=
   -.043+
   .026*sin(t*1.95)+
   .043*activity*sin(gait*2)+
   1.32*dip+
   .135*speaking-
   .122*resting;

  head.rotation.x=
   .024*sin(t*1.54)+
   .102*looking*sin(t*2.13);

  // ------------------------------------------
  // BLINKING
  // ------------------------------------------

  if(t>=nextBlink){

   blinkTime=0;

   nextBlink=t+2+rand()*5;

  }

  blinkTime+=dt;

  const blink=Math.max(
   0,
   1-abs(blinkTime-.078)/.078
  );

  for(const eye of eyes){

   eye.scale.y=Math.max(
    .045,
    (1-.95*blink)*
    (1-.77*resting)
   );

  }

  // ------------------------------------------
  // QUACK / BILL ANIMATION
  // ------------------------------------------

  const quackPulse=
   Math.max(0,sin(t*13));

  jaw.rotation.z=
   -speaking*(.075+.32*quackPulse)-
   feeding*.064*(
    .5+.5*sin(t*8)
   );

  // ------------------------------------------
  // WING FLAPPING
  // ------------------------------------------

  for(const {wing,side} of wings){

   const beat=sin(t*19);

   wing.rotation.x=
    -side*(
     .018*sin(t*2.6)+
     flapping*(1.05+.78*beat)
    );

   wing.rotation.y=
    side*flapping*(
     .82+.24*cos(t*19)
    );

   wing.rotation.z=
    .025*sin(t*1.8)+
    flapping*.31*cos(t*19);

   wing.position.z=
    side*(.255+.063*flapping);

  }

  // ------------------------------------------
  // TAIL MOVEMENT
  // ------------------------------------------

  tail.rotation.y=
   .069*sin(t*2.3)+
   .106*waddle+
   .147*feeding*sin(t*7);

  tail.rotation.z=
   .044*sin(t*2.1)+
   .094*running-
   .148*resting;

  // ------------------------------------------
  // WEBBED FOOT WALK CYCLE
  // ------------------------------------------

  for(const L of legs){

   const side=L.side;

   const a=(phase+L.phase)%1;

   const duty=.63-.16*running;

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

   const px=
    -.073+
    reach+
    .124*resting;

   const py=
    .047+
    lift*(.111+.056*running);

   const pz=
    side*(
     .176+
     .024*lift+
     .033*resting
    );

   L.foot.position.set(px,py,pz);

   L.foot.rotation.z=
    lift*.31-
    .065*activity*sin(gait);

   L.foot.rotation.y=
    -side*.135;

   const hipY=
    body.position.y-.231;

   L.hip.position.set(
    -.115,
    hipY,
    side*.149+body.position.z
   );

   L.ankle.position.set(
    mix(-.153,px,.36)-
    .117*resting+
    .055*lift,
    mix(
     hipY,
     py,
     .54
    )+.035*lift,
    mix(
     L.hip.position.z,
     pz,
     .52
    )
   );

   place(
    L.upper,
    L.hip.position,
    L.ankle.position,
    .046
   );

   place(
    L.lower,
    L.ankle.position,
    L.foot.position,
    .031
   );

   for(let i=0;i<L.scales.length;i++){

    const ring=L.scales[i];

    const f=(i+1)/(L.scales.length+1);

    ring.position.copy(
     L.ankle.position
    ).lerp(
     L.foot.position,f
    );

    direction.subVectors(
     L.foot.position,
     L.ankle.position
    ).normalize();

    ring.quaternion.setFromUnitVectors(
     new V(0,0,1),
     direction
    );

   }

  }

  // Return one-shot actions to idle.

  if(
   (mode==='quack'&&elapsed>2.8)||
   (mode==='flap'&&elapsed>2.6)
  ){

   setAnimation('idle');

  }

 }

 // --------------------------------------------
 // RESOURCE MANAGEMENT
 // --------------------------------------------

 function dispose(){

  root.removeFromParent();

  geometries.forEach(g=>g.dispose());

  materials.forEach(m=>m.dispose());

  geometries.clear();
  materials.clear();

 }

 function getBounds(){

  return new T.Box3().setFromObject(root);

 }

 update(0);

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

// ============================================
// END OF MALLARD DUCK
// ============================================

// ============================================================
// ASSET 006 — YELLOW LABRADOR RETRIEVER
// animal_dog_01
// ============================================================

if(type==='dog'){

 root.name='animal_dog_01';

 // ==========================================================
 // MATERIALS
 // ==========================================================

 const coat=mat(0xe4c49e,.89);

 const coatLight=mat(0xf0dbc0,.92);

 const coatCream=mat(0xf3e4cf,.94);

 const coatDark=mat(0xc6986c,.88);

 const earColor=mat(0xc68f60,.86);

 const earInner=mat(0xb9795e,.83);

 const muzzleColor=mat(0xe9d8c3,.87);

 const muzzleDark=mat(0xc6ae96,.86);

 const lipColor=mat(0x513933,.63);

 const noseColor=mat(0x945b54,.42);

 const nostrilColor=mat(0x321f1c,.53);

 const irisColor=mat(0x49291a,.22);

 const pupilColor=mat(0x100c0a,.13);

 const eyeRim=mat(0x523932,.57);

 const tongueColor=mat(0xcf7776,.58);

 const toothColor=mat(0xfff4db,.43);

 const collarRed=mat(0x92222a,.57);

 const collarEdge=mat(0x651921,.57);

 const metal=mat(0xb8a47a,.27,{
  metalness:.75
 });

 const clawColor=mat(0x9b826e,.67);

 // ==========================================================
 // FINE COAT TEXTURE
 // ==========================================================

 const coatTexture=makeCanvas(
  [128,256,512][q],
  [128,256,512][q],
  (ctx,w,h)=>{

   ctx.fillStyle='#bdbdbd';
   ctx.fillRect(0,0,w,h);

   for(let i=0;i<w*h*.42;i++){

    const x=rand()*w;
    const y=rand()*h;

    const shade=Math.floor(
     118+rand()*120
    );

    ctx.strokeStyle=
     `rgba(${shade},${shade},${shade},.52)`;

    ctx.beginPath();

    ctx.moveTo(x,y);

    ctx.lineTo(
     x+1+rand()*3,
     y+(rand()-.5)*1.5
    );

    ctx.stroke();

   }

  }
 );

 coatTexture.wrapS=T.RepeatWrapping;
 coatTexture.wrapT=T.RepeatWrapping;

 coatTexture.repeat.set(5,5);

 coatTexture.colorSpace=T.NoColorSpace;

 for(const material of [
  coat,
  coatLight,
  coatCream,
  coatDark,
  earColor,
  muzzleColor
 ]){

  material.bumpMap=coatTexture;
  material.bumpScale=.0013;

 }

 // ==========================================================
 // ANATOMICAL LOFT BUILDER
 //
 // Rows:
 // [axial position, center height, radius Y, radius Z]
 // ==========================================================

 function dogLoft(
  parent,
  rows,
  material,
  painter=null,
  axis='x'
 ){

  const positions=[];
  const colors=[];
  const indices=[];
  const uv=[];

  const segments=[16,26,40][q];

  const steps=
   (rows.length-1)*[2,3,5][q];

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

  for(let i=0;i<=steps;i++){

   const row=sample(i/steps);

   const [x,y,ry,rz]=row;

   for(let j=0;j<=segments;j++){

    const a=TAU*j/segments;

    const h=
     y+cos(a)*max(.001,ry);

    const w=
     sin(a)*max(.001,rz);

    let px=x;
    let py=h;
    let pz=w;

    if(axis==='y'){

     px=h;
     py=x;

    }

    positions.push(px,py,pz);

    uv.push(
     i/steps,
     j/segments
    );

    if(painter){

     const c=painter(
      px,py,pz,a
     );

     colors.push(c.r,c.g,c.b);

    }

    if(i<steps&&j<segments){

     const k=i*(segments+1)+j;

     const next=k+segments+1;

     if(axis==='x'){

      indices.push(
       k,k+1,next,
       k+1,next+1,next
      );

     }else{

      indices.push(
       k,next,k+1,
       k+1,next,next+1
      );

     }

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

  if(painter){

   g.setAttribute(
    'color',
    new T.Float32BufferAttribute(
     colors,3
    )
   );

   material.vertexColors=true;

  }

  g.setIndex(indices);

  g.computeVertexNormals();

  return mesh(parent,g,material);

 }

 // ==========================================================
 // NATURAL COAT COLOUR
 // ==========================================================

 const paintedCoat=mat(0xffffff,.91,{
  vertexColors:true,
  bumpMap:coatTexture,
  bumpScale:.0014
 });

 function coatPaint(x,y,z,a){

  const c=new T.Color(0xe3c19b);

  // Darker golden back.

  c.lerp(
   new T.Color(0xd6aa7f),
   clamp((y+.02)*2.15)*.66
  );

  // Cream underside.

  c.lerp(
   new T.Color(0xf3e2ca),
   clamp((-y+.015)*2.66)
  );

  // Lighter chest.

  c.lerp(
   new T.Color(0xedd7b9),
   clamp((x-.24)*2.2)*.61
  );

  // Small natural colour variations.

  const grain=
   .978+
   rand()*.043+
   .013*sin(x*21+y*24+z*14);

  c.multiplyScalar(grain);

  return c;

 }

 // ==========================================================
 // MAIN BODY
 // ==========================================================

 const body=group(root,0,1.025,0);

 const torso=dogLoft(
  body,
  [
   [-.910,.026,.015,.012],
   [-.875,.022,.153,.143],
   [-.792,.018,.282,.247],
   [-.677,.014,.353,.301],
   [-.534,.012,.363,.314],
   [-.392,.014,.333,.289],
   [-.247,.012,.315,.277],
   [-.089,.002,.345,.307],
   [ .084,-.012,.387,.341],
   [ .248,-.019,.413,.355],
   [ .406,-.011,.419,.347],
   [ .548,.017,.403,.317],
   [ .663,.041,.342,.272],
   [ .744,.079,.249,.202],
   [ .791,.121,.122,.118],
   [ .809,.145,.009,.009]
  ],
  paintedCoat,
  coatPaint
 );

 // Rounded chest and brisket.

 const chest=dogLoft(
  body,
  [
   [-.443,.423,.012,.013],
   [-.401,.450,.148,.152],
   [-.309,.478,.225,.226],
   [-.176,.505,.264,.266],
   [-.024,.533,.266,.277],
   [ .122,.541,.246,.255],
   [ .244,.537,.213,.221],
   [ .336,.534,.167,.176],
   [ .379,.526,.103,.121]
  ],
  coatLight,
  null,
  'y'
 );

 // ==========================================================
 // NECK
 // ==========================================================

 const neck=group(
  body,.435,.121,0
 );

 const neckMesh=dogLoft(
  neck,
  [
   [-.124,.000,.172,.193],
   [-.032,-.008,.278,.269],
   [ .081,-.008,.302,.273],
   [ .207,-.012,.281,.251],
   [ .333,-.014,.247,.223],
   [ .446,-.013,.216,.203],
   [ .539,-.008,.204,.193],
   [ .626,.000,.189,.181],
   [ .699,.007,.133,.142],
   [ .737,.011,.021,.022]
  ],
  paintedCoat,
  (x,y,z)=>{

   const c=new T.Color(
    0xe2bf96
   );

   c.lerp(
    new T.Color(0xf3e1c9),
    clamp(-y*3.4+.28)
   );

   c.multiplyScalar(
    .978+rand()*.041
   );

   return c;

  }
 );

 // ==========================================================
 // RED COLLAR
 // ==========================================================

 const collar=group(
  neck,.377,-.014,0
 );

 function collarBand(radius,length,material){

  const band=mesh(
   collar,
   geo(
    new T.CylinderGeometry(
     radius,
     radius+.008,
     length,
     [20,32,48][q],
     1,
     true
    )
   ),
   material
  );

  band.rotation.z=-PI/2;

  band.scale.x=1.055;

  return band;

 }

 const mainCollar=collarBand(
  .239,.062,collarRed
 );

 const collarFront=collarBand(
  .242,.009,collarEdge
 );

 collarFront.position.x=.030;

 const collarRear=collarBand(
  .248,.009,collarEdge
 );

 collarRear.position.x=-.030;

 // Metallic collar ring.

 const tagRing=mesh(
  collar,
  geo(
   new T.TorusGeometry(
    .026,.0045,8,20
   )
  ),
  metal
 );

 tagRing.position.set(
  .004,-.245,0
 );

 const tag=ball(
  collar,metal,
  .013,-.286,0,
  .025,.036,.009
 );

 // ==========================================================
 // LABRADOR HEAD
 // ==========================================================

 const head=group(
  neck,.641,.028,0
 );

 const faceMaterial=mat(
  0xffffff,.87,{
   vertexColors:true,
   bumpMap:coatTexture,
   bumpScale:.001
  }
 );

 dogLoft(
  head,
  [
   [-.246,.012,.009,.009],
   [-.222,.022,.125,.143],
   [-.161,.025,.202,.211],
   [-.073,.026,.243,.246],
   [ .023,.024,.254,.255],
   [ .104,.017,.232,.229],
   [ .174,.004,.193,.196],
   [ .231,-.017,.151,.166],
   [ .273,-.028,.112,.139],
   [ .305,-.037,.068,.096],
   [ .320,-.039,.010,.010]
  ],
  faceMaterial,
  (x,y,z)=>{

   const c=new T.Color(0xe5c39c);

   c.lerp(
    new T.Color(0xf1ddc2),
    clamp(-y*3+.24)
   );

   c.lerp(
    new T.Color(0xd2a477),
    clamp(y*3)*.49
   );

   c.multiplyScalar(
    .97+rand()*.055
   );

   return c;

  }
 );

 // ==========================================================
 // MUZZLE
 // ==========================================================

 dogLoft(
  head,
  [
   [.105,-.050,.087,.124],
   [.151,-.055,.122,.156],
   [.221,-.059,.132,.162],
   [.297,-.061,.118,.145],
   [.365,-.058,.104,.134],
   [.423,-.052,.090,.122],
   [.462,-.048,.067,.102],
   [.477,-.046,.026,.067]
  ],
  muzzleColor
 );

 for(const side of [-1,1]){

  // Soft cheek and muzzle pads.

  ball(
   head,muzzleColor,
   .320,-.092,side*.075,
   .139,.094,.096
  );

  // Natural whisker spots.

  for(let i=0;i<9;i++){

   const row=Math.floor(i/3);
   const col=i%3;

   const x=.315+col*.028;

   const y=-.069-row*.023;

   const z=side*(
    .160-
    .009*col-
    .004*row
   );

   ball(
    head,muzzleDark,
    x,y,z,
    .005,.004,.004
   );

  }

  // Thin whiskers.

  if(q>0){

   for(let i=0;i<4;i++){

    const y=-.078-i*.019;

    curve(
     head,coatCream,
     [
      [.346,y,side*.139],
      [.365,y+.002,side*.174],
      [.382,y+.007,side*.205],
      [.390,y+.013,side*.235]
     ],
     .0011
    );

   }

  }

 }

 // ==========================================================
 // NOSE AND NOSTRILS
 // ==========================================================

 const dogNose=group(
  head,.455,-.021,0
 );

 ball(
  dogNose,noseColor,
  0,0,0,
  .062,.060,.105
 );

 for(const side of [-1,1]){

  const nostril=ball(
   dogNose,nostrilColor,
   .047,.008,side*.048,
   .017,.022,.023
  );

  nostril.rotation.x=
   side*.31;

  ball(
   dogNose,noseColor,
   .017,-.012,side*.071,
   .035,.032,.032
  );

 }

 // Nose centre line.

 curve(
  dogNose,nostrilColor,
  [
   [.058,.013,0],
   [.061,-.009,0],
   [.054,-.034,0],
   [.042,-.053,0]
  ],
  .0031
 );

 // ==========================================================
 // MOUTH AND ANIMATED JAW
 // ==========================================================

 const jaw=group(
  head,.112,-.130,0
 );

 ball(
  jaw,lipColor,
  .164,-.015,0,
  .186,.033,.126
 );

 ball(
  jaw,coatLight,
  .152,-.054,0,
  .175,.062,.121
 );

 ball(
  jaw,muzzleColor,
  .263,-.044,0,
  .080,.046,.097
 );

 const tongue=ball(
  jaw,tongueColor,
  .234,.006,0,
  .105,.021,.071
 );

 tongue.visible=false;

 for(const side of [-1,1]){

  curve(
   head,lipColor,
   [
    [.434,-.116,side*.084],
    [.373,-.142,side*.117],
    [.294,-.146,side*.144],
    [.214,-.125,side*.151],
    [.184,-.102,side*.153]
   ],
   .006
  );

 }

 // ==========================================================
 // EXPRESSIVE EYES
 // ==========================================================

 const eyes=[];

 for(const side of [-1,1]){

  const eye=group(
   head,.174,.067,side*.166
  );

  eye.rotation.y=-side*.65;

  eyes.push(eye);

  ball(
   eye,eyeRim,
   0,0,0,
   .034,.040,.049
  );

  ball(
   eye,irisColor,
   .009,0,0,
   .032,.034,.040
  );

  ball(
   eye,pupilColor,
   .027,.001,0,
   .019,.027,.029
  );

  ball(
   eye,shine,
   .044,.014,side*.009,
   .006,.007,.007
  );

  ball(
   eye,shine,
   .044,-.008,-side*.009,
   .0025,.003,.003
  );

  // Subtle brow ridge.

  const brow=ball(
   head,coatDark,
   .143,.112,side*.169,
   .063,.024,.037
  );

  brow.rotation.z=-.19;

 }

 // ==========================================================
 // FLOPPY LABRADOR EARS
 // ==========================================================

 const ears=[];

 for(const side of [-1,1]){

  const ear=group(
   head,-.093,.136,side*.190
  );

  const earSurface=dogLoft(
   ear,
   [
    [-.410,.019,.011,.008],
    [-.385,.019,.062,.022],
    [-.339,.005,.100,.030],
    [-.268,-.014,.126,.038],
    [-.184,-.021,.137,.043],
    [-.101,-.018,.130,.046],
    [-.029,-.007,.109,.047],
    [ .018,.002,.074,.034],
    [ .042,.005,.016,.014]
   ],
   earColor,
   null,
   'y'
  );

  const innerEar=ball(
   ear,earInner,
   -.006,-.185,-side*.025,
   .088,.145,.020
  );

  ears.push({
   ear,
   side
  });

  bones.push([head,ear]);

 }

 // ==========================================================
 // ANATOMICAL LEGS
 // ==========================================================

 const legs=[];

 function limb(parent,material,r1,r2){

  const geometry=geo(
   new T.CylinderGeometry(
    r2,
    r1,
    1,
    [10,16,22][q]
   )
  );

  return mesh(
   parent,
   geometry,
   material
  );

 }

 function positionLimb(object,a,b){

  direction.subVectors(b,a);

  object.position.copy(a).lerp(b,.5);

  object.scale.y=max(
   .001,
   direction.length()
  );

  object.quaternion.setFromUnitVectors(
   unitY,
   direction.normalize()
  );

 }

 for(const front of [true,false]){

  for(const side of [-1,1]){

   const x=front?.505:-.596;

   const z=side*(front?.225:.229);

   const hip=group(root,x,1,z);

   const knee=group(root);

   const ankle=group(root);

   const foot=group(root);

   // Upper leg.

   const upper=limb(
    root,
    coat,
    front?.136:.175,
    front?.086:.117
   );

   // Lower leg.

   const lower=limb(
    root,
    coatLight,
    front?.086:.110,
    front?.058:.065
   );

   // Wrist or hock.

   const pastern=limb(
    root,
    coatLight,
    front?.058:.066,
    front?.056:.058
   );

   const muscle=ball(
    root,coat,
    0,0,0,
    front?.155:.211,
    front?.276:.285,
    front?.135:.164
   );

   ball(
    knee,coatLight,
    0,0,0,
    front?.088:.118,
    front?.099:.123,
    front?.083:.104
   );

   ball(
    ankle,coatLight,
    0,0,0,
    .067,.073,.061
   );

   // Paw.

   ball(
    foot,coatCream,
    .034,.008,0,
    .127,.072,.091
   );

   // Four individual toes.

   for(let i=0;i<4;i++){

    const toeZ=(i-1.5)*.041;

    const toeX=
     .106+
     .017*(1-abs(i-1.5)/1.5);

    ball(
     foot,coatCream,
     toeX,-.009,toeZ,
     .055,.052,.033
    );

    ball(
     foot,clawColor,
     toeX+.043,-.026,toeZ,
     .017,.012,.012
    );

   }

   const phase=front?
    (side<0?0:.5):
    (side<0?.75:.25);

   legs.push({
    front,
    side,
    x,
    z,
    hip,
    knee,
    ankle,
    foot,
    upper,
    lower,
    pastern,
    muscle,
    phase
   });

   bones.push(
    [body,hip],
    [hip,knee],
    [knee,ankle],
    [ankle,foot]
   );

  }

 }

 // ==========================================================
 // THICK TAPERED LABRADOR TAIL
 // ==========================================================

 const tail=group(
  body,-.792,.138,0
 );

 const tailJoints=[];

 const tailCount=[10,15,21][q];

 const tailPoints=[];

 for(let i=0;i<=tailCount;i++){

  const f=i/tailCount;

  const joint=group(tail);

  const r=.084*(1-f*.78);

  const tip=ball(
   joint,
   f>.76?coatLight:coat,
   0,0,0,
   r,r,r
  );

  const segment=i<tailCount?
   limb(
    tail,
    f>.76?coatLight:coat,
    r,
    .084*(1-(i+1)/tailCount*.78)
   ):null;

  tailJoints.push({
   joint,
   segment
  });

  tailPoints.push(new V());

  if(i>0){

   bones.push([
    tailJoints[i-1].joint,
    joint
   ]);

  }

 }

 bones.push(
  [body,neck],
  [neck,head],
  [head,jaw],
  [body,tail],
  [tail,tailJoints[0].joint]
 );

 // ==========================================================
 // PROCEDURAL ANIMATION CONTROLLER
 // ==========================================================

 let mode='idle';

 let time=0;
 let elapsed=0;
 let phase=0;
 let velocity=0;

 let sitting=0;
 let sleeping=0;
 let running=0;
 let sniffing=0;
 let barking=0;
 let wagging=0;
 let looking=0;

 let nextBlink=2.4;
 let blinkTime=1;

 const hipLocal=new V();

 const aimDirection=new V();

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
  // Smooth animation transitions
  // --------------------------------------------------------

  sitting=ease(
   sitting,mode==='sit'?1:0,3.4
  );

  sleeping=ease(
   sleeping,mode==='sleep'?1:0,2.8
  );

  running=ease(
   running,mode==='run'?1:0,4.2
  );

  sniffing=ease(
   sniffing,mode==='sniff'?1:0,3.7
  );

  barking=ease(
   barking,mode==='bark'?1:0,6
  );

  wagging=ease(
   wagging,mode==='wag'?1:0,4.9
  );

  looking=ease(
   looking,mode==='look'?1:0,3.9
  );

  // --------------------------------------------------------
  // Locomotion
  // --------------------------------------------------------

  const target=
   mode==='walk'?1.24:
   mode==='run'?3.56:0;

  velocity=ease(
   velocity,target,4.8
  );

  const distance=velocity*dt;

  root.translateX(distance);

  const stride=
   1.18+.52*running;

  phase=(phase+distance/stride)%1;

  const activity=clamp(
   velocity/.75
  );

  const gait=phase*TAU;

  const bob=
   activity*(
    .022+.058*running
   )*abs(sin(gait));

  const sway=
   activity*.026*sin(gait);

  const breathing=
   .007*sin(t*2.55);

  const barkPulse=
   max(0,sin(t*10.5));

  // --------------------------------------------------------
  // Body movement
  // --------------------------------------------------------

  body.position.set(
   -.076*sitting,
   1.025+
   bob+
   breathing-
   .278*sitting-
   .586*sleeping-
   .145*sniffing,
   sway
  );

  body.rotation.z=
   .466*sitting-
   .219*sniffing-
   .048*running+
   .026*running*sin(gait*2)+
   .024*barking*barkPulse;

  body.rotation.x=
   .027*activity*sin(gait);

  torso.scale.z=
   1+.012*sin(t*2.55);

  torso.scale.y=
   1+.004*sin(t*2.55);

  chest.scale.z=
   1+.009*sin(t*2.55);

  // --------------------------------------------------------
  // Neck
  // --------------------------------------------------------

  neck.rotation.order='YXZ';

  neck.rotation.z=
   .996+
   .018*sin(t*1.74)-
   .442*sitting-
   1.777*sniffing-
   .762*sleeping-
   .265*running+
   .142*barking*barkPulse+
   .031*activity*sin(gait*2);

  neck.rotation.y=
   .074*sin(t*.81)+
   .345*looking*sin(elapsed*1.13)+
   .089*sniffing*sin(t*3.7)+
   .69*sleeping;

  // --------------------------------------------------------
  // Head
  // --------------------------------------------------------

  head.rotation.order='YXZ';

  head.rotation.z=
   -.989+
   .028*sin(t*1.43)+
   .24*running+
   .616*sleeping+
   1.399*sniffing+
   .124*barking*barkPulse+
   .026*sniffing*sin(t*7);

  head.rotation.y=
   .094*sin(t*.91)+
   .463*looking*sin(elapsed*1.15);

  head.rotation.x=
   .022*sin(t*1.3)+
   .224*looking*sin(elapsed*1.83);

  head.position.y=
   .028-.153*sleeping;

  // --------------------------------------------------------
  // Blinking
  // --------------------------------------------------------

  if(t>=nextBlink){

   blinkTime=0;

   nextBlink=
    t+2.1+rand()*4.8;

  }

  blinkTime+=dt;

  const blink=max(
   0,
   1-abs(blinkTime-.086)/.086
  );

  for(const eye of eyes){

   eye.scale.y=max(
    .036,
    (1-.961*blink)*
    (1-.978*sleeping)
   );

  }

  // --------------------------------------------------------
  // Floppy ears and secondary motion
  // --------------------------------------------------------

  for(const {ear,side} of ears){

   ear.rotation.x=
    -side*(
     .315+
     .048*sin(t*1.9+side)+
     .115*activity*sin(gait*2+side)+
     .123*running+
     .105*looking
    );

   ear.rotation.z=
    -.084+
    .048*sin(t*1.52+side)+
    .175*running*sin(gait*2-.7)+
    .067*barking*barkPulse;

   ear.rotation.y=
    side*.091;

  }

  // --------------------------------------------------------
  // Mouth, barking and panting
  // --------------------------------------------------------

  const pant=
   running*.137*
   (.84+.16*sin(t*9));

  jaw.rotation.z=
   -pant-
   barking*(.076+.435*barkPulse);

  tongue.visible=
   barking>.18||running>.28;

  tongue.position.x=
   .234+
   .041*running+
   .019*barking*barkPulse;

  // Collar tag secondary movement.

  tag.rotation.z=
   .092*sin(t*2.8)+
   .237*activity*sin(gait*2);

  // --------------------------------------------------------
  // Tail
  // --------------------------------------------------------

  const tailAmplitude=
   .081+
   .152*activity+
   .502*wagging+
   .116*barking;

  const tailFrequency=
   2.2+
   3.1*activity+
   7.1*wagging;

  for(let i=0;i<=tailCount;i++){

   const f=i/tailCount;

   const relaxed=max(
    sitting,sleeping
   );

   const swing=
    sin(t*tailFrequency-f*1.1)*
    tailAmplitude;

   const x=
    -.445*f-
    .118*sin(f*PI);

   const y=
    -.763*f+
    .166*f*f+
    .412*wagging*f+
    .216*running*f+
    .031*sin(t*1.9-f)*f;

   const z=
    swing*f*f;

   const point=tailPoints[i];

   point.set(
    mix(
     x,
     -.47*f,
     relaxed
    ),
    mix(
     y,
     -.095*f,
     relaxed
    ),
    mix(
     z,
     .402*sin(f*1.88),
     relaxed
    )
   );

   tailJoints[i].joint.position.copy(
    point
   );

  }

  for(let i=0;i<tailCount;i++){

   positionLimb(
    tailJoints[i].segment,
    tailPoints[i],
    tailPoints[i+1]
   );

  }

  // --------------------------------------------------------
  // Leg articulation
  // --------------------------------------------------------

  for(const L of legs){

   const {
    front,side,x,z
   }=L;

   // Walk transitions into a paired running gait.

   const runOffset=front?
    (side<0?.04:.16):
    (side<0?.55:.67);

   const offset=mix(
    L.phase,
    runOffset,
    running
   );

   const a=(phase+offset)%1;

   const duty=.63-.23*running;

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

   let px=x+reach;

   let py=
    .065+
    lift*(.163+.131*running);

   let pz=z;

   // Sitting pose.

   px+=sitting*(
    front?.013:.391
   );

   pz+=side*sitting*(
    front?.014:.066
   );

   // Sleeping pose.

   px=mix(
    px,
    front?.793:-.241,
    sleeping
   );

   pz+=side*.036*sleeping;

   // Nose-to-ground stance.

   px+=sniffing*(
    front?.097:-.062
   );

   L.foot.position.set(
    px,py,pz
   );

   L.foot.rotation.z=
    .239*lift;

   L.foot.rotation.y=
    -side*.047;

   // Body-relative shoulder and hip attachment.

   hipLocal.set(
    x,
    front?.035:.016,
    z
   );

   hipLocal.applyQuaternion(
    body.quaternion
   );

   hipLocal.add(body.position);

   L.hip.position.copy(
    hipLocal
   );

   const hx=hipLocal.x;
   const hy=hipLocal.y;
   const hz=hipLocal.z;

   // Knee or elbow.

   let kx=
    mix(hx,px,.405)+
    (front?-.081:.119);

   let ky=
    mix(hy,py,.444);

   let kz=
    mix(hz,pz,.43);

   // Ankle or hock.

   let ax=
    mix(hx,px,.762)+
    (front?-.018:-.089);

   let ay=
    mix(hy,py,.767);

   let az=
    mix(hz,pz,.79);

   // Swing phase.

   kx+=lift*(
    front?.151:-.047
   );

   ky+=lift*.127;

   ax+=lift*(
    front?-.058:-.164
   );

   ay+=lift*.067;

   // Hind limbs fold when sitting.

   if(!front){

    kx=mix(
     kx,-.207,sitting
    );

    ky=mix(
     ky,.379,sitting
    );

    ax=mix(
     ax,-.557,sitting
    );

    ay=mix(
     ay,.133,sitting
    );

   }

   // Fold limbs during sleeping.

   kx=mix(
    kx,
    front?.334:-.322,
    sleeping
   );

   ky=mix(
    ky,.156,sleeping
   );

   ax=mix(
    ax,
    front?.552:-.541,
    sleeping
   );

   ay=mix(
    ay,.103,sleeping
   );

   L.knee.position.set(
    kx,max(.111,ky),kz
   );

   L.ankle.position.set(
    ax,max(.077,ay),az
   );

   positionLimb(
    L.upper,
    L.hip.position,
    L.knee.position
   );

   positionLimb(
    L.lower,
    L.knee.position,
    L.ankle.position
   );

   positionLimb(
    L.pastern,
    L.ankle.position,
    L.foot.position
   );

   // Rounded shoulder and thigh muscles.

   L.muscle.position.copy(
    L.hip.position
   ).lerp(
    L.knee.position,.31
   );

   aimDirection.subVectors(
    L.knee.position,
    L.hip.position
   );

   const muscleLength=
    aimDirection.length();

   L.muscle.scale.y=max(
    .109,
    muscleLength*.638
   );

   L.muscle.quaternion.setFromUnitVectors(
    unitY,
    aimDirection.normalize()
   );

  }

  // --------------------------------------------------------
  // One-shot animation completion
  // --------------------------------------------------------

  if(
   (mode==='bark'&&elapsed>2.8)||
   (mode==='wag'&&elapsed>5.2)
  ){

   setAnimation('idle');

  }

 }

 // ==========================================================
 // RESOURCE MANAGEMENT
 // ==========================================================

 function dispose(){

  root.removeFromParent();

  geometries.forEach(
   g=>g.dispose()
  );

  materials.forEach(
   m=>m.dispose()
  );

  coatTexture.dispose();

  geometries.clear();
  materials.clear();

 }

 function getBounds(){

  return new T.Box3().setFromObject(
   root
  );

 }

 // Initial pose.

 update(0);

 // ==========================================================
 // PUBLIC MODEL API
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
// END OF LABRADOR RETRIEVER
// ============================================================

 const baseY=cow?1.13:rooster?.94:.77;

 const body=group(root,0,baseY,0);

 let neck,head,jaw,torso,tail;

 const eyes=[];
 const ears=[];
 const wings=[];
 const legs=[];
 const tailParts=[];

 // ============================================
 // ASSET 001 is provided by original CowKit above.

  // ASSET 002 — DESHI ROOSTER
 // ============================================

 if(rooster){

  root.name='animal_rooster_01';

  torso=ball(
   body,dark,
   -.04,.01,0,
   .57,.4,.316
  );

  torso.rotation.z=.23;

  ball(
   body,green,
   .23,.11,0,
   .34,.36,.29
  );

  ball(
   body,copper,
   -.23,.19,0,
   .37,.207,.26
  );

  neck=group(body,.3,.23,0);

  const neckCore=ball(
   neck,copper,
   .17,.28,0,
   .208,.41,.194
  );

  neckCore.rotation.z=-.46;

  head=group(neck,.363,.588,0);

  ball(
   head,red,
   0,0,0,
   .164,.154,.135
  );

  ball(
   head,brown,
   -.075,.013,0,
   .122,.145,.134
  );

  ball(
   head,red,
   -.02,.145,0,
   .218,.08,.042
  );

  for(let i=0;i<6;i++){

   const x=-.19+i*.065;

   const h=.095+.117*sin(PI*i/5);

   rod(
    head,red,
    [x,.145,0],
    [x-.025,.145+h,0],
    .053,.004
   );
  }

  for(const side of [-1,1]){

   ball(
    head,red,
    .09,-.154,side*.039,
    .064,.117,.032
   );
  }

  rod(
   head,yellow,
   [.112,-.004,0],
   [.289,-.031,0],
   .064,.004
  );

  jaw=group(head,.11,-.043,0);

  rod(
   jaw,yellow,
   [0,0,0],[.155,-.004,0],
   .042,.004
  );

  // Curved layered feather geometry.

  function feather(parent,a,b,c,d,width,m,axis='xy'){

   const path=new T.CubicBezierCurve3(
    new V(...a),new V(...b),
    new V(...c),new V(...d)
   );

   const positions=[];
   const indices=[];

   const n=[7,12,18][q];

   for(let i=0;i<=n;i++){

    const t=i/n;

    const p=path.getPoint(t);
    const dir=path.getTangent(t);

    const side=axis==='xy'?
     new V(-dir.y,dir.x,0).normalize():
     new V(0,0,1);

    const w=width*Math.pow(
     max(0,sin(PI*t)),.61
    );

    for(let j=-1;j<=1;j++){

     const point=p.clone().addScaledVector(
      side,w*j
     );

     if(j===0)point.z+=.006;

     positions.push(
      point.x,point.y,point.z
     );
    }

    if(i<n){

     const k=i*3;

     indices.push(
      k,k+3,k+1,
      k+1,k+3,k+4,
      k+1,k+4,k+2,
      k+2,k+4,k+5
     );
    }
   }

   const g=geo(new T.BufferGeometry());

   g.setAttribute(
    'position',
    new T.Float32BufferAttribute(positions,3)
   );

   g.setIndex(indices);
   g.computeVertexNormals();

   m.side=T.DoubleSide;

   return mesh(parent,g,m);
  }

  const gold=mat(0xe87c1e,.62);
  const goldDark=mat(0x94340f,.63);

  const featherGreen=mat(
   0x244b3e,.35,{metalness:.22}
  );

  const featherBlack=mat(
   0x132322,.41,{metalness:.16}
  );

  const count=[18,32,52][q];

  for(let i=0;i<count;i++){

   const a=TAU*i/count;

   const x=.25+cos(a)*.123;
   const z=sin(a)*.15;
   const y=.47+rand()*.11;
   const length=.32+rand()*.25;

   feather(
    neck,
    [x,y,z],
    [x-.05,y-.13,z*1.1],
    [x-.15,y-length*.7,z*1.33],
    [x-.22,y-length,z*1.51],
    .041,
    i%3?gold:goldDark,
    abs(sin(a))>.5?'xy':'z'
   );
  }

  for(const side of [-1,1]){

   const wing=group(
    body,.15,.24,side*.211
   );

   wings.push({wing,side});

   ball(
    wing,brown,
    -.18,-.08,side*.053,
    .35,.22,.125
   ).rotation.z=.19;

   for(let i=0;i<[6,10,15][q];i++){

    const f=i/[6,10,15][q];

    feather(
     wing,
     [-.02-f*.17,-.03,side*.13],
     [-.16-f*.19,-.08,side*.19],
     [-.34-f*.22,-.21,side*.17],
     [-.435-f*.28,-.34-f*.096,side*.09],
     .068,
     i%3?featherGreen:featherBlack
    );

    feather(
     wing,
     [-.04-f*.19,-.19,side*.14],
     [-.18-f*.19,-.23,side*.17],
     [-.34-f*.2,-.31,side*.15],
     [-.45-f*.2,-.405,side*.08],
     .05,
     i%2?copper:goldDark
    );

    feather(
     body,
     [-.11-f*.33,.34,side*.14],
     [-.22-f*.32,.32,side*.22],
     [-.36-f*.3,.12,side*.27],
     [-.42-f*.28,-.12,side*.23],
     .041,
     i%3?gold:copper
    );
   }
  }

  tail=group(body,-.425,.26,0);

  ball(
   tail,dark,
   -.09,.09,0,
   .232,.19,.204
  );

  for(const side of [-1,1]){

   const n=[7,12,17][q];

   for(let i=0;i<n;i++){

    const f=i/(n-1);
    const length=.67+.4*(1-f);
    const rise=.44+.55*(1-f);
    const z=side*(.03+.14*f);

    feather(
     tail,
     [0,.02,z],
     [-.24,rise*.66,z+side*.085],
     [-length*.73,rise,z+side*.16],
     [-length,.48-.66*f,z+side*.057],
     .065+rand()*.047,
     i%3?featherGreen:featherBlack
    );
   }
  }
 }

 // ============================================
 // ASSETS 003 AND 004 — CATS
 // ============================================

 if(cat){

  root.name=persian?
   'animal_cat_01':'animal_cat_02';

  if(persian){

   torso=ball(
    body,white,
    -.04,0,0,
    .75,.421,.372
   );

   fur(
    body,-.04,0,0,
    .744,.417,.369,
    16000,.065
   );

   ball(
    body,cream,
    -.46,.01,0,
    .373,.428,.374
   );

   fur(
    body,-.46,.01,0,
    .37,.425,.37,
    5500,.062
   );

  }else{

   torso=painted(
    body,-.04,0,0,
    .724,.357,.297,'catBody'
   );

   ball(
    body,white,
    -.02,-.1,0,
    .546,.221,.259
   );
  }

  ball(
   body,white,
   .435,.062,0,
   persian?.355:.291,
   persian?.423:.353,
   persian?.354:.279
  );

  neck=group(body,.55,.194,0);

  ball(
   neck,white,
   .055,.01,0,
   persian?.33:.25,
   persian?.38:.318,
   persian?.34:.246
  );

  if(persian){

   fur(
    neck,.055,.01,0,
    .328,.377,.338,
    6500,.078
   );
  }

  head=group(neck,.185,.237,0);

  if(persian){

   ball(
    head,white,
    0,0,0,
    .324,.307,.347
   );

   fur(
    head,0,0,0,
    .322,.305,.345,
    7600,.04
   );

  }else{

   painted(
    head,0,0,0,
    .289,.278,.302,'catHead'
   );

   ball(
    head,white,
    .09,-.082,0,
    .223,.184,.239
   );
  }

  for(const side of [-1,1]){

   const ear=group(
    head,-.049,
    persian?.192:.174,
    side*(persian?.218:.19)
   );

   ears.push({ear,side});

   const h=persian?.24:.34;
   const r=persian?.123:.135;

   const earOuter=mesh(
    ear,
    geo(new T.ConeGeometry(r,h,20)),
    white
   );

   earOuter.position.y=h*.37;
   earOuter.scale.x=.54;

   const earInner=mesh(
    ear,
    geo(new T.ConeGeometry(
     r*.72,h*.76,18
    )),
    pink
   );

   earInner.position.set(
    .042,h*.36,0
   );

   earInner.scale.x=.24;

   if(persian){

    ball(
     head,white,
     .095,-.065,side*.21,
     .192,.193,.172
    );

    fur(
     head,.095,-.065,side*.21,
     .19,.19,.17,
     2300,.043
    );
   }

   // Muzzle pads.

   ball(
    head,white,
    persian?.286:.273,
    -.089,side*.062,
    .09,.069,.086
   );

   // Whiskers.

   for(let i=0;i<6;i++){

    const y=-.068-i*.014;
    const lift=(i-2.5)*.031;

    curve(
     head,white,[
      [.343,y,side*.087],
      [.385,y+.009,side*.173],
      [.408,y+lift*.42,side*.31],
      [.391,y+lift,side*(.438+rand()*.06)]
     ],.0017
    );
   }

   curve(
    head,hoof,[
     [.345,-.084,0],
     [.354,-.12,side*.033],
     [.335,-.119,side*.068]
    ],.0025);
  }

  ball(
   head,nose,
   persian?.365:.351,
   -.053,0,
   .031,.025,.043
  );

  jaw=group(head,.266,-.122,0);

  ball(
   jaw,white,
   .027,-.033,0,
   .087,.047,.091
  );

  ball(
   jaw,pink,
   .07,.002,0,
   .041,.012,.032
  );

  tail=group(body,-.66,.092,0);

  for(let i=0;i<20;i++){

   const f=i/19;

   const g=group(tail);

   const r=persian?
    .099+.043*sin(PI*f):
    .068-.025*f;

   ball(
    g,persian?white:ginger,
    0,0,0,r,r,r
   );

   if(persian){

    fur(
     g,0,0,0,
     r*.97,r*.97,r*.97,
     490,.034
    );
   }

   tailParts.push(g);
  }
 }

 // ============================================
 // SHARED EYES AND BLINKING
 // ============================================

 for(const side of [-1,1]){

  const x=cow?.186:
   rooster?.054:
   persian?.267:.232;

  const y=cow?.057:
   rooster?.04:.027;

  const z=side*(
   cow?.182:
   rooster?.125:
   persian?.138:.125
  );

  const eye=group(head,x,y,z);

  eyes.push(eye);

  if(cat){

   eye.rotation.y=-side*.33;

   const r=persian?.081:.069;

   ball(
    eye,dark,
    0,0,0,.041,r,r
   );

   ball(
    eye,eyeColor,
    .012,0,0,.043,r*.92,r*.92
   );

   ball(
    eye,black,
    .041,.002,0,
    .023,r*.74,r*.49
   );

   ball(
    eye,shine,
    .063,.027,side*.019,
    .011,.014,.014
   );

  }else{

   const r=cow?.036:.031;

   ball(
    eye,dark,
    0,0,0,r*1.24,r,r*.57
   );

   ball(
    eye,eyeColor,
    0,0,side*.009,
    r,r*.9,r*.6
   );

   ball(
    eye,black,
    .002,0,side*.021,
    r*.66,r*.55,r*.4
   );

   ball(
    eye,shine,
    .009,.01,side*.032,
    .005,.005,.004
   );
  }
 }

 // ============================================
 // LEGS AND FEET
 // ============================================

 for(const front of (rooster?[true]:[true,false])){

  for(const side of [-1,1]){

   const x=rooster?0:
    cow?(front?.57:-.69):
    (front?.46:-.48);

   const z=side*(
    rooster?.14:
    cow?.232:
    persian?.215:.192
   );

   const hip=group(root);
   const knee=group(root);
   const foot=group(root);

   const upper=mesh(
    root,cylinder,
    rooster?dark:cow?dark:white
   );

   const lower=mesh(
    root,cylinder,
    rooster?legColor:white
   );

   const r=rooster?.044:
    cow?.085:
    persian?.117:.084;

   ball(
    knee,rooster?legColor:white,
    0,0,0,r,r*1.08,r
   );

   if(cow){

    for(const s of [-1,1]){

     ball(
      foot,hoof,
      .026,0,s*.04,
      .105,.063,.04
     );
    }

   }else if(rooster){

    for(const [tx,tz] of [
     [.23,-.105],
     [.29,0],
     [.219,.105],
     [-.15,.02]
    ]){

     rod(
      foot,legColor,
      [0,.008,0],
      [tx,-.018,tz],
      .021,.009
     );

     rod(
      foot,horn,
      [tx,-.018,tz],
      [tx+Math.sign(tx)*.036,-.028,tz],
      .01,.001
     );
    }

    rod(
     foot,horn,
     [-.02,.12,0],
     [-.124,.165,side*.026],
     .019,.002
    );

   }else{

    ball(
     foot,white,
     .033,0,0,
     .143,.072,persian?.111:.09
    );

    for(let i=-1;i<=1;i++){

     ball(
      foot,white,
      .111,-.002,i*.042,
      .064,.06,.043
     );
    }
   }

   legs.push({
    front,side,x,z,
    hip,knee,foot,
    upper,lower,
    phase:rooster?
     (side<0?0:.5):
     (front?
      (side<0?0:.5):
      (side<0?.5:0))
   });

   bones.push(
    [body,hip],
    [hip,knee],
    [knee,foot]
   );
  }
 }

 bones.push(
  [body,neck],
  [neck,head],
  [head,jaw],
  [body,tail]
 );

 if(tailParts.length){

  for(let i=1;i<tailParts.length;i++){
   bones.push([
    tailParts[i-1],
    tailParts[i]
   ]);
  }
 }

 for(const {wing} of wings){
  bones.push([body,wing]);
 }

 // ============================================
 // ANIMATION CONTROLLER
 // ============================================

 let mode='idle';
 let time=0;
 let elapsed=0;
 let phase=0;
 let velocity=0;

 let rest=0;
 let sit=0;
 let feed=0;
 let run=0;
 let speak=0;
 let flap=0;
 let look=0;
 let groom=0;
 let stretch=0;

 let blinkTime=1;
 let nextBlink=2;

 function setAnimation(name){
  mode=name;
  elapsed=0;
 }

 function update(dt){

  time+=dt;
  elapsed+=dt;

  const t=time;

  const ease=(v,target,k)=>
   mix(v,target,1-Math.exp(-dt*k));

  run=ease(run,mode==='run'?1:0,4);

  rest=ease(
   rest,
   mode==='rest'||mode==='sleep'?1:0,
   3
  );

  sit=ease(
   sit,
   mode==='sit'||mode==='groom'?1:0,
   3.5
  );

  feed=ease(
   feed,
   ['graze','drink','peck'].includes(mode)?1:0,
   4
  );

  speak=ease(
   speak,
   ['moo','crow','meow'].includes(mode)?1:0,
   5
  );

  flap=ease(flap,mode==='flap'?1:0,6);

  look=ease(look,mode==='look'?1:0,4);

  groom=ease(groom,mode==='groom'?1:0,4);

  stretch=ease(
   stretch,mode==='stretch'?1:0,3
  );

  let target=mode==='walk'?1.01:
   mode==='run'?2.73:0;

  velocity=ease(velocity,target,5);

  const distance=velocity*dt;

  root.translateX(distance);

  const activity=clamp(velocity/.65);

  const stride=rooster?.76:
   cow?1.27:1.04;

  phase=(phase+distance/stride)%1;

  const gait=phase*TAU;

  const bob=activity*
   (.023+.026*run)*abs(sin(gait));

  // Blinking.

  if(t>nextBlink){
   blinkTime=0;
   nextBlink=t+2+rand()*5;
  }

  blinkTime+=dt;

  const blink=max(
   0,1-abs(blinkTime-.085)/.085
  );

  for(const eye of eyes){

   eye.scale.y=max(
    .055,
    (1-.96*blink)*
    (1-(cat?.97:.35)*rest)
   );
  }

  let dip=feed;

  if(rooster){

   dip=feed*(
    .32+.68*Math.pow(
     .5+.5*sin(
      t*(mode==='drink'?3.5:7)
     ),1.7
    )
   );
  }

  // Body pose.

  const down=cow?.56:
   rooster?.37:.332;

  body.position.y=
   baseY+bob+
   .006*sin(t*2.6)-
   down*rest-
   .167*sit-
   .127*stretch-
   (rooster?.222:0)*dip;

  body.rotation.z=
   .34*sit-
   .29*stretch-
   (rooster?.45:0)*dip-
   .058*run;

  body.rotation.x=
   .024*activity*sin(gait);

  // Neck and head.

  neck.rotation.order='YXZ';

  neck.rotation.y=
   .055*sin(t*.84)+
   look*.64*sin(elapsed*1.45);

  if(cow){

   neck.rotation.z=
    .04+.021*sin(t*1.6)-
    1.17*dip+
    .18*speak;

   neck.position.y=.12-.17*dip;

   head.rotation.z=
    -.17+.035*sin(t*1.2)+
    .26*dip+.16*speak;

  }else if(rooster){

   neck.rotation.z=
    -.07+.034*sin(t*2.9)-
    1.31*dip+
    .31*speak-
    .17*run;

   neck.position.x=
    .3+.042*activity*sin(gait);

   head.rotation.z=
    .035*sin(t*3.6)+
    1.03*dip+.17*speak;

  }else{

   neck.rotation.z=
    -.045+.021*sin(t*1.4)-
    .35*sit-.31*rest-
    .39*groom-.19*stretch+
    .11*speak;

   neck.rotation.y+=rest*.6;

   head.position.y=
    .237-.194*rest-.055*groom;

   head.rotation.z=
    .03*sin(t*1.9)-
    .12*rest-
    .14*groom+
    groom*.11*sin(t*7);

   head.rotation.x=
    .035*sin(t*1.22)+
    look*.105*sin(t*1.9);
  }

  head.rotation.y=
   .07*sin(t*.89)+
   look*.37*sin(elapsed*1.43);

  jaw.rotation.z=
   -speak*(.22+.14*sin(t*7))-
   feed*.064*(1+sin(t*7))-
   groom*.16*abs(sin(t*7));

  for(const {ear,side} of ears){

   ear.rotation.x=
    side*(cat?.29:.12)+
    .055*sin(t*2+side);

   ear.rotation.z=
    (cat?-.15:0)+
    .06*sin(t*1.4+side)-
    .2*rest;
  }

  for(const {wing,side} of wings){

   wing.rotation.x=-side*(
    .035*sin(t*2.8)+
    flap*(1.03+.82*sin(t*22))
   );

   wing.rotation.y=
    side*flap*(.62+.29*cos(t*22));

   wing.rotation.z=
    -.04+flap*.31*sin(t*22+.7);
  }

  // Tail animation.

  if(cow){

   tailParts.forEach((part,i)=>{

    const f=i/(tailParts.length-1);

    part.position.set(
     -.1-.1*f,
     -f*(1.08-.42*rest),
     f*f*(.19*sin(t*2-f)+
      .25*max(0,sin(t*.84))*sin(t*5))
    );
   });

  }else if(rooster){

   tail.rotation.z=
    .035*sin(t*2.4)+
    .1*run-.13*dip-.17*rest;

   tail.rotation.y=
    .075*sin(t*1.9)+
    .075*activity*sin(gait);

  }else{

   const relaxed=max(rest,sit);

   tailParts.forEach((part,i)=>{

    const f=i/(tailParts.length-1);

    const x=-.8*sin(f*1.58);
    const y=-.15*sin(f*PI)+.76*f*f;
    const z=.32*f*sin(t*1.3-f);

    part.position.set(
     mix(x,-.85*f,relaxed),
     mix(y,-.08-.12*f,relaxed),
     mix(
      z,
      .36*sin(f*PI)+.14*f*sin(t),
      relaxed
     )
    );
   });
  }

  // Leg articulation.

  for(const L of legs){

   const {front,side,x,z}=L;

   const a=(phase+L.phase)%1;

   const duty=.63-.2*run;

   const swing=clamp(
    (a-duty)/(1-duty)
   );

   const lift=sin(PI*swing)*activity;

   const reach=(
    a<duty?
     .5-a/duty:
     -.5+swing*swing*(3-2*swing)
   )*stride*duty*activity;

   const grooming=
    cat&&front&&side<0?groom:0;

   let px=x+reach;

   let py=(
    rooster?.034:
    cow?.063:.072
   )+lift*(.15+.11*run);

   let pz=z;

   if(cat){

    px+=(front?.31:-.05)*stretch;
    px+=(front?.082:.268)*sit;

    px=mix(
     px,front?.73:-.23,rest
    );

    px=mix(px,.735,grooming);
    py=mix(py,.79,grooming);
    pz=mix(pz,-.065,grooming);
   }

   if(cow){

    px=mix(
     px,x+(front?-.22:.48),rest
    );

    pz+=side*.13*rest;
   }

   if(rooster){
    pz+=side*.062*rest;
   }

   L.foot.position.set(px,py,pz);
   L.foot.rotation.z=.24*lift+.68*grooming;

   const hipY=
    body.position.y+
    x*sin(body.rotation.z)+
    (cow?.06:rooster?-.1:.04);

   L.hip.position.set(
    x*cos(body.rotation.z),
    hipY,z
   );

   let kx=mix(x,px,.46);
   let ky=mix(hipY,py,.53);

   kx+=rooster?-.133:
    cow?(front?.054:-.1):
    (front?-.036:-.105);

   kx+=lift*(front?.1:-.12);

   ky+=lift*.083;

   if(cow){

    kx+=rest*(front?.35:-.18);

    ky=mix(ky,.157,rest);
   }

   if(cat){

    kx-=sit*(front?.035:.156);
   }

   L.knee.position.set(
    kx,max(.081,ky),mix(z,pz,.5)
   );

   const upperRadius=
    rooster?.099:
    cow?(front?.13:.167):
    persian?.134:.096;

   const lowerRadius=
    rooster?.035:
    cow?.064:
    persian?.092:.066;

   place(
    L.upper,L.hip.position,
    L.knee.position,upperRadius
   );

   place(
    L.lower,L.knee.position,
    L.foot.position,lowerRadius
   );
  }

  if(
   (['moo','crow','meow'].includes(mode)&&elapsed>2.7)||
   (mode==='flap'&&elapsed>2.2)||
   (mode==='stretch'&&elapsed>3.8)||
   (mode==='stand'&&elapsed>2)
  ){
   setAnimation('idle');
  }
 }

 function dispose(){

  root.removeFromParent();

  geometries.forEach(g=>g.dispose());
  materials.forEach(m=>m.dispose());

  geometries.clear();
  materials.clear();
 }

 function getBounds(){

  return new T.Box3().setFromObject(root);
 }

 update(0);

 return{
  root,parts,bones,legs,
  setAnimation,update,
  getBounds,dispose,
  get animation(){return mode},
  get velocity(){return velocity}
 };
}

// ============================================
