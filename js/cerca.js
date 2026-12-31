'use strict';
/* ================= entorno cercano: lo que de verdad hay al lado de cada pista =================
   Los edificios que se ven desde el auto salen con su planta, su altura y el nivel de su vereda (hor/ID_e.bin, preparado fuera de línea).
   Cada muro lleva una fachada propia (tex/fach, modeladas en 3D): balcones, persianas, molduras y vidrieras traen su relieve, su sombra y qué parte es vidrio.
   Por distancia: primera línea con cornisas y balcones de verdad; detrás, la misma fachada sin volumen; a más de unos 270 m, las cajas de horizonte.js.
   La sombra de los edificios sobre la pista y los autos es un mapa fijo en planta (SOM, en core.js) que se calcula una vez, al armar la pista */
const CER={dt:0,s:-1e3,bo:0,im:{},k:'',m:null,u:{uFa:{value:null},uFb:{value:null},uFn:{value:[]},uTuT:{value:new THREE.Vector4(9,9,6,0)}}};
// ancho de vano y alto de piso de cada fachada, en metros: el muro se llena con vanos y pisos enteros, nunca con media ventana
const CERF={bel:[3,3.2],riv:[6,3.1],hor:[3,3.1],vid:[1.5,3.6],gra:[3.5,4.4],rur:[3,2.9],lad:[3,3.14],nav:[4,8],pad:[1.5,3.8],lat:[3,2.9],jap:[6,2.9],hgn:[3,3],pba:[3,4.2],pbb:[4,4.6],pbc:[[0,4.9,8.4,12],3.6],pbn:[6,5]};
function cerLee(b){const u=new DataView(b),n=u.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,n)));let p=8+n;const t=(K,c)=>{const a=new K(b,p,c);p+=a.byteLength;p+=(-p)&3;return a},I=Int16Array,U=Uint8Array,[B,V]=h.n;
 const e={h,n:t(U,B),gr:t(I,B),t:t(I,B),st:t(U,B),pb:t(U,B),tx:t(U,B),r:t(U,B),fl:t(U,B),c:t(U,B*3),rc:t(U,B*3),vx:t(I,V),vz:t(I,V),vb:t(I,V),gy:t(I,h.caja[2]*h.caja[3]),
  // orilla: líneas de muelle (x, z, alto del borde, nivel del agua). barcos: lugar, rumbo de la proa, eslora y manga
  on:t(Uint16Array,h.ori[0]),ox:t(I,h.ori[1]),oz:t(I,h.ori[1]),oy:t(I,h.ori[1]),ov:t(I,h.ori[1]),bx:t(I,h.bar),bz:t(I,h.bar),ba:t(Uint16Array,h.bar),bl:t(U,h.bar),bw:t(U,h.bar)};
 // lugares característicos (rueda gigante, torres, cúpulas…): malla propia con el mismo material que los edificios
 if(h.hit){const[n,m,w]=h.hit;Object.assign(e,{hx:t(I,n),hy:t(I,n),hz:t(I,n),hn:t(Int8Array,n*3),hu:t(I,n),hw:t(I,n),hk:t(U,n),hc:t(U,n*3),ho:t(U,n),hf:t(U,n),ht:t(w>2?Uint32Array:Uint16Array,m*3)})}return e}
// lee una fachada: arriba el color (con la oclusión del cielo ya puesta), abajo sol, vidrio y qué parte se tiñe
function cerImg(s,L){const k=s+L;if(CER.im[k])return CER.im[k];const im=new Image();im.src='tex/fach/'+s+'.webp';
 return CER.im[k]=im.decode().then(()=>{const c=document.createElement('canvas');c.width=L;c.height=L*2;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,L,L*2);const d=g.getImageData(0,0,L,L*2).data,M=L/2,a=new Uint8Array(L*L*4),b=new Uint8Array(M*M*2);
  for(let y=0;y<L;y++)for(let x=0,i=(L-1-y)*L*4,j=y*L*4,m=j+L*L*4;x<L;x++,i+=4,j+=4,m+=4){a[i]=d[j];a[i+1]=d[j+1];a[i+2]=d[j+2];a[i+3]=d[m]}
  for(let y=0;y<M;y++)for(let x=0;x<M;x++){const m=(y*2+L)*L*4+x*8,q=L*4,i=((M-1-y)*M+x)*2;b[i]=(d[m+1]+d[m+5]+d[m+q+1]+d[m+q+5])>>2;b[i+1]=(d[m+2]+d[m+6]+d[m+q+2]+d[m+q+6])>>2}
  return{a,b}}).catch(e=>{delete CER.im[k];throw e})}
const cerLado=()=>S.set.q<2?512:256;
// al cambiar de calidad cambia el tamaño de las fachadas: la carrera espera las que corresponden; el mapa del piso es el mismo y se reaprovecha
const cerFalta=id=>{const D=HOR.d[id];return GL2&&!!D&&!!D.h.cer&&S.set.q<3&&(!D.e||D.e.L!==cerLado())&&!(CER.no>performance.now()-2e4)};
function cerPide(id){const D0=HOR.d[id],sn=D0&&D0.e&&D0.e.sn;return fetch('hor/'+id+'_e.bin').then(r=>{if(!r.ok)throw new Error('cerca '+id);return r.arrayBuffer()}).then(b=>{const e=cerLee(b),L=cerLado();return Promise.all([Promise.all(e.h.st.map(s=>cerImg(s,L))),e.h.ne?sn||horTex('hor/'+id+'_n.webp',t=>{t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy())}):null]).then(([v,n])=>{e.im=v;e.L=L;e.sn=n;return e})}).catch(e=>{CER.no=performance.now();if(window.errNote)errNote(e,'cerca');return null})}
// las fachadas que usa la pista, juntas en una sola textura por capas: todos los edificios salen en un material
function cerTex(e){const L=e.L,M=L/2,n=e.im.length,k=e.h.id+L;if(CER.k===k)return;CER.k=k;const a=new Uint8Array(L*L*4*n),b=new Uint8Array(M*M*2*n);e.im.forEach((v,i)=>{a.set(v.a,L*L*4*i);b.set(v.b,M*M*2*i)});
 const an=Math.min(S.set.q<2?4:2,R.capabilities.getMaxAnisotropy()),T=(d,l,f,fi)=>{const t=new THREE.DataTexture2DArray(d,l,l,n);t.format=f;if(fi)t.internalFormat=fi;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=1;t.anisotropy=an;t.needsUpdate=true;return t},u=CER.u;
 if(u.uFa.value){u.uFa.value.dispose();u.uFb.value.dispose()}u.uFa.value=T(a,L,THREE.RGBAFormat);u.uFb.value=T(b,M,THREE.RGFormat,'RG8');
 u.uFn.value=e.h.st.map(s=>{const q=e.h.tl[s],f=CERF[s];return f?new THREE.Vector2(q.W/(f[0].length?4:f[0]),q.H/f[1]):new THREE.Vector2(1,1)});while(u.uFn.value.length<16)u.uFn.value.push(new THREE.Vector2(1,1))}

/* material único de los edificios. La luz directa se corta donde la fachada se tapa sola (balcón, marco) o donde la tapa otro edificio; el vidrio devuelve el
   cielo y la vereda de enfrente; de noche se prenden ventanas al azar por ambiente */
