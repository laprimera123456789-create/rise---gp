'use strict';
/* ================= festejo del ganador =================
   Cuando el jugador gana, antes del podio hay una secuencia corta, en todas las categorías:
   1) la mirada: la cámara que venía usando gira sola hacia los mecánicos de la reja mientras el auto pasa por delante, en cámara lenta;
   2) el piloto: corte al auto en marcha, con el puño en alto. Cambian el gesto, la mano, el brazo, el ritmo y el plano: no se repiten los
      dos últimos. En las fórmulas el brazo sale entre el casco y el halo; en karting festeja con el torso libre.
   El cuerpo es el de los mecánicos (cuerpo.js), sentado en la postura de cada auto; el casco es el que el piloto lleva puesto. */
const GAN={on:0,t:0,s:1,ta:1.65,tb:3,grp:null,tx:null,B:null,H:null,b:null,sc:1,o:null,hx:0,hy:0,hz:0,g:null,k:-1,c:null,tm:1,am:0,m:null,wl:new Float32Array(12),wr:new Float32Array(12),pr:null};
const GRD=Math.PI/180;
/* lugares por donde pasa la mano izquierda, desde el hombro, en metros (la derecha va espejada): posición de la palma, hacia dónde van los
   dedos, hacia dónde mira la palma y hacia dónde va el codo. W es el volante. C y c, el casco; H y h, el halo; T y t, el pecho: se miden en cada auto */
const GPU={
 P:[.02,.08,.24,0,.8,.6,-.85,0,.5,.5,-1,0],         // sale del volante por delante del pecho
 D:[.05,.30,.12,-.06,1,.05,-.5,0,.87,.35,-1,.3],     // doblado: el puño al costado del casco
 d:[.05,.19,.17,-.06,1,.14,-.5,0,.87,.35,-1,.2],
 A:[.04,.625,.05,0,1,-.03,-.3,0,.95,.6,-.3,.6],      // arriba, estirado
 B:[.05,.60,.17,0,.95,.3,-.3,-.3,.9,.6,-.3,.5],
 V:[.30,.55,.04,.4,.92,0,-.3,.1,.95,.5,-.6,-.2],     // brazo abierto
 E:[.17,.56,.07,.42,.91,0,-.05,0,1,.6,-.5,.3],       // saludo, a un lado y al otro
 F:[-.02,.59,.09,-.32,.95,0,.05,0,1,.6,-.5,.3]};
/* gestos: nombre, peso en fórmula, peso en karting, mano (p puño, a abierta, i índice en alto), recorrido de la mano que festeja y de la otra.
   En cada recorrido, segundos y lugar */
const GGE=[
 ['puño',3,3,'p','0P .2A .48D .72A 1D 1.26A 1.6D 1.92A','0W'],
 ['dos',2,3,'p','0P .3V .62D .9V 1.22D 1.5V','0P .34V .66D .94V 1.26D 1.54V 2.1V 2.55W'],
 ['vamos',2,2,'p','0P .2D .36d .52D .68d .84D 1.02d 1.3A','0W'],
 ['saludo',1.2,1.2,'a','0P .32E .56F .8E 1.04F 1.28E 1.52F 1.78E 2.1A','0W'],
 ['casco',1.4,1.4,'p','0P .34C .47c .6C .73c .86C 1.2A 1.55D 1.85A','0W'],
 ['uno',1.4,1.4,'i','0P .3A .6D .9A 1.2B 1.45A 1.7B 1.95A','0W'],
 ['halo',1.6,0,'p','0P .3H .44h .58H .72h .86H 1.2A 1.55D 1.85A','0W'],
 ['pecho',0,2,'p','0P .28T .42t .56T .7t .84T 1.2A 1.55D 1.85A','0W']
].map(g=>[...g.slice(0,4),...g.slice(4).map(s=>s.split(' ').map(x=>[parseFloat(x),x.slice(-1)]))]);
/* planos: cámara y objetivo respecto del centro del casco (x hacia el brazo que festeja) y campo. Van atados al auto */
const GPL={f:{atras:[-.13,.45,-.31,-.02,.02,1.2,70],frente:[.62,.20,1.62,.04,.12,0,38],lado:[1.75,.26,.42,0,.13,.02,36]},
 k:{atras:[-.16,.46,-1.05,.02,.06,.6,60],frente:[.72,.14,1.80,.03,.06,0,43],lado:[2.15,.22,.38,0,.14,.04,43]}};
