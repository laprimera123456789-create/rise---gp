'use strict';
/* ================= luces traseras del auto =================
   Reglamento técnico de la F1 2026, art. C14.3: tres luces rojas. Una al centro, en la punta de la estructura de choque, y dos en el canto
   de atrás de las derivas del alerón, dentro de una franja de 17 cm de alto y mirando hacia atrás. Las demás fórmulas llevan la del centro.
   Nada va ubicado a ojo: se mide la malla de cada modelo (la punta de la estructura y el canto de la deriva), así la caja queda apoyada en
   su pieza aunque el modelo cambie. La caja y el lente son geometría del auto y se ven también apagados; estela.js los enciende. */
const LUZ3=new Set(['fm']),LUZH=.17,LUZS=6,LUZL=[.042,.065,.0062];   // con tiras en las derivas · alto de la tira · tramos · medio lente (ancho y alto del panel, ancho de la tira)
// lente: a la izquierda el panel de 3×5 leds, a la derecha la tira. Apagado es un plástico rojo oscuro con los leds detrás
let LUZT=null;function luzTex(){if(LUZT)return LUZT;const mk=on=>nfy(ctex(256,256,(g,w,h)=>{g.fillStyle=on?'#000':'#2a0708';g.fillRect(0,0,w,h);
  const led=(x,y,r)=>{const q=g.createRadialGradient(x,y,0,x,y,r);if(on){q.addColorStop(0,'#fff');q.addColorStop(.55,'#ff8a7c');q.addColorStop(1,'#5a0c08')}else{q.addColorStop(0,'#c9584a');q.addColorStop(.35,'#7d1c18');q.addColorStop(.86,'#54100f');q.addColorStop(1,'#1b0405')}g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,6.3);g.fill()};
  for(let i=0;i<3;i++)for(let j=0;j<5;j++)led((i+.5)*160/3,(j+.5)*h/5,20);
  if(!on){g.strokeStyle='#120304';g.lineWidth=5;g.strokeRect(2,2,156,h-4)}
  for(let j=0;j<14;j++)led(212,(j+.5)*h/14,8.5);if(!on){g.fillStyle='rgba(255,190,180,.16)';g.fillRect(200,0,5,h)}}));
 return LUZT={a:mk(false),e:mk(true)}}
// canto de atrás de la deriva (lado x>0): puntos de abajo hacia arriba
function luzBorde(st,n){const Q=[];let zm=9,top=-9;for(const k of['paint','paint2','carbon','black','dark']){const g=st[k];if(!g)continue;const p=g.attributes.position,ix=g.index,m=ix?ix.count:p.count;
  for(let t=0;t<m;t+=3){const v=[];for(let i=0;i<3;i++){const j=ix?ix.getX(t+i):t+i;v.push([p.getX(j),p.getY(j),p.getZ(j)])}if(Math.min(v[0][0],v[1][0],v[2][0])<.38||Math.max(v[0][1],v[1][1],v[2][1])<.6)continue;Q.push(v);for(const a of v)if(a[1]>.6)zm=Math.min(zm,a[2])}}
 for(const v of Q)for(const a of v)if(a[2]<zm+.02)top=Math.max(top,a[1]);if(top<.6)return null;
 const L=[],y1=top-.05,y0=y1-LUZH;for(let i=0;i<=n;i++){const y=y0+(y1-y0)*i/n,S=[];for(const v of Q)for(let j=0;j<3;j++){const a=v[j],b=v[(j+1)%3];if((a[1]-y)*(b[1]-y)<0){const f=(y-a[1])/(b[1]-a[1]);S.push([a[0]+(b[0]-a[0])*f,a[2]+(b[2]-a[2])*f])}}
  if(!S.length)return null;let z=9;for(const s of S)z=Math.min(z,s[1]);const c=S.filter(s=>s[1]<z+.003);L.push([c.reduce((q,s)=>q+s[0],0)/c.length,y,z])}return L}
