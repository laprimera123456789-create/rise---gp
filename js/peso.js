'use strict';
/* ================= peso del auto =================
   Por qué los autos parecían flotar (medido cuadro por cuadro en una vuelta): en cada curva iban cruzados 4 a 6 grados de su trayectoria, la carrocería
   rolaba 0,2 grados y cabeceaba tarde, la goma tocaba el piso en una línea, y sobre un piano o largando chispas la cámara saltaba al azar en cada cuadro.
   Acá la carrocería es una masa sobre resortes (sube, cabecea y rola con la frenada, la curva, la carga aerodinámica, las lomas y los pianos), cada rueda
   copia la altura de lo que pisa y se aplasta con la carga que lleva, y el auto apunta casi adonde va.
   Todo es a la vista: la física de manejo, los rivales y los tiempos no cambian.
   f: frecuencia de la suspensión (Hz) · z: amortiguamiento · p, r: cabeceo y rolido (radianes por m/s²) · a: cuánto baja a fondo por la carga (m)
   s: cuánto se aplasta la goma (m) · l, t: cuánta carga pasa de un eje al otro y de un lado al otro (por m/s²) */
const PES={fm:{f:4.6,z:.60,p:.00042,r:.00034,a:.013,s:.012,l:.010,t:.011},f2:{f:4.2,z:.58,p:.00050,r:.00042,a:.012,s:.012,l:.012,t:.013},f3:{f:4,z:.57,p:.00058,r:.00050,a:.011,s:.011,l:.014,t:.015},
 freg:{f:3.7,z:.55,p:.00088,r:.00090,a:.007,s:.011,l:.020,t:.022},f4:{f:3.5,z:.53,p:.00100,r:.00100,a:.006,s:.010,l:.022,t:.026},kart:{f:6,z:.45,p:.00095,r:.00110,a:0,s:.0045,l:.026,t:.026}};
// movimiento continuo y repetible (no sorteado en cada cuadro): suma de ondas que no coinciden entre sí
const pesoOnda=(t,f,s)=>Math.sin(t*f*6.2832+s)*.55+Math.sin(t*f*9.71+s*2.3)*.30+Math.sin(t*f*4.13+s*4.1)*.15;
/* por paso de física: aceleraciones filtradas y ángulo entre adonde apunta y adonde va */
function pesoPaso(k,dt,v0){const q=Math.min(1,dt*24),s=Math.sin(k.h),c=Math.cos(k.h),v=Math.abs(k.vf);k.aX=(k.aX||0)+(clamp((k.vf-v0)/dt,-70,45)-(k.aX||0))*q;k.aY=(k.aY||0)+(clamp(k.vf*(k.wy||0),-60,60)-(k.aY||0))*q;
 const g=k.vf>3?clamp(Math.atan2(k.vx*c-k.vz*s,v),-.7,.7)*sstep(3,8,v):0;k.ga0=k.ga||0;k.ga=k.ga0+clamp((g-k.ga0)*Math.min(1,dt*30),-1.4*dt,1.4*dt)}