const GPW={atras:3,frente:2,lado:1.5};

/* ---------- armado: una vez por carrera ---------- */
function ganClear(){const G=GAN;if(G.on)ganFin();if(G.grp){if(G.grp.parent)G.grp.parent.remove(G.grp);for(const o of[G.B,...Object.values(G.H)])o.geometry.dispose();G.B.material.dispose();G.B.customDepthMaterial.dispose();G.tx.dispose()}G.grp=G.tx=G.B=G.H=G.b=G.m=null;G.on=0}
function ganBuild(){const G=GAN;ganClear();if(!FEST.grp||!player)return;const f=FEST.grp;if(!CUE.pil){CUE.loadP().then(()=>{if(CUE.pil&&FEST.grp===f&&!G.grp)ganArma()});return}ganArma()}
function ganArma(){const G=GAN,U=CUE,tx=G.tx=U.huesos(1),mt=U.mat({tex:tx,b:4,glove:0xe4e6ea}),sm=U.matS({tex:tx,b:4,cab:1});vehIbl(mt).userData.gp={value:player.gpv||(player.gpv=new THREE.Vector3())};G.grp=new THREE.Group();
 G.B=U.lote(U.pil,mt,1,sm);G.H={};for(const n in U.manos)G.H[n]=U.lote(U.manos[n],mt,1,sm);
 G.grp.add(G.B,...Object.values(G.H));G.grp.visible=false;scene.add(G.grp)}
function ganWarm(on){const G=GAN;if(!G.grp)return;const L=[G.B,...Object.values(G.H)],c=C(0xffffff);G.grp.visible=on;for(const o of L){o.geometry.instanceCount=0;if(on)CUE.pon(o,FEST.x,-60,FEST.z,0,0,1,0,c,c);CUE.cierra(o)}}

/* ---------- secuencia ---------- */
// en la bandera: ¿ganó de verdad? Primero en la pista y también con las penalizaciones de todos
function ganStart(){const G=GAN,k=player;if(SIM||G.on||!RC||!k||k.dnf||k.pitPh||!FEST.grp)return;if(ranking()[0]!==k||karts.some(o=>o!==k&&raceEstimate(o)<k.ft))return;
 const v=FEST.on&&FEST.ok&&festSame(FEST.k,k);if(!v&&!G.grp)return;/* 1 la mirada, 2 el piloto, 3 sin su gente en la reja: directo al piloto */G.on=v?1:3;G.t=v?0:-.35;G.s=1;G.m=null;FEST.tv=true;for(const e of['#hud','#ctl'])$(e).classList.add('tv');
 // la radio lo grita en el acto: su reloj es el de la carrera y en cámara lenta tardaría
 if(RAD.on&&RAD.p===k){RAD.t=-99;RAD.q=[];RAD.acc=1;radTick(0)}}
