'use strict';
/* ================= autos en pista ================= */
let karts=[],player=null,state='load',RC=null,raceT=0,cdT=0,endT=0,shake=0,laps=3,curTrace=null,bestTrace=null;
// calidad gráfica en vivo (Ajustes en plena carrera): lo del renderizador al instante, la pista se rehace si lo que toma de la calidad cambió
// (los autos, el box y el fantasma no son parte de la pista y siguen), y los materiales de los autos se cambian en el lugar.
// full=false (ajuste automático por fluidez, con el auto en movimiento): sin rehacer la pista, para no trabar; queda para la próxima carrera
function applyQualityLive(full=true){applyQuality();
 if(full&&trk&&trk.qk!==trkQK()){const ln=!!(trk.lineMesh&&trk.lineMesh.visible);buildTrack(trk.ti,trk.tod);if(player){paintLine(player.st);trk.lineMesh.visible=ln}
  if(state==='countdown'&&lastLight>=1&&lastLight<=3)setGantry(lastLight,false)}
 for(const k of karts)if(typeof STU!=='undefined'&&STU.on)stuArma(()=>vehQuality(k.m));else vehQuality(k.m);if(typeof HG!=='undefined'&&HG.pk)for(const m of Object.values(HG.pk))vehQuality(m);if(typeof HG!=='undefined'&&HG.g)hgCal();if(typeof MS!=='undefined')MS.sig=1e9}
function clearKarts(){cliCero();tmClear();if(window.crewClear)crewClear();if(window.festClear)festClear();if(window.debClear)debClear();karts.forEach(k=>{scene.remove(k.m.g);disposeVehicle(k.m)});karts=[];player=null}
// velocidad límite de un auto en cada punto: q es el agarre del momento (1 en seco) y rq la parte del suyo que usa cada rival (ref.js)
const stQ=(s,g)=>g>.98&&g<1.02?s:Object.assign({},s,{lat:s.lat*g,df:s.df*g,dfb:(s.dfb===undefined?s.df:s.dfb)*g,brk:s.brk*g});
const vtK=(k,q=1)=>vtFor(stQ(k.std||k.st,q*(k.rq??1)),k.ai&&k!==player?DIF().bf:.8);
function addKart(slot,o){const gp=gridPos(slot),m=makeVehicle(o.ci,o.c1,o.c2,o.num,o.seed,!!o.ai,o.ai?null:(PILD||S.pilot));scene.add(m.g);
 const en=CATS[o.ci].en,k={m,T:m.T,ci:o.ci,x:gp.x,z:gp.z,h:gp.h,vx:0,vz:0,vf:0,steer:0,idx:gp.i,d:0,lap:0,cp:true,prog:gp.i,prog0:gp.i,fin:false,ft:0,best:Infinity,ls:0,
  draft:0,slip:0,rb:1,dmg:0,dmgT:-9,dmgS:1,st:o.st,cc:o.cc||'',name:o.n,short:o.sh,color:o.c1,ai:o.ai,id:o.id,tm:o.tm,bx:0,wrongT:0,off:false,kerb:false,gv:false,rpm:en.idle,load:0,gear:1,cut:0,thr:0,brkIn:0,pthr:0,lock:false,drsOn:false,pit:0,pvf:0,dnf:false,tw:0,pitPh:0,pitReq:false,pitDone:false,pitT:0,tc:1,tu:0,tt:.7,used:[1],nextT:2,tcl:0,tq:1,shReq:0,lim:false,san:[],pnT:0,anc:CATS[o.ci].car?CATS[o.ci].car.Wd:1.2,eje:CATS[o.ci].car?CATS[o.ci].car.wb:1.05};
 dmReset(k);if(o.ai)k.rq=rqDe(trk.ti,o.ci);k.vt=vtK(k);k.idx=locate(k);karts.push(k);chpSale(k);syncKart(k,0);return k}
function locate(k){const N=trk.N;let bi=k.idx,bd=1e12;for(let o=-15;o<=30;o++){const i=(k.idx+o+N)%N,dx=k.x-trk.px[i],dz=k.z-trk.pz[i],d=dx*dx+dz*dz;if(d<bd){bd=d;bi=i}}
 k.d=(k.x-trk.px[bi])*trk.nx[bi]+(k.z-trk.pz[bi])*trk.nz[bi];const ad=Math.abs(k.d);k.kerb=!!trk.kerb[bi]&&ad>trk.kin&&ad<trk.kout&&!(trk.kpx[bi]&&k.d*trk.pit.s>0);k.off=ad>trk.W/2+.5&&!k.kerb;const eq=k.d>0?0:1;k.gv=k.off&&ad>trk.esc.g0[eq][bi]&&ad<trk.esc.g1[eq][bi]+.4;/* asfalto de escapatoria: afuera, pero frena y agarra */k.asf=k.off&&!k.gv&&ad<trk.esc.a[eq][bi];if(k.pitPh){k.off=k.gv=k.asf=k.kerb=false}else if(k.off&&trk.pit&&k.d*trk.pit.s>0){const P=trk.pit,r=P.road(bi),core=bi>=trk.N-P.n||bi<P.nf;if(r&&ad<r-.3&&(!core||ad>P.wo+.4))k.off=k.gv=k.asf=false}return bi}
function stepKart(k,dt,inp){if(chqPaso(k,dt,inp))return;
 const st=k.st,isK=st.type==='kart',sp0=Math.abs(k.vf),gk=tyG(k);
 /* auto roto: cuánto agarra cada tren (dmFx). Dobla lo que da el más flojo. Si es el de adelante, se va de trompa; si es el de atrás, con el volante pasado de lo que
    aguanta la cola se cruza, y más todavía frenando */
 let qf=1,qr=1,tir=k.dmP||0;if(k.std||k.pch){if(k.std){const u=st.df*sp0*sp0/(st.lat+st.df*sp0*sp0);qf=k.dmM*(1-u*k.dmF);qr=k.dmN*(1-u*k.dmR);tir+=k.dmQ*Math.min(1.4,sp0*sp0/6900)}
  if(k.pch){const q=pchMal(k,inp);qf=Math.min(qf*q.f,qr*q.r*1.45);qr*=q.r;tir+=q.t}
  if(qr<qf&&sp0>8&&!k.tro){const x=Math.abs(k.steer)*(1+.3*inp.brk)*qf/qr-.96;if(x>0&&k.wy)k.wz=(k.wz||0)+Math.sign(k.wy)*x*9.5*Math.min(1,(sp0-8)/16)*dt}}
 const lat=latOf(st,sp0)*(k.gv?.35:k.asf?.82:k.off?.5:1)*gk*Math.min(qf,qr);
 {const up=Math.abs(inp.steer)>Math.abs(k.steer)||inp.steer*k.steer<0;const isteer=clamp(inp.steer+tir*Math.min(1,sp0/8),-1,1);k.steer+=(isteer-k.steer)*Math.min(1,dt*(up?(isK?15:12):(isK?11:9)))}
 let fx=Math.sin(k.h),fz=Math.cos(k.h),vf=k.vx*fx+k.vz*fz;const sp=Math.abs(vf);
 // frenar con el volante girado (trail braking) carga el tren delantero y el auto rota un poco más: premia frenar tarde y soltar progresivo
 /* sin apoyo adelante el auto obedece igual al empezar a girar el volante, pero enseguida la trompa deja de cerrar, por más que se lo gire */
 const qd=k.dmF>.05&&!k.pch?clamp(Math.min(qf,qr),.3,1):1,sx=Math.abs(k.steer)/qd,se=qd<1?k.steer/Math.sqrt(Math.sqrt(1+sx*sx*sx*sx)):k.steer;
 const yaw=Math.min(st.yawMax,lat/qd*(isK?1.34:1.5)/Math.max(sp,1))*Math.min(1,sp/3)*(1+.14*inp.brk*Math.min(1,sp/10));
 k.wy=-se*yaw*(vf<0?-1:1);k.h+=k.wy*dt;golpeStep(k,dt);
 // asistencia de dirección: solo en recta, y solo si soltaste la dirección hace un rato. Antes actuaba apenas el giro bajaba de 4 %,
 // también en plena curva: al aflojar un instante para abrir la trazada, el auto se enderezaba solo y arruinaba la curva.
 if(k===player){if(Math.abs(inp.steer)>=.04)k.relT=0;else k.relT=(k.relT||0)+dt}
 if(k===player&&!SIM&&!AUTOP&&S.set.assist&&k.relT>.45&&!k.off&&!k.pitPh&&sp>4){const N=trk.N,i=k.idx;let cv=0;for(let o=-2;o<=Math.round(30/trk.ds);o+=2)cv=Math.max(cv,Math.abs(trk.kl[(i+o+N)%N]));
  if(cv<.0035){const j=(i+3)%N,th=Math.atan2(trk.px[j]-trk.px[i],trk.pz[j]-trk.pz[i]);let d=th-k.h;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;if(Math.abs(d)<.2)k.h+=d*Math.min(1,dt*1.5)}}
 fx=Math.sin(k.h);fz=Math.cos(k.h);const rx=fz,rz=-fx;vf=k.vx*fx+k.vz*fz;let vl=k.vx*rx+k.vz*rz;
 const vmax=vscCap(k,st.vmax*(k.gv?.4:k.asf?.88:k.off?(isK?.55:.45):1)*(k.draft>0?CATS[k.ci].reb||1.08:1)*(k.drsOn&&!(k.dmR>.3)?1.055:1)*k.rb*(k.dmV||1)*pchTope(k)*(1-.03*CLI.ag));
 let thr=inp.thr*k.tq,brk=inp.brk;if(k.cut>0){thr=0;k.cut-=dt}
 if(brk>0){if(vf>.3)vf-=brkOf(k.std||st,sp)*brk*dt*gk;else if(brk>.5)vf=Math.max(-5,vf-5*dt)}
 else if(thr>0&&vf<vmax)vf+=accOf(st,Math.max(0,vf),vmax)*thr*(vf<0?2:1)*cliTr(k,sp,gk)*dt;
 if(vf>vmax)vf-=Math.min((vf-vmax)*1.2,k.pch?5.5:999)*dt;
 vf-=vf*(k.gv?1.9:k.asf?.1:k.off?.7:0)*dt;
 if(thr<.05&&brk<.05)vf-=Math.sign(vf)*Math.min(Math.abs(vf),(isK?1.3:1.4+.0009*vf*vf)*dt);
 if(k.slT>0){k.slT-=dt;const d=vl*(1-Math.exp(-(k.asf?8:k.off?3.5:11)*dt)),m=lat*.85*dt;vl-=Math.abs(d)>m?Math.sign(d)*m:d}else vl*=Math.exp(-(k.asf?8-3*cliAgK(k):k.off?3.5:11-4.5*cliAgK(k))*dt);k.slip=Math.abs(vl);k.lock=brk>.85&&sp>9&&!S.set.abs;
 k.vx=fx*vf+rx*vl;k.vz=fz*vf+rz*vl;k.vf=vf;k.x+=k.vx*dt;k.z+=k.vz*dt;k.thr=thr;k.brkIn=brk
 // háptica: pianos, pasto y bloqueo se sienten en la mano (pulsos cortos y espaciados: informan sin cansar)
 if(k===player&&!SIM&&!AUTOP&&sp>6){const t=performance.now(),[per,ms]=k.lock&&(!k.rue||k.rue.lt>0)?[70,9]:k.gv?[95,16]:k.off&&!k.asf?[120,11]:k.kerb?[75,7]:k.pch&&k.pch.f>.4?[95,9]:[0,0];if(per&&t-(k.hapT||0)>per*(1.4-Math.min(.6,sp/60))){k.hapT=t;vib(ms)}}}
// motor: rpm según velocidad, embrague centrífugo (karting) o caja secuencial (monoplazas)
// karting: transmisión directa, las rpm son proporcionales a la velocidad; abajo patina el embrague y el motor se queda en su régimen hasta que la rueda lo alcanza
function updEngine(k,dt){const en=CATS[k.ci].en,v=Math.max(0,k.vf),vm=k.st.vmax;let rpm;
 if(!en.gears)rpm=Math.max(en.red*v/(vm*1.05),k.thr>.05?lerp(en.idle,en.red*.5,k.thr):en.idle);
 else{const G=en.gears,top=g=>gTop(k.st,g),cu=en.cut;let g=k.gear;const me=k===player&&!SIM,man=me&&manualBox()&&!AUTOP&&!k.pitPh&&!k.fin;
  if(man){if(k.shReq){const w=g+k.shReq;k.shReq=0;
    if(w>=1&&w<=G){if(w<g&&en.red*v/top(w)>en.red*1.02){snd('deny');flash('Rebaje muy pasado de vueltas',900)}else{const up=w>g;g=w;k.cut=up?cu:0;snd(up?'shift':'down',(up?w:w+1)>G/2);if(!up)k.rpm=Math.min(en.red,en.red*v/top(g))}}}
   const r0=en.red*v/top(g);k.tq=g===1?1:clamp(.35+r0/en.red*1.08,.35,1);k.lim=r0>=en.red*.995&&k.thr>.3;if(k.lim&&k.cut<=0)k.cut=.045}
  else{k.tq=1;k.lim=false;
   if(v>top(g)*.965&&g<G&&k.thr>.3){g++;k.cut=cu;if(me)snd('shift',g>G/2)}
   else if(g>1&&v<top(g-1)*(g===2?en.d1||.62:.85)){g--;if(me&&k.brkIn>.2)snd('down',g+1>G/2)}}
  // largada: el embrague patina desde el régimen de largada y termina de cerrar al 45 % de la primera (medido en las largadas de 2026: 11.800 rpm quieto, 5.700 a 40 km/h)
  const vc=top(1)*.45;k.gear=g;rpm=Math.max(en.idle,en.red*v/top(g)+(g===1&&k.thr>.05&&v<vc?k.thr*en.lz*en.red*Math.pow(1-v/vc,1.5):0))}
 k.rpO=Math.min(rpm,en.red*1.01);k.rpm+=(k.rpO-k.rpm)*Math.min(1,dt*(en.gears?24:14));
 k.load+=((k.cut>0?0:k.thr)-k.load)*Math.min(1,dt*12);
 if(k===player){if(k.pthr>.7&&k.thr<.1&&k.rpm>en.red*.62&&!k.pitPh){if(rnd()<.7)snd('pop');if(VOICE[en.v].turbo)snd('bov')}k.pthr=k.thr}}
/* rivales. Cada uno mira tres cosas: el que tiene adelante (para frenar a tiempo o buscarle el costado), el lugar que le queda a los lados y, si anda lento
   o vuelve a la pista, quién viene de atrás. Antes veían solo al de adelante, dentro de un cono, y al que iba a la par se le tiraban encima en cada curva.
   Al que va al lado se le deja el carril, como pide la guía de conducta de la FIA: el que llega adelante a la curva elige la línea y el que no llegó levanta.
   Con el jugador ceden siempre que haya un pedazo de auto al lado.
   g: aire entre autos (m) · c: cuánto más lento que el otro va el que cede (m/s) · pi: piso de ritmo al ceder, para que el pelotón no se frene en cadena ·
   zt y zc: ventaja, en distancias entre ejes, con la que el de adelante manda en la curva (zc en las cerradas, desde la curvatura kc) · mi: ventaja con la
   que ya no cuida al de atrás · cu: desde qué curvatura es curva · dl: respuesta de la dirección (la de «steer», más abajo, por el tope de guiñada)
   gp: aire con el jugador al lado · zy: ventaja del jugador, en distancias entre ejes, desde la que le ceden la curva · cy: cuánto aflojan para cedérsela · at: cuánto más tarde frena el que ataca · d0 y dp: metros que deja con el de adelante (dp si es el jugador) · fb y fp: parte de sus frenos con la que cuenta para no alcanzarlo */
const AIR={f:{g:.65,c:1.2,pi:.8,zt:.42,zc:.08,kc:.03,mi:.9,cu:.004,dl:4.2,gp:.7,zy:.25,cy:2.6,d0:1.5,dp:2.2,fb:.72,fp:.55},k:{g:.2,c:1,pi:.85,zt:.42,zc:.4,kc:.072,mi:.6,cu:.012,dl:3.2,gp:.4,zy:.2,cy:3.4,at:1.035,d0:.35,dp:.9,fb:.7,fp:.5}};
/* autos parados o muy lentos que hay adelante de un rival: a cuántos metros, a qué costado, cuánto ancho tapan, cuánto hueco queda y a qué velocidad van */
const OBS=[0,1,2,3,4].map(()=>new Float32Array(24));
/* parado de verdad: abandonado, en trompo o casi quieto hace un rato sin que lo frene uno de adelante. En la fila de una chicana van todos a paso de hombre y ninguno está
   parado: esquivados como si estuvieran chocados se trababan entre todos (largada en Monza: seis segundos a 10 km/h). Una vez parado, lo sigue estando hasta que arranca */
