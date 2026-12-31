'use strict';
/* ================= festejo en la reja =================
   En la última vuelta, los mecánicos del equipo que va primero se trepan a la reja del muro de boxes, apenas pasada la meta, y festejan
   cuando su auto llega: unos arriba, con los pies en el larguero y la cintura contra el caño, con medio cuerpo del lado de la pista; otros
   parados en el muro, agarrados del tejido. Cuántos son depende de la categoría. Si gana el jugador, la cámara los mira (ganador.js).
   En karting no hay muro de boxes: se asoman por arriba de la barrera de cubiertas.
   Usa el mismo cuerpo, buzo y sombreadores que los mecánicos (cuerpo.js), con su propia textura de poses. */
const FEST={grp:null,tx:null,D:null,S:null,P:[],k:null,on:false,e:0,t:0,f:0,cut:0,tv:false,col:null,co2:null,hc:0,x:0,z:0,at:null};
// de la meta hacia adelante. Arriba: a los dos puños, b un puño y la otra mano en el caño, c los brazos en alto, d saluda estirado hacia el auto con
// una mano en el caño. Abajo: l un puño y la otra mano en el tejido, m las dos manos en el tejido, saltando
// altura del piso en karting: el pasto
const FE_G=-.055;
const FS_F='ablcadmbaclabmd',FS_K='abcadb',FNU=[4,4,5,7,8,10,12,15],FE={rail:PBX.rl,top:PBX.rt,wall:1.1};
function festClear(){const F=FEST;ganClear();if(F.grp){scene.remove(F.grp);for(const o of[...F.D,...F.S,F.ap]){o.geometry.dispose();o.material.dispose();if(o.customDepthMaterial)o.customDepthMaterial.dispose()}F.tx.dispose()}
 F.grp=F.tx=F.D=F.S=F.ap=F.k=F.at=null;F.P=[];F.on=F.tv=false;F.e=F.t=F.cut=0}
// karting: del lado de los boxes, atrás de la barrera
function festSide(){const t=trk,g=t.fes;if(!g)return null;const N=t.N,s=g.s;return{o:g.o,at:(b,o)=>{const q=b/t.ds,f=Math.floor(q),w=q-f,i=((f%N)+N)%N,j=(i+1)%N,L=a=>a[i]+(a[j]-a[i])*w;let x=L(t.nx)*s,z=L(t.nz)*s;const l=Math.hypot(x,z);x/=l;z/=l;return{x:L(t.px)+x*o,z:L(t.pz)+z*o,nx:x,nz:z}}}}
function festBuild(){festClear();const F=FEST;if(SIM||!RC||!trk||!CUE.ok||['tt','quali','prac','preview'].includes(RC.mode)||karts.length<2)return;
 const W=trk.W,pit=trk.pit;let o,s;if(pit){o=W/2+PBX.wall+.25;F.at=pit.at}else{const g=festSide();if(!g)return;o=g.o;F.at=g.at}
 const sq=(pit?FS_F:FS_K).slice(0,Math.min((S.set.q|0)>2?8:99,FNU[RC.ci]??6)),n=sq.length,h=i=>((i*.6180339+.37)%1);let b=pit?3.8:2.4;
 for(let i=0;i<n;i++){const c=sq[i],lo=c==='l'||c==='m',p=F.at(b,o),u=h(i),v=h(i*3+5),e=(pit?.62:.7)+v*.09;
  F.P.push({c,lo,b,x:p.x,z:p.z,y:trk.E(p.x,p.z),g:trk.grad(p.x,p.z,.6),yw:Math.atan2(-p.nx,-p.nz)+(u-.5)*.16,sc:.965+u*.065,o:v,f:1.55+u*.55,s:h(i*2+1)<.5?1:-1,k:pit?1:0,q:h(i*7+2)*.98+(h(i*5+1)<(pit?.3:.55)?1:pit&&h(i*11+4)<.28?2:0)});
  // separación real entre hombros: por adentro de una curva, el metro de la pista queda más corto
  for(let j=0;j<40;j++){b+=.05;const q=F.at(b,o);if(Math.hypot(q.x-p.x,q.z-p.z)>=e)break}}
 const m=F.at((b+(pit?3.8:2.4))/2-.3,o);F.x=m.x;F.z=m.z;F.y=trk.E(m.x,m.z);F.o=o;F.hw=Math.hypot(F.P[n-1].x-F.P[0].x,F.P[n-1].z-F.P[0].z)/2;
 const[gx,gz]=trk.grad(m.x,m.z,3),gp={value:new THREE.Vector3(gx,gz,F.y-gx*m.x-gz*m.z)},tx=F.tx=CUE.huesos(n),grp=F.grp=new THREE.Group(),mk=(l,b,lam)=>{const m=CUE.mat({tex:tx,b,lam,team:1,civ:1});if(!lam)vehIbl(m).userData.gp=gp;const o=CUE.lote(CUE.civ[l],m,n);grp.add(o);return o};
 F.D=[mk(0,4),mk(1,3),mk(2,2,true)];
 F.S=[[1,3],[2,2]].map(([l,b])=>{const s=CUE.lote(CUE.civ[l],new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),n,CUE.matS({tex:tx,b,civ:1}));s.receiveShadow=false;s.onBeforeRender=()=>{s.userData.n=s.geometry.instanceCount;s.geometry.instanceCount=0};s.onAfterRender=()=>{s.geometry.instanceCount=s.userData.n};grp.add(s);return s});
 // sombra de contacto de los pies: en el muro, o en el pasto de atrás de las cubiertas
 F.hA=new Float32Array(n*32);grp.add(F.ap=APY.lote(n*4));
 grp.visible=false;scene.add(grp);ganBuild()}