function ganFin(){const G=GAN;if(!G.on)return;G.on=0;G.s=1;FEST.tv=false;for(const e of['#hud','#ctl'])$(e).classList.remove('tv');ganCuerpo(false)}
// si se sale de la carrera en pleno festejo, todo vuelve a su lugar
function ganSale(){if(GAN.on&&!['done','paused','settings'].includes(state))ganFin();return 1}
// cuánto más lento va el mundo en este cuadro. Se llama una vez por cuadro, con el tiempo real, antes de la física
function ganTime(dt){const G=GAN;if(!G.on)return 1;if(state!=='done'){ganFin();return 1}G.t+=dt;
 if(G.on===3){if(G.t>=0)ganCorte();return 1}
 if(G.on===1){if(G.t>=G.ta){if(G.grp)ganCorte();else{ganFin();endT=0}return G.s}
  // la cámara tiene que quedar frente a los mecánicos justo al final: de los metros y el tiempo que faltan sale la velocidad
  const k=player,al=(FEST.x-cam.position.x)*Math.sin(k.h)+(FEST.z-cam.position.z)*Math.cos(k.h)+1,f=clamp(Math.max(al,.4)/Math.max(G.ta-G.t,.12)/Math.max(8,Math.abs(k.vf)),.05,1);G.s+=(f-G.s)*Math.min(1,dt*13);return G.s}
 if(G.t>=G.tb){ganFin();endT=0;return 1}G.s+=((player.T.type==='f'?.5:.62)-G.s)*Math.min(1,dt*20);return G.s}
// 1) la mirada: gira la cámara del jugador, sin moverla de su lugar
function ganMira(){const G=GAN;if(G.on!==1)return;const w=sstep(0,.52,G.t),dx=tLook.x-tPos.x,dy=tLook.y-tPos.y,dz=tLook.z-tPos.z,X=FEST.x-tPos.x,Z=FEST.z-tPos.z,pit=!!trk.pit,Y=FEST.y+(pit?2.95:1.32)-tPos.y;
 let a=Math.atan2(dx,dz),d=Math.atan2(X,Z)-a;d-=Math.round(d/(2*Math.PI))*2*Math.PI;a+=clamp(d,-1.85,1.85)*w;const q=lerp(Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(Y,Math.hypot(X,Z)),w),c=Math.cos(q)*10;
 tLook.set(tPos.x+Math.sin(a)*c,tPos.y+Math.sin(q)*10,tPos.z+Math.cos(a)*c);fovT=lerp(fovT,clamp(2*Math.atan((FEST.hw+1)/Math.hypot(X,Z)/.74/(vpW/vpH))/GRD,26,44),w);/* que el grupo ocupe tres cuartos del ancho */camUpT.lerp(UP,w).normalize();raceCamT=5;if(Math.abs(cam.fov-fovT)>.01){cam.fov=fovT;cam.updateProjectionMatrix()}}
// 2) corte al piloto
function ganCorte(){const G=GAN,m=player.m,F=m.T.type==='f',u=Math.random,P=G.pr||{};if(!ganCuerpo(true)){ganFin();endT=0;return}
 const pick=(L,w,no)=>{const q=L.map((x,i)=>no.includes(i)?0:w(x));let r=u()*q.reduce((a,b)=>a+b,0);for(let i=0;i<q.length;i++){r-=q[i];if(r<0&&q[i])return i}return 0},A=Array.isArray(S.gan)?S.gan:[],pl=Object.keys(GPW);
 let i=pick(GGE,g=>g[F?1:2],A.slice(0,2)),j=pick(pl,x=>GPW[x],A.slice(2,3));if(P.g)i=Math.max(0,GGE.findIndex(g=>g[0]===P.g));if(P.c)j=pl.indexOf(P.c);S.gan=[i,A[0]??-1,j];save();
 G.g=GGE[i];G.k=P.k||(u()<.62?-1:1);G.c=GPL[F?'f':'k'][pl[j]];G.tm=P.tm||.92+u()*.2;G.am=(u()-.5)*(P.g?0:1);G.t=0;G.on=2;snd('cheer')}
// saca el buzo y los guantes con esqueleto y pone el cuerpo que festeja (o al revés)
function ganCuerpo(on){const G=GAN,m=on?player&&player.m:G.m;if(!m)return false;const R0=m.drv||m.pil;if(!R0||!G.grp||on&&!CUE.ok)return false;R0.P.traverse(o=>{if(o.isMesh&&(o.isSkinnedMesh||/^zip/.test(o.material.name||o.name)))o.layers.set(on?31:0)});
 if(on){G.m=m;ganBase(m);m.b.add(G.grp);G.grp.visible=true}else{m.hd.rotation.x=0;G.grp.visible=false;scene.add(G.grp);G.m=null}return true}

