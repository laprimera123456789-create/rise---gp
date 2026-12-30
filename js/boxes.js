/* Calle de boxes (monoplazas), con la distribución de los planos oficiales de la FIA:
   un box por equipo, pegados uno al otro; el auto se detiene en la punta de adelante del suyo y le queda atrás el largo libre para entrar.
   A lo ancho, desde el borde de la pista: muro, vereda del muro, carril rápido de 3,5 m, banda pintada, zona de trabajo y garages.
   Acá están el plano, lo que se construye con la pista (edificio, piso, reja del muro) y los recorridos exactos de entrada y salida. */
const PBX={P:13,E:5,n:12,wall:3.2,l0:5.2,ln:6.95,l1:8.7,l2:9.6,bx:11.6,fa:17.8,nose:4,H:3.3,h:7,rl:2.52,rt:3.5};
// reparto: box 0 = el del jugador, el último, el más cercano a la salida; los demás van hacia la entrada
const pbxD=(j,b1)=>b1-PBX.nose-(j?PBX.E+j*PBX.P:0);
function pitPlan({N,ds,px,pz,nx,nz,tx,tz,W,s,n,na,nf,near,wv,b1:lug}){
 const ln=W/2+PBX.ln,bx=W/2+PBX.bx,fa=W/2+PBX.fa,mx=n*ds;
 // punto de la calle: b = metros sobre el eje de la pista desde la línea de largada; o = distancia al eje hacia los garages
 const at=(b,o)=>{const q=b/ds,f=Math.floor(q),w=q-f,i=((f%N)+N)%N,j=(i+1)%N,L=(a,k)=>a[i]+(a[j]-a[i])*w;let lx=L(nx)*s,lz=L(nz)*s,fx=L(tx),fz=L(tz);const l=Math.hypot(lx,lz),m=Math.hypot(fx,fz);lx/=l;lz/=l;fx/=m;fz/=m;return{x:L(px)+lx*o,z:L(pz)+lz*o,tx:fx,tz:fz,nx:lx,nz:lz}};
 // metros reales sobre el eje de los boxes: en una recta curva (Mónaco) no coinciden con los del eje de la pista
 const K=Math.floor(mx/1.5),S=[0],Q=[0];for(const d of[1,-1]){let p=at(0,bx),l=0;for(let k=1;k<=K;k++){const c=at(d*k*1.5,bx);l+=Math.hypot(c.x-p.x,c.z-p.z);p=c;S[d*k]=d*l;Q[d*k]=d*k*1.5}}
 const bOf=D=>{let k=clamp(Math.floor(D/1.5),-K,K-1);while(k>-K&&S[k]>D)k--;while(k<K-1&&S[k+1]<D)k++;return lerp(Q[k],Q[k+1],(D-S[k])/(S[k+1]-S[k]))};
 const dOf=b=>{const k=clamp(Math.floor(b/1.5),-K,K-1);return S[k]+(S[k+1]-S[k])*(b-Q[k])/1.5};
 // cv: cuánto se corre la calle hacia los garages en los 10 m de adelante (el quiebre de la recta de Mónaco)
 const box=(j,b1)=>{const D=pbxD(j,b1),b=bOf(D),p=at(b,bx),u=at(b+1,bx),v=at(b-1,bx),q=at(bOf(D+10),bx);return Object.assign(p,{j,b,D,g:Math.hypot(u.x-v.x,u.z-v.z)/2,cv:(q.x-p.x)*p.nx+(q.z-p.z)*p.nz})};
 // la fila entera va centrada en la largada; si ahí el edificio pisa otro tramo de la pista (Shanghái, Imola), se corre hacia la entrada
 const ok=b1=>{for(let j=0;j<PBX.n;j++){const c=box(j,b1);for(const f of[j?-9:-14,-2.5,4])for(const d of[0,6,12.4]){const l=fa-bx+d;if(near(c.x+c.tx*f+c.nx*l,c.z+c.tz*f+c.nz*l,fa+6)<fa-2.2+Math.min(d,1))return false}}return true};
 // donde otro tramo de la pista pasa por atrás (Mónaco: la vuelta por el puerto) alcanza con que el edificio quede entero de este lado de su muro
 const ot=(x,z)=>{let a=1e9,b=1e9;for(let i=0;i<N;i+=2){const d=(x-px[i])**2+(z-pz[i])**2;if(i<n*1.6||i>N-n*1.6)a=Math.min(a,d);else b=Math.min(b,d)}return[Math.sqrt(a),Math.sqrt(b)]},
  ok2=b1=>{for(let j=0;j<PBX.n;j++){const c=box(j,b1);for(const f of[j?-9:-14,-2.5,4])for(const d of[0,6,12.4]){const l=fa-bx+d,[a,b]=ot(c.x+c.tx*f+c.nx*l,c.z+c.tz*f+c.nz*l);if(a<fa-2.6+Math.min(d,1)||b<wv+1.2)return false}}return true};
 let b1=80,fit=false;const L1=lug!==undefined?[lug]:[80,74,68,62,56,50,44,40,36,32].filter(t=>t<=nf*ds-28);/* lug: donde está el edificio de verdad */if(!L1.length)L1.push(32);b1=L1[0];for(const g of[ok,ok2])for(const t of L1)if(!fit&&g(t)){b1=t;fit=true}
 const B=[];for(let j=0;j<PBX.n;j++)B.push(box(j,b1));
 return{s,n,na,nf,ln,bx,fa,at,bOf,dOf,box:B,bld:fit,b0:B[PBX.n-1].b-9/B[PBX.n-1].g,b1:B[0].b+PBX.nose/B[0].g}}