// de qué equipo son: colores del auto que festejan
function festTeam(k){const F=FEST,c=typeof CREW!=='undefined'&&CREW.list.find(c=>c.ks.includes(k));F.k=k;if(c){F.col=c.col;F.co2=c.co2;F.hc=c.hc}else{const b=C(k.color||0xffffff);F.col=b;F.co2=suitCols(b,k.color2).p;F.hc=.2126*b.r+.7152*b.g+.0722*b.b>.42?1:0}}
const festSame=(a,b)=>a===b||!!(a&&b&&trk.pit&&RC.box&&a.bx===b.bx);

/* ---------- poses ----------
   Marco de cada persona: origen al pie de la reja, z hacia la pista (la reja está en z=0), x a lo largo. e = cuánto festeja (0 a 1).
   El festejo es de capturas de personas (tramos encadenados, en ciclo); acá solo se apoyan los pies, se inclina el cuerpo sobre el caño y se
   agarra la mano que se agarra. El brazo libre de las capturas es el derecho; en espejo, el izquierdo. */
const FEC={a:[['punos',.9,3.8],['salta',.75,3]],b:[['puno',1.85,3.95],['salta',3.15,4.4]],c:[['dos',.9,4.4],['ve',.85,3.2]],d:[['uno',.5,1.75],['puno',1.85,3.95]],l:[['salta',3.15,4.4],['puno',1.85,3.95]]};
const _fa=[0,0,0],_fb=[0,0,0],_fc=[0,0,0],_fd=[0,0,0],_fv=(o,x,y,z)=>{o[0]=x;o[1]=y;o[2]=z;return o};
// golpe de puño: sube rápido, se frena arriba y baja más despacio
const festGolpe=x=>{x-=Math.floor(x);return x<.38?sstep(0,.38,x):1-sstep(.5,1,x)};
// una mano agarrada: sobre el caño (con el pulgar por abajo) o colgada del tejido
function festMano(s,w,x,y,z,mesh){if(w<.01)return;const k=s==='l'?1:-1;_fv(_fa,x,y,z);if(mesh){_fv(_fb,0,1,.25);_fv(_fc,-k*.1,-.2,1);_fv(_fd,k,-.9,-.5)}else{_fv(_fb,-k*.2,-.25,1);_fv(_fc,0,-1,-.15);_fv(_fd,k,-.3,-.5)}CUE.grab(s,_fa,_fb,_fc,_fd,w)}
// el brazo libre no atraviesa el tejido: la muñeca queda de este lado
function festFrena(s,z){const U=CUE,p=U.p,i=s==='l'?7:11,w=(i+2)*3,e=(i+1)*3,a=i*3;if(p[w+2]>z)U.ik(i,i+1,i+2,p[w],p[w+1],z,p[e]-(p[a]+p[w])/2,p[e+1]-(p[a+1]+p[w+1])/2-.05,p[e+2]-(p[a+2]+z)/2-.1,1)}
// sube o baja el cuerpo hasta que la cadera quede a l metros del tobillo (0,878 = pierna estirada)
const festCad=(y,l)=>{const p=CUE.p;CUE.move(0,y+l-(p[43]+p[55])/2,0)};
function festPose(P,t,e,tx,ty,tz){const U=CUE,p=U.p,s=P.sc,c=P.c,ah=.078,k=P.s,L=FEC[c],w=L?sstep(.08,.45,e):0,ho=k>0?'l':'r',li=k>0?'r':'l';
 U.samp(_T,'idle',t+P.o*17);if(w>0){U.cadena(_K,L,t*(.88+.26*P.o)+P.o*11);U.mix(_T,_T,_K,w)}U.fk(_T);if(k<0)U.espejo();
 // cuánto flexiona las piernas en la captura: en la reja se nota menos, con los pies en el caño
 const fl=clamp(.945-p[1],0,.16),q=Math.sin(t*.7+P.o*9)*.5+.5;
 if(P.lo){// parado en el muro, pegado al tejido
  const y0=FE.wall/s,ju=c==='m'?Math.abs(Math.sin((t*P.f+P.o*7)*Math.PI))*e:0,hy=(FE.wall+1.52)/s;
  U.move(-p[0],y0,-.22-p[2]);U.lean(.05,-k*(c==='l'?.36*w:0)+.06*Math.sin(t*1.1),0);festCad(y0+ah+ju*.05,.866-.5*fl-.05*e*(c==='m'?1-ju:0));
  U.pie('l',.13,y0+ah+ju*.05,-.19,.25,0,1);U.pie('r',-.13,y0+ah+ju*.05,-.195,-.25,0,1);
  if(c==='l'){festMano(ho,1,k*.3,hy+.1*q,-.035,1);festMano(li,1-w,-k*.26,hy-.12,-.035,1);if(w>.5)festFrena(li,-.12)}
  else{festMano('l',1,.3,hy+.08*q,-.035,1);festMano('r',1,-.31,hy+.16-.1*q,-.035,1)}}
 else if(!P.k&&(c==='a'||c==='c')){// karting: parado en el piso atrás de las cubiertas, el cuerpo entero es de la captura
  U.move(0,0,-.3);const l=U.low();if(l<0)U.move(0,-l,0);U.puntas();const y=(.93-FE_G)/s;festMano('l',1-w,.33,y,.1,0);festMano('r',1-w,-.33,y,.1,0)}
 else{// trepado: pies en el larguero, cintura contra el caño y el torso del lado de la pista (en karting, inclinado sobre las cubiertas)
  const re=P.k,y0=re?(FE.rail+.018)/s:0,yh=(re?FE.top+.026:.9-FE_G)/s+.03,zf=re?-.17:-.2,zp=re?-.225:-.24,zh=re?.01:.12,ln=re?1:.6;
  const hip=(c==='c'?.24:.34)*ln*(.7+.3*e),sp=((c==='c'?.02:c==='d'?.34:.16)*(.5+.5*e)+.03*Math.sin(t*1.3+P.o*5))*ln;
  U.move(-p[0],y0,0);U.turn(0,U.ax(1,0,0,hip));U.turn(14,U.ax(1,0,0,-hip));U.turn(18,U.ax(1,0,0,-hip));U.move(0,0,zp-p[2]);
  U.lean(sp,c==='d'?k*.24:c==='b'?k*.1:.08*Math.sin(t*.9+P.o*4),0);
  festCad(y0+ah,.864-.4*fl);U.pie('l',.1,y0+ah,zf,.5,0,.8);U.pie('r',-.1,y0+ah,zf-.005,-.5,0,.8);
  const h2=c==='a'||c==='c';festMano(ho,h2?1-w:1,k*(h2?.33:.36),yh,zh,0);festMano(li,1-w,-k*.33,yh,zh,0)}
 U.look(tx,ty,tz,.8)}