/* ---------- cuerpo sentado ---------- */
const _ga1=new THREE.Vector3(),_ga2=new THREE.Vector3(),_ga3=new THREE.Vector3(),_gaM=new THREE.Matrix4(),_gaN=new THREE.Matrix4();
// inclinación hacia atrás de cada tramo, en grados: cadera, lumbar, dorsal baja, dorsal alta, cuello y cabeza
const GTO={f:[-52,-44,-34,-22,-10,0],k:[-24,-21,-16,-10,-3,0]};
function ganBase(m){const G=GAN,U=CUE,T=m.T,F=T.type==='f',A=GTO[F?'f':'k'],p=U.p,s=m.T.pilK&&!F?T.pilK.k*CATS[player.ci].ksc:.95;
 U.q.set(U.rq);for(let j=0;j<U.N;j++)for(let i=0;i<3;i++)p[j*3+i]=U.rp[j][i];
 for(let j=0;j<6;j++)U.turn(j,U.ax(1,0,0,(A[j]-(j?A[j-1]:0))*GRD));for(const[i,g]of[[6,1],[10,-1]])U.turn(i,U.ax(0,1,0,-g*9*GRD));
 // piernas: derechas desde la cadera y después a los pedales
 for(const[i,g]of[[14,1],[18,-1]]){U.turn(i,U.ax(1,0,0,-A[0]*GRD));if(!F){const y=Math.atan2(U.rp[i+3][0]-U.rp[i+2][0],U.rp[i+3][2]-U.rp[i+2][2]);U.turn(i+2,U.ax(0,1,0,-y));U.turn(i+2,U.ax(1,0,0,-1.07))}else U.turn(i+2,U.ax(1,0,0,-.9))}
 G.sc=s;G.F=F;if(F){const h=T.hdP;U.move(0,-p[1]+.3,-p[2]);G.o=[0,h.y+.007-s*(p[16]+.044),h.z-.002-s*(p[17]-.005)]}else{U.move(-p[0],.92-p[1],-.01-p[2]);G.o=T.pilK.off.clone().multiplyScalar(CATS[player.ci].ksc).toArray()}
 G.ft=[];for(const[S,i,g]of[['l',14,1],['r',18,-1]]){let a;if(F)a=[p[i*3],p[i*3+1]+.02,p[i*3+2]+.8];else{const b=m.pil.P.getObjectByName('foot_'+S);b.updateWorldMatrix(true,false);m.b.updateWorldMatrix(true,false);_ga1.setFromMatrixPosition(b.matrixWorld).applyMatrix4(_gaM.copy(m.b.matrixWorld).invert());a=[(_ga1.x-G.o[0])/s,(_ga1.y-G.o[1])/s,(_ga1.z-G.o[2])/s]}G.ft.push(a);U.pie(S,a[0],a[1],a[2],g*(F?.25:.35),1,.1,1)}
 G.b={q:Float32Array.from(U.q),p:Float32Array.from(p)};
 // casco, pecho y halo en el marco del cuerpo
 G.hc=[p[15],p[16]+.044,p[17]-.005];const c=new Float32Array(3),k4=new Float32Array(4);U.mul(k4,0,U.q,12,U.iq,12);U.rot(c,0,k4,0,0,1.285-U.rp[3][1],.175-U.rp[3][2]);G.pe=[p[9]+c[0],p[10]+c[1],p[11]+c[2]]}
