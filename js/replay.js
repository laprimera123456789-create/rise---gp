'use strict';
/* ================= repetición con cámaras de televisión =================
   Durante la carrera se graba cada auto a 10 Hz (posición, rumbo, velocidad, dirección, acelerador, daño, avance).
   Al reproducir, la posición se interpola con Hermite usando la velocidad grabada: a 90 m/s hay 9 m entre muestras
   y una recta entre puntos cortaría las curvas. Las cámaras de TV se calculan una vez por pista: postes cada ~120 m
   del lado de afuera de la curva, a 5-8 m de altura, con zoom que mantiene el auto de tamaño parejo en el cuadro. */
const REP={fr:[],ts:[],nx:0,n:0,t:0,sp:1,pause:false,ki:0,cm:0,st:-1,cut:0,heli:0,snap:null,tv:null,fov:30,look:new THREE.Vector3(),pos:new THREE.Vector3(),ch:0,need:true};
const REPW=10,REPSP=[.25,.5,1,2],REPCM=[{es:'TV',en:'TV',pt:'TV',it:'TV',fr:'TV',de:'TV'},{es:'Persecución',en:'Chase',pt:'Perseguição',it:'Inseguimento',fr:'Poursuite',de:'Verfolger'},{es:'A bordo',en:'Onboard',pt:'A bordo',it:'A bordo',fr:'Embarquée',de:'Onboard'},{es:'Helicóptero',en:'Helicopter',pt:'Helicóptero',it:'Elicottero',fr:'Hélicoptère',de:'Helikopter'}];
const repOk=()=>RC&&['race','career','tt'].includes(RC.mode);
function repClear(){REP.fr=[];REP.ts=[];REP.nx=0;REP.n=karts.length;REP.tv=null}
function repRec(){if(SIM||!repOk()||(state!=='race'&&state!=='done'))return;if(raceT<REP.nx)return;if(REP.fr.length>=9000)return;// 15 min como máximo
 REP.nx=raceT+.1;const n=karts.length,f=new Float32Array(n*REPW);
 for(let i=0;i<n;i++){const k=karts[i],o=i*REPW;f[o]=k.x;f[o+1]=k.z;f[o+2]=k.h+(k.vg||0)+(k.yO||0);f[o+3]=k.vf;f[o+4]=k.steer;f[o+5]=k.thr;const d=k.dm;f[o+6]=(k.ala|0)+(k.pitPh?16:0)+(d&&(d.rw>=.3||Math.max(d.fl,d.fr,d.rl,d.rr)>=.2)?32:0)+(k.dmgS>0?64:0)+(d?d.rw>=.6?128:d.rw>=.3?256:0:0)+pchCod(k)*512;f[o+7]=k.prog;f[o+8]=k.vx;f[o+9]=k.vz}
 REP.fr.push(f);REP.ts.push(raceT)}
const repHas=()=>REP.fr.length>30&&REP.n===karts.length;
const repEnd=()=>REP.ts[REP.ts.length-1];
// postes de cámara
function repTV(){if(REP.tv&&REP.tv.trk===trk)return REP.tv.c;const N=trk.N,ds=trk.ds,S=Math.max(6,Math.round(120/ds)),c=[];
 for(let i=0;i<N;i+=S){const j=(i+Math.round(S*.6))%N,bend=(trk.px[j]-trk.px[i])*trk.nx[i]+(trk.pz[j]-trk.pz[i])*trk.nz[i];
  const P=trk.pit,inPit=P&&(i>=N-P.n-S||i<P.nf+S),sides=inPit?[-P.s]:[-Math.sign(bend)||1,Math.sign(bend)||-1];// en la recta de boxes, del lado opuesto al muro
  let best=null;for(const s of sides){for(const off of[Math.max(trk.W/2+8,Math.min(trk.W/2+14,trk.wall-1.6)),trk.W/2+8.5]){
   const x=trk.px[i]+trk.nx[i]*s*off,z=trk.pz[i]+trk.nz[i]*s*off;let ok=true;
   for(let o=-S*3;o<=S*3&&ok;o+=2){const q=(i+o+N)%N,dx=x-trk.px[q],dz=z-trk.pz[q];if(dx*dx+dz*dz<(trk.W/2+7)**2)ok=false}
   if(ok&&cerDentro(x,z,1.2))ok=false;if(ok){best={i,x,z,y:trk.E(x,z)+4.2+((i*7919)%3)*.8};break}}if(best)break}
  // entre edificios, o adentro del túnel, la cámara va sobre el guardarraíl
  if(trk.tun&&i>=trk.tun[0]&&i<=trk.tun[1]||!best&&trk.T.urb){const s=sides[0],o=trk.wall+.55;best={i,x:trk.px[i]+trk.nx[i]*s*o,z:trk.pz[i]+trk.nz[i]*s*o,y:trk.H[i]+3.5}}
  if(best)c.push(best)}
 REP.tv={trk,c,S};return c}