const quieto=o=>{if(o.pqT!==raceT){o.pqT=raceT;const s=o.vf<3||o.vf<.3*o.vt[o.idx];if(!s)o.pqF=0;if(!s||!(o.pqS<=raceT)||!o.pqF&&!o.dnf&&!o.tro&&o.ai&&raceT-(o.ai.esp??-9)<.5)o.pqS=raceT;else if(o.dnf||o.tro||raceT-o.pqS>.8)o.pqF=1}return o.pqF};
function aiInput(k){
 if(k.pitPh){k.ai.vu=raceT;return pitInput(k)}
 /* cr0: cuánto más ancho es por venir cruzado · pv: en la primera vuelta, más lugar · kv: a qué velocidad se corre de costado. Con autos al lado, el margen crece con
    la velocidad con que se les acerca: antes se pasaban de largo hasta tocarlos (de ahí salían casi todos los golpes de la primera vuelta) */
 const N=trk.N,ds=trk.ds,kl=trk.kl,v=Math.max(0,k.vf),a=k.ai,isF=trk.T.type==='f',lim=trk.W/2-1.3,Q=isF?AIR.f:AIR.k;
 if(rnd()<.003)a.tOff=(rnd()*2-1)*(isF?2.2:1.6);
 if(a.mP&&k.prog>=a.mP&&(Math.abs(kl[k.idx])>Q.cu||k.prog>a.mP+N*.3)){a.mP=0;if(state==='race'&&!VSC.on&&!k.pitReq&&!k.fin){a.mT=raceT;a.mD=1.2+rnd()*1.6;a.mK=.6+rnd()*.18;a.tOff=-Math.sign(kl[k.idx]||1)*lim}}
 const fx=Math.sin(k.h),fz=Math.cos(k.h),dA=(isF?10:6)+v*.42,nA=Math.round(dA/ds),j=(k.idx+nA)%N,look=isF?22:9+v*.4,side=isF?2.5:1.8,pass=isF?3.8:2.4,
  kv=k.vx*trk.nx[k.idx]+k.vz*trk.nz[k.idx],cr0=isF?chqCruz(k)*.7:0,pv=isF&&raceT<40?1+.8*(1-raceT/40):1,cM=Math.max(Math.abs(kl[j]),Math.abs(kl[(k.idx+Math.round(v*.9/ds))%N])),cur=cM>Q.cu,/* doblando o a punto de doblar: antes de eso, en la frenada, se pelea la posición y nadie cede */dob=isF?cur:Math.max(Math.abs(kl[k.idx]),Math.abs(kl[(k.idx+Math.round(v*.4/ds))%N]))>Q.cu*2,zt=(cM>Q.kc?Q.zc:Q.zt)*k.eje,mi=-Math.max(zt,Q.mi*k.eje);
 if(k.off)a.vu=raceT;// vu: cuándo estuvo afuera o en boxes por última vez
 // len: anda lento o recién vuelve a la pista, así que mira quién viene de atrás · vie: viene alguien
 const len=raceT>6&&(k.off||v<k.vt[k.idx]*(raceT-(a.vu??-99)<6?.88:.62));let nal=isF?Math.max(look,v*1.6):look,nb=null,nsd=0,ncr=0,block=0,vie=false,oA=-99,oB=99,ced=Infinity,cap=Infinity,atk=false,ade=true;/* ade: ya va adelante de todos los que tiene al costado */const bk=brkOf(k.std||k.st,v)*(k.vq??1),lej=v*3.4+15;let nO=0;
 for(const o of karts){if(o===k||k.ghost>0&&Math.abs(o.vf)<2)continue;/* recién acomodado por los comisarios pasa entre los parados sin tocarlos */const dx=o.x-k.x,dz=o.z-k.z,r2=dx*dx+dz*dz,/* chocado, en trompo o volviendo a la pista */qto=!o.pitPh&&(raceT>12?quieto(o)&&(o.vf<3||o.vf<v-5):v>7&&o.vf<2);if(r2>nal*nal*1.1&&r2>220&&!(len&&r2<14400)&&!(qto&&r2<lej*lej))continue;const al=dx*fx+dz*fz;
  /* por: cuánto falta hasta él siguiendo la pista. En una horquilla, el que ya va por el otro lado parece estar a 5 m y en el mismo carril, pero le falta toda la vuelta:
     sin esto cada uno esperaba al otro y se quedaban todos parados (Mónaco) */
  const pr=(o.idx-k.idx)*ds,por=pr>trk.L/2?pr-trk.L:pr<-trk.L/2?pr+trk.L:pr,otro=Math.abs(por)>Math.abs(al)+9||por*al<0&&Math.abs(por)>8,cr=chqCruz(o)+cr0;
  if(r2<220&&al<14&&al>-14&&!otro&&o.pitPh<2&&Math.abs((o.y||0)-(k.y||0))<2){const q=o.d-k.d,an=(k.anc+o.anc)/2+cr,ov=(k.T.len+o.T.len)/2+.5,dv=o.vf-k.vf;
   // a la par: se superponen a lo largo (con lo que tardan en alcanzarse) y no están en fila
   if(Math.abs(q)>an*.6&&al<ov+Math.max(0,-dv)*.35&&al>-ov-Math.max(0,dv)*.35&&!(cur&&al<mi&&o!==player)){
    const yo=o===player,ov2=o.vx*trk.nx[o.idx]+o.vz*trk.nz[o.idx],m=an+(yo?Q.gp:Q.g)*pv+(isF?clamp(-Math.sign(q)*(ov2-kv)*.35,0,1.8):0),e=o.d+(isF&&!yo?0:clamp(ov2,-4,4)*(yo?.45:.25));if(q>0)oB=Math.min(oB,e-m);else oA=Math.max(oA,e+m);
    if(al>-.35*k.eje)ade=false;
    /* el jugador le cierra la puerta y todavía no lo pasó: afloja lo justo para salir de al lado antes de que se toquen */
    if(yo&&!qto&&al>-.3*k.eje){const cl=-Math.sign(q)*((o.vx-k.vx)*trk.nx[k.idx]+(o.vz-k.vz)*trk.nz[k.idx]);if(cl>.4){const tt=Math.max(.12,(Math.abs(q)-an-.08)/cl);if(tt<1.3)ced=Math.min(ced,Math.max(3,o.vf-clamp((ov-.2-al)/tt,Q.c,7)))}}
    if(dob&&!qto/* a uno parado no se le cede el paso: se sigue */&&al>(yo?Math.min(zt,Q.zy*k.eje):zt)&&o.pitPh!==1)ced=Math.min(ced,Math.max(3,o.vf-(yo?Q.cy:Q.c)*(1-clamp((al-zt)/ov,0,1)*.5)))}}
  if(len&&al<0&&al>-120&&por<0&&!o.pitPh&&o.vf>v+6&&-al<(o.vf-v)*2.4&&Math.abs(o.d)<trk.W/2+1.5)vie=true;
  /* el parado se ve de lejos y se esquiva (más abajo): no se lo sigue ni se frena detrás */
  if(qto&&por>.5&&por<lej&&Math.abs((o.y||0)-(k.y||0))<3+por*.15){if(nO<24){const g=(por<25?Math.max(por,al):por)-(k.T.len+o.T.len)/2,ld=o.vx*trk.nx[o.idx]+o.vz*trk.nz[o.idx];OBS[0][nO]=por;OBS[1][nO]=o.d+clamp(ld,-6,6)*clamp(g/Math.max(6,v),0,.6);OBS[2][nO]=(k.anc+o.anc)/2+cr+.3+.004*v;OBS[3][nO]=g;OBS[4][nO]=Math.max(0,o.vf);nO++}continue}
  /* el que va adelante y en el mismo carril: no se le acerca más rápido de lo que puede frenar. El carril se mide sobre la pista (en una curva, el de adelante
     queda corrido a un costado de la trompa y no parecía estar en el camino) y se mira dónde van a estar los dos cuando se alcancen. Con el jugador, más margen
     y contando con que está frenando: es el único que no avisa */
  if(al>.3&&!otro&&o.pitPh<2&&Math.abs((o.y||0)-(k.y||0))<2){const yo=o===player,gap=Math.max(al,por)-(k.T.len+o.T.len)/2,vo=Math.max(0,o.vf+Math.min(0,o.aX||0)*(yo?.25:.12)),i=o.idx,q=o.d-k.d,vl=(o.vx-k.vx)*trk.nx[i]+(o.vz-k.vz)*trk.nz[i],t=clamp(gap/Math.max(v-vo,.8),0,.8),an=(k.anc+o.anc)/2+cr+(yo?Q.gp*.6:Q.g*.5),q2=q+clamp(vl,-5,5)*t;
   if(Math.abs(q)<an&&Math.abs(q2)<an+.5||Math.abs(q2)<an*.8&&gap<v*.6+4||q*q2<0&&gap<v*.5+3){const d0=(yo?Q.dp:Q.d0)*pv;cap=Math.min(cap,Math.max(o.dnf?2.6:0,/* un abandonado no se va a mover: se lo rodea a paso de hombre */gap>d0?Math.sqrt(vo*vo+2*bk*(yo?Q.fp:Q.fb)*(gap-d0)):Math.max(0,vo-Math.min((d0-gap)*(isF?1.6:2.4),isF&&Math.abs(q)>an*.6?4:99))))}}
  // el auto de adelante que importa es el más cercano dentro del cono
  if(al<=0||al>=nal)continue;const sd=dx*fz-dz*fx;if(Math.abs(sd)<side+cr){nb=o;nal=al;nsd=sd;ncr=cr}}
 if(nb){const cv=v-Math.max(0,nb.vf),par=cv>6&&nb.vf<nb.vt[nb.idx]*.55;/* parado o muy lento: se lo esquiva de lejos, por donde haya más lugar */
  if(nal<look||par){let s=k.d>nb.d?1:-1;/* karting: el lado se elige una vez por curva y no se cambia a mitad de la maniobra: el de adentro de la que viene, si hay lugar para pasar. Con
    el de adelante a tiro, además se corre antes y frena apenas más tarde (atk), que es como se pasa en karting: sin tocar */
   if(!isF){let c=0;for(let i=k.idx+Math.round(v*.35/ds),e=i+Math.round((12+v*1.8)/ds);i<e;i+=2){const q=kl[i%N];if(Math.abs(q)>Q.cu*1.6){c=q>0?1:-1;break}}
    const an=(k.anc+nb.anc)/2+.5;if(a.pn!==nb||c&&c!==a.pc||raceT-(a.pt||0)>4){a.pn=nb;a.pt=raceT;a.pc=c;if(c)s=c;if(lim-s*nb.d<an)s=-s;a.ps=s}s=a.ps;atk=nal<k.T.len*2.6&&cv>-1.5}if(par&&Math.abs(k.d-nb.d)<1.6)s=nb.d>0?-1:1;a.tOff=clamp(nb.d-trk.lo[j]+s*(pass+ncr),-lim-trk.lo[j],lim-trk.lo[j])}
  if(isF&&nal<look&&cv>0&&nal<4+cv*.55&&Math.abs(nsd)<side*.8)block=nal<6?(cv>4?3:nb.dnf?0:2):nb.dnf&&cv<4?0:1}
 a.off+=(a.tOff-a.off)*(atk?.034:.02);
 // en curva, menos margen lateral: la línea manda
 const lm=lim*(1-clamp(Math.abs(kl[j])*(isF?45:16),0,.55)),cta=oA>-90||oB<90;let o=clamp(trk.lo[j]+clamp(a.off,-lm-trk.lo[j],lm-trk.lo[j]),-lim,lim);
 /* parado adelante: se busca con tiempo el lugar libre más cómodo del ancho de la pista (hasta el piano) y se pasa. Solo se frena lo que hace falta para llegar a correrse */
 if(nO){const[OS,OD,OM,OG,OV]=OBS;let s0=1e9,i0=0;for(let i=0;i<nO;i++)if(OS[i]<s0){s0=OS[i];i0=i}const ven=s0+(isF?30:16),L=trk.W/2-k.anc/2-.2,Lx=L+(isF?.9:.6),i1=(k.idx+Math.round(s0/ds))%N,nat=clamp(trk.lo[i1],-L,L),/* de lejos cuenta por dónde iba a pasar; de cerca, dónde está. En curva, cerrar más cuesta (ya va al límite) y abrirse sale solo */w=clamp(s0/(v*1.1+1)-.3,0,1),ad=Math.abs(kl[i1])>Q.cu?Math.sign(kl[i1]):0;let mj=1e9,x=null;
  for(let c=-2;c<nO*4;c++){const i=c>>2;if(c>=0&&OS[i]>ven)continue;const t=c===-2?nat:c===-1?k.d:OD[i]+(c&1?1:-1)*(OM[i]+(c&2?.6:.05));if(Math.abs(t)>Lx)continue;let ok=true;for(let q=0;q<nO&&ok;q++)ok=OS[q]>ven||Math.abs(t-OD[q])>=OM[q];if(!ok)continue;
   const co=(c===-2?.5:1)*(w*Math.abs(t-nat)+(1-w)*Math.abs(t-k.d))+.3*(1-w)*Math.abs(t-nat)+1.6*w*Math.max(0,(t-nat)*ad)+(Math.abs(t)>L?2:0)+(t<oA||t>oB?4:0)+(c>=0&&!(c&2)?.5:0)-(a.oS===(t>OD[i0]?1:-1)?1.8:0);/* elegido el lado, no anda cambiando */if(co<mj){mj=co;x=t}}
  if(x===null)x=clamp(OD[i0]+(k.d>OD[i0]?1:-1)*OM[i0],-Lx-1.2,Lx+1.2);a.oS=x>OD[i0]?1:-1;if(Math.abs(x-nat)>.05||Math.abs(k.d-OD[i0])<OM[i0]){o=x;a.off=clamp(x-trk.lo[j],-2*lim,2*lim)}
  /* en una curva va al límite de la goma y no le queda con qué correrse: llega un poco más despacio, como con bandera amarilla */const vX=k.vt[(k.idx+Math.round(s0/ds))%N]*a.skill;if(vX<k.st.vmax*.9)cap=Math.min(cap,Math.sqrt(vX*vX*.67+1.1*bk*Math.max(0,s0-5)));
  const vl=Math.min(4.2,1.2+.06*v);for(let i=0;i<nO;i++){if(OS[i]>ven||Math.abs(k.d-OD[i])>=OM[i])continue;const t=(x>=OD[i]?OD[i]+OM[i]-k.d:k.d-OD[i]+OM[i])/vl+.3,g=OG[i];if(g<t*v)cap=Math.min(cap,Math.max(OV[i],g>6?isF?7:4.5:2.6,g/t))}}else a.oS=0;
 // con autos al costado: adentro del lugar que queda; si no hay lugar para los tres, al medio y levantando
 if(cta){const A=Math.max(-lim,oA),B=Math.min(lim,oB);if(A<=B)o=clamp(o,A,B);else{o=oA<-90?-lim:oB>90?lim:clamp((oA+oB)/2,-lim,lim);if(!ade)ced=Math.min(ced,Math.max(3,v-2))}a.off=clamp(o-trk.lo[j],-2*lim,2*lim)}
 // la dirección es proporcional al desvío y en curva larga se queda corta: el auto se abre e metros. La trazada usa todo el ancho, así que se compensa entero
 {const q=(kl[k.idx]+kl[(k.idx+(nA>>1))%N]+kl[j])/3,e=clamp(dA*q*(v*v/(Q.dl*latOf(k.std||k.st,v)*(k.vq??1))-dA/2),-5,5);o=e*q<0?clamp(o+e,-lim,lim):o+e}
 if(vie&&(!nO||Math.abs(k.d)>trk.W/2-.4))o=Math.abs(k.d)>trk.W/2-.4?Math.sign(k.d)*(trk.W/2-.4):k.d;// se queda en su lugar, o en el borde, hasta que pasen
 const tx=trk.px[j]+trk.nx[j]*o,tz=trk.pz[j]+trk.nz[j]*o;
 let da=Math.atan2(tx-k.x,tz-k.z)-k.h;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
 const li=Math.round((isF?7:3)/ds),mt=a.mT>0?(raceT-a.mT)/a.mD:2,vb=k.vt[(k.idx+li)%N],vt0=(mt>=1&&vb>=k.st.vmax*(VTOP-.001)?1e3:vb*(atk?Math.min(Math.max(1,a.skill),a.skill*Q.at):a.skill))*(mt<1?1-(1-a.mK)*Math.sin(Math.PI*mt):1);
 // fórmula, pegado detrás de otro: cada uno frena según su habilidad, así que el más rápido frenaba más tarde y se llevaba puesto
 // al de adelante (racimos de choques en la primera curva). Detrás y en línea no frena después que él ni se le acerca más rápido de lo que
 // sus frenos pueden parar; para pasarlo tiene que ponerse al lado, como en la realidad
 if(isF&&nb&&Math.abs(nsd)<side*.8){const gap=nal-(k.T.len+nb.T.len)/2;cap=Math.min(cap,Math.max(nb.dnf?2.6:0,Math.sqrt(Math.max(0,nb.vf)**2+Math.min(36,1.44*bk)*Math.max(0,gap-1.5))));if(nb.ai&&!nb.pitPh)cap=Math.min(cap,nb.vt[(nb.idx+li)%N]*nb.ai.skill+Math.max(0,gap-3)*.6)}
 if(Math.min(cap,ced)<v+1.5)a.esp=raceT;/* lo frena otro: está en la fila */
 cap=Math.min(cap,Math.max(ced,Q.pi*vb*a.skill));
 const vt=Math.min(vt0,cap);
 /* con una rueda desinflada: baja de a poco, sin clavar los frenos delante de los demás */if(k.pch&&k.pch.f>.05){const q=Math.min(vt0*pchVt(k),k.st.vmax*pchTope(k),cap);if(v>q-.3)return{steer:clamp(-da*(isF?2.8:2.4),-1,1),thr:0,brk:v>vt0+2||block>2||v>cap+.6?1:clamp((v-q)/12,0,.5)}}
 return{steer:clamp(-da*(isF?2.8:2.4),-1,1),thr:block||v>cap-.3?0:v<vt-.4?1:v<vt?.5:0,brk:v>vt0+(isF?2.2:1.6)||block>2||v>cap+.6?1:block>1?.45:0}}

/* ================= entrada del jugador ================= */
const keys={},tc={arw:0,l:0,r:0,lt:0,rt:0,gas:0,brake:0,wheel:0,wheelHeld:false};
const tilt={ok:false,ang:0,ref:null,seen:0,listening:false};
const pad={steer:0,gas:0,brake:0,on:false,prev:[]};
let arrowT=0,arrowD=0,arrowS=0;
/* dirección del jugador, en tres etapas (como los esquemas táctiles de GRID Autosport y Real Racing):
   1) entrada: flechas digitales con rampa, volante y deslizar analógicos, inclinación o joystick;
   2) sensibilidad 1–100 %: acorta la rampa de las flechas, endereza la curva de respuesta analógica y reduce los grados de inclinación;
   3) velocidad: a baja velocidad la rampa es más corta (horquillas), a fondo más larga (estabilidad). La física ya limita el giro al agarre disponible,
      así que tope de dirección a alta velocidad = curva al límite, nunca un trompo por pulsar de más. */
// escala recalibrada con lo que contaron los probadores: el 50 (valor inicial) responde como el 75 de la escala anterior, que era el punto justo; 60 es el 80 de antes y 100 sigue igual
const sensF=()=>{const v=S.set.ssens??50;return clamp((v<=50?v*1.5:75+(v-50)/2)/80,.0125,1.25)};
const SSN=()=>{const s=sensF();return{ramp:2.0*Math.pow(.3/2.0,s),ex:2.0-s,gain:Math.pow(100/55,s)}};
const curveS=(v,ex)=>Math.sign(v)*Math.pow(Math.abs(v),ex);
function tiltSteer(){if(!tilt.ok)return null;let a=tilt.ang-(tilt.ref??0);while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;a*=180/Math.PI;if(S.set.tinv)a=-a;const mx=34-22*clamp((S.set.tsens??50)/100,0,1);return clamp((Math.abs(a)<1.2?0:a-Math.sign(a)*1.2)/mx,-1,1)}
function playerInput(dt=1/120){
 const kl=keys.ArrowLeft||keys.KeyA,kr=keys.ArrowRight||keys.KeyD;
 let dl=kl||tc.l,dr=kr||tc.r;
 const SS=SSN(),dir=(dr?1:0)-(dl?1:0);if(dir){if(dir!==arrowD)arrowT=arrowS===dir?arrowT:0;arrowD=dir;arrowS=dir}else{arrowD=0;arrowT=Math.max(0,arrowT-dt*1.3)}
 const spF=player?clamp(Math.abs(player.vf)/player.st.vmax,0,1):0;
 if(dir)arrowT=Math.min(1,arrowT+dt/(SS.ramp*(.7+.6*spF)));const e=arrowT*arrowT*(3-2*arrowT);
 let steer=dir*(.07+.93*e);tc.arw=steer;
 if(S.set.steer===1&&isTouch)steer+=curveS(clamp(tc.wheel*SS.gain,-1,1),SS.ex);
 if(S.set.steer===2){const t=tiltSteer();if(t!==null)steer+=curveS(t,Math.max(1,SS.ex-.3))}
 if(pad.on)steer+=curveS(clamp(pad.steer*SS.gain,-1,1),SS.ex);
 let thr=Math.max(keys.ArrowUp||keys.KeyW?1:0,tc.gas,pad.gas),brk=Math.max(keys.ArrowDown||keys.KeyS||keys.Space?1:0,tc.brake,pad.brake);
 if(S.set.auto&&brk<.1)thr=1;
 if(S.set.abs&&player.vf>4){const vtp=player.vt[(player.idx+Math.round(5/trk.ds))%trk.N]*1.04;if(player.vf>vtp+.8){brk=Math.max(brk,.85);thr=0}}
 return{steer:clamp(steer,-1,1),thr:clamp(thr,0,1),brk:clamp(brk,0,1)}}
