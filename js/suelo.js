/* suelo.js — los bordes de la pista: dónde termina el asfalto y empieza el pasto o la leca, y las matas que crecen ahí.
   Un borde recto o difuminado es lo que más delata a un juego. Acá cada borde lo recorta el propio dibujo del material: las piedras de la leca se desparraman
   sobre el pasto y la tierra asoma entre las matas. Fotos y briznas escaneadas de Poly Haven (CC0): tex/grav_c.jpg, tex/tierra.jpg, tex/mata.webp */
const SUE={t:{},dec:'vec3 sDec(vec3 c){return c*(c*(c*.305306+.682171)+.012523);}\n'};
const sueTex=(k,srgb)=>{if(SUE.t[k])return SUE.t[k];const t=SUE.t[k]=new THREE.TextureLoader().load('tex/'+k);t.anisotropy=Math.min(k==='mata.webp'?2:8,R.capabilities.getMaxAnisotropy());if(k!=='mata.webp')t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.encoding=THREE.sRGBEncoding;return t};
/* pared de gomas: cubiertas modeladas y pintadas en Blender (trabajo propio), con su sombra ya puesta; 4,8 m por repetición */
const GOL=()=>S.set.q<3?4.8:2.4;
function gomaMat(up){const q=S.set.q;if(q>2)return new THREE.MeshLambertMaterial(up?{map:texTireT}:{map:texTireF,side:THREE.DoubleSide});const o={map:sueTex(up?'gomas_t.jpg':'gomas.jpg',1)};if(!up)o.side=THREE.DoubleSide;const m=q?new THREE.MeshLambertMaterial(o):new THREE.MeshStandardMaterial(Object.assign(o,{roughness:.86,metalness:0},up?{}:{normalMap:sueTex('gomas_n.jpg'),normalScale:new THREE.Vector2(.9,.9)}));m.color.setScalar(up?1.05:1.5);return m}
/* karting: la barrera de verdad son bloques de plástico rojos y blancos de 1,2 x 0,6 m (modelo propio); las gomas quedan detrás, del lado de afuera de las curvas */
function bloqMat(up){const q=S.set.q,o={map:sueTex(up?'bloques_t.jpg':'bloques.jpg',1)};if(!up)o.side=THREE.DoubleSide;const m=q?new THREE.MeshLambertMaterial(o):new THREE.MeshStandardMaterial(Object.assign(o,{roughness:.52,metalness:0},up?{}:{normalMap:sueTex('bloques_n.jpg'),normalScale:new THREE.Vector2(.8,.8)}));m.color.setScalar(up?1:1.55);return m}
/* leca: la cinta lleva su ancho en cada punto (an), así el sombreador sabe a cuántos metros del borde está cada píxel. Del lado del pasto se desparrama en
   piedras sueltas, del lado del asfalto termina casi neta, y encima van las rayas del rastrillo */
