'use strict';
/* ================= barrido por velocidad =================
   Una cámara no saca fotos instantáneas: mientras el obturador está abierto, lo que pasa cerca se corre y queda barrido. El auto viaja con la cámara y el
   final de la recta casi no se mueve, por eso los dos quedan nítidos. Cuánto se corre cada punto en la imagen depende de a qué distancia está y de cómo se
   mueve la cámara:  corrimiento = (traslación / distancia + giro) × tiempo de obturador.
   La distancia de cada punto viaja en el canal alfa (el mismo que usa el foco, ver cocA en cine.js): 1 - raíz(BRD.z / distancia), y 0 en los autos, que no se
   barren. Los árboles usan ese canal para recortar las hojas, así que su distancia se dibuja aparte, en un mapa de 1/8 que además se ensancha: así el borde del
   árbol se derrama sobre el cielo, como en una foto. */
const BRD={on:true,z:.6,dw:0,s:1,v:new THREE.Vector3(),w:new THREE.Vector3(),p:new THREE.Vector3(1e9,0,0),q:new THREE.Quaternion(),act:false,trk:null,sc:null,n:0,
 /* obturador (s): de día se cierra antes; de noche y con lluvia hace falta más luz y queda abierto más tiempo */T:{dia:1/85,tar:1/70,llu:1/72,noc:1/58},f:1,
 u:{tZ:{value:null},uMv:{value:new THREE.Vector3()},uMw:{value:new THREE.Vector3()},uMf:{value:new THREE.Vector2(1,1)},uMr:{value:new THREE.Vector3()},uMk:{value:0},
  /* los autos cercanos: de coordenadas de la cámara a las del auto (dos filas) y su media caja */uCx:{value:Array.from({length:3},()=>new THREE.Vector4())},uCz:{value:Array.from({length:3},()=>new THREE.Vector4())},uCb:{value:Array.from({length:3},()=>new THREE.Vector4())},uCn:{value:0}}};
const _bdP=new THREE.Vector3(),_bdQ=new THREE.Quaternion(),_bdS=new THREE.Vector3(),_bdR=new THREE.Quaternion();
const BRDE=new Set(['countdown','race','done','results','replay','paused','settings']);
const brdOn=()=>BRD.on&&TOPE.on&&S.set.barr!==false&&cineOn()&&!!trk&&!!player&&BRDE.has(state)&&!((CINE.radio||0)>0);
// cuánto avanzó la carrera en este cuadro (dw) y cuánto pasó en el reloj (dt): en cámara lenta el obturador se cierra antes
function brdDt(dw,dt){BRD.dw=dw;BRD.s=dt>0?clamp(dw/dt,.25,1):1}
// cómo se mueve la cámara: metros y radianes por segundo, en el mundo
function brdMueve(){const B=BRD,e=B.dw;cam.updateMatrixWorld();cam.matrixWorld.decompose(_bdP,_bdQ,_bdS);
 if(CINE.fijo!=null||B.foto){/* foto armada: el auto está quieto pero lleva su velocidad */const k=player,s=trk.rel?trk.SL[k.idx]:0;B.v.set(k.vx,(k.vx*trk.tx[k.idx]+k.vz*trk.tz[k.idx])*s,k.vz);B.w.set(0,k.wy||0,0)}
 else if(e>0){const d=_bdP.distanceTo(B.p),a=2*Math.acos(Math.min(1,Math.abs(_bdQ.dot(B.q))));
  if(d>14||a>.45){B.v.set(0,0,0);B.w.set(0,0,0)}/* cambió la toma */else{const f=1-Math.exp(-e/.045);B.v.lerp(_bdS.copy(_bdP).sub(B.p).divideScalar(e),f);
   _bdR.copy(B.q).conjugate().premultiply(_bdQ);const s=_bdR.w<0?-1:1,l=Math.hypot(_bdR.x,_bdR.y,_bdR.z);if(l>1e-7)_bdS.set(_bdR.x,_bdR.y,_bdR.z).multiplyScalar(s*2*Math.atan2(l,Math.abs(_bdR.w))/l/e);else _bdS.set(0,0,0);B.w.lerp(_bdS,f)}
  B.p.copy(_bdP);B.q.copy(_bdQ)}}
