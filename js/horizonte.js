'use strict';
/* ================= entorno real de cada circuito =================
   Lo que rodea a la pista no es inventado: sale de datos abiertos del lugar, preparados fuera de línea (un archivo por circuito en hor/).
   Relieve: Copernicus DEM. Bosques, agua y zonas edificadas: ESA WorldCover. Color del suelo: Sentinel-2. Edificios: Overture/OpenStreetMap.
   Las alturas son las de verdad, respecto de la largada; la pista las sigue y la banquina une las dos cosas (relieve.js).
   Piezas, de cerca a lejos: árboles sueltos en el borde real del bosque, hileras de copas, edificios con su planta y altura, una sola malla de
   terreno de 5,5 km de radio (con el agua) y, de ahí a 94 km, las montañas en una tira de 360° con su distancia y la orientación de cada ladera.
   Todo junto son unos 10 pedidos de dibujo, parecido a lo que costaban los cerros, el agua y los edificios al azar que había antes */
const HOR={d:{},p:{},no:{},o:[],on:false,m:{}};
const HU={uHo:{value:new THREE.Vector3()},uHh:{value:new THREE.Color()},uHz:{value:new THREE.Color()},uHb:{value:new THREE.Vector3(1e-4,1e-4,1e-4)},uHn:{value:0},uHm:{value:0},uHw:{value:0},uHf:{value:1},uHsd:{value:SUND},uHsc:{value:new THREE.Vector3()}};
const hLum=a=>a[0]*.2126+a[1]*.7152+a[2]*.0722;
// bruma: se mezcla en color de pantalla, como la niebla del juego, y hacia el color del horizonte del cielo
const HBRU=`uniform vec3 uHo,uHh,uHz,uHb;uniform float uHn,uHm,uHw;
uniform vec3 uHsd,uHsc;vec3 hBruma(vec3 c,float d,vec3 v){vec3 t=exp(-d*uHb);float s=max(dot(v,uHsd),0.),s2=s*s,s4=s2*s2;return c*t+(uHh+uHsc*(s2*.25+s4*s4*.75))*(1.-t);}
float hAz(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
`;
function horTex(u,cb){return new Promise((ok,no)=>new THREE.TextureLoader().load(u,t=>{cb(t);ok(t)},undefined,()=>no(new Error(u))))}
function horPide(id){if(HOR.d[id])return cerFalta(id)?cerPide(id).then(e=>{const D=HOR.d[id];if(e&&D)D.e=e;return D}):Promise.resolve(HOR.d[id]);if(HOR.p[id])return HOR.p[id];
 const an=Math.min(4,R.capabilities.getMaxAnisotropy());
 return HOR.p[id]=Promise.all([fetch('hor/'+id+'.bin').then(r=>{if(!r.ok)throw new Error('hor '+id);return r.arrayBuffer()}),
  horTex('hor/'+id+'_c.webp',t=>{t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=an}),horTex('hor/'+id+'_f.webp',t=>{t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.wrapS=THREE.RepeatWrapping}),
  HOR.bos||(HOR.bos=horTex('tex/bosque.webp',t=>{t.encoding=THREE.sRGBEncoding;t.anisotropy=2;HOR.tb=t})),HOR.cop||(HOR.cop=horTex('tex/copa.webp',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=an;HOR.tc=t})),S.set.q<3&&window.arbCarga?arbCarga():null])
 .then(([b,c,f])=>{const o=horLee(b);o.c=c;o.f=f;return GL2&&o.h.cer&&S.set.q<3?cerPide(id).then(e=>{o.e=e;return o}):o}).then(o=>{HOR.d[id]=o;delete HOR.p[id];delete HOR.no[id];HOR.o.push(id);
  while(HOR.o.length>3){const q=HOR.o.shift();if(trk&&trk.T.id===q){HOR.o.push(q);continue}const v=HOR.d[q];if(v){v.c.dispose();v.f.dispose();if(v.e&&v.e.sn)v.e.sn.dispose();delete HOR.d[q]}}return o})
 .catch(e=>{delete HOR.p[id];HOR.no[id]=performance.now();HOR.bos=HOR.tb?HOR.bos:null;HOR.cop=HOR.tc?HOR.cop:null;if(window.errNote)errNote(e,'hor');return null})}
function horLee(b){const u=new DataView(b),n=u.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,n)));let p=8+n;const t=(K,c)=>{const a=new K(b,p,c);p+=a.byteLength;p+=(-p)&3;return a},I=Int16Array,U=Uint8Array,W=Uint16Array,[V,T,A,K,E,L]=h.n,tri=(d=t(W,T*3),o=new Uint16Array(T*3))=>{for(let i=0,a=0;i<T;i++){a=a+d[i]&65535;o[i*3]=a;o[i*3+1]=a+d[T+i];o[i*3+2]=a+d[2*T+i]}return o};
 return{h,vx:t(I,V),vy:t(I,V),vz:t(I,V),tr:tri(),ax:t(I,A),ay:t(I,A),az:t(I,A),ah:t(U,A),ak:t(U,A),kx:t(I,K),ky:t(I,K),kz:t(I,K),ka:t(W,K),kw:t(U,K),kh:t(U,K),
  ex:t(I,E),ey:t(I,E),ez:t(I,E),ea:t(W,E),el:t(W,E),ew:t(W,E),eh:t(W,E),et:t(U,E),em:t(U,E),er:t(U,E),e1:t(U,E),e2:t(U,E),e3:t(U,E),lx:t(I,L),ly:t(I,L),lz:t(I,L),ks:h.kp?t(Int8Array,K):null,kd:h.kp?t(Int8Array,K):null}}
const RQ3=()=>S.set.q<3;
const horListo=id=>!!HOR.d[id],horFalta=id=>!SIM&&!HOR.d[id]&&!(HOR.no[id]>performance.now()-2e4);// no: el archivo falló; la pista se arma igual, con pasto liso y árboles, y a los 20 s se vuelve a intentar