/* ---------- texturas ---------- */
// banda pintada entre el carril rápido y los boxes (0,9 m de ancho; el dibujo se repite cada 24 m). El texto se lee desde el muro
const PBTX={};function pbTex(k){if(PBTX[k])return PBTX[k];const F='700 ';let t;
 if(k==='banda')t=ctex(64,2048,(g,w,h)=>{const c=['#d8301f','#15171b','#e9ebee'],x=['RISE GP','CÓNDOR','RISE GP'],f=['#fff','#fff','#d8301f'];for(let i=0;i<3;i++){const y0=Math.round(h*i/3),y1=Math.round(h*(i+1)/3);g.fillStyle=c[i];g.fillRect(0,y0,w,y1-y0);g.save();g.translate(w/2,(y0+y1)/2);g.rotate(-Math.PI/2);g.fillStyle=f[i];g.textAlign='center';g.textBaseline='middle';g.font=F+'50px RiseD,sans-serif';if('letterSpacing'in g)g.letterSpacing='14px';g.fillText(x[i],0,3);g.restore()}
  g.fillStyle='#f4f4f4';g.fillRect(0,0,6,h);g.fillRect(w-6,0,6,h)},true);
 // lona del muro del lado de la pista (1,1 m de alto; se repite cada 18 m)
 else if(k==='lona')t=ctex(1024,64,(g,w,h)=>{g.fillStyle='#17191e';g.fillRect(0,0,w,h);g.fillStyle='#d8301f';g.fillRect(0,h-6,w,6);g.fillRect(w*.5,0,w*.5,h);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=F+'44px RiseD,sans-serif';if('letterSpacing'in g)g.letterSpacing='4px';g.fillText('RISE GP',w*.14,h*.52);g.fillText('CÓNDOR',w*.36,h*.52);g.fillText('RISE GP',w*.64,h*.52);g.fillText('RISE GP',w*.87,h*.52)},true);
 return PBTX[k]=t}