function gravPatch(m){const p=m.onBeforeCompile,k0=m.customProgramCacheKey,ps=p?p.toString():'';m.userData.an=1;m.onBeforeCompile=function(s,r){if(p)p.call(this,s,r);
  s.vertexShader=s.vertexShader.replace('void main() {','attribute vec3 sm;attribute float an;varying vec3 vGs;varying vec2 vGu;\nvoid main() {').replace('#include <begin_vertex>','#include <begin_vertex>\n vGs=sm;vGu=vec2(uv.x,an);');
  s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 vGs;varying vec2 vGu;\nvoid main() {').replace('#include <color_fragment>',`#include <color_fragment>
  #ifdef USE_MAP
  {float u=vGs.x>0.?vGu.x:1.-vGu.x,di=u*vGu.y,de=(1.-u)*vGu.y,z=1./gl_FragCoord.w,g=dot(texelColor.rgb,vec3(.667)),n=texture2D(uMac,vWXZ*.55).r*.6+texture2D(uMac,vWXZ*2.1+.2).r*.4;
   if(de<(n-.30)*.95+(g-1.)*.16||di<(n-.46)*.26+(g-1.)*.05)discard;
   float ra=abs(fract(vGs.x*8.7+(n-.5)*.5)-.5)*2.;diffuseColor.rgb*=1.+(ra-.5)*.20*(1.-smoothstep(.014,.05,.0015*z));
   diffuseColor.rgb*=mix(vec3(1.),vec3(.66,.63,.54),(1.-smoothstep(0.,.8,de-(n-.30)*.9))*.6);}
  #endif`);hulPon(s,'vWXZ','huLec')};m.customProgramCacheKey=function(){return(k0===THREE.Material.prototype.customProgramCacheKey?ps:k0.call(this))+'|gr'};return m}
/* matas: rectángulos cruzados con briznas de verdad, cortas al borde del asfalto (ahí se corta el pasto) y largas al pie de las barreras, donde no llega la máquina.
   L = [x, y, z, giro, ancho, alto, dibujo 0 a 7, tono (negativo: mata seca)]; van en tramos de 64 m, y el que no se ve no se dibuja */
function mataArma(L,col,cua){if(!L.length)return[];const T=new Map(),o=[];for(const a of L){const k=a[8];let t=T.get(k);if(!t)T.set(k,t=[]);t.push(a)}
 const P=[],U=[],N=[],I=[];for(let q=0;q<cua;q++){const g=q?Math.PI*.42:0,c=Math.cos(g),s=Math.sin(g),b=q*4;P.push(-.5*c,0,.5*s,.5*c,0,-.5*s,.5*c,1,-.5*s,-.5*c,1,.5*s);U.push(0,0,1,0,1,1,0,1);for(let i=0;i<4;i++)N.push(0,1,0);I.push(b,b+1,b+2,b,b+2,b+3,b,b+2,b+1,b,b+3,b+2)/* de los dos lados con la misma luz de arriba: con DoubleSide la cara de atrás salía negra */}
 const m=new THREE.MeshLambertMaterial({color:0xffffff,alphaTest:.4});m.userData.moj=HOR.m&&HOR.m.piso?0:.35;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uMac:{value:texMacro},uOt:{value:col},uMvP:MATU.pa,tMa:{value:sueTex('mata.webp')},tHuM:HUL.u.tHuM,uHuV:HUL.u.uHuV});
  s.vertexShader=s.vertexShader.replace('void main() {','attribute vec4 iP,iS;varying vec3 vMa;varying vec2 vOw;\n'+HULV+'void main() {').replace('#include <begin_vertex>',`vec3 mC=-(viewMatrix[3].xyz*mat3(viewMatrix));/* la cámara sale de la matriz: a los materiales simples no les llega cameraPosition */float mD=distance(mC.xz,iP.xz),mE=(1.-smoothstep(48.,82.,mD))*huAl(iP.xz);vec3 mP=vec3(position.x*iS.x,position.y*iS.y*mE-.012,position.z*iS.x);{float c=cos(iP.w),s=sin(iP.w);mP=vec3(c*mP.x+s*mP.z,mP.y,c*mP.z-s*mP.x)+iP.xyz;}
   vMa=vec3((uv.x+iS.z)*.125,uv.y,iS.w);vOw=iP.xz;if(mE<.02)mP=vec3(0.,-1e4,0.);
#define position mP
#include <begin_vertex>
#undef position`);/* begin_vertex queda, ya con la mata en su lugar: la luz de los focos de noche se engancha ahí */
  s.fragmentShader=s.fragmentShader.replace('void main() {',`uniform sampler2D uMac,tMa;uniform vec3 uOt;varying vec3 vMa;varying vec2 vOw;${SUE.dec}${PASTF}void main() {`).replace('#include <map_fragment>',`{vec4 t=texture2D(tMa,vMa.xy);float lo=log2(max(1.,fwidth(vMa.x)*2048.));diffuseColor.a=t.a*(1.+lo*.30);vec3 c=pasto(uOt*.49,1.,1.,vOw,1./gl_FragCoord.w);float l=dot(c,vec3(.2126,.7152,.0722)),y=smoothstep(0.,.55,vMa.y);c=mix(c,vec3(1.30,1.04,.52)*l*1.12,(vMa.z<0.?.12+.30*y:.10*y));vec3 h=sDec(t.rgb)/.30;h=mix(vec3(dot(h,vec3(.3333))),h,.45);diffuseColor.rgb=c*h*abs(vMa.z)*mix(.46,1.02,y)*diffuse;}`)};
 m.customProgramCacheKey=()=>'mata';
 for(const t of T.values()){const g=new THREE.InstancedBufferGeometry(),n=t.length,A=new Float32Array(n*4),B=new Float32Array(n*4);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  let x=0,y=0,z=0,r=0;t.forEach((a,i)=>{A.set([a[0],a[1],a[2],a[3]],i*4);B.set([a[4],a[5],a[6],a[7]],i*4);x+=a[0]/n;y+=a[1]/n;z+=a[2]/n});for(const a of t)r=Math.max(r,Math.hypot(a[0]-x,a[1]-y,a[2]-z));g.setAttribute('iP',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('iS',new THREE.InstancedBufferAttribute(B,4));g.instanceCount=n;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(x,y,z),r+1);
  const e=new THREE.Mesh(g,m);e.name='mata';e.castShadow=false;e.receiveShadow=S.set.q===0;e.matrixAutoUpdate=false;e.userData.nl=1;e.userData.c=[x,z,r];o.push(e)}
 SUE.mat=o;return o}
