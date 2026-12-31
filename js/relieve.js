'use strict';
/* ================= relieve de la pista =================
   La pista sube y baja con las alturas reales del circuito (vienen en hor/ID.bin, en centímetros respecto de la largada). De acá sale todo lo que
   necesita saber a qué altura está el piso:
     relPerfil  altura del trazado en cada una de las N estaciones
     relSuelo   la banquina: entre la pista (pareja de lado a lado) y el terreno real hay una franja que empieza pegada al asfalto, sigue plana hasta
                pasar la verja (o el edificio de boxes) y ahí se une al terreno. Devuelve además E(x, z), la altura del piso en cualquier punto
   El pasto queda 6 cm por debajo de E, igual que cuando todo era plano; sin relieve (menú, hangar, simulación) E vale cero. */
const relCero=()=>0;
function relPerfil(h,N,px,pz){const r=h.rel,n=r.length,Y=new Float32Array(N),M=Math.ceil(N/4),s=[0];
 for(let a=0;a<M;a++){const i=a*4,j=a<M-1?i+4:0;s.push(s[a]+Math.hypot(px[j]-px[i],pz[j]-pz[i]))}
 for(let i=0;i<N;i++){const a=i>>2,m=a<M-1?4:N-a*4,u=(s[a]+(s[a+1]-s[a])*(i-a*4)/m)/s[M]*n,q=Math.floor(u),f=u-q,v=k=>r[((q+k)%n+n)%n]*.01,A=v(-1),B=v(0),C=v(1),D=v(2);
  Y[i]=B+.5*f*(C-A+f*(2*A-5*B+4*C-D+f*(3*(B-C)+D-A)))}
 return Y}

/* altura de la malla de terreno en (x, z): triángulos repartidos en una grilla de 40 m alrededor de la pista. alt.n deja la normal del último punto */
function relMalla(D,x0,z0,x1,z1){const p=horPos(D),t=D.tr,CS=40,nx=Math.ceil((x1-x0)/CS),nz=Math.ceil((z1-z0)/CS),K=new Uint32Array(nx*nz+1),T=t.length/3,
  cel=(i,f)=>{const a=t[i*3]*3,b=t[i*3+1]*3,c=t[i*3+2]*3,i0=Math.max(0,Math.floor((Math.min(p[a],p[b],p[c])-x0)/CS)),i1=Math.min(nx-1,Math.floor((Math.max(p[a],p[b],p[c])-x0)/CS)),j0=Math.max(0,Math.floor((Math.min(p[a+2],p[b+2],p[c+2])-z0)/CS)),j1=Math.min(nz-1,Math.floor((Math.max(p[a+2],p[b+2],p[c+2])-z0)/CS));for(let j=j0;j<=j1;j++)for(let i2=i0;i2<=i1;i2++)f(j*nx+i2)};
 for(let i=0;i<T;i++)cel(i,k=>K[k+1]++);for(let k=0;k<nx*nz;k++)K[k+1]+=K[k];const L=new Uint32Array(K[nx*nz]),q=K.slice();for(let i=0;i<T;i++)cel(i,k=>L[q[k]++]=i);
 const alt=(x,z)=>{const i=Math.floor((x-x0)/CS),j=Math.floor((z-z0)/CS);if(i<0||j<0||i>=nx||j>=nz)return alt.y=0;let by=0,bd=-1e9,bt=-1;
  for(let k=K[j*nx+i];k<K[j*nx+i+1];k++){const e=L[k]*3,a=t[e]*3,b=t[e+1]*3,c=t[e+2]*3,ux=p[b]-p[a],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vz=p[c+2]-p[a+2],wx=x-p[a],wz=z-p[a+2],d=ux*vz-uz*vx;if(!d)continue;
   const g=(wx*vz-wz*vx)/d,h=(ux*wz-uz*wx)/d,m=Math.min(g,h,1-g-h);if(m>bd){bd=m;bt=e;by=p[a+1]+(p[b+1]-p[a+1])*g+(p[c+1]-p[a+1])*h;if(m>=0)break}}
  alt.t=bt;return by};
 // normal del triángulo donde cayó el último punto
 alt.nor=()=>{if(alt.t<0)return[0,1,0];const a=t[alt.t]*3,b=t[alt.t+1]*3,c=t[alt.t+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];let X=uy*vz-uz*vy,Y=uz*vx-ux*vz,Z=ux*vy-uy*vx;const l=Math.hypot(X,Y,Z)*(Y<0?-1:1)||1;return[X/l,Y/l,Z/l]};
 return alt}