// un lugar del recorrido para la mano del lado k (1 izquierda, -1 derecha)
const _gst=[new Float32Array(12),new Float32Array(12)];
function ganLugar(o,c,k){const G=GAN;if(c==='W'){o.set(k>0?G.wl:G.wr);return o}const p=G.b.p,i=(k>0?7:11)*3,h=G.hc;let g=GPU[c],x,y,z;
 if(g){x=p[i]+k*g[0];y=g[1]+(c==='D'||c==='d'?G.am*.07:0);z=g[2];
  // en las fórmulas va reclinado y el arco del halo queda adelante: el brazo sube un poco hacia el frente
  if(G.F&&c!=='P'){const q=.30,a=Math.cos(q),b=Math.sin(q),r=(o,j)=>{const u=j?o[j]:y,v=j?o[j+1]:z;return[u*a-v*b,u*b+v*a]},[y1,z1]=r(null,0),f=r(g,4),n=r(g,7);y=y1;z=z1;g=[...g];g[4]=f[0];g[5]=f[1];g[7]=n[0];g[8]=n[1]}
  y+=p[i+1];z+=p[i+2]}
 else if(c==='C'||c==='c'){const e=c==='c'?.085:0;g=[0,0,0,-.75,.5,.35,-.62,-.78,0,1,-.3,.3];x=h[0]+k*(.112+e);y=h[1]+.150+e*.8;z=h[2]+.03}
 else if(c==='H'||c==='h'){g=[0,0,0,-.3,.1,1,-.2,-1,0,1,-.2,-.1];const H=G.ha||[.26,.13,.30];x=h[0]+k*H[0];y=h[1]+H[1]+(c==='h'?.10:0);z=h[2]+H[2]}
 else{g=[0,0,0,-.95,.15,.1,-.1,0,-1,.9,-.6,.2];x=G.pe[0]-k*.03;y=G.pe[1];z=G.pe[2]+(c==='t'?.11:.035)}
 o[0]=x;o[1]=y;o[2]=z;for(let j=3;j<12;j++)o[j]=j%3?g[j]:k*g[j];return o}
const _gp=[0,0,0],_gf=[0,0,0],_gn=[0,0,0],_ge=[0,0,0];
// mano sobre su recorrido en el segundo t; devuelve qué tan alto está el puño (0 a 1)
function ganMano(S,K,t){const k=S==='l'?1:-1,a=_gst[0],b=_gst[1];let i=0;while(i<K.length-1&&K[i+1][0]<=t)i++;ganLugar(a,K[i][1],k);
 if(i<K.length-1){const[t1,c]=K[i+1],x=clamp((t-K[i][0])/(t1-K[i][0]),0,1),w='AVHCT'.includes(c)?1-Math.pow(1-x,2.3)*(1-x*.25):x*x*(3-2*x);ganLugar(b,c,k);for(let j=0;j<12;j++)a[j]+=(b[j]-a[j])*w}
 _fv(_gp,a[0],a[1],a[2]);_fv(_gf,a[3],a[4],a[5]);_fv(_gn,a[6],a[7],a[8]);_fv(_ge,a[9],a[10],a[11]);return a}
// empuñaduras del volante con su giro, en el marco del cuerpo
function ganVol(m){const G=GAN,T=m.T,s=G.sc,o=G.o,f=T.type==='f';m.b.updateWorldMatrix(true,false);let M;
 if(f){const c=m.ck;if(!c||!c.nw)return;c.nw.updateWorldMatrix(true,false);M=_gaM.copy(m.b.matrixWorld).invert().multiply(c.nw.matrixWorld)}else M=_gaM.copy(m.swo.matrix).multiply(m.sw.matrix);
 const z=_ga3.set(0,0,1).transformDirection(M);if(z.z<0)z.negate();
 for(const k of[1,-1]){const O=k>0?G.wl:G.wr;if(f){const g=swkData().x.grip;_ga1.set(k*g[0],g[1],g[2])}else{const b=(m.pil.D.kf||KF).gb||0;_ga1.set(k*T.rimR*Math.cos(b),-T.rimR*Math.sin(b),0)}
  _ga1.applyMatrix4(M);_ga2.set(k,0,0).transformDirection(M).negate();O[0]=(_ga1.x-o[0])/s;O[1]=(_ga1.y-o[1])/s;O[2]=(_ga1.z-o[2])/s;
  O[3]=z.x+_ga2.x*.3;O[4]=z.y+_ga2.y*.3+.15;O[5]=z.z+_ga2.z*.3;O[6]=_ga2.x-z.x*.3;O[7]=_ga2.y-z.y*.3;O[8]=_ga2.z-z.z*.3;O[9]=k*.9;O[10]=-.75;O[11]=-.3}}