/* ---------- lo que se construye con la pista ---------- */
function pitBuild(o){const{E,zoc,apy,pie,PL,H,mesh,lam,std,strip,vwall,asM,conM,po,core,N,ds,W,RQ,night}=o,s=PL.s,e=W/2,Y=.032,pr=(a,b,y)=>s>0?[[a,y],[b,y]]:[[-b,y],[-a,y]];
 // piso: carril rápido más claro y gastado; zona de trabajo con asfalto más nuevo y oscuro
 const p1=asM(RQ?0x7b7e83:0x8f9399,po(-2,-3)),p2=asM(RQ?0x5d6065:0x74787e,po(-2,-3));strip(pr(e+PBX.wall+.5,e+PBX.l1,Y),p1,core,null,8);strip(pr(e+PBX.l1,PL.fa+.1,Y),p2,core,null,8);
 const wl=lam(0xf0f1f2,po(-3,-5));strip(pr(e+PBX.l0-.06,e+PBX.l0+.06,.04),wl,core);
 {const bt=pbTex('banda').clone();bt.needsUpdate=true;bt.__own=1;if(s>0){bt.center.set(.5,.5);bt.rotation=Math.PI}strip(pr(e+PBX.l1,e+PBX.l2,.04),lam(0xffffff,Object.assign({map:bt},po(-3,-5))),core,null,24)}
 // muro con lona del lado de la pista y, arriba, la reja: tejido fino, postes, caño de arriba y larguero
 {const wo=e+PBX.wall;{const a=[[wo,-.08],[wo,1.1],[wo+.5,1.1],[wo+.5,0]];zoc(s,wo,core);zoc(s,wo+.506,core,-.5);strip(s>0?a:a.map(([x,y])=>[-x,y]).reverse(),conM,core,null,4).castShadow=true}const lt=pbTex('lona'),lm=lam(0xffffff,{map:lt,side:THREE.DoubleSide});vwall(s,wo-.015,.98,lm,core,18*(s>0?-1:1)).castShadow=false;
  // franja de color al pie, del lado de los boxes
  {const a=[[wo+.506,.44],[wo+.506,.03]],K=[C(0xd8301f),C(0xeceef0),C(0x1b1d21)];strip(s>0?a:a.map(([x,y])=>[-x,y]).reverse(),lam(0xffffff,{vertexColors:true}),core,i=>K[Math.floor(i/3)%3])}
  pitFence(o,wo+.25)}
 if(!PL.bld)return;
 /* edificio: un módulo por equipo. x a lo largo de la calle, l hacia adentro desde la fachada. Los garages están abiertos e iluminados por dentro */
 const SH=[],IN=[],GL=[],LT=[],DO=[],{c1:C1=0xe6e8eb,c2:C2=0x2b2e34,fr:C3=0xd8301f}=o.tono||{},n=PBX.n,fz=PL.fa-PL.bx;
 for(let j=0;j<n;j++){const c=PL.box[j],q=PL.box[j?j-1:1],O=[c.x+c.nx*fz,c.z+c.nz*fz],kf=clamp(Math.hypot(O[0]-q.x-q.nx*fz,O[1]-q.z-q.nz*fz)/(j>1?PBX.P:PBX.P+PBX.E),1,1.25),yw=Math.atan2(-c.tz,c.tx),x0=j?-9:-14,
   B=(L,w,h,d,x,y,l,col)=>{const g=new THREE.BoxGeometry(w*kf,h,d);g.rotateY(yw);g.translate(O[0]+c.tx*x*kf+c.nx*l,y,O[1]+c.tz*x*kf+c.nz*l);L.push([g,col])},Q=(w,d,x,l,s,k,y)=>apy(O[0]+c.tx*x*kf+c.nx*l,O[1]+c.tz*x*kf+c.nz*l,yw,w*kf/2,d/2,0,s,k,y),
   // sombra al pie de una pared, de (x, l) a (x2, l2), hacia (dx, dl)
   Z=(x,l,x2,l2,dx,dl,y)=>pie(O[0]+c.tx*x*kf+c.nx*l,O[1]+c.tz*x*kf+c.nz*l,O[0]+c.tx*x2*kf+c.nx*l2,O[1]+c.tz*x2*kf+c.nz*l2,c.tx*dx+c.nx*dl,c.tz*dx+c.nz*dl,y),wd=4-x0,xm=(4+x0)/2,Hd=PBX.H,hh=PBX.h,ov=.04;
  // planta alta maciza con ventanas, cartelera y losa del techo que vuela sobre las puertas
  B(SH,wd+ov,hh-Hd,12,xm,(hh+Hd)/2,6,C1);B(SH,wd+ov,.36,14.4,xm,hh+.18,5.8,C2);B(SH,wd+ov,.14,.14,xm,hh-.32,-.06,C3);B(SH,wd-.3,.86,.1,xm,3.88,-.05,0x23262c);B(GL,wd-.7,1.35,.06,xm,5.55,-.03,0x223040);for(let i=0;i<=Math.round(wd/2.6);i++)B(SH,.09,1.45,.1,x0+.35+i*(wd-.7)/Math.round(wd/2.6),5.55,-.04,C1);
  // pilares entre puertas y fondo macizo de la planta baja
  for(const[a,b]of[[-9,-8.7],[-4.96,-4.37],[-.63,-.04],[3.7,4]])B(SH,b-a,Hd,.5,(a+b)/2,Hd/2,.19,C1);for(const[a,b]of[[-9,-8.7],[-4.96,-4.37],[-.63,-.04],[3.7,4]]){const e=j===0&&b===4?-.12:j===n-1&&a===-9?.12:0;Q(b-a-2*Math.abs(e),.5,(a+b)/2+e,.19,.24,.65,Y)}B(SH,13+ov,Hd+.1,6.3,-2.5,Hd/2-.05,8.85,C1);
  for(const x of j===0?[-14,4]:j===n-1?[-9]:[])B(SH,.2,Hd+.1,12,x+(x===4?-.08:.08),Hd/2-.05,6,C1),Z(x,.1,x,12,x===4?.8:x===-9?-.8:0,0,-.06);if(!j){Z(-9.13,0,-9.13,12,-.5,0,.036);Z(-13.82,0,-13.82,12,.5,0,.036);B(SH,.16,Hd,12,-9.05,Hd/2,6,C1);B(SH,5,.13,12.6,-11.5,-.03,6.2,0x8d9197)}
  // medianeras de las dos puntas: cerramiento con juntas y una banda de ventilación, en vez de una pared lisa
  for(const x of j===0?[4.05]:j===n-1?[-9.05]:[]){const P=l=>[O[0]+c.tx*x*kf+c.nx*l,O[1]+c.tz*x*kf+c.nz*l],a=P(.06),b=P(11.97),v=y=>y+3.68;DO.push(panoG([[a[0],0,a[1]],[b[0],0,b[1]],[b[0],hh-.02,b[1]],[a[0],hh-.02,a[1]]],[[0,v(0)],[12,v(0)],[12,v(hh)],[0,v(hh)]]))}
  // interior: piso claro, paredes y luces de techo (material sin luz: se ve igual de día y de noche)
  B(IN,13,.02,5.7,-2.5,.03,2.85,0xa9adb2);B(IN,13,Hd,.06,-2.5,Hd/2,5.66,0x3c4047);Z(-8.9,5.63,3.9,5.63,0,-.5,.04);Z(-8.89,.44,-8.89,5.63,.42,0,.04);Z(3.89,.44,3.89,5.63,-.42,0,.04);for(const x of[-8.92,3.92])B(IN,.06,Hd,5.4,x,Hd/2,3,0x8f949b);B(IN,13,.04,5.6,-2.5,Hd-.02,2.9,0x6d7178);
  for(const x of[-6.83,-2.5,1.83])for(const l of[1.3,3.5])B(LT,3,.05,.16,x,Hd-.06,l,0xffffff);
  // segundo piso retirado, con terraza adelante (ahí va el podio)
  if(j>1&&j<n-2){B(SH,13+ov,3.9,8,-2.5,hh+2.3,7.4,0xdadde1);B(GL,12.7,2.5,.06,-2.5,hh+2.35,3.38,0x223040);B(SH,13+ov,.26,9.6,-2.5,hh+4.38,7,C2)}}
 // con pendiente, el edificio entero acompaña a la calle: cada punto sube o baja con el piso que tiene debajo (las paredes siguen a plomo)
 if(E!==relCero)for(const L of[SH,IN,LT,GL,DO.map(g=>[g])])for(const[g]of L){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+E(p.getX(i),p.getZ(i)))}
 mesh(merge(SH),lam(0xffffff,{vertexColors:true}),true,true);if(DO.length)mesh(mergeGeos(DO),lam(C1,{map:texDorso,side:THREE.DoubleSide}),false,true);mesh(merge(IN),new THREE.MeshBasicMaterial({vertexColors:true,color:C(night?0xf2f2f2:0xc4c4c4)}),false,false);mesh(merge(LT),new THREE.MeshBasicMaterial({color:0xffffff}),false,false);mesh(merge(GL),std(0xffffff,.16,.55,{vertexColors:true}),false,false)}