/* RADIO MÍNIMO del eje. El trazado de origen es una poligonal suavizada y en algunas horquillas queda un vértice: el eje dobla más cerrado que medio ancho de
   pista y el borde de adentro se cruza sobre sí mismo. Se reparte ese giro entre las estaciones vecinas hasta que el radio llega a R, sin correr ningún punto más de mx metros */
function ejeRadio(px,pz,N,R,mx){const X=Float64Array.from(px),Z=Float64Array.from(pz),m=new Uint8Array(N);let n=0;
 for(let r=0;r<260;r++){const q=[];for(let i=0;i<N;i++){const a=(i+N-1)%N,c=(i+1)%N,x1=X[i]-X[a],z1=Z[i]-Z[a],x2=X[c]-X[i],z2=Z[c]-Z[i],g=Math.abs(Math.atan2(x1*z2-z1*x2,x1*x2+z1*z2)),l=(Math.hypot(x1,z1)+Math.hypot(x2,z2))/2;if(g*R>l)q.push(i)}
  if(!q.length)break;for(const i of q){const a=(i+N-1)%N,c=(i+1)%N,x=X[i]+((X[a]+X[c])/2-X[i])*.4,z=Z[i]+((Z[a]+Z[c])/2-Z[i])*.4,u=x-px[i],v=z-pz[i],d=Math.hypot(u,v),f=d>mx?mx/d:1;X[i]=px[i]+u*f;Z[i]=pz[i]+v*f;m[i]=1}}
 for(let i=0;i<N;i++)if(m[i]){px[i]=X[i];pz[i]=Z[i];n++}return n}