/* terreno: pasto del juego cerca de la pista; más lejos, el color real de la foto satelital, con copas donde hay bosque y agua donde hay agua */
/* médanos de Zandvoort: barrón amarillento en matas, arena clara entre una y otra, calvas donde la ladera es empinada y manchas de arbusto bajo.
   dl es el brillo medio del pasto de la pista: así la arena se moja y se oscurece junto con él */
const dunaG=pk=>`{float dn=1.-normalize(vHn).y,dl=1./uHd;vec2 dw=vHp.xz;float d1=texture2D(uMac,dw*.0061+.21).r,d2=texture2D(uMac,dw*.021+.7).r,d3=texture2D(uMac,dw*.093+.4).r,d4=texture2D(uMac,dw*.31).r;
  float de=smoothstep(.006,.030,dn)*(1.-hI*hN.b)*(1.-hW)${pk==='grass'?'*(1.-smoothstep(.0,.9,vAL.y))':''},co=.93+(d1-.5)*1.5+(d2-.5)*1.1-.42*smoothstep(.05,.17,dn),cl=d3*.52+d4*.48,vg=smoothstep(-.10,.13,co-cl),ar=smoothstep(.60,.72,d2*.55+d1*.45);
  vec3 dv=mix(vec3(1.46,1.17,.52),vec3(.98,1.04,.46),smoothstep(.35,.65,d2))*(.66+.72*d4),da=vec3(3.35,2.80,1.98)*(.86+.28*d3);dv=mix(dv,vec3(.52,.62,.34)*(.55+.9*d4),ar*.8);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(da,dv,max(vg,ar*.7))*dl,de);}`;