// caño entre dos puntos
function pbRod(a,b,r,n=8,open=false){const d=new THREE.Vector3().subVectors(b,a),l=d.length(),g=new THREE.CylinderGeometry(r,r,l,n,1,open);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.multiplyScalar(1/l))));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return g}
// reja del muro de boxes: se ve el tejido de cerca y un gris parejo de lejos
function pitFence(o,off){const{PL,H,mesh,lam,px,pz,nx,nz,core,N,ds,vwall}=o,s=PL.s,y1=PBX.rt,P=[],K=0xa8adb3,kk=Math.round(2.6/ds)*ds||ds,m=vwall(s,off,y1,fenM(),core,FENU);m.castShadow=false;m.userData.rj=1;m.renderOrder=2;
 const tube=(a,b,r,sd=5)=>P.push([pbRod(a,b,r,sd,true),K]),V=(b,y)=>{const p=PL.at(b,off);return new THREE.Vector3(p.x,y+(H[((Math.round(b/ds)%N)+N)%N]||0),p.z)},A=PL.na*ds,M=PL.nf*ds;/* el muro no mide lo mismo antes que después de la largada */
 for(let b=-A+ds;b<M-ds;b+=kk){tube(V(b,1.1),V(b,y1+.02),.032);const e=Math.min(M-ds,b+kk);tube(V(b,y1),V(e,y1),.026);tube(V(b,PBX.rl),V(e,PBX.rl),.018,4)}
 const g=mesh(merge(P),lam(0xffffff,{vertexColors:true}),false,true);g.userData.rj=1}
const fenM=()=>new THREE.MeshLambertMaterial({color:0xffffff,map:texFence,transparent:true,depthWrite:false,side:THREE.DoubleSide});

/* ---------- un box por equipo ---------- */
// los compañeros comparten box y mecánicos; el jugador tiene el suyo. Si hay más equipos que boxes, se juntan los de un solo auto.
// El más fuerte queda contra la salida: el que va adelante pasa frente a los demás boxes antes de que salga su gente y casi nadie tiene que esperar
function pitBoxes(){const p=trk.pit;if(!p)return;const T=new Map();for(const k of karts){const id=k===player?'':k.tm||'#'+k.id,g=T.get(id);if(g)g.push(k);else T.set(id,[k])}
 const me=T.get('')||[];T.delete('');const L=[...T.values()];while(L.length>PBX.n-1){L.sort((a,b)=>b.length-a.length);const a=L.pop();L[L.length-1]=L[L.length-1].concat(a)}
 const md=a=>a.reduce((s,k)=>s+karts.indexOf(k),0)/a.length;p.tm=[me,...L.sort((a,b)=>md(a)-md(b))].map((ks,j)=>{for(const k of ks)k.bx=j;return ks})}