// inclinación: gravedad proyectada en el plano de la pantalla, ángulo respecto del centro calibrado
function onMotion(e){const g=e.accelerationIncludingGravity;if(!g||g.x===null)return;tilt.seen=performance.now();tilt.ok=true;
 const th=(ROT?90:((screen.orientation&&screen.orientation.angle)??window.orientation??0))*Math.PI/180,c=Math.cos(th),s=Math.sin(th);
 const sx=g.x*c-g.y*s,sy=g.x*s+g.y*c;if(Math.hypot(sx,sy)<1.2)return;const a=Math.atan2(sx,-sy);let d=a-tilt.ang;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;tilt.ang+=d*.4}
async function tiltEnable(){try{if(window.DeviceMotionEvent&&typeof DeviceMotionEvent.requestPermission==='function'){const r=await DeviceMotionEvent.requestPermission();if(r!=='granted')return false}}catch(e){return false}
 if(!tilt.listening){addEventListener('devicemotion',onMotion);tilt.listening=true}return true}
function tiltCalibrate(){if(tilt.ok)tilt.ref=tilt.ang}
// con inclinación guardada, el sensor se escucha desde que abre el juego (en iPhone hace falta un toque para pedir permiso)
if(S.set.steer===2){tiltEnable();addEventListener('pointerdown',()=>{if(S.set.steer===2)tiltEnable()},{once:true,capture:true})}
// gamepad: dirección analógica, gatillos como pedales, navegación de menús
const PADMAP={12:'up',13:'down',14:'left',15:'right',0:'ok',1:'back',9:'start',4:'tabL',5:'tabR',3:'cam'};
function pollPad(){const gps=navigator.getGamepads?navigator.getGamepads():[];const gp=[...gps].find(g=>g&&g.connected);if(!gp){pad.on=false;return}
 const ax=gp.axes[0]||0;pad.steer=Math.abs(ax)<.12?0:Math.sign(ax)*(Math.abs(ax)-.12)/.88;pad.gas=gp.buttons[7]?gp.buttons[7].value:0;pad.brake=gp.buttons[6]?gp.buttons[6].value:0;pad.on=true;
 const ay=gp.axes[1]||0;const now=gp.buttons.map(b=>b.pressed);now[12]=now[12]||ay<-.6;now[13]=now[13]||ay>.6;
 for(const i in PADMAP){if(now[i]&&!pad.prev[i])uiPad(PADMAP[i])}pad.prev=now}

/* ================= física de la carrera ================= */
// la nariz arrancada queda apoyada como caería: con la inclinación en que su peso está más bajo (el ala y el borde de atrás tocando el piso).
// Se calcula una vez por modelo y se guarda con lo que ocupa en el piso, para su sombra: [x, z, medio ancho, medio largo, borde difuso, fuerza]
function physicsStep(dt){
 const N=trk.N;if(state==='countdown')return;
 for(const k of karts){k.x0=k.x;k.z0=k.z;k.h0=k.h;chqGuarda(k)}
 for(const k of karts){if(k.dnf){if(!chqPaso(k,dt,CHQ0))dmPark(k,dt);continue}const bx=k.pitPh&&(state==='race'||state==='done'||state==='results'),inp=bx?pitInput(k):k===player&&RC.hold?{steer:0,thr:0,brk:.45}:(k===player&&!SIM&&!AUTOP&&!k.fin&&state==='race')?playerInput(dt):(k.ai?aiInput(k):{steer:0,thr:0,brk:0});const v0=k.vf;stepKart(k,dt,inp);if(k.pitPh&&bx)pitRail(k,dt);pesoPaso(k,dt,v0)}
 // contactos: cada auto es una caja orientada (dmg.js)
 for(let a=0;a<karts.length;a++)for(let b=a+1;b<karts.length;b++){const A=karts[a],B=karts[b];if(Math.abs(A.x-B.x)>8||Math.abs(A.z-B.z)>8)continue;if(A.pitPh>=2&&B.pitPh>=2)continue;if(A.ghost>0||B.ghost>0)continue;carContact(A,B)}
 for(const k of karts){
  const prev=k.idx;k.idx=locate(k);k.y=pisoEje(k);
  if(prev>N*.8&&k.idx<N*.2){if(k.cp){k.lap++;k.cp=false;onLap(k)}}
  else if(prev<N*.2&&k.idx>N*.8){if(!k.cp&&k.lap>0){k.lap--;k.cp=true}}
  if(k.idx>N*.45&&k.idx<N*.55)k.cp=true;
  k.prog=k.lap*N+k.idx;tmKart(k,prev,dt);tlCheck(k,dt);
  wallContact(k)}
 if(player&&curTrace&&player.lap>=1&&!player.fin){const i=player.idx;if(isNaN(curTrace[i]))curTrace[i]=raceT-player.ls}}
function onLap(k){if(k===player&&!SIM)RET.pide=1;
 if(k.lap>=2){const lt=k.lt=raceT-k.ls,ok=k===player?tmPlayerLap(lt):(isFinite(k.s2)&&tmSector(k,2,lt-k.s2),k.s1=k.s2=NaN,!k.tlInv),pb=ok&&lt<k.best;if(pb)k.best=lt;const fl=ok&&lt<fastLap.t&&!k.dnf;if(fl){fastLap.t=lt;fastLap.k=k}
  if(k===player&&!SIM&&ok){const rec=lt<(S.best[recKey()]??Infinity);flash(rec?'Récord de pista '+fmt(lt):fl&&RC.mode!=='tt'&&RC.mode!=='prac'&&karts.length>1?'Vuelta más rápida de la carrera '+fmt(lt):pb&&k.lap>2?'Tu mejor vuelta '+fmt(lt):'Vuelta '+fmt(lt),1500,rec?true:fl&&karts.length>1?'fl':false)}
  else if(fl&&!SIM&&k.lap>2&&state==='race')flash('Vuelta más rápida: '+k.short+' '+fmt(lt),1400,'fl')}
 if(RC.pit&&!k.pitDone&&!k.pitReq&&k.ai&&k!==player&&k.lap>=k.ai.pitLap&&!cliEspera(k))k.pitReq=true;
 if(k.ai&&k!==player&&state==='race'&&!k.fin&&!k.ai.mP&&RC.mode!=='quali'&&RC.mode!=='prac'&&RC.mode!=='tt'&&rnd()<Math.max(.004,FORM.mis+(1-k.ai.skill)*FORM.mk)*DIF().er)k.ai.mP=k.prog+(.15+rnd()*.8)*trk.N;
 k.ls=raceT;k.tlInv=false;if(k===player){curTrace=new Float32Array(trk.N).fill(NaN);tmLapStart()}
 if(k.lap>laps&&!k.fin){if(k===player)comCierra();const go=RC.pit&&tyPen(k);if(go)penPon(k,{t:'go',s:20,lap:laps});k.fin=true;k.ft=raceT+penDe(k);if(go){if(k===player&&!SIM)setTimeout(()=>flash(L({es:'No usaste dos compuestos: 20 s de penalización',en:'You did not use two compounds: 20 s penalty',pt:'Você não usou dois compostos: 20 s de punição',it:'Non hai usato due mescole: 20 s di penalità',fr:'Tu n’as pas utilisé deux gommes : 20 s de pénalité',de:'Du hast keine zwei Mischungen benutzt: 20 s Strafe'}),2600,true),2700)}if(k===player){state='done';endT=3.4;if(!SIM){flash(RC.mode==='quali'?'Fin de la sesión':'Bandera a cuadros',2600,true);snd('flag');snd('cheer');$('#ctl').classList.remove('on')}player.ai={off:0,tOff:0,skill:.8};ganStart()}}
 else if(k===player&&k.lap===laps&&laps>1&&!SIM)setTimeout(()=>{if(state==='race')flash(RC.pit&&tyPen(k)&&!k.pitReq?L({es:'Última vuelta: te falta parar y cambiar de compuesto',en:'Last lap: you still have to pit and change compound',pt:'Última volta: falta parar e trocar de composto',it:'Ultimo giro: devi ancora fermarti e cambiare mescola',fr:'Dernier tour : tu dois encore t’arrêter et changer de gomme',de:'Letzte Runde: Du musst noch an die Box und die Mischung wechseln'}):'Última vuelta',1800,true)},1900)}
/* ================= boxes (Fórmula Mundial) =================
   Calle de boxes paralela a la recta principal (plano y recorridos en boxes.js). La entrada, la detención y la salida las maneja el auto
   solo, con limitador a 80 km/h; la parada cambia los cuatro neumáticos. Es obligatoria: sin parar, 20 s de penalización. */
let fastLap={t:Infinity,k:null};
const PITV=22.2,manualBox=()=>S.set.gbox===1&&!!CATS[RC.ci].en.gears;
// el jugador entra a mano: con la parada pedida, si se abre hacia boxes en los últimos 320 m el auto toma el control desde donde esté; si no, lo lleva solo desde 150 m antes de la calle
const latOff=k=>{const i=k.idx;return(k.x-trk.px[i])*trk.nx[i]+(k.z-trk.pz[i])*trk.nz[i]};
const pitRight=()=>{const p=trk.pit,i=(trk.N-p.n)%trk.N;return(-trk.tz[i]*trk.nx[i]+trk.tx[i]*trk.nz[i])*p.s>0};
function pitArm(k){const p=trk.pit,N=trk.N,ds=trk.ds,i=k.idx,L0=N-p.n,a=L0-Math.round(170/ds),b=L0-Math.round(45/ds);
 if(k===player&&!SIM&&!AUTOP){const o=latOff(k),d=((L0-i)+N)%N*ds;
  if(d>0&&d<=260&&(o*p.s>trk.W*.15&&d>=60||d<=150&&d>=105||d<105&&o*p.s>p.wo-1.5))pitGo(k,o);return}
 if(i>=a&&i<=b&&pitFree(k)){k.pitPh=1;if(k===player&&!SIM){flash('Entrando a boxes',1300);updBoxB()}}}
function pitGo(k,o){k.pitPh=1;k.pitO0=o;k.pitI0=k.idx;clearTimeout(pitToggle.t);k.tyOk=1;flash(L({es:'Entrando a boxes: el auto va solo',en:'Entering the pits: the car drives itself',pt:'Entrando nos boxes: o carro vai sozinho',it:'Ingresso ai box: la macchina guida da sola',fr:'Entrée aux stands : la voiture roule toute seule',de:'Boxeneinfahrt: Das Auto fährt von selbst'}),1500);updBoxB();updTyreSel()}
// (ya no se usa: sin pedir la parada, la entrada a boxes está cerrada; ver wallContact)
function pitAuto(k){const p=trk.pit;if(!p||SIM||AUTOP)return;const N=trk.N,i=k.idx;if(!(i>=N-p.n-p.en&&i<N-p.n))return;const o=latOff(k);if(o*p.s<Math.max(p.sep(i)+1.1,trk.W/2+1.4))return;
 if(!RC.pit&&!RC.box)return;k.pitReq=true;if(RC.pit)k.nextT=tyPick(k);pitGo(k,o)}
function pitOff(k,i){const p=trk.pit,N=trk.N,ds=trk.ds,lane=p.s*p.ln;
 if(k.pitPh===1){if(k.pitI0!=null){const len=Math.max(1,(N-p.n-k.pitI0+N)%N),t=clamp((((i-k.pitI0)+N)%N)/len,0,1);return lerp(k.pitO0,lane,sstep(0,1,t))}let d=((i-(N-p.n-Math.round(150/ds)))%N+N)%N;if(d>N/2)d=0;return lerp(trk.lo[i],lane,sstep(0,1,clamp(d/Math.round(120/ds),0,1)))}
 // por el carril rápido hasta los últimos 29 m: de ahí al box, y del box al carril, lo lleva el riel (boxes.js)
 // al salir se queda del lado de boxes, adentro del borde: a la trazada va recién cuando no viene nadie (aiInput). Antes cruzaba la pista a 180 con autos a 320
 if(k.pitPh===4&&i>=p.nf&&i<N-p.n)return lerp(lane,p.s*(trk.W/2-1.5),sstep(0,1,(i-p.nf)/p.ex/.867));
 return k.pitPh?lane:trk.lo[i]}
/* cuánto dura la parada. Los rivales tienen equipos profesionales; el del jugador depende de la mejora de mecánicos (k.cwl; sin nivel, en los
   desafíos, es fijo). A veces se traba una tuerca: pitE son los segundos perdidos y pitW la rueda. pitB es el cambio de gomas solo. */
function pitStop(k){k.pitPh=3;const ai=k.ai&&k!==player;if(CLI.on&&RC.pit&&ai){const w=cliGoma(k);if(w>2||k.tc>2||k.ai.nextT>2)k.ai.nextT=w}const l=ai?-1:k.cwl??-2,f=k.pitF=l<0?1:CREWL.f[l];k.pitE=0;k.pitB=.6*f;
 if(RC.pit){k.pitB=ai?2.3+rnd()*.9:l<0?2.5:CREWL.t[l]*(.97+rnd()*.06);if(rnd()<(ai?.05:l<0?0:CREWL.e[l])){k.pitE=.8+rnd();k.pitW=rnd()*4|0}}
 const x=dmPitTime(k);k.pitCl=RC.pit&&!x;k.pitT=k.pitT0=k.pitB+x*f+k.pitE;k.vx=k.vz=k.vf=0;
 /* primero se cumple la sanción pendiente: el auto quieto y nadie lo toca */k.pnT=k.pnS=penBox(k);if(k===player&&!SIM){if(!k.pnT)pitSnd(k);updTyreSel()}}
function pitInput(k){const p=trk.pit,N=trk.N,ds=trk.ds,i=k.idx,v=Math.max(0,k.vf),inL=i>=N-p.n||i<p.nf;let vt=PITV;k.plm=1e3;k.vtl=pitGap(k);
 if(k.pitPh===1){if(inL){
   // no llegó a cruzarse antes del muro: sigue por la pista y para en la vuelta siguiente
   if(latOff(k)*p.s<p.wo+1.1){k.pitPh=0;k.pitI0=null;if(k===player&&!SIM){updBoxB();flash(L({es:'Te pasaste la entrada: parás en la próxima vuelta',en:'You missed the entry: you will stop next lap',pt:'Você passou da entrada: para na próxima volta',it:'Hai mancato l’ingresso: ti fermi al prossimo giro',fr:'Tu as raté l’entrée : tu t’arrêteras au prochain tour',de:'Einfahrt verpasst: Stopp in der nächsten Runde'}),1800,true)}return k.ai?aiInput(k):{steer:0,thr:0,brk:0}}
   k.pitPh=2;k.pk=0;k.px=0;k.hold=k.wt=0}else{const d=((N-p.n-i)+N)%N*ds;vt=Math.min(k.vt[i],Math.sqrt(PITV*PITV+2*brkOf(k.st,v)*.75*Math.max(0,d-8)));
   // con otro al lado, del lado de boxes, se le tiraba encima: iban pegados y se pasaba la entrada. Le deja lugar (plm, ver pitTope), afloja y se cruza por detrás
   const l0=latOff(k)*p.s;for(const o of karts){if(o===k||o.dnf||o.pitPh>1)continue;const x=o.x-k.x,z=o.z-k.z;if(x*x+z*z>90)continue;const l=x*trk.tx[i]+z*trk.tz[i],q=(x*trk.nx[i]+z*trk.nz[i])*p.s,m=(k.anc+o.anc)/2+.4;
    if(q>m*.4&&q<m+2.5&&Math.abs(l)<(k.T.len+o.T.len)/2+.7){k.plm=Math.min(k.plm,l0+q-m);if(l>-1.5||o.vf>v-1)vt=Math.min(vt,Math.max(PITV,o.vf-8))}}}}
 if(k.pitPh===2&&!k.pk&&boxD(k)<1)pitStop(k);
 if(k.pitPh===3){k.vx=k.vz=k.vf=0;if(k.pnT>0){k.pnT-=1/120;if(k.pnT<=0){k.pnT=0;if(k===player&&!SIM)pitSnd(k)}}else k.pitT-=1/120;if(k.pitT<=0&&!pitHold(k)){k.pitPh=4;k.pk=0;const rp=dmRepair(k),fx=rp.fx;if(RC.pit){k.tc=k===player?k.nextT:k.ai.nextT??2;k.tu=0;k.tw=0;k.tt=.5;k.tcl=0;k.used.push(k.tc);k.pitDone=true}k.pitReq=false;if(k===player&&!SIM){snd('pitgo');updBoxB();updTyreSel();updDmg()}}return{steer:0,thr:0,brk:1}}
 if(k.pk)return{steer:k.steer,thr:k.pk.out?1:0,brk:k.pk.out?0:.7};
 if(k.pitPh===4){if(!inL&&i>=p.nf){vt=k.vt[i];const man=k===player&&!SIM&&!AUTOP&&Math.abs(pitOff(k,i))<trk.W/2-1;if(man||i-p.nf>p.ex*.9||i>N/2){k.pitPh=0;k.pitI0=null;if(k===player&&!SIM){updBoxB();if(man)flash(L({es:'Pista libre: es tuyo',en:'Track clear: over to you',pt:'Pista livre: é seu',it:'Pista libera: tocca a te',fr:'Piste libre : à toi',de:'Strecke frei: Du bist dran'}),1200)}}}}
 vt=Math.min(vt,k.vtl);
 const j=(i+Math.round((6+v*.42)/ds))%N,o=pitTope(k,pitOff(k,j)),tx=trk.px[j]+trk.nx[j]*o,tz=trk.pz[j]+trk.nz[j]*o;
 let da=Math.atan2(tx-k.x,tz-k.z)-k.h;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
 // a paso de hombre la tolerancia se achica: si no, el que espera se le iba de a poco encima al de adelante
 if(vt<.2&&v<.7){k.vx=k.vz=k.vf=0;return{steer:0,thr:0,brk:1}}
 const e=clamp(vt*.12,.02,1.2);return{steer:clamp(-da*2.8,-1,1),thr:vt>6?clamp(.34+(vt-v)*.9,0,1)/* el limitador sostiene, no da golpecitos */:v<vt-e/3?1:v<vt?.4:0,brk:v>vt+e?clamp((v-vt)/4,.2,1):0}}