function relSuelo(o){const{D,N,ds,px,pz,nx,nz,tx,tz,Y,HB,W,WV,kout,flat,mini}=o,F=()=>new Float32Array(N),RM=52,GU=6,CS=12,G=new Map();
 // el puente no cuenta como piso
 for(let i=0;i<N;i++){if(HB[i]>.1)continue;const k=Math.floor(px[i]/CS)*100003+Math.floor(pz[i]/CS),l=G.get(k);if(l)l.push(i);else G.set(k,[i])}
 let cd=0;const cer=(x,z,r)=>{const n=Math.ceil(r/CS),cx=Math.floor(x/CS),cz=Math.floor(z/CS);let m=r*r,q=-1;for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const l=G.get((cx+a)*100003+cz+b);if(l)for(const i of l){const dx=x-px[i],dz=z-pz[i],d=dx*dx+dz*dz;if(d<m){m=d;q=i}}}cd=Math.sqrt(m);return q};
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<N;i++){x0=Math.min(x0,px[i]);x1=Math.max(x1,px[i]);z0=Math.min(z0,pz[i]);z1=Math.max(z1,pz[i])}
 const alt=relMalla(D,x0-460,z0-460,x1+460,z1+460),B=[F(),F()],C=[F(),F()],K=[F(),F()],lim=[new Uint8Array(N),new Uint8Array(N)],
  // línea de la barrera: donde otro tramo pasa cerca y a otra altura (mu) no entra la escapatoria completa, así que se corre hacia la pista y deja lugar al talud
  mv=[F().fill(WV),F().fill(WV)],mu=[new Uint8Array(N),new Uint8Array(N)];
 // dónde hay agua de verdad al costado de la pista y a qué altura (h.bor, medido sobre el mapa). Cada laguna o canal tiene su nivel: con una sola altura
 // para toda la pista, cualquier tramo más bajo que ella perdía la banquina plana y la leca salía a rayas
 const bor=D.h.bor,orilla=(i,sg)=>{if(!bor)return D.h.agua?D.h.agua+.18:-1e9;const f=i/N*1e4;for(const t of bor)if(t[2]===sg&&f>=t[0]&&f<=t[1])return t[3]+.18;return -1e9};
 for(let q=0;q<2;q++){const sg=q?-1:1,b=B[q],c=C[q],h=K[q],w=mv[q],u=mu[q],or=new Uint8Array(N);for(let i=0;i<N;i++)b[i]=flat(i,sg);
  // el ancho plano cambia de a poco: 0,7 m por metro
  for(let r=0;r<2;r++){for(let i=1;i<=N;i++)b[i%N]=Math.max(b[i%N],b[i-1]-ds*.7);for(let i=N-1;i>=0;i--)b[i]=Math.max(b[i],b[(i+1)%N]-ds*.7)}
  const P=(i,l)=>[px[i]+nx[i]*sg*l,pz[i]+nz[i]*sg*l],uno=i=>{let m=b[i]+GU,[x,z]=P(i,m);const ag=orilla(i,sg);
   if(cer(x,z,m)<0||cd>=m-.05){c[i]=m;h[i]=alt(x,z)+.02;
    // el terreno cae al agua antes de donde termina la franja: se corta en el borde del muelle
    if(h[i]<ag){let l0=W/2,l1=m;for(let k=0;k<11;k++){const l=(l0+l1)/2,[a,e]=P(i,l);if(alt(a,e)<ag)l1=l;else l0=l}m=Math.max(W/2+1,l0-.12);const[a,e]=P(i,m);c[i]=m;h[i]=alt(a,e)+.02;b[i]=Math.min(b[i],Math.max(w[i]+.15,m-1.2));or[i]=1}return}
   // hay otro tramo cerca (o el centro de una horquilla): la franja llega hasta la mitad y ahí los dos se encuentran a la altura promedio
   let l0=W/2,l1=m;for(let k=0;k<9;k++){const l=(l0+l1)/2,[a,e]=P(i,l);if(cer(a,e,l+.01)>=0&&cd<l-.05)l1=l;else l0=l}
   m=l0;const[a,e]=P(i,m+.4),j=cer(a,e,m+2),yj=j<0?Y[i]:Y[j],dy=Math.abs(Y[i]-yj);lim[q][i]=1;c[i]=m;h[i]=(Y[i]+yj)/2;
   if(dy>.5&&HB[i]<.1){const t=Math.min(m,Math.max(mini(i,sg),m-Math.max(GU,dy*.65)));b[i]=Math.min(b[i],t);if(b[i]<WV+.15){u[i]=1;w[i]=b[i]-.15}}
   else b[i]=Math.min(b[i],m>WV+.4?Math.max(WV+.3,m-GU):Math.min(m,Math.max(kout+.2,m-GU)))};
  for(let i=0;i<N;i+=2)uno(i);for(let i=1;i<N;i+=2){const a=i-1,e=(i+1)%N;b[i]=(b[a]+b[e])/2;c[i]=(c[a]+c[e])/2;h[i]=(h[a]+h[e])/2;if(or[a]||or[e]){c[i]=Math.min(c[a],c[e]);b[i]=Math.min(b[i],c[i]);h[i]=c[a]<c[e]?h[a]:h[e]}lim[q][i]=lim[q][a]|lim[q][e];u[i]=u[a]&u[e];w[i]=(w[a]+w[e])/2}
  // la barrera se corre de a poco (un tercio de metro por metro) y el piso sigue plano hasta ella
  for(let r=0;r<2;r++){for(let i=1;i<=N;i++)w[i%N]=Math.min(w[i%N],w[i-1]+ds*.34);for(let i=N-1;i>=0;i--)w[i]=Math.min(w[i],w[(i+1)%N]+ds*.34)}
  if(u.some(v=>v)){for(let r=0;r<2;r++){for(let i=1;i<=N;i++)b[i%N]=Math.min(b[i%N],b[i-1]+ds*.9);for(let i=N-1;i>=0;i--)b[i]=Math.min(b[i],b[(i+1)%N]+ds*.9)}for(let i=0;i<N;i++)b[i]=Math.min(c[i],Math.max(b[i],w[i]+.15,mini(i,sg)))}}
 // cuánto se aparta el piso de la altura de la pista a la distancia a del eje
 const dh=(i,s,a)=>{const q=s>0?0:1,b=B[q][i],c=C[q][i];return a<=b?0:(K[q][i]-Y[i])*(a<c?(a-b)/(c-b):1)};
 const E=(x,z)=>{const i=cer(x,z,RM);if(i<0)return alt(x,z)+.06;const dx=x-px[i],dz=z-pz[i],f=(dx*tx[i]+dz*tz[i])/ds,j=(i+(f<0?-1:1)+N)%N,y=Y[i]+(Y[j]-Y[i])*Math.min(1,Math.abs(f)),l=dx*nx[i]+dz*nz[i],q=l<0?1:0,a=Math.abs(l);
  return a<=B[q][i]?y:a<C[q][i]?y+(K[q][i]-y)*(a-B[q][i])/(C[q][i]-B[q][i]):lim[q][i]&&a<C[q][i]+1?K[q][i]:alt(x,z)+.06};
 // pendiente del piso alrededor de un punto, para lo que se apoya acostado (sombras de contacto, charcos, marcas)
 const grad=(x,z,d=1)=>[(E(x+d,z)-E(x-d,z))/(2*d),(E(x,z+d)-E(x,z-d))/(2*d)];
 // la franja: tres columnas por lado; más seguidas en las curvas
 const malla=m=>{const p=[],uv=[],aL=[],nr=[],ix=[],fix=[],S=[];for(let i=0;i<N;){S.push(i);const a=(i+4)%N,k=Math.abs(Math.atan2(tx[i]*tz[a]-tz[i]*tx[a],tx[i]*tx[a]+tz[i]*tz[a]));i+=k>.05?2:4}
  for(let q=0;q<2;q++){const sg=q?-1:1;let pv=-1;for(let k=0;k<=S.length;k++){const i=S[k%S.length];if(HB[i]>.1){pv=-1;continue}const b0=p.length/3,L=[Math.min(W/2-.2,C[q][i]),B[q][i],Math.max(C[q][i],B[q][i]+.02)],y=[Y[i],Y[i],K[q][i]],/* en un talud empinado la textura se mide sobre la superficie: vista desde arriba quedaba estirada */lu=B[q][i]+Math.hypot(L[2]-B[q][i],y[2]-Y[i]);
    for(let e=0;e<3;e++){const x=px[i]+nx[i]*sg*L[e],z=pz[i]+nz[i]*sg*L[e],l=sg*(e<2?L[e]:lu);p.push(x,y[e]-.06,z);aL.push(L[e],e<2?1:0);uv.push((px[i]+nx[i]*l)/20,(pz[i]+nz[i]*l)/20);if(e===2&&!lim[q][i]){alt(x,z);fix.push(b0+2,alt.nor())}}
    if(pv>=0)for(let e=0;e<2;e++){const a=pv+e,b=pv+e+1,c=b0+e,d=b0+e+1;if(sg>0)ix.push(a,b,d,a,d,c);else ix.push(a,d,b,a,c,d)}pv=b0}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('aL',new THREE.Float32BufferAttribute(aL,2));g.setIndex(ix);g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));for(let i=0;i<fix.length;i+=2)n.setXYZ(fix[i],...fix[i+1]);
  const e=new THREE.Mesh(g,m);e.receiveShadow=true;e.frustumCulled=false;e.name='banquina';return e};
 return{E,grad,dh,alt,malla,B,C,K,lim,Y,HB,mv,mu}}

