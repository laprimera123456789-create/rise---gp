'use strict';
/* ================= ruedas en movimiento =================
   Física. Cada rueda gira según lo que recorre su propio punto del auto: en curva, la de afuera más rápido que la de adentro; la delantera, además,
   según hacia dónde apunta. El eje trasero de un kart es macizo (las dos giran iguales); en las fórmulas hay diferencial y cada una va por su lado.
   Al bloquear, la rueda se frena en menos de una décima y patina; al traccionar fuerte desde parado, las traseras giran de más.
   Vista. A 45 cuadros por segundo y 100 km/h una rueda avanza unos 100° entre cuadro y cuadro: dibujada nítida parece congelada, o que gira al
   revés, y los textos saltan. Con el barrido de todo el cuadro quedaba tan pareja que parecía quieta. Las cámaras de televisión, de día, usan un
   obturador corto: se ven arcos cortos de lo que tiene dibujo (el anillo de color, las letras, la goma pegada a la banda) que cambian de lugar cuadro a cuadro.
   Entonces: rueVer da cuánto se la ve avanzar en un cuadro (hasta .18 de vuelta: más, el ojo ya no sabe para qué lado va) y rueBar cuánto queda barrido
   (hasta 40°). La escala del eje de cada rueda (de 1 a 1,001) lleva ese barrido y los materiales lo leen de la matriz del objeto. Así todos los autos
   comparten materiales, sin uniformes por rueda. */
const RUE={ag:{value:0}/* cuánta agua hay */,K:.001,NT:512,NR:64,vc:null,go:null,tx:null,ta:null};
const RUEV='clamp((length(modelMatrix[0].xyz)-1.)*1000.,0.,1.)',/* rueVer: lo que avanza la rueda en pantalla por cuadro. Es lo real hasta .16 de vuelta (50 a 80 km/h según los cuadros por segundo) y de ahí sube cada vez menos,
   sin pasar de .28: más allá, los dos arcos del flanco parecerían ir para atrás. rueBar: lo que se corre durante la exposición, como en una cámara: crece con la velocidad
   hasta media vuelta, y ahí todo lo que se repite queda hecho un anillo parejo */rueVer=q=>q<.16?q:.16+.12*(1-Math.exp((.16-q)/.16)),rueBar=q=>{const x=Math.min(1,q/.3);return Math.min(.5,q*(.6+.4*x*x*(3-2*x)))};
// goma pegada y zonas lisas de la banda, estiradas a lo largo del giro: a: vuelta (0 a 1), w: ancho (-1 a 1). Diez largos por vuelta, en filas corridas entre sí
const RUES=`float rN(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float rF(float a,float j){float x=(a+rN(vec2(j,3.7)))*10.,i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(rN(vec2(mod(i,10.),j)),rN(vec2(mod(i+1.,10.),j)),f);}
float rS(float a,float w){float y=w*8.+30.,j=floor(y),f=y-j;f=smoothstep(.15,.85,f);return mix(rF(a,j),rF(a,j+1.),f);}
`;
// rI, rB: pulsos periódicos (centro en los enteros, ancho d) promediados a lo largo del barrido w. rH: lo que queda de una mancha que se repite q veces por
// cuadro; desde media vuelta ya no se sabe para qué lado gira, así que se apaga antes
const RUEF=`float rI(float x,float d){return d*floor(x+.5)+clamp(fract(x+.5)-.5,-.5*d,.5*d);}
float rB(float x,float d,float w){w=max(w,1e-4);return (rI(x+.5*w,d)-rI(x-.5*w,d))/w;}
`,RUEH=`float rH(float q){float x=3.14159265*q;return (q<.001?1.:sin(x)/x)*(1.-smoothstep(.3,.5,q));}
`,RUEM=`float rM(float a,float w,vec4 h){return .5*h.x*cos(6.2831853*(a+.11*w))+.34*h.y*cos(6.2831853*(2.*a+.31-.17*w))+.3*h.z*cos(6.2831853*(3.*a+.72+.29*w))+.26*h.w*cos(6.2831853*(5.*a+.15+.4*w*w));}
`;
// promedio del texto del flanco a lo ancho del aro (alto de las letras) cuando ya no se puede leer
const RUET='.235*smoothstep(.17,.30,V)*smoothstep(.83,.70,V)';

/* ---- geometría: separa lo que no cambia al girar (cuerpos de revolución) de lo que sí (rayos, tuerca, estrella del kart) ---- */
function ruePiezas(g){const P=g.attributes.position,I=g.index,n=(I?I.count:P.count)/3,V=I?i=>I.getX(i):i=>i,K=new Map(),pa=[],id=new Int32Array(P.count),f=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i};
 for(let i=0;i<P.count;i++){const k=Math.round(P.getX(i)*2e4)+','+Math.round(P.getY(i)*2e4)+','+Math.round(P.getZ(i)*2e4);let q=K.get(k);if(q===undefined){q=pa.length;pa.push(q);K.set(k,q)}id[i]=q}
 for(let t=0;t<n;t++){const c=f(id[V(t*3+2)]);pa[f(id[V(t*3)])]=c;pa[f(id[V(t*3+1)])]=c}
 const G=new Map();for(let t=0;t<n;t++){const q=f(id[V(t*3)]);let e=G.get(q);if(!e)G.set(q,e=[]);e.push(t)}return[...G.values()]}
// ¿es un cuerpo de revolución? el corte tiene que repetirse en casi todos los ángulos
function rueRev(g,L){const P=g.attributes.position,I=g.index,A=new Map();for(const t of L)for(let j=0;j<3;j++){const v=I?I.getX(t*3+j):t*3+j,y=P.getY(v),z=P.getZ(v),r=Math.hypot(y,z);if(r<.002)continue;const a=Math.round((Math.atan2(z,y)/6.2831853+1)%1*720)%720;let s=A.get(a);if(!s)A.set(a,s=new Set());s.add(Math.round(P.getX(v)*700)+','+Math.round(r*700))}
 if(A.size<9)return false;const C={};let mx=0;for(const s of A.values()){const k=[...s].sort().join('|');mx=Math.max(mx,C[k]=(C[k]||0)+1)}return mx>=A.size*.8}