function horPiso(m,D,urb){const cap=urb&&GL2,h=D.h,c0=m.onBeforeCompile,lg=hLum(h.gp);m.fog=false;m.userData.hor={lg};
 const U=m.userData.hu={uHt:{value:D.c},uHk:{value:HOR.tc},uHc:{value:new THREE.Vector3(h.cx,h.cz,h.R)},uHg:{value:new THREE.Vector3(1,1,1)},uHd:{value:1},uHp:{value:urb||new THREE.Color()},uHe:{value:texBlanca()},uHeb:{value:new THREE.Vector4(0,0,1,1)},uHeo:{value:0},uHsl:{value:-1}};if(cap)U.uFa=CER.u.uFa;
 m.onBeforeCompile=(s,r)=>{c0(s,r);Object.assign(s.uniforms,HU,U,{uHs:CINE.time});
  s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vHp;varying vec3 vHn;\nvoid main() {').replace('#include <begin_vertex>','#include <begin_vertex>\n vHp=(modelMatrix*vec4(transformed,1.)).xyz;vHn=normal;');
  s.fragmentShader=s.fragmentShader.replace('void main() {',HBRU+`uniform sampler2D uHt,uHk;uniform sampler2D uHe;${cap?'uniform highp sampler2DArray uFa;uniform float uHsl;':''}uniform vec4 uHeb;uniform float uHeo;uniform vec3 uHc,uHp,uHg;uniform float uHd,uHs;varying vec3 vHp;varying vec3 vHn;
void main() {vec2 hq=(vHp.xz-uHc.xy)/uHc.z,hu=clamp(hq*1.6/(abs(hq)+.6)*.5+.5,.003,.997);float hL=length(vHp-uHo);
 // cerca de la pista manda el mapa detallado: calles, veredas, jardines y la orilla exacta
 vec2 hn=(vHp.xz-uHeb.xy)*uHeb.zw,hm=clamp(hn,.002,.998);float hI=uHeo*step(abs(hn.x-.5),.499)*step(abs(hn.y-.5),.499);vec3 hN=texture2D(uHe,vec2(hm.x,.5-hm.y*.5)).rgb;float hF=min(1.,hI*hN.b*1.03);
 vec3 hD=vec3(0.),hZ=vec3(0.);vec2 h0=vec2(hu.x,.5-hu.y*.5),h1=vec2(hu.x,1.-hu.y*.5);/* las coordenadas van afuera del if: así el nivel de detalle sale bien en el borde */if(hF<.999){hD=texture2D(uHt,h0).rgb;hZ=texture2D(uHt,h1).rgb;}
 float hW=smoothstep(.5-.012,.5+.012,hD.r);{float w=clamp(fwidth(hN.r)*.75,.004,.2);hW=mix(hW,smoothstep(.5-w,.5+w,hN.r),hI);}`)
  .replace('#include <map_fragment>',`#include <map_fragment>
 {}`).replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 hc=hZ;hc*=hc*(hc*.305306+.682171)+.012523;{vec3 e=texture2D(uHe,vec2(hm.x,1.-hm.y*.5)).rgb;hc=mix(hc,e*(e*(e*.305306+.682171)+.012523),hF);}float hl=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))*uHd,hb=smoothstep(.44,.56,hD.g)*(1.-hF),hk=.5,hk2=.5;${cap?'float hs=smoothstep(.91,.80,normalize(vHn).y)*step(0.,uHsl)*hI;':'const float hs=0.;'}
  {vec2 a=vHp.xz*.0208,b=vHp.zx*.0067+.3;if(max(hb,hs)>.003){hk=texture2D(uHk,a).r;hk2=texture2D(uHk,b).r;}}${urb?'diffuseColor.rgb=mix(diffuseColor.rgb,uHp*clamp(hl,.6,1.5),smoothstep(.04,.16,(hc.g-hc.r)/hc.g));':''}vec3 hg=hc*uHg;${urb?'':'{float mx=max(hc.r,max(hc.g,hc.b));hg=mix(hg,hc*dot(uHg,vec3(.2126,.7152,.0722))*.78,(1.-smoothstep(.05,.14,(mx-min(hc.r,min(hc.g,hc.b)))/max(mx,.001)))*hF);}'}hg=mix(hg*mix(1.,clamp(hl,.55,1.6),.75),hg*(.42+.95*hk)*(.7+.6*hk2),hb);diffuseColor.rgb=mix(diffuseColor.rgb,hg,max(max(hD.b,hb*.85),hF)${m.userData.pk==='grass'?'*(1.-.92*vAL.y)':''});${cap?`{vec3 gn=abs(cross(dFdx(vHp),dFdy(vHp)));if(hs>.003){vec3 sc=texture(uFa,vec3((gn.x>gn.z?vHp.z:vHp.x)*.125,vHp.y*.125,max(uHsl,0.))).rgb;sc*=sc*(sc*.305306+.682171)+.012523;float ve=smoothstep(.52,.66,hk*.55+hk2*.55)*.85;diffuseColor.rgb=mix(diffuseColor.rgb,mix(sc*(.62+.5*hk2),vec3(.045,.075,.022)*(.45+1.1*hk),ve),hs);}}`:''}${h.du?dunaG(m.userData.pk):''}}`)
  .replace('#include <fog_fragment>',`#include <fog_fragment>
 if(hW>0.){vec3 hv=normalize(vHp-uHo);float hr=texture2D(uMac,vHp.xz*.021+uHs*.012).r+texture2D(uMac,vHp.zx*.047-uHs*.017).r-1.,ha=clamp(-hv.y,0.,1.),hF=.03+.97*pow(1.-clamp(ha+hr*.05*smoothstep(0.,.12,ha),0.,1.),5.);
  vec3 hw=mix(mix(vec3(.10,.20,.24),vec3(.17,.20,.21),uHw)*(1.-uHn*.8),mix(uHh,uHz,clamp(ha*2.2+hr*.35,0.,.75))*(.93+hr*.12),hF);gl_FragColor.rgb=mix(gl_FragColor.rgb,hw,hW);}
 gl_FragColor.rgb=hBruma(gl_FragColor.rgb,hL,(vHp-uHo)/hL);`)};
 const k0=c0.toString().length;m.customProgramCacheKey=()=>'hpiso'+(urb?'u':'')+(h.du?'d':'')+k0+(m.userData.nl?'n':'');return m}
// textura blanca de un punto, para los materiales que esperan un mapa que todavía no llegó
let _tbl=null;function texBlanca(){if(!_tbl){_tbl=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat);_tbl.needsUpdate=true}return _tbl}
function horSuelo(e){const m=HOR.m.piso,u=m&&m.userData.hu;if(!u||!e.sn)return;const r=e.h.ne;u.uHe.value=e.sn;u.uHeb.value.set(r[0],r[1],1/r[2],1/r[3]);u.uHeo.value=1;u.uHsl.value=e.h.st.indexOf('sil')}
function horPos(D){if(D.pos)return D.pos;const h=D.h,n=h.n[0],e=h.v>1?.05:.1,p=D.pos=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=D.vx[i]*.2+h.cx;p[i*3+1]=D.vy[i]*e-.06;p[i*3+2]=D.vz[i]*.2+h.cz}return p}
function horMalla(D,m){const n=D.h.n[0],p=horPos(D).slice(),uv=new Float32Array(n*2);for(let i=0;i<n;i++){uv[i*2]=p[i*3]/20;uv[i*2+1]=p[i*3+2]/20}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(D.tr,1));
 const N=new Float32Array(n*3),t=D.tr,nv=D.h.niv||[D.h.agua||-1e9],esMu=y=>{for(const v of nv)if(y<v+.16&&y>v-.6)return true;return false};for(let v=0;v<2;v++)for(let i=0;i<t.length;i+=3){const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,mu=y*y<(x*x+z*z)*.8&&esMu(Math.min(p[a+1],p[b+1],p[c+1]));if(v?!mu:mu)continue;for(const k of[a,b,c])if(!v||!N[k+1]){N[k]+=x;N[k+1]+=y||1e-6;N[k+2]+=z}}
 for(let i=0;i<n*3;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])*(N[i+1]<0?-1:1)||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}g.setAttribute('normal',new THREE.BufferAttribute(N,3));const o=new THREE.Mesh(g,m);o.receiveShadow=true;o.frustumCulled=false;return o}

/* montañas de 5,5 a 94 km: la tira trae color, normal, distancia y silueta; la luz es la del juego y la bruma depende de la distancia de cada punto */
function horTira(D,E,night){const h=D.h,R0=h.R+70,NS=128,NV=6,p=[],u=[],ix=[];for(let j=0;j<=NV;j++){const e=h.e1+(h.e0-h.e1)*j/NV,y=3+(h.ym||0)+R0*Math.tan(e*Math.PI/180);for(let i=0;i<=NS;i++){const a=i/NS*Math.PI*2;p.push(h.cx+Math.cos(a)*R0,y,h.cz+Math.sin(a)*R0);u.push(i/NS,j/NV);if(i<NS&&j<NV){const q=j*(NS+1)+i;ix.push(q,q+1,q+NS+1,q+1,q+NS+2,q+NS+1)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);
 const m=new THREE.ShaderMaterial({uniforms:Object.assign({uT:{value:D.f},uSd:{value:SUND},uSc:{value:sun.color},uSi:{value:sun.intensity},uHc:{value:hemi.color},uGc:{value:hemi.groundColor},uHi:{value:hemi.intensity},uG:{value:new THREE.Vector3(1,1,1)},uE:{value:.5/(h.H*3)}},HU),side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:'varying vec2 vU;varying vec3 vV;void main(){vU=uv;vV=position-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=min(gl_Position.z,gl_Position.w*.99999);}',
  fragmentShader:HBRU+`uniform sampler2D uT;uniform vec3 uSd,uSc,uHc,uGc,uG;uniform float uSi,uHi,uE;varying vec2 vU;varying vec3 vV;