function repLoc(k){const N=trk.N;let bi=0,bd=1e18;for(let i=0;i<N;i++){const dx=k.x-trk.px[i],dz=k.z-trk.pz[i],d=dx*dx+dz*dz;if(d<bd){bd=d;bi=i}}k.idx=bi;k.idx=locate(k)}
function repStart(){if(!repHas())return;RCH.c=null;repEntra();marLimpia();RCH.tp=REP.t=REP.ts[0];REP.pause=false;REP.sp=1;REP.ki=karts.indexOf(player);REP.cm=0;REP.st=-1;REP.cut=0;REP.heli=0;REP.need=true;repTV();
 repApply(0,true);rchPanel();show('rp');repUi();audioInit();audioVehicle(RC.ci)}
// se guarda todo lo que la repetición va a pisar: los autos siguen dando vueltas detrás del resultado
function repEntra(){hulAparta();const F=['x','z','h','vx','vz','vf','steer','thr','dmg','prog','idx','lap','rpm','gear','load','off','kerb','gv','d','pitPh','slip','lock','cut','dm','tro','tv','slT','yO','yOI','wz','wy','qY','qR','qP','qYI','qRI','qPI','bR','bP','bY','sR','sP','sY','asf','brkIn','dmgS','ala','aX','aY','ga','ga0','gaI','drsOn','pch','gNu'];
 REP.snap={st:state,k:karts.map(k=>{const o={};for(const f of F)o[f]=k[f];return o}),crew:CREW.grp?CREW.grp.visible:null,deb:debG?debG.visible:null};
 if(CREW.grp)CREW.grp.visible=false;pzaGuarda();
 state='replay'}
function repExit(){if(state!=='replay')return;hulVuelve();const s=REP.snap;karts.forEach((k,i)=>Object.assign(k,s.k[i]));if(RCH.c){RCH.c=null;rchPanel()}marLimpia();if(CREW.grp&&s.crew!==null)CREW.grp.visible=s.crew;pzaVuelve();
 state='results';camH=player.h;raceCamT=5;audioQuiet();show('results');for(let i=0;i<20;i++)updCam(.1);snapCam()}
function repSeek(t){REP.t=RCH.tp=clamp(t,repIni(),repFin());marLimpia();pzaLimpia();REP.need=true;REP.st=-1;repApply(0,true);REP.need=false;repInfo()}
// interpolación entre las muestras a y b (Hermite con la velocidad grabada como tangente)
function repApply(dt,jump){const ts=REP.ts,n=ts.length;let a=clamp(Math.floor((REP.t-ts[0])/.1),0,n-2);while(a>0&&ts[a]>REP.t)a--;while(a<n-2&&ts[a+1]<=REP.t)a++;
 const b=a+1,h=ts[b]-ts[a],u=clamp((REP.t-ts[a])/h,0,1),A=REP.fr[a],B=REP.fr[b],u2=u*u,u3=u2*u,h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2;
 karts.forEach((k,i)=>{const o=i*REPW,dx=B[o]-A[o],dz=B[o+1]-A[o+1],dd=Math.hypot(dx,dz);
  /* la tangente es la velocidad real: en un trompo el auto no va hacia donde apunta. Si no coincide con lo que avanzó (boxes, grúa), va derecho */
  let ax=A[o+8]*h,az=A[o+9]*h,bx=B[o+8]*h,bz=B[o+9]*h;if(Math.hypot(ax-dx,az-dz)>dd*.6+.6){ax=dx;az=dz}if(Math.hypot(bx-dx,bz-dz)>dd*.6+.6){bx=dx;bz=dz}
  k.x=h00*A[o]+h10*ax+h01*B[o]+h11*bx;k.z=h00*A[o+1]+h10*az+h01*B[o+1]+h11*bz;
  let dh=B[o+2]-A[o+2];while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;k.h=A[o+2]+dh*u;
  k.vf=A[o+3]+(B[o+3]-A[o+3])*u;k.steer=A[o+4]+(B[o+4]-A[o+4])*u;k.thr=A[o+5]+(B[o+5]-A[o+5])*u;const dm=A[o+6];k.ala=dm&15;k.dmgS=dm&64?1:-1;k.pitPh=dm&16?1:0;if(dm&32){const o=k._dR||(k._dR={});Object.assign(o,REP.snap.k[i].dm).rw=dm&128?.7:dm&256?.4:0;k.dm=o}else k.dm=DM0;pchRep(k,dm>>9&7);k.tro=k.tv=null;k.slT=k.yO=k.qY=k.qR=k.qP=k.bR=k.bP=k.bY=k.sR=k.sP=k.sY=0;k.yOI=k.qYI=k.qRI=k.qPI=undefined;k.prog=A[o+7]+(B[o+7]-A[o+7])*u;
  k.vx=A[o+8]+(B[o+8]-A[o+8])*u;k.vz=A[o+9]+(B[o+9]-A[o+9])*u;k.slip=0;k.lock=false;k.cut=0;k.ga=k.ga0=0;k.gaI=undefined;k.wy=dh/h;k.aX=clamp((B[o+3]-A[o+3])/h,-60,40);k.aY=clamp(k.vf*k.wy,-55,55);
  if(jump)repLoc(k);else k.idx=locate(k)});rchPone();if(dt>0)for(const k of karts)updEngine(k,dt)}