function rueSub(g,L){const I=g.index,m=new THREE.BufferGeometry();for(const k in g.attributes){const a=g.attributes[k],s=a.itemSize,o=new Float32Array(L.length*3*s);let q=0;for(const t of L)for(let j=0;j<3;j++){const v=(I?I.getX(t*3+j):t*3+j);for(let c=0;c<s;c++){let x=a.array[v*s+c];if(a.normalized)x/=a.array instanceof Uint8Array?255:a.array instanceof Uint16Array?65535:a.array instanceof Int8Array?127:32767;o[q++]=x}}m.setAttribute(k,new THREE.BufferAttribute(o,s))}m.computeBoundingSphere();return m}
const RUEG={rubber:1,tyreMark:1,tyreTxt:1,paint2:1};// goma y pintura: no entran en la llanta
function rueParte(P){const fijo={},lento={};for(const k in P){if(RUEG[k]){fijo[k]=P[k];continue}const g=P[k],A=[],B=[];for(const L of ruePiezas(g))(rueRev(g,L)?A:B).push(...L);if(!B.length)fijo[k]=g;else{lento[k]=A.length?rueSub(g,B):g;if(A.length)fijo[k]=rueSub(g,A)}}return{fijo,lento}}
/* ---- la llanta vista de frente, desenrollada (ángulo × radio): lado 1 = desde afuera, -1 = desde adentro del auto ---- */
function rueMapa(W,lado,Rm,solo){const NT=RUE.NT,NR=RUE.NR,n=NT*NR,D=new Float32Array(n).fill(-9),F=new Float32Array(NR).fill(-9),C4=new Float32Array(n*4),Nx=new Float32Array(n),Nr=new Float32Array(n),Z=new Uint8Array(n),T2=6.2831853;
 for(const[Q,z]of solo?[[solo,1]]:[[W.fijo,0],[W.lento,1]])for(const k in Q){if(RUEG[k])continue;const g=Q[k],P=g.attributes.position,N=g.attributes.normal,K=g.attributes.color,I=g.index,nt=(I?I.count:P.count)/3,b=GBASE[k]||GBASE.black,cr=b[0].r,cg=b[0].g,cb=b[0].b,me=b[2]||0;
  for(let t=0;t<nt;t++){const v=[0,1,2].map(j=>I?I.getX(t*3+j):t*3+j),x=v.map(i=>P.getX(i)*lado),y=v.map(i=>P.getY(i)),w=v.map(i=>P.getZ(i)),den=(y[1]-y[0])*(w[2]-w[0])-(y[2]-y[0])*(w[1]-w[0]);
   if(den*lado<=1e-10)continue;// de espaldas o de canto
   const r=v.map((_,j)=>Math.hypot(y[j],w[j])),e=(a,c)=>{const ay=y[a],aw=w[a],dy=y[c]-ay,dw=w[c]-aw,q=clamp(-(ay*dy+aw*dw)/(dy*dy+dw*dw||1),0,1);return Math.hypot(ay+dy*q,aw+dw*q)},bar=(py,pw)=>{const u=((py-y[0])*(w[2]-w[0])-(y[2]-y[0])*(pw-w[0]))/den,s=((y[1]-y[0])*(pw-w[0])-(py-y[0])*(w[1]-w[0]))/den;return[1-u-s,u,s]},c0=bar(0,0),ce=c0[0]>=0&&c0[1]>=0&&c0[2]>=0;
   const j0=Math.max(0,Math.floor((ce?0:Math.min(e(0,1),e(1,2),e(2,0)))/Rm*NR-.5)),j1=Math.min(NR-1,Math.ceil(Math.max(...r)/Rm*NR));let i0=0,i1=NT-1;
   if(!ce){const a0=Math.atan2(w[0]+w[1]+w[2],y[0]+y[1]+y[2]),d=v.map((_,j)=>{let q=Math.atan2(w[j],y[j])-a0;q-=T2*Math.round(q/T2);return q});i0=Math.floor((a0+Math.min(...d))/T2*NT-1);i1=Math.ceil((a0+Math.max(...d))/T2*NT+1);if(i1-i0>=NT)i1=i0+NT-1}
   for(let i=i0;i<=i1;i++){const a=(i+.5)/NT*T2,ca=Math.cos(a),sa=Math.sin(a),ii=((i%NT)+NT)%NT;for(let j=j0;j<=j1;j++){const R=(j+.5)/NR*Rm,B=bar(R*ca,R*sa);if(B[0]<-1e-4||B[1]<-1e-4||B[2]<-1e-4)continue;const X=B[0]*x[0]+B[1]*x[1]+B[2]*x[2],q=j*NT+ii;if(!z)F[j]=Math.max(F[j],X);if(X<=D[q])continue;
     D[q]=X;Z[q]=z+1;const ao=K?B[0]*K.getX(v[0])+B[1]*K.getX(v[1])+B[2]*K.getX(v[2]):1;C4[q*4]=cr*ao;C4[q*4+1]=cg*ao;C4[q*4+2]=cb*ao;C4[q*4+3]=me;
     const ny=B[0]*N.getY(v[0])+B[1]*N.getY(v[1])+B[2]*N.getY(v[2]),nz=B[0]*N.getZ(v[0])+B[1]*N.getZ(v[1])+B[2]*N.getZ(v[2]);Nx[q]=(B[0]*N.getX(v[0])+B[1]*N.getX(v[1])+B[2]*N.getX(v[2]))*lado;Nr[q]=ny*ca+nz*sa}}}}
 if(solo)return rueSolo({D,C4,Z,Nx,Nr,Rm,lado});
 // lo que está más adentro recibe menos luz; donde se pasa de largo (huecos), oscuro
 let top=-9;for(let q=0;q<n;q++)if(Z[q])top=Math.max(top,D[q]);const pr=[];let ja=-1,jb=-1;
 for(let j=0;j<NR;j++){let c=[0,0,0,0],nx=0,nr=0,xs=0,xr=0,m=0,mr=0;for(let i=0;i<NT;i++){const q=j*NT+i,o=q*4;if(!Z[q]){C4[o]=C4[o+1]=C4[o+2]=.006;C4[o+3]=0}else{const s=1-.62*clamp((top-D[q])/.11,0,1);C4[o]*=s;C4[o+1]*=s;C4[o+2]*=s;nx+=Nx[q];nr+=Nr[q];xs+=D[q];m++;if(Z[q]===2){xr+=D[q];mr++}}for(let e=0;e<4;e++)c[e]+=C4[o+e]/NT}
  if(mr){if(ja<0)ja=j;jb=j}pr.push({c,nx:m?nx/m:1,nr:m?nr/m:0,x:mr>NT*.12?xr/mr:m?xs/m:null,f:F[j],m2:mr})}
 for(let j=0;j<NR;j++)if(pr[j].x===null){let d=1;while(d<NR&&!(pr[j-d]&&pr[j-d].x!==null)&&!(pr[j+d]&&pr[j+d].x!==null))d++;const q=pr[j-d]&&pr[j-d].x!==null?pr[j-d]:pr[j+d];if(q)pr[j].x=q.x}
 return{D,C4,Z,pr,ja,jb,Rm,lado}}
