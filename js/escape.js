"use strict";
/* ================= llamarada del escape =================
   Al levantar el pie o al subir un cambio queda nafta sin quemar, que se prende afuera del caño. En las fotos es chica (de 30 a 70 cm), dura menos de una
   décima, sale en lenguas cortadas por la turbulencia, azulada en la boca, amarilla en el medio y naranja en los bordes, y alumbra el piso.
   Acá es un volumen chico recorrido con pocos pasos dentro de una caja: se ve bien de atrás, de costado y de arriba, que es lo que una estampa no logra.
   C, por categoría: chance al subir un cambio · chance al levantar · largo en metros · cuánto azul · dónde termina el caño (metros detrás del centro). Los karts, con motor de dos tiempos, no largan */
const FGO={n:10,i:0,p:[],m:null,D:new THREE.Vector3(),C:{fm:[.10,.34,.50,.55,-2.02],f2:[.30,.70,.78,.25,-1.91],f3:[.24,.52,.62,.22,-1.81],freg:[.12,.30,.44,.35,-1.72],f4:[.07,.16,.34,.40,-1.64]}};
for(let i=0;i<FGO.n;i++)FGO.p.push({k:null,t:1,l:.06,L:.5,f:1,s:0});
function fgoTira(k,f=1){const C=FGO.C[CATS[k.ci].id];if(!C)return;const p=FGO.p[FGO.i=(FGO.i+1)%FGO.n];p.k=k;p.t=0;p.l=.045+rnd()*.045;p.L=C[2]*f*(.75+rnd()*.5);p.f=f;p.s=rnd()*7}
// el estallido que se oye es el que se ve: el sonido avisa cuándo suena el del jugador
function fgoSuena(vol,dl){if(typeof player==='undefined'||!player||SIM)return;const k=player;k.flq=1;k.flt=dl;k.flf=clamp(vol*3.2,.45,1)}
function fgoArma(){const g=new THREE.InstancedBufferGeometry(),b=new THREE.BoxGeometry(1,1,1);g.setIndex(b.index);g.setAttribute('position',b.attributes.position);for(const k of['iO','iD','iQ']){const a=new THREE.InstancedBufferAttribute(new Float32Array(FGO.n*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a)}g.instanceCount=0;
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uMac:{value:texMacro}},
  vertexShader:`attribute vec4 iO,iD,iQ;varying vec3 vP,vC;varying vec4 vK;varying vec2 vS;
   void main(){vec3 D=iD.xyz,X=normalize(cross(vec3(0.,1.,0.),D)),Y=cross(D,X),q=vec3(position.xy*iQ.x*4.4,(position.z+.5)*iD.w);vP=q;vec3 c=cameraPosition-iO.xyz;vC=vec3(dot(c,X),dot(c,Y),dot(c,D));vK=vec4(iQ.x,iD.w,iQ.z,iQ.w);vS=vec2(iO.w,iQ.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(iO.xyz+X*q.x+Y*q.y+D*q.z,1.);}`,
  fragmentShader:`uniform sampler2D uMac;varying vec3 vP,vC;varying vec4 vK;varying vec2 vS;
   void main(){vec3 d=normalize(vP-vC),hi=vec3(vK.x*2.2,vK.x*2.2,vK.y),lo=vec3(-hi.xy,0.),e=(mix(lo,hi,step(vec3(0.),d))-vP)/(d+vec3(1e-5));float T=max(0.,min(e.x,min(e.y,e.z))),s=T/9.,j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 c=vec3(0.);
    for(int i=0;i<9;i++){vec3 q=vP+d*s*(float(i)+j);float a=q.z/vK.y,r=length(q.xy)/vK.x,v=a*.42*vK.y/.5-vS.y*.55;
     float n=texture2D(uMac,vec2(q.x*.85+vS.x,v+vS.x*.37)).r*.55+texture2D(uMac,vec2(q.y*1.7+vS.x*1.7,v*2.1+vS.x*.61)).r*.45;
     float k=smoothstep(0.,1.1,(.50+.80*sqrt(a))*(1.-a*a*a)-r+(n-.5)*(2.4+9.*a)-a*.25);vec3 h=mix(vec3(1.,.15,.015),vec3(1.,.40,.07),smoothstep(.04,.40,k));h=mix(h,vec3(1.,.74,.32),smoothstep(.42,.95,k));
     h=mix(h,vec3(.20,.40,1.)*.8,vK.w*exp(-a*5.5));c+=h*k*k*s;}
    gl_FragColor=vec4(1.-exp(-c*vK.z*7.5),1.);}`});
 FGO.m=new THREE.Mesh(g,m);FGO.m.frustumCulled=false;FGO.m.renderOrder=3;FGO.m.visible=false;FGO.m.userData.keep=true;scene.add(FGO.m)}