void main(){float v=clamp(vU.y/3.,uE,1./3.-uE);vec4 k=texture2D(uT,vec2(vU.x,1./3.-v));if(k.r<.03)discard;vec3 c=texture2D(uT,vec2(vU.x,1.-v)).rgb,d=texture2D(uT,vec2(vU.x,2./3.-v)).rgb;
 c*=c*(c*.305306+.682171)+.012523;vec2 n=d.rg*2.-1.;vec3 N=normalize(vec3(n.x*1.7,sqrt(max(.04,1.-dot(n,n))),n.y*1.7));float l=max(dot(N,uSd),0.);
 gl_FragColor=vec4(c*uG*(uSc*uSi*l*(1.-uHw*.85)+mix(uGc,uHc,N.y*.5+.5)*uHi*(1.+uHw*.6))*mix(1.,.05,uHn),smoothstep(.12,.88,k.r));
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 gl_FragColor.rgb=hBruma(gl_FragColor.rgb,5500.*pow(17.0909,d.b),normalize(vV));}`});
 const o=new THREE.Mesh(g,m);o.renderOrder=4.5;o.frustumCulled=false;return o}

/* hileras de copas: una placa por tramo de bosque, con foto de una hilera real de árboles; se eligen según lo que crece en la zona.
   Cada placa se inclina con la ladera (ks) y baja hasta apoyar (kd): derechas, en un cerro asomaban como peines */
const HCL={pine:0,broad:1,poplar:1,cypress:3,palm:4,shrub:5};
function horClase(E){const s={};let t=0;for(const[k,v]of E.tr)if(k!=='shrub'){s[k]=v;t+=v}if(!t)return()=>5;const P=(s.pine||0)/t,B=((s.broad||0)+(s.poplar||0))/t;
 return r=>{if(E.dry&&(s.pine||s.cypress||B))return r<.72?3:5;if(s.palm&&r<(s.palm/t)*1.1)return 4;if(s.cypress)return r<.6?3:1;if(P>.65)return r<.72?0:2;if(P>.15)return r<P*.7?0:r<P*.7+.45?2:1;return 1}}
function horHileras(D,E,n,night){if(!n)return null;const h=D.h,cl=horClase(E),a=new Float32Array(n*4),b=new Float32Array(n*4),p=new Float32Array(n),r=rng(7);for(let i=0;i<n;i++){if(D.ks)p[i]=D.ks[i]*.01;a[i*4]=D.kx[i]*.2+h.cx;a[i*4+1]=D.ky[i]*.1-.35-(D.kd?D.kd[i]*.2:0);a[i*4+2]=D.kz[i]*.2+h.cz;a[i*4+3]=D.ka[i]/65536*Math.PI*2;b[i*4]=D.kw[i]*.5*(r()<.5?-1:1);b[i*4+1]=D.kh[i]*.15;b[i*4+2]=cl(r())*2+(r()<.5?0:1);b[i*4+3]=.82+r()*.36}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);
 g.setAttribute('iA',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('iB',new THREE.InstancedBufferAttribute(b,4));g.setAttribute('iS',new THREE.InstancedBufferAttribute(p,1));g.instanceCount=n;
 const m=new THREE.MeshLambertMaterial({map:HOR.tb,alphaTest:.42,side:THREE.DoubleSide,fog:false,color:0xffffff});m.alphaToCoverage=S.set.q<2;m.userData.ver=1;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,HU,{uHt:{value:D.c},uHc:{value:new THREE.Vector3(h.cx,h.cz,h.R)},uHq:{value:new THREE.Vector3(...h.fp)}});s.vertexShader=s.vertexShader.replace('void main() {','attribute vec4 iA,iB;attribute float iS;uniform sampler2D uHt;uniform vec3 uHc,uHq;varying vec3 vHp,vHq;varying vec3 vHl;\nvoid main() {').replace('#include <uv_vertex>','{float f=floor(iB.z*.5),q=mod(iB.z,2.);vUv=uv;vHq=vec3((uv.x+q)*.5,f*170.+1.,uv.y);vec2 hq=(iA.xz-uHc.xy)/uHc.z,hu=clamp(hq*1.6/(abs(hq)+.6)*.5+.5,.003,.997);vec3 hc=texture2D(uHt,vec2(hu.x,1.-hu.y*.5)).rgb;hc=(hc*(hc*(hc*.305306+.682171)+.012523))/uHq;vHl=mix(vec3(1.),clamp(hc,.5,1.7),.55);}')
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(sin(iA.w)*.55+cos(iA.w)*position.x*.5,.62+position.y*.4,cos(iA.w)*.55-sin(iA.w)*position.x*.5));')
   .replace('#include <begin_vertex>','vec3 transformed=iA.xyz+vec3(cos(iA.w)*position.x*iB.x,position.y*iB.y+position.x*iB.x*iS,-sin(iA.w)*position.x*iB.x);vHp=transformed;vHl*=iB.w*(.66+.42*position.y);').replace('#include <project_vertex>','vec4 mvPosition=viewMatrix*vec4(transformed,1.);gl_Position=projectionMatrix*mvPosition;').replace('#include <worldpos_vertex>','vec4 worldPosition=vec4(transformed,1.);');
  s.fragmentShader=s.fragmentShader.replace('void main() {',HBRU+'uniform float uHf;varying vec3 vHp,vHq,vHl;\nvoid main() {').replace('#include <map_fragment>',`{float e=1.5*fwidth(vHq.z),v=max(vHq.z*(1.+min(e,.6)),min(e,.5)*.5);vec2 q=vec2(vHq.x,1.-(vHq.y+(1.-min(v,1.))*167.)/1024.);vec4 k=mapTexelToLinear(texture2D(map,q));vec2 tx=dFdx(q)*1024.,ty=dFdy(q)*1024.;float m=max(dot(tx,tx),dot(ty,ty)),b=fract(vHq.x*2.);b=min(b,1.-b);
  /* arriba se corta antes de que la foto se mezcle con la de al lado; al costado, contorno irregular de follaje */
  diffuseColor.a*=v>1.-min(sqrt(m)+1.,16.)/167.||v>b*10.+.11*sin(v*61.+vHq.y)+.07*sin(v*143.+vHq.y)?0.:k.a*(1.+.30*max(0.,.5*log2(m)));diffuseColor.rgb*=k.rgb*vHl*uHf;}`).replace(/\( gl_FrontFacing \) \?/g,'true ?')
   .replace('#include <fog_fragment>','{vec3 v=vHp-uHo;float l=length(v);v/=l;float s=max(dot(v,uHsd),0.);/* a contraluz las copas dejan pasar el sol */gl_FragColor.rgb=hBruma(gl_FragColor.rgb*mix(1.,.10,uHn)*(1.+uHsc*s*s*2.4),l,v);}')};m.customProgramCacheKey=()=>'hhil';
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o}

/* edificios: planta, altura y rumbo reales. Las ventanas se calculan en metros (un piso cada 3 m), así no se estiran con el tamaño */
function horEdif(D,E,n,night){if(!n)return null;const h=D.h,A=new Float32Array(n*4),B=new Float32Array(n*4),M=new Uint8Array(n*4),T=new Uint8Array(n*4),r=rng(11),c=new THREE.Color();
 for(let i=0;i<n;i++){A[i*4]=D.ex[i]*.2+h.cx;A[i*4+1]=D.ey[i]*.1-1.2;A[i*4+2]=D.ez[i]*.2+h.cz;A[i*4+3]=D.ea[i]/65536*Math.PI*2;B[i*4]=D.el[i]*.1;B[i*4+1]=lugLejos(h.id,A[i*4],A[i*4+2],D.eh[i]*.1)+1.2;B[i*4+2]=D.ew[i]*.1;B[i*4+3]=D.et[i]+r()*.99;
  const v=.76+r()*.18;c.setHex(h.mu[D.em[i]]);M[i*4]=Math.min(255,c.r*255*v);M[i*4+1]=Math.min(255,c.g*255*v);M[i*4+2]=Math.min(255,c.b*255*v);M[i*4+3]=r()*255;
  if(D.er[i]===255){T[i*4]=D.e1[i];T[i*4+1]=D.e2[i];T[i*4+2]=D.e3[i]}else{c.setHex(h.te[D.er[i]&3]);T[i*4]=c.r*255*v;T[i*4+1]=c.g*255*v;T[i*4+2]=c.b*255*v}T[i*4+3]=r()*255}
 const g=G('hedi',()=>{const p=[],nn=[],k=[],ix=[],q=(P,N,t)=>{const b=p.length/3;P.forEach((v,i)=>{p.push(...v);nn.push(...N);k.push(t)});for(let i=2;i<P.length;i++)ix.push(b,b+i-1,b+i)};
  // muros (k 0 y 1: largo o ancho), techo a dos aguas con la cumbrera a lo largo (k 2) y los dos triángulos de las puntas (k 3)
  q([[-.5,0,.5],[.5,0,.5],[.5,1,.5],[-.5,1,.5]],[0,0,1],0);q([[.5,0,-.5],[-.5,0,-.5],[-.5,1,-.5],[.5,1,-.5]],[0,0,-1],0);q([[.5,0,.5],[.5,0,-.5],[.5,1,-.5],[.5,1,.5]],[1,0,0],1);q([[-.5,0,-.5],[-.5,0,.5],[-.5,1,.5],[-.5,1,-.5]],[-1,0,0],1);
  q([[-.5,1,.5],[.5,1,.5],[.5,2,0],[-.5,2,0]],[0,1,1],2);q([[.5,1,-.5],[-.5,1,-.5],[-.5,2,0],[.5,2,0]],[0,1,-1],2);q([[.5,1,.5],[.5,1,-.5],[.5,2,0]],[1,0,0],3);q([[-.5,1,-.5],[-.5,1,.5],[-.5,2,0]],[-1,0,0],3);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(k,1));g.setIndex(ix);return g});
 const ig=new THREE.InstancedBufferGeometry();ig.index=g.index;for(const k in g.attributes)ig.setAttribute(k,g.attributes[k]);ig.setAttribute('iA',new THREE.InstancedBufferAttribute(A,4));ig.setAttribute('iB',new THREE.InstancedBufferAttribute(B,4));ig.setAttribute('iM',new THREE.InstancedBufferAttribute(M,4,true));ig.setAttribute('iT',new THREE.InstancedBufferAttribute(T,4,true));ig.instanceCount=n;
 const m=new THREE.MeshLambertMaterial({color:0xffffff,fog:false});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,HU,NLU);s.vertexShader=s.vertexShader.replace('void main() {',`attribute vec4 iA,iB,iM,iT;attribute float aK;varying vec3 vHp,vHu,vHg;varying vec4 vHm;varying float vHk,vHz,vHl;uniform sampler2D uNL;uniform vec4 uNLb;uniform float uNLo;
