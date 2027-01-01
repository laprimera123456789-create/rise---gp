'use strict';
/* ================= pista =================
   Trazados reales a escala (m). La línea central sale de una spline centrípeta sobre los puntos
   relevados; con eso se arman asfalto, pianos, escapatorias, muros, tribunas y escenografía. */
let trk=null;
function curveOf(T){const c=new THREE.CatmullRomCurve3(T.pts.map(p=>V(p[0],0,p[1])),true,'centripetal');c.arcLengthDivisions=T.pts.length*30;return c}
TRACKS.forEach(T=>{const c=curveOf(T);T.len=c.getLength();T.prev=c.getSpacedPoints(160)});
// mapa con el norte arriba, como en cualquier plano del circuito
function svgOf(T,cls='map'){const P=T.prev,q=cls==='qmap';let a=1e9,b=-1e9,c=1e9,d=-1e9;P.forEach(p=>{a=Math.min(a,p.x);b=Math.max(b,p.x);c=Math.min(c,p.z);d=Math.max(d,p.z)});const W2=q?160:360,H2=q?126:150,pad=q?11:24,s=Math.min((W2-pad)/(b-a),(H2-pad)/(d-c)),ox=(W2-(b-a)*s)/2,oy=(H2-(d-c)*s)/2,pt=p=>[((p.x-a)*s+ox).toFixed(1),((p.z-c)*s+oy).toFixed(1)];
 const pts=P.map(p=>pt(p).join(',')).join(' '),s0=pt(P[0]),s1=pt(P[3]),ang=Math.atan2(s1[1]-s0[1],s1[0]-s0[0])*180/Math.PI;
 return `<svg class="${cls}" viewBox="0 0 ${W2} ${H2}" preserveAspectRatio="${q?'xMidYMid':'xMinYMid'} meet" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="${q?8:11}" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="#fff" stroke-width="${q?2.4:3}" stroke-linejoin="round"/><g transform="translate(${s0[0]} ${s0[1]}) rotate(${ang})"><rect x="${q?-1.6:-2}" y="${q?-6.5:-9}" width="${q?3.2:4}" height="${q?13:18}" fill="#ff3b24"/></g></svg>`}
const PITX={};function pitTex(k){if(PITX[k])return PITX[k];const bl='#1f4fd6',F8='700 ';let t;
 if(k==='nose')t=ctex(64,128,(g,w,h)=>{g.fillStyle='#f2c230';g.fillRect(0,0,w,h);g.fillStyle='#16171a';for(let y=-w;y<h+w;y+=28){g.beginPath();g.moveTo(0,y);g.lineTo(w,y+w*.6);g.lineTo(w,y+w*.6+14);g.lineTo(0,y+14);g.fill()}});
 else if(k==='paint')t=ctex(128,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.font=F8+'96px '+FD;g.textAlign='center';g.textBaseline='middle';g.save();g.translate(w/2,h/2);g.scale(1,2.4);g.fillText('PIT',0,4);g.restore()},false,true);
 else if(k[0]==='8')t=ctex(128,128,(g,w,h)=>{g.fillStyle='#fff';g.beginPath();g.arc(64,64,63,0,7);g.fill();if(k==='80x'){g.fillStyle='#9aa0a8';g.font=F8+'58px '+FD;g.textAlign='center';g.textBaseline='middle';g.fillText('80',64,68);g.strokeStyle='#2b2e34';g.lineWidth=12;g.beginPath();g.moveTo(26,102);g.lineTo(102,26);g.stroke()}else{g.strokeStyle='#d8301f';g.lineWidth=14;g.beginPath();g.arc(64,64,55,0,7);g.stroke();g.fillStyle='#16171a';g.font=F8+'58px '+FD;g.textAlign='center';g.textBaseline='middle';g.fillText('80',64,68)}});
 else t=ctex(256,148,(g,w,h)=>{const r=k[0]==='r',d=k.slice(1);g.fillStyle=bl;g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(7,7,w-14,h-14);g.fillStyle='#fff';g.font=F8+(d!=='0'?'62px ':'74px ')+FD;g.textAlign='center';g.textBaseline='middle';const tx=r?96:160;g.fillText('PIT',tx,d!=='0'?56:h/2+4);if(d!=='0'){g.font=F8+'34px '+FD;g.fillText(d+' m',tx,112)}
  // flecha en diagonal hacia el lado de boxes
  g.save();g.translate(r?200:56,h/2);g.scale(r?1:-1,1);g.rotate(-Math.PI/4);g.beginPath();g.moveTo(-34,-9);g.lineTo(10,-9);g.lineTo(10,-24);g.lineTo(38,0);g.lineTo(10,24);g.lineTo(10,9);g.lineTo(-34,9);g.closePath();g.fill();g.restore()});
 return PITX[k]=t}
const boardTex=n=>ctex(128,128,(g,w,h)=>{g.fillStyle='#16306e';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(6,6,w-12,h-12);g.fillStyle='#16306e';g.fillRect(12,12,w-24,h-24);g.fillStyle='#fff';g.font='700 55px '+FD;g.fontStretch='semi-expanded';g.textAlign='center';g.textBaseline='middle';g.fillText(n,w/2,h/2+4)});
/* trazada de carrera: la curvatura varía en línea recta entre los puntos donde la línea toca el borde (método de Coulom, 1999).
   px,pz: eje · nx,nz: normal · li,ld: margen a cada lado (−li ≤ o ≤ ld). Va de pasos grandes a chicos y entre pasos interpola la curvatura */
function trzLinea(px,pz,nx,nz,li,ld,N,IT){const o=new Float32Array(N),x=Float64Array.from(px),z=Float64Array.from(pz);
 const inv=(p,X,Z,q)=>{const a=x[q]-X,b=z[q]-Z,c=x[p]-X,d=z[p]-Z,e=x[q]-x[p],f=z[q]-z[p],n=Math.sqrt((a*a+b*b)*(c*c+d*d)*(e*e+f*f));return n>1e-9?2*(a*d-c*b)/n:0};
 const aj=(p,i,q,t)=>{const dx=x[q]-x[p],dz=z[q]-z[p],cr=dx*nz[i]-dz*nx[i];let w=Math.abs(cr)<1e-9?o[i]:-(dx*(pz[i]-z[p])-dz*(px[i]-x[p]))/cr;w=Math.max(-li[i]*1.4,Math.min(ld[i]*1.4,w));
  const X=px[i]+nx[i]*w,Z=pz[i]+nz[i]*w,c=inv(p,X+nx[i]*.002,Z+nz[i]*.002,q);if(Math.abs(c)>1e-12)w+=.002/c*t;w=Math.max(-li[i],Math.min(ld[i],w));o[i]=w;x[i]=px[i]+nx[i]*w;z[i]=pz[i]+nz[i]*w};
 const ds=(a,b)=>Math.hypot(x[a]-x[b],z[a]-z[b]);
 for(let S=64;S>=1;S>>=1){const u=S*Math.floor((N-S)/S);for(let it=Math.round(IT*Math.sqrt(S));it-->0;){let pp=u-S,p=u,n=S,nn=2*S;
   // recorre los nodos hacia atrás, como el método original
   for(let i=u;i>=0;i-=S){p=i-S<0?u:i-S;pp=p-S<0?u:p-S;n=i+S>u?0:i+S;nn=n+S>u?0:n+S;const a=inv(pp,x[p],z[p],i),b=inv(i,x[n],z[n],nn),lp=ds(i,p),ln=ds(i,n);aj(p,i,n,(ln*a+lp*b)/(ln+lp))}}
  if(S>1)for(let i=0;i<=u;i+=S){const e=i+S>u?0:i+S,E=e||N,p=i-S<0?u:i-S,n=e+S>u?0:e+S,a=inv(p,x[i],z[i],e),b=inv(i,x[e],z[e],n);for(let k=E;--k>i;){const f=(k-i)/(E-i);aj(i,k,e,f*b+(1-f)*a)}}}
 return o}