/* La sombra de un auto viaja con él: no se barre. Alrededor de cada auto cercano, y hacia donde cae su sombra, el piso se barre menos hasta quedar quieto pegado
   a las gomas. El asfalto igual se ve correr ahí, porque su textura ya va estirada en el sentido de la marcha (uEst) */
const _bdM=new THREE.Matrix4(),_bdL=[];
function brdAutos(){const u=BRD.u,L=_bdL;L.length=0;cam.getWorldDirection(_bdS);for(const k of karts){const g=k.m.g;if(!g.visible)continue;const x=g.position.x-_bdP.x,y=g.position.y-_bdP.y,z=g.position.z-_bdP.z,d=x*x+y*y+z*z;if(d>2000||x*_bdS.x+y*_bdS.y+z*_bdS.z<-3)continue;k._bd=d;L.push(k)}
 L.sort((a,b)=>a._bd-b._bd);const n=Math.min(3,L.length);u.uCn.value=n;
 for(let i=0;i<n;i++){const k=L[i],g=k.m.g;g.updateWorldMatrix(true,false);_bdM.copy(g.matrixWorld).invert().multiply(cam.matrixWorld);const e=_bdM.elements;u.uCx.value[i].set(e[0],e[4],e[8],e[12]);u.uCz.value[i].set(e[2],e[6],e[10],e[14]);
  /* cuánto se corre la sombra de lo más alto del auto, en sus ejes */const S=SUND,c=Math.cos(k.h),s=Math.sin(k.h),q=trk.night?0:Math.min(1.6,.55/Math.max(.15,S.y)),sx=-S.x*q,sz=-S.z*q;const e0=trk.night?.9:0;/* de noche las torres hacen varias sombras, para todos lados */u.uCb.value[i].set(k.T.width/2+e0,k.T.len/2+e0,sx*c-sz*s,sx*s+sz*c)}}
// antes de dibujar: prende la distancia en el alfa y deja listos los datos de la cámara
function brdAntes(W,H){const B=BRD,u=B.u;B.act=false;u.uMk.value=0;CINE.f2.value=CINE.f.value;CINE.ap2.value=CINE.ap.value;if(!brdOn())return;brdMueve();
 const T=(trk.night||trk.tod===3?B.T.noc:CINE.wet.value>.3?B.T.llu:trk.tod===2?B.T.tar:B.T.dia)*B.f*B.s;if(B.v.length()*T<.05&&B.w.length()*T<.002)return;
 _bdR.copy(_bdQ).conjugate();u.uMv.value.copy(B.v).multiplyScalar(T).applyQuaternion(_bdR);u.uMw.value.copy(B.w).multiplyScalar(T).applyQuaternion(_bdR);
 const e=cam.projectionMatrix.elements;u.uMf.value.set(1/e[0],1/e[5]);u.uMr.value.set(W,H,.055*W);u.uMk.value=1/B.z;CINE.ap.value=-B.z;CINE.ap2.value=-1e9;brdAutos();B.act=true}
/* ---- mapa de distancias en chico ---- */
function brdArma(){const B=BRD;if(B.a)return;B.uA={tD:{value:null},uP:{value:new THREE.Vector2()}};
 // de la pantalla: lo más cercano de cada bloque, sin los autos (r), y si en el bloque hay un auto (a). El -16 lee siempre la copia grande del cuadro
 B.a=topePase(`uniform sampler2D tD;uniform vec2 uP;varying vec2 vU;vec2 q(vec2 o){float a=texture2D(tD,vU+o*uP,-16.).a;return a<.3?vec2(0.,1.):vec2(1.-a,0.);}
  void main(){vec2 m=max(max(q(vec2(-2.,-2.)),q(vec2(2.,-2.))),max(q(vec2(-2.,2.)),q(vec2(2.,2.))));gl_FragColor=vec4(m.x,0.,0.,m.y);}`,B.uA);
 B.uB={tD:{value:null},uP:{value:new THREE.Vector2()}};
 // r: lo que hay ahí · g: lo más cercano alrededor · b: el árbol más cercano alrededor · a: hay un auto cerca
 B.b=topePase(`uniform sampler2D tD;uniform vec2 uP;varying vec2 vU;vec4 q(float x,float y){return texture2D(tD,vU+vec2(x,y)*uP);}
  void main(){vec4 c=q(0.,0.),m=max(max(max(q(1.5,1.5),q(-1.5,1.5)),max(q(1.5,-1.5),q(-1.5,-1.5))),max(max(q(3.,0.),q(-3.,0.)),max(q(0.,3.),q(0.,-3.))));m=max(m,c);gl_FragColor=vec4(c.r,m.r,m.g,m.a);}`,B.uB)}