void main() {float eT=floor(iB.w),eC=eT==1.?iB.z*(.26+.16*fract(iB.w)):eT==3.?iB.z*.06:.0;vec3 eS=vec3(position.x*iB.x,min(position.y,1.)*iB.y+max(position.y-1.,0.)*eC,position.z*iB.z);float ca=cos(iA.w),sa=sin(iA.w);`)
   .replace('#include <beginnormal_vertex>',`vec3 eN=aK>1.5&&aK<2.5?normalize(vec3(0.,iB.z*.5,normal.z*eC)):normal;vec3 objectNormal=vec3(eN.x*ca-eN.z*sa,eN.y,eN.x*sa+eN.z*ca);`)
   .replace('#include <begin_vertex>',`vec3 transformed=iA.xyz+vec3(eS.x*ca-eS.z*sa,eS.y,eS.x*sa+eS.z*ca);vHp=transformed;vHk=aK;vHu=vec3(aK<.5?eS.x+iB.x*.5:eS.z+iB.z*.5,eS.y-1.2,iB.y-1.2);vHz=eT+.5;vHm=vec4(aK>1.5&&aK<2.5?iT.rgb:iM.rgb,iM.w);vHm.rgb*=vHm.rgb;vHg=vec3(iA.y,iB.x,iB.z);vHl=uNLo>.5?mix(.10,.62,smoothstep(.02,.8,texture2D(uNL,(iA.xz-uNLb.xy)*uNLb.zw).r)):1.;`)
   .replace('#include <project_vertex>','vec4 mvPosition=viewMatrix*vec4(transformed,1.);gl_Position=projectionMatrix*mvPosition;').replace('#include <worldpos_vertex>','vec4 worldPosition=vec4(transformed,1.);').replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\n vIndirectFront*=1.32;');
  s.fragmentShader=s.fragmentShader.replace('void main() {',HBRU+'varying vec3 vHp,vHu,vHg;varying vec4 vHm;varying float vHk,vHz,vHl;\nvoid main() {vec3 eL=vec3(0.);').replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 c=vHm.rgb;float tp=floor(vHz);if(vHk<1.5||vHk>2.5){float ph=tp==3.?4.6:3.1,an=tp==2.?1.9:tp==3.?5.2:2.7+1.3*fract(vHm.w*7.3);vec2 q=vec2(vHu.x/an,vHu.y/ph),id=floor(q),f=q-id,w=fwidth(q);float md=smoothstep(.75,.28,max(w.x,w.y));w=max(w,vec2(.001));
   float es=fract(vHm.w*13.7),bal=tp==0.&&es>.42?1.:0.,pb=tp==0.&&id.y==0.&&vHu.z>9.?1.:0.;vec4 b=tp==2.?vec4(.05,.95,.12,.92):tp==3.?vec4(.12,.88,.62,.86):pb>.5?vec4(.08,.92,.06,.82):bal>.5?vec4(.14,.86,.10,.80):vec4(.28,.72,.26,.78);float v=clamp((f.x-b.x)/w.x+.5,0.,1.)*clamp((b.y-f.x)/w.x+.5,0.,1.)*clamp((f.y-b.z)/w.y+.5,0.,1.)*clamp((b.w-f.y)/w.y+.5,0.,1.),me=(b.y-b.x)*(b.w-b.z);
   float en=step(0.,vHu.y)*step(id.y*ph+ph*.9,vHu.z)*(vHk<1.5?1.:0.);v=mix(me,v,md)*en;float hk=floor(vHm.w*255.+.5)*.37,hz=hAz(id+hk);
   vec3 vi=tp==2.?mix(vec3(.045,.062,.08),vec3(.10,.14,.18),hz):mix(vec3(.018,.022,.028),vec3(.06,.07,.08),hz*hz);vi+=uHh*uHh*.10*(1.-uHn);
   // detalle de fachada, solo de cerca: losa o balcón con su sombra, marco claro de la ventana y cornisa
   if(md>0.&&en>0.&&tp<2.){float cx=abs(f.x-.5),lo=smoothstep(.12,.06,f.y),so=smoothstep(.70,.98,f.y);if(bal>.5){c=mix(c,c*1.12+.02,lo*md);c*=1.-.42*so*md;vi*=1.-.35*so;float ba=step(f.y,.36)*step(.10,f.y);v*=1.-.45*ba*md;}else c=mix(c,c*1.10+.03,md*smoothstep(.055,.03,abs(max(cx-(b.y-b.x)*.5,abs(f.y-(b.z+b.w)*.5)-(b.w-b.z)*.5)-.03)));}
   if(tp==3.)c*=1.-.10*md*step(.5,fract(vHu.x*1.6));c=mix(c,vi,v*(tp==3.?.7:.92));if(tp<1.){float co=vHu.z-vHu.y;c*=1.+.10*step(co,.55)-.30*step(.55,co)*smoothstep(1.3,.55,co)*md;}
   c*=.72+.28*smoothstep(-.3,4.5,vHu.y);if(uHn>.5){float pl=tp==2.?.42:tp==3.?.15:.28;float lv=max(0.,ceil(log2(max(w.x,w.y)*2.4))),hg=hAz(floor(q/exp2(lv))+hk+lv*7.1);
   // de lejos las ventanas se agrupan de a 2, 4, 8…: siguen siendo puntos de luz y no titilan al moverse
   eL=mix(vec3(1.,.72,.40),vec3(.82,.90,1.),step(.72,fract(hg*31.)))*mix(step(hg,pl)*(.35+.75*fract(hg*17.)),pl*.72*(.15+2.55*hg*hg),smoothstep(0.,3.,lv))*v;}}
  diffuseColor.rgb=c;}`).replace('#include <fog_fragment>',`{vec3 v=vHp-uHo;float l=length(v);gl_FragColor.rgb=hBruma(gl_FragColor.rgb*vHl+eL*uHn,l,v/l);}`)};m.customProgramCacheKey=()=>'hedi';
 const o=new THREE.Mesh(ig,m);o.frustumCulled=false;return o}