// metros desde la línea de largada (negativos antes) sobre el eje de la pista y sobre la calle de boxes, y lo que falta hasta el box (negativo si ya pasó)
const pitB=k=>{const N=trk.N,i=k.idx;return(i>N/2?i-N:i)*trk.ds+(k.x-trk.px[i])*trk.tx[i]+(k.z-trk.pz[i])*trk.tz[i]},pitL=k=>trk.pit.dOf(pitB(k)),boxD=k=>trk.pit.box[k.bx|0].D-pitL(k);

/* ---------- recorridos ----------
   Lo que se mueve sobre el riel es el eje trasero, que no dobla: la trompa barre por delante y la cola corta por adentro, como en un auto de verdad.
   Los perfiles salieron de una búsqueda numérica que maximiza la distancia entre el contorno del auto y cada persona, pistola, gato y rueda:
   entrada con el box anterior libre (0,45 m) y ocupado (0,38 m, más cerrada y despacio); salida con el siguiente libre (0,45 m) y con su gente
   afuera, para el box pegado al del jugador (0,44 m) y para el resto (0,33 m).
   [desde, hasta (metros del centro del box al eje trasero), pendiente en 5 nudos, frenada o aceleración m/s²] */
const RAIL=[{a:-28.97,b:-4.77,k:[.208,.458,.772,.987,.524],d:10},{a:-25.51,b:-4.97,k:[.008,.135,.392,.833,.34],d:7},{a:2.19,b:26,k:[.711,.761,.756,.446,.204],d:9.5},{a:1.05,b:21.82,k:[.587,.936,.598,.35,.158],d:7},{a:-.61,b:16.77,k:[.366,.889,.83,.335,.02],d:6}].map(r=>{const c=[0,0,...r.k,0,0],n=160,s=[],f=[0];for(let i=0;i<=n;i++){const u=i/n*(c.length-2),j=Math.min(c.length-3,u|0),q=u-j;s.push(.5*(1-q)*(1-q)*c[j]+(.5+q-q*q)*c[j+1]+.5*q*q*c[j+2]);if(i)f.push(f[i-1]+(s[i]+s[i-1])/2/n)}const t=f[n];r.f=f.map(v=>v/t);r.s=s.map(v=>v/t);return r});
// fracción recorrida de costado y pendiente (por metro) con el eje trasero en u
const railF=(r,u)=>{const L=r.b-r.a,t=clamp((u-r.a)/L,0,1)*160,i=Math.min(159,t|0),w=t-i;return[lerp(r.f[i],r.f[i+1],w),lerp(r.s[i],r.s[i+1],w)/L]};
const RAX=-1.7;// eje trasero del auto con el que se calcularon los perfiles
// ubica el auto con el eje trasero en u (metros desde el centro del box) y a metros hacia el garage, con pendiente m
function railPut(k,c,u,a,m){const p=trk.pit,A=k.rz,q=p.at(p.bOf(c.D+u),p.bx+a),w=sstep(9,3,Math.abs(u-A)),l=Math.hypot(1,m);
 // cerca del box manda el marco recto del box; más lejos, la curva de la calle
 let fx=q.tx,fz=q.tz,nx=q.nx,nz=q.nz,x=q.x,z=q.z;if(w>0){x=lerp(x,c.x+c.tx*u+c.nx*a,w);z=lerp(z,c.z+c.tz*u+c.nz*a,w);fx=lerp(fx,c.tx,w);fz=lerp(fz,c.tz,w);nx=lerp(nx,c.nx,w);nz=lerp(nz,c.nz,w)}
 const hx=(fx+nx*m)/l,hz=(fz+nz*m)/l;k.x=x-A*hx;k.z=z-A*hz;return Math.atan2(hx,hz)}
/* fuera del riel el volante va solo. Si el auto viene corrido (un toque, una maniobra justo antes de entrar) se lo arrima de a poco al recorrido, para
   que llegue a la punta del muro del lado de los boxes; y si quedó clavado sin nadie adelante, a los 2,5 s se lo endereza en el carril. */