// rayos solos: color parejo de cada aro (también en los huecos, así el promedio no se ensucia) y, aparte, qué porción de la vuelta tapan
function rueSolo(M){const NT=RUE.NT,NR=RUE.NR,{D,C4,Z,Nx,Nr}=M,pr=[];let ja=-1,jb=-1;for(let j=0;j<NR;j++){let c=[0,0,0],me=0,nx=0,nr=0,x=0,m=0;for(let i=0;i<NT;i++){const q=j*NT+i,o=q*4;if(!Z[q])continue;for(let e=0;e<3;e++)c[e]+=C4[o+e];me+=C4[o+3];nx+=Nx[q];nr+=Nr[q];x+=D[q];m++}if(m){if(ja<0)ja=j;jb=j}pr.push(m?{c:[...c.map(e=>e/m),m/NT],me:me/m,nx:nx/m,nr:nr/m,x:x/m,f:-9}:null)}
 for(let j=0;j<NR;j++){let p=pr[j];if(!p){const q=pr[j<ja?ja:Math.min(j,jb)]||pr.find((e,i)=>e&&i>j&&e.x!==undefined)||pr[jb];p=pr[j]={c:[q.c[0],q.c[1],q.c[2],0],me:q.me,nx:q.nx,nr:q.nr,x:q.x,f:-9,v:1}}for(let i=0;i<NT;i++){const q=j*NT+i,o=q*4;if(!Z[q]){C4[o]=p.c[0];C4[o+1]=p.c[1];C4[o+2]=p.c[2];C4[o+3]=0}else C4[o+3]=1}}
 return Object.assign(M,{pr,ja,jb,solo:1})}