function ganUpdate(dt){const G=GAN;if(G.on!==2||!G.m)return;const U=CUE,m=G.m,F=m.T.type==='f',t=G.t/G.tm,g=G.g,k=G.k,p=U.p;ganVol(m);
 // el torso acompaña al brazo; la cabeza queda en el casco
 const Km=g[4],Ko=g[5],p0=G.b.p;let hi=ganMano(k>0?'l':'r',Km,t)[1]-p0[(k>0?7:11)*3+1];hi=clamp((hi-.1)/.5,0,1);const two=Ko.length>1?clamp((ganMano(k>0?'r':'l',Ko,t)[1]-p0[(k>0?11:7)*3+1]-.1)/.5,0,1):0;
 U.q.set(G.b.q);p.set(p0);const q=F?.75:1;U.lean(.05*q*(1-hi),-k*.09*q*(hi-two)+.03*Math.sin(t*2.1),k*.10*q*(hi-two));U.move(p0[15]-p[15],p0[16]-p[16],p0[17]-p[17]);
 if(!F)G.ft.forEach((a,i)=>U.pie(i?'r':'l',a[0],a[1],a[2],i?-.35:.35,1,.1,1));
 ganMano(k>0?'l':'r',Km,t);U.grab(k>0?'l':'r',_gp,_gf,_gn,_ge,1);ganMano(k>0?'r':'l',Ko,t);U.grab(k>0?'r':'l',_gp,_gf,_gn,_ge,1);
 // cabeza: asiente con los golpes y busca al público
 const n=g[0];G.hx=lerp(.13,-.13,hi)+(n==='vamos'?.05*Math.sin(t*19)*(t<1.1?1:0):0);G.hy=(n==='saludo'?k*.42*sstep(.1,.6,t):.16*Math.sin(t*1.9+G.tm*9))*(1-.3*two);G.hz=k*-.07*hi;
 U.put(G.tx.image.data,0);G.tx.needsUpdate=true;const c1=(m.M.suitb||m.M.suit).color,c2=suitCols(c1,player.color2??0xf2f2f2).p,L=[G.B,...Object.values(G.H)],h1=(k>0?g[3]+'l':g[3]+'r'),h2='p'+(k>0?'r':'l');
 for(const o of L){o.geometry.instanceCount=0;if(o===G.B||o===G.H[h1]||o===G.H[Ko.length>1&&g[3]==='a'?'a'+(k>0?'r':'l'):h2])CUE.pon(o,G.o[0],G.o[1],G.o[2],0,0,G.sc,0,c1,c2);CUE.cierra(o)}}
// cámara del corte, atada al auto, con un empuje lento hacia el piloto
function ganTV(k){const G=GAN;if(G.on!==2||!G.m||!G.c)return null;const m=G.m,c=G.c,h=G.m.T.hdP,s=G.k,u=sstep(0,1,G.t/G.tb)*.10,A=[];m.b.updateWorldMatrix(true,false);const y=h.y+(m.T.type==='f'?.007:.045);
 _ga1.set(s*lerp(c[0],c[3],u),y+lerp(c[1],c[4],u),h.z+lerp(c[2],c[5],u)).applyMatrix4(m.b.matrixWorld);_ga2.set(s*c[3],y+c[4],h.z+c[5]).applyMatrix4(m.b.matrixWorld);
 return{p:[_ga1.x,_ga1.y,_ga1.z],t:[_ga2.x,_ga2.y,_ga2.z],f:c[6],s:m.T.type==='f'?6:4,at:[m.g.position.x,m.g.position.z,m.g.position.y],ck:m.T.type==='f'}}
// tocar la pantalla (o una tecla) durante el corte lo saltea
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{if(GAN.on===2&&GAN.t>.6&&state==='done'&&cur==='hud')GAN.t=GAN.tb},{passive:true});