/* ---------- daños: nariz y alerón delantero ----------
   Un toque de frente fuerte (contra otro auto o el muro) dobla el alerón: menos apoyo adelante, el auto subvira.
   Uno muy fuerte lo arranca y queda en la pista. En monoplazas se cambia la nariz en boxes; los rivales también paran. */

/* ---------- neumáticos: compuestos con agarre, calentamiento y vida útil propios ----------
   g: agarre pico; life: fracción de la carrera hasta el escalón de degradación; warm: velocidad de calentamiento (1/s)
   Referencia: entre blando, medio y duro hay del orden de 0,5 s por compuesto en una vuelta de 90 s; el blando entra en
   temperatura en media vuelta y el duro necesita una vuelta entera. Reglamento: usar al menos dos compuestos secos. */
const TYRES=[{l:'B',le:'S',n:'Blandos',en:'Softs',pt:'Macios',it:'Morbide',fr:'Tendres',de:'Softs',c:'#ff3b30',g:1.034,life:.44,warm:.13},{l:'M',le:'M',n:'Medios',en:'Mediums',pt:'Médios',it:'Medie',fr:'Mediums',de:'Mediums',c:'#ffd23a',g:1,life:.72,warm:.075},{l:'D',le:'H',n:'Duros',en:'Hards',pt:'Duros',it:'Dure',fr:'Durs',de:'Hards',c:'#f4f4f4',g:.972,life:1.1,warm:.042},
 {l:'I',le:'I',n:'Intermedias',en:'Intermediates',pt:'Intermediários',it:'Intermedie',fr:'Intermédiaires',de:'Intermediates',s:'Inter',s_en:'Inters',s_de:'Inters',c:'#27b34a',g:1,life:1,warm:.09},{l:'L',le:'W',n:'Lluvia',en:'Wets',pt:'Chuva',it:'Da bagnato',fr:'Pneus pluie',de:'Regenreifen',s_it:'Pioggia',s_fr:'Pluie',s_de:'Regen',c:'#2f7bff',g:1,life:1.3,warm:.08}];
const tyL=i=>LANG==='es'?TYRES[i].l:TYRES[i].le,tyN=(i,to)=>(to?L({es:'Salís con ',en:'Out on ',pt:'Você sai com ',it:'Esci con gomme ',fr:'Tu ressors en ',de:'Raus auf '}):'')+minL(TYRES[i][LANG]||TYRES[i].n).replace(/^./,c=>to?c:c.toUpperCase());
// nombre corto del compuesto: entra en el botón de la parada y en el instrumento
const tyS=T=>T['s_'+LANG]||T.s||T[LANG]||T.n;
function tyG(k){const h=cliG(k);if(!RC||!RC.pit)return h;const T=TYRES[k.tc],w=k.tu/T.life;return h*T.g*(1-.035*Math.min(w,1)-.14*clamp((w-1)/.3,0,1))*(.93+.07*k.tt)}
function tyPick(k){const w=cliGoma(k);return w>2?w:tySeca(k)}
function tySeca(k){const left=Math.max(.05,1-(k.lap-1+Math.max(0,k.prog%trk.N)/trk.N)/laps);let best=k.tc===2?1:2;
 for(const i of[0,1,2])if(i!==k.tc&&TYRES[i].life>=left*.95&&TYRES[i].g>TYRES[best].g)best=i;return best}
function tyStrat(k,n){const r=rnd();if(k===player){k.tc=1;k.used=[1];k.tu=0;k.tt=.7;return}
 const s=r<.38?0:r<.86?1:2,T=TYRES[s],f=clamp(T.life*(.78+rnd()*.24),.25,.85);k.tc=s;k.used=[s];k.tu=0;k.tt=.7;
 const left=1-f;let nx=s===2?1:2;for(const i of[0,1,2])if(i!==s&&TYRES[i].life>=left&&TYRES[i].g>TYRES[nx].g)nx=i;k.ai.nextT=nx;k.ai.pitLap=Math.max(1,Math.min(n,Math.round(n*f)))}
function tyreHud(){const k=player,cold=k.tt<.72,st=Math.round((1-Math.min(1,k.tw))*100),key=k.tc+'|'+st+'|'+cold;if(HD.ty===key)return;HD.ty=key;dashTy(TYRES[k.tc],tyL(k.tc),st,cold)}
// selector: cada compuesto muestra cuántas vueltas aguanta en esta carrera y se recomienda el de más agarre que llega
function tyRec(pre){if(!pre)return tyPick(player);let best=2;for(const i of[0,1,2])if(TYRES[i].life>=.5&&TYRES[i].g>TYRES[best].g)best=i;return best}
/* ventana de parada: si parás ahora, cuánto tiempo perdés en la calle de boxes y dónde salís.
   Pérdida = recorrer la calle a 80 km/h en vez de a ritmo de carrera + la parada + frenar y acelerar.
   La distancia a cada rival se pasa a tiempo con el ritmo de referencia del circuito (como la torre). */
let pwT=0;const pitLoss=()=>{const p=trk.pit,ln=(p.n+p.nf)*trk.ds,r=refT(trk.T.id,CATS[RC.ci].id)||trk.L/45,v=trk.L/r;return ln/PITV-ln/v+(player&&player.cwl!==undefined?CREWL.t[player.cwl]:2.5)+2.4};
let pwShow=-1,pwLap=-1;const PW_SEC=6;
function pitWin(){const el=$('#pitw');if(!el)return;const k=player,el0=state==='race'&&(!k.pitDone||BXT.q==='agua')&&BXT.k===k&&!!BXT.q&&!k.pitPh&&!k.fin&&raceT>4;if(el0&&(pwLap!==k.lap||pwShow<0)){pwLap=k.lap;pwShow=raceT}const on=el0&&raceT-pwShow<PW_SEC&&!k.pitReq;el.classList.toggle('on',on);if(!on||raceT<pwT)return;pwT=raceT+.5;
 const r=refT(trk.T.id,CATS[RC.ci].id)||trk.L/45,v=trk.L/r,PL=pitLoss()+penPar(k);let pos=1,ah=null,ahd=1e9,bh=null,bhd=1e9;
 for(const o of karts){if(o===k||o.fin||o.dnf)continue;const dt=(k.prog-o.prog)*trk.ds/v;
  if(dt<PL){pos++;const g=PL-dt;if(g<ahd){ahd=g;ah=o}}else{const g=dt-PL;if(g<bhd){bhd=g;bh=o}}}
 const en=LANG==='en',nm=o=>o.short||o.name;let t=L({es:`Si parás ahora: salís ${pos}º`,en:`Pit now: out P${pos}`,pt:`Se parar agora: sai em ${pos}º`,it:`Se ti fermi ora: esci P${pos}`,fr:`Arrêt maintenant : tu ressors P${pos}`,de:`Stopp jetzt: zurück auf P${pos}`});
 if(ah&&ahd<4)t+=L({es:`, a ${dec(ahd)} s de ${nm(ah)}`,en:`, ${dec(ahd)} s behind ${nm(ah)}`,pt:`, a ${dec(ahd)} s de ${nm(ah)}`,it:`, a ${dec(ahd)} s da ${nm(ah)}`,fr:`, à ${dec(ahd)} s de ${nm(ah)}`,de:`, ${dec(ahd)} s hinter ${nm(ah)}`});else t+=L({es:', con pista libre',en:', in clean air',pt:', com pista livre',it:', con pista libera',fr:', piste libre',de:', freie Fahrt'});
 if(bh&&bhd<1.2)t+=L({es:` (con ${nm(bh)} encima)`,en:` (${nm(bh)} right behind)`,pt:` (com ${nm(bh)} colado)`,it:` (con ${nm(bh)} attaccato)`,fr:` (${nm(bh)} juste derrière)`,de:` (${nm(bh)} direkt dahinter)`});el.textContent=t}
function updTyreSel(){const el=$('#tsel');if(!el)return;const on=!!(RC&&RC.pit&&player&&!player.tyOk&&(state==='countdown'||(state==='race'&&player.pitReq&&!player.pitPh)));
 el.classList.toggle('on',on);if(!on)return;const pre=state==='countdown',v=pre?player.tc:player.nextT,en=LANG==='en';
 const rem=pre?laps:Math.max(.5,laps-(player.lap-1)-Math.max(0,player.prog%trk.N)/trk.N),rc=tyRec(pre),rn=minL(TYRES[rc][LANG]||TYRES[rc].n);
 const O=tyOp(),mo=O[2]>2;
 $('#tselL').textContent=mo?(rc>2?(!pre&&rc===player.tc?(L({es:`Ya tenés ${gomN(rc)}`,en:`You already have ${gomN(rc)}`,pt:`Você já tem ${gomN(rc)}`,it:`Hai già ${gomN(rc)}`,fr:`Tu as déjà ${gomN(rc)}`,de:`Du hast schon ${gomN(rc)}`})):cliRot(rc,en)):CLI.ag<.12?(L({es:`Puede llover: por ahora ${rn}`,en:`Rain may come: ${rn} for now`,pt:`Pode chover: por enquanto ${rn}`,it:`Può piovere: per ora ${rn}`,fr:`Il peut pleuvoir : pour l’instant ${rn}`,de:`Regen möglich: vorerst ${rn}`})):(L({es:`La pista se seca: ${rn}`,en:`Drying track: ${rn}`,pt:`A pista está secando: ${rn}`,it:`La pista si asciuga: ${rn}`,fr:`La piste sèche : ${rn}`,de:`Strecke trocknet ab: ${rn}`}))):pre?(L({es:`Largada: para una parada, ${rn}`,en:`Start: for one stop, ${rn}`,pt:`Largada: para uma parada, ${rn}`,it:`Partenza: per una sosta, ${rn}`,fr:`Départ : pour un arrêt, ${rn}`,de:`Start: für einen Stopp ${rn}`})):(()=>{const r=Math.ceil(rem),ok=TYRES[rc].life*laps>=rem-.05;return L({es:`${r===1?'Falta 1 vuelta':'Faltan '+r+' vueltas'}: ${ok?rn+' llegan':'los duros son los que más aguantan'}`,en:`${r} ${r===1?'lap':'laps'} to go: ${ok?rn+' make it':'hards last longest'}`,pt:`${r===1?'Falta 1 volta':'Faltam '+r+' voltas'}: ${ok?rn+' aguentam':'os duros são os que mais duram'}`,it:`${r} ${r===1?'giro':'giri'} alla fine: ${ok?'bastano '+rn:'le dure durano di più'}`,fr:`${r} ${r===1?'tour restant':'tours restants'} : ${ok?rn+', ça tient':'les durs tiennent le mieux'}`,de:`Noch ${r} ${r===1?'Runde':'Runden'}: ${ok?rn+' reichen':'Hards halten am längsten'}`})})();
 el.querySelectorAll('button').forEach((b,n)=>{const i=O[n],T=TYRES[i],dur=T.life*laps,lp=Math.floor(dur*10)/10;
  b.querySelector('em').textContent=tyL(i);b.querySelector('em').style.borderColor=T.c;b.querySelector('b').textContent=tyS(T);
  b.querySelector('small').textContent=i>2?(i===3?(L({es:'pista húmeda',en:'damp track',pt:'pista úmida',it:'pista umida',fr:'piste humide',de:'feuchte Strecke'})):(L({es:'mucha agua',en:'lots of water',pt:'muita água',it:'molta acqua',fr:'beaucoup d’eau',de:'viel Wasser'}))):!pre&&dur>=rem-.05?(L({es:'hasta el final',en:'to the end',pt:'até o fim',it:'fino alla fine',fr:'jusqu’au bout',de:'bis zum Ende'})):(()=>{const n=Math.floor(lp);return n<1?(L({es:'menos de 1 vuelta',en:'under a lap',pt:'menos de 1 volta',it:'meno di 1 giro',fr:'moins d’1 tour',de:'unter 1 Runde'})):n===1?(L({es:'1 vuelta',en:'about 1 lap',pt:'1 volta',it:'circa 1 giro',fr:'environ 1 tour',de:'etwa 1 Runde'})):(L({es:`unas ${n} vueltas`,en:`about ${n} laps`,pt:`umas ${n} voltas`,it:`circa ${n} giri`,fr:`environ ${n} tours`,de:`etwa ${n} Runden`}))})();
  b.classList.toggle('on',i===v);b.disabled=!pre&&i===player.tc&&tyPen(player)});
 /* pantallas muy chicas: si el consejo llega hasta el botón de cámara, se esconde (el compuesto recomendado ya viene elegido) */
 const l=$('#tselL'),c=$('#camB');l.style.visibility='';if(isTouch&&c){const p=lrect(l),q=lrect(c);if(p.height&&q.height&&p.top<q.bottom+4&&p.right>q.left&&p.left<q.right)l.style.visibility='hidden'}}
function tySel(n){if(!RC||!RC.pit||!player)return;const i=tyOp()[n];if(i===undefined)return;if(state==='countdown'){player.tc=i;player.used=[i]}else if(player.pitReq&&!player.pitPh){if(i===player.tc&&tyPen(player)){snd('deny');return}player.nextT=i;player.tyMan=1;cliOjo(player,i)}else return;snd('tab');HD.ty='';updTyreSel();tyreHud();const b=$$('#tsel button')[n];if(b)b.classList.add('pick');clearTimeout(tySel.t);tySel.t=setTimeout(()=>{player.tyOk=1;$$('#tsel button').forEach(x=>x.classList.remove('pick'));updTyreSel()},420)}
let pgK='';function pitGuide(){const el=$('#pitG');if(!el||!player)return;const k=player,p=trk&&trk.pit,on=!!(RC&&RC.box&&p&&state==='race'&&!k.fin&&!k.dnf&&(k.pitReq&&!k.pitPh||k.pitPh===1||k.pitPh===2));
 if(!on){if(pgK){pgK='';el.className=''}return}const N=trk.N,ds=trk.ds,i=k.idx,dE=((N-p.n-p.en-i)+N)%N*ds,inT=i>=N-p.n-p.en&&i<N-p.n,R=pitRight();let a,b,cl='on';
 if(k.pitPh){a=L({es:'Calle de boxes',en:'Pit lane',pt:'Pit lane',it:'Corsia box',fr:'Voie des stands',de:'Boxengasse'});b=L({es:'Límite 80 km/h',en:'80 km/h limit',pt:'Limite 80 km/h',it:'Limite 80 km/h',fr:'Limite 80 km/h',de:'Limit 80 km/h'})}
 else if(inT||dE<1){a=L({es:'Entrada a boxes',en:'Pit entry',pt:'Entrada dos boxes',it:'Ingresso box',fr:'Entrée des stands',de:'Boxeneinfahrt'});b=R?L({es:'Abrite a la derecha',en:'Keep right',pt:'Abra para a direita',it:'Tieni la destra',fr:'Reste à droite',de:'Rechts halten'}):L({es:'Abrite a la izquierda',en:'Keep left',pt:'Abra para a esquerda',it:'Tieni la sinistra',fr:'Reste à gauche',de:'Links halten'});cl+=' now'}
 else if(dE>1500){a=L({es:'Boxes',en:'Pits',pt:'Boxes',it:'Box',fr:'Stands',de:'Box'});b=L({es:'Entrada al final de la vuelta',en:'Entry at the end of the lap',pt:'Entrada no fim da volta',it:'Ingresso a fine giro',fr:'Entrée en fin de tour',de:'Einfahrt am Ende der Runde'})}
 else{a=L({es:'Entrada a boxes en ',en:'Pit entry in ',pt:'Entrada dos boxes em ',it:'Ingresso box tra ',fr:'Entrée des stands dans ',de:'Boxeneinfahrt in '})+(Math.round(dE/10)*10)+' m';b=R?L({es:'por la derecha',en:'on the right',pt:'pela direita',it:'a destra',fr:'à droite',de:'rechts'}):L({es:'por la izquierda',en:'on the left',pt:'pela esquerda',it:'a sinistra',fr:'à gauche',de:'links'});if(dE<350&&!k.tyOk){k.tyOk=1;updTyreSel()}}
 const key=a+'|'+b+'|'+cl;if(key===pgK)return;pgK=key;el.className=cl+(R?' r':' l');el.firstElementChild.textContent=a;el.lastElementChild.textContent=b}
function pitToggle(){if(!RC||!player||player.pitPh||state!=='race'||!(RC.pit||(RC.box&&(dmBoxWorth(player)||player.pitReq))))return;const k=player;
 // si parar no sirve de nada, el primer toque no pide la parada: el ingeniero dice por qué y hay que confirmarla con otro. Un toque de más costaba 20 segundos
 if(!k.pitReq&&!AUTOP&&!(raceT<(k.boxC||0))&&!boxSirve(k)){k.boxC=raceT+9;snd('deny');radSay(()=>boxNo(k),4,0,0,()=>!k.pitReq&&!k.pitPh)||flash(L({es:'No conviene parar. Para entrar igual, tocá Boxes otra vez',en:'Not worth a stop. To come in anyway, tap Pits again',pt:'Não vale a pena parar. Para entrar mesmo assim, toque em Boxes de novo',it:'Non conviene fermarsi. Per entrare lo stesso, tocca di nuovo Box',fr:'Un arrêt ne vaut pas le coup. Pour rentrer quand même, touche encore Stands',de:'Ein Stopp lohnt sich nicht. Für den Stopp noch mal auf Box tippen'}),2400,true);return}
 k.boxC=0;k.boxFor=boxSirve(k);k.tyMan=0;player.pitReq=!player.pitReq;player.tyOk=0;if(player.pitReq&&RC.pit)player.nextT=tyPick(player);
 if(k.pitReq)radSay(()=>boxSi(k),4,0,0,()=>k.pitReq&&!k.pitPh);else radSay(L({es:'Entendido: seguís en pista.',en:'Understood: stay out.',pt:'Entendido: você segue na pista.',it:'Ricevuto: resta fuori.',fr:'Bien reçu : reste en piste.',de:'Verstanden: Bleib draußen.'}),4,0,0,()=>!k.pitReq);
 clearTimeout(pitToggle.t);if(player.pitReq&&RC.pit)pitToggle.t=setTimeout(()=>{if(player&&player.pitReq&&!player.pitPh&&!player.tyOk){player.tyOk=1;updTyreSel()}},6500);updTyreSel();snd(player.pitReq?'ok':'back');flash(player.pitReq?(RAD.on&&RAD.p===k?L({es:'Boxes pedidos',en:'Box requested',pt:'Boxes pedidos',it:'Sosta richiesta',fr:'Arrêt demandé',de:'Stopp angefordert'}):pitRight()?L({es:'Boxes pedidos: entrada por la derecha, el auto entra solo',en:'Box requested: entry on the right, the car drives in',pt:'Boxes pedidos: entrada pela direita, o carro entra sozinho',it:'Sosta richiesta: ingresso a destra, la macchina entra da sola',fr:'Arrêt demandé : entrée à droite, la voiture rentre seule',de:'Stopp angefordert: Einfahrt rechts, das Auto fährt selbst rein'}):L({es:'Boxes pedidos: entrada por la izquierda, el auto entra solo',en:'Box requested: entry on the left, the car drives in',pt:'Boxes pedidos: entrada pela esquerda, o carro entra sozinho',it:'Sosta richiesta: ingresso a sinistra, la macchina entra da sola',fr:'Arrêt demandé : entrée à gauche, la voiture rentre seule',de:'Stopp angefordert: Einfahrt links, das Auto fährt selbst rein'})):'Parada cancelada',1600);updBoxB()}