function buildTrack(ti,tod){
 const T=TRACKS[ti];if(tod===undefined)tod=todOf(T);const E=envFor(T,tod),night=!!E.night,isF=T.type==='f',W=T.w,RUN=T.run,rr=rng(hashS(T.id)),oc=!!E.oc;
 if(trk){scene.remove(trk.group);trk.group.traverse(o=>{if(o.geometry&&!o.userData.keep)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>{if(m.map&&m.map.__own)m.map.dispose();if(!m.userData.keep)m.dispose()})})}
 sunPon(E.sun[0],E.sun[1],E.sun[2]);const solK=tod===1&&!night?Math.min(1.3,Math.pow(.89/SUND.y,.8)):1;/* con el sol real más bajo, el piso conserva su claridad */
 // entorno real del lugar (horizonte.js). Si los datos no se pudieron leer queda el pasto liso con árboles, sin cerros ni ciudad inventados
 const hz=!SIM&&typeof HOR!=='undefined'&&horListo(T.id);if(typeof HOR!=='undefined'){HOR.on=false;cerSomNo()}
 const curve=curveOf(T),L=curve.getLength(),N=Math.round(L/1.5),ds=L/N,P=curve.getSpacedPoints(N).slice(0,N);
 const F=()=>new Float32Array(N),px=F(),pz=F(),tx=F(),tz=F(),nx=F(),nz=F();
 for(let i=0;i<N;i++){px[i]=P[i].x;pz[i]=P[i].z}ejeRadio(px,pz,N,W/2+.6+T.kerb,2.4);
 for(let i=0;i<N;i++){const a=(i-1+N)%N,b=(i+1)%N,x=px[b]-px[a],z=pz[b]-pz[a],l=Math.hypot(x,z);tx[i]=x/l;tz[i]=z/l;nx[i]=-tz[i];nz[i]=tx[i]}
 // puente: donde el trazado se cruza a sí mismo, la pasada más tardía de la vuelta va por arriba
 // H: altura de la pista. Con relieve real sale del perfil del circuito; HB es lo que el puente se despega del piso
 const RY=hz&&HOR.d[T.id].h.v>1?relPerfil(HOR.d[T.id].h,N,px,pz):null,H=F(),HB=RY?F():H;if(RY)H.set(RY);if(T.br){let ci=0,cj=0,bd=1e12;const gap=Math.round(400/ds);for(let i=0;i<N;i+=2)for(let j=i+gap;j<N-(gap-i>0?gap-i:0);j+=2){const d=(px[i]-px[j])**2+(pz[i]-pz[j])**2;if(d<bd){bd=d;ci=i;cj=j}}
  const fl=Math.round(70/ds),rp=Math.round(230/ds),hb=8.5;for(let o=-fl-rp;o<=fl+rp;o++){const a=Math.abs(o),f=a<=fl?1:.5+.5*Math.cos(Math.PI*(a-fl)/rp);if(!RY)H[(cj+o+N)%N]=hb*f}var brX={ci,cj,rp:fl+rp};
  // puente real: la pasada de arriba va a su altura y el piso, debajo, es el de la otra; a los 30 m ya apoya en el terraplén
  if(RY){brX.rp=Math.round(32/ds);for(let o=-brX.rp;o<=brX.rp;o++){const i=(cj+o+N)%N;HB[i]=Math.max(0,(H[i]-H[ci])*(1-sstep(18,30,Math.abs(o)*ds)))}}}
 const curv=(X,Z)=>{const o=F();for(let i=0;i<N;i++){const a=(i-3+N)%N,c=(i+3)%N,b=i;const ax=X[b]-X[a],az=Z[b]-Z[a],bx=X[c]-X[b],bz=Z[c]-Z[b];o[i]=Math.atan2(ax*bz-az*bx,ax*bx+az*bz)/(Math.hypot(ax,az)+Math.hypot(bx,bz))*2}return o};
 const smooth=(a,r,p)=>{for(let q=0;q<p;q++){const o=F();for(let i=0;i<N;i++){let s=0;for(let j=-r;j<=r;j++)s+=a[(i+j+N)%N];o[i]=s/(2*r+1)}a=o}return a};
 const k=smooth(curv(px,pz),3,3);
 // trazada de carrera: usa todo el ancho, con la curva más abierta posible (de ella salen la goma en el asfalto, la línea ideal y por dónde van los rivales)
 const lim=F().fill(W/2-1.6),los=smooth(trzLinea(px,pz,nx,nz,lim,lim,N,36),2,2),lx=F(),lz=F();for(let i=0;i<N;i++){lx[i]=px[i]+nx[i]*los[i];lz[i]=pz[i]+nz[i]*los[i]}
 const kl=smooth(curv(lx,lz),3,2);
 const kth=isF?[.0034,.0062]:[.011,.02],kerb=new Uint8Array(N),gravel=new Int8Array(N),kx=F();
 for(let i=0;i<N;i++){let mx=0;for(let j=-10;j<=10;j++){const v=k[(i+j+N)%N];if(Math.abs(v)>Math.abs(mx))mx=v}kx[i]=mx;kerb[i]=Math.abs(k[i])>kth[0]?1:0;gravel[i]=Math.abs(mx)>kth[1]?-Math.sign(mx):0}
 // pianos de corrido: se cierran los huecos de menos de 6 m de una misma curva y se sacan los pedacitos sueltos
 for(let i=0;i<N;i++){const a=(i+N-1)%N;if(!kerb[a]||kerb[i])continue;let n=1;while(n<4&&!kerb[(i+n)%N])n++;const b=(i+n)%N;if(n<4&&kerb[b]&&k[a]*k[b]>0)for(let j=0;j<n;j++)kerb[(i+j)%N]=1}
 for(let i=0;i<N;i++){if(!kerb[i]||kerb[(i+N-1)%N])continue;let n=1;while(n<3&&kerb[(i+n)%N])n++;if(n<3)for(let j=0;j<n;j++)kerb[(i+j)%N]=0}
 /* dentro de un túnel no hay pianos: el de Mónaco es asfalto liso de guardarraíl a guardarraíl */if(T.tun)for(let i=0;i<N;i++)if(i>=T.tun[0]*N-4&&i<=T.tun[1]*N+4)kerb[i]=0;
 // zona de DRS: la recta más larga
 let best=[0,0],run0=-1;for(let q=0;q<2*N;q++){const i=q%N,st=Math.abs(k[i])<(isF?.0022:.006);if(st&&run0<0)run0=q;if((!st||q===2*N-1)&&run0>=0){if(q-run0>best[1]-best[0]&&q-run0<N)best=[run0,q];run0=-1}}
 const dz=[(best[0]+Math.round((best[1]-best[0])*.18))%N,(best[1]-Math.round((best[1]-best[0])*.12))%N];
 // entradas de curva fuerte después de una recta (carteles de frenado y tribunas)
 const brakeZ=[];{const K=smooth(k,isF?16:10,2),hi=isF?.011:.03,loK=isF?.003:.009,back=Math.round((isF?220:50)/ds);for(let i=0;i<N;i++){const a=Math.abs(K[i]),p=Math.abs(K[(i-1+N)%N]);if(a>=hi&&p<hi){let st=0;for(let j=1;j<=back;j++)if(Math.abs(K[(i-j+N)%N])<loK)st++;if(st>back*.75)brakeZ.push({i,s:Math.sign(K[i]),a:0})}}
  for(const b of brakeZ){let mx=0;for(let j=0;j<Math.round(80/ds);j++)mx=Math.max(mx,Math.abs(K[(b.i+j)%N]));b.a=mx}}
 // grilla espacial
 const GR=new Map(),CS=10;for(let i=0;i<N;i++){const kk=Math.floor(px[i]/CS)*100003+Math.floor(pz[i]/CS);if(!GR.has(kk))GR.set(kk,[]);GR.get(kk).push(i)}
 const near=(x,z,r)=>{const cr=Math.ceil(r/CS),cx=Math.floor(x/CS),cz=Math.floor(z/CS);let mm=r*r;for(let a=-cr;a<=cr;a++)for(let b=-cr;b<=cr;b++){const l=GR.get((cx+a)*100003+cz+b);if(l)for(const i of l){const dx=x-px[i],dz2=z-pz[i],d=dx*dx+dz2*dz2;if(d<mm)mm=d}}return Math.sqrt(mm)};
 // boxes (monoplazas): lado de la calle y tramos de entrada y salida que se abren desde el borde de la pista
 const head=Math.atan2(tx[0],tz[0]);
 const place=(off,len,dep)=>{for(const s of[1,-1]){const o=s*off,x=px[0]+nx[0]*o,z=pz[0]+nz[0]*o;let ok=true;for(let t=-len/2;t<=len/2;t+=6){if(near(x+tx[0]*t,z+tz[0]*t,60)<off-dep/2-2){ok=false;break}}if(ok)return s}return 0};
 const pitO=isF?W/2+PBX.fa-4.5:W/2+RUN+10.5,pitS=isF?T.ps:0,PF=T.pitf||[150,150,150,160],pitA=Math.round(PF[0]/ds),pitN=Math.round(PF[1]/ds);// metros de calle antes y después de la largada, de carril de salida y de entrada, y dónde va el primer box
 const inPit=(i,s)=>isF&&pitS===s&&(i<pitN||i>N-pitA);
 const pEN=Math.round((PF[3]||160)/ds),pEX=Math.round(PF[2]/ds),pwo=W/2+3.2,pL0=N-pitA;
 const pPh=i=>i>=pL0-pEN&&i<pL0?{e:1,t:(i-(pL0-pEN))/pEN}:i>=pitN&&i<pitN+pEX?{e:0,t:(i-pitN)/pEX}:null;
 // borde exterior del asfalto de boxes y línea blanca que separa la pista del carril de boxes (distancias al eje, sin signo)
 const pRoad=i=>{const q=pPh(i);if(q)return q.e?lerp(W/2+.45,pitO+4.6,sstep(0,.88,q.t)):lerp(pitO+4.6,W/2+.45,sstep(.12,1,q.t));return i>=pL0||i<pitN?pitO+4.6:0};
 const pSep=i=>{const q=pPh(i);if(q)return q.e?lerp(W/2+.1,pwo+.25,sstep(.3,1,q.t)):lerp(pwo+.25,W/2+.1,sstep(0,.7,q.t));return i>=pL0||i<pitN?pwo+.25:0};
 const inPitX=(i,s)=>isF&&pitS===s&&(i<pitN+pEX||i>=pL0-pEN);
 if(pitS)for(let i=0;i<N;i++)if(inPitX(i,pitS)&&gravel[i]===pitS)gravel[i]=0;
 const pPL=pitS?pitPlan({N,ds,px,pz,nx,nz,tx,tz,W,s:pitS,n:Math.max(pitA,pitN),na:pitA,nf:pitN,near,wv:W/2+RUN+.7,b1:PF[4]}):null;
 // banquina y altura del piso en cualquier punto (relieve.js)
 const RL=RY?relSuelo({D:HOR.d[T.id],N,ds,px,pz,nx,nz,tx,tz,HB,W,WV:W/2+RUN+.7,kout:W/2+.4+T.kerb,Y:H.map((v,i)=>v-HB[i]),flat:(i,s)=>inPit(i,s)?W/2+PBX.fa+16:inPitX(i,s)?Math.max(W/2+RUN+.7,pRoad(i)+1.1)+3.5:W/2+RUN+4.2,mini:(i,s)=>inPit(i,s)?W/2+PBX.fa+13:inPitX(i,s)?Math.max(W/2+RUN+.7,pRoad(i)+1.1)+.3:W/2+1.1+T.kerb}):null,E3=RL?RL.E:relCero;
 let minx=1e9,maxx=-1e9,minz=1e9,maxz=-1e9;for(let i=0;i<N;i++){minx=Math.min(minx,px[i]);maxx=Math.max(maxx,px[i]);minz=Math.min(minz,pz[i]);maxz=Math.max(maxz,pz[i])}
 const cx0=(minx+maxx)/2,cz0=(minz+maxz)/2,rad=Math.max(maxx-minx,maxz-minz)/2;
 const grp=new THREE.Group(),excl=[];
 const lam=(c,o={})=>new THREE.MeshLambertMaterial(Object.assign({color:C(c)},o));
 const UQ=pbrOn(),RQ=S.set.q<3;pbrReset();// UQ: Ultra (materiales físicos); RQ: Media, Alta y Ultra (fotos y árboles reales); Baja queda simple
 // Ultra: colores más cercanos a la reflectancia real (pasto menos saturado y más oscuro, asfalto oscuro)
 const ug=(c,s=.78,l=.8)=>{const k=new THREE.Color(c),h={};k.getHSL(h);k.setHSL(h.h,h.s*s,h.l*l);return k.getHex()};
 const std=(c,r=.7,mt=0,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:r,metalness:mt},o));
 const mesh=(g,m,cast=true,recv=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=recv;grp.add(o);return o};
 // ambiente
 paintSky(E);const fogF=hz?(isF?[900,9500]:[600,6500]):isF?[Math.max(500,rad*.45),Math.max(3200,rad*2.6)]:T.fog;scene.fog=new THREE.Fog(C(E.hor),fogF[0],fogF[1]);skySet(E,night,()=>buildEnv(E,night));buildEnv(E,night);cam.far=hz?8400:Math.max(2600,fogF[1]+400);cam.updateProjectionMatrix();
 hemi.color.copy(C(night?0xd6dae2:E.crep?0xd0d3dc:E.dusk?S.set.q?0xd9dee8/* la luz que baja del cielo a esa hora es fría: lo cálido lo pone el sol (en Ultra eso ya sale del cielo reflejado) */:0xe9dccf:E.morn?0xffe8d2:oc?0xe4ebf2:0xd4e4fb));hemi.groundColor.copy(C(night?0x34383f:E.crep?0x4a4a4c:0x5c6346));hemi.intensity=night?(isF?.78:.7):E.crep?.86:oc?S.set.q?1.45:2.05/* cielo cubierto: toda la luz baja del cielo */:E.dusk?.74:E.morn?.5:.46;
 sun.color.copy(C(night?0xfcf8fb:E.crep?0xffdccb:E.dusk?0xffc896/* a 11° de altura el sol ronda los 4.000 K: cálido, no naranja */:E.sunC));if(tod===1&&!night)sun.color.lerp(C(0xffffff),.4);/* al mediodía la cámara equilibra el blanco con el sol: si no, el asfalto sale marrón */sun.intensity=(night?1.3*({singapur:1.75,vegas:1.4}[T.id]||1)/* proyectores bajos o más seguidos: la pista real da el mismo gris que Abu Dabi */:E.crep?.42:E.dusk?1.95/* con el sol a 11° la sombra es larga pero igual de marcada: el piso recibe del sol la mitad de su luz */:oc?.30:E.morn?2.25:2.45)*solK;RUEK.value=night?1:Math.max(.5,Math.min(1,.5+(SUND.y-.19)*2.2));RUEA.b=night?.5:oc||E.crep?0:E.dusk?.6:1;APY.sl=E.crep?1.5:night?1.15:oc?1.35:1;if(E.crep){hemi.color.setRGB(.70,.655,.66);hemi.groundColor.setRGB(.10,.095,.095);hemi.intensity=.86;sun.color.setRGB(1,.78,.62);sun.intensity=.36*solK}SMBH.c0=night?.8:oc?1:hemi.intensity/(hemi.intensity+sun.intensity*solR(SUND.y));
 sunSpr.material.color.copy(night?C(0xc8d6ff):C(E.dusk?0xffc070:oc?0xb8bcc4:0xfff1d0));sunSpr.scale.setScalar(night?70:E.crep?.01:E.dusk?360:oc?520:260);sunSpr.material.map=night?texPuff:texSol;
 R.toneMappingExposure=night?(S.set.q?1.3:1.2):E.crep?(S.set.q?1.3:1.7):oc?(S.set.q?.92:1.06):E.morn?.84:E.dusk?.97:.8;if(window.fxTune)fxTune(night);
 // suelo
 const GS=rad*2+(isF?2600:1100);if(!hz){texGrass.repeat.set(GS/20,GS/20);
 const gr=mesh(new THREE.PlaneGeometry(GS,GS,16,16)/* en tramos: un solo triángulo de 3 km pierde precisión de profundidad cerca de la cámara y tapa el asfalto */,RQ?photoMat('grass',ug(E.grass)):lam(E.grass,{map:texGrass}),false,true);if(!RQ)gr.material.color.copy(C(ug(E.grass))).multiplyScalar(.58);gr.rotation.x=-Math.PI/2;gr.position.set(cx0,-.06,cz0);gr.userData.nl=1}
 // normal de una cinta en la estación i: con a (ancho) y b (alto) del perfil y la pendiente de la pista. La misma para los dos triángulos de cada
 // tramo: en una horquilla en subida cada uno tendría la suya y el asfalto quedaba en zigzag con el sol
 const SL=F();for(let i=0;i<N;i++)SL[i]=(H[(i+1)%N]-H[(i-1+N)%N])/(2*ds);
 const nCin=(i,a,b)=>{const X=b*tz[i]-nz[i]*a*SL[i],Y=(nz[i]*tx[i]-nx[i]*tz[i])*a,Z=nx[i]*a*SL[i]-b*tx[i],l=Math.hypot(X,Y,Z)||1;return[X/l,Y/l,Z/l]};
 // hasta dónde llega una cinta hacia cada lado (0: derecha, 1: izquierda) sin plegarse adentro de una curva cerrada ni montarse sobre la de otro tramo
 const LI=[F().fill(1e9),F().fill(1e9)];for(const q of[0,1]){const s=q?-1:1,r=i=>{const j=(i+1)%N,a=px[j]-px[i],b=pz[j]-pz[i],l=Math.hypot(a,b),d=-s*((nx[j]-nx[i])*a+(nz[j]-nz[i])*b)/l;return d>0?l/d:1e9};
  for(let i=0;i<N;i++)LI[q][i]=Math.max(W*.35,Math.min(r(i),r((i+N-1)%N),RL&&RL.lim[q][i]&&HB[i]<.1?RL.C[q][i]:1e9))}
 const tope=(i,o,I=LI)=>{const l=I[o<0?1:0][i];return Math.abs(o)>l?(o<0?-l:l):o};
 // normales de la propia trazada: en una horquilla la línea ideal cruza la pista y con las del eje su cinta se retorcía
 const gx=F(),gz=F(),LG=[F(),F()];for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N,x=lx[b]-lx[a],z=lz[b]-lz[a],l=Math.hypot(x,z);if(l<.4||x*tx[i]+z*tz[i]<0){gx[i]=nx[i];gz[i]=nz[i]}else{gx[i]=-z/l;gz[i]=x/l}}
 for(const q of[0,1]){const s=q?-1:1,r=i=>{const j=(i+1)%N,a=lx[j]-lx[i],b=lz[j]-lz[i],l=Math.hypot(a,b);if(l<.05)return .2;const d=-s*((gx[j]-gx[i])*a+(gz[j]-gz[i])*b)/l;return d>0?l/d:1e9};for(let i=0;i<N;i++)LG[q][i]=Math.max(.2,Math.min(6,Math.min(r(i),r((i+N-1)%N))*.96));/* cambia de a poco: 0,35 m por metro */for(let e=0;e<2;e++){for(let i=1;i<=N;i++)LG[q][i%N]=Math.min(LG[q][i%N],LG[q][i-1]+ds*.35);for(let i=N-1;i>=0;i--)LG[q][i]=Math.min(LG[q][i],LG[q][(i+1)%N]+ds*.35)}}
 // cintas a lo largo de la pista (opcionalmente sobre la línea ideal)
 const ejx=nx,ejz=nz;
 const strip=(prof,mat,filt,colFn,uvL=10,X=px,Z=pz)=>{const pos=[],uv=[],col=[],sm=[],an=[],nr=[],P=X===px,I=P?LI:LG,nx=P?ejx:gx,nz=P?ejz:gz,fn=typeof prof==='function',pr0=prof;for(let i=0;i<N;i++){if(filt&&!filt(i))continue;const j=(i+1)%N,prof=fn?pr0(i,i):pr0,prj=fn&&pr0.v?pr0(j,i):prof,oA=prof[0][0],oB=prof[prof.length-1][0]-oA;for(let p=0;p<prof.length-1;p++){const[o1,y1]=prof[p],[o2,y2]=prof[p+1],a1=tope(i,o1,I),a2=tope(i,o2,I),b1=tope(j,prj[p][0],I),b2=tope(j,prj[p+1][0],I),n1=nCin(i,o2-o1,y2-y1),n2=nCin(j,o2-o1,y2-y1);if(P&&o1!==o2&&a1===a2&&b1===b2)continue;/* plegada del todo (una cara vertical tiene o1 = o2 y sí va) */const A0=[X[i]+nx[i]*a1,y1+H[i],Z[i]+nz[i]*a1],B=[X[i]+nx[i]*a2,y2+H[i],Z[i]+nz[i]*a2],Cc=[X[j]+nx[j]*b1,y1+H[j],Z[j]+nz[j]*b1],D=[X[j]+nx[j]*b2,y2+H[j],Z[j]+nz[j]*b2],u1=fn?(o1-oA)/oB:p/(prof.length-1),u2=fn?(o2-oA)/oB:(p+1)/(prof.length-1),v0=i*ds/uvL,v1=(i+1)*ds/uvL;
   for(const[Q,u,v]of[[A0,u1,v0],[B,u2,v0],[D,u2,v1],[A0,u1,v0],[D,u2,v1],[Cc,u1,v1]]){pos.push(Q[0],Q[1],Q[2]);nr.push(...(v===v0?n1:n2));uv.push(u,v);sm.push(u===u1?o1:o2,(v===v0?i:i+1)*ds,P?1+los[v===v0?i:j]*.001:.6/* de acá sale dónde va la trazada (dsgLee) */);an.push(Math.abs(v===v0?a2-a1:b2-b1));if(colFn){const c=colFn(i,p);col.push(c.r,c.g,c.b)}}}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(mat.userData.cine||mat.userData.cli||mat.userData.an)g.setAttribute('sm',new THREE.Float32BufferAttribute(sm,3));if(mat.userData.an)g.setAttribute('an',new THREE.Float32BufferAttribute(an,1));if(colFn)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));const o=mesh(g,mat,false,true);if(mat.userData.cine||mat.userData.cli)o.renderOrder=-3;/* primero el asfalto: los reflejos de los focos se dibujan solo sobre él */return o};
 const po=(f,u)=>({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:u});
 if(typeof BRSU!=='undefined')BRSU.value.setRGB(...(night?[.019,.0175,.0185]:E.crep?[.058,.052,.070]:E.dusk?[.115,.098,.118]:oc?[.18,.18,.18]:[.072,.078,.108]));
 const asC=night?0x9b9da3:E.dusk&&RQ&&!UQ?0xbfc6d2/* más claro y frío: con la luz cálida de la tarde el gris salía marrón */:E.dry?0xaaa9a6:0xa1a4aa,asT=(()=>{const t=asfTono(T.id);/* de noche, con tanto foco, el asfalto real se ve gris medio y no negro */if(night)ASFU.value.multiplyScalar(1.32);return t})(),/* fuera de Ultra el material no refleja el cielo: el tono de cada hora se lleva al de la pista real, medido contra Ultra */asK=(oc&&!UQ&&(MATU.pa.value.y*=1.42),night)?[.58,.57,.65]:E.crep?[.42,.56,.69]:E.dusk?[1.34,1.27,1.48]:oc?[1.52,1.5,1.49]:[1.17,1.12,1.21],asM=(c,o)=>{if(UQ)return pbrMat('asph',c,Object.assign({roughness:.88},o));const m=cliPiso(RQ?photoMat('asph',c,o):lam(c,Object.assign({map:texAsph},o)));m.color.r*=asT[0]*asK[0];m.color.g*=asT[1]*asK[1];m.color.b*=asT[2]*asK[2];return m};
 /* un tramo que dobla cerrado y sube es un cuadrado alabeado: partido en dos triángulos se aparta varios centímetros de la superficie de verdad. Ahí el asfalto
    va en columnas; la línea blanca y la goma usan las mismas, y los tres quedan paralelos */
 const colu=[-W/2-.45,-W/2+.22,-W/2+.5];for(let e=1;e<8;e++)colu.push(-W/2+.5+(W-1)*e/8);colu.push(W/2-.5,W/2-.22,W/2+.45);
 const fino=new Uint8Array(N);for(let i=0;i<N;i++){const j=(i+1)%N,l=s=>Math.hypot(px[j]-px[i]+s*W/2*(nx[j]-nx[i]),pz[j]-pz[i]+s*W/2*(nz[j]-nz[i])),a=l(1),b=l(-1);if(Math.abs((H[j]-H[i])*(a-b))/(2*(a+b))>.003)fino[(i+N-1)%N]=fino[i]=fino[j]=1}
 const pfA=[[-W/2-.45,.03],[W/2+.45,.03]],pfF=colu.map(o=>[o,.03]);
 strip(i=>fino[i]?pfF:pfA,asM(RQ?(E.dry?0x83817d:0x777876):asC,po(-1,-2)),null,null,W*.75);
 const lineM=UQ&&window.cineAsf?cineAsf(0xf2f2f2,po(-2,-4),1):cliPiso(lam(0xf2f2f2,po(-2,-4)),.60);
 strip([[W/2-.5,.04],[W/2-.22,.04]],lineM);strip([[-W/2+.22,.04],[-W/2+.5,.04]],lineM);if(window.calleArma)calleArma({T,N,ds,los,px,pz,nx,nz,H,k,W,po,lam,mesh,uq:UQ,asT,pit:i=>!!pitS&&inPitX(i,pitS)});
 const RED=C(RQ?0xc23a2e:0xd8301f),WH=C(RQ?0xe6e6e2:0xf0f0f0),kP=((window.ESCAP&&ESCAP[T.id]||{}).k||[]).map(c=>c===0xe9e9e5?WH:C(ug(c,1,.86))),kc=i=>{const v=Math.floor(i*ds/(isF?2.5:1.6));return kP.length?kP[v%kP.length]:v%2?RED:WH},kM=UQ?(window.cineAsf?cineAsf(0xffffff,{vertexColors:true},1):std(0xffffff,.55,0,{vertexColors:true})):cliPiso(lam(RQ?0xdcdcdc/* pintura gastada, albedo .7: con blanco puro el rojo se quemaba y salía naranja */:0xffffff,{vertexColors:true}),.66),kw=T.kerb;(kM.defines=kM.defines||{}).PIANO='';
 const kin=W/2+.4,kout=W/2+.4+kw;
 // donde se abre la calle de boxes, de ese lado no hay piano: quedaba dibujado encima del carril
 const kpx=new Uint8Array(N);if(pitS)for(let i=0;i<N;i++)if(inPitX(i,pitS)&&pRoad(i)>W/2+.8)kpx[i]=1;const kSi=(i,s)=>kerb[i]&&!(s===pitS&&kpx[i])&&LI[s>0?0:1][i]>kin+.25;
 strip([[kin,.035],[kin+kw*.3,.09],[kout-kw*.2,.11],[kout,.03]],kM,i=>kSi(i,1),kc);
 strip([[-kout,.03],[-kout+kw*.2,.11],[-kin-kw*.3,.09],[-kin,.035]],kM,i=>kSi(i,-1),kc);
 const gvC=E.gr||(E.dry?0xd7c59f:0xd9c49a),gvM=UQ?pbrMat('grav',gvC,Object.assign({roughness:.95},po(-1,-2))):RQ?photoMat('grav',gvC,po(-1,-2)):lam(gvC,Object.assign({map:texGravel},po(-1,-2))),gw=T.grav;
 if(RQ){gravPatch(gvM);const c=gvM.color,l=(c.r*.2126+c.g*.7152+c.b*.0722);c.lerp(new THREE.Color(l,l,l),.40).multiplyScalar(.90)}nlPatch(gvM);gvM.userData.moj=.5;const cabe=(i,s,w)=>!RL||Math.abs(RL.dh(i,s,w))<.05,gvI=gravel.map((g,i)=>g&&LI[g<0?1:0][i]>kout+gw*.7&&cabe(i,g,kout+gw)?g:0);
 // sin huecos ni islas de unos pocos metros: el borde de la leca es continuo
 for(let i=0;i<N;i++){const g=gvI[(i+N-1)%N];if(!g||gvI[i])continue;let n=1;while(n<4&&!gvI[(i+n)%N])n++;if(n<4&&gvI[(i+n)%N]===g){let ok=true;for(let j=0;j<n;j++)if(RL&&Math.abs(RL.dh((i+j)%N,g,kout+gw))>.12)ok=false;if(ok)for(let j=0;j<n;j++)gvI[(i+j)%N]=g}}
 for(let i=0;i<N;i++){const g=gvI[i];if(!g||gvI[(i+N-1)%N]===g)continue;let n=1;while(n<7&&gvI[(i+n)%N]===g)n++;if(n<7)for(let j=0;j<n;j++)gvI[(i+j)%N]=0}
 gravel.set(gvI);/* de acá en más: dónde van las pilas de cubiertas */
 // escapatorias (escap.js): el asfalto, la leca y la pintura que tiene de verdad cada pista. Sin foto, la regla de siempre: leca afuera de las curvas fuertes y asfalto en las suaves
 const enTun=i=>!!T.tun&&i>=T.tun[0]*N-6&&i<=T.tun[1]*N+6,EX=escArma({T,N,ds,kout,gw,run:RUN-.5-.4-kw,kSi,
  al:s=>{const q=s>0?0:1,a=F();for(let i=0;i<N;i++){let w=inPitX(i,s)||enTun(i)||HB[i]>1.2?0:Math.min(LI[q][i],(RL?RL.mv[q][i]:W/2+RUN+.7)-.3);if(RL)while(w>kout+.6&&Math.abs(RL.dh(i,s,w))>=.05)w-=.5;a[i]=Math.max(0,w-kout)}for(let e=0;e<2;e++){for(let i=1;i<=N;i++)a[i%N]=Math.min(a[i%N],a[i-1]+ds*.5);for(let i=N-1;i>=0;i--)a[i]=Math.min(a[i],a[(i+1)%N]+ds*.5)}return a},
  regla:(i,s,sin)=>gravel[i]===s&&!sin?1:isF&&!(gravel[i]&&!sin)&&kerb[i]&&kx[i]*s<0?2:0});
 {const rM=asM(RQ?0x737370:0x8c9096,po(-1,-2)),bor=W/2+.44;
  for(const s of[1,-1]){const q=s>0?0:1,{a,g0,g1}={a:EX.a[q],g0:EX.g0[q],g1:EX.g1[q]},or=(u,v,y)=>s>0?[[u,y],[v,y]]:[[-v,y],[-u,y]],
    pA=(k,c)=>or(kSi(c,s)?kout:bor,Math.max(kout+.01,a[k]),.022),pG=k=>g0[k]<1e8?or(g0[k],g1[k],.025):or(1e3,1e3,.025);pA.v=pG.v=1;const hA=i=>a[i]&&a[(i+1)%N],hG=i=>g0[i]<1e8&&g0[(i+1)%N]<1e8;
   if(a.some((v,i)=>hA(i)))strip(pA,rM,hA,null,8);if(g0.some((v,i)=>hG(i)))strip(pG,gvM,hG)}
  // pintura: donde hay foto, la de verdad; donde no, una franja al lado del piano
  if(!EX.E.a&&isF){const c=EX.E.c||[0x3f8f45,0x2f7a3a,1.8];for(const q of[0,1]){let i0=-1;const ok=i=>EX.a[q][i%N]>0;let e=0;while(e<N&&ok(e))e++;for(let k=e;k<=e+N;k++){if(k<e+N&&ok(k)){if(i0<0)i0=k}else if(i0>=0){EX.p.push([q,i0*ds,(k-1)*ds,0,c[2],0,'T',[c[0],c[1]],6,0]);i0=-1}}}}
  if(EX.p.length||EX.E.b){const pt=(i,o)=>{o=tope(i,o);return[px[i]+nx[i]*o,H[i],pz[i]+nz[i]*o]},[A,B]=escPinta({X:EX,N,ds,kout,W,pt,kSi,nr:i=>nCin(i,1,0),C}),op=po(-2,-3),mP=(x={})=>{if(UQ&&window.cineAsf)return cineAsf(0xffffff,Object.assign({vertexColors:true},op),1);/* la pintura gastada deja ver el grano del asfalto */const m=RQ&&!x.map?photoMat('asph',0xffffff,Object.assign({vertexColors:true},op)):lam(0xffffff,Object.assign({vertexColors:true},x,op));m.color.setScalar(RQ&&!x.map?1.25:.62);return cliPiso(m,.66)},
    pinta=(G,m)=>{if(!G.p.length)return;const g=new THREE.BufferGeometry(),f=(k,v,n)=>g.setAttribute(k,new THREE.Float32BufferAttribute(v,n));f('position',G.p,3);f('normal',G.n,3);f('color',G.c,3);f('uv',G.u,2);f('sm',G.s,3);mesh(g,m,false,true).renderOrder=-3};
   pinta(A,mP());if(B.p.length){const m=mP(UQ?{}:{map:texRaya()});if(m.userData.cine){m.defines.RAYA='';const k=m.customProgramCacheKey;m.customProgramCacheKey=()=>k()+'r'}pinta(B,m)}}}
 // orilla: donde el asfalto (o el piano) termina en pasto, una franja de tierra y pasto que entra y sale (materia.js)
 const orOk=[0,0],orBd=[0,0];if(RQ&&!T.urb){const oM=orillaMat(ug(E.grass),E.dry,po(-2,-3),night);for(const s of[1,-1]){const q=s>0?0:1,bd=orBd[q]=(k,c)=>kSi(c,s)?kout:W/2+.45,ok=orOk[q]=i=>{const b=bd(i,i);return HB[i]<=.5&&!enTun(i)&&EX.a[q][i]<=0&&EX.g0[q][i]>b+1.7&&LI[q][i]>b+1.7&&!(pitS===s&&inPitX(i,s))},
   pO=(k,c)=>{const b=bd(k,c),pi=kSi(c,s),y=(RL?RL.dh(k,s,b+1.55):0)-.045,P=[[b-.35,pi?.099:.037],[b,.037],[b+1.55,y]];return s>0?P:P.reverse().map(([o,v])=>[-o,v])};pO.v=1;const hO=i=>ok(i)&&ok((i+1)%N)&&kSi(i,s)===kSi((i+1)%N,s);let n=0;for(let i=0;i<N;i++)if(hO(i))n++;if(n>4)strip(pO,oM,hO)}}
 // línea ideal (los colores dependen de la categoría: paintLine)
 const lw=isF?.42:.28,lnM=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.6,depthWrite:false,...po(-3,-6)});
 const lpos=[];for(let i=0;i<N;i++){const j=(i+1)%N,e=(k,o)=>{o=tope(k,o,LG);return[lx[k]+gx[k]*o,lz[k]+gz[k]*o]},a=e(i,-lw),b=e(i,lw),cc=e(j,-lw),d=e(j,lw);for(const q of[a,b,d,a,d,cc])lpos.push(q[0],.05+H[q===a||q===b?i:j],q[1])}
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lpos,3));lg.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(lpos.length).fill(1),3));const lineMesh=mesh(lg,lnM,false,false);lineMesh.visible=!!S.set.line;
 // altura de la superficie sobre H a una distancia o del eje (con signo), con las mismas cintas de arriba:
 // asfalto, pianos, calle de boxes, grava, escapatoria o pasto. Las ruedas se apoyan con esto (game.js: groundAt).
 const kpf=[[kin,.035],[kin+kw*.3,.09],[kout-kw*.2,.11],[kout,.03]];
 const surf=(i,o)=>{const a=Math.abs(o),s=o<0?-1:1;
  if(kSi(i,s)&&a>=kin&&a<=kout)for(let p=0;p<3;p++){const[o1,y1]=kpf[p],[o2,y2]=kpf[p+1];if(a<=o2)return y1+(y2-y1)*(a-o1)/(o2-o1)}
  if(a<=W/2+.45||HB[i]>1.2)return .03;
  if(pitS===s&&(inPit(i,s)?a>=pwo+.5&&a<=pitO+4.6:inPitX(i,s)&&a<=pRoad(i)))return .032;
  const e=s>0?0:1;if(a>=EX.g0[e][i]&&a<=EX.g1[e][i])return .025;if(a<=EX.a[e][i])return .024;
  return RL?RL.dh(i,s,a)-.06:-.06};
 // sombra de contacto de lo que está parado en el piso (apoyo.js). AP: [x, y, z, giro, medio ancho, medio largo, radio, borde, fuerza]; el pasto
 // está 6 cm por debajo del asfalto. zoc: cinta al pie de un muro, oscura contra él y apagada w metros más acá
 const AP=[],GY=-.06,apy=(x,z,ry,hx,hz,r,s,k,y=GY)=>AP.push([x,y+.01+E3(x,z),z,ry,hx,hz,r,s,k,...(RL?RL.grad(x,z,Math.max(.4,(hx+hz)*.4)):[0,0])]),mP=[],mK=[],
  // lo mismo entre dos puntos sueltos, de un solo lado de la pared: (ox, oz) es hasta dónde se apaga
  pie=(ax,az,bx,bz,ox,oz,y=GY)=>{y+=.01;for(const[x,z]of[[ax,az],[bx,bz],[bx+ox,bz+oz],[ax,az],[bx+ox,bz+oz],[ax+ox,az+oz]])mP.push(x,y+E3(x,z),z);mK.push(1,1,0,1,0,0)},
  solA=!night&&Math.hypot(SUND.x,SUND.z)<.8*SUND.y,zoc=(s,off,filt,w0=.7)=>{const fo=typeof off==='function'?off:()=>off,sL=i=>solA?Math.max(0,Math.min(1,s*(SUND.x*nx[i]+SUND.z*nz[i])/SUND.y)):0,P=off.X?(i,e)=>[off.X[i]+off.NX[i]*e,H[i]+(off.J[i]?-.06:surf(i,s*(off.D[i]+off.d-e)))+.01,off.Z[i]+off.NZ[i]*e]:(i,e)=>{const l=s*(fo(i)-e);return[px[i]+nx[i]*l,H[i]+surf(i,l)+.01,pz[i]+nz[i]*l]};for(let i=0;i<N;i++){const j=(i+1)%N;if(!filt(i)||!filt(j))continue;const la=sL(i),lb=sL(j),a=P(i,0),b=P(j,0),c=P(j,w0+lb),d=P(i,w0+la),ka=1+.5*Math.min(1,la*2.5),kb=1+.5*Math.min(1,lb*2.5);mP.push(...a,...b,...c,...a,...c,...d);mK.push(ka,kb,0,ka,0,0)}};
 // boxes: calle de boxes con muro sobre la recta principal (monoplazas)
 // barreras: cubiertas en karting; guardarraíl con cubiertas en las curvas en monoplazas
 const WV=W/2+RUN+.7,wallOK=(i,s,off)=>HB[i]>1.5||near(px[i]+nx[i]*s*off,pz[i]+nz[i]*s*off,isF?24:12)>=off-.6;
 /* la reja de verdad termina volcada hacia la pista, para que nada pase por arriba: [cuánto entra, cuánto sube] */const rejV=isF&&S.set.q<2?[[0,0],[.22,.38],[.68,.62]]:null;
 const fpo=[],vwall=(s,off,h,mat,filt,uvL,po)=>{const pos=[],uv=[],kp=Math.max(1,Math.round(4/ds)),dy=mat===conM||mat===conW||mat===amM||mat===tfM?.08:0,vv=mat.map===texFence?h/uvL:1,fo=typeof off==='function',Q=off.X?off:null;for(let i=0;i<N;i++){const j=(i+1)%N;if(!filt(i)||!filt(j))continue;const o=Q?0:s*(fo?off(i):off),o2=Q?0:s*(fo?off(j):off),ax=Q?Q.X[i]:px[i]+nx[i]*o,az=Q?Q.Z[i]:pz[i]+nz[i]*o,bx=Q?Q.X[j]:px[j]+nx[j]*o2,bz=Q?Q.Z[j]:pz[j]+nz[j]*o2,v0=(Q?Q.S[i]:i*ds)/uvL,v1=(Q?Q.S[i]+Q.L[i]:(i+1)*ds)/uvL,ix=Q?Q.NX[i]:-s*nx[i],iz=Q?Q.NZ[i]:-s*nz[i];
   const ha=H[i],hb2=H[j];if(po)fpo.push([ax,ha,az,bx,hb2,bz,h,-ix,-iz,Q?Math.floor(Q.S[i]/4.2)!==Math.floor((Q.S[i]+Q.L[i])/4.2):i%kp===0]);let q=[[ax,ha-dy,az,v0,0],[bx,hb2-dy,bz,v1,0],[bx,h+hb2,bz,v1,vv],[ax,ha-dy,az,v0,0],[bx,h+hb2,bz,v1,vv],[ax,h+ha,az,v0,vv]];const e1=[bx-ax,0,bz-az],cxn=-e1[2]*h,czn=e1[0]*h;if(cxn*ix+czn*iz<0)q=[q[0],q[2],q[1],q[3],q[5],q[4]];
   if(po&&rejV&&h>2.7)for(let c=0;c<2;c++){const[d0,u0]=rejV[c],[d1,u1]=rejV[c+1],w0=vv+c*.44/uvL,w1=w0+.45/uvL,A=[ax+ix*d0,h+ha+u0,az+iz*d0,v0,w0],B=[bx+ix*d0,h+hb2+u0,bz+iz*d0,v1,w0],D=[bx+ix*d1,h+hb2+u1,bz+iz*d1,v1,w1],F=[ax+ix*d1,h+ha+u1,az+iz*d1,v0,w1];q.push(A,B,D,A,D,F)}
   for(const p of q){pos.push(p[0],p[1],p[2]);uv.push(p[3],p[4])}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return mesh(g,mat,!(solA&&(mat===amM||mat===conM||mat===conW||mat===tfM)),true)};
 const tfM=gomaMat(),ttM=gomaMat(1),gL=GOL(),rie=T.riel===3?riel3():riel2(),amM=UQ?std(0xc9ccd0,.58,.30,{map:rie.c,normalMap:rie.n(),normalScale:new THREE.Vector2(.5,.5),side:THREE.DoubleSide}):lam(S.set.q>2?0xffffff:0xc9ccd0,{map:S.set.q>2?texArmco:rie.c,side:THREE.DoubleSide}),TU=T.tun?[Math.round(T.tun[0]*N),Math.round(T.tun[1]*N),T.tun[2]]:null,enTu=i=>!!TU&&i>=TU[0]&&i<=TU[1],conM=UQ?pbrMat('conc',0xe2e3e5,{side:THREE.DoubleSide,roughness:.85}):RQ?photoMat('conc',0xe2e3e5,{side:THREE.DoubleSide}):lam(0xd9dbde,{side:THREE.DoubleSide}),conW=RQ?muroMat(UQ?pbrMat('conc',0xe2e3e5,{side:THREE.DoubleSide,roughness:.85}):photoMat('conc',0xe2e3e5,{side:THREE.DoubleSide}),1.05):conM;
 // en Baja el piso toma el color de la foto aérea, y arriba del túnel hay jardines: adentro quedaba una franja de pasto
 if(TU&&S.set.q>2)for(const s of[1,-1]){const q=s>0?0:1;strip(i=>{const a=W/2+.4,b=(RL?RL.mv[q][i]:WV)+.4;return s>0?[[a,.012],[b,.012]]:[[-b,.012],[-a,.012]]},asM(0x8c8b88,po(-1,-1)),i=>i>=TU[0]-1&&i<=TU[1]+1,null,9)}
 // tapa horizontal entre dos líneas, a la altura h
 const tapa=(a,b,h,mat,filt,uvL)=>{const pos=[],uv=[],nr=[];for(let i=0;i<N;i++){const j=(i+1)%N;if(!filt(i)||!filt(j))continue;const v0=a.S[i]/uvL,v1=(a.S[i]+a.L[i])/uvL,A=[a.X[i],h+H[i],a.Z[i],0,v0],B=[b.X[i],h+H[i],b.Z[i],1,v0],C2=[a.X[j],h+H[j],a.Z[j],0,v1],D=[b.X[j],h+H[j],b.Z[j],1,v1],up=(B[2]-A[2])*(D[0]-A[0])-(B[0]-A[0])*(D[2]-A[2])>0,n=nCin(i,1,0);for(const p of up?[A,B,D,A,D,C2]:[A,D,B,A,C2,D]){pos.push(p[0],p[1],p[2]);uv.push(p[3],p[4]);nr.push(...n)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));const m=mesh(g,mat,false,true);return m};
 // donde está el edificio de boxes no hay muro: el fondo de la calle son los garages
 const pitB=pitS&&pPL.bld,enE=i=>{const b=(i>N/2?i-N:i)*ds;return pitB&&inPit(i,pitS)&&b>=pPL.b0-.5&&b<=pPL.b1+.5},
  // lo que ocupa cada estación desde el eje, por lado: asfalto y piano, la calle de boxes o el edificio
  ocu=[1,-1].map(s=>{const a=F();for(let i=0;i<N;i++)a[i]=enE(i)&&inPitX(i,s)?W/2+PBX.fa+13:Math.max(inPitX(i,s)?pRoad(i)+.4:W/2+1.1,kSi(i,s)?kout+.3:0);return a}),
  BR=[1,-1].map(s=>{const q=s>0?0:1,zona=i=>inPitX(i,s),wv=i=>RL?RL.mv[q][i]:WV;return barLinea({N,ds,px,pz,nx,nz,HB,W,oc:ocu,on:i=>!(s===pitS&&enE(i)),fijo:i=>!!(RL&&RL.mu[q][i]&&!zona(i)),t:i=>zona(i)?inPit(i,s)?pitO+5.1:Math.max(WV,pRoad(i)+1.1):wv(i)},s)}),
  // pila de cubiertas en cada punta libre: sin ella se veía el canto de la barrera
  pila=[];
 // el auto choca donde la pared está dibujada (antes, más de medio metro antes de tocarla). Donde hay cubiertas delante del guardarraíl, contra las cubiertas
 BR.forEach((B,q)=>{const s=q?-1:1,w=B.wr,cu=i=>isF&&!T.urb&&gravel[i]===s&&B.D[i]>kout+.8;for(let i=0;i<N;i++)if(B.O[i]&&!cu(i)&&!cu((i+1)%N)&&!cu((i+N-1)%N))w[i]=Math.max(w[i],B.D[i]-.18);
  for(let r=0;r<2;r++){for(let i=1;i<=N;i++)w[i%N]=Math.min(w[i%N],w[i-1]+ds*.7);for(let i=N-1;i>=0;i--)w[i]=Math.min(w[i],w[(i+1)%N]+ds*.7)}});
 // matas de pasto (suelo.js): cortas contra el asfalto y el piano, largas al pie de la barrera
 SUE.mat=[];if(S.set.q<2&&!T.urb&&orOk[0]){const L=[],r=rng(T.id.length*977+31),K=E.dry?.4:1,CH=[0,2,3,5,7],AL=[1,4,6],pon=(i,s,a,w,h,v,t)=>{const o=s*a,d=r()*ds;L.push([px[i]+nx[i]*o+tx[i]*d,H[i]+surf(i,o)+.035,pz[i]+nz[i]*o+tz[i]*d,Math.atan2(tx[i],tz[i])+(r()-.5)*1.1,w,h,v,t,Math.floor(i*ds/64)+(s>0?0:1e4)])};
  for(const s of[1,-1]){const q=s>0?0:1,B=BR[q];for(let i=0;i<N;i++){const cl=.35+.65*Math.max(0,Math.sin(i*.19+s*2)*Math.sin(i*.053+1.3)*.8+.45);
    if(orOk[q](i)){const b=orBd[q](i,i),n=(UQ?6:3)*cl*K;for(let j=0;j<n;j++){if(j>n-1&&r()>n-j)continue;const e=.05+Math.pow(r(),2.6)*1.1,sc=r()<.30;pon(i,s,b+e,.34+r()*.26,.13+r()*.13+e*.03,CH[r()*5|0],(sc?-1:1)*(.84+r()*.36))}}
    if(B.O[i]&&HB[i]<=.5&&!inPitX(i,s)&&!enTun(i)){const D=B.D[i];if(EX.a[q][i]<D-.7&&!(EX.g0[q][i]<D&&EX.g1[q][i]>D-.7)&&D>W/2+1.4){const n=(UQ?3:1.5)*(.4+cl)*K;for(let j=0;j<n;j++){if(j>n-1&&r()>n-j)continue;const al=r()<.6;pon(i,s,D-.10-Math.pow(r(),1.5)*.6,.56+r()*.5,(al?.40:.36)+r()*.24,al?AL[r()*3|0]:CH[r()*5|0],(r()<.4?-1:1)*(.8+r()*.36))}}}}}
  // médanos: barrón en las laderas de atrás de la verja (los caminos de servicio son planos y quedan limpios)
  if(RL&&HOR.d[T.id].h.du)for(const s of[1,-1]){const q=s>0?0:1;for(let i=0;i<N;i++){if(HB[i]>.5||inPitX(i,s))continue;for(let j=0,n=UQ?5:2;j<n;j++){const a=RL.B[q][i]+.8+Math.pow(r(),1.35)*36,x=px[i]+nx[i]*s*a+tx[i]*r()*ds,z=pz[i]+nz[i]*s*a+tz[i]*r()*ds,u=r(),v=r();if(near(x,z,60)<a-2.5||excl.some(e=>Math.abs(x-e[0])<e[2]&&Math.abs(z-e[1])<e[2]))continue;const y=E3(x,z),m=Math.hypot(E3(x+1.2,z)-y,E3(x,z+1.2)-y)/1.2;if(m<.10)continue;
   L.push([x,y-.05,z,u*6.283,.75+v*.8,.42+u*.5,AL[r()*3|0],(v<.72?-1:1)*(.95+u*.5),Math.floor(i*ds/64)+(s>0?2e4:3e4)])}}}
  const pi=HOR.m&&HOR.m.piso;const pc=pi&&pi.userData.pk==='grass'?pi.color:C(ug(E.grass));SUE.col=pc;for(const o of mataArma(L,pc,UQ?2:1))grp.add(o);
  const ce=cespArma({N,ds,px,pz,nx,nz,H,ok:orOk,bd:orBd,an:(i,k)=>Math.min(LI[k][i],EX.g0[k][i]-.1,BR[k].D[i]-.15),su:surf,col:pc});if(ce)grp.add(ce)}
 /* noche en circuito callejero: los focos van de un solo lado (focos.js); esa pared queda en sombra y la de enfrente se enciende */
 const cfF=night&&isF&&T.urb&&FOT[T.id],fL=cfF?focLado({N,ds,tx,tz,nx,nz,pit:(i,s)=>s===pitS&&inPitX(i,s)}):null,luzS=(i,s)=>fL?(fL[i]===s?cfF.baja:cfF.alta):1,conS=fL?(RQ?muroMat(UQ?pbrMat('conc',0x8f9299,{side:THREE.DoubleSide,roughness:.85}):photoMat('conc',0x8f9299,{side:THREE.DoubleSide}),1.05):lam(0x8a8d93,{side:THREE.DoubleSide})):null;
 for(const s of[-1,1]){const B=BR[s>0?0:1],zb=i=>s===pitS&&inPitX(i,s),ok=i=>B.O[i]&&!zb(i),e6=B.en(.6);
  if(isF&&T.urb){if(T.riel)vwall(s,B,1.06,amM,ok,4);else{if(fL){vwall(s,B,1.05,conW,i=>ok(i)&&fL[i]!==s,4);vwall(s,B,1.05,conS,i=>ok(i)&&(fL[i]===s||fL[(i+1)%N]===s||fL[(i+N-1)%N]===s),4)}else vwall(s,B,1.05,conW,ok,4);tapa(B,B.en(.45),1.05,conM,ok,4)}zoc(s,B,ok);vwall(s,B.en(.2),4.4,fenM(),i=>ok(i)&&!enTu(i),FENU,1).castShadow=false}
  else if(isF){vwall(s,B,.78,amM,ok,4);const ok2=i=>ok(i)&&gravel[i]===s&&B.D[i]>kout+.8,b5=B.en(-.5);vwall(s,b5,.9,tfM,ok2,gL);tapa(b5,B,.9,ttM,ok2,gL);zoc(s,B,i=>ok(i)&&!ok2(i));zoc(s,b5,ok2)}
  else{/* karting: bloques de plástico adelante y, del lado de afuera de las curvas, una segunda línea de gomas más alta */const bF=bloqMat(),bT=bloqMat(1),e5=B.en(.5),e7=B.en(.56),e11=B.en(1.16),gi=i=>{const a=(i+N-8)%N,b=(i+8)%N;return((tx[b]-tx[a])*nx[i]+(tz[b]-tz[a])*nz[i])*s},go2=i=>ok(i)&&B.T[i]>1.2&&gi(i)<-.22;
   vwall(s,B,.6,bF,ok,4.8);zoc(s,B,ok);tapa(B,e5,.6,bT,ok,4.8).castShadow=!solA;vwall(s,e5,.6,bF,i=>ok(i)&&B.T[i]>.45,4.8);vwall(s,e7,.9,tfM,go2,gL);tapa(e7,e11,.9,ttM,go2,gL).castShadow=!solA}
  for(const i of B.pt)if(!zb(i)){const e=isF?0:Math.min(.3,B.T[i]);pila.push([B.X[i]-B.NX[i]*e,H[i],B.Z[i]-B.NZ[i]*e])}}
 if(RQ&&window.vallaArma)vallaArma({BR,N,ds,H,isF,urb:!!T.urb,noche:night?.045:E.crep?.20:0,r:rng(T.id.length*131+T.id.charCodeAt(0)*17+5),grp,luz:luzS,ok:(i,s)=>BR[s>0?0:1].O[i]&&!(s===pitS&&inPitX(i,s))&&!enTu(i)&&HB[i]<=.5,go:(i,s)=>isF&&!T.urb&&gravel[i]===s&&BR[s>0?0:1].D[i]>kout+.8});
 if(pila.length){const pos=[],uv=[],R0=isF?.52:.46,h=isF?1.02:.95,n=12;for(const[x,y,z]of pila){apy(x,z,0,0,0,R0,.5,.7);for(let k=0;k<n;k++){const a=k/n*Math.PI*2,b=(k+1)/n*Math.PI*2,A=[x+Math.sin(a)*R0,z+Math.cos(a)*R0],B=[x+Math.sin(b)*R0,z+Math.cos(b)*R0],u=k/n*1.5,v=(k+1)/n*1.5;for(const p of[[...A,-.08,u,0],[...B,-.08,v,0],[...B,h,v,1],[...A,-.08,u,0],[...B,h,v,1],[...A,h,u,1],[x,z,h,.002,.004],[...A,h,.002,.004],[...B,h,.002,.004]]){pos.push(p[0],y+p[2],p[1]);uv.push(p[3],p[4])}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();mesh(g,tfM,!solA,true)}
 if(T.br){const pO={side:THREE.DoubleSide},puM=UQ?pbrMat('conc',0x98968f,Object.assign({roughness:.9},pO)):RQ?photoMat('conc',0x98968f,pO):lam(0x908f8a,pO),up=i=>HB[i]>1.2,ed=WV+.7;vwall(1,ed,-1.6,puM,up,4);vwall(-1,ed,-1.6,puM,up,4);strip([[-ed,-1.6],[ed,-1.6]],puM,up,null,8);
  const pG=new THREE.BoxGeometry(1.4,1,1.4);for(let o=-brX.rp;o<=brX.rp;o+=Math.round(16/ds)){const i=(brX.cj+o+N)%N;if(HB[i]<3)continue;for(const s of[-1,1]){const x=px[i]+nx[i]*s*(W/2+1),z=pz[i]+nz[i]*s*(W/2+1);let clear=true;for(let q=-60;q<=60;q+=2){const j=(brX.ci+Math.round(q/ds)+N)%N;if(Math.hypot(x-px[j],z-pz[j])<W/2+RUN+1.5){clear=false;break}}if(!clear)continue;const pl=mesh(pG,puM,true,true);pl.scale.y=HB[i]-1.6;pl.position.set(x,H[i]-HB[i]+(HB[i]-1.6)/2,z)}}}
 const fM=fenM();
 if(pitS){const sg=pitS,core=i=>inPit(i,sg),tap=i=>inPitX(i,sg)&&!core(i),wo=pwo,lo2=(a,b)=>sg>0?[a,b]:[-b,-a];
  pitBuild({tono:LUGB[T.id],ho:E,tid:T.id,E:E3,zoc,apy,pie,PL:pPL,H,mesh,lam,std,strip,vwall,asM,conM,po,core,N,ds,W,RQ,night});
  const stl=std(0x2a2d33,.6,.4),pl=asM(RQ?0x7b7e83:0x8f9399,po(-2,-3));
  // tramos de entrada y salida: asfalto que se abre desde la pista, línea blanca continua y cebrado en el triángulo
  const stripF=(fa,fb,y,mat,filt)=>{const pos=[],nr=[];for(let i=0;i<N;i++){if(!filt(i))continue;const j=(i+1)%N,[a1,b1]=lo2(fa(i),fb(i)),[a2,b2]=lo2(fa(j),fb(j));const A=[px[i]+nx[i]*a1,y+H[i],pz[i]+nz[i]*a1],B=[px[i]+nx[i]*b1,y+H[i],pz[i]+nz[i]*b1],Cc=[px[j]+nx[j]*a2,y+H[j],pz[j]+nz[j]*a2],D=[px[j]+nx[j]*b2,y+H[j],pz[j]+nz[j]*b2];for(const Q of[A,B,D,A,D,Cc])pos.push(Q[0],Q[1],Q[2]);const n1=nCin(i,1,0),n2=nCin(j,1,0);nr.push(...n1,...n1,...n2,...n1,...n2,...n2)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));return mesh(g,mat,false,true)};
  stripF(()=>W/2+.3,pRoad,.032,pl,tap);
  const wl=lam(0xf4f4f4,po(-3,-5));stripF(i=>pSep(i)-.17,i=>pSep(i)+.17,.045,wl,i=>tap(i)||core(i)&&(i===pL0||i===pitN-1));
  const hb=Math.max(1,Math.round(1.2/ds)),hz=i=>tap(i)&&pSep(i)-W/2>.7&&Math.floor(i/hb)%3===0;stripF(()=>W/2+.08,i=>pSep(i)-.25,.04,wl,hz);
  // muro exterior a lo largo de los tramos y de la calle donde no hay edificio
  const BP=BR[sg>0?0:1],oF=i=>BP.O[i]&&(inPitX(i,sg)||inPitX((i+1)%N,sg)||inPitX((i+N-1)%N,sg));vwall(sg,BP,1.05,conW,oF,4);tapa(BP,BP.en(.3),1.05,conM,oF,4);zoc(sg,BP,oF);vwall(sg,BP.en(.2),3.6,fM,oF,FENU,1).castShadow=false;
  // líneas de límite de velocidad (comienzo y fin) y carteles de 80
  const v0=(pL0+Math.round(30/ds))%N,v1=(pitN-Math.round(25/ds)+N)%N;stripF(()=>W/2+PBX.l0,()=>W/2+PBX.l1,.046,wl,i=>i===v0||i===v1);
  for(const[i,end]of[[v0,0],[v1,1]]){const o=sg*(wo+.55),x=px[i]+nx[i]*o,z=pz[i]+nz[i]*o,sgn=mesh(G('pitSpd',()=>new THREE.CircleGeometry(.62,28)),lam(0xffffff,{map:pitTex(end?'80x':'80')}),false,false);sgn.position.set(x,H[i]+2.1,z);sgn.rotation.y=Math.atan2(tx[i],tz[i])+Math.PI;const pp=mesh(G('pitPost',()=>new THREE.BoxGeometry(.09,1.8,.09)),stl,false,false);pp.userData.keep=sgn.userData.keep=true;pp.position.set(x,H[i]+.84,z);apy(x,z,0,0,0,.05,.22,.6,surf(i,o))}
  // nariz del muro con amortiguador amarillo y negro, y cartel PIT encima
  {const i=pL0,o=sg*(wo+.25),h=Math.atan2(tx[i],tz[i]),x=px[i]+nx[i]*o-tx[i]*1.6,z=pz[i]+nz[i]*o-tz[i]*1.6,at=mesh(G('pitNose',()=>new THREE.BoxGeometry(1.15,1.1,3.2)),lam(0xffffff,{map:pitTex('nose')}),true,true);at.userData.keep=true;at.position.set(x,H[i]+.48,z);at.rotation.y=h;apy(x,z,h,.55,1.58,0,.5,.8,surf((i-Math.round(1.6/ds)+N)%N,o))}
  // carteles PIT con flecha hacia el lado de boxes: 300, 200 y 100 m antes de que se abra el carril, y en la nariz
  const rgt=(-tz[pL0]*nx[pL0]+tx[pL0]*nz[pL0])*sg>0,bG=G('pitBrd2',()=>new THREE.BoxGeometry(4.4,2.5,.16)),lgG=G('pitLeg2',()=>new THREE.BoxGeometry(.16,3.4,.16));
  for(const d of[300,200,100,0]){const i=d?(pL0-pEN-Math.round(d/ds)+N)%N:pL0,off=d?Math.max(WV+2.6,pRoad(i)+3.2):wo+.25,o=sg*off,x=px[i]+nx[i]*o,z=pz[i]+nz[i]*o;if(d&&near(x,z,24)<off-1.5)continue;
   const tm=lam(0xffffff,{map:pitTex((rgt?'r':'l')+d)}),b=mesh(bG,[stl,stl,stl,stl,tm,stl],true,false);b.userData.keep=true;const k=d?1:.5;b.scale.set(k,k,1);b.position.set(x,H[i]+(d?4.6:2.45),z);b.rotation.y=Math.atan2(tx[i],tz[i])+Math.PI;
   for(const q of d?[-1.6,1.6]:[-.48,.48]){const lg=mesh(lgG,stl,false,false);lg.userData.keep=true;lg.scale.y=d?1:.75;lg.position.set(x+nx[i]*q,H[i]+(d?1.62:1.2),z+nz[i]*q);apy(x+nx[i]*q,z+nz[i]*q,0,0,0,.08,.3,.6,surf(i,o+q))}}
  // PIT pintado sobre el carril de entrada
  {const i=(pL0-Math.round(pEN*.22))%N,o=sg*(pSep(i)+pRoad(i))/2,m=mesh(RL?new THREE.PlaneGeometry(3,6.4,1,6):G('pitPaint',()=>new THREE.PlaneGeometry(3,6.4)),new THREE.MeshLambertMaterial({map:pitTex('paint'),transparent:true,depthWrite:false,...po(-4,-6)}),false,true);m.userData.keep=true;m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,Math.atan2(tx[i],tz[i])+Math.PI,0);m.position.set(px[i]+nx[i]*o,H[i]+.05,pz[i]+nz[i]*o);if(RL){m.userData.keep=false;relAcuesta(m,E3,.05)}}}
 // largada: línea, grilla y pórtico con semáforo
 const sl=mesh(new THREE.PlaneGeometry(W,1.6),lam(0xffffff,Object.assign({map:texCheck},po(-2,-4))),false,true);sl.rotation.set(-Math.PI/2,0,head);sl.position.set(px[0],.045,pz[0]);if(RL)relAcuesta(sl,E3,.045);
 const tk={N,ds,px,pz,nx,nz,tx,tz,T};for(let s=0;s<8;s++){const gp=gridPos(s,tk);const gm=mesh(new THREE.PlaneGeometry(isF?2.8:2.2,.16),lineM,false,true);gm.rotation.set(-Math.PI/2,0,head);gm.position.set(gp.x+Math.sin(head)*(isF?3:1.3),.045,gp.z+Math.cos(head)*(isF?3:1.3));if(RL)relAcuesta(gm,E3,.045)}
 const gan=new THREE.Group();gan.position.set(px[0],0,pz[0]);gan.rotation.y=head;grp.add(gan);
 const steel=std(0x2a2d33,.6,.4),gh=isF?7.5:6,pdk=(()=>{if(!T.pod||!hz)return null;const[m,l]=T.pod,i=((Math.round(m/ds)%N)+N)%N;return[px[i]+nx[i]*l,pz[i]+nz[i]*l]})();
 // columnas en la línea de la barrera (del lado de boxes, sobre el muro de boxes): el arco cubre todo el ancho por donde se puede andar,
 // así nadie pasa por afuera ni atraviesa una columna (el muro frena antes). Si otro tramo comparte la escapatoria, la columna va
 // justo entre los dos corredores; si ni así queda fuera de alcance (la horquilla que desemboca en la meta), es un obstáculo sólido
 // con cubiertas al pie (trk.posts, ver postContact). En el grupo, +x local apunta hacia -n
 const WL0=W/2+RUN,gPost=[],gSol=[],gpo=s=>{if(pitS===s)return[pwo+.25,0];const at=d=>near(px[0]+nx[0]*s*d,pz[0]+nz[0]*s*d,d+2),d0=WV+.3;if(at(d0)>=WL0+.7)return[d0,0];
  let bd=WL0+.5,bv=-1;for(let d=WL0+.5;d<=WV+1.6;d+=.05){const v=at(d);if(v>bv){bv=v;bd=d}}return bv>=WL0+.45?[bd,0]:[d0,1]},gA=gpo(1),gB=gpo(-1),ga=-gA[0],gb=gB[0];
 for(const[x,sol]of[[ga,gA[1]],[gb,gB[1]]]){const p=new THREE.Mesh(new THREE.BoxGeometry(.5,gh,.5),steel),wx=px[0]-nx[0]*x,wz=pz[0]-nz[0]*x;p.position.set(x,gh/2-.08,0);p.castShadow=true;gan.add(p);gPost.push([wx,wz]);if(sol)gSol.push([wx,wz,.5]);const fy=surf(0,-x);apy(wx,wz,head,.24,.24,0,.5,.75,fy);
  // sin muro de ese lado (o al alcance de los autos): pila de cubiertas pintadas al pie de la columna
  const s=-Math.sign(x);if(sol||pitS!==s&&!wallOK(0,s,WV+.5)){const tg=new THREE.CylinderGeometry(.5,.5,.2,18),tm=[lam(0xe9e9e9),lam(0xd8301f)];for(let j=0;j<4;j++){const t=new THREE.Mesh(tg,tm[j%2]);t.position.set(x,fy+.1+j*.22,0);t.castShadow=t.receiveShadow=true;gan.add(t)}apy(wx,wz,0,0,0,.48,.35,.85,fy)}}
 const bv=new THREE.Mesh(new THREE.BoxGeometry(gb-ga+.5,.7,.42),steel);bv.position.set((ga+gb)/2,gh-.4,0);bv.castShadow=true;gan.add(bv);
 const bt=banTex();bt.__own=1;const bm=new THREE.Mesh(new THREE.BoxGeometry(W+4.2,1.2,.5),[steel,steel,steel,steel,lam(0xffffff,{map:bt}),lam(0xffffff,{map:bt})]);bm.position.y=gh-.4;bm.castShadow=true;gan.add(bm);
 const lightMats=[];for(let i=0;i<3;i++){const hm=new THREE.Mesh(new THREE.BoxGeometry(.7,1.1,.55),steel);hm.position.set((i-1)*1.1,gh-1.7,-.05);gan.add(hm);const lm=new THREE.MeshStandardMaterial({color:0x1a0605,emissive:0x000000,roughness:.3});lightMats.push(lm);for(const y of[gh-1.45,gh-1.95]){const b=new THREE.Mesh(G('bulb',()=>new THREE.SphereGeometry(.17,12,8)),lm);b.userData.keep=true;b.position.set((i-1)*1.1,y,-.3);gan.add(b)}}
 if(pdk)gan.traverse(o=>{if(o.isMesh)o.userData.rj=1});
 // tribunas: frente a la largada y en las curvas lentas más vistosas
 const conc=lam(0xb9bcc2),roofC=RQ?[0xdcdee0,0x8f9499,0x3a3e44,0x56677c]:[0xff3b24,0x1f4fd6,0xeceef0,0x2b2e34];let stand=null;const CIELO=0xeef0f1,cielo=lam(CIELO,{map:texCielo,emissiveMap:texCielo,emissive:C(night?0x3a3a3f:E.dusk?0x57525a:0x68676f)}),cieloUV=(g,a=0)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=a;i<(a?a+4:p.count);i++)u.setXY(i,p.getX(i)/8,p.getZ(i)/8);return g};// techos: chapa blanca, gris y azul acero (Baja mantiene los colores plenos); el cielorraso, claro: recibe el rebote del piso y del público, que acá no se calcula
 // público: una tarjeta vertical por escalón con la gente sentada de frente. Las filas se tapan entre sí como en una tribuna de verdad, y las de atrás van más en sombra
 const dorso=lam(0xffffff,{map:texDorso}),gente=lam(0xffffff,{map:texPub,vertexColors:true,emissive:C(night?0x40413f:E.dusk?0x5f5850:0x817f7a),emissiveMap:texPub}),genteS=night?gente:lam(0xffffff,{map:texPub,vertexColors:true,emissive:C(E.dusk?0x7a7066:0xaaa69d),emissiveMap:texPub}),alSol=ry=>night||Math.sin(ry)*SUND.x+Math.cos(ry)*SUND.z>.12,semi=(x,z)=>Math.abs(Math.round(x*3+z*7)),publico=(ln,rows,rd,rh,z0,sd,lz=1)=>{const P=[],N=[],U=[],K=[],x=ln/2-.35;for(let r=0;r<rows;r++){const y=rh*(r+1)-.02,z=z0-rd*(r+.55),k=isF?(T.night&&T.id!=='vegas'&&T.id!=='singapur'?[0,5,2,3,5]:[0,1,2,3,4])[(r*2+sd)%5]:6+((r+sd)&1),u=(sd*.37+r*.618)%1,du=(ln-.7)/20.48*((r+sd)&1?-1:1),c=lz*(rows>1?1-.3*r/(rows-1):1);
   for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){P.push(a?x:-x,y+b*1.25,z);N.push(0,.5,.866);U.push(u+a*du,1-(k*128+(b?6:126))/1024);K.push(c,c,c)}}
  const g=new THREE.BufferGeometry();[['position',P,3],['normal',N,3],['uv',U,2],['color',K,3]].forEach(([n,a,s])=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s)));return g};
 // las piezas de un grupo se deslizan en vertical según la pendiente (m) a lo largo; las que apoyan bajan f metros más
 const inclina=(g,{m,f})=>{for(const c of g.children){c.updateMatrix();c.geometry=c.geometry.clone().applyMatrix4(c.matrix);c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.set(1,1,1);const p=c.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setY(i,y+m*p.getX(i)-(y<.12?f:0))}if(m)c.geometry.computeVertexNormals()}};
 if(typeof hinAbre==='function')hinAbre(gente,genteS);
 const mkStand=(x,z,ry,wd,rows,rc)=>{const tb=new THREE.Group();const rb=RL?relBase(E3,x,z,ry,wd,rows*1.2):null;tb.position.set(x,(rb?rb.y:0)-.08,z);tb.rotation.y=ry;grp.add(tb);{const c=.2-rows*.6;apy(x+Math.sin(ry)*c,z+Math.cos(ry)*c,ry,wd/2,.4+rows*.6,0,1.5,.6)}
  for(let r=0;r<rows;r++){const b=new THREE.Mesh(new THREE.BoxGeometry(wd,.7*(r+1),1.2),conc);b.position.set(0,.35*(r+1),-r*1.2);b.castShadow=b.receiveShadow=true;tb.add(b)}
  {const so=alSol(ry),b=new THREE.Mesh(publico(wd,rows,1.2,.7,.6,semi(x,z),so?1:1.7),so?gente:genteS),d=new THREE.Mesh(dorsoG(wd,rows*1.2+.6,.7,rows*.7+.35,.1,.6,1.85),dorso);b.receiveShadow=d.receiveShadow=true;tb.add(b,d);if(typeof hinSuma==='function')hinSuma(wd,rows,1.2,.7,.6,semi(x,z),so?1:1.7,new THREE.Matrix4().makeRotationY(ry).setPosition(x,(rb?rb.y:0)-.08,z),rb?rb.m:0)}
  const back=new THREE.Mesh(new THREE.BoxGeometry(wd,rows*.7+2.3,.4),conc);back.position.set(0,(rows*.7+2.3)/2,-rows*1.2);back.castShadow=true;tb.add(back);
  for(let x2=-wd/2+1;x2<=wd/2-1;x2+=Math.max(8,wd/4)){const hc=rows*.664+3.38,p=new THREE.Mesh(new THREE.BoxGeometry(.35,hc,.35),steel);p.position.set(x2,hc/2,-rows*1.2+.4);p.castShadow=true;tb.add(p)}
  const rm=lam(rc),roof=new THREE.Mesh(cieloUV(new THREE.BoxGeometry(wd+2,.3,rows*1.2+3.5),12),[rm,rm,rm,cielo,rm,rm]);roof.position.set(0,rows*.7+3.5,-rows*.6+.3);roof.rotation.x=-.06;roof.castShadow=true;tb.add(roof);if(rb)inclina(tb,rb);return tb};
 // tribunas reales del circuito (OpenStreetMap): todas en dos mallas (estructura y público) para no sumar llamadas de dibujo
 // toda tribuna (real o generada): la huella entera, con escalones, columnas y el techo que vuela 2 m al frente, tiene que quedar detrás del muro
 // y lejos de cualquier otro tramo y de las columnas del arco; si no entra se corre hacia atrás (hasta 30 m) y, si tampoco, no se pone
 // (ni encima del edificio de boxes: algunas tribunas reales están sobre su techo)
 const enBox=(x,z)=>!!(pPL&&pPL.bld)&&pPL.box.some(c=>{const dx=x-c.x,dz=z-c.z,f=dx*c.tx+dz*c.tz,l=dx*c.nx+dz*c.nz;return f>-15&&f<5&&l>-12&&l<PBX.fa-PBX.bx+15});
 const clr=W/2+RUN+1.5,fits=(x0,z0,ln,dp,ry)=>{const c=Math.cos(ry),s=Math.sin(ry);for(const[gx,gz]of gPost){const dx=gx-x0,dz=gz-z0,a=dx*c-dz*s,b=dx*s+dz*c;if(Math.abs(a)<ln/2+1.4&&b>-dp-1.8&&b<2.46)return false}for(let a=-ln/2-1;a<=ln/2+1.01;a+=Math.max(2,ln/24))for(let b=-dp-1;b<=2.21;b+=Math.max(1.5,(dp+3.2)/8))if(near(x0+a*c+b*s,z0-a*s+b*c,clr+2)<clr||enBox(x0+a*c+b*s,z0-a*s+b*c))return false;return true};
 const fitBack=(x,z,ln,dp,ry)=>{for(let back=0;back<=30;back+=3){const x0=x-Math.sin(ry)*back,z0=z-Math.cos(ry)*back;if(fits(x0,z0,ln,dp,ry))return[x0,z0]}return null};
 // kartódromos con su entorno real: al pie de la recta están sus edificios y tribunas de verdad, no los genéricos
 /* dónde quedó cada tribuna: las lonas de la reja no las tapan */const trbL=[];
 const kR=!isF&&!!hz&&!!HOR.d[T.id].h.cer,RS=lugTrib(T,{px,pz,nx,nz,tx,tz,N,ds,W,RUN});
 // puentes, techos propios y lo característico de cada lugar (van antes que tribunas y árboles: reservan su espacio)
 const lug=lugArma({PL:pPL,T,grp,mesh,lam,std,px,pz,nx,nz,tx,tz,H,N,ds,W,RUN,WV,near,night,dusk:!!(E.dusk||E.crep),excl,E:E3,BR,inPitX,pRoad,RQ});if(LUGH[T.id])for(const m of[gente,genteS])m.color.copy(C(LUGH[T.id]));let kS=-1;
 if(RS&&RS.length){const sp=[],cp=[],cs=[],ce=[],dr=[],e4=new THREE.Matrix4(),eS=new THREE.Matrix4(),eq=new THREE.Quaternion(),UPV=V(0,1,0);let bi=1e9;
    for(let[fx,fz,ln,dp,ry,hh,,sinT]of RS){kS++;const fb=fitBack(fx,fz,ln,dp,ry);if(!fb)continue;[fx,fz]=fb;trbL.push([fx,fz,ln,dp,ry]);const rows=Math.max(2,Math.min(isF?18:6,Math.round(dp/1.25))),rd=dp/rows,rh=Math.max(.55,Math.min(.8,(hh||rows*.9)/rows/1.35)),top=rows*rh,rc=roofC[Math.abs(Math.round(fx*7+fz*3))%4];
   eq.setFromAxisAngle(UPV,ry);const rb=RL?relBase(E3,fx,fz,ry,ln,dp):{y:0,m:0,f:0},bf=rb.f;e4.compose(V(fx,rb.y-.08,fz),eq,V(1,1,1)).multiply(eS.set(1,0,0,0,rb.m,1,0,0,0,0,1,0,0,0,0,1));apy(fx-Math.sin(ry)*dp/2,fz-Math.cos(ry)*dp/2,ry,ln/2,dp/2+.15,0,1.5,.6);const add=(g,c)=>{g.applyMatrix4(e4);sp.push([g,c])};
   for(let r=0;r<rows;r++)add(new THREE.BoxGeometry(ln,rh*(r+1)+bf,rd).translate(0,(rh*(r+1)-bf)/2,-rd*(r+.5)),0xb9bcc2);
   add(new THREE.BoxGeometry(ln,top+2.2+bf,.4).translate(0,(top+2.2-bf)/2,-dp),0xb0b3b8);
   if(lug&&lug.propio(kS))lug.techo(kS,{x:fx,y:rb.y-.08,z:fz,ry,ln,dp,top,m:rb.m});else if(dp>6&&!sinT&&!(lug&&lug.abierta(kS))){for(let x2=-ln/2+1;x2<=ln/2-1;x2+=Math.max(9,ln/6))add(new THREE.BoxGeometry(.35,top+3.4,.35).translate(x2,(top+3.4)/2,-dp+.4),0x2a2d33);add(new THREE.BoxGeometry(ln+2,.3,dp+3).translate(0,top+3.5,-dp/2+.6),rc);ce.push(cieloUV(new THREE.PlaneGeometry(ln+2,dp+3).toNonIndexed().rotateX(Math.PI/2)).translate(0,top+3.32,-dp/2+.6).applyMatrix4(e4))}
   {const so=alSol(ry);(so?cp:cs).push(publico(ln,rows,rd,rh,0,semi(fx,fz),so?1:1.7).applyMatrix4(e4));if(typeof hinSuma==='function')hinSuma(ln,rows,rd,rh,0,semi(fx,fz),so?1:1.7,e4.clone())}dr.push(dorsoG(ln,dp,rh,top,bf).applyMatrix4(e4));
   excl.push([fx,fz,Math.max(ln,dp)*.55]);const d0=Math.hypot(fx-px[0],fz-pz[0]);if(d0<bi){bi=d0;stand=[fx,fz]}}
  if(sp.length){const m=mesh(merge(sp),lam(0xffffff,{vertexColors:true}),true,true);m.userData.nl=1}
  if(cp.length)mesh(mergeGeos(cp),gente,false,true);if(cs.length)mesh(mergeGeos(cs),genteS,false,true);if(ce.length)mesh(mergeGeos(ce),cielo,false,false);if(dr.length)mesh(mergeGeos(dr),dorso,false,true)
  if(stand&&bi>(isF?300:120))stand=null}
 if(lug)lug.fin();
 const principal=()=>{const so=W/2+RUN+11,sG=-pitS||place(so,36,10);
  if(sG){const o=sG*so,ry=head+sG*Math.PI/2;let put=null;
   // en una recta curva (Mónaco) la tribuna larga no entra: se acorta antes de resignarla
   for(const[wd,r2]of isF?(T.tun?[]:[[130,14],[110,12]]).concat([[90,8],[70,8],[50,8],[36,8]]):[[34,6],[26,6],[20,6]]){const fb=fitBack(px[0]+nx[0]*o,pz[0]+nz[0]*o,wd,r2*1.2,ry);if(fb){put=[fb[0],fb[1],wd,r2];break}}
   if(put){trbL.push([put[0],put[1],put[2],put[3],ry]);mkStand(put[0],put[1],ry,put[2],put[3],RQ?0xdcdee0:0xff3b24);excl.push([put[0],put[1],put[2]*.58]);stand=[put[0],put[1]]}}};
 if(RS&&RS.length){if(isF&&!stand)principal()}
 else{if(!kR)principal();
 const cs=brakeZ.slice().sort((a,b)=>b.a-a.a);let nst=0;
 for(const b of cs){if(nst>=(RS?0:isF?5:2))break;const i=(b.i+Math.round((isF?30:10)/ds))%N,s=-b.s,off=WV+(isF?14:9),x=px[i]+nx[i]*s*off,z=pz[i]+nz[i]*s*off,wd=isF?50:22;
  if(near(x,z,80)<off-3||excl.some(e=>Math.hypot(x-e[0],z-e[1])<e[2]+wd/2))continue;const ry=Math.atan2(-nx[i]*s,-nz[i]*s),rows=isF?7:5,fb=fitBack(x,z,wd,rows*1.2,ry);if(!fb)continue;
  trbL.push([fb[0],fb[1],wd,rows,ry]);mkStand(fb[0],fb[1],ry,wd,rows,roofC[nst%4]);excl.push([fb[0],fb[1],wd*.6]);nst++}}
 // edificio de boxes
 let pitBld=false,bldI=null;const sP=isF?pitS:kR?0:(-(stand?Math.sign((stand[0]-px[0])*nx[0]+(stand[1]-pz[0])*nz[0]):0)||place(pitO,40,9));
 // ancho del edificio: el más grande cuya huella (con el alero) no pise ningún tramo de la pista
 const pbW=(()=>{if(!sP||isF)return 0;const o=sP*(pitO+4.5),bx=px[0]+nx[0]*o,bz=pz[0]+nz[0]*o,ry=head+sP*Math.PI/2,c=Math.cos(ry),sn=Math.sin(ry);
  for(let w=40;w>=24;w-=8){let ok=true;for(let a=-w/2-1;a<=w/2+1.01&&ok;a+=4)for(const b of[1.5,-6,-12.5])if(near(bx+a*c+b*sn,bz-a*sn+b*c,pitO+6)<pitO+2.5){ok=false;break}if(ok)return w}return 0})();
 if(pbW){const pb=new THREE.Group(),o=sP*(pitO+4.5);const bB=RL?relBase(E3,px[0]+nx[0]*o,pz[0]+nz[0]*o,head+sP*Math.PI/2,pbW,12):null;pb.position.set(px[0]+nx[0]*o,bB?bB.y:0,pz[0]+nz[0]*o);pb.rotation.y=head+sP*Math.PI/2;grp.add(pb);excl.push([pb.position.x,pb.position.z,26]);
  const wd=pbW,hh=4.4,wall=lam(0xeceef0),dark=lam(0x1d2026),b=new THREE.Mesh(new THREE.BoxGeometry(wd,hh+.1,12),wall);b.position.set(0,hh/2-.05,-6);b.castShadow=b.receiveShadow=true;pb.add(b);apy(pb.position.x-Math.sin(pb.rotation.y)*6,pb.position.z-Math.cos(pb.rotation.y)*6,pb.rotation.y,wd/2,6,0,1.3,.65);
  const nd=Math.floor(wd/5.2);for(let i=0;i<nd;i++){const d=new THREE.Mesh(new THREE.PlaneGeometry(4.3,3.4),dark);d.position.set(-wd/2+2.6+i*5.2,1.7,.02);pb.add(d)}
  const r2=new THREE.Mesh(new THREE.BoxGeometry(wd+2,.35,14),lam(0x2b2e34));r2.position.set(0,hh+.15,-5.5);r2.castShadow=true;pb.add(r2);
  const st=new THREE.Mesh(new THREE.BoxGeometry(wd,.12,.9),lam(0xff3b24));st.position.set(0,hh-.6,.1);pb.add(st);if(bB)inclina(pb,bB);bldI={x:pb.position.x,z:pb.position.z,ry:pb.rotation.y,w:wd,h:hh,f:false}}
 if(pitS){pitBld=pPL.bld;for(const c of pPL.box)for(const f of[-6,0])for(const l of[1.5,7,13])excl.push([c.x+c.tx*f+c.nx*l,c.z+c.tz*f+c.nz*l,8]);
  // el podio va en la terraza del módulo que queda unos metros después de la largada
  if(pitBld){let c=pPL.box[2];for(const q of pPL.box)if(q.j>1&&q.j<PBX.n-2&&Math.abs(q.b-14)<Math.abs(c.b-14))c=q;const l=pPL.fa-pPL.bx;bldI={x:c.x-c.tx*2.5+c.nx*l,z:c.z-c.tz*2.5+c.nz*l,ry:Math.atan2(-c.nx,-c.nz),w:PBX.P,h:PBX.h,f:true}}}
 // alambrado frente a la tribuna principal, carteles de frenado, puestos de banderilleros y publicidad
 for(const s of[-1,1]){const B=BR[s>0?0:1],ok=i=>(i<Math.round(80/ds)||i>N-Math.round(80/ds))&&B.O[i]&&B.T[i]>1.7&&!inPitX(i,s);vwall(s,B.en(1.2),isF?4:3.4,fM,ok,FENU,1).castShadow=false}
 // postes cada 4 m, caño superior y cable del medio de los alambrados: sin ellos, de lejos, la malla parecía un vidrio. Todo en una sola malla
 if(fpo.length){const P=[],M=[],q=(a,b,c,d,u,v)=>{P.push(...a,...b,...c,...a,...c,...d);for(let i=0;i<6;i++)M.push(u,.3,v)};
  for(const[ax,ya,az,bx,yb,bz,h,ox,oz,p]of fpo){const l=Math.hypot(bx-ax,bz-az)||1,ux=(bx-ax)/l*.045,uz=(bz-az)/l*.045,vx=ox*.045,vz=oz*.045,x0=ax+ox*.07,z0=az+oz*.07,x1=bx+ox*.07,z1=bz+oz*.07;
   const cv=rejV&&h>2.7?rejV:null;for(const[y,e]of[[h,cv?.014:.03],[h*.5,.012]])q([x0,ya+y-e,z0],[x1,yb+y-e,z1],[x1,yb+y+e,z1],[x0,ya+y+e,z0],-ox,-oz);
   if(cv){const[d,u]=cv[2],a=x0-ox*d,b=z0-oz*d,c=x1-ox*d,f=z1-oz*d;q([a,ya+h+u-.026,b],[c,yb+h+u-.026,f],[c,yb+h+u+.026,f],[a,ya+h+u+.026,b],-ox,-oz);
    if(p)for(let k=0;k<2;k++){const[d0,u0]=cv[k],[d1,u1]=cv[k+1],X0=x0-ox*d0,Z0=z0-oz*d0,X1=x0-ox*d1,Z1=z0-oz*d1;q([X0-ux,ya+h+u0,Z0-uz],[X0+ux,ya+h+u0,Z0+uz],[X1+ux,ya+h+u1,Z1+uz],[X1-ux,ya+h+u1,Z1-uz],-ox,-oz);q([X0,ya+h+u0-.05,Z0],[X0,ya+h+u0+.05,Z0],[X1,ya+h+u1+.05,Z1],[X1,ya+h+u1-.05,Z1],-ux*22,-uz*22)}}
   if(p){q([x0-ux,ya,z0-uz],[x0+ux,ya,z0+uz],[x0+ux,ya+h,z0+uz],[x0-ux,ya+h,z0-uz],-ox,-oz);q([x0-vx,ya,z0-vz],[x0+vx,ya,z0+vz],[x0+vx,ya+h,z0+vz],[x0-vx,ya+h,z0-vz],-ux*22,-uz*22)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(M,3));mesh(g,lam(0xa8adb3,{side:THREE.DoubleSide}),false,true).userData.rj=1}
 if(isF){const bG=G('brdG',()=>new THREE.BoxGeometry(1.3,1.3,.12)),legG=G('brdL',()=>new THREE.BoxGeometry(.1,1.2,.1)),bms={};
  for(const b of brakeZ){const s=-b.s;for(const d of[150,100,50]){const i=(b.i-Math.round((d+40)/ds)+N)%N,o=s*(WV-.3),x=px[i]+nx[i]*o,z=pz[i]+nz[i]*o;if(HB[i]>.1&&RY||near(x,z,20)<WV-1.4||inPitX(i,s))continue;const ey=E3(x,z);
   const tm=bms[d]||(bms[d]=lam(0xffffff,{map:boardTex(String(d))}));const m=mesh(bG,[steel,steel,steel,steel,tm,steel],true,false);m.userData.keep=true;m.position.set(x,ey+1.75,z);m.rotation.y=Math.atan2(tx[i],tz[i])+Math.PI;
   const lg=mesh(legG,steel,false,false);lg.userData.keep=true;lg.position.set(x,ey+.5,z);apy(x,z,0,0,0,.06,.28,.6,surf(i,o))}}
  const cj=(w,h,d,x,y,z,c)=>[new THREE.BoxGeometry(w,h,d).translate(x,y,z),c],mpG=G('mpost',()=>merge([cj(2.2,1.15,2,0,-.625,0,0xd9691c),cj(2.22,.16,2.02,0,-.02,0,0xe9e9e6),cj(1.9,1.02,1.7,0,.5,0,0x14181d),...[-1,1].flatMap(a=>[-1,1].map(b=>cj(.12,1.05,.12,a*1.03,.52,b*.93,0xe9e9e6))),cj(2.6,.14,2.4,0,1.1,0,0xe9e9e6)])),mpM=lam(0xffffff,{vertexColors:true});for(let i=Math.round(120/ds);i<N;i+=Math.round(330/ds)){const s=(i/Math.round(330/ds)|0)%2?1:-1,o=s*(WV+3.2),x=px[i]+nx[i]*o,z=pz[i]+nz[i]*o;if(HB[i]>.1&&RY||near(x,z,30)<WV+1.5||inPitX(i,s))continue;const m=mesh(mpG,mpM,true,false);m.userData.keep=true;m.position.set(x,E3(x,z)+1.12,z);m.rotation.y=Math.atan2(tx[i],tz[i]);apy(x,z,m.rotation.y,1.08,.98,0,.8,.7)}}
 const adG=new THREE.BoxGeometry(isF?8:6,isF?1.4:1.1,.18),adL=ads(),adK=adL.map(tex=>lam(0xffffff,{map:tex}));let ac=0;
 for(let i=Math.round(40/ds);i<N;i+=Math.round((isF?60:34)/ds)){if(Math.abs(kx[i])>kth[0]*.6)continue;const s=(ac%2?1:-1);if(inPitX(i,s))continue;const o=s*(WV+1.7),x=px[i]+nx[i]*o,z=pz[i]+nz[i]*o;if(HB[i]>.1&&RY||near(x,z,20)<WV+1||pdk&&Math.hypot(x-pdk[0],z-pdk[1])<15)continue;const rb=RL?relBase(E3,x,z,Math.atan2(-nx[i]*s,-nz[i]*s),isF?8:6,.2):null,am=adK[ac++%adL.length];const b=mesh(adG,[steel,steel,steel,steel,am,am],true,false);b.position.set(x,(isF?1.25:1.05)+(rb?rb.y:0),z);
   b.rotation.y=Math.atan2(-nx[i]*s,-nz[i]*s);if(rb&&Math.abs(rb.m)>.004){b.rotation.order='YXZ';b.rotation.z=Math.atan(rb.m)}for(const e of[-2.6,2.6]){const lg2=mesh(G('adleg',()=>new THREE.BoxGeometry(.12,.7,.12)),steel,false,false);lg2.userData.keep=true;lg2.position.set(x+tx[i]*e,.25+E3(x+tx[i]*e,z+tz[i]*e),z+tz[i]*e);apy(x+tx[i]*e,z+tz[i]*e,0,0,0,.07,.32,.65)}apy(x,z,b.rotation.y,isF?3.7:2.7,.02,0,.7,.38)}
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sv=V(1,1,1),pv=V(0,0,0);
 const freeAt=(x,z,r)=>{for(const e of excl)if(Math.hypot(x-e[0],z-e[1])<e[2])return false;return near(x,z,r+8)>=r};
 // vegetación: la mayor parte cerca de la pista, donde se ve
 const pine=G('pine',()=>merge([[cyl(.16,.24,1.6,6).translate(0,.8,0),0x6b4a2e],[cone(1.9,3.1,7).translate(0,2.5,0),0x2e6b3a],[cone(1.5,2.6,7).translate(0,3.8,0),0x337741],[cone(1,2.1,7).translate(0,4.9,0),0x3a8447]]));
 const broad=G('broad',()=>merge([[cyl(.2,.3,2.3,6).translate(0,1.15,0),0x6b4a2e],[ico(1.7).translate(0,3.3,0),0x4c8a38],[ico(1.3).translate(1.1,2.8,.4),0x58973f],[ico(1.25).translate(-.95,3,-.35),0x478334],[ico(1.05).translate(.1,4.3,.2),0x5aa043]]));
 const palm=G('palm',()=>{const p=[[cyl(.14,.22,5,6).translate(0,2.5,0),0x8a6a45]];for(let i=0;i<6;i++){const f=new THREE.BoxGeometry(.5,.06,2.6).translate(0,0,1.3).rotateX(.35).rotateY(i*Math.PI/3).translate(0,5,0);p.push([f,0x3f8a3c])}return merge(p)});
 const shrub=G('shrub',()=>merge([[ico(1,1).scale(1.3,.7,1.2).translate(0,.4,0),0x8a8a4e],[ico(.7,1).scale(1,.7,1).translate(.9,.3,.3),0x7d7a44]]));
 const cypress=G('cypress',()=>merge([[cyl(.12,.16,.8,6).translate(0,.4,0),0x5a4028],[ico(1,1).scale(.75,3.6,.75).translate(0,3.6,0),0x2c5a34]]));
 const poplar=G('poplar',()=>merge([[cyl(.14,.2,1.6,6).translate(0,.8,0),0x6b5a3e],[ico(1,1).scale(1.1,3.4,1.1).translate(0,4.6,0),0x5d9a43]]));
 const TG={pine,broad,palm,shrub,cypress,poplar},treeM=lam(0xffffff,{vertexColors:true});treeM.userData.moj=.42;
 const nTree=Math.round(T.tree*(E.dense||1)*(night?.5:1)*([1.25,1,.8,.55][S.set.q]??1)),spread=isF?260:100;
 const spot=()=>{if(rr()<.75){const i=rr()*N|0,s=rr()<.5?1:-1,o=s*(WV+6+Math.pow(rr(),1.6)*(isF?200:70));return[px[i]+nx[i]*o,pz[i]+nz[i]*o]}return[minx-spread+rr()*(maxx-minx+2*spread),minz-spread+rr()*(maxz-minz+2*spread)]};
 const[tiM,tiD]=RQ?treeMats():[null,null];if(!hz)for(const[gk,share]of E.tr){const cA=RQ&&window.cineArb&&cineArb(gk),n=Math.round(nTree*share),im=new THREE.InstancedMesh(cA?cA.g:RQ?treeImpGeo(gk):TG[gk],cA?cA.m:RQ?tiM:treeM,n);if(RQ)im.customDepthMaterial=cA?cA.d:tiD;im.userData.keep=true;let c=0;for(let a=0;a<n*8&&c<n;a++){const[x,z]=spot();if(!freeAt(x,z,W/2+RUN+7))continue;const s=.75+rr()*.7;q.setFromAxisAngle(UP,rr()*6.3);im.setMatrixAt(c,m4.compose(pv.set(x,-.08,z),q,sv.set(s,s*(0.9+rr()*.3),s)));apy(x,z,0,0,0,.1*s,(gk==='shrub'?1.5:gk==='cypress'?1.2:1.9)*s,.62);im.setColorAt(c,new THREE.Color().setScalar(.82+rr()*.3));c++}im.count=c;im.castShadow=true;im.receiveShadow=!cA;im.userData.nl=1;grp.add(im)}
 // noche: torres de iluminación (mástil, cabezal con paneles LED orientado a la pista y su destello) y una máscara en planta
 // de la zona iluminada que oscurece el pasto, los cerros y los árboles lejos de la pista
 let focos=null,focR=null;if(night||E.crep){const hp=[],lp=[],gp=[],mp=[],ph=isF?22:13,hw=isF?3.6:2.4,hh=isF?1.5:1,mo=isF?5:3,lo2=WV+mo,step=Math.round((isF?(night?26:44):26)/ds),eu=new THREE.Euler(0,0,0,'YXZ');
   const put=(arr,g,c,x,y,z,yaw,pit)=>{eu.set(pit,yaw,0);q.setFromEuler(eu);arr.push([g.clone().applyMatrix4(m4.compose(pv.set(x,y,z),q,sv.set(1,1,1))),c])};
   const poleG=new THREE.CylinderGeometry(isF?.17:.12,isF?.32:.2,ph,6,1,true),frG=new THREE.BoxGeometry(hw,hh,.28),lmG=new THREE.BoxGeometry(hw-.3,hh-.24,.08),armG=new THREE.BoxGeometry(.14,.14,1.3);
   const co=fL?focCollar({F:cfF,N,ds,H,BR,lado:fL,ok:(i,s)=>BR[s>0?0:1].O[i]&&!enTu(i)&&HB[i]<=.5&&!(s===pitS&&inPitX(i,s)),grp,mesh,lam,alt:(x,z,h)=>Math.min(h,E3(x,z)+.1)}):null;if(co){focR=co.gp;gp.push(...co.gp);mp.push(...co.mp);lonaArma({N,ds,H,BR,ok:(i,s)=>BR[s>0?0:1].O[i]&&!lonaTrib(trbL,px[i],pz[i],nx[i]*s,nz[i]*s)&&!enTu(i)&&HB[i]<=.5&&!(s===pitS&&inPitX(i,s)),luz:luzS,mesh,lam,r:rng(T.id.length*77+5)})}
   for(let i0=0;i0<N&&!co;i0+=step){const s=(i0/step|0)%2?1:-1,o=s*lo2;let i=i0;if(pdk)for(let k=0;k<30&&Math.hypot(px[i]+nx[i]*o-pdk[0],pz[i]+nz[i]*o-pdk[1])<11;k++)i=(i+1)%N;const x=px[i]+nx[i]*o,z=pz[i]+nz[i]*o;if(HB[i]>.1&&RY||near(x,z,lo2+6)<lo2-2||(isF&&inPitX(i,s)))continue;
     const yaw=Math.atan2(-s*nx[i],-s*nz[i]),fx=Math.sin(yaw),fz=Math.cos(yaw),ey=E3(x,z),hx=x+fx*.65,hz=z+fz*.65,hy=ey+ph-.2;
     put(hp,poleG,0x50545c,x,ey+ph/2-.1,z,0,0);apy(x,z,0,0,0,.28,.5,.6);put(hp,armG,0x50545c,x+fx*.35,ey+ph-.5,z+fz*.35,yaw,0);put(hp,frG,0x2c2f35,hx,hy,hz,yaw,.62);
     put(lp,lmG,0xffffff,hx+fx*.1,hy-.09,hz+fz*.1,yaw,.62);gp.push(hx+fx*.35,hy-.3,hz+fz*.35);mp.push([px[i]+nx[i]*s*W*.25,pz[i]+nz[i]*s*W*.25])}
   if(hp.length||co){if(hp.length){const a=mesh(merge(hp),std(0xffffff,.55,.6,{vertexColors:true}),true,false);a.userData.keep=true;
     const b=mesh(mergeGeos(lp.map(l=>l[0].index?l[0].toNonIndexed():l[0])),new THREE.MeshBasicMaterial({map:texLed,color:0xffffff,toneMapped:false}),false,false);b.userData.keep=true}
     const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));
     const pts=new THREE.Points(pg,new THREE.PointsMaterial({map:texFlood,size:co?6.5:isF?13:7,sizeAttenuation:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,color:C(0xfff6ea)}));pts.userData.keep=true;/* cada 4 m se funden en una mancha blanca: en el agua van las franjas de cliFocos */pts.userData.sinEspejo=!!co;grp.add(pts);focos=co?co.fo:gp}
   // máscara de luz: banda a lo largo de la pista con caída suave + charcos bajo cada torre
   if(night){const MG=140,ww=maxx-minx+2*MG,hh2=maxz-minz+2*MG,mpp=Math.max(ww,hh2)/1024,cw=Math.ceil(ww/mpp),ch=Math.ceil(hh2/mpp),cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
   const g=cv.getContext('2d'),X=x=>(x-minx+MG)/mpp,Z=z=>(z-minz+MG)/mpp;g.fillStyle='#000';g.fillRect(0,0,cw,ch);g.globalCompositeOperation='lighter';g.lineJoin=g.lineCap='round';
   for(const[wd,al]of[[W+2*RUN+(isF?110:56),.10],[W+2*RUN+(isF?62:32),.24],[W+2*RUN+(isF?32:16),.46]]/* los focos de una carrera de noche cubren la pista, las banquinas y hasta la barrera; de ahí para afuera cae rápido */){g.strokeStyle=`rgba(255,255,255,${al})`;g.lineWidth=wd/mpp;g.beginPath();for(let i=0;i<=N;i+=2){const j=i%N;i?g.lineTo(X(px[j]),Z(pz[j])):g.moveTo(X(px[j]),Z(pz[j]))}g.closePath();g.stroke()}
   const pr=(isF?80:40)/mpp;for(const[x,z]of mp){const r=g.createRadialGradient(X(x),Z(z),0,X(x),Z(z),pr);r.addColorStop(0,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(X(x)-pr,Z(z)-pr,pr*2,pr*2)}
   if(NLU.uNL.value)NLU.uNL.value.dispose();const mt=new THREE.CanvasTexture(cv);mt.flipY=false;mt.minFilter=mt.magFilter=THREE.LinearFilter;mt.generateMipmaps=false;NLU.uNL.value=mt;NLU.uNLb.value.set(minx-MG,minz-MG,1/(cw*mpp),1/(ch*mpp))}}
 NLU.uNLo.value=night?1:0;
 /* las estrellas sueltas se sacaron: el cielo de noche es una foto con nubes, y con la pista iluminada no se ven */
 if(T.lm)landmarks(T,{grp,mesh,lam,std,px,pz,nx,nz,tx,tz,N,ds,W,WV,near,minx,maxx,minz,maxz,rr,night,excl,cx0,cz0,hz:hz?HOR.d[T.id].h:null,E:E3,H,crep:E.crep});
 const oe={RL,T,E,night,isF,near,excl,W,RUN,WV,grp,lam,ug,TG,treeM,apy,TU,P:{px,pz,nx,nz,tx,tz,H,N,ds,lo:los}};if(hz)horArma(oe);if(TU&&!oe.tm)tunArma(oe);
 // la máscara nocturna afecta solo a lo que está lejos de la pista
 for(const o of grp.children)if(o.userData.nl)nlPatch(o.material);
 let apo=null;if(mP.length)grp.add(APY.muro(mP,mK));if(AP.length)grp.add(apo=APY.fijo(AP));
 if(typeof hinCierra==='function')hinCierra(mesh,gente,LUGH[T.id],px,pz,T);
 fundir(grp,lineMesh);
 scene.add(grp);
 // karting: lado y línea donde se asoman los mecánicos a festejar, atrás de las cubiertas y apenas pasada la meta (festejo.js)
 const fes=(()=>{if(isF)return null;const o=WV+.6,A=[];for(const s of sP?[sP,-sP]:[1,-1]){let k=0,l=0,a=null;for(let b=2;b<=10;b++){const i=((Math.round(b/ds)%N)+N)%N,x=px[i]+nx[i]*s*o,z=pz[i]+nz[i]*s*o;if(wallOK(i,s,WV+1.1)&&HB[i]<.1)k++;if(!a)a=[x,z];l=Math.hypot(x-a[0],z-a[1])}if(k===9)A.push({s,o,l})}
  // si de un lado la barrera va por adentro de una curva cerrada, queda chico: se usa el más largo
  return A.find(a=>a.l>6)||A.sort((a,b)=>b.l-a.l)[0]||null})();
 trk={ti,tod,hz,tun:TU,night,crep:!!E.crep,oc:!!oc&&!night,focos,focR,fes,apo,uq:UQ,qk:trkQK(),T,N,ds,L,W,H,HB,SL,rel:!!RL,rl:RL,E:E3,grad:RL?RL.grad:()=>[0,0],surf,pit:pitS?Object.assign(pPL,{o:pitO,n:pitA,nf:pitN,wo:pwo,en:pEN,ex:pEX,road:pRoad,sep:pSep}):null,wall:W/2+RUN,/* con relieve, la pared de cada lado (+ y -) por estación */wr:BR.map(b=>b.wr),brl:BR,/* dónde hay cubiertas */tcu:BR.map((B,q)=>B.D.map((d,i)=>!isF||!T.urb&&gravel[i]===(q?-1:1)&&d>kout+.8?1:0)),posts:gSol,bldg:bldI,kin,kout,px,pz,tx,tz,nx,nz,k,kl,lo:los,lx,lz,kerb,esc:EX,group:grp,near,bounds:{minx,maxx,minz,maxz},center:[cx0,cz0],rad,lights:lightMats,kpx,lineMesh,head,drs:dz,stand,vtc:{},brakeZ};
 setGantry(0,false);dsgArma(trk);
}
function inDRS(i){const[a,b]=trk.drs;return a<=b?i>=a&&i<=b:i>=a||i<=b}
// velocidad objetivo por punto de la línea para una configuración de auto
// tope del perfil: un poco más que la punta con rebufo y DRS juntos (1,09 × 1,055), para que la frenada se calcule desde la velocidad a la que se llega de verdad
const VTOP=1.16;
function vtFor(st,bf=.8){const key=st.ci+'|'+st.vmax.toFixed(2)+'|'+st.lat.toFixed(2)+'|'+st.brk.toFixed(2)+'|'+(st.df*1e5|0)+'|'+(st.dfb===undefined?st.df*1e5|0:st.dfb*1e5|0)+'|'+bf;if(trk.vtc[key])return trk.vtc[key];
 const N=trk.N,ds=trk.ds,kl=trk.kl,v=new Float32Array(N);for(let i=0;i<N;i++){const k=Math.abs(kl[i]);v[i]=k<=st.df+1e-5?st.vmax*VTOP:Math.min(st.vmax*VTOP,Math.sqrt(st.lat/(k-st.df)))}
 for(let p=0;p<2;p++)for(let i=N-1;i>=0;i--){const n=v[(i+1)%N];v[i]=Math.min(v[i],Math.sqrt(n*n+2*brkOf(st,n)*bf*ds))}return trk.vtc[key]=v}