function fgoTick(dt){let n=0;for(const p of FGO.p){const k=p.k;if(!k)continue;p.t+=dt/p.l;if(p.t>=1||!k.m||!k.m.g.visible){p.k=null;continue}if(!FGO.m)fgoArma();const C=FGO.C[CATS[k.ci].id],t=p.t,s=Math.sin(k.h),c=Math.cos(k.h),y0=k.gpv?k.gpv.x*-s+k.gpv.y*-c:0;
  // prende en un instante, se estira y, antes de apagarse, se despega del caño
  const L=p.L*(.5+.65*Math.sqrt(t)),o=Math.max(0,t-.45)*p.L*.8,f=Math.min(1,t*7)*(1-t*t),z=C[4]-o,X=k.x+z*s,Z=k.z+z*c,Y=pisoK(k,X,Z)+.555,j=n*4,G=FGO.m.geometry.attributes,A=G.iO.array,B=G.iD.array,Q=G.iQ.array;FGO.D.set(-s,.07+y0,-c).normalize();
  A[j]=X;A[j+1]=Y;A[j+2]=Z;A[j+3]=p.s;B[j]=FGO.D.x;B[j+1]=FGO.D.y;B[j+2]=FGO.D.z;B[j+3]=L;Q[j]=.075*(.75+.45*p.f);Q[j+1]=t;Q[j+2]=f;Q[j+3]=C[3];n++;
  const i=f*p.f*chiLz(k),u=z-L*.6,gx=k.gpv?k.gpv.x:0,gz=k.gpv?k.gpv.y:0,x1=k.x+u*s,z1=k.z+u*c;chiLuz(0,x1,pisoK(k,x1,z1)+.03,z1,2.3,i*.36,gx,gz);chiLuz(2,k.x+(z-L*.35)*s,Y+.02,k.z+(z-L*.35)*c,.40+L*.7,i*.16)}
 if(FGO.m){FGO.m.visible=n>0;FGO.m.geometry.instanceCount=n;if(n)for(const q of['iO','iD','iQ'])FGO.m.geometry.attributes[q].needsUpdate=true}}
function fgoClear(){for(const p of FGO.p)p.k=null;if(FGO.m)FGO.m.visible=false}
// qué autos y cuándo. Solo en marchas altas; el del jugador sigue al sonido si está prendido
function fgoPaso(k,dt){const C=FGO.C[CATS[k.ci].id];if(!C)return;const en=CATS[k.ci].en,ms=k===player&&typeof AU!=='undefined'&&AU.pv&&AU.pv.nuevo&&auSuena();
 if(!ms){if((k.pthr2??0)>.7&&k.thr<.1&&k.gear>=4&&k.rpm>en.red*.62&&Math.abs(k.vf)>12&&rnd()<C[1]){k.flq=1+(rnd()<.35?1:0);k.flt=.02+rnd()*.04;k.flf=1}
  if(k.gear<(k.pg??k.gear)&&k.gear>=3&&k.thr<.1&&rnd()<C[1]*.45){k.flq=1;k.flt=.01;k.flf=.8}
  if(k.gear>(k.pg??k.gear)&&k.gear>=5&&k.thr>.5&&rnd()<C[0]){k.flq=1;k.flt=0;k.flf=.55}}
 k.pthr2=k.thr;k.pg=k.gear;if(k.flq>0&&(k.flt-=dt)<=0){fgoTira(k,k.flf||1);k.flq--;k.flt=.07+rnd()*.09;k.flf=(k.flf||1)*.8}}