function updBoxB(){const b=$('#boxB');if(!b)return;$('#hud').classList.toggle('rep',!!(RC&&RC.box&&!RC.pit&&player&&(dmBoxWorth(player)||player.pitReq||player.pitPh)));b.classList.toggle('req',!!(player&&player.pitReq&&!player.pitPh));b.classList.toggle('done',!!(player&&RC&&RC.pit&&!player.pitReq&&!player.pitPh&&!boxSirve(player)));b.classList.toggle('in',!!(player&&player.pitPh));b.classList.toggle('rec',boxRec(player))}
// ¿conviene entrar en esta vuelta? Por daños que se recuperan, o por una goma mejor para el agua que hay
const boxRec=k=>!!(k&&RC&&RC.box&&!k.pitReq&&!k.pitPh&&!k.fin&&!k.dnf&&k.lap<laps&&(dmConv(k)||dmBoxWorth(k)&&tyDebe(k)||cliPide(k)>=0));
// el botón de boxes acompaña a la carrera: apagado si parar no sirve de nada, titilando si conviene. Se revisa dos veces por segundo
const BXT={t:0,k:null,s:null,q:''};
function boxTick(dt){if(SIM||!RC||!RC.box||!player)return;const k=player;if(BXT.k!==k){BXT.k=k;BXT.s=null;BXT.t=1}if((BXT.t+=dt)<.5)return;BXT.t=0;BXT.q=boxSirve(k);const s=(k.pitPh||k.pitReq?'-':BXT.q)+(boxRec(k)?'!':'');if(s!==BXT.s){BXT.s=s;updDmg()}}
function shiftReq(d){if(!player||!RC||!CATS[RC.ci].en.gears||!manualBox()||state!=='race')return;player.shReq=d}
const recKey=()=>trk.T.id+'|'+CATS[RC.ci].id;
function ranking(){return karts.slice().sort((a,b)=>a.dnf!==b.dnf?(a.dnf?1:-1):a.dnf?b.ret-a.ret:a.fin&&b.fin?a.ft-b.ft:a.fin?-1:b.fin?1:b.prog-a.prog)}

/* ================= partículas ================= */
// humo de goma y tierra: cuatro nubes irregulares (varias manchas encimadas) en vez de un círculo, con giro, ancho y alto al azar
const texHumo=[1,2,3,4].map(n=>{const r=rng(n*97);return ctex(96,96,g=>{for(let i=0;i<20;i++){const a=r()*6.283,q=Math.sqrt(r())*25,x=48+Math.cos(a)*q*1.15,y=54+Math.sin(a)*q*.8,w=9+r()*15,h=g.createRadialGradient(x,y,0,x,y,w),o=.1+r()*.17;h.addColorStop(0,`rgba(255,255,255,${o})`);h.addColorStop(.5,`rgba(255,255,255,${o*.45})`);h.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=h;g.fillRect(0,0,96,96)}},false,false)});
const puffs=[];for(let i=0;i<80;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texHumo[i&3],transparent:true,depthWrite:false,opacity:0}));s.center.set(.5,.2);/* apoyado: así el piso no lo corta por el medio */s.visible=false;scene.add(s);puffs.push({s,life:0,sz:1,a:1,b:1,o:1})}
// altura del asfalto en un punto cerca del auto, según el plano en que apoya
const pisoK=(k,x,z)=>{const V=k.gpv;return V?V.x*x+V.y*z+V.z+.035:0};
let pi=0;function emit(x,z,col,sz=1,y=0){const p=puffs[pi=(pi+1)%puffs.length];p.s.position.set(x+(rnd()-.5)*.5,y+.06,z+(rnd()-.5)*.5);p.s.material.color.copy(C(col)).multiplyScalar(trk&&trk.night?.4:1-.34*CLI.u.nu.value);p.s.material.rotation=(rnd()-.5)*.9;p.a=1.05+rnd()*.75;p.b=.75+rnd()*.4;p.o=.6+rnd()*.4;p.life=.75;p.sz=sz;p.s.visible=true}
// de qué rueda sale: al bloquear, de una delantera; al patinar o pisar afuera, de una trasera
function emitR(k,col,sz){const T=k.T,q=!k.off&&k.rue&&k.rue.lt>0,f=q&&!(T.type==='kart'&&!CATS[k.ci].fbrk),x=(f?(k.rue.ls?-1:1):rnd()<.5?1:-1)*(f?T.fx:T.rx),z=f?T.fz:T.rz,s=Math.sin(k.h),c=Math.cos(k.h),X=k.x+s*z+c*x,Z=k.z+c*z-s*x;emit(X,Z,col,sz,pisoK(k,X,Z))}
function updPuffs(dt){for(const p of puffs){if(p.life<=0)continue;p.life-=dt;const t=1-p.life/.75;{const q=(.4+t*1.8)*p.sz;p.s.scale.set(q*p.a,q*p.b,1)}p.s.position.y+=dt*.35;p.s.material.opacity=Math.max(0,.8*(1-t)*p.o);if(p.life<=0)p.s.visible=false}}

/* ================= fogonazos del escape y chispas ================= */
// Solo monoplazas. Fogonazo: al levantar a fondo con el motor arriba y en cada cambio ascendente.
// Chispas: los patines del piso tocan el asfalto al pisar pianos rápido y, de vez en cuando, a fondo en recta.
// Sprites aditivos de un pool fijo: no crean objetos en carrera y cuestan muy poco aunque haya varios autos cerca
const _vx=V(),_vm=new THREE.Matrix4();
// punto del escape en coordenadas del auto: lo más atrasado del centro, a la altura de la caja. Se mide una vez por modelo
function exhPt(m){const T=m.T;if(T._exh)return T._exh;let z=1e9,y=.5;m.b.updateMatrixWorld(true);_vm.copy(m.b.matrixWorld).invert();
 m.b.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||(o.material===blobM||o.userData.blob)||!o.geometry.attributes.position)return;const p=o.geometry.attributes.position,st=Math.max(1,p.count/1500|0);
  for(let i=0;i<p.count;i+=st){_vx.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).applyMatrix4(_vm);if(Math.abs(_vx.x)<.12&&_vx.y>.3&&_vx.y<.72&&_vx.z<z){z=_vx.z;y=_vx.y}}});
 return T._exh=V(0,y+.04,(z>1e8?-T.len*.48:z)-.28)}
// por auto: se llama desde el cuadro de carrera. Lejos de la cámara no hace nada
function vfxKart(k,dt){if(!k.m.g.visible||SIM)return;const d2=cam.position.distanceToSquared(k.m.g.position);if(d2<14400)pzaRueda(k,dt);if(k.m.T.type!=='f')return;if(d2>3600){k.pthr2=k.thr;k.pg=k.gear;return}
 fgoPaso(k,dt);roceFx(k,dt);chiPiso(k,dt);if(k.pch)pchFx(k,dt)}
function updVfx(dt){esqTick(dt);pzaTick(dt);fgoTick(dt);chiTick(dt)}
function vfxClear(){ESQ.p.length=0;esqTick(0);chiClear();fgoClear();for(const k of karts)k.roT=k.luW=k.luS=k.flq=0}

/* ================= sincronía visual del auto ================= */
// altura del piso bajo un punto (x,z): busca el tramo cercano desde el índice del auto (no salta a la otra pasada de un puente),
// interpola la altura del trazado entre puntos (rampas) y suma la superficie a esa distancia del eje
const _gE=new THREE.Euler(),_gQ=new THREE.Quaternion(),_gQ2=new THREE.Quaternion(),_gO=new THREE.Vector3(),_gUp=new THREE.Vector3(0,1,0),camUpT=new THREE.Vector3(0,1,0);
function groundAt(i0,x,z){const t=trk,N=t.N;let i=i0;for(let r=0;r<3;r++){const st=Math.max(-5,Math.min(5,Math.round(((x-t.px[i])*t.tx[i]+(z-t.pz[i])*t.tz[i])/t.ds)));if(!st)break;i=(i+st+N)%N}
 const dx=x-t.px[i],dz=z-t.pz[i],f=(dx*t.tx[i]+dz*t.tz[i])/t.ds,j=(i+(f<0?-1:1)+N)%N,h=t.H?t.H[i]+(t.H[j]-t.H[i])*Math.min(1,Math.abs(f)):0;
 return h+t.surf(i,dx*t.nx[i]+dz*t.nz[i])}
// altura del eje de la pista a la par del auto (sin pianos ni banquina) y, para las cámaras de afuera, la pendiente en el sentido en que mira
function pisoEje(k){const t=trk,i=k.idx;if(!t||!t.H||i==null)return 0;const f=((k.x-t.px[i])*t.tx[i]+(k.z-t.pz[i])*t.tz[i])/t.ds,j=(i+(f<0?-1:1)+t.N)%t.N;return t.H[i]+(t.H[j]-t.H[i])*Math.min(1,Math.abs(f))}
function pendCam(k,h,dt){const t=trk;if(!t.rel){k.cS=0;return 0}const i=k.idx,s=t.SL[i]*(Math.sin(h)*t.tx[i]+Math.cos(h)*t.tz[i]);return k.cS=k.cS===undefined||!(dt>0)||camCut?s:k.cS+(s-k.cS)*Math.min(1,dt*5)}
function syncKart(k,dt){const m=k.m,T=m.T,g=m.g;if(m.M.tail){const on=RC&&RC.box&&(k.pitPh||k.pitReq&&!k.pitDone)&&state!=='results'?((raceT*4|0)&1?3.2:0):0;if(m.M.tail.emissiveIntensity!==on)m.M.tail.emissiveIntensity=on}{const ga=pesoAng(k);k.vy=(k.vy||0)*(dt>0?Math.max(0,1-dt*6):1)+0;k.hc=k.h+(k.gaI??k.ga??0);k.vg=ga}
 // apoyo: cada rueda toma la altura de lo que pisa (asfalto, piano, grava, pasto, rampa del puente) y el auto sube, cabecea
 // y se inclina con esas cuatro alturas, filtradas como una suspensión dura; antes iba a la altura del eje y las ruedas se hundían 3 cm en el asfalto
 {const hh=k.h+k.vy+k.vg+(k.yOI??k.yO??0);let eR=0,pis=false;if(trk&&trk.surf&&k.idx!=null&&!k._home&&!(typeof HG!=='undefined'&&HG.on)&&!(typeof STU!=='undefined'&&STU.on)){// en el hangar el auto está fuera de la pista: sin apoyo
  const s=Math.sin(hh),c=Math.cos(hh),fx=T.fx,rx=T.rx||T.fx,fz=T.fz,rz=T.rz,i0=k.idx,
   yFL=groundAt(i0,k.x+c*fx+s*fz,k.z-s*fx+c*fz),yFR=groundAt(i0,k.x-c*fx+s*fz,k.z+s*fx+c*fz),yRL=groundAt(i0,k.x+c*rx+s*rz,k.z-s*rx+c*rz),yRR=groundAt(i0,k.x-c*rx+s*rz,k.z+s*rx+c*rz),
   yF=(yFL+yFR)/2,yR=(yRL+yRR)/2,ty=yR+(yF-yR)*(-rz)/(fz-rz),tp=-Math.atan2(yF-yR,fz-rz),tr=Math.atan2((yFL+yRL)-(yFR+yRR),2*(fx+rx));
   /* se filtra solo lo que el piso se aparta del perfil de la pista: filtrando la altura entera, en una subida a 300 km/h el auto iba 40 cm hundido */
   const yb=pisoEje(k),td=ty-yb;if(k.gy===undefined||!(dt>0)||Math.abs(td-k.gd)>.6){k.gd=td;k.gp=tp;k.gr=tr}else{const f=1-Math.exp(-dt*(k===player&&camOnb?20:75));/* a bordo, la cabeza del piloto amortigua el piano */k.gd+=(td-k.gd)*f;k.gp+=(tp-k.gp)*f;k.gr+=(tr-k.gr)*f}k.gy=yb+k.gd;eR=(yFL-yFR-yRL+yRR)/4;pis=true;
   /* plano del piso debajo del auto (pendiente x, pendiente z, altura en el origen): lo usan la oclusión de la carrocería y los reflejos */
   const V=k.gpv||(k.gpv=new THREE.Vector3()),pd=-Math.tan(k.gp),lt=Math.tan(k.gr);V.x=s*pd+c*lt;V.y=c*pd-s*lt;V.z=k.gy-.035-V.x*k.x-V.y*k.z}
  else{k.y=k.gy=k.gd=k.gp=k.gr=0;(k.gpv||(k.gpv=new THREE.Vector3())).set(0,0,0)}
  // reacción a un golpe: afuera se mueve la carrocería sobre las ruedas; a bordo, un resto del movimiento va al conjunto (la cabina queda quieta en cuadro)
  k.gS=golpeVis(k,dt);
  g.position.set(k.x,k.gy+(k.bY||0)+chqAlto(k),k.z);g.rotation.set(k.gp+(k.qPI??k.qP??0),hh,k.gr+(k.qRI??k.qR??0),'YXZ');chqPie(k);k.pis=pis;k.eR=eR}pzaVista(k)
 const sa=pesoDir(k,T),sl=rueGiro(T,sa,1),sr=rueGiro(T,sa,-1);m.fw[0].pv.rotation.y=sl;m.fw[1].pv.rotation.y=sr;if(m.tie)kTie(m,sl,sr);rueTick(k,dt,sa);
 const sp=Math.min(1,Math.abs(k.vf)/(k.st.vmax*.7)),isK=T.type==='kart',rig=k===player&&camOnb;
 if(k.pis&&!m.fijo){pesoKart(k,dt,k.eR,rig);if(k.pch||m.pcT||m.pcZ)pchVista(k,dt)}else{if(k.pe)pesoCero(k);m.b.rotation.x=m.b.rotation.z=m.b.position.y=0}
 let sv=k.steer;if(typeof pioPaso==='function')sv=pioPaso(k,dt);else{m.hd.rotation.y=-k.steer*.3*Math.min(1,Math.abs(k.vf)/6);m.hd.rotation.z=k.steer*sp*(isK?.12:.05)}if(GAN.on===2&&k===player){const p=m.pi;m.hd.rotation.set(GAN.hx,GAN.hy,GAN.hz*(p?.5:1));if(p){p.R.identity();p.pL=p.pR=p.pB=0}}
 if(m.drv)poseDrf(m,sv);else if(m.arms&&(k===player||cam.position.distanceToSquared(g.position)<1600))poseArms(m,sv);else if(!m.fijo)m.sw.rotation.z=k.steer*T.swMax;
 if(m.flap){const tgt=k.drsOn?(T.flapO??.08):(T.flapC??.55);m.flap.rotation.x+=(tgt-m.flap.rotation.x)*Math.min(1,dt*10)}chqRuedas(k)}

/* ================= cámara ================= */
const camPos=V(0,120,-200),camLook=V(0,0,0),tPos=V(),tLook=V();
let pilA=0,pilOff=0,pilDrag=false;const _pv=V();
let hudCock=false,raceCam=false,camOnb=false,camH=0,orbit=0,camRate=2,viewOff=0,viewOffT=0,viewOffY=0,viewOffYT=0,fovT=50,raceCamT=0;
// girar el auto arrastrando (menú, modo historia, ajustes, garaje): el dedo manda sobre el giro automático,
// al soltar sigue un poco por inercia y el giro solo vuelve de a poco tras unos segundos sin tocar
const ORB={id:null,x:0,t:0,v:0,idle:9,tgt:null,dist:0};
function orbStep(dt,auto){if(ORB.id!==null){ORB.idle=0;return 0}ORB.idle+=dt;let d=0;
 if(ORB.v){d=ORB.v*dt;ORB.v*=Math.exp(-dt*3.2);if(Math.abs(ORB.v)<.02)ORB.v=0}
 return d+auto*dt*clamp((ORB.idle-2.4)/1.6,0,1)}
const orbState=()=>['menu','qmode','career','story','offer'].includes(state)||(state==='settings'&&backTo!=='pause')||(state==='garage'&&!HG.on);
// medidas del auto en su propio sistema (para encuadrarlo entero): se calculan una vez por modelo
function carDims(k){const m=k.m;if(!m._dim)m._dim=hgBox(m.g,true).getSize(new THREE.Vector3());return m._dim}
// piloto: el casco va al centro del hueco entre la columna de la izquierda y el panel; si el hueco es angosto, la cámara se aleja
// lo justo para que el casco entre (ocupa como mucho tres cuartos del hueco). Se mide cada medio segundo
const PG={t:0,v:null,s:''};
function pilGap(dt){if(PG.s!==cur){PG.s=cur;PG.t=0}if((PG.t-=dt)>0&&PG.v)return PG.v;PG.t=.5;
 const a=$('#pilot .pleft'),b=$('#pilot .ppanel'),ra=a&&lrect(a),rb=b&&lrect(b),g=ra&&rb&&ra.width&&rb.width?rb.left-ra.right:0;
 PG.v=g>40?{o:clamp((ra.right+rb.left)/2/vpW-.5,-.3,.3),r:clamp(.75*vpH/g,1.85,2.5)}:{o:vpW/vpH>1.25?-.21:0,r:1.85};return PG.v}
// menú: el auto va en el hueco libre a la derecha de la lista, debajo del lema y encima del aviso de giro.
// Mide esos elementos en pantalla (cada medio segundo) y de ahí salen la distancia y el centro óptico
const MF={t:0,G:null,s:''};
function menuGap(dt){if(MF.s!==cur){MF.s=cur;MF.t=0}if((MF.t-=dt)>0&&MF.G)return MF.G;MF.t=.5;const q=x=>{const e=$('#'+cur+' '+x),r=e&&lrect(e);return r&&r.width?r:null};
 const z=q('.tjc');if(z)return MF.G={l:z.left,r:z.right,t:z.top,b:z.bottom};const a=q('.mlist')||q('[data-nav]'),d=q('.main'),f=q('.mfoot'),p=q('.info');if(!a||!d)return MF.G;
 MF.G={l:a.right+14,r:(p?p.left-14:d.right-20),t:d.top+4,b:(f?Math.min(d.bottom,f.top):d.bottom)-4};return MF.G}
