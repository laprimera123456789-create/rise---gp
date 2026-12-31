/* piloto.js — el que maneja es una persona, no un muñeco atado al volante.
   Antes la cabeza giraba con el volante y el torso estaba quieto. Ahora hay cuatro cosas, como en las tomas reales a bordo:
   1. La mirada va adelante del auto: busca la curva algo más de un segundo antes de llegar, y la cabeza llega antes que las manos.
   2. La cabeza se inclina hacia adentro según lo cerrada que es la curva (Zikovitz y Harris, 1999: en quien conduce depende de lo que ve del camino y casi nada
      de la fuerza), y la fuerza la empuja hacia afuera como a cualquier peso: unos 7 kg de cabeza y casco sobre un cuello que cede y vuelve.
      En una horquilla gana lo primero; en una curva a fondo, lo segundo. Frenando se va hacia adelante y en los pianos cabecea.
   3. En el karting el tronco también trabaja: la butaca sostiene la cadera y de ahí para arriba el cuerpo cede hacia afuera, y los hombros acompañan al volante.
   4. Las manos hacen algo: cada cambio es un tirón corto de la leva (derecha sube, izquierda baja), y en el límite de adherencia el volante lleva correcciones chicas.
   Mira al que tiene al lado, controla los espejos en las rectas y, detenido en boxes, espera al que da la salida.
   Todo son resortes amortiguados movidos por las fuerzas del auto: no hay dos curvas iguales ni un gesto que se repita en ciclo. */
const PIO={g:9.81,d:Math.PI/180};
const pioNace=k=>({x:new Float32Array(8),v:new Float32Array(8),ax:0,ay:0,az:0,v0:k.vf||0,h0:k.h,y0:0,vy:0,n:0,t:0,s:((k.num||k.idx||1)*7.31)%6.28,g0:k.gear||0,dr:!!k.drsOn,tL:9,tR:9,tB:9,gz:0,gf:0,nx:1.5+Math.random()*3,cw:0,R:new THREE.Quaternion(),tq:false,pL:0,pR:0,pB:0,st:0});
// resorte amortiguado, a pasos cortos: w, qué tan rápido responde (rad/s); z, cuánto rebota (1 = nada)
function pioRes(P,i,a,w,z,dt){const n=Math.max(1,Math.ceil(dt*120)),h=dt/n;for(let j=0;j<n;j++){P.v[i]+=((a-P.x[i])*w*w-2*z*w*P.v[i])*h;P.x[i]+=P.v[i]*h}return P.x[i]}
// tirón de la mano: sube en 45 ms, sostiene 40 y afloja en 120
const pioPulso=t=>t<.045?sstep(0,.045,t):t<.085?1:1-sstep(.085,.205,t);
const pioW=a=>Math.atan2(Math.sin(a),Math.cos(a));
// a quién mira: al que va al lado; si hay alguien pegado atrás, a los espejos; en una recta tranquila, de vez en cuando
function pioMira(k,P,F,recto){const s=Math.sin(k.h),c=Math.cos(k.h),r=Math.random();let l0=0,at=false;for(const o of karts){if(o===k||o.dnf)continue;const x=o.x-k.x,z=o.z-k.z,f=x*s+z*c,l=x*c-z*s;if(Math.abs(f)<(F?6:3)&&Math.abs(l)<(F?6:4.5)&&(!l0||Math.abs(l)<Math.abs(l0)))l0=l;if(f<-4&&f>-24&&Math.abs(l)<5)at=true}
 if(l0){P.gz=Math.sign(l0)*(F?25:40);P.gf=P.t+.34+.2*r;P.nx=P.gf+.9+1.4*r}else if(recto&&(at||r<.6)){P.gz=(Math.random()<.5?1:-1)*(F?17:34);P.gf=P.t+.3+.12*r;P.nx=P.gf+(at?1.6+2.2*r:4+6*r)}else P.nx=P.t+.7+r}
