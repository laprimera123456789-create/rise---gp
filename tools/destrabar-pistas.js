// Separa los tramos de un circuito que quedan demasiado cerca entre sí.
// Los trazados salen de mapas reales; con el ancho de pista del juego, dos tramos vecinos (horquillas, calles paralelas)
// a veces se pisan: asfalto sobre asfalto, pianos cruzados, muros que desaparecen. Esta herramienta los aparta lo justo,
// suavemente y sin tocar el resto del trazado, y reescribe solo los circuitos que lo necesitan en js/circuits.js.
// Uso: node tools/destrabar-pistas.js [--escribir]   (sin --escribir solo informa)
'use strict';
const fs=require('fs'),path=require('path');global.self=global;
const THREE=require('../lib/three.min.js');
const ROOT=path.join(__dirname,'..'),CF=path.join(ROOT,'js/circuits.js'),core=fs.readFileSync(path.join(ROOT,'js/core.js'),'utf8');
const src=fs.readFileSync(CF,'utf8'),m=src.match(/const CIRC=(\{[^;]*\});/),CIRC=JSON.parse(m[1]);
// parámetros de cada pista, tal como los arma core.js
const defs=core.slice(core.indexOf('const TT='),core.indexOf('TRACKS.forEach('));
const {TT,TRACKS}=new Function(defs.replace(/^const /mg,'var ')+';return{TT,TRACKS}')();
const P=T=>Object.assign({},TT[T.type],T);

// separación mínima entre ejes de dos tramos ajenos:
//  callejeros: los dos muros con su alambrado y un metro y medio entre ellos;
//  el resto: asfalto, pianos y una franja de 3,5 m para que los pianos nunca se toquen
const need=t=>t.urb?2*(t.w/2+t.run+.7)+1.5:t.w+2*t.kerb+.9+3.5;
const STEP=2;
function sample(pts){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1])),true,'centripetal');c.arcLengthDivisions=pts.length*30;
 const L=c.getLength(),n=Math.round(L/STEP);return{L,Q:c.getSpacedPoints(n).slice(0,n).map(v=>[v.x,v.z])}}
// pares ajenos: j está cerca de i, pero el trazado entre ambos se alejó de i más que la separación pedida
// (los puntos "propios" de i son los que siguen y preceden a i hasta que el trazado se aleja; el resto es ajeno)
function conflicts(Q,D,skip){const n=Q.length,out=[],R=D*1.05,G=new Map(),key=(x,z)=>Math.floor(x/D)*100003+Math.floor(z/D);
 for(let i=0;i<n;i++){const k=key(Q[i][0],Q[i][1]);if(!G.has(k))G.set(k,[]);G.get(k).push(i)}
 const dist=(i,j)=>Math.hypot(Q[j][0]-Q[i][0],Q[j][1]-Q[i][1]);
 for(let i=0;i<n;i++){if(skip&&skip(i))continue;let f=1,b=1;while(f<n&&dist(i,(i+f)%n)<=R)f++;while(b<n&&dist(i,(i-b+n)%n)<=R)b++;
  const cx=Math.floor(Q[i][0]/D),cz=Math.floor(Q[i][1]/D);
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const l=G.get((cx+a)*100003+cz+c);if(!l)continue;
   for(const j of l){const s=(j-i+n)%n;if(s<f||n-s<b)continue;const d=dist(i,j);if(d<D&&!(skip&&skip(j)))out.push([i,j,d])}}}
 return out}
// cruce del ocho (Suzuka): el puente lo resuelve el juego en altura; se ignora una ventana alrededor del cruce
function bridgeSkip(Q){const n=Q.length,gap=Math.round(400/STEP);let ci=0,cj=0,bd=1e12;
 for(let i=0;i<n;i+=2)for(let j=i+gap;j<n-Math.max(0,gap-i);j+=2){const d=(Q[i][0]-Q[j][0])**2+(Q[i][1]-Q[j][1])**2;if(d<bd){bd=d;ci=i;cj=j}}
 const w=Math.round(320/STEP),inW=(i,c)=>{const a=Math.abs(i-c);return Math.min(a,n-a)<=w};return i=>inW(i,ci)||inW(i,cj)}