// cámaras: lejana, cercana, cabina, capó y alta. Externas: [distancia, altura, mira adelante]
// persecución como en las transmisiones y los mejores juegos de celular: baja y pegada, con el auto grande abajo al centro y el horizonte a media pantalla
// lente angosta (teleobjetivo): el auto queda chico-mediano entre el 55 y el 75 % de la altura, por encima del velocímetro, y la pista no se deforma
/* cámaras de afuera: distancia, altura, metros hacia adelante y altura del punto que miran, apertura, y cuánto se alejan y se abren a fondo.
   En las fórmulas el encuadre deja el auto entero por encima del instrumento de abajo, también parado (antes le tapaba las ruedas de atrás y el difusor) */
const CAMP={f:[[5.55,1.48,10,-1.12,47.5,.3,4],[4.95,1.28,8,-1.02,47.5,.3,4],[12.5,5.4,18,-.1,56,0,9]],kart:[[4.6,1.25,7,-.2,48,.7,5],[3.7,1.05,5.5,-.18,48,.7,5],[7.8,3.7,10,.1,56,0,9]]},CAMN=['Cámara lejana','Cámara cercana','Cámara de cabina','Cámara de capó','Cámara alta'];
const _hood=V(),_HF=V(0,.43,-.55),_HK=V(0,.46,-.8);
/* cámaras a bordo de las fórmulas: cabina (respecto del volante) y cámara T (respecto de su punto en el modelo); pd = cuánto mira hacia abajo a 24 m */
const OBC={ck:[0,.14,-.36],ckPd:1.5,tc:[0,0,-.06],tcPd:4.2,tcF:58,kk:[0,.02,-.10],kkPd:4.6,kkF:70},_tcO=new THREE.Vector3();
function updCam(dt){raceCam=false;viewOffYT=0;
 if(state==='replay'){repCam(dt);return}
 if(window.PHOTO||state==='podium'){const P=window.PHOTO||{p:POD.cp,t:POD.ct,f:34,s:14};if(cam.view&&cam.view.enabled)cam.clearViewOffset();cam.position.copy(P.p);cam.lookAt(P.t);cam.fov=P.f||40;cam.updateProjectionMatrix();sunAt(P.t.x,P.t.z,P.s||16,trk&&trk.rel?trk.E(P.t.x,P.t.z):0);sky.position.copy(cam.position);sunSpr.position.copy(cam.position).addScaledVector(SUNV,900);return}
 const k=player;if(!k)return;const T=k.T,F=T.type==='f',Tc=T.cam;if(!(state==='paused'||state==='settings'&&backTo==='pause')){camOnb=false;k.m.hd.visible=true;cockKitShow(k.m,false)}
 if(['menu','qmode','play','career','story','load','offer'].includes(state)||(state==='settings'&&backTo!=='pause')){const lo=typeof MS!=='undefined'&&MS.on,gr=typeof GRI!=='undefined'&&GRI.on;orbit+=orbStep(dt,lo||gr?0:.11);
  // en el escenario del atardecer no da la vuelta entera: después de soltarlo vuelve despacio a la toma principal y se mece ±17°
  if((lo||gr)&&ORB.id===null&&!ORB.v&&ORB.idle>6){let dd=Math.PI/2-((gr?GRI.a0:MS.a0)+(gr?.2:.3)*Math.sin(performance.now()*1.2e-4))-k.h-orbit;dd-=Math.round(dd/(2*Math.PI))*2*Math.PI;orbit+=dd*Math.min(1,dt*.5*clamp((ORB.idle-6)/4,0,1))}
  const ly=F?.5:.42,G=(state==='menu'||state==='qmode'||state==='offer')&&cur===state?menuGap(dt):null;let r=F?7.8:4.8;
  if(G){// distancia: que entre de costado en el ancho libre y, con la altura y el escorzo, en el alto libre
   const D=carDims(k),tV=Math.tan(20*Math.PI/180),tH=tV*vpW/vpH,ln=Math.max(D.x,D.z),dg=Math.hypot(D.x,D.z),fw=Math.max(.2,(G.r-G.l)/vpW),fh=clamp((G.b-G.t)/vpH,.2,.62);
   r=clamp(Math.max(ln*.95/(2*tH*fw),(D.y+dg*.16)/(2*tV*fh*.9)),F?5:2.8,F?12:7)*(lo?1.1:gr?F?1.13:.9:1);viewOffT=(G.l+G.r)/2/vpW-.5;viewOffYT=((G.t+G.b)/2-vpH/2)/vpH}
  else viewOffT=['menu','qmode','load','settings'].includes(state)?.16:0;
  // si el muro queda antes que la cámara, se arrima a él y abre el lente lo justo: el auto se ve del mismo tamaño y nunca a través de la reja
  let fv=40;if(!lo){const dl=Math.cos(orbit)*trk.nx[k.idx]+Math.sin(orbit)*trk.nz[k.idx],w=trk.wr&&trk.wr[dl>0?0:1],P=trk.pit,m=P&&dl*P.s>0&&(k.idx>=trk.N-P.n||k.idx<P.nf)?P.wo-.7:(w?w[k.idx]:trk.wall)-1.2,q=clamp((m-(dl>0?k.d:-k.d))/Math.max(.05,Math.abs(dl)),r*.55,r);fv=2*Math.atan(Math.tan(20*Math.PI/180)*r/q)*180/Math.PI;r=q}
  const sc=r/(F?7.8:4.8);tPos.set(k.x+Math.cos(orbit)*r,ly+(gr?(F?.62:.42)/sc:lo?(F?.36:.3)+Math.sin(orbit*.6)*.1:(F?1:.68)+Math.sin(orbit*.6)*.25)*sc,k.z+Math.sin(orbit)*r);{const q=gr&&F?.45:0;/* la trompa, más cerca de la cámara, ocupa más: se centra el auto entero */tLook.set(k.x+Math.sin(k.h)*q,ly,k.z+Math.cos(k.h)*q)}fovT=fv;camRate=ORB.id!==null||ORB.v?10:2.2;sunAt(k.x,k.z,F?14:10);
  if(lo&&MS.snap){MS.snap=0;snapCam()}else if(camPos.distanceToSquared(tPos)>900)snapCam()}// el auto cambió de lugar (otra categoría, otra pista): corte, no un vuelo de cien metros
 else if(state==='pilot'){// primer plano del casco: vaivén lento a tres cuartos de frente, se puede girar arrastrando. Va en el hueco libre del medio
  const hp=k.m.hd.getWorldPosition(_pv);if(!pilDrag)pilA+=dt*.32;const pg=pilGap(dt),a=Math.atan2(Math.cos(k.h),Math.sin(k.h))+.5+Math.sin(pilA)*.7+pilOff,r=pg.r;
  tPos.set(hp.x+Math.cos(a)*r,hp.y+.1,hp.z+Math.sin(a)*r);tLook.set(hp.x,hp.y-.14,hp.z);viewOffT=pg.o;fovT=30;camRate=4;sunAt(k.x,k.z,5);if(camPos.distanceToSquared(tPos)>900)snapCam()}
 else if(state==='garage'){if(HG.on)hgCam(dt);else{orbit+=orbStep(dt,.2);const r=(F?6.6:3.3)*(vpW/vpH>2?1.12:1);tPos.set(k.x+Math.cos(orbit)*r,(F?1.25:1)+Math.sin(orbit*.5)*.18,k.z+Math.sin(orbit)*r);tLook.set(k.x,F?.45:.36,k.z);viewOffT=0;fovT=38;camRate=ORB.id!==null||ORB.v?10:2.6}sunAt(k.x,k.z,F?9:6)}
 else if(state!=='paused'&&state!=='settings'){
  let dh=(k.tv?k.h+chqDesvio(k):k.hc??k.h)-camH;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;camH+=dh*(1-Math.exp(-dt*(S.set.cam===2||S.set.cam===3?12:F?6.4:6.6)));
  const fx=Math.sin(camH),fz=Math.cos(camH),cm=S.set.cam;
  // parada en boxes: planos de televisión (crew.js). Entra con el auto llegando y corta apenas sale; todos los cambios son cortes secos
  const bc=crewTV(k),fs=bc?null:ganTV(k);
  if(fs){tPos.set(...fs.p);tLook.set(...fs.t);viewOffT=0;fovT=fs.f;raceCam=true;raceCamT=5;sunAt(fs.at[0],fs.at[1],fs.s,fs.at[2]);k.m.hd.visible=true;cockKitShow(k.m,fs.ck);camOnb=false;if(!cam.userData.box){cam.userData.box=1;camCut=true}}
  else if(bc){const L2=bc.L,F2=bc.F,B2=bc.B,[A,av]=crewShot(bc);tPos.set(B2.x+L2.x*A[0]+F2.x*A[1],A[2]+cwEy(bc,A[1]),B2.y+L2.y*A[0]+F2.y*A[1]);tLook.set(B2.x+L2.x*A[3]+F2.x*A[4],A[5]+cwEy(bc,A[4]),B2.y+L2.y*A[3]+F2.y*A[4]);tPos.lerp(tLook,av);viewOffT=0;fovT=A[6];camRate=30;sunAt(B2.x,B2.y,bc.sh.i<0?16:9,bc.y0,null,0,0,true);k.m.hd.visible=true;cockKitShow(k.m,false);camOnb=false;if(!cam.userData.box){cam.userData.box=1;camCut=true}}
  else{if(cam.userData.box){cam.userData.box=0;raceCamT=5;camH=k.h;camCut=true}
  const onb=cm===2||cm===3;
  // a bordo en fórmula: cabina detrás de los ojos con el volante (pantalla, luces y guantes) abajo al centro y el halo arriba;
  // cámara T sobre la toma de aire, alta y atrás, con el halo y la trompa abajo. En karting quedan como estaban.
  if(onb){const c=F?(cm===2?_hood.set(0,T.swP.y+OBC.ck[1],T.swP.z+OBC.ck[2]):(Tc.tc?_hood.copy(Tc.tc):_hood.set(0,Tc.cock.y+.33,Tc.cock.z-.74)).add(_tcO.set(0,OBC.tc[1],OBC.tc[2]))):cm===2?_hood.copy(Tc.cock).add(_tcO.set(...OBC.kk)):_hood.copy(Tc.cock).add(_HK),kh=k.m.g.rotation.y,sh=Math.sin(kh),ch=Math.cos(kh);tPos.set(k.x+sh*c.z+ch*c.x,c.y,k.z+ch*c.z-sh*c.x);
   const pd=F?(cm===2?OBC.ckPd:OBC.tcPd):(cm===2?OBC.kkPd:.55);tLook.set(k.x+sh*24,c.y-pd,k.z+ch*24);
   // cabeza del piloto: se va hacia afuera de la curva con la carga lateral (suave; sin vibración aleatoria, que hace temblar el chasis en cuadro)
   const sp=Math.min(1,Math.abs(k.vf)/k.st.vmax),hl=cm===2?k.steer*Math.min(1,sp*1.6)*.013:0;k.hl=(k.hl||0)+(hl-(k.hl||0))*Math.min(1,dt*2.4);tPos.x+=ch*k.hl;tPos.z-=sh*k.hl}
  else{raceCam=true;// cámaras externas: miran un punto mezcla entre el frente del auto y la trazada más adelante, para ver la curva que viene
   const P=CAMP[F?'f':'kart'][cm===1?1:cm===4?2:0],dist=P[0]+Math.max(0,k.vf)/k.st.vmax*P[5]+(k.pe&&cm!==4?k.pe.c*(F?1:.7):0),h=P[1],la=P[2];
   // en subida o bajada se inclina con la pista (suave): lo de adelante se sigue viendo igual
   const sl=pendCam(k,camH,dt);tPos.set(k.x-fx*dist,h-dist*sl,k.z-fz*dist);const ax=k.x+fx*la,az=k.z+fz*la;tLook.set(ax,P[3]+la*sl,az)}
  raceCamT+=dt;camRate=raceCamT<1.8?1.6+raceCamT*4:onb?40:cm===4?6:10;viewOffT=0;{const P=CAMP[F?'f':'kart'][cm===1?1:cm===4?2:0];fovT=(onb?(F?(cm===2?59:OBC.tcF):cm===2?OBC.kkF:66):P[4])+Math.max(0,k.vf)/k.st.vmax*(onb?(F?6:10):P[6])}{const sb=(F?(cm===4?55:40):(cm===4?36:28)),fo=onb?.45:.38;if(SMB.ok)sunAt(k.x,k.z,sb,pisoEje(k),k,fx,fz);else sunAt(k.x+fx*sb*fo,k.z+fz*sb*fo,sb,pisoEje(k))}
  // base del auto: a bordo va abulonada (altura del apoyo y el mismo cabeceo/inclinación del piso que el auto: la cabina queda fija en cuadro);
  // afuera, altura del trazado + asfalto, sin seguir los saltos de los pianos
  if(onb){const by=k.m.g.position.y/* con salto y todo */,kh=k.m.g.rotation.y,mb=k.m.b;tPos.y+=by;tLook.y+=by;
   /* la cámara va abulonada al auto: la cabina queda quieta en cuadro. De la vibración fina queda un resto de décimas de milímetro
      (antes 3 mm: con el volante a medio metro de la lente eran 4 px a 11 Hz, un temblor) */
   if(S.set.q<=1&&raceCam!==null){const sp=Math.min(1,Math.abs(k.vf||0)/((k.st&&k.st.vmax)||1)),a=sp*sp*.0003,tt=performance.now()*.001;tPos.y+=a*(Math.sin(tt*31)*.6+Math.sin(tt*19.7)*.4)}
   _gE.set(k.m.g.rotation.x,kh,k.m.g.rotation.z,'YXZ');_gQ.setFromEuler(_gE);_gV.set(0,mb.position.y,0).applyQuaternion(_gQ);_gQ.multiply(mb.quaternion).multiply(_gQ2.setFromAxisAngle(_gUp,-kh));_gO.set(k.x,by,k.z);
   tPos.sub(_gO).applyQuaternion(_gQ).add(_gO).add(_gV);tLook.sub(_gO).applyQuaternion(_gQ).add(_gO).add(_gV);camUpT.set(0,1,0).applyQuaternion(_gQ)}
  else{const by=pisoEje(k)+.03;tPos.y+=by;tLook.y+=by;camUpT.set(0,1,0)}
  /* en la largada la cámara llega desde afuera: hasta que entra en la cabina, el auto se ve completo, con su piloto */
  const fu=onb&&raceCamT<1.8&&camPos.distanceToSquared(tPos)>.36;k.m.hd.visible=fu||(F?!onb:cm!==2);cockKitShow(k.m,F&&onb&&!fu);camOnb=onb;const ck=F&&cm===2;if(ck!==hudCock){hudCock=ck;$('#hud').classList.toggle('cock',ck)}const hc=ck?1:onb?2:0;if(hc!==hudCam){hudCam=hc;dashFit(1)}ganMira()}}
 // a bordo la cámara va abulonada al auto: sin suavizado (el retraso variable con el dt hacía temblar el chasis en cuadro) y sin sacudón.
 // Persecución: también sigue la posición sin retraso (antes, a 250 km/h quedaba 7 m más atrás y el auto achicaba con la velocidad);
 // el balanceo en las curvas lo da el rumbo suavizado (camH), como una grúa atada al auto.
 if(trk&&trk.tun)tunCam(k,tPos,tLook);
 const f=camCut||(camOnb||raceCam)&&raceCamT>=1.8?1:1-Math.exp(-dt*camRate);camPos.lerp(tPos,f);camLook.lerp(tLook,f);
 cam.position.copy(camPos);if(shake>0){if(!camOnb){const t=performance.now()*.001;cam.position.x+=shake*.4*pesoOnda(t,7.3,.4);cam.position.y+=shake*.4*pesoOnda(t,8.9,2.6)}shake=Math.max(0,shake-dt*1.6)}
 if(camOnb){cam.up.copy(camUpT);cam.lookAt(camLook);cam.up.set(0,1,0)}else cam.lookAt(camLook);
 const asp=vpW/vpH,ft=fovT*(asp<1?1.3:1);{const nr=camOnb||!trk||!['countdown','race','done','replay'].includes(state)||state==='replay'&&REP.cm===2||GAN.on>1?.15:.5;/* desde afuera no hay nada a menos de medio metro, y así las paredes lejanas no se pelean entre ellas */if(cam.near!==nr){cam.near=nr;cam.updateProjectionMatrix()}}if(camCut){cam.fov=ft;cam.updateProjectionMatrix();camCut=false}else if(Math.abs(cam.fov-ft)>.02){cam.fov+=(ft-cam.fov)*Math.min(1,dt*3);cam.updateProjectionMatrix()}
 viewOff+=(viewOffT-viewOff)*Math.min(1,dt*3);viewOffY+=(viewOffYT-viewOffY)*Math.min(1,dt*3);if(Math.abs(viewOff)>.002||Math.abs(viewOffY)>.002){const w=vpW,h=vpH;cam.setViewOffset(w,h,-viewOff*w,-viewOffY*h,w,h)}else if(cam.view&&cam.view.enabled)cam.clearViewOffset();
 sky.position.copy(cam.position);sunSpr.position.copy(cam.position).addScaledVector(SUNV,900)}
// cambio de cámara: corte seco (posición, mirada, rumbo y FOV en el mismo cuadro), sin viajar desde la cámara anterior
let camCut=false;function camNext(){S.set.cam=(S.set.cam+1)%5;save();raceCamT=5;camCut=true;if(player)camH=player.h;flash(CAMN[S.set.cam],900)}
function snapCam(){camPos.copy(tPos);camLook.copy(tLook)}

/* ================= retrovisor ================= */
const mirRT=new THREE.WebGLRenderTarget(16,16,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,encoding:THREE.sRGBEncoding});
const mirCam=new THREE.PerspectiveCamera(30,4,.3,1500);
const ovS=new THREE.Scene(),ovC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
{const pg=new THREE.PlaneGeometry(2,2),uv=pg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));ovS.add(new THREE.Mesh(pg,new THREE.MeshBasicMaterial({map:mirRT.texture,toneMapped:false,depthTest:false,depthWrite:false})))}
let mirRect=null,mirF=0;
function mirLayout(){const el=$('#mir');if(!el||!mirOn()){mirRect=null;return}const r=lrect(el);if(r.width<10){mirRect=null;return}mirRect={x:r.left+2,y:r.top+2,w:r.width-4,h:r.height-4};
 const q=S.set.q,s=Math.min(PR,q===0?1.5:1),w=Math.round(mirRect.w*s),h=Math.round(mirRect.h*s);if(mirRT.width!==w||mirRT.height!==h)mirRT.setSize(w,h);mirCam.aspect=mirRect.w/mirRect.h;mirCam.updateProjectionMatrix()}