const luzGeo=(P,U,I)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g.toNonIndexed()};
// carenado de la tira: perfil que nace del espesor de la placa y se abre hacia atrás, barrido a lo largo del canto; en las puntas se afina
const LUZF=[[.0078,-.0072],[.0108,-.0032],[.0102,.009],[.0055,.032],[.0009,.056],[-.0009,.056],[-.0055,.032],[-.0102,.009],[-.0108,-.0032],[-.0078,-.0072]];
function luzTira(L,e){const n=L.length,R=[],P=[],U=[],I=[],q=LUZF.length;const tan=i=>{const a=L[Math.max(0,i-1)],b=L[Math.min(n-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/d,(b[1]-a[1])/d]};
 for(let i=0;i<n;i++)R.push([L[i],tan(i),1]);const f=R[0],l=R[n-1],mv=(r,s,k)=>[[r[0][0]+r[1][0]*s,r[0][1]+r[1][1]*s,r[0][2]],r[1],k];R.unshift(mv(f,-.014,.12),mv(f,-.006,.8));R.push(mv(l,.006,.8),mv(l,.014,.12));
 for(const[c,t,k]of R)for(const[a,z]of LUZF){const kz=z<0?z*k:z*(.5+.5*k);P.push(e*(c[0]+t[1]*a*Math.max(k,.1)),c[1]-t[0]*a*Math.max(k,.1),c[2]+kz);U.push(0,0)}
 for(let i=0;i<R.length-1;i++)for(let j=0;j<q;j++){const a=i*q+j,b=i*q+(j+1)%q,c=a+q,d=b+q;if(e<0)I.push(a,b,c,b,d,c);else I.push(a,c,b,b,c,d)}
 const len=[],Lu=[],Li=[];for(let i=0;i<n;i++){const[c,t]=[L[i],tan(i)];for(const s of[-1,1]){len.push(e*(c[0]+t[1]*LUZL[2]*s),c[1]-t[0]*LUZL[2]*s,c[2]-.0076);Lu.push(.828+s*.05,i/(n-1))}}
 for(let i=0;i<n-1;i++){const a=i*2;if(e>0)Li.push(a,a+2,a+1,a+1,a+2,a+3);else Li.push(a,a+1,a+2,a+1,a+3,a+2)}return[luzGeo(P,U,I),luzGeo(len,Lu,Li)]}
// arma las luces sobre las piezas del cuerpo (antes de fundir la versión liviana): saca la luz vieja del modelo y deja caja + lente
function luzPon(st,id){const g=st.tail;if(!g||!st.black)return null;g.computeBoundingBox();const b=g.boundingBox,y=(b.min.y+b.max.y)/2-.01,z=b.min.z,zr=z-.016,caja=[],len=[];
 const bx=rbox(.108,.152,.038,.014);bx.translate(0,y,z+.003);caja.push(bx.index?bx.toNonIndexed():bx);
 const[w,h]=LUZL,zl=zr-.0006;len.push(luzGeo([-w,y-h,zl,w,y-h,zl,w,y+h,zl,-w,y+h,zl],[0,0,.625,0,.625,1,0,1],[0,2,1,0,3,2]));
 let e=null;if(LUZ3.has(id)){const L=luzBorde(st,LUZS*2);if(L){for(const s of[1,-1]){const[c,l]=luzTira(L,s);caja.push(c);len.push(l)}e=L.filter((_,i)=>i%2===0).map(p=>[p[0],p[1],p[2]-.0076])}}
 const col=(q,v)=>{q.setAttribute('color',new THREE.BufferAttribute(new Float32Array(q.attributes.position.count*3).fill(v),3));return q},bk=st.black.index?st.black.toNonIndexed():st.black;
 if(!bk.attributes.uv)for(const q of caja)q.deleteAttribute('uv');st.black=mergeColor([bk,...caja.map(q=>col(q,1))]);st.tail=mergeColor(len.map(q=>col(q,1)));return{c:[0,y,zl],e}}