function paintLine(st){const vt=vtFor(st),N=trk.N,col=trk.lineMesh.geometry.attributes.color,r=C(0xff3b24),w=C(0xffffff);
 for(let i=0;i<N;i++){const k=Math.abs(trk.kl[i]),vr=k<=st.df?st.vmax:Math.sqrt(st.lat/Math.max(1e-6,k-st.df)),b=vt[i]<Math.min(vr,st.vmax)-1.2&&vt[(i+3)%N]<vt[i],c=b?r:w;for(let j=0;j<6;j++)col.setXYZ(i*6+j,c.r,c.g,c.b)}col.needsUpdate=true}
function setGantry(n,green){if(!trk)return;trk.lights.forEach((m,i)=>{m.emissive.copy(green?C(0x2bff6a):(i<n?C(0xff2a14):C(0x000000)));m.emissiveIntensity=green||i<n?3:0})}
function gridPos(slot,t=trk){const T=t.T,row=slot>>1,side=slot%2?-1:1,i=(t.N-Math.round((7+row*T.grid+(slot%2)*T.grid*.37)/t.ds))%t.N;return{i,x:t.px[i]+t.nx[i]*side*T.gx,z:t.pz[i]+t.nz[i]*side*T.gx,h:Math.atan2(t.tx[i],t.tz[i])}}
/* ---------- hitos de cada lugar: rueda gigante, esfera, estadio, hotel sobre la pista, torres y yates ---------- */
/* Une las piezas fijas que comparten material (postes, carteles, gradas, cabinas): de noche había cientos de cajitas sueltas y cada una es un
   pedido de dibujo, que es lo que más trabajo le da al procesador del teléfono. Los grupos grandes se parten en zonas de 320 m para que lo que
   queda fuera de cámara no se dibuje. Todo lo demás de la pista queda marcado como quieto y no se recalcula en cada cuadro */