const mirOn=()=>S.set.mirror&&['countdown','race','done'].includes(state)&&cur==='hud'&&!CREW.tv&&!FEST.tv;
function renderMirror(){if(!mirRect||!mirOn()||!player)return;const k=player,c=k.T.cam.mir,sh=Math.sin(k.h),ch=Math.cos(k.h);
 const by=pisoEje(k),tp=trk&&trk.rel?Math.tan(k.gp||0):0;mirCam.position.set(k.x+sh*c.z,c.y+by-tp*c.z,k.z+ch*c.z);mirCam.lookAt(k.x-sh*30,c.y*.35+by+tp*30,k.z-ch*30);
 const hv=k.m.hd.visible,mv=k.m.mirG&&k.m.mirG.visible;k.m.hd.visible=true;if(mv)k.m.mirG.visible=false;R.shadowMap.autoUpdate=false;if((mirF=mirF+1&1)===0){const au=scene.autoUpdate;scene.autoUpdate=false;R.setRenderTarget(mirRT);R.render(scene,mirCam);R.setRenderTarget(null);scene.autoUpdate=au}if(mv)k.m.mirG.visible=true;
 R.autoClear=false;R.setViewport(mirRect.x,vpH-mirRect.y-mirRect.h,mirRect.w,mirRect.h);R.render(ovS,ovC);R.setViewport(0,0,vpW,vpH);R.autoClear=true;R.shadowMap.autoUpdate=true;k.m.hd.visible=hv}

// espejos de verdad en las cámaras a bordo: el retrovisor trasero se proyecta en los vidrios del auto,
// la mitad izquierda de la imagen en el espejo izquierdo y la derecha en el derecho (invertidas, como un espejo)
const mirMat=new THREE.MeshBasicMaterial({map:mirRT.texture,color:0xd8dde2,toneMapped:false,side:THREE.DoubleSide});
function mirMesh(k){const M=k.T.mir;if(!M)return null;if(k.m.mirG)return k.m.mirG;{const r=rtvMalla(k);if(r)return r}/* retro.js; lo que sigue, para un auto sin vidrio modelado */const P=[],U=[],I=[],w=M.x1-M.x0,y=[M.y0+.004,M.y1-.004],z=M.z-.0015;
 if(M.tri){const T=M.tri;for(let i=0;i<T.length;i+=3){const X=T[i],x=Math.abs(X),yy=T[i+1],s=X>0?.5*(M.x1-x)/w:.5+.5*(x-M.x0)/w;P.push(X,yy,T[i+2]-.002);U.push(1-s,.24+.56*(yy-M.y0)/(M.y1-M.y0))}}
 else for(const sd of[1,-1]){const b=P.length/3;for(const yy of y)for(const x of[M.x0+.004,M.x1-.004]){const X=x*sd;P.push(X,yy,z);const s=sd>0?.5*(M.x1-x)/w:.5+.5*(x-M.x0)/w;U.push(1-s,.24+.56*(yy-M.y0)/(M.y1-M.y0))}I.push(b,b+1,b+3,b,b+3,b+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));if(I.length)g.setIndex(I);
 const ms=new THREE.Mesh(g,mirMat);ms.visible=false;k.m.b.add(ms);return k.m.mirG=ms}
function cockMirror(){const k=player;if(!k||!k.m)return;const on=camOnb&&['countdown','race','done','paused'].includes(state)&&!!k.T.mir&&S.set.q<3,ms=on?mirMesh(k):k.m.mirG;if(!ms)return;ms.visible=on;if(!on)return;if(ms.userData.rtv){rtvPaso(k,ms);return}
 if(mirRect&&mirOn())return;// el retrovisor del HUD ya lo está dibujando
 if(mirRT.width<64){mirRT.setSize(512,128);mirCam.aspect=4;mirCam.updateProjectionMatrix()}
 if((mirF=mirF+1&1)!==0)return;const c=k.T.cam.mir,sh=Math.sin(k.h),ch=Math.cos(k.h);const by=pisoEje(k),tp=trk&&trk.rel?Math.tan(k.gp||0):0;mirCam.position.set(k.x+sh*c.z,c.y+by-tp*c.z,k.z+ch*c.z);mirCam.lookAt(k.x-sh*30,c.y*.35+by+tp*30,k.z-ch*30);
 const hv=k.m.hd.visible;k.m.hd.visible=true;ms.visible=false;R.shadowMap.autoUpdate=false;const au=scene.autoUpdate;scene.autoUpdate=false;R.setRenderTarget(mirRT);R.render(scene,mirCam);R.setRenderTarget(null);scene.autoUpdate=au;R.shadowMap.autoUpdate=true;ms.visible=true;k.m.hd.visible=hv}

/* ================= HUD ================= */
const mm=$('#mm'),mg=mm.getContext('2d');
let hudCompact=false;
function applyHud(){const sm=vpH<500;$('#hud').classList.toggle('desk',!isTouch);hudCompact=sm;$('#hud').style.setProperty('--hs',Math.min([.84,1,1.16][S.set.hud]*(vpH<430?.86:1),isTouch?(vpW/2-66)/281:9).toFixed(3));/* tope en pantallas angostas: que el tiempo del medio no toque el mapa */$('#hud').classList.toggle('compact',sm);$('#hud').classList.toggle('nomir',!S.set.mirror);$('#hud').classList.toggle('fpsv',!!S.set.fpsv);setTimeout(mirLayout,30);if(karts.length)sizeTower();if(typeof dashFit==='function')dashFit(1)}
// minimapa: pista con borde oscuro (se lee sobre cielo claro o pasto), línea de largada a cuadros, rivales con contorno y el jugador como flecha roja con borde blanco
function drawMap(){const dpr=Math.min(devicePixelRatio||1,2),w=mm.clientWidth,h=mm.clientHeight;if(!w)return;if(mm.width!==Math.round(w*dpr)){mm.width=Math.round(w*dpr);mm.height=Math.round(h*dpr)}mg.setTransform(dpr,0,0,dpr,0,0);mg.clearRect(0,0,w,h);
 const b=trk.bounds,s=Math.min((w-16)/(b.maxx-b.minx),(h-16)/(b.maxz-b.minz)),ox=(w-(b.maxx-b.minx)*s)/2,oy=(h-(b.maxz-b.minz)*s)/2,P=(x,z)=>[(b.maxx-x)*s+ox,(b.maxz-z)*s+oy];
 mg.lineJoin='round';mg.lineCap='round';const st=Math.max(1,Math.round(trk.N/220)),path=()=>{mg.beginPath();for(let i=0;i<trk.N;i+=st){const[x,y]=P(trk.px[i],trk.pz[i]);i?mg.lineTo(x,y):mg.moveTo(x,y)}mg.closePath()};
 mg.strokeStyle='rgba(8,9,11,.78)';mg.lineWidth=7.5;path();mg.stroke();mg.strokeStyle='#e4e7eb';mg.lineWidth=3.2;path();mg.stroke();
 {const p=trk.pit;if(p&&RC&&RC.box&&(player.pitReq||player.pitPh)&&!player.fin){const N=trk.N,i0=N-p.n-p.en,n=p.en+p.n+p.nf+p.ex;mg.beginPath();for(let q=0;q<=n;q+=st){const i=(i0+q)%N,[x,y]=P(trk.px[i],trk.pz[i]);q?mg.lineTo(x,y):mg.moveTo(x,y)}mg.strokeStyle='rgba(8,9,11,.7)';mg.lineWidth=6.5;mg.stroke();mg.strokeStyle='#3d8bff';mg.lineWidth=3.6;mg.stroke();const[ex,ey]=P(trk.px[i0],trk.pz[i0]);mg.fillStyle='#3d8bff';mg.beginPath();mg.arc(ex,ey,3.6,0,7);mg.fill();mg.strokeStyle='#fff';mg.lineWidth=1.4;mg.stroke()}}
 {const[sx,sy]=P(trk.px[0],trk.pz[0]),[qx,qy]=P(trk.px[st],trk.pz[st]),q=2.1;mg.save();mg.translate(sx,sy);mg.rotate(Math.atan2(qy-sy,qx-sx));mg.fillStyle='rgba(8,9,11,.9)';mg.fillRect(-q-1,-2*q-1,2*q+2,4*q+2);
  for(let a=0;a<2;a++)for(let c=0;c<4;c++){mg.fillStyle=(a+c)%2?'#0d0e11':'#fff';mg.fillRect(-q+a*q,-2*q+c*q,q,q)}mg.restore()}
 mg.lineCap='butt';for(const k of karts){if(k===player)continue;const[x,y]=P(k.x,k.z),nem=RC&&RC.rv&&RC.rv.has(k.id);mg.fillStyle=hexs(k.color);mg.beginPath();mg.arc(x,y,3.3,0,7);mg.fill();mg.strokeStyle=nem?'#f2c230':'rgba(8,9,11,.85)';mg.lineWidth=nem?2:1.3;mg.stroke()}
 const[x,y]=P(player.x,player.z);mg.save();mg.translate(x,y);mg.rotate(-player.h);mg.beginPath();mg.moveTo(0,-7.5);mg.lineTo(5.6,5.6);mg.lineTo(0,2.7);mg.lineTo(-5.6,5.6);mg.closePath();
 mg.lineJoin='round';mg.lineWidth=3.6;mg.strokeStyle='rgba(8,9,11,.8)';mg.stroke();mg.fillStyle='#ff3b24';mg.fill();mg.lineWidth=1.5;mg.strokeStyle='#fff';mg.stroke();mg.restore()}
let msgT=0;function flash(t,ms=1300,acc){if(SIM)return;const m=$('#msg'),s=m.firstElementChild,c=acc==='fl'?'fl ':acc?'acc ':'';s.textContent=t;m.className=c+'show';clearTimeout(msgT);msgT=setTimeout(()=>{m.className=c+'hide'},ms)}
function buildTower(){const r=$('#tRows');r.innerHTML='';karts.forEach(k=>{const el=document.createElement('div');el.className='tr'+(k===player?' me':'');el.innerHTML='<span class="p"></span><i></i><span class="n"></span><span class="mk"></span><span class="g"></span>'+(RC.pit?'<em class="cm"></em>':'');k.mkH='';k.cmH=-1;el.querySelector('i').style.background=hexs(k.color);el.querySelector('.n').textContent=k.short;r.appendChild(el);k.row=el});
 $('#tower').classList.toggle('solo',karts.length<2);sizeTower();towChk=0;
 dashRace()}
// filas visibles de la tabla: las que entran entre su borde de arriba y el control táctil (o el borde de la pantalla); mínimo 3
let towN=99,towChk=0;const TWF={k:'',v:0,lim:0};
// medir obliga al navegador a rearmar la página: se vuelve a medir solo si cambió algo de lo que depende
function towFit(m){const Z=S.set,k=[m,vpW,vpH,Z.steer,Z.btn,Z.hud,Z.hand,Z.fpsv,Z.gbox,$('#ctl').className,radOn(),state==='countdown'].join();if(TWF.k!==k){TWF.v=towMide(m);TWF.k=k}return TWF.v}
function towMide(m){const r=$('#tRows'),hud=$('#hud');if(!r||!hud||getComputedStyle(hud).display==='none')return m;const top=lrect(r).top,tw=lrect($('#tower'));if(!(top>0))return m;
 let lim=vpH-10;for(const s of ['#wheel','#arrows','#tiltW','#gUp','#bRecen','#pBrk','#pGas','#boxB']){const e=$(s);if(!e)continue;const b=lrect(e);if(b.width>0&&b.height>0&&b.left<Math.max(tw.right,tw.left+(radOn()?212*(parseFloat(hud.style.getPropertyValue('--hs'))||1):0))&&b.right>tw.left&&b.top>top)lim=Math.min(lim,b.top-8)}TWF.lim=lim;
 /* hs incluye la escala con que se ve la torre (en escritorio se dibuja más grande): filas y radio medidas en pantalla */const hs=(parseFloat(getComputedStyle(hud).getPropertyValue('--hs'))||1)*(tw.width/($('#tower').offsetWidth||tw.width)||1);if(radOn())lim-=82*hs;/* lugar para la radio del equipo, debajo de la torre */return clamp(Math.floor((lim-top)/(23*hs)),Math.min(3,m),m)}
function towLo(pi0,len){return towN>=len?0:clamp(pi0-Math.floor((towN-1)/2),0,len-towN)}
// sombras de los rivales solo cerca de la cámara: en la largada, 22 autos con su pase de sombras duplicaban los objetos
// a dibujar (831 por cuadro contra 412 a mitad de carrera); lejos, la sombra de contacto ya los apoya en el piso
let shcA=0,shcOn=false;const _shF=new THREE.Vector3();function shadCull(dt,on){if(!on&&!shcOn)return;if(on&&(shcA+=dt)<.2)return;shcA=0;shcOn=on;const R2=(S.set.q<=1?30:24)**2,cx=cam.position.x,cz=cam.position.z;
 /* tampoco proyectan los que quedan detrás de la cámara: su sombra (1-2 m con el sol alto) no puede caer en pantalla */cam.getWorldDirection(_shF);const fl=Math.hypot(_shF.x,_shF.z)||1,fx=_shF.x/fl,fz=_shF.z/fl;
 for(const k of karts){const m=k.m;if(k===player||!m||!m.g)continue;if(!m.shL){m.shL=[];m.g.traverse(x=>{if(x.isMesh&&x.castShadow)m.shL.push(x)})}
  const dx=k.x-cx,dz=k.z-cz,w=!on||dx*dx+dz*dz<R2*(m.shO?1.2:1)&&dx*fx+dz*fz>(m.shO?-8:-6);if(w!==m.shO){m.shO=w;for(const x of m.shL)x.castShadow=w}
  if(m.chi){const c=!on||dx*dx+dz*dz<(m.chO?5600:4900);if(c!==m.chO){m.chO=c;for(const x of m.chi)x.layers.set(c?2:3)}}}}
// en la cuenta regresiva nadie se mueve: el mapa de sombras se dibuja cada medio segundo o cuando el sol cambia de lugar
let shfT=0,shfP=null;function shadFreeze(dt){if(state!=='countdown'){if(shfP){shfP=null;R.shadowMap.autoUpdate=true}return}
 R.shadowMap.autoUpdate=false;const p=sun.position;if(!shfP||(shfT+=dt)>.5||Math.abs(p.x-shfP.x)+Math.abs(p.y-shfP.y)+Math.abs(p.z-shfP.z)>.001){shfT=0;shfP=(shfP||new THREE.Vector3()).copy(p);R.shadowMap.needsUpdate=true}}
function sizeTower(){const m=$('#tRows').children.length||karts.length;towN=Math.min(5,towFit(m));/* como máximo 5 filas alrededor tuyo: queda lugar para la radio */$('#tRows').style.height=`calc(${towN*23}px*var(--hs))`}
const HD={};const setT=(id,v)=>{if(HD[id]!==v){HD[id]=v;$(id).textContent=v}};
// en pantallas bajas la torre muestra al de adelante, a vos y al de atrás, con la distancia relativa a vos
let towT=0;function updTower(){const rk=ranking(),lead=rk[0],pi0=rk.indexOf(player),avg=player.st.vmax*.72;const lo=towLo(pi0,rk.length);
 rk.forEach((k,i)=>{k.row.classList.toggle('fl',fastLap.k===k);const vis=i>=lo&&i<lo+towN;k.row.style.opacity=vis?1:0;k.row.style.transform=`translateY(${(i-lo)*100}%)`;k.row.children[0].textContent=i+1;let g;
  if(hudCompact&&k===player&&!k.fin)g='';else if(hudCompact&&!k.fin&&Math.abs(k.prog-player.prog)<trk.N){const d=(player.prog-k.prog)*trk.ds/avg;g=decT(Math.max(0,i<pi0?-d:d));if(!/^0\D0$/.test(g))g=(i<pi0?'−':'+')+g}
  else if(i===0)g=k.fin?'Llegó':'Líder';else{const dp=lead.prog-k.prog;g=dp>=trk.N?lapsTxt(Math.floor(dp/trk.N)):'+'+decT(dp*trk.ds/avg)}if(k.dnf)g=L({es:'Abandono',en:'Out',pt:'Abandono',it:'Ritiro',fr:'Abandon',de:'Aus'});k.row.children[4].textContent=g;
  // compuesto que lleva; con un texto largo (abandono, vueltas de diferencia) el lugar es para el texto
  if(RC.pit){if(k.cmH!==k.tc){k.cmH=k.tc;const c=k.row.children[5];c.textContent=tyL(k.tc);c.style.borderColor=TYRES[k.tc].c}k.row.classList.toggle('lg',g.length>6)}
  // sancionado: los segundos; en revisión: la lupa
  const h=!vis||k.dnf?'':penMk(k)||(comRev(k)?COMLU:'');if(k.mkH!==h){k.mkH=h;k.row.children[3].innerHTML=h;k.row.classList.toggle('mk',!!h)}});
 setT('#hPos',(pi0+1)+'/'+rk.length)}
function updHUD(dt){if(!player)return;if(CREW.on)crewClock(dt);
 if(RC.mode!=='quali')setT('#hLap',pracOn()?pracClock():'Vuelta '+clamp(player.lap,1,laps)+' de '+laps);
 const cur0=state==='countdown'||player.lap<1?0:player.fin?player.lt||0:raceT-player.ls;if((HD.tt=(HD.tt||0)+dt)>.031||cur0<.05||player.fin){HD.tt=0;setT('#hTime',fmt(cur0))}/* 30 veces por segundo alcanza: cada cambio obliga a rearmar el texto */
 const sb=Math.min(player.best,S.best[recKey()]??Infinity);setT('#hBest',isFinite(sb)?'Mejor '+fmt(sb):'');
 dashTick(dt);
 pitGuide();if(RC.pit){tyreHud();pitWin()}
 {const xo=tmSolo()&&(player.lap<1||raceT-player.ls<6||player.fin),cd=state==='countdown';if(HD.xo!==xo){HD.xo=xo;$('#timer').classList.toggle('xo',xo)}if(HD.cd!==cd){HD.cd=cd;$('#hud').classList.toggle('cd',cd)}}
 towT-=dt;if(towT<=0){towT=.2;if((towChk-=.2)<=0){towChk=1;sizeTower();dashFit()}if(RC.mode==='quali')qTower();else if(pracOn())pracTower();else if(karts.length>1)updTower();drawMap()}tmHud(dt);tmFrame()}