/* por cuadro. Deja la cabeza en m.hd.rotation, el giro del tronco en P.R y los tirones de las manos, y devuelve el volante con sus correcciones */
function pioPaso(k,dt){const m=k.m,T=m.T,F=T.type==='f',D=PIO.d,P=k.pi||(k.pi=pioNace(k)),X=P.x;m.pi=P;const v=k.vf||0,av=Math.abs(v);
 if(dt>0){dt=Math.min(dt,.1);P.t+=dt;const dh=pioW(k.h-P.h0),dv=v-P.v0,y=m.g.position.y+m.b.position.y,vy=(y-P.y0)/dt;P.v0=v;P.h0=k.h;P.y0=y;
  // un corte (repetición, reinicio) no es un golpe
  if(!P.n||Math.abs(dh)>.6||Math.abs(vy)>25){P.n=1;P.vy=0;P.az=0}else{const q=1-Math.exp(-dt*15),rp=state==='replay'||k.aX===undefined;P.ax+=(clamp((rp?dv/dt:k.aX)/PIO.g,-8,8)-P.ax)*q;P.ay+=(clamp((rp?v*dh/dt:k.aY)/PIO.g,-7,7)-P.ay)*q;P.az+=(clamp((vy-P.vy)/dt/PIO.g,-2.5,2.5)-P.az)*(1-Math.exp(-dt*26));P.vy=vy}
  const ax=P.ax,ay=P.ay,t=P.t,s=P.s,N=trk.N,ds=trk.ds,i0=(k.idx|0)%N,A=i=>Math.atan2(trk.tx[i%N],trk.tz[i%N]),L=clamp(av*1.15,7,130),L2=clamp(av*.6,6,70),a0=A(i0),far=A(i0+Math.max(1,Math.round(L/ds))),kc=pioW(A(i0+Math.max(1,Math.round(L2/ds)))-a0)/L2,ab=Math.abs;
  let gy=pioW(far-k.h)*.74/D,gp=0,wy=9.5;const mx=F?33:46,parado=av<1.2,box=k.pitPh===3;
  if(box){/* en la parada: al frente, un espejo, el otro, y después la mano del que da la salida, hasta que baja */const q=P.st+=dt,sg=trk.pit?-trk.pit.s:1;gy=q<.55?0:q<1.05?-sg*22:q<1.5?sg*22:sg*31;gp=q<1.5?0:3;wy=13}
  else{P.st=0;if(state==='countdown'){/* en la grilla: respira, mira a los costados y termina en las luces */const u=typeof cdT==='number'?cdT:3;gy=6*Math.sin(t*.9+s)+4*Math.sin(t*2.1+s*2);gp=u<4?-5:0}
   else if(k.dnf&&av<2){/* afuera: baja la cabeza y niega */gy=7*Math.sin(t*3.4)*Math.exp(-Math.max(0,t-(P.td||(P.td=t)))*.5);gp=15}
   else if(parado)gy*=.45;else{if(t>P.nx)pioMira(k,P,F,ab(kc)*av<.09&&ab(ax)<1.2);if(t<P.gf){gy=gy*.35+P.gz;wy=18}}}
  // cabeza: giro, inclinación y cabeceo (grados)
  const c0=F?8.5:12,sg=Math.sign(kc),ad=c0*(1-Math.exp(-ab(kc)/.022))*sstep(2,9,av),golpe=q=>ab(q)>5?Math.sign(q)*(ab(q)-5)*4:0;
  pioRes(P,0,clamp(gy,-mx,mx),wy,.92,dt);
  pioRes(P,1,clamp(-sg*ad+ay*(F?1.15:1.7)+golpe(ay),-(F?9:11),F?9:11),10.5,.6,dt);
  pioRes(P,2,clamp(gp+(ax<0?-ax*(F?1.6:2.6):-ax*.9)-golpe(ax)+.35*Math.sin(t*1.7+s),-8,21),11.5,.55,dt);
  pioRes(P,6,P.az*1.5,17,.32,dt);
  // tronco (karting): cede hacia afuera, se va adelante al frenar y acompaña al volante
  if(!F){pioRes(P,3,clamp(ay*2.5,-7,7),12,.6,dt);pioRes(P,4,clamp(ax<0?-ax*3.2:-ax*1.2,-2.5,7)+P.az*.7,12.5,.55,dt);pioRes(P,5,-(k.steer||0)*7,14,.85,dt)}
  // manos: levas, botón del alerón y correcciones
  const g=k.gear|0;if(g!==P.g0){if(P.g0>0&&g>0){if(g>P.g0)P.tR=0;else P.tL=0}P.g0=g}if(!!k.drsOn!==P.dr){P.dr=!!k.drsOn;P.tB=0}P.tL+=dt;P.tR+=dt;P.tB+=dt*.8;P.pL=pioPulso(P.tL);P.pR=pioPulso(P.tR);P.pB=pioPulso(P.tB);
  const li=clamp((ab(ay)/(F?2.6:1.7)-.5)/.5,0,1)*sstep(6,14,av);P.cw=li*.017*(.55*Math.sin(t*19.5+s)+.3*Math.sin(t*33+s*2)+.6*Math.sin(t*11.3+s*3))+(k.kerb&&av>9?.013*Math.sin(t*58+s):0)}
 m.hd.rotation.set((X[2]+X[6])*D,X[0]*D,X[1]*D);if(P.tq=!F)P.R.setFromEuler(_qe.set(X[4]*D,X[5]*D,X[3]*D));return clamp((k.steer||0)+P.cw/(T.swMax||1),-1.05,1.05)}