/* ---------- cuadro a cuadro ---------- */
function festUpdate(dt){const F=FEST;if(!F.grp)return;F.f++;
 const dc=Math.hypot(F.x-cam.position.x,F.z-cam.position.z);
 // aparece con el primero en la segunda mitad de la última vuelta; si cambia la punta mientras nadie los ve, se trepan los del otro equipo
 if((state==='race'||state==='done')&&(F.f%12===0||!F.k&&state==='done')){const L=ranking()[0];if(L&&!L.dnf&&(L.fin||L.lap>=laps&&(laps+1)*trk.N-L.prog<trk.N*.42)){if(!F.on||!festSame(F.k,L)&&!(F.k&&F.k.fin)&&dc>115){festTeam(L);F.on=true}else if(festSame(F.k,L)&&L.fin&&!F.k.fin)F.k=L;F.ok=festSame(F.k,L)}}
 const pod=typeof POD!=='undefined'&&POD.on||state==='replay'&&!!RCH.c;/* en la repetición de un choque nadie festeja todavía */if(!F.on||pod){F.grp.visible=false;return}
 // cuánto festejan: van calentando mientras se acerca y explotan cuando llega. Si a último momento los pasaron, se quedan quietos
 const k=F.k,rem=((laps+1)*trk.N-k.prog)*trk.ds;F.cut+=k.fin?dt:0;const to=!F.ok?0:k.fin?(F.cut<22?1:.62):lerp(1,.4,sstep(170,420,rem));F.e+=clamp(to-F.e,-dt*1.6,dt*1.5);F.t+=dt;
 const zf=.577/Math.tan((cam.fov||60)*Math.PI/360);cam.getWorldDirection(_cf2);const al=(F.x-cam.position.x)*_cf2.x+(F.z-cam.position.z)*_cf2.z;
 const vis=F.grp.visible=dc<300*Math.max(1,zf)&&(al>-9||dc<9);if(!vis)return;
 // poses: de cerca, todos; un poco más lejos, la mitad por cuadro; lejos, un tercio
 const d=F.tx.image.data,st=dc<26*zf||dt===0?1:dc<90*zf?2:3,kx=k.x,kz=k.z,n=F.P.length;
 for(let i=0;i<n;i++){if((i+F.f)%st&&F.ini)continue;const P=F.P[i],c=Math.cos(P.yw),s=Math.sin(P.yw),X=kx-P.x,Z=kz-P.z;festPose(P,F.t,F.e*(.9+.1*Math.sin(F.t*.8+P.o*6)),(c*X-s*Z)/P.sc,(.6+(k.gy||0)-P.y)/P.sc,(s*X+c*Z)/P.sc);CUE.put(d,i);CUE.ojos(d,i,F.t,P.o);
  // los trepados tienen los pies en un caño: ahí no hay piso donde haga sombra
  if(!P.k)CUE.huella(F.hA,i);else if(P.lo){CUE.move(0,-FE.wall/P.sc,0);CUE.huella(F.hA,i);F.hA[i*32+31]*=.6}}
 F.ini=1;F.tx.needsUpdate=true;festDraw(dc,zf)}