const vib=ms=>{if(S.set.vib&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};

/* ================= flujo de la carrera ================= */
let SIM=false,AUTOP=false;
// los autos se dibujan antes que la pista (-3) y el resto: lo que tapan ya no se calcula. En cabina es casi media pantalla.
// Piezas chicas (calcos, franjas, vivos de rueda, mandos): no proyectan sombra propia, que cae dentro de la del auto, no van a los espejos y,
// en los rivales a más de 70 m, donde miden menos de 4 píxeles, no se dibujan (capa 3, que ninguna cámara mira)
const CHI={num:1,spon1:1,spon2:1,tail:1,pad:1,glass:1,visor:1,tyreMark:1,tyreTxt:1,gold:1,gdk:1,seat:1};
function ordenAutos(){for(const k of karts){const m=k.m,L=[],ck=m.ck&&m.ck.g,W=ck&&m.ck.wh;m.g.traverse(o=>{if(!o.isMesh||!o.material||!o.geometry)return;const g=o.geometry,n=(g.index?g.index.count:g.attributes.position?g.attributes.position.count:0)/3;
  if(!o.renderOrder&&[].concat(o.material).every(x=>!x.transparent&&x.depthWrite&&x.blending===THREE.NormalBlending)){o.renderOrder=-4;o.userData.oa=1}
  let kit=false;if(ck)for(let a=o;a&&a!==m.g;a=a.parent)if(a===ck||a===W){kit=true;break}
  if(kit)o.layers.set(2);else if(o.name!=='foot'&&(CHI[o.name]||n<=180&&(o.name==='paint2'||o.name==='vc'))){o.castShadow=false;o.layers.set(2);L.push(o)}});m.chi=k===player?null:L;m.chO=true;m.shL=null;m.shO=undefined}}
// carP: carrera pedida que espera datos (modelos, entorno, texturas); carTk la anula si mientras tanto se pide otra o se vuelve al menú
let carTk=0,carP=null;
function startRace(cfg){
 if(typeof fpsReset==='function'&&!cfg._w){fpsReset();vfxClear()}
 if(!SIM&&(glbWait(CATS[cfg.ci].id)||!CUE.ok||!CUE.pil||!horListo(TRACKS[cfg.ti].id)||cerFalta(TRACKS[cfg.ti].id)||pbrFal().length||skyFal(TRACKS[cfg.ti],cfg.tod)||topeFal(cfg))&&!cfg._w){cfg._w=1;motPide(CATS[cfg.ci].id);const tk=++carTk,p=carP=Promise.all([loadGLB(CATS[cfg.ci].id),CUE.load().then(CUE.loadP),horPide(TRACKS[cfg.ti].id),pbrPide(),skyPide(TRACKS[cfg.ti],cfg.tod),topePide(cfg)]).then(()=>{if(tk===carTk)startRace(cfg)});p.then(()=>0,e=>{console.error('largada',e)}).then(()=>{if(carP===p)carP=null});return}
 delete cfg._w;if(!SIM){carTk++;carP=null;if(cfg.mode!=='preview'&&!cfg._r)retSaca()}
 RC=cfg;RC.aiRet=0;RC.rv=cfg.mode==='career'?rivIds():null;if(!SIM&&window.podClear){if(POD.on)podClear();if(!['tt','quali','prac','preview'].includes(cfg.mode)&&(S.set.pod??1)!==2)podLoad()}const ci=cfg.ci,ti=cfg.ti,tod=cfg.tod??todOf(TRACKS[ti]);if(trkMal(ti,tod))buildTrack(ti,tod);clearKarts();laps=cfg.laps;
 const n=cfg.field.length+1,G=cfg.grid&&cfg.grid.length===n?cfg.grid:null,ps=G?G.indexOf('me'):Math.min(cfg.slot??difGrid(n),n-1);let slot=0;
 const fm={};for(const r of cfg.field)fm[r.n]=formOf(cfg,r);const fld=cfg.field.slice().sort((a,b)=>(b.sk+fm[b.n]+b.lv*.01)-(a.sk+fm[a.n]+a.lv*.01));
 fld.forEach((r,i)=>{if(slot===ps)slot++;const gs=G?G.indexOf(r.n):-1,{sk,lv}=aiLvl(r,cfg),st=catStats(ci,{motor:lv,trans:lv,tires:lv,brakes:lv});
  addKart(gs>=0?gs:slot++,{ci,c1:r.c1,c2:r.c2,num:String(r.num),seed:hashS(r.n),st,n:r.n,sh:r.sh,cc:r.cc,id:r.n,tm:r.team,ai:{off:0,tOff:(rnd()*2-1)*1.4,skill:sk}})});
 // modo historia (también su clasificación): auto del equipo con sus mejoras; contrarreloj y desafíos: auto de fábrica, para que récords y medallas
 // se comparen en igualdad; carrera y práctica de Carrera rápida: lo instalado en el Garaje
 const car=cfg.mode==='career'||!!cfg.team||!!(cfg.q&&cfg.q.race&&cfg.q.race.mode==='career'),tm=car?teamOf(ci):null,myU=car?upsOf(ci):cfg.mode==='tt'||cfg.chal?null:upsQ(ci);
 player=addKart(ps,{ci,c1:tm?tm.c1:PAINT[S.color][0],c2:tm?tm.c2:DETC[S.det][0],num:String(S.pilot.num||17),seed:7+S.color*8+S.det,st:teamStats(catStats(ci,myU),tm),n:'Vos',sh:pilShort(),cc:S.pilot.cc,id:'me',ai:null});player.cwl=myU?myU.crew|0:undefined;player.tmn=tm?tm.n:'';
 cockKit(player.m);ordenAutos();smbPone(player.m);smbCarrera();paintLine(player.st);trk.lineMesh.visible=!!S.set.line;
  fastLap={t:Infinity,k:null};const solo=['tt','quali','prac','preview'].includes(cfg.mode);RC.pit=!!(CATS[ci].pit&&trk.pit&&!solo);RC.dmg=!solo;RC.box=RC.pit||!!(RC.dmg&&trk.pit);
 if(RC.box)pitBoxes();if(RC.pit){for(const k of karts)tyStrat(k,laps);pitSpread()}cliPlan(cfg);
 vscReset();comReset();if(!SIM){repClear();if(RC.box)crewBuild();else crewClear();festBuild();debClear();marLimpia();hulLimpia();dmHudInit();updDmg()}
 curTrace=null;bestTrace=null;raceT=0;cdT=cfg.mode==='quali'||cfg.mode==='prac'?1.1:4.4;state='countdown';tmStart(cfg);if(cfg.mode==='quali')qPlace();else if(cfg.mode==='prac')pracPlace();
 {const solo1=cfg.mode==='quali'||cfg.mode==='prac';camH=player.h;raceCamT=solo1?5:0;const fx=Math.sin(player.h),fz=Math.cos(player.h),F=player.T.type==='f';camPos.set(player.x-fx*(F?26:16)+fz*6,F?12:9,player.z-fz*(F?26:16)-fx*6);camLook.set(player.x+fx*6,0,player.z+fz*6);if(solo1&&!SIM){for(let i=0;i<20;i++)updCam(.1);snapCam()}}
 if(SIM)return;
 pzaCarga();prewarm();
 $('#hud').classList.toggle('pit',RC.pit);$('#hud').classList.toggle('solo',solo);$('#hud').classList.toggle('man',manualBox());updBoxB();HD.ty='';updTyreSel();
 audioInit();audioVehicle(ci);buildTower();if(cfg.mode==='quali'){qTowerBuild();qTower()}show('hud');applyHud();$('#hud').classList.add('enter');showCtl();updTyreSel();setTimeout(()=>{if(state==='countdown')updTyreSel()},1200);
 $('#lights').style.display=cfg.mode==='quali'||cfg.mode==='prac'?'none':'flex';$('#lights').className='';$$('#lights i').forEach(i=>i.className='');lastLight=-1;setGantry(0,false);$('#msg').className='';
 for(const k in HD)delete HD[k];if(S.set.steer===2&&isTouch)setTimeout(tiltCalibrate,1500);if(cfg._r)retPoner(cfg._r)}
let lastLight=-1;
function updCountdown(dt){if(thrN&&TXP.n>0)return;/* con la cortina puesta y texturas en camino, la largada espera */cdT-=dt;if(RC&&(RC.mode==='quali'||RC.mode==='prac')){if(cdT<=0&&state==='countdown'){state='race';raceT=0;if(!SIM&&!RC.tut)flash(RC.mode==='prac'?L({es:'Práctica libre: ',en:'Free practice: ',pt:'Treino livre: ',it:'Prove libere: ',fr:'Essais libres : ',de:'Freies Training: '})+Math.round(RC.dur/60)+' min':QW?tr(QW.f.ses[QW.stage])+(L({es:': dos vueltas lanzadas',en:': two flying laps',pt:': duas voltas lançadas',it:': due giri lanciati',fr:' : deux tours lancés',de:': zwei schnelle Runden'})):'',2000,true);if(!SIM&&!RC.tut&&QW&&(S.qsk|0)<3){S.qsk=(S.qsk|0)+1;save();setTimeout(()=>{if(state==='race'&&RC.mode==='quali')flash(L({es:'¿No querés clasificar? Pausa, Ir a la carrera',en:'Not in the mood to qualify? Pause, Go to the race',pt:'Não quer classificar? Pausa, Ir para a corrida',it:'Niente qualifica? Pausa, Vai alla gara',fr:'Pas envie de qualifs ? Pause, Aller à la course',de:'Keine Lust auf Qualifying? Pause, Zum Rennen'}),3200)},4200)}}return}const n=cdT>3?0:cdT>2?1:cdT>1?2:cdT>0?3:4;if(n===lastLight)return;lastLight=n;
 $$('#lights i').forEach((e,i)=>e.className=i<n&&n<4?'r':'');if(n>=1&&n<=3){snd('light');setGantry(n,false)}
 if(n===4){$('#lights').className='g';setGantry(3,true);snd('go');flash(CLI.dec?L({es:'Pista mojada: todos con neumáticos de lluvia',en:'Wet race: everyone on wet tyres',pt:'Pista molhada: todos com pneus de chuva',it:'Gara bagnata: tutti con gomme da bagnato',fr:'Course mouillée : tous en pneus pluie',de:'Nasses Rennen: alle auf Regenreifen'}):RC.pit&&player.tc>2?L({es:'Largada con pista mojada: la parada no es obligatoria',en:'Wet start: the stop is not mandatory',pt:'Largada com pista molhada: a parada não é obrigatória',it:'Partenza bagnata: la sosta non è obbligatoria',fr:'Départ mouillé : l’arrêt n’est pas obligatoire',de:'Nasser Start: Der Stopp ist keine Pflicht'}):RC.pit?L({es:'Largada. Reglamento: usar dos compuestos',en:'Go. Rules: use two compounds',pt:'Largada. Regulamento: usar dois compostos',it:'Via. Regolamento: usa due mescole',fr:'C’est parti. Règlement : utilise deux gommes',de:'Los. Regel: zwei Mischungen benutzen'}):'Largada',RC.pit||CLI.dec?2200:800,true);state='race';raceT=0;updTyreSel();setTimeout(()=>{$('#lights').style.display='none';setGantry(0,false)},1100)}}
function showCtl(){const c=$('#ctl'),m=['arrows','wheel','tilt'][S.set.steer]??'arrows';c.classList.toggle('on',isTouch&&state!=='done');c.classList.toggle('auto',!!S.set.auto);c.classList.toggle('flip',S.set.hand===1);c.dataset.m=m;c.classList.toggle('man',!!RC&&manualBox());const bs=Math.min([.85,1,1.2,1.4][S.set.btn??1],(vpW/2-86)/162,!!RC&&manualBox()?(vpW-184)/368:9);/* en pantallas muy angostas, el tope deja lugar al instrumento */c.style.setProperty('--bs',bs.toFixed(3));
 $('#hud').classList.toggle('lh',S.set.hand===1);dashFit(1);
 if(m==='tilt'&&!tilt.ok){tiltEnable();setTimeout(()=>{if(!tilt.ok&&['race','countdown'].includes(state)){c.dataset.m='arrows';flash(L({es:'Sin datos de inclinación: usá las flechas',en:'No tilt data: use the arrows',pt:'Sem dados de inclinação: use as setas',it:'Nessun dato di inclinazione: usa le frecce',fr:'Pas de données d’inclinaison : utilise les flèches',de:'Keine Neigungsdaten: Nimm die Pfeile'}),2200)}},2600)}}
// tiempos estimados para quien no terminó al cortar la carrera
function raceEstimate(k){if(k.dnf)return Infinity;if(k.fin)return k.ft;return raceEstimate0(k)+penDe(k)+(RC&&tyDebe(k)?20:0)}
function raceEstimate0(k){const done=(k.prog-k.prog0)*trk.ds,avg=Math.max(5,done/Math.max(raceT,1));return raceT+(((laps+1)*trk.N-k.prog)*trk.ds)/avg}
function raceTick(dt){
 acc+=dt;let n=0;while(acc>=1/120&&n<10){if(state!=='countdown')raceT+=1/120;physicsStep(1/120);acc-=1/120;n++;if(!SIM&&state!=='countdown')rchPaso()}if(n>=10)acc=0;if(!SIM){repRec();rchMira();if(RET.pide)retTurno()}// el reloj avanza con la física: tiempos de vuelta exactos al paso de 1/120 s
 const isF=trk.T.type==='f';
 for(const k of karts){stuckTick(k,dt);k.draft=Math.max(0,k.draft-dt);const fx=Math.sin(k.h),fz=Math.cos(k.h);k.drsAv=false;
  for(const o of karts){if(o===k)continue;const dx=o.x-k.x,dz=o.z-k.z,al=dx*fx+dz*fz,sd=dx*fz-dz*fx;if(al>(isF?5:2.5)&&al<(isF?45:18)&&Math.abs(sd)<(isF?2.4:1.9)&&k.vf>(isF?30:12))k.draft=.35;
   if(k.st.drs&&!CLI.sd&&al>0&&al<Math.max(20,k.vf)&&Math.abs(sd)<8)k.drsAv=true}
  k.drsOn=k.st.drs&&k.drsAv&&state==='race'&&inDRS(k.idx)&&k.lap>=1&&!VSC.on;
  if(k.ai&&k!==player&&RC.mode!=='tt'&&RC.mode!=='prac'){const df=(k.prog-player.prog)/trk.N,d=DIF();k.rb=df>0?1-Math.min(df,.3)*d.ra:1+Math.min(-df,.3)*d.rb}
  updEngine(k,dt);pchPaso(k,dt);
  if(RC.pit&&state==='race'){const T=TYRES[k.tc],sp=Math.abs(k.vf);k.tu+=sp*dt/(trk.L*laps)*cliUso(k);k.tw=Math.min(1.5,k.tu/T.life);
   k.tt=clamp(k.tt+(k.pitPh?(.55-k.tt)*.4:sp<8?-.03:T.warm*(.3+.7*Math.min(1,sp/(k.st.vmax*.55)))*(1-k.tt))*dt,0,1);
   if(k===player&&!SIM&&k.tw>=1&&!k.tcl){k.tcl=1;flash(L({es:'Neumáticos al límite: el agarre se cae',en:'Tyres are gone: grip is dropping',pt:'Pneus no limite: a aderência cai',it:'Gomme finite: il grip cala',fr:'Pneus usés : le grip baisse',de:'Reifen am Ende: Der Grip lässt nach'}),2200,true)}
   if(k.ai&&k!==player&&!k.pitDone&&!k.pitReq&&!k.fin&&k.tw>1.06)k.pitReq=true;
   if(k.pitReq&&!k.pitPh&&!k.fin)pitArm(k)}
  if(RC.box&&state==='race'&&!k.fin&&!k.pitPh){if(k.ai&&k!==player&&dmBoxAI(k)&&!k.pitReq&&!k.dnf)k.pitReq=true;if(!RC.pit&&k.pitReq)pitArm(k)}

  if(!SIM&&((k.off&&!k.asf&&Math.abs(k.vf)>6&&rnd()<.5)||cliAgK(k)<.3&&!k.tro&&k.rue&&k.rue.lt>0&&k.lock&&rnd()<.6))/* humo: con la rueda clavada (de costado, chqFx); en una curva normal la goma no quema, y con agua tampoco */emitR(k,k.gv?0xc9b07a:k.off&&!k.asf?0x9c8a62:0xe6e6e6,isF?1.6:1)}
 if(state==='race'&&!player.fin){const i=player.idx,dot=Math.sin(player.h)*trk.tx[i]+Math.cos(player.h)*trk.tz[i];player.wrongT=dot<-.3&&Math.abs(player.vf)>2&&!player.tv?player.wrongT+dt:0;if(player.wrongT>1.2&&player.wrongT-dt<=1.2)flash('Sentido contrario',1500,true);}
 vscTick(dt);comTick(dt);pracTick();cliTick(dt);chpTick(dt);boxTick(dt);radTick(dt);
 if(state==='done'&&!GAN.on){endT-=dt;if(endT<=0){if(window.podWant&&podWant())podStart();else finishRace()}}}
let acc=0;

/* interpolación de dibujado: la física corre a 120 Hz fijos; cada cuadro se dibuja entre los dos últimos pasos
   para que el movimiento sea parejo a 60, 90 o 144 Hz (sin saltos de 1-2-3 pasos por cuadro) */
function interpOn(){if(SIM)return;const a=clamp(acc*120,0,1);for(const k of karts){if(k.x0===undefined||k.fin&&state!=='race'&&state!=='done'){k._ix=undefined;continue}
  const dx=k.x-k.x0,dz=k.z-k.z0;if(dx*dx+dz*dz>25){k._ix=undefined;continue}
  let dh=k.h-k.h0;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;
  k._sx=k.x;k._sz=k.z;k._sh=k.h;k.x=k.x0+dx*a;k.z=k.z0+dz*a;k.h=k.h0+dh*a;k._ix=k.x;k._iz=k.z;k.gaI=k.ga===undefined?0:k.ga0+(k.ga-k.ga0)*a;chqMedio(k,a)}}
function interpOff(){for(const k of karts){k.gaI=undefined;chqSin(k);if(k._ix===undefined)continue;if(k.x===k._ix&&k.z===k._iz){k.x=k._sx;k.z=k._sz;k.h=k._sh}k._ix=undefined}}
// compila de antemano todos los shaders de la escena (humo, autos, pista) durante la largada:
// evita el tirón del primer uso en plena carrera
function prewarm(){try{trk.lineMesh.geometry.userData.suelta=1;/* sus colores cambian con el auto */if(trk.pit&&trk.pit.ed)trk.pit.ed.M.geometry.userData.suelta=1;soldarTodo(scene)}catch(e){console.warn('soldar',e)}try{for(const p of puffs)p.s.visible=true;crewWarm(true);festWarm(true);R.compile(scene,cam);if(FX&&fxWanted())FX.comp.render();else if(CREW.on||FEST.grp)R.render(scene,cam)}catch(e){}for(const p of puffs)p.s.visible=p.life>0;crewWarm(false);festWarm(false)}