function repUpdate(dt){if(state!=='replay')return;const end=repFin(),t0=repIni();
 if(!REP.pause){REP.t+=dt*repVel();if(REP.t>=end){REP.t=end;REP.pause=true;repUi()}}
 repApply(REP.pause?0:dt*repVel(),REP.need);REP.need=false;rchFx();
 const f=$('#rpFill');if(f)f.style.transform=`scaleX(${((REP.t-t0)/(end-t0)).toFixed(4)})`;
 REP.uiT=(REP.uiT||0)-dt;if(REP.uiT<=0){REP.uiT=.25;repInfo()}}
function repInfo(){const k=karts[REP.ki];if(!k)return;if(RCH.c){const i=RCH.li+1,n=RCH.l.length,l=RCH.c.c.lap;$('#rpInfo').textContent=n<2?L({es:`Vuelta ${l}`,en:`Lap ${l}`,pt:`Volta ${l}`,it:`Giro ${l}`,fr:`Tour ${l}`,de:`Runde ${l}`}):L({es:`Choque ${i} de ${n}, vuelta ${l}`,en:`Contact ${i} of ${n}, lap ${l}`,pt:`Batida ${i} de ${n}, volta ${l}`,it:`Contatto ${i} di ${n}, giro ${l}`,fr:`Contact ${i} sur ${n}, tour ${l}`,de:`Kontakt ${i} von ${n}, Runde ${l}`});return}const rk=karts.slice().sort((a,b)=>b.prog-a.prog),pos=rk.indexOf(k)+1,lp=clamp(Math.floor(k.prog/trk.N),1,laps);
 const t=REP.t,m=Math.floor(t/60),s=Math.floor(t%60);
 $('#rpInfo').textContent=`${pos}º  ${k===player?L({es:'Vos',en:'You',pt:'Você',it:'Tu',fr:'Toi',de:'Du'}):k.name}  ${L({es:'Vuelta',en:'Lap',pt:'Volta',it:'Giro',fr:'Tour',de:'Runde'})} ${lp}/${laps}  ${m}:${String(s).padStart(2,'0')}`}
function repUi(){$('#rpPlay').textContent=REP.pause?RCH.c&&REP.t>=repFin()-.05?L({es:'Ver de nuevo',en:'Watch again',pt:'Ver de novo',it:'Rivedi',fr:'Revoir',de:'Noch einmal'}):L({es:'Reproducir',en:'Play',pt:'Reproduzir',it:'Play',fr:'Lecture',de:'Abspielen'}):L({es:'Pausa',en:'Pause',pt:'Pausa',it:'Pausa',fr:'Pause',de:'Pause'});
 $('#rpSpd').textContent=RCH.c&&RCH.au?L({es:'Vel. auto',en:'Auto speed',pt:'Vel. auto',it:'Vel. auto',fr:'Vit. auto',de:'Tempo auto'}):(REP.sp<1?String(REP.sp).replace('.',LANG==='en'?'.':','):REP.sp)+'×';$('#rpCam').textContent=RCH.c?rchCamN():L(REPCM[REP.cm]);repInfo()}