function fundir(grp,no){grp.updateMatrixWorld(true);const B=new Map(),ids=new Map(),id=m=>{let i=ids.get(m);if(i===undefined)ids.set(m,i=ids.size);return i},AT={position:3,normal:3,uv:2,color:3},n3=new THREE.Matrix3(),v=new THREE.Vector3(),sac=[];
 grp.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.visible||o===no||o.children.length||o.renderOrder||o.customDepthMaterial||o.userData.rj||o.userData.sky)return;
  const g=o.geometry,a=g.attributes,M=[].concat(o.material);if(!a.position||a.position.count>3000||!a.normal||g.morphAttributes.position||Object.keys(a).some(k=>!AT[k]||a[k].itemSize!==AT[k]||a[k].isInterleavedBufferAttribute))return;
  if(M.some(m=>m.transparent||m.isShaderMaterial||!m.visible||m.userData.cine||m.vertexColors&&!a.color))return;
  const n=g.index?g.index.count:a.position.count,G=Array.isArray(o.material)?g.groups:[{start:0,count:n,materialIndex:0}];if(!G.length)return;
  for(const q of G){const m=M[q.materialIndex];if(!m)continue;const k=id(m)+(o.castShadow?'s':'')+(o.receiveShadow?'r':'');let L=B.get(k);if(!L)B.set(k,L={m,c:o.castShadow,r:o.receiveShadow,p:[],o:new Set(),n:0});L.p.push([o,q.start,q.count]);L.o.add(o);L.n+=q.count/3}
  sac.push(o)});
 // solo vale la pena si junta algo; una pieza con todas sus caras en grupos de una sola pieza queda como estaba
 const queda=new Set();for(const o of sac){let u=false;for(const L of B.values())if(L.o.has(o)&&L.p.length>1)u=true;if(!u)queda.add(o)}
 for(const L of B.values()){const C=new Map();for(const p of L.p){if(queda.has(p[0]))continue;const e=p[0].matrixWorld.elements,k=L.n>3000?Math.floor(e[12]/320)+','+Math.floor(e[14]/320):'';let c=C.get(k);if(!c)C.set(k,c=[]);c.push(p)}
  for(const c of C.values()){let nv=0;for(const p of c)nv+=p[2];const uv=!!L.m.map||!!L.m.normalMap||!!L.m.roughnessMap,vc=!!L.m.vertexColors,P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=uv?new Float32Array(nv*2):null,K=vc?new Float32Array(nv*3).fill(1):null;let w=0;
   for(const[o,s,n]of c){const g=o.geometry,a=g.attributes,ix=g.index,mw=o.matrixWorld,fl=mw.determinant()<0;n3.getNormalMatrix(mw);
    for(let i=0;i<n;i++){const t=fl?s+i-i%3+[0,2,1][i%3]:s+i,j=ix?ix.getX(t):t;v.fromBufferAttribute(a.position,j).applyMatrix4(mw);P[w*3]=v.x;P[w*3+1]=v.y;P[w*3+2]=v.z;v.fromBufferAttribute(a.normal,j).applyMatrix3(n3).normalize();N[w*3]=v.x;N[w*3+1]=v.y;N[w*3+2]=v.z;
     if(U&&a.uv){U[w*2]=a.uv.getX(j);U[w*2+1]=a.uv.getY(j)}if(K&&a.color){K[w*3]=a.color.getX(j);K[w*3+1]=a.color.getY(j);K[w*3+2]=a.color.getZ(j)}w++}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));if(U)g.setAttribute('uv',new THREE.BufferAttribute(U,2));if(K)g.setAttribute('color',new THREE.BufferAttribute(K,3));
   const o=new THREE.Mesh(g,L.m);o.castShadow=L.c;o.receiveShadow=L.r;o.name='junta';grp.add(o)}}
 for(const o of sac)if(!queda.has(o)){o.parent.remove(o);if(!o.userData.keep)o.geometry.dispose()}
 grp.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})}