// los árboles del circuito, en una escena aparte que comparte las mismas instancias
function brdArb(){const B=BRD;B.trk=trk;B.sc=new THREE.Scene();B.n=0;for(const q in ARBM){const A=ARBM[q];if(!A.z)continue;scene.traverse(o=>{if(!o.isInstancedMesh||o.geometry!==A.g)return;o.updateWorldMatrix(true,false);const c=new THREE.InstancedMesh(A.g,A.z,o.count);c.instanceMatrix=o.instanceMatrix;c.frustumCulled=false;c.matrixAutoUpdate=false;c.matrix.copy(o.matrixWorld);B.sc.add(c);B.n++})}}
function brdMapa(t,W,H){const B=BRD;brdArma();const w=Math.ceil(W/8),h=Math.ceil(H/8);if(!B.r1||B.r1.width!==w||B.r1.height!==h){if(B.r1){B.r1.dispose();B.r2.dispose()}const o={type:THREE.UnsignedByteType};B.r1=topeRT(w,h,o);B.r2=topeRT(w,h,o)}
 B.uA.tD.value=t;B.uA.uP.value.set(1/W,1/H);topePinta(B.a,B.r1);
 if(B.trk!==trk)brdArb();if(B.n){const ac=R.autoClear,sm=R.shadowMap.autoUpdate;R.autoClear=false;R.shadowMap.autoUpdate=false;R.render(B.sc,cam);R.autoClear=ac;R.shadowMap.autoUpdate=sm}
 B.uB.tD.value=B.r1.texture;B.uB.uP.value.set(1/w,1/h);topePinta(B.b,B.r2);B.u.tZ.value=B.r2.texture}