function repFollow(d){if(RCH.c){rchVa(d);return}const rk=karts.slice().sort((a,b)=>b.prog-a.prog),i=rk.indexOf(karts[REP.ki]);REP.ki=karts.indexOf(rk[(i+d+rk.length)%rk.length]);REP.st=-1;REP.cut++;repInfo()}
function repCamNext(){if(RCH.c){RCH.cm=(RCH.cm+1)%5;rchCamara();repUi();return}REP.cm=(REP.cm+1)%4;REP.st=-1;REP.cut++;repUi()}
function repSpeed(d){if(RCH.c){rchSp(d);repUi();return}const i=REPSP.indexOf(REP.sp);REP.sp=REPSP[clamp(i+d,0,REPSP.length-1)];repUi()}
function repToggle(){if(REP.pause&&REP.t>=repFin()-.05)repSeek(repIni());REP.pause=!REP.pause;if(REP.pause)audioQuiet();repUi()}
// cámara
const _rq=new THREE.Vector3(),_rl=new THREE.Vector3(),_rc=new THREE.Vector3();
function repCam(dt){const k=karts[REP.ki]||player,T=k.T,F=T.type==='f',N=trk.N,cut=REP.st===-1;let mode=REP.cm,fov=50,size=F?30:20,instant=cut;const by=pisoEje(k);
 const enT=trk.tun&&k.idx>=trk.tun[0]-4&&k.idx<=trk.tun[1]+4;if(mode===3&&enT)mode=1;
 if(mode===0){const C=repTV(),S=REP.tv.S;// director: postes de TV y, cada tanto, un plano de helicóptero
  if(REP.heli>0){REP.heli-=dt;mode=enT?1:3;if(REP.heli<=0){REP.st=-1;instant=true}}
  if(mode===0){let cur=REP.st>=0?C[REP.st]:null;const ahead=c=>{let d=c.i-k.idx;if(d<-N/2)d+=N;if(d>N/2)d-=N;return d};
   if(!cur||ahead(cur)<-S*.5||ahead(cur)>S*2.2){let bi=0,bd=1e9;C.forEach((c,i)=>{const d=ahead(c);if(d>=-S*.3&&d<bd){bd=d;bi=i}});
    // si una loma tapa el auto desde ese poste, lo muestra el helicóptero hasta que pase
    if(trk.rel){const c=C[bi],n=Math.abs(ahead(c)),g=Math.sign(ahead(c)),y0=by+.9;let v=true;for(let q=3;q<n-3&&v;q+=3)if(trk.H[(k.idx+g*q+N)%N]+.15>y0+(c.y-y0)*q/n)v=false;if(!v){REP.heli=Math.min(4.5,Math.max(1.6,n*trk.ds/Math.max(25,Math.abs(k.vf))));mode=3}}
    if(cur){REP.cut++;if(REP.cut%5===4&&!cut){REP.heli=4.5;REP.st=bi;mode=3}}REP.st=bi;instant=true;cur=C[bi]}
   if(mode===0){_rq.set(cur.x,cur.y,cur.z);_rl.set(k.x+Math.sin(k.h)*k.vf*.12,by+(F?.7:.5),k.z+Math.cos(k.h)*k.vf*.12);
    const d=_rq.distanceTo(_rl);fov=clamp(2*Math.atan((F?13:7.5)/(2*d))*180/Math.PI,5,55);size=Math.min(60,d*.6+10)}}}
 if(mode===1){REP.ch=instant?k.h:REP.ch+(()=>{let d=k.h-REP.ch;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d})()*Math.min(1,dt*6);
  const P=CAMP[F?'f':'kart'][0],fx=Math.sin(REP.ch),fz=Math.cos(REP.ch);const sl=pendCam(k,REP.ch,instant?0:dt);_rq.set(k.x-fx*P[0],by+P[1]-P[0]*sl,k.z-fz*P[0]);_rl.set(k.x+fx*P[2],by+(F?.95:.62)+P[2]*sl,k.z+fz*P[2]);fov=60}
 // a bordo: en fórmula, la misma vista de cabina que en carrera (ojos detrás del volante, halo arriba)
 else if(mode===2){const c=F?_rc.set(0,T.swP.y+OBC.ck[1],T.swP.z+OBC.ck[2]):_rc.copy(T.cam.cock).add(_tcO.set(...OBC.kk)),hh=k.m.g.rotation.y/* el rumbo del auto que se ve: en un trompo no es el de la marcha */,sh=Math.sin(hh),ch=Math.cos(hh);_rq.set(k.x+sh*c.z+ch*c.x,c.y,k.z+ch*c.z-sh*c.x);_rl.set(k.x+sh*24,c.y-(F?OBC.ckPd:OBC.kkPd),k.z+ch*24);fov=F?59:72;instant=true;
  // abulonada al auto: sube, cabecea y se inclina con él
  const gy=k.m.g.position.y;_gE.set(k.m.g.rotation.x,hh,k.m.g.rotation.z,'YXZ');_gQ.setFromEuler(_gE);_gV.set(0,k.m.b.position.y,0).applyQuaternion(_gQ);_gQ.multiply(k.m.b.quaternion).multiply(_gQ2.setFromAxisAngle(_gUp,-hh));_gO.set(k.x,0,k.z);for(const v of[_rq,_rl]){v.sub(_gO).applyQuaternion(_gQ).add(_gO).add(_gV);v.y+=gy}}
 else if(mode===3){const a=REP.t*.07+REP.ki;_rq.set(k.x+Math.cos(a)*38-Math.sin(k.h)*18,by+32,k.z+Math.sin(a)*38-Math.cos(k.h)*18);if(trk.rel)_rq.y=Math.max(_rq.y,trk.E(_rq.x,_rq.z)+14);_rl.set(k.x,by,k.z);fov=34;size=60}
 else if(mode===4){fov=rchCam();size=F?26:16;instant=true}
 if(trk.tun)tunCam(k,_rq,_rl);
 for(const o of karts)o.m.hd.visible=!(mode===2&&o===k);if(player)cockKitShow(player.m,F&&mode===2&&k===player);
 if(instant){REP.pos.copy(_rq);REP.look.copy(_rl);REP.fov=fov}else{const f=1-Math.exp(-dt*(mode===0?7:8));REP.pos.lerp(_rq,mode===0?1:f);REP.look.lerp(_rl,f);REP.fov+=(fov-REP.fov)*Math.min(1,dt*4)}
 if(cam.view&&cam.view.enabled)cam.clearViewOffset();cam.position.copy(REP.pos);cam.lookAt(REP.look);const asp=vpW/vpH;cam.fov=REP.fov*(asp<1?1.3:1);cam.updateProjectionMatrix();
 sunAt(k.x,k.z,size,by,k);sky.position.copy(cam.position);sunSpr.position.copy(cam.position).addScaledVector(SUNV,900);if(RCH.c){cam.updateMatrixWorld(true);rchNombres()}}