function cerMat(){if(CER.m)return CER.m;const m=new THREE.MeshLambertMaterial({color:0xffffff,fog:false});m.userData.keep=1;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,HU,NLU,CER.u);
  s.vertexShader=s.vertexShader.replace('void main() {',`attribute vec4 aT,aC;varying vec3 vFu,vFn;varying vec4 vFp;varying vec4 vFc;varying vec4 vFh;uniform vec2 uFn[16];uniform sampler2D uNL;uniform vec4 uNLb;uniform float uNLo;
void main() {float eK=floor(aT.z);vFu=vec3(aT.xy,eK);vFc=vec4(aC.rgb*1.275,aC.a);vFn=normal;`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
 vFp=vec4(position,aT.w);vFh=vec4(uFn[int(eK)],fract(aT.z),uNLo>.5?mix(.12,.72,smoothstep(.02,.8,texture2D(uNL,(position.xz+normal.xz*2.-uNLb.xy)*uNLb.zw).r)):1.);`)
   .replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\n vIndirectFront*=1.62;')/* la luz que devuelven la calle y los edificios de enfrente */
   .replace('#include <shadowmap_vertex>','#include <shadowmap_vertex>\n vSomW+=vec3(normal.x,.0,normal.z)*1.7;');
  s.fragmentShader=s.fragmentShader.replace('void main() {',HBRU+`uniform highp sampler2DArray uFa,uFb;uniform vec4 uTuT;varying vec3 vFu,vFn;varying vec4 vFp,vFc,vFh;
void main() {vec4 fa=texture(uFa,vFu);vec2 fb=texture(uFb,vFu).rg;vec3 eL=vec3(0.);`)
   .replace('#include <map_fragment>',`vec3 fc=fa.rgb;
  /* interior del túnel (w .2 techo y costillas, .3 paredes): hormigón pintado, casi sin manchas; la luz de cada lámpara cae sobre la pared y se abre hacia abajo */float tuW=step(.1,vFp.w)*step(vFp.w,.4);if(tuW>.5)fc=mix(fc,texture(uFa,vec3(vFu.xy,vFu.z),6.).rgb,.80);
  fc*=fc*(fc*.305306+.682171)+.012523;diffuseColor.rgb=fc*mix(vec3(1.),vFc.rgb,fb.y)*vFc.a;
  if(vFp.w>.25&&vFp.w<.4){float s=mod(vFu.x*uTuT.x+.25,4.5)-2.25,y=uTuT.z-.3-vFu.y*uTuT.y,r=2.1+y*y,E=pow(r+s*s,-1.5)+pow(r+(s-4.5)*(s-4.5),-1.5)+pow(r+(s+4.5)*(s+4.5),-1.5);diffuseColor.rgb*=.40+clamp(E*9.5,0.,1.6);}`)
   .replace('#include <aomap_fragment>','reflectedLight.directDiffuse*=fa.a;\n#include <aomap_fragment>')
   .replace('#include <fog_fragment>',`{vec3 v=vFp.xyz-uHo;float L=length(v);v/=L;
  if(vFp.w>.5){float c=clamp(-dot(v,vFn),0.,1.),F=.05+.95*pow(1.-c,5.);vec3 r=reflect(v,vFn);
  // vidrio: enfrente hay otra fachada hasta cierta altura; más arriba, cielo
  vec3 rf=mix(uHh*vec3(.42,.40,.37),mix(uHh,uHz,clamp(r.y*1.3,0.,.8)),smoothstep(.10,.42,r.y+(hAz(floor(vFu.xy*vFh.xy))-.5)*.16))*(1.-uHn*.75);gl_FragColor.rgb=mix(gl_FragColor.rgb,rf*mix(.55,1.,somA),fb.x*F*.85);
  if(vFp.w>1.5)gl_FragColor.rgb=vFp.w<2.5?vec3(1.,.90,.66):mix(gl_FragColor.rgb,vFc.rgb*(vFp.w<3.5?1.6:.55),uHn);}
  if(uHn>.5){vec2 q=vFu.xy*vFh.xy,w=fwidth(q);float lv=max(0.,ceil(log2(max(w.x,w.y)*2.4))),h=hAz(floor(q/exp2(lv))+vFh.z*61.+lv*7.1+vFu.z*3.),am=exp2(-lv);/* de lejos cada cuadro junta varias ventanas: se acerca al promedio, no queda prendido o apagado entero */eL=mix(vec3(1.,.72,.40),vec3(.82,.90,1.),mix(.24,step(.76,fract(h*31.)),am))*mix(.115,step(h,.30)*(.24+.50*fract(h*17.)),am)*fb.x;}
  if(vFp.w>4.5)eL+=vFc.rgb*vec3(2.05,1.95,1.75)*mix(1.,.27,smoothstep(.30,.75,dot(vFc.rgb,vec3(.3,.6,.1))));/* iluminada con reflectores: no depende de las luces de la calle */
  gl_FragColor.rgb=hBruma(gl_FragColor.rgb*vFh.w+eL*uHn,L,v);}`)};
 m.customProgramCacheKey=()=>'cerca';return CER.m=m}

/* arma muros, techos y cornisas, juntos por sectores de 220 m para que lo que queda fuera de cuadro no se dibuje */
function cerEdif(e,o){const h=e.h,st=h.st,ix={},A={},tl=st.map(s=>h.tl[s]);st.forEach((s,i)=>ix[s]=i);const q=S.set.q,sx=SUND.x,sz=SUND.z,Q=(x,z)=>{const k=Math.floor((x-h.cx)/220)+','+Math.floor((z-h.cz)/220);return A[k]||(A[k]={p:[],n:[],t:[],c:[],i:[]})};let G,cl1=0;
 // cuadrilátero: cuatro esquinas en sentido antihorario vistas de afuera, con su lugar en la fachada
 const qd=(P,n,U,k,c,oc)=>{const b=G.p.length/3;for(let i=0;i<4;i++){G.p.push(P[i*3],P[i*3+1],P[i*3+2]);G.n.push(n[0]*127,n[1]*127,n[2]*127,0);G.t.push(U[i*2],U[i*2+1],k,cl1);G.c.push(c[0],c[1],c[2],oc[i])}G.i.push(b,b+1,b+2,b,b+2,b+3)};
 // tramo entero de vanos que mejor entra en el largo del muro
 const vano=(s,L,r)=>{const W=h.tl[s].W,f=CERF[s];if(!f)return[r*W,r*W+L];const b=f[0];if(b.length){let m=null;for(let i=0;i<b.length-1;i++){let a=0,j=i;for(;;){a+=b[j%(b.length-1)+1]-b[j%(b.length-1)];j++;const x=Math.abs(Math.log(L/a));if(!m||x<m[0])m=[x,b[i],b[i]+a];if(a>L*1.4)break}}return m[0]>.42?null:[m[1],m[2]]}
  const n=Math.max(1,Math.round(L/b));if(L/(n*b)<.66)return null;const i=Math.floor(r*Math.round(W/b))*b;return[i,i+n*b]};
 const NB=h.n[0],LI=ix.lis??0;let v0=0,nt=0;const T2=[];
 for(let b=0;b<NB;b++){const n=e.n[b],a=v0;v0+=n;const X=[],Z=[];let mx=0,mz=0;for(let i=0;i<n;i++){X.push(e.vx[a+i]*.1+h.cx);Z.push(e.vz[a+i]*.1+h.cz);mx+=X[i]/n;mz+=Z[i]/n}
  if(lugQuita(o.T.id,mx,mz))continue;G=Q(mx,mz);const top=e.t[b]*.1,gr=e.gr[b]*.1,s=st[e.st[b]],pb=e.pb[b]<255?st[e.pb[b]]:null,hs=((b*7919+n*31)%997)/997,c=[e.c[b*3],e.c[b*3+1],e.c[b*3+2]],hp=pb?h.tl[pb].H:0,f=CERF[s]||[3,3],li=s==='lis'||s==='hgn'||s==='cha',al0=top-gr,/* planta baja aparte y, arriba, los pisos; en un edificio de un solo piso, la planta baja a todo el alto */con=pb&&al0>hp+(li?.5:2.4),sol=pb&&!con&&al0>hp*.62&&(li||al0/(Math.max(1,Math.round(al0/f[1]))*f[1])<=.6),y1=con?gr+hp:sol?top:gr,fl=Math.max(1,Math.round((top-y1)/f[1])),alto=top-y1,ok=alto/(fl*f[1])>.6,cl=(k,d)=>k+Math.min(.98,d);
  cl1=o.near(mx,mz,110)<o.W/2+58+Math.sqrt(n)*7?1:0;
  for(let i=0;i<n;i++){const vb=e.vb[a+i]*.1;if(vb>299)continue;const j=(i+1)%n,dx=X[j]-X[i],dz=Z[j]-Z[i],L=Math.hypot(dx,dz);if(L<.12)continue;const nx=dz/L,nz=-dx/L,N=[nx,0,nz],r=((b*131+i*37)%89)/89,mir=sx*dx+sz*dz<0;// la sombra horneada cae para el lado de la real
   // de afuera, el muro va de j (izquierda) a i (derecha)
   const mu=(ya,yb,k,sty,U,va,vb2,oa,ob,ti)=>{if(yb-ya<.05)return;const t=h.tl[sty],u0=(mir?U[1]:U[0])/t.W,u1=(mir?U[0]:U[1])/t.W;qd([X[j],ya,Z[j],X[i],ya,Z[i],X[i],yb,Z[i],X[j],yb,Z[j]],N,[u0,va/t.H,u1,va/t.H,u1,vb2/t.H,u0,vb2/t.H],cl(k,hs),ti,[oa,oa,ob,ob])};
   const oc=y=>Math.round(255*Math.min(1,.70+.30*Math.max(0,Math.min(1,(y-Math.max(vb,gr))/5))));
   if((con||sol)&&vb<y1-.3){const U=vano(pb,L,r),y0=Math.max(vb,gr);if(U)mu(y0,y1,ix[pb],pb,U,(y0-gr)*hp/(y1-gr),hp,oc(y0),oc(y1),c);else mu(y0,y1,LI,'lis',[0,L],0,y1-y0,oc(y0),oc(y1),c);}
   if(vb<gr-.05){const p=gr-vb>2.6&&ix.sil!==undefined;p?mu(vb,gr,ix.sil,'sil',[r*8,r*8+L],0,gr-vb,190,235,[215,212,205]):mu(vb,gr,LI,'lis',[0,L],0,gr-vb,150,178,c)}
   {const U=ok?vano(s,L,r):null,y0=Math.max(vb,y1);if(y0<top-.1){if(U){const z0=Math.floor(hs*Math.round(h.tl[s].H/f[1]))*f[1],es=fl*f[1]/alto;mu(y0,top,ix[s],s,U,z0+(y0-y1)*es,z0+fl*f[1],oc(y0),255,c)}else mu(y0,top,LI,'lis',[0,L],0,top-y0,oc(y0),255,c)}}
   T2.push([X[i],Z[i],nx,nz])}
  // techo: plano con sus equipos, o a cuatro aguas con teja
  const V=[];for(let i=0;i<n;i++)V.push(new THREE.Vector2(X[i],Z[i]));const R=e.r[b],rc=[e.rc[b*3],e.rc[b*3+1],e.rc[b*3+2]];
  if(R===0||n>24){let tr;try{tr=THREE.ShapeUtils.triangulateShape(V,[])}catch(x){tr=[]}const lo=e.fl[b]&10,y=lo?top:top-.45,B=G.p.length/3,k=cl(lo?LI:ix.ter??LI,hs);for(let i=0;i<n;i++){G.p.push(X[i],y,Z[i]);G.n.push(0,127,0,0);G.t.push(X[i]/16,Z[i]/16,k,0);G.c.push(rc[0],rc[1],rc[2],235)}for(const t of tr)G.i.push(B+t[0],B+t[2],B+t[1]);nt+=tr.length;
   if(e.fl[b]&8){const B2=G.p.length/3,yb=e.vb[a]*.1;for(let i=0;i<n;i++){G.p.push(X[i],yb,Z[i]);G.n.push(0,-127,0,0);G.t.push(X[i]/16,Z[i]/16,LI+.5,0);G.c.push(120,119,116,200)}for(const t of tr)G.i.push(B2+t[0],B2+t[1],B2+t[2]);if(yb-gr>2)for(let i=0;i<n;i++){const l=Math.hypot(X[i]-mx,Z[i]-mz)||1,f2=1-Math.min(.5,.7/l),x=mx+(X[i]-mx)*f2,z=mz+(Z[i]-mz)*f2,g=.14;for(const[u,w]of[[1,0],[-1,0],[0,1],[0,-1]])qd([x+u*g+w*g,gr-.4,z+w*g-u*g,x+u*g-w*g,gr-.4,z+w*g+u*g,x+u*g-w*g,yb,z+w*g+u*g,x+u*g+w*g,yb,z+w*g-u*g],[u,0,w],[0,0,.03,0,.03,.5,0,.5],LI+.5,[170,172,174],[190,190,255,255])}}}
  else{const K=ix[R===1?'tej':'cha']??LI,W=R===1?6:9;let A2=0,rad=1e9;for(let i=0;i<n;i++){const j=(i+1)%n,dx=X[j]-X[i],dz=Z[j]-Z[i],L=Math.hypot(dx,dz)||1;rad=Math.min(rad,Math.abs((mx-X[i])*dz-(mz-Z[i])*dx)/L)}rad=Math.max(1.5,Math.min(rad,9));const q0=R===1?.42:.62,F=n===4?.94:.72,Y=top+rad*F*q0,al=.45;
   const C=[];for(let i=0;i<n;i++){let f=F;if(n===4){/* cumbrera a lo largo */const a=(i+3)%4,c=(i+1)%4,La=Math.hypot(X[i]-X[a],Z[i]-Z[a]),Lc=Math.hypot(X[c]-X[i],Z[c]-Z[i]),lar=La>Lc?a:c,cor=La>Lc?c:a,lL=Math.max(La,Lc),lC=Math.min(La,Lc),m=Math.min(.5,lC*.5/lL);C.push([X[i]+(X[lar]-X[i])*m+(X[cor]-X[i])*.49,Z[i]+(Z[lar]-Z[i])*m+(Z[cor]-Z[i])*.49])}else C.push([X[i]+(mx-X[i])*f,Z[i]+(mz-Z[i])*f])}
   const E=[];for(let i=0;i<n;i++){const l=Math.hypot(X[i]-mx,Z[i]-mz)||1;E.push([X[i]+(X[i]-mx)/l*al,Z[i]+(Z[i]-mz)/l*al])}
   for(let i=0;i<n;i++){const j=(i+1)%n,dx=X[j]-X[i],dz=Z[j]-Z[i],L=Math.hypot(dx,dz)||1,nx=dz/L,nz=-dx/L,ru=Math.abs((C[i][0]-E[i][0])*nx+(C[i][1]-E[i][1])*nz)||1,hi=Y-top,l=Math.hypot(ru,hi),N=[nx*hi/l,ru/l,nz*hi/l];
    qd([E[j][0],top,E[j][1],E[i][0],top,E[i][1],C[i][0],Y,C[i][1],C[j][0],Y,C[j][1]],N,[0,0,L/W,0,L/W*.9,l/W,L/W*.1,l/W],cl(K,hs),R===1&&!(e.fl[b]&4)?[200,200,200]:rc,[235,235,255,255])}
   if(n>4){const B=G.p.length/3,k=cl(K,hs);for(let i=0;i<n;i++){G.p.push(C[i][0],Y,C[i][1]);G.n.push(0,127,0,0);G.t.push(C[i][0]/W,C[i][1]/W,k,0);const t=R===1&&!(e.fl[b]&4)?[200,200,200]:rc;G.c.push(t[0],t[1],t[2],255)}let tr;try{tr=THREE.ShapeUtils.triangulateShape(C.map(p=>new THREE.Vector2(p[0],p[1])),[])}catch(x){tr=[]}for(const t of tr)G.i.push(B+t[0],B+t[2],B+t[1])}}
 }
 // borde de los muelles: muro de piedra hasta el agua y una cinta clara arriba, que es lo que dibuja la orilla vista desde el auto
 cl1=0;{const S=ix.sil??LI,ts=h.tl[st[S]],tl2=h.tl.lis||ts;let p=0;for(const c0 of e.on){const ce=c0>>15,n=c0&32767,X=[],Z=[],Y=[],U=[0];for(let i=0;i<n;i++){X.push(e.ox[p+i]*.1+h.cx);Z.push(e.oz[p+i]*.1+h.cz);Y.push(e.oy[p+i]*.1);if(i)U.push(U[i-1]+Math.hypot(X[i]-X[i-1],Z[i]-Z[i-1]))}const ag=e.ov[p]*.1-.5;p+=n;if(n<2)continue;
   // normal hacia el agua en cada punto, a inglete en las esquinas
   const N=i=>{const a=i?i-1:ce?n-2:0,b=i<n-1?i+1:ce?1:n-1,q=(u,v)=>{const x=X[v]-X[u],z=Z[v]-Z[u],l=Math.hypot(x,z)||1;return[-z/l,x/l]},g=i===a?q(i,b):q(a,i),k=i===b?g:q(i,b),x=g[0]+k[0],z=g[1]+k[1],l=Math.max(.7,x*x+z*z)/2;return[x/l/1,z/l/1]},M=[];for(let i=0;i<n;i++)M.push(N(i));
   for(let i=0;i+1<n;i++){const j=i+1,dx=X[j]-X[i],dz=Z[j]-Z[i],L=Math.hypot(dx,dz);if(L<.1)continue;const nn=[-dz/L,0,dx/L],P=(k,d,y)=>[X[k]+M[k][0]*d,y,Z[k]+M[k][1]*d];G=Q((X[i]+X[j])/2,(Z[i]+Z[j])/2);
    const u0=U[i],u1=U[j],a=Y[i]+.11,b=Y[j]+.11,kc=[232,228,220],kp=[196,190,180];
    qd([...P(i,.30,ag),...P(j,.30,ag),...P(j,.30,b),...P(i,.30,a)],nn,[u0/ts.W,(ag-a)/ts.H,u1/ts.W,(ag-b)/ts.H,u1/ts.W,0,u0/ts.W,0],S+.5,kp,[150,150,255,255]);
    qd([...P(i,.42,a-.32),...P(j,.42,b-.32),...P(j,.42,b),...P(i,.42,a)],nn,[u0/tl2.W,0,u1/tl2.W,0,u1/tl2.W,.32/tl2.H,u0/tl2.W,.32/tl2.H],LI+.5,kc,[215,215,255,255]);
    qd([...P(i,.42,a),...P(j,.42,b),...P(j,-.62,b),...P(i,-.62,a)],[0,1,0],[u0/tl2.W,0,u1/tl2.W,0,u1/tl2.W,1.04/tl2.H,u0/tl2.W,1.04/tl2.H],LI+.5,kc,[255,255,255,255]);
    qd([...P(j,-.62,b-.3),...P(i,-.62,a-.3),...P(i,-.62,a),...P(j,-.62,b)],[-nn[0],0,-nn[2]],[u1/tl2.W,0,u0/tl2.W,0,u0/tl2.W,.3/tl2.H,u1/tl2.W,.3/tl2.H],LI+.5,kc,[205,205,255,255])}}}
 if(h.hit)cerHitos(e,o);
 const m=cerMat();let nv=0;for(const k in A){const a=A[k],g=new THREE.BufferGeometry(),N=a.p.length/3;if(!N)continue;nv+=a.i.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(a.n),4,true));g.setAttribute('aT',new THREE.Float32BufferAttribute(a.t,4));g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(a.c),4,true));g.setIndex(new THREE.BufferAttribute(N>65535?new Uint32Array(a.i):new Uint16Array(a.i),1));g.computeBoundingSphere();
  const x=new THREE.Mesh(g,m);x.castShadow=x.receiveShadow=false;x.userData.cer=1;o.grp.add(x)}
 CER.nt=nv}

function cerHitos(e,o){const h=e.h,[n,,,s]=h.hit,p=new Float32Array(n*3),t=new Float32Array(n*4),c=new Uint8Array(n*4),N=new Int8Array(n*4);for(let i=0;i<n;i++){p[i*3]=e.hx[i]*s+h.cx;p[i*3+1]=e.hy[i]*.05;p[i*3+2]=e.hz[i]*s+h.cz;N[i*4]=e.hn[i*3];N[i*4+1]=e.hn[i*3+1];N[i*4+2]=e.hn[i*3+2];t[i*4]=e.hu[i]/256;t[i*4+1]=e.hw[i]/256;t[i*4+2]=e.hk[i]+.5;t[i*4+3]=e.hf[i];c[i*4]=e.hc[i*3];c[i*4+1]=e.hc[i*3+1];c[i*4+2]=e.hc[i*3+2];c[i*4+3]=e.ho[i]}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('aT',new THREE.BufferAttribute(t,4));g.setAttribute('aC',new THREE.BufferAttribute(c,4,true));g.setIndex(new THREE.BufferAttribute(new(n>65535?Uint32Array:Uint16Array)(e.ht),1));g.computeBoundingSphere();const x=new THREE.Mesh(g,cerMat());x.castShadow=x.receiveShadow=false;x.userData.cer=1;x.name='hitos';o.grp.add(x)}

/* barcos amarrados, cada uno en su amarra real, con la popa contra el muelle. Cinco modelos: lancha, velero, yate y dos superyates */
function barG(k){return G('bar'+k,()=>{const p=[],c=[],ix=[],W=[.86,.87,.88],D=[.022,.028,.036],TK=[.42,.27,.14],AZ=[.03,.07,.20],
  pz=(V,F,col)=>{const b=p.length/3;for(const v of V){p.push(v[0],v[1],v[2]);c.push(...(v[3]||col))}for(const f of F)for(let i=2;i<f.length;i++)ix.push(b+f[0],b+f[i-1],b+f[i])},
  // casco: cuadernas de popa a proa, con flanco abierto y roda lanzada; la cubierta va aparte para que el canto quede marcado
  casco=(L,w,fb,col,rk=.10,n=8,pl=.38)=>{const A=[],B=[];for(let i=0;i<=n;i++){const t=i/n,h=t<pl?.93+.07*t/pl:Math.pow(1-Math.pow((t-pl)/(1-pl),2.5),.86),d=fb*(1+.42*t*t),z=(t-.5)*L;A.push([w/2*h,d,z]);B.push([w/2*h*(.84-.30*t*t),-.35,z-rk*L*t*t*t])}
   for(const s of[1,-1]){const V=[],F=[];for(let i=0;i<=n;i++){const a=A[i],b=B[i];V.push([s*b[0],b[1],b[2],col],[s*(a[0]*.6+b[0]*.4),a[1]*.52,a[2]*.62+b[2]*.38,col],[s*a[0],a[1],a[2],col]);if(i)for(let j=0;j<2;j++){const q=(i-1)*3+j,r=i*3+j;F.push(s>0?[q,r,r+1,q+1]:[q,q+1,r+1,r])}}pz(V,F,col)}
   const V=[],F=[];for(let i=0;i<=n;i++){V.push([A[i][0]*.96,A[i][1]-.06,A[i][2]],[-A[i][0]*.96,A[i][1]-.06,A[i][2]]);if(i)F.push([i*2-2,i*2-1,i*2+1,i*2])}pz(V,F,TK);pz([[B[0][0],B[0][1],B[0][2]],[-B[0][0],B[0][1],B[0][2]],[-A[0][0],A[0][1],A[0][2]],[A[0][0],A[0][1],A[0][2]]],[[0,1,2,3]],col);return A},
  // piso de cabina: frente redondeado, franja de vidrio oscuro y losa que vuela
  piso=(z0,z1,w,y,h,f0=.30,f1=.78,vu=.16,at=.10,wc=W)=>{const R=[[-w/2,z0],[w/2,z0],[w/2,z1-w*.62],[w*.36,z1-w*.20],[w*.13,z1],[-w*.13,z1],[-w*.36,z1-w*.20],[-w/2,z1-w*.62]],n=R.length,q=(i,f)=>[R[i][0]*(1-at*f),y+h*f,i>1?R[i][1]-h*.55*f:R[i][1]];
   for(let i=0;i<n;i++){const j=(i+1)%n;for(const[a,b,k2]of[[0,f0,wc],[f0,f1,D],[f1,1,wc]])pz([q(i,a),q(j,a),q(j,b),q(i,b)].map(v=>v),[[0,3,2,1]],k2)}
   const T=R.map((r,i)=>{const v=q(i,1);return[v[0]*(1+vu*.4),y+h,v[2]+(i<2?-vu*w*.9:vu*w*.35)]}),t2=T.map(v=>[v[0],v[1]+.14,v[2]]);for(let i=0;i<n;i++){const j=(i+1)%n;pz([T[i],T[j],t2[j],t2[i]],[[0,3,2,1]],wc)}pz(t2,[[...t2.keys()].reverse()],wc);pz(T,[[...T.keys()]],[.35,.36,.37])},
  caja=(x0,x1,y0,y1,z0,z1,col)=>pz([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[[3,2,6,7],[1,0,4,5],[2,1,5,6],[0,3,7,4],[7,6,5,4]],col);
  if(k===0){casco(8,2.7,.85,W,.10,6);caja(-.95,.95,.8,1.05,-3.1,-2.3,[.75,.72,.66]);caja(-.8,.8,.8,1.25,-.9,.1,[.75,.72,.66]);pz([[-1.05,.9,.5],[1.05,.9,.5],[.75,1.55,.05],[-.75,1.55,.05]],[[0,1,2,3],[3,2,1,0]],D);caja(-.28,.28,.25,1.25,-4.45,-3.95,D)}
  else if(k===1){casco(10.5,3.2,.95,W,.13,7);piso(-1.6,2.6,1.9,.9,.42,.25,.75,.02,.2);const M=(x0,y0,z0,x1,y1,z1,r,col)=>{const V=[],F=[];for(const[x,y,z]of[[x0,y0,z0],[x1,y1,z1]])for(let i=0;i<3;i++){const a=i*2.094;V.push(z1!==z0?[x+Math.cos(a)*r,y+Math.sin(a)*r,z]:[x+Math.cos(a)*r,y,z+Math.sin(a)*r])}for(let i=0;i<3;i++){const j=(i+1)%3;F.push([i,i+3,j+3,j],[i,j,j+3,i+3])}pz(V,F,col)};
   M(0,.9,.9,0,14.2,.9,.075,[.78,.79,.80]);M(0,2.0,-3.6,0,2.05,.85,.17,AZ);M(0,1.2,5.1,0,13.4,.98,.05,AZ);M(-.75,7.6,.9,.75,7.6,.901,.03,[.7,.7,.7])}
  else if(k===2){casco(20,5.4,1.7,W,.12,8);piso(-5.6,5.2,4.3,1.65,2.05);piso(-3.6,2.4,3.5,3.85,.75,.55,.98,.10,.14);caja(-1.75,-1.45,4.6,5.9,-2.9,-2.2,W);caja(1.45,1.75,4.6,5.9,-2.9,-2.2,W);caja(-1.75,1.75,5.8,6.05,-3.1,-2.1,W);caja(-.3,.3,6.05,6.4,-2.9,-2.4,W);caja(-2.3,2.3,.25,.45,-11,-9.9,TK)}
  else{const H=k===4?AZ:W;casco(50,9.4,3.5,H,.10,10,.44);piso(-17,13.5,7.9,3.4,2.7);piso(-13.5,8.6,6.9,6.25,2.5);piso(-9,4.2,5.4,8.9,2.2,.34,.82);caja(-1.3,1.3,11.2,12.0,-7,-3.4,W);caja(-.35,.35,12,15.2,-5.6,-4.6,W);caja(-1.9,1.9,13.4,13.65,-5.5,-4.8,W);for(const s of[-1.35,1.35])caja(s-.55,s+.55,11.3,12.4,-2.8,-1.7,W);caja(-3.9,3.9,.35,.6,-27,-24.8,TK);
   for(const s of[1,-1])for(let i=0;i<7;i++){const z=-15+i*3.6,x=s*4.66;pz([[x,1.35,z],[x,1.35,z+1.9],[x*1.004,1.95,z+1.9],[x*1.004,1.95,z]],[s>0?[0,3,2,1]:[0,1,2,3]],D)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g})}
const BARD=[[8,2.7],[10.5,3.2],[20,5.4],[50,9.4],[50,9.4]];
function cerBarcos(e,o){const n=e.h.bar;if(!n)return;for(const y of o.grp.children.filter(y=>y.userData.yat))o.grp.remove(y);const h=e.h,L=[[],[],[],[],[]],q=S.set.q,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),v=new THREE.Vector3(),s=new THREE.Vector3(),U=new THREE.Vector3(0,1,0),c=new THREE.Color(),ny=o.agua;
 for(let i=0;i<n;i++){const l=e.bl[i]*.5,w=e.bw[i]*.1,r=((i*7919+13)%997)/997,k=l<14?(r<.30?1:0):l<29?2:r<.24?4:3;if(q===2&&l<14&&i%5===4)continue;L[k].push([e.bx[i]*.1+h.cx,e.bz[i]*.1+h.cz,Math.PI/2-e.ba[i]/65536*Math.PI*2,l,w,r])}
 const m=new THREE.MeshLambertMaterial({vertexColors:true,emissive:new THREE.Color(o.night?0x1c150c:0)});
 L.forEach((A,k)=>{if(!A.length)return;const[l0,w0]=BARD[k],im=new THREE.InstancedMesh(barG(k),m,A.length);A.forEach((a,i)=>{const f=a[3]/l0;im.setMatrixAt(i,M.compose(v.set(a[0],ny-.06,a[1]),Q.setFromAxisAngle(U,a[2]+(a[5]-.5)*.05),s.set(clamp(a[4]/w0,f*.8,f*1.25),f*(.94+a[5]*.12),f)));const t=.90+.10*((a[5]*7.7)%1);im.setColorAt(i,c.setRGB(t,t*(.985+.015*a[5]),t*(.95+.05*a[5])))});im.userData.keep=true;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=false;o.grp.add(im)})}

/* sombra fija: por cada punto del plano, hasta qué altura llega la sombra de lo construido y cuánto cielo se ve desde el piso */
function cerSom(e,o){const h=e.h,[x0,z0,gw,gh,gp]=h.caja,ex=(gw-1)*gp,ez=(gh-1)*gp,px=Math.max(S.set.q<2?1:1.4,Math.sqrt(ex*ez/1.7e6)),nx=Math.ceil(ex/px),nz=Math.ceil(ez/px),n=nx*nz,GY=new Float32Array(n),T=new Float32Array(n);let gm=1e9,gM=-1e9,tM=-1e9;
 for(let j=0,k=0;j<nz;j++){const b=Math.min(gh-1.001,(j+.5)*px/gp),J=b|0,f=b-J;for(let i=0;i<nx;i++,k++){const a=Math.min(gw-1.001,(i+.5)*px/gp),I=a|0,g=a-I,q=J*gw+I,y=((e.gy[q]*(1-g)+e.gy[q+1]*g)*(1-f)+(e.gy[q+gw]*(1-g)+e.gy[q+gw+1]*g)*f)*.1;GY[k]=y;T[k]=y-gp*.2;if(y<gm)gm=y;if(y>gM)gM=y}}
 // plantas de los edificios, por renglones
 const xs=[];for(let b=0,v=0;b<h.n[0];b++){const m=e.n[b],t=e.t[b]*.1;if(t>tM)tM=t;let za=1e9,zb=-1e9;for(let i=0;i<m;i++){const z=e.vz[v+i]*.1+h.cz;if(z<za)za=z;if(z>zb)zb=z}const j0=Math.max(0,Math.ceil((za-z0)/px-.5)),j1=Math.min(nz-1,Math.floor((zb-z0)/px-.5));
  for(let j=j0;j<=j1;j++){const z=z0+(j+.5)*px;xs.length=0;for(let i=0;i<m;i++){const c=(i+1)%m,za=e.vz[v+i]*.1+h.cz,zb=e.vz[v+c]*.1+h.cz;if(za>z!==zb>z){const xa=e.vx[v+i]*.1+h.cx,xb=e.vx[v+c]*.1+h.cx;xs.push(xa+(xb-xa)*(z-za)/(zb-za))}}xs.sort((a,b)=>a-b);
   for(let i=0;i+1<xs.length;i+=2){const a=Math.max(0,Math.ceil((xs[i]-x0)/px-.5)),b2=Math.min(nx-1,Math.floor((xs[i+1]-x0)/px-.5));for(let k=j*nx+a,K=j*nx+b2;k<=K;k++)if(T[k]<t)T[k]=t}}v+=m}
 // barrido desde el lado del sol: cada punto hereda la sombra del anterior, un poco más baja
 const D=new Float32Array(n),sh=Math.hypot(SUND.x,SUND.z)||1e-4,ux=SUND.x/sh,uz=SUND.z/sh,tg=SUND.y/sh,mx=Math.abs(ux)>=Math.abs(uz),pa=mx?Math.sign(ux):Math.sign(uz),ot=mx?uz/Math.abs(ux):ux/Math.abs(uz),paso=px*Math.hypot(1,ot),ba=paso*tg,na=mx?nx:nz,nb=mx?nz:nx,sa=mx?1:nx,sb=mx?nx:1,fo=Math.floor(ot),fr=ot-fo;D.fill(-1e3);
 for(let s=1;s<na;s++){const a=pa>0?na-1-s:s,q=a+pa;for(let b=0;b<nb;b++){const c=b+fo;if(c<0||c+1>=nb)continue;const k=q*sa+c*sb,k2=k+sb,u=Math.max(T[k],D[k]),w=Math.max(T[k2],D[k2]);D[a*sa+b*sb]=u*(1-fr)+w*fr-ba}}
 // cielo visible a la altura de la calle, en una grilla gruesa
 const p4=4,cw=Math.ceil(ex/p4),ch=Math.ceil(ez/p4),V=new Float32Array(cw*ch),DI=[];for(let a=0;a<12;a++)DI.push([Math.cos(a/12*6.2832+.2),Math.sin(a/12*6.2832+.2)]);const DD=[4,8,14,24,40,66,105];
 for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const x=(i+.5)*p4,z=(j+.5)*p4,k=Math.min(nz-1,z/px|0)*nx+Math.min(nx-1,x/px|0),y=GY[k]+1.2;let s=0;for(const[a,b]of DI){let m=0;for(const d of DD){const I=(x+a*d)/px|0,J=(z+b*d)/px|0;if(I<0||J<0||I>=nx||J>=nz)break;const t=(T[J*nx+I]-y)/d;if(t>m)m=t}s+=1/(1+m*m)}V[j*cw+i]=s/12}
 const off=gm-3,ra=Math.max(1,gM-off+1),rr=Math.max(20,tM-off+4),O=new Uint8Array(n*4),B=new Float32Array(n);for(let k=0;k<n;k++){const d=D[k]-GY[k];B[k]=d<=.1?0:d>=1.9?1:(d-.1)/1.8}
 for(let j=0,k=0;j<nz;j++){const w=Math.min(ch-1.001,Math.max(0,(j+.5)*px/p4-.5)),J=w|0,f=w-J;for(let i=0;i<nx;i++,k++){const u=Math.min(cw-1.001,Math.max(0,(i+.5)*px/p4-.5)),I=u|0,g=u-I,q=J*cw+I,v=(V[q]*(1-g)+V[q+1]*g)*(1-f)+(V[q+cw]*(1-g)+V[q+cw+1]*g)*f;let b=B[k];if(i&&j&&i<nx-1&&j<nz-1)b=(b*4+(B[k-1]+B[k+1]+B[k-nx]+B[k+nx])*2+B[k-nx-1]+B[k-nx+1]+B[k+nx-1]+B[k+nx+1])/16;else b=0;
   O[k*4]=b===0&&(!i||!j||i===nx-1||j===nz-1)?0:Math.max(0,Math.min(255,(D[k]-off)/rr*255));O[k*4+1]=255*Math.min(1,Math.max(.66,v+(1-v)*.42));O[k*4+2]=b*255;O[k*4+3]=Math.max(0,Math.min(255,(GY[k]-off)/ra*255))}}
 if(o.TU)tunPinta({O,nx,nz,px,x0,z0,off,rr,ra},o);
 SOM.t.dispose();SOM.t.image={data:O,width:nx,height:nz};SOM.t.needsUpdate=true;SOM.v.set(x0,z0,1/(nx*px),1/(nz*px));SOM.h.set(ra,off,rr,1)}
function cerSomNo(){SOM.h.w=0;if(SOM.t.image.width>1){SOM.t.dispose();SOM.t.image={data:new Uint8Array([0,255,0,0]),width:1,height:1};SOM.t.needsUpdate=true}}
// de noche mandan las torres de luz y con el cielo cerrado no hay sol: queda solo la falta de cielo entre edificios
function cerCuadro(){if(!trk.tun){CER.dt=0;CER.s=-1e3}if(SOM.h.w>=1)SOM.h.w=1+(trk.night?0:1-.9*CLI.u.nu.value)}

/* ---------- túnel ----------
   Paredes, techo con costillas y dos filas de luces, losa por fuera y bocas. Adentro no entra el sol ni la lluvia: la oscuridad y los charcos de luz van
   pintados en el mismo mapa en planta que la sombra de los edificios, así los oscurecen igual el asfalto, los autos y las personas */
const TUNW=.75;// de la barrera a la pared
function tunMedio(o,i,s){return(o.RL?o.RL.mv[s>0?0:1][i]:o.WV)+TUNW}
function tunArma(o){const{P:{px,pz,nx,nz,tx,tz,H,N,ds},TU:[a,b,h],grp}=o,D=HOR.d[o.T.id],e=D&&D.e,cer=!!(e&&e.im&&S.set.q<3&&CER.k===e.h.id+e.L);if(o.tm){grp.remove(o.tm);o.tm.geometry.dispose()}
 if(cer)CER.u.uTuT.value.set((e.h.tl[e.h.st.includes('lis')?'lis':e.h.st[0]]).W,(e.h.tl[e.h.st.includes('lis')?'lis':e.h.st[0]]).H,h,0);
 const st=cer?e.h.st:[],LI=cer?Math.max(0,st.indexOf('lis')):0,SI=cer&&st.includes('sil')?st.indexOf('sil'):LI,tl=cer?e.h.tl[st[LI]]:{W:9,H:9},ts=cer?e.h.tl[st[SI]]:tl,p=[],n=[],t=[],c=[],ix=[],
  qd=(V,m,U,k,col,oc,w=0)=>{const q=p.length/3;for(let i=0;i<4;i++){p.push(...V[i]);n.push(m[0]*127,m[1]*127,m[2]*127,0);t.push(U[i][0],U[i][1],k+.5,w);c.push(col[0],col[1],col[2],oc)}ix.push(q,q+1,q+2,q,q+2,q+3)},
  at=(i,l,y)=>[px[i]+nx[i]*l,H[i]+y,pz[i]+nz[i]*l],PA=Math.max(1,Math.round(3/ds)),E=[];for(let i=a;i<b;i+=PA)E.push(i);E.push(b);const u=i=>(i-a)*ds;
 // cara con la normal pedida: ordena las esquinas para que se vea de ese lado
 const cara=(A,B,C2,D2,m,U,k,col,oc,w)=>{const x=(B[1]-A[1])*(C2[2]-A[2])-(B[2]-A[2])*(C2[1]-A[1]),y=(B[2]-A[2])*(C2[0]-A[0])-(B[0]-A[0])*(C2[2]-A[2]),z=(B[0]-A[0])*(C2[1]-A[1])-(B[1]-A[1])*(C2[0]-A[0]);x*m[0]+y*m[1]+z*m[2]>=0?qd([A,B,C2,D2],m,U,k,col,oc,w):qd([D2,C2,B,A],m,[U[3],U[2],U[1],U[0]],k,col,oc,w)};
 for(let q=0;q+1<E.length;q++){const i=E[q],j=E[q+1];for(const s of[1,-1]){const wi=tunMedio(o,i,s),wj=tunMedio(o,j,s),mi=[-nx[i]*s,0,-nz[i]*s];
   // pared: zócalo oscuro detrás del guardarraíl, paño claro y franja alta más oscura
   for(const[y0,y1,co]of[[-.3,1.15,[104,78,50]],[1.15,4.4,[222,170,108]],[4.4,h,[158,112,64]]]/* bajo lámparas naranjas */)cara(at(i,s*wi,y0),at(j,s*wj,y0),at(j,s*wj,y1),at(i,s*wi,y1),mi,[[u(i)/tl.W,y0/tl.H],[u(j)/tl.W,y0/tl.H],[u(j)/tl.W,y1/tl.H],[u(i)/tl.W,y1/tl.H]],LI,co,255,.3);
   // techo, de la mitad a cada lado, y la losa de afuera
   cara(at(i,0,h+.12),at(j,0,h+.12),at(j,s*wj,h),at(i,s*wi,h),[0,-1,0],[[u(i)/tl.W,0],[u(j)/tl.W,0],[u(j)/tl.W,wj/tl.H],[u(i)/tl.W,wi/tl.H]],LI,[70,56,42],235,.2);
   cara(at(i,0,h+.9),at(j,0,h+.9),at(j,s*(wj+.9),h+.9),at(i,s*(wi+.9),h+.9),[0,1,0],[[u(i)/tl.W,0],[u(j)/tl.W,0],[u(j)/tl.W,wj/tl.H],[u(i)/tl.W,wi/tl.H]],LI,[170,166,156],235);
   cara(at(i,s*(wi+.9),-1.2),at(j,s*(wj+.9),-1.2),at(j,s*(wj+.9),h+.9),at(i,s*(wi+.9),h+.9),[-mi[0],0,-mi[2]],[[u(i)/ts.W,-1.2/ts.H],[u(j)/ts.W,-1.2/ts.H],[u(j)/ts.W,(h+.9)/ts.H],[u(i)/ts.W,(h+.9)/ts.H]],SI,[214,211,204],220)}}
 // costillas cada 9 m: marcan la velocidad. Dos filas de luces, una por lado, sobre los bordes del carril
 for(let m=5;m<(b-a)*ds-4;m+=9){const i=Math.min(b-1,a+Math.round(m/ds)),T=[tx[i],0,tz[i]],g=.24;for(const s of[1,-1]){const w=tunMedio(o,i,s),q=(l,y,d)=>{const v=at(i,l,y);v[0]+=T[0]*d;v[2]+=T[2]*d;return v},mi=[-nx[i]*s,0,-nz[i]*s];
   cara(q(s*(w-.16),1.1,-g),q(s*(w-.16),1.1,g),q(s*(w-.16),h,g),q(s*(w-.16),h,-g),mi,[[0,0],[.05,0],[.05,.5],[0,.5]],LI,[150,110,68],255,.2);for(const d of[-g,g])cara(q(s*w,1.1,d),q(s*(w-.16),1.1,d),q(s*(w-.16),h,d),q(s*w,h,d),[T[0]*Math.sign(d),0,T[2]*Math.sign(d)],[[0,0],[.02,0],[.02,.5],[0,.5]],LI,[122,89,54],235,.2);
   cara(q(0,h-.06,-g),q(0,h-.06,g),q(s*(w-.1),h-.18,g),q(s*(w-.1),h-.18,-g),[0,-1,0],[[0,0],[.05,0],[.05,.9],[0,.9]],LI,[56,44,33],230,.2)}}
 for(let m=2;m<(b-a)*ds-2;m+=4.5){const i=Math.min(b-1,a+Math.round(m/ds)),q=(l,y,d)=>{const v=at(i,l,y);v[0]+=tx[i]*d;v[2]+=tz[i]*d;return v};for(const s of[1,-1]){const w=tunMedio(o,i,s)-1.5,y=h-.30;
   cara(q(s*(w-.17),y,-1.1),q(s*(w-.17),y,1.1),q(s*(w+.17),y+.10,1.1),q(s*(w+.17),y+.10,-1.1),[0,-1,0],[[0,0],[.1,0],[.1,.02],[0,.02]],LI,[255,216,150],255,2)}}
 // bocas: dintel, jambas y una moldura clara alrededor del hueco
 for(const[i,g]of[[a,-1],[b,1]]){const T=[tx[i]*g,0,tz[i]*g],w1=tunMedio(o,i,1),w2=-tunMedio(o,i,-1),q=(l,y,d)=>{const v=at(i,l,y);v[0]+=T[0]*d;v[2]+=T[2]*d;return v},pl=(l0,l1,y0,y1,d,co,k,tt)=>cara(q(l0,y0,d),q(l1,y0,d),q(l1,y1,d),q(l0,y1,d),T,[[l0/tt.W,y0/tt.H],[l1/tt.W,y0/tt.H],[l1/tt.W,y1/tt.H],[l0/tt.W,y1/tt.H]],k,co,255);
  pl(w2-3.4,w1+3.4,h,h+2.1,.5,[214,211,204],SI,ts);pl(w1,w1+3.4,-1.2,h,.5,[214,211,204],SI,ts);pl(w2-3.4,w2,-1.2,h,.5,[214,211,204],SI,ts);
  pl(w2-.35,w1+.35,h,h+.55,.62,[236,233,224],LI,tl);pl(w1,w1+.35,-1.2,h+.01,.62,[236,233,224],LI,tl);pl(w2-.35,w2,-1.2,h+.01,.62,[236,233,224],LI,tl);
  // grosor del dintel y de las jambas, y la tapa de arriba
  cara(q(w2,h,.62),q(w1,h,.62),q(w1,h,-.1),q(w2,h,-.1),[0,-1,0],[[0,0],[1,0],[1,.1],[0,.1]],LI,[176,173,165],235);for(const[l,s]of[[w1,1],[w2,-1]])cara(q(l,-1.2,.62),q(l,-1.2,-.1),q(l,h,-.1),q(l,h,.62),[-nx[i]*s,0,-nz[i]*s],[[0,0],[.1,0],[.1,.7],[0,.7]],LI,[214,211,204],255);
  cara(q(w2-3.4,h+2.1,.5),q(w1+3.4,h+2.1,.5),q(w1+3.4,h+2.1,-1.2),q(w2-3.4,h+2.1,-1.2),[0,1,0],[[0,0],[2,0],[2,.2],[0,.2]],LI,[206,203,196],255);pl(w2-3.4,w1+3.4,h+.9,h+2.1,-1.2,[190,187,180],LI,tl)}
 const g=new THREE.BufferGeometry(),nv=p.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(n),4,true));let m;
 if(cer){g.setAttribute('aT',new THREE.Float32BufferAttribute(t,4));g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(c),4,true));m=cerMat()}
 else{const k=new Float32Array(nv*3);for(let i=0;i<nv;i++)for(let j=0;j<3;j++)k[i*3+j]=t[i*4+3]>1?9:Math.pow(c[i*4+j]/255,2.2)*.62;g.setAttribute('color',new THREE.BufferAttribute(k,3));m=o.lam(0xffffff,{vertexColors:true})}
 g.setIndex(new THREE.BufferAttribute(nv>65535?new Uint32Array(ix):new Uint16Array(ix),1));g.computeBoundingSphere();const x=new THREE.Mesh(g,m);x.castShadow=x.receiveShadow=false;x.userData.cer=cer?1:0;x.userData.tun=1;x.matrixAutoUpdate=false;grp.add(x);o.tm=x;
 // sin edificios (Baja, o si faltó el archivo) el mapa de sombra lleva solo el túnel
 if(!cer){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;for(let i=a-4;i<=b+4;i++){x0=Math.min(x0,px[i]);x1=Math.max(x1,px[i]);z0=Math.min(z0,pz[i]);z1=Math.max(z1,pz[i]);y0=Math.min(y0,H[i]);y1=Math.max(y1,H[i])}x0-=16;z0-=16;const q=1.25,nX=Math.ceil((x1+16-x0)/q),nZ=Math.ceil((z1+16-z0)/q),O=new Uint8Array(nX*nZ*4),off=y0-3,ra=y1-y0+4,rr=Math.max(20,y1-y0+h+8);for(let i=0;i<nX*nZ;i++){O[i*4+1]=255;O[i*4+3]=3/ra*255}
  tunPinta({O,nx:nX,nz:nZ,px:q,x0,z0,off,rr,ra},o);SOM.t.dispose();SOM.t.image={data:O,width:nX,height:nZ};SOM.t.needsUpdate=true;SOM.v.set(x0,z0,1/(nX*q),1/(nZ*q));SOM.h.set(ra,off,rr,1)}}
/* agua en el piso respecto de la que hay afuera (0 a 1). Moja la lluvia que entra con viento por las bocas y la que traen las gomas: queda sobre la
   huella y se gasta con la distancia a la entrada. Los largos (8, 90 y 14 m) son una estimación: no encontré mediciones publicadas */
function tunAgua(s,L,l){if(s<0||s>L)return 1;return Math.min(1,Math.max(Math.exp(-s/8),Math.exp((s-L)/7),(.10+.82*Math.exp(-s/90)+.25*Math.exp((s-L)/14))*Math.exp(-l*l/13)))}
function tunPinta(m,o){const{P:{px,pz,nx,nz,H,ds,lo},TU:[a,b,h]}=o,{O,nx:W,nz:Hh,px:q,x0,z0,off,rr,ra}=m,L=(b-a)*ds,B=v=>Math.max(0,Math.min(255,v)),pasa=q*.55/ds;
 for(let f=a;f<=b;f+=pasa){const i=Math.min(b-1,f|0),g=f-i,X=px[i]+(px[i+1]-px[i])*g,Z=pz[i]+(pz[i+1]-pz[i])*g,y=H[i]+(H[i+1]-H[i])*g,s=(f-a)*ds,d=Math.min(s,L-s),k=Math.min(1,d/20),e=k*k*(3-2*k),G=.67*(1-e)+e*(.29+.10*(.5+.5*Math.cos((s-2)/4.5*6.2832))),w1=tunMedio(o,i,1)+.5,w2=-tunMedio(o,i,-1)-.5;
  for(let l=w2;l<=w1;l+=q*.55){const I=(X+nx[i]*l-x0)/q|0,J=(Z+nz[i]*l-z0)/q|0;if(I<1||J<1||I>=W-1||J>=Hh-1)continue;const j=(J*W+I)*4;O[j]=B((y+h+.7-off)/rr*255);O[j+1]=B(G*255);O[j+2]=255*tunAgua(s,L,l-lo[i]);O[j+3]=B((y-off)/ra*255)}}}
// la cámara no atraviesa el techo ni las paredes: baja de a poco antes de la boca. CER.dt: cuánto está adentro (0…1), para la lluvia y la exposición
function tunCam(k,p,l){const t=trk,[a,b,h]=t.tun,N=t.N;let bi=0,bd=1e9;for(let d=-30;d<=30;d++){const i=(k.idx+d+N)%N,x=p.x-t.px[i],z=p.z-t.pz[i],q=x*x+z*z;if(q<bd){bd=q;bi=i}}const s=Math.min(bi-a,b-bi)*t.ds;CER.s=s;CER.bo=bi-a<b-bi?0:1;CER.dt=clamp((s+3)/9,0,1);if(s<-22)return;
 {const x=k.x-t.px[k.idx],z=k.z-t.pz[k.idx],i=k.idx,j=(i+1)%N,u=clamp((x*t.tx[i]+z*t.tz[i])/t.ds,-1,1),A=t.tx[i]+(t.tx[j]-t.tx[i])*u,B=t.tz[i]+(t.tz[j]-t.tz[i])*u,l=Math.hypot(A,B),m=(((i-a+u)*t.ds-2)%4.5+4.5)%4.5,_=0;TUNU.a.value.set(t.px[i]+t.tx[i]*u*t.ds-A/l*m,t.pz[i]+t.tz[i]*u*t.ds-B/l*m,A/l,B/l);TUNU.b.value.set(t.H[i]+h-.3,t.wall+TUNW+.7-1.5,4.5,0)}
 const y=t.H[bi]+h-.6+Math.max(0,-1-s)*.24;if(p.y>y){l.y-=(p.y-y)*.35;p.y=y}if(s>-1){const x=p.x-t.px[bi],z=p.z-t.pz[bi],q=x*t.nx[bi]+z*t.nz[bi],m=t.wall+.9,e=clamp(q,-m,m)-q;p.x+=t.nx[bi]*e;p.z+=t.nz[bi]*e}}
// ¿hay un edificio en ese punto (con m metros de margen)?
function cerDentro(x,z,m=0){const D=HOR.d[HOR.id],e=D&&D.e;if(!e||!trk||trk.T.id!==HOR.id||!e.im)return false;const h=e.h,P=m?[[x-m,z],[x+m,z],[x,z-m],[x,z+m]]:[[x,z]];
 for(let b=0,v=0;b<h.n[0];b++){const n=e.n[b];if(!(e.fl[b]&2))for(const[X,Z]of P){let c=false;const qx=(X-h.cx)*10,qz=(Z-h.cz)*10;for(let i=0,j=n-1;i<n;j=i++){const zi=e.vz[v+i],zj=e.vz[v+j];if(zi>qz!==zj>qz&&qx<(e.vx[v+j]-e.vx[v+i])*(qz-zi)/(zj-zi)+e.vx[v+i])c=!c}if(c)return true}v+=n}return false}

function cerArma(D,o){const e=D.e;cerSomNo();o.agua=D.h.agua;if(!D.h.cer||S.set.q>2||!GL2)return;
 // al pasar de Baja a otra calidad en plena carrera los datos todavía no están: se piden y se suman cuando llegan
 if(!e||e.L!==cerLado()){cerPide(D.h.id).then(v=>{if(v){D.e=v;if(trk&&trk.group===o.grp&&S.set.q<3)cerArma(D,o)}});return}
 cerTex(e);cerEdif(e,o);cerBarcos(e,o);cerSom(e,o);horSuelo(e);if(o.TU)tunArma(o)}