function relax(Q,D,skip){const n=Q.length,sig=Math.round(25/STEP),ker=[];for(let k=-3*sig;k<=3*sig;k++)ker.push(Math.exp(-(k*k)/(2*sig*sig)));
 const conv=a=>{const o=new Float64Array(n);for(let i=0;i<n;i++){if(!a[i])continue;for(let k=0;k<ker.length;k++)o[(i+k-3*sig+n)%n]+=a[i]*ker[k]}return o};
 let it=0,c=conflicts(Q,D,skip);
 for(;it<600&&c.length;it++){const dx=new Float64Array(n),dz=new Float64Array(n),mk=new Float64Array(n);
  // cada punto en conflicto quiere alejarse del más cercano de los ajenos hasta la separación pedida (la mitad le toca a cada tramo)
  const best=new Map();for(const[i,j,d]of c){const b=best.get(i);if(!b||d<b[1])best.set(i,[j,d])}
  for(const[i,[j,d]]of best){const ux=(Q[i][0]-Q[j][0])/(d||1),uz=(Q[i][1]-Q[j][1])/(d||1),p=Math.min(1,(D-d)*.5+.05);dx[i]=ux*p;dz[i]=uz*p;mk[i]=1}
  // promedio ponderado a lo largo del trazado: el tramo se mueve entero y sin quiebres; se apaga lejos del conflicto
  const cx=conv(dx),cz=conv(dz),cm=conv(mk);
  for(let i=0;i<n;i++){if(cm[i]<1e-4)continue;const f=Math.min(1,cm[i]);Q[i][0]+=cx[i]/cm[i]*f;Q[i][1]+=cz[i]/cm[i]*f}
  c=conflicts(Q,D,skip)}
 return{it,left:c.length}}
// puntos de control nuevos: los originales lejos del cambio, puntos cada 6 m donde el trazado se movió
function rebuild(orig,Q0,Q1){const n=Q0.length,mv=Q0.map((p,i)=>Math.hypot(Q1[i][0]-p[0],Q1[i][1]-p[1])>.03);
 const zone=new Uint8Array(n),mg=Math.round(40/STEP);for(let i=0;i<n;i++)if(mv[i])for(let k=-mg;k<=mg;k++)zone[(i+k+n)%n]=1;
 // posición de cada punto de control original sobre la muestra densa
 const at=orig.map(p=>{let b=0,bd=1e18;for(let i=0;i<n;i++){const d=(Q0[i][0]-p[0])**2+(Q0[i][1]-p[1])**2;if(d<bd){bd=d;b=i}}return b});
 const out=[],every=Math.round(6/STEP);let last=-1e9;
 for(let i=0;i<n;i++){const k=at.indexOf(i);
  if(zone[i]){if(i-last>=every||i===0){out.push([+Q1[i][0].toFixed(1),+Q1[i][1].toFixed(1)]);last=i}}
  else if(k>=0){out.push(orig[k]);last=i}}
 return out}

const res=[],WRITE=process.argv.includes('--escribir');let newSrc=src;
for(const T0 of TRACKS){const t=P(T0),pts=[],a=CIRC[t.id];for(let j=0;j<a.length;j+=2)pts.push([a[j],a[j+1]]);
 const D=need(t),{Q}=sample(pts),skip=t.br?bridgeSkip(Q):null,c0=conflicts(Q,D,skip);
 if(!c0.length){res.push(t.id+': bien');continue}
 const min0=Math.min(...c0.map(c=>c[2])),Q1=Q.map(p=>p.slice()),r=relax(Q1,D,skip);
 let mx=0;for(let i=0;i<Q.length;i++)mx=Math.max(mx,Math.hypot(Q1[i][0]-Q[i][0],Q1[i][1]-Q[i][1]));
 const np=rebuild(pts,Q,Q1),chk=sample(np),c2=conflicts(chk.Q,D-.3,t.br?bridgeSkip(chk.Q):null);
 res.push(`${t.id}: ${min0.toFixed(1)} m entre tramos (pide ${D.toFixed(1)}); movido hasta ${mx.toFixed(1)} m en ${r.it} pasadas; quedan ${c2.length} pares; ${pts.length}->${np.length} puntos`);
 if(WRITE&&!c2.length){CIRC[t.id]=np.flat();}}
console.log(res.join('\n'));
if(WRITE){const js='const CIRC='+JSON.stringify(CIRC)+';';newSrc=src.replace(m[0],js);fs.writeFileSync(CF,newSrc);console.log('escrito',CF)}