/* ruedas gigantes con sus medidas reales, en metros: r radio del aro, h alto del eje, g giro del plano, n cabinas y c su forma (0 cápsula, 1 esfera, 2 góndola colgada),
   s mitad de la separación entre los dos aros (0: aro único), e grosor del caño, b y m radio y lugar de las mazas, v luz de noche,
   p apoyos (pie en x, z arriba, z abajo, radio), t tensores o puntal, hasta el suelo o hasta el techo que tengan debajo */
const RUEDA={singapur:{r:75,h:90,g:Math.atan2(-.6154,-.7882),n:28,c:0,s:1.5,e:.42,b:2.6,m:5,v:0xa66bff,p:[0,12.5,12.5,1.42],t:[[44,-1,50],[-44,-1,50],[35,-2,-40],[-44,6,-50]]},
 vegas:{r:79.2,h:88.4,g:Math.PI/2,n:28,c:1,s:0,e:1.05,b:3.2,m:4.6,v:0xff5cb0,p:[38,8,8,1.4],t:[[0,-3,44]]},
 suzuka:{r:22,h:26,g:-.868,n:32,c:2,s:1.15,e:.17,b:1.3,m:2.2,v:0x9fd8ff,p:[11.5,3.1,6,.4]}};
/* tres torres con forma de llama: nivel del suelo, alto, qué esquina lleva la punta y su planta real (x, z) */
const LLAMAS=[[101.4,181.8,10,-1163.8,1059.6,-1171.2,1048.6,-1182.5,1054,-1188.4,1056.5,-1194.6,1058.1,-1207.7,1060.5,-1206.1,1074.7,-1199.5,1091.1,-1190.8,1102.4,-1182,1109.9,-1166.9,1115.6,-1159.3,1102.3,-1157.3,1091.5,-1158,1076.5],
 [104.2,164.6,6,-1241.4,990.3,-1237.2,974.2,-1254.5,973,-1272.1,975.5,-1285.7,979.9,-1295.7,985.7,-1306.1,997.9,-1296.1,1009.5,-1286.5,1014.9,-1271.9,1019.2,-1254,1019.4,-1241,1016,-1242.5,1003.7,-1242.9,997.3],
 [93.8,160.8,2,-1183.6,904.2,-1188.5,893.8,-1199.8,883.2,-1203.2,884.8,-1212.2,891.2,-1218.6,900.1,-1224.3,914.1,-1226.2,931.8,-1224.1,945,-1211.6,944.7,-1205.1,944.9,-1198.9,946,-1190.2,948.3,-1186,949.3,-1181.4,935.8,-1180.7,923.2,-1180.4,918.1]];