/* césped cortado: el pasto que se ve de cerca tiene hojas de verdad, de 5 a 10 cm. Son tiras cortas paradas, siempre las mismas, que acompañan a la cámara: cada una
   queda clavada en su lugar de la pista y, cuando sale de la ventana de 20 m, reaparece adelante. Más lejos no se distinguen y de canto se leían como lomitos: sólo aparecen con la cámara baja y cerca. La forma de la pista viaja en una textura: por estación y por lado,
   dónde empieza el pasto, cuánto hay hasta la barrera o la leca, para dónde sale y a qué altura está. Un solo dibujo por cuadro. Hace falta WebGL2; Ultra y Alta */
const CES={m:null,i:0,L:0,t:null};
function cespArma(o){const{N,ds,px,pz,nx,nz,H,ok,bd,an,su,col}=o,q=S.set.q;CES.m=null;CES.i=0;if(!R.capabilities.isWebGL2||q>1)return null;
 const n=q?800:2000,AW=1024,AH=Math.ceil(N*4/AW),D=new Float32Array(AW*AH*4),L=CES.L=N*ds/Math.max(1,Math.round(N*ds/20));let hay=0;
 for(let i=0;i<N;i++)for(let k=0;k<2;k++){if(!ok[k](i))continue;const s=k?-1:1,b=bd[k](i,i),w=Math.min(an(i,k)-b,11);if(w<.4)continue;hay++;D.set([px[i]+nx[i]*s*b,pz[i]+nz[i]*s*b,H[i]+.03,w,nx[i]*s*b*.1,nz[i]*s*b*.1,su(i,s*(b+3))+.06,su(i,s*(b+9))+.06],(i*4+k*2)*4)}
 if(!hay)return null;const t=new THREE.DataTexture(D,AW,AH,THREE.RGBAFormat,THREE.FloatType);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;
 const g=new THREE.InstancedBufferGeometry(),A=new Float32Array(n*4),r=rng(4177);for(let j=0;j<n;j++)A.set([(j+r())/n*L,r(),j&1,r()],j*4);
 g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3,0,2,1,0,3,2]);g.setAttribute('iA',new THREE.InstancedBufferAttribute(A,4));g.instanceCount=n;
 const u={uMac:{value:texMacro},uOt:{value:col},uMvP:MATU.pa,tCs:{value:sueTex('cesped.webp')},tCe:{value:t},uCe:{value:new THREE.Vector4(0,L,N,ds)},uCt:{value:0},uCl:{value:q?7:8}},m=new THREE.MeshLambertMaterial({color:0xffffff,alphaTest:.42});m.userData.moj=HOR.m&&HOR.m.piso?0:.35;m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{tHuM:HUL.u.tHuM,uHuV:HUL.u.uHuV});
  s.vertexShader=s.vertexShader.replace('void main() {',`attribute vec4 iA;uniform highp sampler2D tCe;uniform highp vec4 uCe;uniform float uCt,uCl;varying vec4 vCe;varying vec2 vOw;
vec4 ceL(float i,float k){float n=mod(i,uCe.z)*4.+k;return texelFetch(tCe,ivec2(int(mod(n,1024.)),int(floor(n/1024.))),0);}
${HULV}void main() {`).replace('#include <begin_vertex>',`vec3 mP;{float s=uCe.x+mod(iA.x-uCe.x,uCe.y),e=(s-uCe.x)/uCe.y,f=s/uCe.w,i0=floor(f),k=iA.z*2.,la=.24+pow(iA.y,1.75)*10.3;f-=i0;
   vec4 a0=ceL(i0,k),a1=ceL(i0+1.,k),A=mix(a0,a1,f),B=mix(ceL(i0,k+1.),ceL(i0+1.,k+1.),f);vec3 mC=-(viewMatrix[3].xyz*mat3(viewMatrix));float lb=length(B.xy);B.xy/=max(lb,.01);/* el largo de esa flecha guarda a cuántos metros del eje empieza el pasto */
   vec3 Q=vec3(A.x+B.x*la,A.z-.078*min(la/1.55,1.)+(la<3.?B.z*la/3.:mix(B.z,B.w,(la-3.)/6.))-.012,A.y+B.y*la),D=mC-Q;float dz=length(D),r1=fract(iA.w*7.31+floor(s/uCe.y)*.37),r2=fract(iA.w*3.77+.21),an=(r2-.5)*2.4;
   float al=(1.-smoothstep(uCl*.55,uCl,dz))*smoothstep(0.,.07,min(e,1.-e))*step(la+.1,min(a0.w,a1.w))*(1.-smoothstep(.50,.80,D.y/dz))*huAl(Q.xz),h=(.055+.060*r1)*mix(.8,1.25,smoothstep(0.,2.5,la))*al,w=.34+.24*r2;
   vec2 d=normalize(vec2(D.z,-D.x));d=vec2(d.x*cos(an)-d.y*sin(an),d.x*sin(an)+d.y*cos(an));float vi=sin(uCt*2.1+Q.x*.55+Q.z*.41)*.6+sin(uCt*5.3+Q.x*1.7)*.4;
   mP=al<.02?vec3(0.,-1e4,0.):vec3(Q.x+d.x*position.x*w+vi*.10*h*position.y,Q.y+position.y*h,Q.z+d.y*position.x*w+vi*.06*h*position.y);
   vCe=vec4(uv.x*w/1.28+iA.w*9.7,uv.y,r2*r2,la+lb*10.);vOw=Q.xz;}
#define position mP
#include <begin_vertex>
#undef position`);
  s.fragmentShader=s.fragmentShader.replace('void main() {',`uniform sampler2D uMac,tCs;uniform vec3 uOt;varying vec4 vCe;varying vec2 vOw;${SUE.dec}${PASTF}void main() {`).replace('#include <map_fragment>',`{vec4 t=texture2D(tCs,vCe.xy);float lo=log2(max(1.,fwidth(vCe.x)*1024.));diffuseColor.a=t.a*(1.+lo*.30);vec3 c=pasto(uOt*.4916,1.,1.,vOw,0.)*corte(vCe.w,0.);float l=dot(c,vec3(.2126,.7152,.0722));
   c=mix(c,l*vec3(1.34,1.10,.46),vCe.z*.40*vCe.y);/* de cerca se ve cada hoja, con el pie en sombra; de lejos se funde con el suelo y sólo queda el borde */diffuseColor.rgb=c*mix(sDec(t.rgb).g/.165*mix(.58,1.32,smoothstep(0.,.95,vCe.y)),1.,smoothstep(1.4,4.6,1./gl_FragCoord.w))*diffuse;}`)};
 m.customProgramCacheKey=()=>'cesped';
 const e=new THREE.Mesh(g,m);e.name='cesped';e.frustumCulled=false;e.castShadow=false;e.receiveShadow=q===0;e.matrixAutoUpdate=false;e.userData.nl=1;e.userData.keep=true;e.userData.sinEspejo=true;CES.m=e;return e}