const pitTope=(k,o)=>{const s=trk.pit.s,l=k.plm??1e3;return l<1e3?s*Math.min(o*s,Math.max(l,1.3-trk.W/2)):o};// hasta dónde se puede arrimar con otro al lado
function pitGuia(k,dt){const i=k.idx,t=pitTope(k,pitOff(k,i)),e=t-latOff(k),m=Math.abs(e),q=k.vf<1.2&&(k.vtl??99)>3;
 if(m>.7&&k.vf>3){const u=Math.min((m-.7)*1.8,6,k.vf*.16)*dt*Math.sign(e);k.x+=trk.nx[i]*u;k.z+=trk.nz[i]*u}
 k.ps=q?(k.ps||0)+dt:0;if(k.ps>2.5){k.ps=0;k.x=trk.px[i]+trk.nx[i]*t;k.z=trk.pz[i]+trk.nz[i]*t;k.h=Math.atan2(trk.tx[i],trk.tz[i]);k.steer=0;k.vf=4;k.vx=Math.sin(k.h)*4;k.vz=Math.cos(k.h)*4;k.ghost=2}}
function pitRail(k,dt){if(!k.pk&&k.pitPh!==3&&(k.pitPh<4||k.px))pitGuia(k,dt);if(k.pitPh===1)return;const p=trk.pit,c=p.box[k.bx|0],Y=p.bx-p.ln,A=k.rz=k.rz||(k.T&&k.T.rz)||RAX,sh=A-RAX;
 if(k.pitPh===3){k.h=railPut(k,c,A,0,0);k.vx=k.vz=k.vf=0;return}
 let r=k.pk;
 if(!r){if(k.pitPh===4){if(k.px)return;r=k.pk={r:RAIL[k.bx&&(c.cv>.3||pitSoon(k.bx-1))?k.bx>1?4:3:2],u:A,e:0,m:0,v:.4,out:1,h:k.h}}
  else{const u=-boxD(k)+A;if(u<RAIL[0].a+sh||u>A)return;if(pitWait(k))return;
   // desvío y rumbo con los que llega: se corrigen de a poco en los primeros 12 m
   const X=k.x,Z=k.z,q=p.at(pitB(k)+A/c.g,0),a=latOff(k)*p.s-p.bx,th=cwWrap(k.h-Math.atan2(q.tx,q.tz)),sg=(q.nx*q.tz-q.nz*q.tx)>0?1:-1,m=clamp(Math.tan(th*sg),-.3,.3),Q=RAIL[pitBusy(k.bx+1)?1:0];let f0;
   // en una recta curva (Mónaco) el metro del riel no es el mismo que el del eje de la pista: se busca el que cae justo donde está el auto
   let U=u,g=a+A*Math.sin(Math.atan(m));for(let j=0;j<4;j++){const h=railPut(k,c,U,g,m),ex=X-k.x,ez=Z-k.z,n=p.at(p.bOf(c.D+U),0);U+=ex*Math.sin(h)+ez*Math.cos(h);g+=clamp(ex*n.nx+ez*n.nz-(ex*Math.sin(h)+ez*Math.cos(h))*(n.nx*Math.sin(h)+n.nz*Math.cos(h)),-1,1)}k.x=X;k.z=Z;f0=railF(Q,U-sh);
   r=k.pk={r:Q,u:U,u0:U,e:g+Y*(1-f0[0]),m:m-Y*f0[1],v:Math.max(4,Math.min(PITV,k.vf)),h:k.h}}}
 const R=r.r,out=r.out,go=Math.max(0,out?R.b-r.u:A-r.u);let v=r.v;
 if(out)v=Math.min(PITV,v+R.d*dt,k.vtl??99);else v=Math.max(.9,Math.min(v+6*dt,PITV,Math.sqrt(2*R.d*go+.4),k.vtl??99));
 const ir=u=>{const f=railF(R,u-sh);let a=out?-Y*f[0]:-Y*(1-f[0]),m=out?-Y*f[1]:Y*f[1];
  if(!out){const t=(u-r.u0)/12;if(t<1){const t2=t*t,t3=t2*t;a+=r.e*(2*t3-3*t2+1)+r.m*12*(t3-2*t2+t);m+=r.e*(6*t2-6*t)/12+r.m*(3*t2-4*t+1)}}
  return railPut(k,c,u,a,m)};
 // cuánto avanza el riel para que el auto se mueva v·dt de verdad: en una curva el metro del riel mide otra cosa
 const ps=railF(R,r.u-sh);let du=v*dt/Math.hypot(1,ps[1]*Y);r.v=v;if(du>0&&r.u+du<A-.02||out){ir(r.u);const x=k.x,z=k.z;ir(r.u+du);const l=Math.hypot(k.x-x,k.z-z);if(l>1e-5)du*=clamp(v*dt/l,.25,3)}r.u+=du;
 if(!out&&r.u>A-.02){k.pk=0;k.steer=0;k.h=railPut(k,c,A,0,0);pitStop(k);return}
 const h=ir(r.u);if(dt>0){const w=cwWrap(h-r.h)/Math.max(.004,v*dt),S=clamp(Math.atan(w*(k.T&&k.T.fz?k.T.fz-A:3.4))/((k.T&&k.T.steerMax)||.4),-1,1);k.steer+=(-S-k.steer)*Math.min(1,dt*14)}
 r.h=k.h=h;k.vf=v;k.vx=Math.sin(h)*v;k.vz=Math.cos(h)*v;
 if(out&&r.u>=R.b+sh){k.pk=0;k.px=1}}