/* fachadas de torres lejanas: 0 vidrio con sus pisos, 1 la misma encendida como fuego, 2 frente de hotel (8 ventanas por 16 pisos), 3 sus luces de noche */
const torTex=k=>ctex(k<2?64:128,k<2?512:256,(g,w,h)=>{const r=rng(k<2?5:7);
 if(k===0){const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#b9cdd6');q.addColorStop(.45,'#839fac');q.addColorStop(1,'#5b7581');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<40;i++){const y=i*h/40;g.fillStyle='rgba(18,34,44,.42)';g.fillRect(0,y,w,4);g.fillStyle='rgba(226,240,246,.30)';g.fillRect(0,y+4,w,2)}g.fillStyle='rgba(20,36,46,.30)';for(let i=0;i<4;i++)g.fillRect(i*w/4,0,1.6,h)}
 else if(k===1){const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#ffd76a');q.addColorStop(.35,'#ff9a26');q.addColorStop(.72,'#f2491a');q.addColorStop(1,'#a81f10');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<16;i++){const x=(i+.5)*w/16,a=h*(.25+.6*r()),q2=g.createLinearGradient(0,h-a,0,h);q2.addColorStop(0,'rgba(255,214,110,0)');q2.addColorStop(.5,'rgba(255,190,80,.55)');q2.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=q2;g.beginPath();g.moveTo(x-4,h);g.quadraticCurveTo(x-5,h-a*.5,x,h-a);g.quadraticCurveTo(x+5,h-a*.5,x+4,h);g.fill()}g.fillStyle='rgba(24,4,2,.55)';for(let i=0;i<40;i++)g.fillRect(0,i*h/40,w,3.4)}
 else{const W=w/8,H=h/16;g.fillStyle=k===2?'#5f7886':'#000';g.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=0;x<8;x++){const v=r();if(k===2){g.fillStyle=`rgba(${v<.5?'20,34,44':'214,232,240'},${.02+.09*Math.abs(v-.5)})`;g.fillRect(x*W,y*H,W,H);if(!x){g.fillStyle='#b3bec4';g.fillRect(0,y*H,w,3.4);g.fillStyle='rgba(16,28,36,.35)';g.fillRect(0,y*H+3.6,w,1.6)}if(y===15){g.fillStyle='rgba(206,218,224,.55)';g.fillRect(x*W,0,1.3,h)}}else if(v<.52){g.fillStyle=v<.12?'#ffe9c4':v<.3?'#d9a45e':v<.42?'#7d5c38':'#40464f';g.fillRect(x*W+2,y*H+4,W-4,H-6)}}}},true);
function landmarks(T,o){const{grp,mesh,lam,std,px,pz,nx,nz,tx,tz,N,W,WV,near,night,excl,hz,E}=o,v2=!!(hz&&hz.v>1),isF=T.type==='f',real=t=>hz&&hz.lm&&hz.lm[t];
 const at=(f,s,off)=>{const i=Math.round(f*N)%N;return{i,x:px[i]+nx[i]*s*off,z:pz[i]+nz[i]*s*off,h:Math.atan2(tx[i],tz[i])}};
 const glow=(c,i=1.4)=>new THREE.MeshStandardMaterial({color:C(0x111111),emissive:C(c),emissiveIntensity:night?i:i*.35,roughness:.5});
 const V3=(x,y,z)=>new THREE.Vector3(x,y,z),vara=(A,a,b,r,k,n=6,r2=r)=>{const d=V3().subVectors(b,a),l=d.length(),q=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize());A.push([new THREE.CylinderGeometry(r2,r,l,n,1,true).applyMatrix4(new THREE.Matrix4().compose(V3().addVectors(a,b).multiplyScalar(.5),q,V3(1,1,1))),k])};
 const qh=S.set.q<3&&HOR.d[T.id]&&HOR.d[T.id].e?HOR.d[T.id].e.h.quita||[]:[];/* con los datos cercanos, estos lugares ya vienen modelados */
 for(const[t,f,s,off]of T.lm){if(qh.includes(t))continue;const g=new THREE.Group();grp.add(g);
  if(t==='rueda'){const w=RUEDA[T.id],re=real(t),p=at(f,s||1,off||150);if(!w)continue;if(re){p.x=re[0];p.z=re[1]}else if(near(p.x,p.z,90)<60)continue;
   g.position.set(p.x,re?re[2]:0,p.z);g.rotation.y=re?w.g:p.h+Math.PI/2;const B=[],LZ=[],cb=[],{r,h,n,s:se,e}=w,lz=night?LZ:B,nr=w.c===2?32:56,bl=night?0x8d939c:0xeef0f1;
   for(const z of se?[-se,se]:[0])lz.push([new THREE.TorusGeometry(r,e,se?4:6,96).applyMatrix4(new THREE.Matrix4().makeTranslation(0,h,z)),night?w.v:bl]);
   for(let k=0;k<nr;k++){const a=(k+.5)/nr*Math.PI*2,c=Math.cos(a),q=Math.sin(a);if(se)vara(B,V3(c*r,h+q*r,-se),V3(c*r,h+q*r,se),e*.6,bl,3);for(const z of[-1,1])cb.push(c*(r-e),h+q*(r-e),z*se,c*w.b,h+q*w.b,z*w.m)}
   for(let k=0;k<n;k++){const a=k/n*Math.PI*2,c=Math.cos(a),q=Math.sin(a),M=new THREE.Matrix4();if(w.c===0)lz.push([new THREE.LatheGeometry([[0,-3.4],[1.35,-3.2],[2,-2.2],[2,2.2],[1.35,3.2],[0,3.4]].map(v=>new THREE.Vector2(...v)),8).rotateX(Math.PI/2).applyMatrix4(M.makeTranslation(c*(r+2.9),h+q*(r+2.9),0)),night?0x8fa9b8:0x55747b]);
    else if(w.c===1)lz.push([new THREE.IcosahedronGeometry(3.35,1).applyMatrix4(M.makeTranslation(c*(r+4.6),h+q*(r+4.6),0)),night?0xa9bccb:0x5c717d]);
    else{const k4=[0xe23a2a,0xf0bc2a,0x2f62c9,0xeceef0][k%4];lz.push([new THREE.BoxGeometry(1.8,1.75,1.7).applyMatrix4(M.makeTranslation(c*r,h+q*r-1.6,0)),k4]);lz.push([new THREE.CylinderGeometry(.35,1.35,.6,4,1).rotateY(Math.PI/4).applyMatrix4(M.makeTranslation(c*r,h+q*r-.45,0)),k4])}}
   // eje, mazas y apoyos: dos columnas, cuatro patas inclinadas o dos caballetes, según la rueda
   const[dx,z0,z1,rp]=w.p;vara(B,V3(0,h,-z0-1),V3(0,h,z0+1),w.b*.55,bl,10);for(const z of[-1,1]){const d=new THREE.CylinderGeometry(w.b,w.b,.7,18).rotateX(Math.PI/2);d.translate(0,h,z*w.m);B.push([d,bl]);for(const x of dx?[-1,1]:[1])vara(B,V3(x*dx,-3,z*z1),V3(0,h+(dx?0:1.5),z*z0),rp,bl,10,rp*.92)}
   if(w.t)for(const[x,y,z]of w.t)if(w.c===1)vara(B,V3(x,y,z),V3(0,h-3,z0),rp*.9,bl,8);else cb.push(x,y,z,0,h,Math.sign(z)*z0);
   g.add(new THREE.Mesh(merge(B),lam(0xffffff,{vertexColors:true})));if(LZ.length)g.add(new THREE.Mesh(merge(LZ),Object.assign(new THREE.MeshBasicMaterial({vertexColors:true}),{defines:{LUZLEJ:''}})));
   const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(cb,3));g.add(new THREE.LineSegments(lg,Object.assign(new THREE.LineBasicMaterial({color:C(night?w.v:0xd9dde0),transparent:true,opacity:night?.30:.42,depthWrite:false}),{defines:night?{LUZLEJ:''}:{}})));
   excl.push([p.x,p.z,r*.8])}
  else if(t==='esfera'){const re=real(t);if(!re)continue;const h={x:re[0],z:re[1],r:near(re[0],re[1],400)};if(h.r<60)continue;const R2=Math.min(78.5,h.r-30);/* 157 m de ancho y 112 de alto: la base queda cortada por el suelo */g.position.set(h.x,v2?re[2]:0,h.z);
   HIT.n.value=night?1:0;HIT.e=new THREE.Vector3(h.x,(v2?re[2]:0)+R2*.427,h.z);const sp=new THREE.Mesh(new THREE.SphereGeometry(R2,S.set.q>1?56:96,S.set.q>1?36:64),hitEsfera());sp.userData.keep=true;sp.position.y=R2*.427;sp.castShadow=true;g.add(sp);excl.push([h.x,h.z,R2+10])}
  else if(t==='estadio'){const re=real(t);if(!re)continue;const h={x:re[0],z:re[1],r:near(re[0],re[1],400)};if(h.r<70)continue;const R2=Math.min(130,h.r-25);g.position.set(h.x,v2?re[2]:0,h.z);g.scale.set(1,1,.72);
   const bowl=new THREE.Mesh(new THREE.CylinderGeometry(R2,R2*.86,26,48,1,true),lam(0xffffff,{map:(()=>{const q=hotTex(4);q.repeat.set(24,1);return q})(),side:THREE.DoubleSide}));bowl.position.y=13;bowl.castShadow=true;g.add(bowl);
   const seat=new THREE.Mesh(new THREE.CylinderGeometry(R2*.84,R2*.5,22,48,1,true),lam(0x1e8a8a,{side:THREE.DoubleSide}));seat.position.y=12;g.add(seat);
   const roof=new THREE.Mesh(new THREE.RingGeometry(R2*.62,R2*1.04,48),lam(0xf2f3f4,{side:THREE.DoubleSide,emissive:C(night?0x26282b:0x5c6064)}));roof.rotation.x=-Math.PI/2;roof.position.y=31;g.add(roof);
   const fld=new THREE.Mesh(new THREE.PlaneGeometry(R2*.9,R2*.5),lam(0x3f9a46));fld.rotation.x=-Math.PI/2;fld.position.y=1.1;g.add(fld);
   for(let k=0;k<8;k++){const a=k/8*Math.PI*2,m=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,40,6),lam(0xeceef0));m.position.set(Math.cos(a)*R2*1.02,20,Math.sin(a)*R2*1.02);g.add(m)}excl.push([h.x,h.z,R2+12])}
  else if(t==='hotel'){hitHotel(Object.assign({g,p:at(f,1,0),vara,merge,mergeGeos},o));}/* hitos.js */
  else if(t==='llamas'){const P=[],U=[],I=[],H=[0,.07,.16,.27,.38,.49,.6,.7,.79,.87,.93,.97,1];excl.push([-1215,1000,150]);
   for(const[y0,h,kp,...q]of LLAMAS){const n=q.length/2,px0=q[kp*2],pz0=q[kp*2+1],L=[0];let cx=0,cz=0;for(let i=0;i<n;i++){const j=(i+1)%n;cx+=q[i*2]/n;cz+=q[i*2+1]/n;L.push(L[i]+Math.hypot(q[j*2]-q[i*2],q[j*2+1]-q[i*2+1]))}const b=P.length/3;
    // la punta queda arriba de la esquina afilada; el resto de la planta se va cerrando hacia ella con una curva de llama
    H.forEach((v,m)=>{const e=Math.sqrt(Math.max(0,1-v**2.3))*(1+.07*Math.sin(Math.PI*Math.min(1,v/.62))),d=.13*v*v;for(let i=0;i<=n;i++){const k=i%n;P.push(px0+(cx-px0)*d+(q[k*2]-px0)*e,m?y0+h*v:y0-14,pz0+(cz-pz0)*d+(q[k*2+1]-pz0)*e);U.push(L[i]/L[n]*4,v);if(m&&i<n){const a=b+(m-1)*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}}})}
   const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));ge.setIndex(I);ge.computeVertexNormals();
   const tx=torTex(night?1:0);g.add(new THREE.Mesh(ge,night?new THREE.MeshBasicMaterial({map:tx}):std(0xffffff,.22,.45,{map:tx})))}
  // hotel de tres torres con la terraza en forma de barco: cada torre son dos hojas que se apoyan una en la otra, como naipes
  else if(t==='terraza'){const P=[],U=[],I=[],B=[],cara=(a,b,c,d,L,y0,y1)=>{const q=P.length/3;P.push(...a,...b,...c,...d);U.push(0,y0/56,L/24,y0/56,L/24,y1/56,0,y1/56);I.push(q,q+1,q+2,q,q+2,q+3)},ME=night?0x3c444c:0xc9ced1,Y=[0,12,26,42,58,75];
   for(const[y0,ax,az,bx,bz,D]of[[3.6,209.7,893.8,243.1,846.1,52],[5.8,268.4,800.1,294.3,745.3,50.5],[5.9,313.3,705.5,326,661.1,33]]){const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,wx=-uz,wz=ux,V=(u,w,y)=>[ax+ux*u+wx*w,y0+y,az+uz*u+wz*w],e=13,c=D/2,o=y=>(c-e)*(1-(1-Math.min(1,Math.max(0,y)/75))**2),ch=(...p)=>{const v=new THREE.BufferGeometry();v.setAttribute('position',new THREE.Float32BufferAttribute([p[0],p[1],p[2],p[0],p[2],p[3]].flat(),3));B.push([v,ME])};
    for(let i=0;i<Y.length;i++){const a=i?Y[i]:-6,b=Y[i+1]??193,A=o(Y[i]),Z=o(b);
     for(const m of[0,1]){const w=(v)=>m?D-v:v,f=(p,q,r,t2,l,y1,y2)=>m?cara(p,q,r,t2,l,y1,y2):cara(q,p,t2,r,l,y1,y2);/* hoja del lado de la bahía (0) y del lado del mar (1) */
      f(V(0,w(A),a),V(L,w(A),a),V(L,w(Z),b),V(0,w(Z),b),L,a,b);if(b<=75)f(V(L,w(A+e),a),V(0,w(A+e),a),V(0,w(Z+e),b),V(L,w(Z+e),b),L,a,b);
      const h1=[V(L,w(A),a),V(L,w(A+e),a),V(L,w(Z+e),b),V(L,w(Z),b)],h0=[V(0,w(A+e),a),V(0,w(A),a),V(0,w(Z),b),V(0,w(Z+e),b)];if(!m){h1.reverse();h0.reverse()}ch(...h1);ch(...h0)}}}
   const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));ge.setIndex(I);ge.computeVertexNormals();
   g.add(new THREE.Mesh(ge,lam(night?0x3a444e:0xffffff,Object.assign({map:torTex(2)},night?{emissive:C(0xffffff),emissiveMap:torTex(3)}:{}))));
   // terraza: casco de barco de 340 m, con el borde claro y jardines arriba
   const S=[[226.6,922.8,7.7],[226,912.9,18.5],[235.8,898.7,19.8],[256.8,870.8,20],[279.2,836.1,19],[299.1,800.3,19.2],[316,763.2,19.4],[330.3,725,19.3],[341.8,685.6,18.9],[349.7,652,16.7],[353.5,627.7,13.5],[355.3,617.4,9.5],[356.4,611.6,3.9]],R=S.map(([x,z,w],i)=>{const a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;return[[-1,14],[-1,10.5],[-.62,3.5],[-.3,1],[.3,1],[.62,3.5],[1,10.5],[1,14]].map(([k,y])=>[x+nx*w*k,197+y,z+nz*w*k])}),
    tr=(a,b,c,k,l=B)=>{const v=new THREE.BufferGeometry();v.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c],3));l.push([v,k])},LZ=[];
   for(let i=0;i+1<R.length;i++){for(let j=0;j<7;j++){const a=R[i][j],b=R[i+1][j],c=R[i+1][j+1],d=R[i][j+1],K=j===0||j===6?0xe6e8e9:night?0x565c66:0xb9bec2,l=night&&(j===0||j===6)?LZ:B,k=l===LZ?0xb9a6e6:K;tr(a,b,c,k,l);tr(a,c,d,k,l)}const a=R[i][7],b=R[i+1][7],c=R[i+1][0],d=R[i][0];const v=night?0x1e2a1e:0x5d7a52;tr(a,b,c,v);tr(a,c,d,v)}for(const r of[R[0],R[R.length-1].slice().reverse()])for(let j=1;j<7;j++)tr(r[0],r[j],r[j+1],night?0x565c66:0xd4d7d9);
   g.add(new THREE.Mesh(merge(B),lam(0xffffff,{vertexColors:true})));if(LZ.length)g.add(new THREE.Mesh(merge(LZ),new THREE.MeshBasicMaterial({vertexColors:true})));excl.push([227,885,34],[304,783,34],[336,685,30])}
  // arco con forma de luna, parado sobre sus puntas en una isla frente a la costa
  else if(t==='arco'){const P=[],U=[],I=[],n=28,ca=Math.cos(.349),sa=Math.sin(.349),V=(x,y,z)=>[1499+x*ca-z*sa,-2.7+y,-316+x*sa+z*ca],O=i=>{const a=Math.PI*i/n;return[[88*Math.cos(a),i%n?6+160*Math.sin(a)**.92:-6],[45*Math.cos(a),i%n?6+112*Math.sin(a)**.92:-6]]},Q=(a,b,c,d,u)=>{const q=P.length/3;P.push(...a,...b,...c,...d);U.push(...u);I.push(q,q+1,q+2,q,q+2,q+3)};
   for(let i=0;i<n;i++){const[a,b]=O(i),[c,d]=O(i+1);for(const z of[16.5,-16.5]){const p=[a,c,d,b].map(v=>V(v[0],v[1],z)),u=[a,c,d,b].flatMap(v=>[v[0]/24,v[1]/56]);if(z>0)Q(...p,u);else Q(p[3],p[2],p[1],p[0],[u[6],u[7],u[4],u[5],u[2],u[3],u[0],u[1]])}
    Q(V(...c,16.5),V(...a,16.5),V(...a,-16.5),V(...c,-16.5),[0,c[1]/56,0,a[1]/56,1.4,a[1]/56,1.4,c[1]/56]);Q(V(...b,16.5),V(...d,16.5),V(...d,-16.5),V(...b,-16.5),[0,b[1]/56,0,d[1]/56,1.4,d[1]/56,1.4,b[1]/56])}
   const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));ge.setIndex(I);ge.computeVertexNormals();g.add(new THREE.Mesh(ge,lam(night?0x2c343c:0x97a2aa,Object.assign({map:torTex(2)},night?{emissive:C(0xffffff),emissiveMap:torTex(3)}:{}))))}
  // torre blanca de siete pisos junto a la recta (15 m más afuera que la real, porque acá la calle de boxes pasa por ese lugar): bandas claras, vidrio hundido, una esquina redonda, la escalera negra atrás y los marcos rojos de la azotea
  else if(t==='torre'){const cx=99.1,cz=-433.2,y0=E(cx,cz),ca=-.9835,sa=-.181,A=[],G2=[],Q=[[-10,1.3],[-10,-.6],[-9.6,-2],[-8.7,-3.2],[-7.4,-3.9],[10,-7.4],[10,4.4],[7.6,4.4],[7.6,6.8],[-3.5,6.8],[-3.5,1.3]],
    V=(u,w,y)=>[cx+u*ca+w*-sa,y0+y,cz+u*sa+w*ca],tri=(L,k,...p)=>{const v=new THREE.BufferGeometry();v.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));L.push([v,k])},
    enc=(q,d)=>{const n=q.length;let mx=0,mz=0;for(const p of q){mx+=p[0]/n;mz+=p[1]/n}return q.map(p=>{const l=Math.hypot(p[0]-mx,p[1]-mz);return[p[0]-(p[0]-mx)/l*d,p[1]-(p[1]-mz)/l*d]})},
    muro=(L,k,q,a,b)=>{for(let i=0;i<q.length;i++){const p=q[i],r=q[(i+1)%q.length],P=V(p[0],p[1],a),R=V(r[0],r[1],a),S1=V(r[0],r[1],b),T1=V(p[0],p[1],b);tri(L,k,P,S1,R);tri(L,k,P,T1,S1)}},
    losa=(L,k,q,y,up)=>{const sh=THREE.ShapeUtils.triangulateShape(q.map(p=>new THREE.Vector2(p[0],p[1])),[]);for(const[a,b,d]of sh){const p=[a,b,d].map(i=>V(q[i][0],q[i][1],y)),nx2=(p[1][2]-p[0][2])*(p[2][0]-p[0][0])-(p[1][0]-p[0][0])*(p[2][2]-p[0][2]);(nx2*(up?1:-1)>0)?tri(L,k,...p):tri(L,k,p[0],p[2],p[1])}},
    caja=(L,k,u,w,y,a,b,h)=>{const q=[[u-a/2,w-b/2],[u+a/2,w-b/2],[u+a/2,w+b/2],[u-a/2,w+b/2]];muro(L,k,q,y,y+h);losa(L,k,q,y+h,1);losa(L,k,q,y,0)},
    W1=night?0x9a9ea3:0xf1f2f2,NG=night?0x14171a:0x23282d,RJ=night?0x7a1512:0xc9221c,I=enc(Q,.75),H=3.35,n=7;
   muro(A,W1,Q,-3,1.1);losa(A,W1,Q,1.1,1);for(let i=0;i<n;i++){const y=i*H;muro(night&&i%2?G2:A,night?(i%2?0xffd9a0:0x2a323a):0x34414c,I,y+1.1,y+H-.25);losa(A,W1,Q,y+H-.25,0);muro(A,W1,Q,y+H-.25,y+H+1.1);if(i<n-1)losa(A,W1,Q,y+H+1.1,1);
    for(let j=0;j<9;j++){const f=(j+.5)/9;caja(A,W1,-7+f*17,-3.55-f*3.42+.45,y+1.1,.16,.3,H-1.35)}}
   const yt=n*H;losa(A,0xb06a52,I,yt+.25,1);muro(A,W1,I,yt+.2,yt+1.1);
   caja(A,W1,1,1.2,yt+3,11,6.4,.35);for(const[u,w]of[[-4,-1.6],[6,-1.6],[-4,4],[6,4]])caja(A,NG,u,w,yt+.2,.22,.22,2.9);
   for(const[u,w,h]of[[-2.2,4.6,7.2],[4.4,4.6,8.4],[7.6,-3.4,7.2]]){for(const a of[-1.7,1.7])for(const b of[-1.7,1.7]){caja(A,RJ,u+a,w+b,yt+.2,.5,.5,h);caja(A,RJ,u+a,w+b,yt+.2+h,.72,.72,.45)}
    for(const y of[.45,.72,.93])for(const k of[-1.7,1.7]){caja(A,RJ,u+k,w,yt+h*y,.34,3.4,.34);caja(A,RJ,u,w+k,yt+h*y,3.4,.34,.34)}
    for(const k of[-1.7,1.7]){caja(A,0xf0c419,u+k,w,yt+h*.76,.12,2.1,h*.16);caja(A,0xf0c419,u,w+k,yt+h*.76,2.1,.12,h*.16)}}
   for(let i=0;i<n;i++){const y=i*H;caja(A,NG,-6.9,2.6,y+H-.1,6,.95,.12);caja(A,NG,-6.9,4.6,y+H*.5,6,.95,.12);caja(A,NG,-10,3.6,y+H-.1,1.2,3,.12);caja(A,NG,-3.9,3.6,y+H*.5,1.2,3,.12);caja(A,NG,-6.9,2.1,y+H+.8,6.4,.06,.07);caja(A,NG,-6.9,5.1,y+H*.5+.9,6.4,.06,.07)}
   for(const[u,w]of[[-10.5,2.1],[-10.5,5.1],[-3.7,5.1]])caja(A,NG,u,w,-2,.2,.2,n*H+3);
   vara(A,V3(...V(-1,2,yt+3.3)),V3(...V(-1,2,yt+12)),.07,0xd8dcdf,5,.03);
   const gm=merge(A);gm.computeVertexNormals();const m=new THREE.Mesh(gm,lam(0xffffff,{vertexColors:true}));m.castShadow=!0;g.add(m);if(G2.length)g.add(new THREE.Mesh(merge(G2),new THREE.MeshBasicMaterial({vertexColors:true})));excl.push([cx,cz,15])}
  // dos alas de 137 m que cruzan la recta por arriba, del edificio de boxes a la tribuna: panza curva, borde claro, un cilindro grande de un lado y uno rojo del otro
  else if(t==='alas'){const A=[],LZ=[];for(const[x0,z0,x1,z1,px0,pz0,rx,rz]of[[-50.2,288.7,-19.2,421.7,-44.5,315,-26,417],[300.3,206,331.8,341,306.4,233.6,324,336]]){const L=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/L,uz=(z1-z0)/L,y0=E(px0,pz0),y1=E(rx,rz),yb=Math.max(y0,y1),nu=22,S=[],
     V=(u,w,y)=>[x0+ux*u-uz*w,yb+y,z0+uz*u+ux*w],tri=(LL,k,...p)=>{const v=new THREE.BufferGeometry();v.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));LL.push([v,k])},K=night?0x5a5e66:0xb9bbc0,KT=night?0x3c4048:0x9b98a0,KC=night?0xc8d4ff:0xf1f2f3;
    // sección: arriba casi plana y abajo una panza que se afina hacia los dos bordes; las puntas del ala también se afinan
    for(let i=0;i<=nu;i++){const u=L*i/nu,a=2*i/nu-1,h=Math.sqrt(Math.max(0,1-a**4)),w=15.4*(.8+.2*h),R=[];for(let j=0;j<=10;j++){const v=2*j/10-1;R.push([w*v,24.5+7.2*(1-h)+7.4*h*v*v*.98])}const T2=[];for(let j=0;j<=6;j++){const v=1-2*j/6;T2.push([w*v,33+2*h*(1-v*v)])}S.push([...R,...T2].map(([q,y])=>V(u,q,y)))}
    const m=S[0].length;for(let i=0;i<nu;i++)for(let j=0;j<m;j++){const j2=(j+1)%m,a=S[i][j],b=S[i+1][j],c2=S[i+1][j2],d=S[i][j2],bd=j===10||j===m-1,l=night&&bd?LZ:A,k=bd?KC:j<10?(j%2?K:night?0x545861:0xb1b3b9):KT;tri(l,k,a,c2,b);tri(l,k,a,d,c2)}
    for(const[q,inv]of[[S[0],0],[S[nu],1]])for(let j=1;j<m-1;j++)inv?tri(A,K,q[0],q[j],q[j+1]):tri(A,K,q[0],q[j+1],q[j]);
    // apoyos: el cilindro vidriado del lado de los boxes y la torre roja del lado de la tribuna
    const cil=(x,z,yy,r,h,k,n)=>{const q=new THREE.CylinderGeometry(r,r,h+6,n,1,true);q.translate(x,yy+h/2-3,z);A.push([q,k])};
    cil(px0,pz0,y0,15.2,yb-y0+27.5,night?0x2b3138:0x66727d,28);for(let f=1;f<7;f++){const q=new THREE.CylinderGeometry(15.5,15.5,1.05,28,1,true);q.translate(px0,y0+f*4.05,pz0);A.push([q,night?0x8c9096:0xe4e6e8])}
    cil(rx,rz,y1,5.9,yb-y1+27.5,night?0x521210:0x8a211b,20);excl.push([px0,pz0,20],[rx,rz,11])}
   const gm=merge(A);gm.computeVertexNormals();const m2=new THREE.Mesh(gm,lam(0xffffff,{vertexColors:true,side:THREE.DoubleSide}));m2.castShadow=!0;g.add(m2);if(LZ.length)g.add(new THREE.Mesh(merge(LZ),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})))}
  else if(t==='yate'&&hz){if(!excl.yat){excl.yat=1;horYates(hz.bar||[],{g,night,ny:hz.agua,near,W,WV})}}}}