// pantalla
SCR.rp={ok(){repToggle()},back(){repExit()},move(c){if(c==='left'||c==='right'){repSeek(REP.t+(c==='left'?-1:1)*(RCH.c?1:10))}else repSpeed(c==='up'?1:-1)},
 key(c){if(c==='KeyC')repCamNext();else if(c==='KeyF'||c==='Tab')repFollow(1);else if(c==='KeyR')repFollow(-1)}};
$('#rpPlay').onclick=()=>{snd('move');repToggle()};
$('#rpB').onclick=()=>{snd('move');repSeek(REP.t-(RCH.c?1:10))};$('#rpF').onclick=()=>{snd('move');repSeek(REP.t+(RCH.c?1:10))};
$('#rpSpd').onclick=()=>{snd('move');repSpeed(!RCH.c&&REP.sp>=2?-3:1)};$('#rpCam').onclick=()=>{snd('move');repCamNext()};
$('#rpPrev').onclick=()=>{snd('move');repFollow(-1)};$('#rpNext').onclick=()=>{snd('move');repFollow(1)};
$('#rpExit').onclick=()=>{snd('back');repExit()};
$('#rpBar').onpointerdown=e=>{const r=lrect(e.currentTarget),u=clamp((lpt(e).x-r.left)/r.width,0,1);repSeek(repIni()+u*(repFin()-repIni()))};
$('#bRRep').onclick=()=>{snd('ok');through(repStart,200,320)};