const cwWrap=x=>{while(x>Math.PI)x-=2*Math.PI;while(x<-Math.PI)x+=2*Math.PI;return x};

/* ---------- tránsito ----------
   El que entra barre el lado de la calle del box anterior. Entonces: un rival espera en el carril, 31 m antes, hasta que la gente de ese box
   se corrió; y esa gente no sale mientras le falte pasar a un auto del box siguiente que viene adelante del suyo. Nadie arranca con otro encima,
   y el que viene por el carril frena si alguien está por salir. Cada espera depende de un auto que va más adelante, así que la calle no se traba.
   Si nadie mira de cerca, no se espera por los mecánicos: solo importa que el box esté libre. Y si atrás viene el jugador, se espera menos: a los 5 s sigue de largo. */
const pitVe=k=>{if(!CREW.grp)return false;if(player.pitPh)return true;const c=trk.pit.box[k.bx|0],x=c.x-cam.position.x,z=c.z-cam.position.z,d=Math.hypot(x,z);return d<170||d<170+Math.max(0,player.vf)*5&&x*Math.sin(player.h)+z*Math.cos(player.h)>0},// se ve, o se va a ver en los próximos cinco segundos
 pitHar=k=>(k.wt||0)>(player.pitPh>0&&player.pitPh<3&&pitL(player)<pitL(k)?5:24);// ya esperó bastante
const pitIn=o=>!o.dnf&&(o.pitPh>0&&o.pitPh<4||o.pitPh===4&&!o.px),pitVa=o=>!o.dnf&&(o.pitPh===1||o.pitPh===2),crewOf=j=>CREW.list.find(c=>c.j===j);
// hay gente afuera en el box j (llamados, trabajando o volviendo), o está por salir porque su auto viene en camino
const pitBusy=j=>{const c=crewOf(j);return!!c&&c.st>0},pitSoon=j=>pitBusy(j)||karts.some(o=>o.bx===j&&pitVa(o));
// queda alguien del box j por donde barre el que entra en el siguiente
const pitBarre=j=>{const c=crewOf(j);return!!c&&c.st>0&&c.sl>=0&&c.P.some(P=>P.act&&P.a<2.7)};
// los mecánicos del box j esperan adentro: por adelante de su auto viene uno que tiene que barrer el lugar para entrar en el siguiente
const pitPass=(j,k)=>j>0&&karts.some(o=>{if(o.bx!==j-1||!pitVa(o)||o===player&&o.pk&&o.pk.r!==RAIL[0])return false;const d=boxD(o);return d>8&&d<190&&d-boxD(k)<pbxD(j-1,0)-pbxD(j,0)});
// el compañero todavía está en el box
const pitTaken=k=>karts.some(o=>o!==k&&o.bx===k.bx&&!o.dnf&&(o.pitPh===3||o.pitPh===4&&!o.px&&boxD(o)>-14||o.pitPh===2&&o.pk));
// los de su propio box todavía están cruzando por donde va a frenar (dos paradas seguidas del mismo equipo)
const pitCruza=k=>{const c=crewOf(k.bx);return!!c&&c.k===k&&c.st===1&&c.sl>=0&&c.P.some(P=>P.act&&(P.ft&&P.s<0||P.ga<-1.2&&P.a-P.ga>.5))};
// hay un auto parado en el carril entre él y su box: la cola le tapa el giro
// ¿espera en el carril? El jugador, que tiene 5 m más de entrada, solo si su propia gente está cruzando
const pitTapa=k=>{const b=pitL(k),p=trk.pit;return karts.some(o=>{if(o===k||o.dnf||o.pk||!(o.pitPh===2||o.pitPh===4)||o.vf>5||Math.abs(latOff(o)*p.s-p.ln)>1.8)return false;const d=pitL(o)-b;return d>0&&d<boxD(k)+5})};
const pitWait=k=>pitTaken(k)||pitTapa(k)||pitVe(k)&&(pitCruza(k)||k!==player&&(/* su gente todavía no pudo salir */pitPass(k.bx,k)||pitBarre(k.bx+1)||karts.some(o=>o.bx===k.bx+1&&!o.dnf&&(o.pitPh===3||o.pitPh===4&&!o.px&&boxD(o)>-9||o.pitPh===2&&pitB(o)>pitB(k)&&boxD(k)<75))));
/* ¿puede entrar un rival en esta vuelta? No, si su box está en uso, si los del anterior van a estar afuera, o si va pegado atrás del auto que
   entra en el siguiente (sus mecánicos no llegarían a salir). Sigue una vuelta más; en la última oportunidad entra igual y, si hace falta, espera. */