/* luces de noche: ventanas y calles de los pueblos que de verdad se ven desde la pista */
function horLuces(D,q){const h=D.h,n=Math.round(h.n[5]*[1,1,.8,.6][q]),p=new Float32Array(n*3),c=new Float32Array(n*3),r=rng(3);if(!n)return null;const L=h.n[5];for(let i=0;i<n;i++){const j=(i*7919)%L;p[i*3]=D.lx[j]*.2+h.cx;p[i*3+1]=D.ly[j]*.1;p[i*3+2]=D.lz[j]*.2+h.cz;const f=r(),v=.35+r()*.65;c[i*3]=v;c[i*3+1]=v*(f<.7?.72:.9);c[i*3+2]=v*(f<.7?.38:.95)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));const o=new THREE.Points(g,new THREE.PointsMaterial({map:texFlood,size:3.4,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false}));o.frustumCulled=false;return o}

/* árboles sueltos, en su lugar real, con fotos de árboles escaneados (un plano por árbol: cuesta un tercio que los tres cruzados de antes);
   álamos y cipreses salen de las mismas fotos, más angostas. Palmeras y arbustos, con el dibujo anterior. En Baja, los geométricos */
function horArbol(D,o){const{E,night,near,excl,W,RUN,isF,grp}=o,h=D.h,q=S.set.q,RQ=q<3,n=Math.round(h.n[2]*[1,.8,.6,.35][q]),sh=E.tr.find(t=>t[0]==='shrub'),tr=E.tr.filter(t=>t[0]!=='shrub'),su=tr.reduce((a,t)=>a+t[1],0)||1,L={},r=rng(23),lib=W/2+RUN+(isF?7:5);
 const alt={pine:RQ?6.84:5.95,broad:RQ?6.63:5.35,cypress:RQ?7.69:7.2,poplar:RQ?8.29:8,palm:RQ?5.655:5.6,shrub:1.25};
 const clase=k=>{if(k>=200)return'shrub';let v=k/200*su;for(const t of tr){v-=t[1];if(v<=0)return t[0]}return tr.length?tr[0][0]:'broad'};
 for(let i=0;i<n;i++){const x=D.ax[i]*.2+h.cx,z=D.az[i]*.2+h.cz,k=clase(D.ak[i]),d=near(x,z,60);if(d<(i<(h.arr||0)?o.WV+1:lib)||excl.some(e=>Math.hypot(x-e[0],z-e[1])<e[2]))continue;const al=D.ah[i]*.15,cA=RQ&&window.cineArb&&k!=='shrub',kk=cA?(k==='pine'||k==='cypress'?'pine':k==='palm'?k:'broad'):k;
  // las fotos vienen en metros reales (abeto 17 m, frondosa 9,8 m de promedio); el resto, con la altura de su dibujo
  const s=al/(cA?(kk==='pine'?17.2:kk==='palm'?11.5:9.8):alt[k]),an=k==='cypress'?.42:k==='poplar'?.55:k==='palm'&&!cA?.8:1;(L[kk]||(L[kk]=[])).push(x,D.ay[i]*.1-.12,z,s*an,s,r(),(al>3&&d<lib+34)?1:0);
  // sombra de contacto al pie, solo donde el terreno es llano
  if(d<lib+45&&(o.RL||Math.abs(D.ay[i])<2))o.apy(x,z,0,0,0,.12*al/6,(k==='shrub'?1.3:k==='cypress'?1.1:1.9)*Math.min(1.7,al/6),.62)}
 // luz media de cada dibujo (lineal) y cuánto refleja cada especie respecto del bosque de la zona
 const fl=hLum(h.fp)*o.g0,TX={pine:.0681,broad:.109,palm:.112},TI={broad:.192,pine:.088,cypress:.088,poplar:.222,palm:.279,shrub:.219},KE={pine:.95,cypress:.85,broad:1.22,poplar:1.25,palm:1.35,shrub:1.3};
 const m4=new THREE.Matrix4(),qq=new THREE.Quaternion(),v=new THREE.Vector3(),e=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),c=new THREE.Color(),[tiM,tiD]=RQ?treeMats():[null,null];
 for(const k in L){const A=L[k],N=A.length/7,cA=RQ&&window.cineArb&&k!=='shrub'?cineArb(k):null,im=new THREE.InstancedMesh(cA?cA.g:RQ?treeImpGeo(k):o.TG[k],cA?cA.m:RQ?tiM:o.treeM,N);if(RQ)im.customDepthMaterial=cA?cA.d:tiD;im.userData.keep=true;
  for(let i=0;i<N;i++){const j=i*7;qq.setFromAxisAngle(UP,A[j+5]*6.283);im.setMatrixAt(i,m4.compose(v.set(A[j],A[j+1],A[j+2]),qq,e.set(A[j+3],A[j+4],A[j+3])));const l=(RQ?fl*KE[k]/(cA?TX[k]:TI[k])*(.84+((A[j+5]*7.3)%1)*.34):.62+A[j+5]*.3)*(night?.5:1);/* de noche los focos apuntan a la pista, no a las copas */im.setColorAt(i,cA?c.setScalar(l):RQ?c.setRGB(l,l*.97,l*.9):c.setRGB(l*.98,l*.92,l*.74))}
  im.castShadow=!night;im.receiveShadow=!cA;im.frustumCulled=false;im.userData.nl=1;grp.add(im);HOR.m.arb.push(im)}}