function cespCuadro(){const m=CES.m;if(!m||!m.parent||!trk||CES.L<1)return;const v=cam.position,T=trk,N=T.N;let i=CES.i,b=1e12;const bu=(a,e,p)=>{for(let k=a;k<=e;k+=p){const j=((k%N)+N)%N,x=T.px[j]-v.x,z=T.pz[j]-v.z,d=x*x+z*z;if(d<b){b=d;i=j}}};
 bu(i-24,i+24,1);if(b>2500){bu(0,N-1,8);bu(i-8,i+8,1)}CES.i=i;m.visible=b<3600;if(!m.visible)return;const w=cam.matrixWorld.elements,f=-(w[8]*T.tx[i]+w[10]*T.tz[i]),u=m.material.userData.u;
 u.uCe.value.x=i*T.ds+(v.x-T.px[i])*T.tx[i]+(v.z-T.pz[i])*T.tz[i]+4*f-CES.L/2;u.uCt.value=performance.now()*.001%1e3}
// una vez por cuadro: solo quedan prendidos los tramos cercanos
function sueCuadro(){/* las hojas y las matas usan el mismo verde que el suelo de esa pista, a la hora que sea */if(SUE.col&&HOR.m&&HOR.m.piso)SUE.col.copy(HOR.m.piso.color);hitCuadro(performance.now()*.001);cespCuadro();if(typeof hinCuadro==='function')hinCuadro();const L=SUE.mat;if(!L||!L.length||!L[0].parent)return;const x=cam.position.x,z=cam.position.z;for(const o of L){const c=o.userData.c;o.visible=Math.hypot(c[0]-x,c[1]-z)<c[2]+84}}
/* carteles al costado de la pista, con marcas inventadas (dibujo propio, tex/vallas.jpg: 4 x 4 carteles de 4 x 1 m). Paneles rectos de 4 m delante de la barrera, por tandas
   de la misma marca como en un circuito de verdad: seguidos en la recta de largada, por tramos en el resto. o = {B: líneas de barrera, ...} */