function pitFree(k){if(k===player||RC.pit&&!k.pitDone&&k.lap>=laps-1)return true;const ur=cliUrge(k);for(const o of karts){if(o===k||!pitIn(o))continue;const d=o.bx-k.bx;if(ur){if(d===0&&o.pitPh<3&&boxD(o)>60)return false;continue}if(d===0||(laps>3||player.pitReq||player.pitPh)&&(d===1||d===-1&&o.pitPh<3&&pitB(o)-pitB(k)<80))return false}return true}
/* vueltas de parada de los rivales. Se parte de la estrategia de neumáticos de cada uno y se reparten hasta que compañeros y vecinos de box
   caigan lo menos posible en la misma; en la última vuelta para parar pesa más, porque ya no se puede dejar para la siguiente. */
function pitSpread(){const A=karts.filter(k=>k.ai&&k!==player),mx=Math.max(1,laps-1);for(const k of A)k.ai.pl0=k.ai.pitLap=clamp(k.ai.pitLap,1,mx);if(mx<2)return;
 for(let n=0;n<8;n++){let ch=0;for(const k of A){let bl=k.ai.pitLap,bc=1e9;for(let l=1;l<=mx;l++){const u=l===mx?1.5:1;let c=Math.abs(l-k.ai.pl0)*.22+(l===k.ai.pitLap?-.01:0);for(const o of A)if(o!==k&&o.ai.pitLap===l){const d=Math.abs(o.bx-k.bx);c+=d===0?1.6*u:d===1?u:.06}if(c<bc){bc=c;bl=l}}if(bl!==k.ai.pitLap){k.ai.pitLap=bl;ch=1}}if(!ch)break}}
// velocidad máxima en la calle: sigue al de adelante en vez de pasarlo por encima y le deja lugar al que está por arrancar
function pitGap(k){const p=trk.pit,N=trk.N,me=pitL(k),oL=latOff(k)*p.s,sal=!!(k.pk&&k.pk.out);let v=99;
 for(const o of karts){if(o===k||!o.pitPh||o.dnf)continue;const i=o.idx;if(!(i>=N-p.n-Math.round(130/trk.ds)||i<p.n+2))continue;const d=pitL(o)-me;if(d<=0||d>60)continue;
  if(o.pitPh===3){if(k.pk&&!sal||!(o===player?o.pitT<=1.6:k!==player&&(o.hold||0)>1.2))continue;const f=d-10,vf=Math.max(0,k.vf);if(f>0&&vf*vf<2*9*f)v=Math.min(v,Math.sqrt(2*7*Math.max(0,f-1)));continue}
  // el que sale ya tiene su lugar en el carril; al que entra se lo pasa cuando lo dejó libre, salvo que uno mismo venga saliendo
  const so=o.pitPh===4&&!o.px;if(!so&&!sal&&Math.abs(latOff(o)*p.s-oL)>2.4||sal&&o.pitPh===2&&boxD(o)<2)continue;v=Math.min(v,Math.sqrt(Math.max(0,o.vf*o.vf*.9+2*7*(d-(so||sal?8.6:7.2)-Math.max(0,k.vf)*.12))))}
 if(k.pitPh===2&&!k.pk&&boxD(k)<75&&pitWait(k)){
  // si la parada del vecino (o la del compañero) se hizo larga, un rival no le pasa por encima a nadie: sigue de largo y para en la vuelta siguiente
  if(k!==player&&!pitTapa(k)){k.wt=(k.wt||0)+1/120;if(pitHar(k)&&!((crewOf(k.bx+1)||0).st===3)){k.pitPh=4;k.px=1;k.wt=0;return v}}
  v=Math.min(v,Math.sqrt(2*7*Math.max(0,boxD(k)-31)))}
 return v}
/* un rival ya listo espera en el box si alguien pasa por el carril y no llega a frenar, si adelante el carril está trabado o si el jugador está
   entrando en el box de al lado o a punto de salir de él */
function pitHold(k){if(k===player)return false;const p=trk.pit,me=pitL(k),h=k.hold=(k.hold||0)+1/120;if(h>45)return false;
 for(const o of karts){if(o===k||!o.pitPh||o.dnf)continue;const d=me-pitL(o),v=Math.max(0,o.vf);if(o===player&&k.bx===1){if(o.pitPh===2&&d<70||o.pitPh===3&&o.pitT<1.6)return true}
  if(o.pitPh===3||d>60||d<-27||Math.abs(latOff(o)*p.s-p.ln)>(o.pitPh===4&&!o.px?9:1.8))continue;
  if(d<4.5?d>-9&&v>.5||v<9:v>.5&&(v*v>2*8*(d-9)||h<1.2&&d<40&&v>3))return true}
 return false}