/* arma todo para la pista recién construida; si el archivo falló, queda el pasto liso con árboles al azar (track.js) */
function horArma(o){const D=HOR.d[o.T.id];if(!D)return false;const{E,night,grp}=o,q=S.set.q,RQ=q<3,h=D.h;HOR.m={arb:[]};
 // con qué factor se lleva el color del satélite a la escala de luz del juego: el pasto de la foto tiene que dar el pasto del juego
 const cg=C(o.ug(E.grass)),urb=!!o.T.urb,lp=hLum([cg.r,cg.g,cg.b])*.4916;HOR.m.lp=lp;o.g0=lp/hLum(h.gp);
 texGrass.repeat.set(1,1);const pm=RQ?photoMat(urb?'asph':'grass',urb?0x9d9ea0:o.ug(E.grass)):o.lam(urb?0x8f8d88:E.grass,{map:texGrass});if(urb){if(o.night&&!S.set.q)pm.color.multiplyScalar(1.5);/* de noche los focos alumbran parejo de muro a muro */HOR.m.urb=pm.color.clone()}else if(!RQ)pm.color.copy(cg).multiplyScalar(.58);/* Baja no lleva foto de pasto: mismo verde que las otras calidades, sin flúo */if(!RQ)pm.onBeforeCompile=s=>{s.uniforms.uMac={value:texMacro};s.fragmentShader=s.fragmentShader.replace('void main() {','uniform sampler2D uMac;\nvoid main() {')};
 horPiso(pm,D,urb?cg.clone().multiplyScalar(.4916):null);if(urb)cliPiso(pm,.46,170);/* calle: el piso de al lado también se moja */if(o.RL){const b=o.RL.malla(pm);b.userData.nl=1;b.renderOrder=2;grp.add(b)}const t=horMalla(D,pm);t.userData.nl=1;t.renderOrder=2;/* de adelante hacia atrás: autos, pista, árboles y edificios, terreno, hileras, cielo y montañas */grp.add(t);HOR.m.piso=pm;HOR.m.fl=hLum(h.fp)*1.05;
 const f=horTira(D,E,night);grp.add(f);HOR.m.tira=f.material;const hi=horHileras(D,E,Math.round(h.n[3]*[1,.9,.75,.4][q]),night);if(hi){hi.renderOrder=2.5;grp.add(hi);HOR.m.hil=hi.material}
 const ed=horEdif(D,E,Math.round(h.n[4]*[1,.85,.65,.4][q]),night);if(ed)grp.add(ed);if(night){const l=horLuces(D,q);if(l)grp.add(l)}
 horArbol(D,o);cerArma(D,o);
 // alcance de la vista en metros (contraste a 1/e), según el clima del lugar y la hora
 HOR.vis=night?9000:E.oc?11000:E.dusk?14000:E.morn?13000:E.dry?22000:18000;HOR.gl=night||E.oc?[0,0,0]:E.crep?[.17,.075,.035]:E.dusk?[.46,.30,.13]:E.morn?[.27,.21,.12]:[.13,.115,.085];HOR.on=true;HOR.id=o.T.id;return true}