// material de los árboles para ese mapa: la misma silueta, y de color la distancia. Se queda con lo más cercano
function brdArbM(m){m.blending=THREE.CustomBlending;m.blendEquation=THREE.MaxEquation;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneFactor;m.transparent=true;m.depthTest=m.depthWrite=false;m.toneMapped=false;m.fog=false;const p=m.onBeforeCompile;
 m.onBeforeCompile=sh=>{p(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor=vec4(vec2(sqrt(min(1.,'+BRD.z.toFixed(2)+'*gl_FragCoord.w))),0.,0.);')};m.customProgramCacheKey=()=>'arbz';return m}
/* ---- el barrido ----
   Cada punto promedia lo que hay a lo largo de su recorrido. Lo que cae sobre un auto no cuenta, así el auto no deja estela en el piso ni el piso se le mete
   encima. Donde no hay movimiento no se hace nada */
const BRDG=`
#define BRLEE ${GL2?'texture2DLodEXT(tD,P,e)':'texture2D(tD,P)'}
uniform sampler2D tZ;uniform vec3 uMv,uMw,uMr;uniform vec2 uMf;uniform float uMk;uniform vec4 uCx[3],uCz[3],uCb[3];uniform int uCn;float brN=0.;/* largo del barrido de este punto, en puntos de la imagen */
float brCaja(vec2 l,vec4 b){return min(length(max(abs(l)-b.xy,0.)),min(length(max(abs(l-b.zw*.5)-b.xy,0.)),length(max(abs(l-b.zw)-b.xy,0.))));}
float brAuto(vec2 s,float iz){float q=9.;if(uCn>0&&iz>.012){vec4 P=vec4(vec3(s,-1.)/iz,1.);for(int i=0;i<3;i++){if(i>=uCn)break;q=min(q,brCaja(vec2(dot(uCx[i],P),dot(uCz[i],P)),uCb[i]));}}return q;}
vec3 barrido(vec4 c0,vec2 u){if(uMk<=0.||c0.a<.05)return c0.rgb;
 /* al lado de un auto el piso va quieto con él: se mide con la distancia propia del punto. Entre .05 y .3 es el filo de un auto, mitad auto y mitad fondo: ahí vale la distancia de alrededor */
 vec4 z=texture2D(tZ,u);vec2 s=(u*2.-1.)*uMf;float a0=c0.a<.3?0.:1.-c0.a,a=max(a0,max(z.r,z.g*.92)),iz=a*a*uMk;
 vec2 d=(-uMv.xy-s*uMv.z)*iz,g=(vec2(uMw.y+uMw.z*s.y,-uMw.x-uMw.z*s.x)+s*(uMw.y*s.x-uMw.x*s.y))*.45;/* en la curva el ojo sigue el vértice: el giro barre menos de la mitad que en una cámara fija */
 /* el final de la recta y el cielo casi no se mueven: salen por acá, sin las cuentas de los autos */if(length((d+g)/(2.*uMf)*uMr.xy)<uMr.z*.02)return c0.rgb;
 float q=a0>0.?brAuto(s,a0*a0*uMk):brAuto(s,z.r*z.r*uMk)-.5;if(q<.9)return c0.rgb;d*=smoothstep(.9,3.4,q);float gi=length(g/uMf*uMr.xy),h=gi/(gi+length(d/uMf*uMr.xy)+1e-4);d=(d+g)/(2.*uMf);
 /* un corrimiento de pocos puntos no se lee como velocidad sino como fuera de foco: a media distancia se apaga y queda todo nítido; el de cerca va entero */
 float L=length(d*uMr.xy),f=smoothstep(.02,.15,L/uMr.z)*min(1.,uMr.z/max(L,1e-3));d*=f;L*=f;if(L<.8)return c0.rgb;
 /* Muestras parejas a lo largo del recorrido. Cuando quedan separadas se leen de una copia más chica del cuadro (nivel e): cada una cubre el hueco hasta la siguiente y no queda trama ni se repiten los dibujos.
    Al lado de un auto se lee la copia grande, así su color no mancha el fondo */
 brN=L;float n=clamp(ceil(L/2.4),3.,14.),e=z.a>.5?0.:clamp(floor(log2(max(1.,L/n))+.35),0.,2.),j=.5+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*(z.a>.5?1.:.3),w=0.,m=0.,t=0.;vec3 b=vec3(0.);
 /* cada muestra cuenta si su propio corrimiento llega hasta este punto, o si el de este punto llega hasta ella; lo que falta lo pone el color propio. Así un poste cercano se barre sin arrastrar el edificio de atrás */
 float ar=z.b>.01?z.b:0.,r0=mix(pow(min(1.,max(a0,a0<.02?ar:0.)/a),2.),1.,h);
 for(int i=0;i<14;i++){if(float(i)>=n)break;float o=(float(i)+j)/n-.5;vec2 P=u+d*o;vec4 q=BRLEE;float k=smoothstep(.22,.4,q.a),as=1.-q.a,v=abs(o)*2.;as=max(as,as<.02?ar:0.);float rs=mix(pow(min(1.,as/a),2.),1.,h);
  k*=max(smoothstep(v-.22,v+.06,rs),smoothstep(v-.22,v+.06,r0));float pe=1.-.6*v;/* las puntas del recorrido pesan menos: si no, cada letra se ve dos veces */k*=pe;b+=q.rgb*k;w+=k;t+=step(.3,q.a)*pe;m=max(m,q.a);}
 return t>.2?mix(c0.rgb,(b+c0.rgb*max(0.,t-w))/max(t,w),clamp(c0.a/max(m,.3),0.,1.)):c0.rgb;}`;