function festDraw(dc,zf){const F=FEST,q=S.set.q|0,R0=[4.6,3.8,3,1.6][q]*zf,R1=[15,13,11,7][q]*zf,cx=cam.position.x,cz=cam.position.z,cy=cam.position.y-F.y-(trk.pit?3:1),sx=sun.target.position.x,sz=sun.target.position.z,sr=q<3?shBox*1.15+1.2:0,sd=[46,36,24,0][q]*Math.max(1,zf),all=[...F.D,...F.S];
 for(const o of all)o.geometry.instanceCount=0;APY.abre(F.ap);
 F.P.forEach((P,i)=>{const d=Math.hypot(P.x-cx,P.z-cz,cy),fy=P.y+(P.k?0:FE_G);if(d<60*zf&&(!P.k||P.lo))APY.gente(F.ap,F.hA,i,P.x,(P.k?P.y+FE.wall:fy)+.008,P.z,P.yw,P.sc,1,P.g[0],P.g[1]);CUE.pon(d<R0?F.D[0]:d<R1?F.D[1]:F.D[2],P.x,fy,P.z,P.yw,i,P.sc,F.hc,F.col,F.co2,P.q);if(d<sd&&Math.hypot(P.x-sx,P.z-sz)<sr)CUE.pon(d<R0?F.S[0]:F.S[1],P.x,fy,P.z,P.yw,i,P.sc,0,F.col,F.co2,P.q)});
 APY.cierra(F.ap);for(const o of all)CUE.cierra(o)}
// compila y sube todo durante la largada: así no hay tirón cuando aparecen
function festWarm(on){const F=FEST;if(!F.grp)return;ganWarm(on);if(on){if(!F.col){F.col=C(0xffffff);F.co2=C(0x808080)}F.grp.visible=true;for(const o of[...F.D,...F.S]){o.geometry.instanceCount=0;CUE.pon(o,F.x,-60,F.z,0,0,1,0,F.col,F.co2);CUE.cierra(o)}APY.abre(F.ap);APY.pon(F.ap,F.x,-60,F.z,0,1,1,0,1,1);APY.cierra(F.ap)}else{F.grp.visible=false;for(const o of[...F.D,...F.S,F.ap])o.geometry.instanceCount=0}}