// una vez por cuadro: bruma según el clima, y el pasto de lejos sigue al de cerca (que cambia con la lluvia)
function horCuadro(){if(!HOR.on||!trk||!scene.fog)return;cerCuadro();const f=scene.fog,n0=f.n0??f.near,f0=f.f0??f.far,h=f.mv?clamp((f0-f.far)/Math.max(1,f0-1500),0,1):0,k=lerp(1/HOR.vis,2.7/Math.min(1500,Math.max(380,f.far)),h);HU.uHo.value=CLI.u.cam.value;HU.uHb.value.set(k*lerp(.86,1,h),k,k*lerp(1.22,1,h));HU.uHh.value.copy(f.color);HU.uHn.value=trk.night?1:0;HU.uHw.value=CLI.u.nu.value;{const g=HOR.gl||[0,0,0],k=(1-CLI.u.nu.value)*(1-h);HU.uHsc.value.set(g[0]*k,g[1]*k,g[2]*k)}
 HU.uHz.value.copy(f.color).lerp(HOR.zen||(HOR.zen=new THREE.Color(.30,.46,.72)),(1-CLI.u.nu.value)*(trk.night?0:.55)).multiplyScalar(trk.night?.6:1);
 if(HOR.pt!==trk){HOR.pt=trk;if(RQ3())cinePasto()}
 const m=HOR.m.piso;if(m){const c=m.color,u=m.userData.hu,ag=Math.min(1,CINE.wet.value*2);let l;if(HOR.m.urb){l=HOR.m.lp*(1-.2*ag);c.copy(HOR.m.urb).multiplyScalar(1-.42*ag);u.uHd.value=1/Math.max(1e-4,hLum([c.r,c.g,c.b])*(RQ3()?.486:.4916))}else{l=hLum([c.r,c.g,c.b])*.4916;u.uHd.value=1/Math.max(1e-4,l)}
  const gp=HOR.d[HOR.id].h.gp,lg=m.userData.hor.lg,lc=Math.max(1e-4,hLum([c.r,c.g,c.b])),tn=(a,b)=>l/lg*(HOR.m.urb?1:lerp(1,clamp(a/lc/(b/lg),.5,1.7),.65));
  // el color lejano toma el tono del pasto del juego, no solo su brillo: la foto satelital es más apagada
  u.uHg.value.set(tn(c.r,gp[0]),tn(c.g,gp[1]),tn(c.b,gp[2]));HU.uHf.value=l/m.userData.hor.lg*HOR.m.fl/.06;const t=HOR.m.tira;if(t){t.uniforms.uG.value.copy(u.uHg.value);t.uniforms.uSi.value=sun.intensity;t.uniforms.uHi.value=hemi.intensity}}}
{const q0=cliCuadro;cliCuadro=function(){q0();horCuadro()}}
/* yates amarrados en el agua real del puerto: un solo pedido de dibujo para todos (antes eran tres mallas por barco) */
function horYates(L,o){const P=L.filter(q=>o.near(q[0],q[1],60)>o.W/2+o.WV+4);if(!P.length)return;
 const g=G('hyat',()=>{const p=[],c=[],ix=[],pone=(V,F,k)=>{const b=p.length/3;V.forEach(v=>{p.push(...v);c.push(...k)});F.forEach(f=>{for(let i=2;i<f.length;i++)ix.push(b+f[0],b+f[i-1],b+f[i])})},bl=(x0,x1,y0,y1,z0,z1,k,pr=0)=>{const V=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0+pr],[x1,y1,z0+pr],[x1,y1,z1-pr],[x0,y1,z1-pr]];for(const f of[[3,2,6,7],[1,0,4,5],[2,1,5,6],[0,3,7,4],[7,6,5,4]])pone(f.map(i=>V[i]),[[0,1,2,3]],k)};
  const w=[.93,.94,.95],d=[.10,.12,.15];// casco con proa en punta hacia +z, largo 1
  const H=[[-.13,.10,-.5],[.13,.10,-.5],[.14,.10,.12],[0,.115,.5],[-.14,.10,.12]],B=H.map(v=>[v[0]*.78,-.02,v[2]*.94]);for(let i=0;i<5;i++){const j=(i+1)%5;pone([B[j],B[i],H[i],H[j]],[[3,2,1,0]],w)}pone(H,[[4,3,2,1,0]],[.74,.62,.47]);
  bl(-.10,.10,.10,.150,-.34,.16,w,.02);bl(-.102,.102,.112,.138,-.30,.14,d,.01);bl(-.085,.085,.150,.195,-.26,.06,w,.03);bl(-.087,.087,.160,.184,-.22,.05,d,.02);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g});
 const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:new THREE.Color(o.night?0x30261a:0)}),im=new THREE.InstancedMesh(g,m,P.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),s=new THREE.Vector3(),U=new THREE.Vector3(0,1,0),r=rng(17);
 P.forEach((a,i)=>{const l=16+r()*r()*34;im.setMatrixAt(i,M.compose(v.set(a[0],o.ny-.06,a[1]),q.setFromAxisAngle(U,a[2]+(r()-.5)*.12),s.set(l,l,l)))});im.userData.keep=true;im.userData.yat=1;im.frustumCulled=false;o.g.add(im)}