// lleva una malla acostada (rayas, damero de largada) a coordenadas del mundo, apoyada en el piso: y metros por encima del trazado
function relAcuesta(m,E,y){m.updateMatrix();const g=m.geometry.clone().applyMatrix4(m.matrix),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,E(p.getX(i),p.getZ(i))+y);g.computeVertexNormals();m.geometry=g;m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1);return m}
/* apoya algo largo (tribuna, edificio chico) en una pista con pendiente: sigue la inclinación a lo largo, de lado queda a nivel, y se le agrega
   base hacia abajo para que no quede ninguna punta en el aire. x, z: centro del frente; ry: hacia dónde mira; ln: largo; dp: fondo hacia atrás */
function relBase(E,x,z,ry,ln,dp){const c=Math.cos(ry),s=Math.sin(ry),P=(a,b)=>E(x+a*c+b*s,z-a*s+b*c),h=ln*.46,a=P(-h,0),b=P(h,0),m=clamp((b-a)/(2*h),-.13,.13),y=(a+b+P(0,0)*2)/4;let f=0;
 for(let i=-2;i<=2;i++)for(let j=0;j<=2;j++)f=Math.max(f,y+m*i*ln/4-P(i*ln/4,-j*dp/2));return{y,m,f:f>.04?f+.25:0}}