const hotTex=k=>ctex(k===3?128:k===4?256:128,k===4?256:128,(g,w,h)=>{
 if(k<2){g.fillStyle=k?'#000':'#e6e8ea';g.fillRect(0,0,w,h);if(!k){g.fillStyle='#2b3743';g.fillRect(0,h*.2,w,h*.62);g.fillStyle='rgba(150,176,200,.4)';g.fillRect(w*.06,h*.24,w*.4,h*.2);g.fillStyle='#8f979f';g.fillRect(0,h*.6,w,h*.06);g.fillStyle='#d5d9dc';for(const x of[0,.48])g.fillRect(w*x,h*.2,w*.05,h*.62)}else{g.fillStyle='#c89a5c';g.fillRect(w*.08,h*.24,w*.38,h*.5);g.fillStyle='#3a2c1c';g.fillRect(w*.56,h*.24,w*.38,h*.5)}}
 else if(k===2){g.fillStyle='#e8eaec';g.fillRect(0,0,w,h);g.fillStyle='#34434f';g.fillRect(0,h*.22,w,h*.56);g.fillStyle='rgba(170,195,215,.35)';for(let i=0;i<8;i++)g.fillRect(w*i/8+2,h*.26,w/8-7,h*.2);g.fillStyle='#c9ced2';for(let i=0;i<8;i++)g.fillRect(w*i/8-1,h*.22,3,h*.56)}
 else if(k===3){g.clearRect(0,0,w,h);const R=(x,y,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y-h/2+7);g.lineTo(x+w/2-7,y);g.lineTo(x,y+h/2-7);g.lineTo(x-w/2+7,y);g.fill()};R(w/2,h/2,'rgba(196,212,226,.62)');for(const[x,y]of[[0,0],[w,0],[0,h],[w,h]])R(x,y,'rgba(158,178,198,.5)');g.strokeStyle='rgba(246,248,250,1)';g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.lineTo(w,h);g.moveTo(w,0);g.lineTo(0,h);g.stroke()}
 else{g.fillStyle='#d4d8dc';g.fillRect(0,0,w,h);for(let j=0;j<4;j++){g.fillStyle='#39424b';g.fillRect(0,h*(.07+j*.24),w,h*.14);g.fillStyle='#a8afb6';g.fillRect(0,h*(.175+j*.24),w,h*.035)}g.fillStyle='#c4c9ce';for(let i=0;i<4;i++)g.fillRect(w*(i+.1)/4,0,w*.03,h)}},true);