// orden de repetición del dibujo (seis rayos, diez…): con eso se sabe desde qué velocidad deja de leerse
function rueOrden(M){const NT=RUE.NT,P=new Float32Array(17);for(let j=Math.max(1,M.ja);j<=M.jb;j+=3){const s=new Float32Array(NT);for(let i=0;i<NT;i++){const o=(j*NT+i)*4;s[i]=M.C4[o]+M.C4[o+1]+M.D[j*NT+i]*2}for(let n=2;n<17;n++){let a=0,b=0;for(let i=0;i<NT;i+=2){const w=6.2831853*n*i/NT;a+=s[i]*Math.cos(w);b+=s[i]*Math.sin(w)}P[n]+=(a*a+b*b)*j}}let k=3;for(let n=2;n<17;n++)if(P[n]>P[k])k=n;return k}
// superficie barrida: la que dejan los rayos al girar. seg gajos, an anillos (del lado de adentro alcanza con menos)
function rueDisco(Ms,seg,an,lo){const P=[],N=[],U=[],A=[],E=[],I=[];Ms.forEach((M,h)=>{if(lo&&h){seg>>=1;an=2}const NR=RUE.NR,b=P.length/3,h2=Ms.length>1,wj=M.pr[Math.min(NR-1,M.jb+2)],fw=!M.solo&&wj&&wj.f>-8&&!(wj.m2>0)?wj.f:null,r1=Math.min(M.Rm,(M.jb+1.6)/NR*M.Rm),r0=M.solo?M.ja/NR*M.Rm:0;
  const at=r=>{const w=Math.max(.8,NR*(r1-r0)/M.Rm/an*.5),q=r/M.Rm*NR-.5;let s=0,x=0,nx=0,nr=0,f=-9,me=0,c=[0,0,0,0],sx=0;for(let j=Math.max(0,Math.floor(q-w));j<=Math.min(NR-1,Math.ceil(q+w));j++){if(j>M.jb||j<M.ja&&M.solo)continue;const k=Math.max(0,1-Math.abs(j-q)/(w+1)),p=M.pr[j];if(!k)continue;s+=k;nx+=p.nx*k;nr+=p.nr*k;me+=(p.me||0)*k;for(let e=0;e<4;e++)c[e]+=p.c[e]*k;if(p.x!==null){x+=p.x*k;sx+=k}f=Math.max(f,p.f)}
   if(!s){const p=M.pr[M.jb];return{x:p.x,nx:p.nx,nr:p.nr,c:p.c,me:p.me||0}}return{x:Math.max(sx?x/sx:0,f>-8?f+.0008:-9),nx:nx/s,nr:nr/s,c:c.map(e=>e/s),me:me/s}};
  for(let j=0;j<=an;j++){const t=j/an,r=M.solo?r0+(r1-r0)*t:r1*Math.sqrt(t*(.25+.75*t)),q=at(r),l=Math.hypot(q.nx,q.nr)||1;if(j===an){if(fw!==null)q.x=Math.min(q.x,fw-.007);else if(M.solo)q.x-=.012}for(let i=0;i<=seg;i++){const a=6.2831853*i/seg,c=Math.cos(a),s=Math.sin(a);P.push(q.x*M.lado,r*c,r*s);N.push(q.nx/l*M.lado,q.nr/l*c,q.nr/l*s);U.push(i/seg,(h2?.5*h:0)+(h2?.5:1)*clamp(r/M.Rm,.02,.98));A.push(...q.c);E.push(q.me)}}
  const S=seg+1;for(let j=0;j<an;j++)for(let i=0;i<seg;i++){const p=b+j*S+i,t=(a,c,d)=>M.lado>0?I.push(a,c,d):I.push(a,d,c);if(j||r0>0)t(p,p+S,p+1);t(p+1,p+S,p+S+1)}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('aPr',new THREE.Float32BufferAttribute(A,4));if(Ms[0].solo)g.setAttribute('aMe',new THREE.Float32BufferAttribute(E,1));g.setIndex(I);g.computeBoundingSphere();return g}
function rueTex(Ms){const NT=RUE.NT,NR=RUE.NR,A=new Uint8Array(NT*NR*4*Ms.length);Ms.forEach((M,h)=>{for(let q=0;q<NT*NR;q++)for(let e=0;e<4;e++)A[(h*NT*NR+q)*4+e]=Math.min(255,Math.round((e<3?Math.sqrt(M.C4[q*4+e]):M.C4[q*4+e])*255))});
 const t=new THREE.DataTexture(A,NT,NR*Ms.length,THREE.RGBAFormat);t.wrapS=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t}
// arma una rueda: fijo (siempre), lento (se ve hasta que el ojo deja de seguirlo), rapido (lo reemplaza) y el orden de repetición
function rueRueda(P,lo){const W=rueParte(P);W.rapido={};W.n=6;let Rm=0;const rad=g=>{const a=g.attributes.position;let m=0;for(let i=0;i<a.count;i++)m=Math.max(m,Math.hypot(a.getY(i),a.getZ(i)));return m};for(const Q of[W.fijo,W.lento])for(const k in Q)if(!RUEG[k])Rm=Math.max(Rm,rad(Q[k]));
 const kt=!!P.rimc,L=Object.keys(W.lento);
 if(L.length&&!lo&&!kt){/* rayos: un velo transparente con lo que tapan (atrás se sigue viendo la llanta); la tuerca, que tapa todo, queda como cuerpo redondo */
  const S={};for(const k of L)if(rad(W.lento[k])<.045)W.rapido[k]=rueTuerca(W.lento[k]);else S[k]=W.lento[k];const Ms=[1,-1].map(l=>rueMapa(W,l,Rm*1.002,S)).filter(M=>M.ja>=0);if(Ms.length){W.n=Math.max(5,rueOrden(Ms[0]));W.g=rueDisco(Ms,88,5);W.m=rueVeloM(rueTex(Ms),W.n);W.Ms=Ms}}
 else if(L.length){const Ms=[1,-1].map(l=>rueMapa(W,l,Rm*1.002)).filter(M=>M.ja>=0);if(Ms.length){W.n=Math.max(5,rueOrden(Ms[0]));W.g=lo&&!kt?rueDisco(Ms,36,4,1):rueDisco(Ms,lo?18:40,lo?5:11,lo);if(!lo)W.m=rueDiscoM(rueTex(Ms),W.n);W.Ms=Ms}}
 else if(P.paint2&&!lo)W.tapa=1;
 if(!kt&&P.rubber)rueLabios(W,P.rubber);
 return W}
function rueTuerca(g){const P=g.attributes.position,m=new Map();for(let i=0;i<P.count;i++){const r=Math.hypot(P.getY(i),P.getZ(i)),k=Math.round(P.getX(i)*1000);if(r>.004)m.set(k,Math.max(m.get(k)||0,r*.965))}const L=[...m].sort((a,b)=>a[0]-b[0]).map(e=>[e[0]/1000,e[1]]),p=[],N=[],c=[],n=28,v=(x,r,a,nx,nr)=>{const C=Math.cos(a),S=Math.sin(a);p.push(x,r*C,r*S);N.push(nx,nr*C,nr*S);c.push(.9,.9,.9)};
 for(let i=0;i<n;i++){const a=6.2831853*i/n,b=6.2831853*(i+1)/n;for(let j=0;j+1<L.length;j++){const[x0,r0]=L[j],[x1,r1]=L[j+1];v(x0,r0,a,0,1);v(x0,r0,b,0,1);v(x1,r1,b,0,1);v(x0,r0,a,0,1);v(x1,r1,b,0,1);v(x1,r1,a,0,1)}const[x,r]=L[L.length-1];v(x,0,a,1,0);v(x,r,a,1,0);v(x,r,b,1,0)}
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return o}
// labios de la llanta: entre el borde de la llanta (o de la tapa) y el talón de la goma quedaba una ranura por la que se veía el piso del otro lado
function rueLabios(W,go){const G=go.attributes.position;for(const e of[1,-1]){let r0=9,x0=0,r1=0,x1=0,kk=null;for(let i=0;i<G.count;i++){const x=G.getX(i)*e,r=Math.hypot(G.getY(i),G.getZ(i));if(x>.02&&r<r0){r0=r;x0=x}}for(const k in W.fijo){if(RUEG[k])continue;const Q=W.fijo[k].attributes.position;for(let i=0;i<Q.count;i++){const x=Q.getX(i)*e,r=Math.hypot(Q.getY(i),Q.getZ(i));if(x>.05&&(r>r1+1e-4||r>r1-1e-4&&x>x1)){r1=r;x1=x;kk=k}}}
  if(!kk||r1<r0-.03)continue;const g=W.fijo[kk],A=new Set(),Q=g.attributes.position;for(let i=0;i<Q.count;i++)if(Math.abs(Math.hypot(Q.getY(i),Q.getZ(i))-r1)<2e-4&&Q.getX(i)*e>0)A.add(Math.round((Math.atan2(Q.getZ(i),Q.getY(i))/6.2831853+1)%1*1440)%1440);const n=clamp(A.size,24,96),af=x1>x0,xb=af?x0-.003:x0-.0004,rb=af?r1-.0006:r0+.0005,l=Math.hypot(xb-x1,rb-r1)||1,nx=af?0:Math.abs(rb-r1)/l,nr=af?1:-(xb-x1)/l*Math.sign(rb-r1||1),p=[],N=[],c=[],a0=[...A][0]/1440*6.2831853;
  const v=(i,o)=>{const a=a0+6.2831853*i/n,C=Math.cos(a),S=Math.sin(a),x=o?xb:x1,r=o?rb:r1;p.push(x*e,r*C,r*S);N.push(nx*e,nr*C,nr*S);const q=o?.3:.75;c.push(q,q,q)},T=(a,b,d)=>{const k=p.length;v(...a);v(...b);v(...d);const ax=p[k+3]-p[k],ay=p[k+4]-p[k+1],az=p[k+5]-p[k+2],bx=p[k+6]-p[k],by=p[k+7]-p[k+1],bz=p[k+8]-p[k+2],s=(ay*bz-az*by)*N[k]+(az*bx-ax*bz)*N[k+1]+(ax*by-ay*bx)*N[k+2];if(s<0)for(let q=0;q<3;q++){[p[k+3+q],p[k+6+q]]=[p[k+6+q],p[k+3+q]];[N[k+3+q],N[k+6+q]]=[N[k+6+q],N[k+3+q]];[c[k+3+q],c[k+6+q]]=[c[k+6+q],c[k+3+q]]}};
  for(let i=0;i<n;i++){T([i,0],[i,1],[i+1,0]);T([i+1,0],[i,1],[i+1,1])}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('color',new THREE.Float32BufferAttribute(c,3));W.fijo[kk]=mergeColor([g.index?g.toNonIndexed():g,o])}}
// rueda de rivales: una sola pieza con colores. aR dice qué parte es: 0 fija, 1 rayos, 2 superficie barrida; el sombreador junta en un punto la que no va
function rueVc(W,mark){const L=[],O={};for(const[Q,z]of[[W.fijo,0],[W.lento,1]]){const f=flatten(Q,mark);for(const k in f)if(k==='vc')L.push([f.vc,z]);else O[k]=f[k]}
 if(W.g){const g=W.g.toNonIndexed(),p=g.attributes.aPr,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){c[i*3]=p.getX(i);c[i*3+1]=p.getY(i);c[i*3+2]=p.getZ(i)}g.setAttribute('color',new THREE.BufferAttribute(c,3));L.push([g,2])}
 const m=mergeColor(L.map(l=>{const h=new THREE.BufferGeometry();for(const k of['position','normal','color'])h.setAttribute(k,l[0].attributes[k]);return h})),a=new Float32Array(m.attributes.position.count);let o=0;for(const[g,z]of L){a.fill(z,o,o+g.attributes.position.count);o+=g.attributes.position.count}m.setAttribute('aR',new THREE.BufferAttribute(a,1));O.vc=m;return O}
function ruePar(g,x){const a=g.index?g.toNonIndexed():g,R1=a.clone().applyMatrix4(new THREE.Matrix4().makeTranslation(x,0,0)),L1=a.clone().applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI).premultiply(new THREE.Matrix4().makeTranslation(-x,0,0))),m=mergeColor([R1,L1]);if(a.attributes.aR){const n=a.attributes.aR.array,q=new Float32Array(n.length*2);q.set(n);q.set(n,n.length);m.setAttribute('aR',new THREE.BufferAttribute(q,1))}return m}
/* anillo de color (el del compuesto y el de la tapa): dos arcos barridos. b: el material de siempre; q: qué parte de la vuelta ocupa cada par */
function rueAro(b,q){const K='aro'+q,u=b.userData;if(b.userData.aroDe)return b;if(u[K])return u[K];const m=b.clone(),f=b.onBeforeCompile,ky=b.customProgramCacheKey;m.userData=Object.assign({},u,{aroDe:1});delete m.userData.ibl;if(b.defines)m.defines=Object.assign({},b.defines);
 m.onBeforeCompile=function(sh,r){f.call(this,sh,r);sh.vertexShader=sh.vertexShader.replace('void main() {','varying vec2 vAo;varying float vAg;\nvoid main() {vAo=position.yz;vAg='+RUEV+';');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',RUEF.replace(/rI/g,'aI').replace(/rB/g,'aB')+'varying vec2 vAo;varying float vAg;\nvoid main() {').replace('#include <color_fragment>','#include <color_fragment>\n{float a=atan(vAo.y,vAo.x)*.15915494,a2=fract(a);diffuseColor.rgb*=mix(.06,1.,aB(a2*2.,'+q.toFixed(2)+',max(vAg,min(fwidth(a),fwidth(a2)))*2.));}')};
 m.customProgramCacheKey=function(){return ky.call(b)+'|'+K};return u[K]=m}
function rueArma(T,ci){if(T.rue!==undefined)return T.rue;T.rue=null;if(!T.glb)return null;const sc=GLB[CATS[ci].id+(T.lo?'_lo':'')];if(!sc)return null;
 try{const mark=T.kart?'tyreY':['tyreY','tyreR','tyreW'][ci%3],F=rueRueda(glbPart(sc,'wheelF'),T.lo),B=rueRueda(glbPart(sc,'wheelR'),T.lo);if(T.lo){F.lo=rueVc(F,mark);const b=rueVc(B,mark);B.lo={};for(const k in b)B.lo[k]=ruePar(b[k],T.rx)}T.rue={F,B}}catch(e){if(window.errNote)errNote(e,'ruedas');T.rue=null}
 return T.rue}

/* ---- materiales ---- */
// llanta barrida (auto del jugador): el dibujo desenrollado, corrido a lo largo del giro; cuando ya no se distingue queda el promedio
function rueDiscoM(tex,n){const m=new THREE.MeshStandardMaterial({color:0xffffff,map:tex,roughness:.42,metalness:1});m.name='llanta';m.onBeforeCompile=sh=>{sh.uniforms.uKs={value:n};
  sh.vertexShader=sh.vertexShader.replace('void main() {','attribute vec4 aPr;varying vec4 vPr;varying float vGir;\nvoid main() {vPr=aPr;vGir='+RUEV+';');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform float uKs;varying vec4 vPr;varying float vGir;\nvoid main() {float cMe=1.;').replace('#include <map_fragment>',`{vec2 dx=dFdx(vUv),dy=dFdy(vUv);float du=max(abs(dx.x),abs(dy.x)),dv=max(abs(dx.y),abs(dy.y)),b=min(vGir,.5/uKs);
   vec4 t=textureGrad(map,vUv,vec2(max(du,b),0.),vec2(0.,dv));t.rgb*=t.rgb;t=mix(t,vPr,smoothstep(.13/uKs,.36/uKs,vGir));diffuseColor.rgb*=t.rgb;cMe=t.a;}`).replace('#include <metalnessmap_fragment>','float metalnessFactor=cMe;')};
 m.customProgramCacheKey=()=>'llanta';return m}
// velo de los rayos (fórmulas): transparente en los huecos, así de rápido se sigue viendo el fondo de la llanta
function rueVeloM(tex,n){const m=new THREE.MeshStandardMaterial({color:0xffffff,map:tex,roughness:.42,metalness:1,transparent:true,depthWrite:false});m.name='velo';m.onBeforeCompile=sh=>{sh.uniforms.uKs={value:n};
  sh.vertexShader=sh.vertexShader.replace('void main() {','attribute vec4 aPr;attribute float aMe;varying vec4 vPr;varying float vGir,vMe;\nvoid main() {vPr=aPr;vMe=aMe;vGir='+RUEV+';');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform float uKs;varying vec4 vPr;varying float vGir,vMe;\nvoid main() {').replace('#include <map_fragment>',`{vec2 dx=dFdx(vUv),dy=dFdy(vUv);float du=max(abs(dx.x),abs(dy.x)),dv=max(abs(dx.y),abs(dy.y)),b=min(vGir,.5/uKs);
   vec4 t=textureGrad(map,vUv,vec2(max(du,b),0.),vec2(0.,dv));t.rgb*=t.rgb;t=mix(t,vPr,smoothstep(.13/uKs,.36/uKs,vGir));
   // de costado, el espesor de cada rayo también tapa
   float ct=abs(dot(normalize(vNormal),normalize(vViewPosition)));t.a=min(1.,t.a*mix(1.,.45+.8/max(ct,.3),smoothstep(.1/uKs,.4/uKs,vGir)));diffuseColor*=t;}`).replace('#include <metalnessmap_fragment>','float metalnessFactor=vMe;')};
 m.customProgramCacheKey=()=>'velorueda';return m}
// ruedas livianas fuera de Ultra: el mismo material de los autos, con el cambio de rayos a superficie barrida
const RUEC='#include <begin_vertex>\n {bool rq='+RUEV+'>.045;if(aR>.5&&rq!=(aR>1.5))transformed*=0.;}';
// con el sol muy bajo la banda lo recibe de frente: la goma gastada es áspera y devuelve bastante menos luz que un cuerpo liso. RUEK baja la luz directa que toma (1 = nada)
/* RUEA: el asfalto al sol le devuelve luz a la goma, más a lo que mira para abajo y nada al pie, donde el piso ya está en su sombra. Sin eso, el lado en sombra salía
   negro liso y no se veía ni el dibujo ni el giro. b: valor con sol (track.js) */
const RUEK={value:1},RUEA={value:new THREE.Vector3(),b:0,u:4.2,a:4.5},RUEL='if(GOK){float up=dot(geometry.normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);irradiance+=uRa*(.55-.28*up)*smoothstep(-.95,-.10,up);}\n#include <lights_fragment_end>\n {float rk=GOK?uRk:1.;reflectedLight.directDiffuse*=rk;reflectedLight.directSpecular*=rk;}',rueLuz=(sh,c='true')=>{sh.uniforms.uRk=RUEK;sh.uniforms.uRa=RUEA;sh.fragmentShader='uniform float uRk;uniform vec3 uRa;\n'+sh.fragmentShader.replace('#include <lights_fragment_end>',RUEL.split('GOK').join(c))};
function rueVcM(){if(RUE.vc)return RUE.vc;const m=RUE.vc=vcMat.clone();m.name='vcRueda';m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('void main() {','attribute float aR;varying vec3 vOp;varying float vGir;\nvoid main() {vOp=position;vGir='+RUEV+';').replace('#include <begin_vertex>',RUEC);sh.fragmentShader=sh.fragmentShader.replace('void main() {',RUES+'varying vec3 vOp;varying float vGir;\nvoid main() {').replace('#include <color_fragment>','#include <color_fragment>\n{float r=length(vOp.yz),k=smoothstep(.012,.04,vGir),g=1.-smoothstep(.045,.075,max(vColor.r,max(vColor.g,vColor.b)));if(k*g>0.)diffuseColor.rgb*=1.+k*g*.20*(rS(fract(atan(vOp.z,vOp.y)*.15915494),vOp.x*5.)-.5);}');/* la goma es mate; con la aspereza de la carrocería, de noche los focos la dejaban como chapa */sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.9,roughness,smoothstep(.045,.075,max(vColor.r,max(vColor.g,vColor.b))));');rueLuz(sh,'max(vColor.r,max(vColor.g,vColor.b))<.06')};m.customProgramCacheKey=()=>'vcrueda';return m}
// goma fuera de Ultra (auto del jugador): sin textura, con manchas suaves que giran y se funden
/* ins: ruedas sueltas de los mecánicos, que se dibujan de a muchas; quietas, y el desgaste viene en la escala de cada una */
const rueIns=(s,ins)=>ins?s.split(RUEV).join('0.').split('modelMatrix').join('instanceMatrix'):s;
/* ty: radio, medio ancho, centro y sentido de esa rueda; con eso cede donde apoya y se deforma si se pincha, como en Ultra (GOMV, cine.js) */
function rueGomaM(ins,ty){const q=ins?'goI':ty?'go'+ty.map(v=>v.toFixed(3)).join():'go';if(RUE[q])return RUE[q];const b=GBASE.rubber,m=RUE[q]=new THREE.MeshStandardMaterial({color:b[0],roughness:b[1],metalness:0,vertexColors:true,envMapIntensity:b[3]??1});m.name='gomaRueda';m.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace('void main() {',RUEH+'varying vec3 vOp;varying vec4 vArm;varying float vUs,vGir;\nvoid main() {vOp=position;'+rueIns('vUs=clamp((length(modelMatrix[1].xyz)-1.)*1300.,0.,1.3);{float g='+RUEV+';vGir=g;vArm=vec4(rH(g),rH(2.*g),rH(3.*g),rH(5.*g));}',ins));if(ty)rueCede(sh,ty);
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',RUEM+RUES+'varying vec3 vOp;varying vec4 vArm;varying float vUs,vGir;uniform float uRgA;float rgW=0.;\nvoid main() {').replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*mix(.72,1.,smoothstep(0.,.26,vUs))*clamp(1.-1.25*rgW,.35,1.5);').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.80,1.,smoothstep(0.,.26,vUs))*(1.+.10*smoothstep(.34,1.05,vUs));\n{float a=atan(vOp.z,vOp.y)*.15915494,w=vOp.x*9.;float rs=smoothstep(.012,.04,vGir)*(rS(fract(a),vOp.x*5.)-.5);rgW=uRgA*(rs*.85+.20*rM(a,w,vArm));diffuseColor.rgb*=1.12+(.11+.12*uRgA)*rM(a,w,vArm)+.022*sin(w*23.)*sin(w*7.3+1.)+(.20+.45*uRgA)*rs;}');sh.uniforms.uRgA=RUE.ag;rueLuz(sh)};
 m.customProgramCacheKey=()=>'gomarueda'+(ins?'I':ty?'C':'');return m}
// texto del flanco de afuera
const rueCede=(sh,ty)=>{sh.uniforms.uTy={value:new THREE.Vector4(ty[0],ty[1],ty[2],1)};sh.vertexShader=sh.vertexShader.replace('void main() {','uniform vec4 uTy;\nvoid main() {').replace('#include <begin_vertex>','#include <begin_vertex>'+GOMV)};
function rueTxtM(ty){const q=ty?'tx'+ty.map(v=>v.toFixed(3)).join():'tx';if(RUE[q])return RUE[q];const m=RUE[q]=gmat('tyreTxt').clone();m.name='textoRueda';m.onBeforeCompile=sh=>{if(ty)rueCede(sh,ty);sh.vertexShader=sh.vertexShader.replace('void main() {','varying float vGir;\nvoid main() {vGir='+RUEV+';');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {','varying float vGir;\nvoid main() {').replace('#include <map_fragment>',`{vec2 dx=dFdx(vUv),dy=dFdy(vUv);float du=max(abs(dx.x),abs(dy.x)),dv=max(abs(dx.y),abs(dy.y)),V=vUv.y;vec4 t=mapTexelToLinear(textureGrad(map,vUv,vec2(max(du,vGir),0.),vec2(0.,dv)));
   float k=smoothstep(.2,.4,vGir);diffuseColor.rgb*=mix(t.rgb/max(t.a,.02),vec3(.88),k);diffuseColor.a*=mix(t.a,${RUET},k);}`)};
 m.customProgramCacheKey=()=>'textorueda'+(ty?'C':'');return m}
/* tapa de la llanta del Mundial. Reglamento técnico F1 2026, art. C10.7.5: disco anular exterior obligatorio, cerrado salvo fijaciones y acceso a la válvula.
   Por la abertura del centro se ve la maza con sus brazos y la tuerca. Todo dibujado por fórmula (nítido de cerca) y con su barrido exacto */
function rueTapaM(){if(RUE.ta)return RUE.ta;const b=GBASE.dark,m=RUE.ta=new THREE.MeshStandardMaterial({color:b[0],roughness:b[1],metalness:b[2],vertexColors:true,envMapIntensity:b[3]??1});m.name='tapaRueda';m.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace('void main() {','varying vec3 vOp;varying float vGir,vNx;\nvoid main() {vOp=position;vNx=normal.x;vGir='+RUEV+';');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',RUEF+'varying vec3 vOp;varying float vGir,vNx;\nvoid main() {float cMe=metalness,cRo=roughness;').replace('#include <color_fragment>',`#include <color_fragment>
   if(vNx>.5&&vOp.x>0.){float r=length(vOp.yz),a=atan(vOp.z,vOp.y)*.15915494,da=min(fwidth(a),fwidth(fract(a))),g=max(vGir,da),gn=g*mix(1.,3.,smoothstep(.02,.08,g)),e=max(fwidth(r),1e-5),q;vec3 c=diffuseColor.rgb;
    #define CJ(R0) sqrt(max(0.,(R0)*(R0)-q*q))
    float ce=smoothstep(.0885+e,.0885-e,r);c*=.92+.16*smoothstep(.10,.22,r);
    {float br=rB(a*6.,mix(.42,.26,smoothstep(.04,.088,r)),gn*6.);c=mix(c,mix(vec3(.004),vec3(.30,.31,.33),br*.8),ce);cMe=mix(cMe,br,ce);cRo=mix(cRo,.45,ce);}
    {float l=smoothstep(.0012+e,.0008,abs(r-.0897))*.8+smoothstep(.0007+e,.0003,abs(r-.2145))*.35;c=mix(c,vec3(.16),l*(1.-ce*.5));}
    {q=r-.2243;float h=CJ(.0043);float t=rB(a*9.+.5,9.*2.*h/(6.2831853*.2243),gn*9.)*step(1e-5,h);c=mix(c,vec3(.36,.36,.38),t*.9);cMe=mix(cMe,1.,t);}
    {q=max(0.,abs(r-.2010)-.0062);float h=CJ(.0052);float t=rB(a,2.*h/(6.2831853*.2010),g)*step(1e-5,h);c=mix(c,vec3(.003),min(1.,t));cMe*=1.-t;q=r-.2030;h=CJ(.0030);t=rB(a,2.*h/(6.2831853*.2030),g)*step(1e-5,h);c=mix(c,vec3(.45),min(1.,t));}
    {float t=rB(a+.5,.0045,g)*smoothstep(.1035-e,.1035+e,r)*smoothstep(.1185+e,.1185-e,r);c=mix(c,vec3(.75),min(1.,t));}
    diffuseColor.rgb=c;}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=cRo;').replace('#include <metalnessmap_fragment>','float metalnessFactor=cMe;')};
 m.customProgramCacheKey=()=>'taparueda';return m}

/* ---- montaje en el auto ---- */
// w: grupo que gira (ángulo y barrido); L: piezas nítidas; F: piezas barridas; u: desde qué parte de vuelta por cuadro se cambia
function rueMonta(m,T,ci,mk){const A=rueArma(T,ci);if(!A)return false;const una=(W,w)=>{const n0=w.children.length,dl=W===A.F,ty=T.type==='kart'||!GL2?null:[dl?T.fr:T.rr,(dl?T.twF:T.twR)/2,!dl&&w===m.rw?T.rx:0];mk(W.fijo,w);for(const o of w.children.slice(n0)){if(o.name==='rubber')o.material=rueGomaM(0,ty);else if(o.name==='tyreTxt')o.material=rueTxtM(ty);else if(W.tapa&&o.name==='dark')o.material=rueTapaM();else if(o.name==='tyreMark')o.material=rueAro(o.material,.64);else if(W.tapa&&o.name==='paint2')o.material=rueAro(o.material,.74)}
   const a=w.children.length;mk(W.lento,w);const L=w.children.slice(a),b=w.children.length;mk(W.rapido,w);const F=w.children.slice(b);if(W.g&&W.m){const o=new THREE.Mesh(W.g,W.m);o.name='llanta';o.receiveShadow=o.castShadow=true;w.add(o);F.push(o)}for(const o of F)o.visible=false;return{w,L,F,u:(L.length?.13:.25)/W.n,f:false}};
 m.ru=[];if(T.lo){for(const f of m.fw){mk(A.F.lo,f.w);m.ru.push({w:f.w})}mk(A.B.lo,m.rw);m.ru.push({w:m.rw});for(const u of m.ru)for(const o of u.w.children)if(o.name==='vc'){o.geometry.userData.base=o.geometry.userData.base||(u.w===m.rw?T.wr:T.wf).vc;o.material=rueVcM()}}
 else{for(const f of m.fw)m.ru.push(una(A.F,f.w));for(const s of[1,-1]){const w=new THREE.Group();w.position.x=s*T.rx;if(s<0)w.rotation.y=Math.PI;m.rw.add(w);m.ru.push(una(A.B,w))}}
 return true}

/* ---- giro de cada cuadro ---- */
// dirección de cada rueda (e: 1 izquierda, -1 derecha). En el kart la de adentro dobla más que la de afuera (Ackermann): las dos apuntan al mismo centro de giro
function rueGiro(T,sa,e){if(T.type!=='kart'||Math.abs(sa)<.004)return sa;const L=T.fz-T.rz,R0=L/Math.tan(sa);return Math.atan(L/(R0-e*T.fx))}
function rueTick(k,dt,sa){const m=k.m,T=m.T,Rr=k.rue||(k.rue={a:[0,0,0,0],w:[0,0,0,0],g:[0,0,0,0],h:k.h,r:0,T:0,lt:0,lc:0,ls:0,pl:false,nb:1,sp:0}),kt=T.type==='kart',ej=kt&&!CATS[k.ci].fbrk;
 if(dt>0){Rr.T=Rr.T?Rr.T+(dt-Rr.T)*.12:dt;let dh=k.h-Rr.h;dh-=6.2831853*Math.round(dh/6.2831853);Rr.h=k.h;Rr.r+=((Math.abs(dh)>.35?0:dh/dt)-Rr.r)*(1-Math.exp(-dt*14));
  const v=k.vf,vl=k.vx*Math.cos(k.h)-k.vz*Math.sin(k.h),ag=cliAgK(k);
  // bloqueo: dura un instante, como cuando el piloto suelta un poco y vuelve a apretar. En las fórmulas aparece al final de la frenada, cuando ya no hay
  // carga aerodinámica que apriete las gomas; cede primero la de adentro de la curva, que va descargada. No pasa en una frenada normal, ni siquiera a fondo: hay que llegar pasado, bastante más
  // rápido de lo que ese lugar permite (con agua, un poco menos). Los rivales también, cuando se equivocan
  if(Rr.lt>0){Rr.lt-=dt;if(!(k.brkIn>.3)||k.off&&!k.asf)Rr.lt=Math.min(Rr.lt,.05)}else if(Rr.lc>0)Rr.lc-=dt;
  if(k.lock){if(Rr.nb>.5)Rr.pl=true;Rr.nb=0}else Rr.nb+=dt;
  if(k.lock&&(!k.off||k.asf)&&Rr.lt<=0&&Rr.lc<=0&&(kt||v<46+20*ag||v<66&&v>1.2*k.vt[k.idx])&&(v>(1.12-.05*ag)*k.vt[k.idx]||k!==player&&k.ai&&raceT-(k.ai.mT??-9)<k.ai.mD)&&(Rr.pl||Math.random()<dt*1.6)){Rr.pl=false;Rr.lt=(ej?.14:.24)+Math.random()*.34;Rr.lc=1.2+Math.random()*1.6;Rr.ls=Math.abs(k.steer)>.08?(k.steer>0?1:0):Math.random()<.5?0:1}
  const tr=Rr.lt>0;
  // tracción: metros por segundo que la goma motriz gira de más
  const x=state==='countdown'||k.pitPh||!(k.thr>.3)?0:(k.thr-.3)/.7*(kt?1.5:5.5)*Math.max(0,1-Math.abs(v)/(kt?9:26))*(1+1.3*ag);Rr.sp+=(x-Rr.sp)*(1-Math.exp(-dt/(x>Rr.sp?.09:.16)));
  const c=Math.cos(sa),s=Math.sin(sa),va=vl+Rr.r*T.fz,rap=1-Math.exp(-dt/.045),len=1-Math.exp(-dt/.07);
  for(let i=0;i<4;i++){const e=i&1?-1:1,del=i<2;let w=del?((v-Rr.r*e*T.fx)*c+va*s)/T.fr:(kt?v:v-Rr.r*e*T.rx)/T.rr+Rr.sp/T.rr;w*=1-.04*(k.brkIn||0);let f=.75;if(tr){if(ej?!del:del&&(i===Rr.ls)){w=0;f=rap}else if(del&&!ej){w*=.86;f=len}}else if(Math.abs(w-Rr.w[i])>Math.abs(w)*.3)f=len;
   Rr.w[i]+=(w-Rr.w[i])*f;const q=Rr.g[i]=Math.min(1,Math.abs(Rr.w[i])*Rr.T*.15915494);Rr.a[i]=(Rr.a[i]+Rr.w[i]*dt*(q>.08?rueVer(q)/q:1))%6.2831853}}
 const U=m.ru;if(!U){m.fw[0].w.rotation.x=Rr.a[0];m.fw[1].w.rotation.x=Rr.a[1];m.rw.rotation.x=Rr.a[2];return}
 for(let i=0;i<U.length;i++){const u=U[i],g=Rr.g[i];u.w.rotation.x=Rr.a[i];u.w.scale.x=1+RUE.K*rueBar(g);gomEsc(k,i,u.w);if(u.L){const f=g>u.u;if(f!==u.f){u.f=f;for(const o of u.L)o.visible=!f;for(const o of u.F)o.visible=f}}}}