/* LÍNEA DE BARRERAS de un lado de la pista (s: 1 derecha, -1 izquierda). Va donde dice t(i), en metros desde el eje. Si otro tramo pasa cerca, cada uno
   tiene la suya contra la mitad del espacio libre, y en la punta de adentro de una horquilla las dos se cierran. oc[lado][i] es lo que ocupa cada estación
   desde el eje (asfalto y piano, o la calle y el edificio de boxes): la barrera nunca va encima, ni de lo propio ni de lo de otro tramo. Los pedazos sueltos
   de pocos metros se sacan.
   Por estación: O si se dibuja, X y Z el pie, NX y NZ hacia la pista, S los metros recorridos de verdad (textura y postes), wr la pared física, pt las puntas libres */
function barLinea(o,s){const{N,ds,px,pz,nx,nz,HB,W,t,oc,on,fijo}=o,mn=oc[s>0?0:1],F=()=>new Float32Array(N),D=F(),T=F().fill(9),X=F(),Z=F(),NX=F(),NZ=F(),S=F(),L=F(),wr=F(),O=new Uint8Array(N),J=new Uint8Array(N),CS=10,kk=(a,b)=>a*100003+b;
 // dos grillas: las estaciones comunes y, aparte, las que tienen al costado la calle de boxes, que ocupan mucho más
 const G=[1,2].map(()=>({m:new Map(),r:0,a:1e9,b:-1e9,c:1e9,d:-1e9}));
 for(let i=0;i<N;i++){if(HB[i]>1.5)continue;/* el puente pasa por arriba */const w=Math.max(oc[0][i],oc[1][i]),g=G[w>12?1:0],k=kk(Math.floor(px[i]/CS),Math.floor(pz[i]/CS)),l=g.m.get(k);if(l)l.push(i);else g.m.set(k,[i]);g.r=Math.max(g.r,w);g.a=Math.min(g.a,px[i]);g.b=Math.max(g.b,px[i]);g.c=Math.min(g.c,pz[i]);g.d=Math.max(g.d,pz[i])}
 // metros libres desde un punto hasta lo que ocupa cualquier tramo, sin pasar de lim. En el propio tramo (i0) cuenta la distancia a secas: que cambie de ancho no lo hace otro
 let q0=-1;const lb=(x,z,lim,i0)=>{let m=lim;q0=-1;for(const g of G){const r=lim+g.r;if(!g.m.size||r<=0||x<g.a-r||x>g.b+r||z<g.c-r||z>g.d+r)continue;const n=Math.ceil(r/CS),a=Math.floor(x/CS),b=Math.floor(z/CS);
   for(let u=-n;u<=n;u++)for(let v=-n;v<=n;v++){const l=g.m.get(kk(a+u,b+v));if(l)for(const j of l){const e=x-px[j],f=z-pz[j],d=e*e+f*f;if(d>=r*r)continue;let c=0;if(i0>=0){const k=Math.abs(j-i0);if(k<40||k>N-40)c=mn[i0]}if(!c)c=oc[e*nx[j]+f*nz[j]>0?0:1][j];const w=Math.sqrt(d)-c;if(w<m){m=w;q0=j}}}}return m},
  lib=(i,d)=>{const l=d-mn[i];return lb(px[i]+nx[i]*s*d,pz[i]+nz[i]*s*d,l+.1,i)>=l-.05};
 for(let i=0;i<N;i++){const w=t(i);D[i]=w;NX[i]=-s*nx[i];NZ[i]=-s*nz[i];if(!on(i))continue;if(HB[i]>1.5){O[i]=1;continue}if(fijo(i)||lib(i,w+.35)){O[i]=w>=mn[i]-.05?1:0;continue}
  let a=W/2,b=w+.35;for(let k=0;k<8;k++){const c=(a+b)/2;if(lib(i,c))a=c;else b=c}D[i]=Math.min(w,a-.35);T[i]=a-D[i];O[i]=D[i]>=mn[i]?1:0}
 // sin quiebres: se acerca y se aleja de la pista de a poco
 const sua=(i,j)=>{if(O[i]&&O[j]&&HB[i]<1.5&&!fijo(i)){const v=Math.max(mn[i],D[j]+ds*.34);if(v<D[i]){T[i]+=T[i]<9?D[i]-v:0;D[i]=v}}};for(let r=0;r<2;r++){for(let i=1;i<=N;i++)sua(i%N,i-1);for(let i=N;i>0;i--)sua(i-1,i%N)}
 for(let i=0;i<N;i++){X[i]=px[i]+nx[i]*s*D[i];Z[i]=pz[i]+nz[i]*s*D[i]}
 // recorre los tramos seguidos con el mismo estado: f(primera, cuántas, estado)
 const tramos=f=>{let a=0;while(a<N&&O[a]===O[(a+N-1)%N])a++;if(a===N)return;for(let c=0;c<N;){const i=(a+c)%N,v=O[i];let n=1;while(c+n<N&&O[(i+n)%N]===v)n++;f(i,n,v);c+=n}};
 // cierre de la punta: une los dos extremos si el segmento no pisa el asfalto y del piano tapa, como mucho, el borde de afuera
 tramos((i,n,v)=>{if(v||n>60)return;for(let e=0;e<n;e++)if(!on((i+e)%N))return;const a=(i+N-1)%N,b=(i+n)%N,x=X[b]-X[a],z=Z[b]-Z[a],l=Math.hypot(x,z);if(l>16)return;
  const m=Math.max(1,Math.ceil(l/.5));for(let e=0;e<=m;e++)if(lb(X[a]+x*e/m,Z[a]+z*e/m,1,-1)<-.65)return;
  for(let e=0;e<n;e++){const j=(i+e)%N,f=(e+1)/(n+1);X[j]=X[a]+x*f;Z[j]=Z[a]+z*f;let u=px[j]-X[a],w=pz[j]-Z[a],g=l>.01?clamp((u*x+w*z)/(l*l),0,1):0;u-=x*g;w-=z*g;const h=Math.hypot(u,w)||1;NX[j]=u/h;NZ[j]=w/h;D[j]=h;T[j]=.3;J[j]=1;O[j]=2}});
 for(let i=0;i<N;i++)if(O[i]===2)O[i]=1;
 // sin pedazos sueltos
 tramos((i,n,v)=>{if(!v)return;let l=0;for(let e=0;e<n-1;e++){const a=(i+e)%N,b=(a+1)%N;l+=Math.hypot(X[b]-X[a],Z[b]-Z[a])}if(n<7||l<8)for(let e=0;e<n;e++)O[(i+e)%N]=0});
 // puntas prolijas: adentro de una curva cerrada las normales se juntan y la línea se amontonaba o volvía para atrás. Ahí se alisa, sin acercarse a la pista más de lo permitido
 const M=new Uint8Array(N);for(let i=0;i<N;i++){const j=(i+1)%N;if(O[i]&&O[j]&&HB[i]<1.5&&(J[i]||J[j]||(X[j]-X[i])*nz[i]-(Z[j]-Z[i])*nx[i]<ds*.35))for(let e=-3;e<5;e++)M[(i+e+N)%N]=1}
 const R=[];for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N;if(M[i]&&O[i]&&O[a]&&O[b])R.push(i)}
 for(let r=0;r<18;r++){const Q=R.map(i=>{const a=(i+N-1)%N,b=(i+1)%N;return[X[i]*.5+(X[a]+X[b])*.25,Z[i]*.5+(Z[a]+Z[b])*.25]});R.forEach((i,e)=>{const[x,z]=Q[e];if(lb(x,z,1,-1)>=-.6||lb(x,z,1,-1)>=lb(X[i],Z[i],1,-1)){X[i]=x;Z[i]=z}})}
 for(const i of R){const a=(i+N-1)%N,b=(i+1)%N,x=X[b]-X[a],z=Z[b]-Z[a],l=Math.hypot(x,z);if(l<.02)continue;const g=(px[i]-X[i])*-z+(pz[i]-Z[i])*x>0?1:-1;NX[i]=-z/l*g;NZ[i]=x/l*g}
 // distancia desde el eje hasta la línea ya alisada, sobre la normal de cada estación: de ahí sale la pared física
 for(const i of R){const ux=s*nx[i],uz=s*nz[i];let m=1e9;for(let e=-16;e<16;e++){const a=(i+e+N)%N,b=(a+1)%N;if(!O[a]||!O[b])continue;const ex=X[b]-X[a],ez=Z[b]-Z[a],q=ux*ez-uz*ex;if(Math.abs(q)<1e-6)continue;const wx=X[a]-px[i],wz=Z[a]-pz[i],d=(wx*ez-wz*ex)/q,f=(wx*uz-wz*ux)/q;if(f>=-.02&&f<=1.02&&d>W/2&&d<m)m=d}if(m<1e8)D[i]=m}
 for(let i=0;i<N;i++){const j=(i+1)%N;L[i]=Math.hypot(X[j]-X[i],Z[j]-Z[i]);if(j)S[j]=S[i]+L[i]}
 const pt=[];tramos((i,n,v)=>{if(!v)return;const a=(i+N-1)%N,b=(i+n)%N;if(on(a))pt.push(i);if(on(b))pt.push((i+n-1)%N)});
 // la pared física acompaña a la barrera y cambia de a poco, así el auto no pega un salto al costado. Donde no hay barrera, el piano queda libre entero
 for(let i=0;i<N;i++)wr[i]=Math.max(W/2+.8,O[i]?D[i]-(J[i]?.5:.7):Math.max(t(i)-.7,on(i)?mn[i]-.1:0));
 for(let r=0;r<2;r++){for(let i=1;i<=N;i++)wr[i%N]=Math.min(wr[i%N],wr[i-1]+ds*.7);for(let i=N-1;i>=0;i--)wr[i]=Math.min(wr[i],wr[(i+1)%N]+ds*.7)}
 // la misma línea corrida d metros hacia afuera (negativo: hacia la pista). Entre dos tramos no pasa de la mitad
 const en=d=>{const x=F(),z=F();for(let i=0;i<N;i++){const e=d>0?Math.min(d,T[i]):d;x[i]=X[i]-NX[i]*e;z[i]=Z[i]-NZ[i]*e}return{X:x,Z:z,NX,NZ,S,L,D,J,d}};
 return Object.assign(en(0),{O,T,wr,pt,en})}