// cuánto del ángulo se muestra: poco en una curva normal, entero en un trompo o con el auto golpeado
const pesoAng=k=>{const g=k.gaI??k.ga??0,a=Math.abs(g),s0=.34+.24*(typeof CLI!=='undefined'?cliAgK(k):0);return g*(1-s0)*(1-sstep(.17,.45,a))};
// ángulo de las ruedas de adelante: el que pide el radio de la curva más lo que se deforma la goma. A 250 km/h son 3 grados, no 14
function pesoDir(k,T){const v=Math.abs(k.vf),m=T.steerMax,L=T.fz-T.rz,a=-k.steer*m;if(v<3)return a;const d=clamp(Math.atan(L*(k.wy||0)/Math.max(v,3))-k.steer*(T.type==='kart'?.07:.05),-m,m);return a+(d-a)*sstep(3,9,v)}
/* por cuadro. e: cuánto sobresale una rueda del plano de las otras tres (metros) */
function pesoKart(k,dt,e,rig){const m=k.m,T=m.T,F=T.type==='f',P=PES[F?CATS[k.ci].id:'kart']||PES.fm,b=m.b,q=k.pe||(k.pe={z:-P.s,p:0,r:0,vz:0,vp:0,vr:0,gd:k.gd,gp:0,gr:k.gr,t:k.idx||0,c:0,n:0}),t=trk,v=Math.abs(k.vf),u=Math.min(1.1,v/k.st.vmax),aX=k.aX||0,aY=k.aY||0,o=rig?.6:1;
 // pendiente y curvatura del trazado bajo el auto: la pendiente la siguen piso y carrocería juntos; la curvatura comprime o descarga
 let gp=k.gp,az=0;if(t.rel){const N=t.N,i=k.idx,ch=Math.sin(k.h)*t.tx[i]+Math.cos(k.h)*t.tz[i],n=Math.max(1,Math.round(1.7/t.ds)),w=Math.max(2,Math.round(6/t.ds)),W=w*t.ds;gp=k.gp+Math.atan((t.H[(i+n)%N]-t.H[(i-n+N)%N])/(2*n*t.ds)*ch);az=clamp(v*v*(t.H[(i+w)%N]-2*t.H[i]+t.H[(i-w+N)%N])/(W*W),-14,14)}q.az=az;/* compresión: con ella el piso toca y larga chispas */
 // si el piso sube de golpe (un piano), la carrocería se queda donde estaba y después lo sigue
 if(q.k!==t||Math.abs(k.gd-q.gd)>.3||Math.abs(gp-q.gp)>.2){q.k=t;q.z=-P.s;q.p=q.r=q.vz=q.vp=q.vr=0}else{q.z-=k.gd-q.gd;q.p-=gp-q.gp;q.r-=k.gr-q.gr}q.gd=k.gd;q.gp=gp;q.gr=k.gr;
 if(dt>0){q.t+=dt;const af=k.off&&!k.asf&&!k.pitPh,ki=k.kerb&&v>4,su=Math.min(1,v/18),T0=q.t,nz=af?7*su:ki?3*su:2.2*u*u*(t.T.urb?1.6:1),fz=af?2.7:ki?5.5:3.4,nr=af?9*su:ki?5*su:.5*u*u;
  const ze=-P.s*(1+.3*u)-P.a*u*u-clamp(az*.0011,-.012,.014),pe=clamp(-aX*P.p,-.026,.026)*o,re=clamp(aY*P.r,-.030,.030)*o,w=P.f*6.2832*(rig?.8:1),K=w*w,C=2*P.z*w,n=Math.max(1,Math.ceil(dt*150)),h=dt/n,Fz=nz*o*pesoOnda(T0,fz,1.7),Fr=nr*o*pesoOnda(T0,fz*.8,4.4),Fp=nr*.6*o*pesoOnda(T0,fz*.9,2.9);
  for(let i=0;i<n;i++){q.vz+=(K*(ze-q.z)-C*q.vz+Fz)*h;q.z+=q.vz*h;q.vp+=(K*(pe-q.p)-C*q.vp+Fp)*h;q.p+=q.vp*h;q.vr+=(K*(re-q.r)-C*q.vr+Fr)*h;q.r+=q.vr*h}
  if(q.z<-.028){q.z=-.028;if(q.vz<0)q.vz*=-.2}q.z=Math.min(q.z,.045);q.p=clamp(q.p,-.045,.045);q.r=clamp(q.r,-.05,.05);
  q.c+=(clamp(aX*.0055,-.22,.16)-q.c)*(1-Math.exp(-dt*3.2))}
 const kb=rig?.35:1;b.position.y=q.z;b.rotation.x=q.p+(k.bP||0)*kb;b.rotation.z=q.r+(k.bR||0)*kb;
 // ruedas: apoyadas, aplastadas según la carga; en el piano aletean apenas
 const ae=F?1+.9*u*u:1,en=1-Math.min(1,Math.max(0,k.bY||0)/.03)/* levantado en boxes, la goma cuelga redonda */,cq=(x,j)=>en*P.s*Math.pow(clamp(x,.12,2.6),.75)+(k.kerb&&v>8?.0035*pesoOnda(q.t,10.5,j*1.9):0),lx=-aX*P.l,ly=aY*P.t,ef=clamp(e,-.03,.03),fy=T.fr,U=m.ru;
 m.fw[0].pv.position.y=fy-cq(ae+lx-ly,0)+ef;m.fw[1].pv.position.y=fy-cq(ae+lx+ly,1)-ef;const l=cq(ae-lx-ly,2)+ef,r=cq(ae-lx+ly,3)-ef;
 if(U&&U.length>3&&U[2].w.parent===m.rw){m.rw.position.y=T.rr;U[2].w.position.y=-l;U[3].w.position.y=-r}else m.rw.position.y=T.rr-(l+r)/2}
// fuera de la pista (hangar, menú, podio) el auto está como se modeló
function pesoCero(k){const m=k.m,T=m.T,U=m.ru;if(!k.pe)return;k.pe=null;m.fw[0].pv.position.y=m.fw[1].pv.position.y=T.fr;m.rw.position.y=T.rr;if(U&&U.length>3&&U[2].w.parent===m.rw)U[2].w.position.y=U[3].w.position.y=0;m.b.position.y=0}