function vallaArma(o){const{BR,N,ds,H,ok,go,isF,urb,noche,r,grp,luz}=o,M=[],q=S.set.q;if(q>2)return M;const tx=sueTex('vallas.jpg',1),mo={map:tx},m=q?new THREE.MeshLambertMaterial(mo):new THREE.MeshStandardMaterial(Object.assign(mo,{roughness:.55,metalness:0}));
 m.color.setScalar(noche?.76:.88);m.vertexColors=true;if(noche&&!(luz&&luz(0,1)!==1)){m.emissive.setScalar(noche);m.emissiveMap=tx}m.userData.moj=.2;let ma=-1;
 for(const s of[1,-1]){const B=BR[s>0?0:1],F=B.en(isF?-.06:.53),G=B.en(-.57);let T=[[],[],[],[]],i=0,te=0;const sale=()=>{if(!T[0].length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(T[0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute(T[1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T[2],2));g.setAttribute('color',new THREE.Float32BufferAttribute(T[3],3));const e=new THREE.Mesh(g,m);e.name='valla';e.receiveShadow=true;e.matrixAutoUpdate=false;grp.add(e);M.push(e);T=[[],[],[],[]]};
  const en=k=>k*ds<230||(N-k)*ds<230;
  while(i<N){const g0=go(i,s),D=B.D[i],pr=D>46?0:en(i)?1:!isF?.26:urb?.97/* en la calle los carteles no se cortan nunca */:g0?.34:.5,na=urb?9+(r()*16|0):en(i)?6+(r()*5|0):4+(r()*9|0);
   if(!ok(i,s)||r()>pr){i+=en(i)||urb?3:6+(r()*26|0);continue}
   let k;do k=r()*16|0;while(k===ma);ma=k;const u0=(k%4)/4+.0005,u1=u0+.249,v1=1-(k>>2)/4-.002,v0=v1-.246,li=g0?G:F;let j=i,a=0;
   for(let n=0;n<na;n++){// avanza 4 m sobre la línea de la barrera
    let f=j,le=4-a,x0,y0,z0,x1,y1,z1;if(f>=N-1||!ok(f,s)||go(f,s)!==g0)break;const P=(t,e)=>{const h=(t+1)%N,w=li.L[t]?e/li.L[t]:0;return[li.X[t]+(li.X[h]-li.X[t])*w,H[t]+(H[h]-H[t])*w,li.Z[t]+(li.Z[h]-li.Z[t])*w]};
    [x0,y0,z0]=P(f,a);let e=a+4;while(f<N-1&&e>li.L[f]){e-=li.L[f];f++}if(f>=N-1||!ok(f,s)||go(f,s)!==g0)break;[x1,y1,z1]=P(f,e);
    const A=s>0?[x1,y1,z1]:[x0,y0,z0],C=s>0?[x0,y0,z0]:[x1,y1,z1],dx=C[0]-A[0],dz=C[2]-A[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*.98,nz=dx/l*.98,b=isF?.05:.63,h=1.,lu=luz?luz(f,s):1;
    for(const[p,y,u,v]of[[A,b,u0,v0],[C,b,u1,v0],[C,b+h,u1,v1],[A,b,u0,v0],[C,b+h,u1,v1],[A,b+h,u0,v1]]){T[0].push(p[0],p[1]+y,p[2]);T[1].push(nx,.2,nz);T[2].push(u,v);T[3].push(lu,lu,lu)}
    j=f;a=e;te++}
   if(te>70){te=0;sale()}i=Math.max(i+3,j+1);if(!en(i))i+=r()*30|0}
  sale()}
 return M}
