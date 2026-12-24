'use strict';
/* ================= bucle principal ================= */
let lastT=performance.now(),audState='',fpsAcc=0,fpsN=0,fpsLow=0,dynS=1,dynA=0,dynN=0,dynHi=0;
// resolución dinámica: mide de a 2 s; baja 10 % tras dos ventanas lentas seguidas y sube solo con mucho margen.
// cambiar el tamaño del lienzo cuesta un cuadro, así que se hace pocas veces y nunca en las curvas de los primeros segundos
// cada calidad tiene su meta: Ultra se acepta a 30-45 cuadros y nunca baja de 85 % de resolución (si se ablanda, se ve peor que Alta,
// que era justo la queja); Alta apunta a 40 y Media/Baja a 50, que pueden bajar más porque su gracia es la fluidez
/* resolución dinámica: en todas las calidades se cuida primero la fluidez (50 fps o más); Ultra y Alta bajan nitidez antes que fps */
const DYN=[{lo:50,hi:57,min:.6},{lo:51,hi:57,min:.6},{lo:54,hi:59,min:.62},{lo:54,hi:59,min:.6}];let dynW=0,vigOn=false;
let dynLo=0;function dynRes(dt){if((dynW+=dt)<1.2)return;dynA+=dt;dynN++;if(dynA<1)return;const fps=dynN/dynA;dynA=0;dynN=0;let n=dynS;const D=DYN[S.set.q]||DYN[2],c30=S.set.fps60===false,lo=c30?Math.min(27,D.lo):D.lo,hi=c30?Math.min(29,D.hi):D.hi;
 /* baja de una, en proporción a lo que falta (los píxeles van con el cuadrado de la escala); sube de a poco */
 if(dynS<D.min)n=D.min;else if(fps<lo){dynLo=0;n=Math.max(D.min,Math.round(dynS*clamp(Math.sqrt(fps/(hi+1)),.75,.96)*100)/100)}else dynLo=0;
 if(fps>hi&&dynS<1){if(++dynHi>=4){dynHi=0;n=Math.min(1,dynS+.04)}}else dynHi=0;if(n!==dynS){dynS=n;R.setPixelRatio(PR*dynS);fxResize();dynW=.4/* no medir el tirón del cambio */}}
const _cr=V(),_cf=V();
// pantallas de 120 Hz o más: en celular se dibuja un cuadro sí y otro no (60 por segundo). La física va aparte a 120 Hz,
// así que el manejo no cambia, y el teléfono gasta la mitad de batería y calienta menos (lo que más tira abajo el rendimiento al rato de jugar)
let rafN=0,rafA=0,rafHi=false,rafOdd=0,rafPrev=0;
// cuadros por segundo: se cuentan cada medio segundo en carrera. Con el ajuste Mostrar FPS se ven en pantalla;
// el promedio y el peor valor de la última carrera van en el mensaje de Enviar comentario
const FPS={a:0,n:0,cur:0,sum:0,cnt:0,min:0,el:null};
function fpsTick(dt){FPS.a+=dt;FPS.n++;if(FPS.a<.5)return;FPS.cur=FPS.n/FPS.a;FPS.a=0;FPS.n=0;if(raceT>4&&state==='race'){FPS.sum+=FPS.cur;FPS.cnt++;FPS.min=FPS.cnt===1?FPS.cur:Math.min(FPS.min,FPS.cur)}
 if(S.set.fpsv){FPS.el=FPS.el||$('#hFps');if(FPS.el){const v=Math.round(FPS.cur),tg=S.set.fps60===false?30:60;FPS.el.textContent=v+' FPS';FPS.el.className=v<tg*.5?'bad':v<tg*.75?'lo':''}}}
function fpsReset(){FPS.sum=0;FPS.cnt=0;FPS.min=0;FPS.a=0;FPS.n=0;FPS.el=FPS.el||$('#hFps');if(FPS.el){FPS.el.textContent='';FPS.el.className=''}}
function frame(now){requestAnimationFrame(frame);
 if(rafN<90){if(rafPrev){rafA+=now-rafPrev;rafN++;if(rafN===90)rafHi=isTouch&&rafA/90<9.6}rafPrev=now}
 if(rafHi&&(rafOdd^=1))return;
 const rdt=Math.max(0,now-lastT)/1000,dt=Math.min(.05,rdt);lastT=now;
 interpOff();pollPad();if(!trk||!player)return;
 const racing=['countdown','race','done','results'].includes(state);
 if(state==='countdown'){updCountdown(dt);const i=playerInput(dt);player.thr=i.thr;for(const k of karts)if(k.ai)k.thr=0}
 // en pausa se sigue dibujando la posición interpolada del último cuadro: sin esto el auto saltaba hasta un paso de física
 // adelante de la cámara (a 300 km/h, más de medio metro) y en la cabina la vista quedaba detrás del asiento
 const gs=racing?ganTime(dt):ganSale(),dw=dt*gs;/* el festejo del ganador va en cámara lenta */
 if(racing){raceTick(dw);interpOn()}else if(state==='paused'||state==='settings'&&backTo==='pause')interpOn();
 const live=state!=='paused';
 if(state==='replay')repUpdate(dt);
 for(const k of karts)syncKart(k,live?dw:0);
 if(live&&['countdown','race','done'].includes(state))for(const k of karts)vfxKart(k,dw);
 updPuffs(live?dw:0);updVfx(live?dw:0);if(state==='podium')podUpdate(dt);updCam(dt);crewUpdate(live?dw:0);festUpdate(live?dt*Math.min(1,gs+.5):0);ganUpdate(live?dt:0);if(player)cockKitTick(player.m,player,dt);
 // los cuadros por segundo se miden con el tiempo real (sin el tope de física) todo el tiempo que la HUD está a la vista
 if(['countdown','race','done'].includes(state)&&cur==='hud'){updHUD(dt);updTouchWidgets(dt);if(window.tutTick)tutTick(dt);if(!document.hidden)fpsTick(Math.min(.5,rdt))}
 // sonido según el estado
 if(AU.ac){const rp=state==='replay',mw=!racing&&!rp&&state!=='garage'&&state!=='paused';if(mw!==MUS.on)musicWant(mw);
  if(racing&&cur!=='pause'){cam.getWorldDirection(_cf);_cr.crossVectors(_cf,UP).normalize();audioFrame(dt,player,karts.filter(k=>k!==player),cam.position,_cr,_cf,state==='results'?.12:0);audState='race'}
  else if(rp&&!REP.pause){const k=karts[REP.ki]||player;cam.getWorldDirection(_cf);_cr.crossVectors(_cf,UP).normalize();audioFrame(dt,k,karts.filter(o=>o!==k),cam.position,_cr,_cf,0);audState='race'}
  else if(state==='garage'){if(audState!=='garage'){audioQuiet();audioVehicle(player.ci);audState='garage'}blip=Math.max(0,blip-dt*1.8);audioIdle(player,blip*blip)}
  else if(audState!=='quiet'){audioQuiet();audState='quiet'}}
 if(window.stuSync)stuSync();rimUpd();cockMirror();shadFreeze(dt);drawScene();renderMirror();
 // calidad adaptativa: si el teléfono no llega a 40 cuadros sostenidos, baja un escalón una sola vez
 if(racing&&(state==='race'||state==='countdown')&&!document.hidden)dynRes(dt);else dynW=0;shadCull(dt,racing&&(state==='race'||state==='countdown'));/* también en la largada, que es lo más pesado */
 {const vq=S.set.q<=1&&racing&&(state==='race'||state==='countdown');if(vq!==vigOn){vigOn=vq;document.documentElement.classList.toggle('vigon',vq)}}
 if(racing&&state==='race'){fpsAcc+=dt;fpsN++;if(fpsAcc>4){const fps=fpsN/fpsAcc;fpsAcc=0;fpsN=0;if(fps<[24,30,38][S.set.q]&&S.set.q<3&&fpsLow<1){fpsLow++;S.set.q++;save();applyQualityLive(false);flash('Calidad gráfica ajustada para más fluidez',1600)}}}}

/* ================= arranque ================= */
i18nStart();
function boot(){$('#ldp').style.width='55%';$('#ldt').textContent='Armando la pista';
 if(S.car&&S.car.round>=4)S.car.round=3;
 applyQuality();
 setTimeout(()=>{preview(homeCat(),homeTrack());state='menu';updCam(.016);snapCam();warmGPU();state='load';$('#ldp').style.width='100%';
  setTimeout(()=>{state='menu';renderMenu();requestAnimationFrame(t=>{lastT=t;frame(t);
   // el menú (y la salida de la pantalla de carga, que es opaca) recién cuando su fondo ya está dibujado: sin pantallazo de la pista que precalienta la GPU
   requestAnimationFrame(()=>requestAnimationFrame(()=>{if(state==='menu'&&(cur==='load'||!cur))show('menu')}))})},220)},40)}
(document.fonts&&document.fonts.ready?Promise.race([Promise.all([document.fonts.ready,...['700 40px','600 40px','500 20px','italic 700 40px','italic 600 20px'].map(f=>document.fonts.load(f+' '+FD).catch(()=>0))]),new Promise(r=>setTimeout(r,2500))]):Promise.resolve()).then(()=>{$('#ldp').style.width='30%';$('#ldt').textContent='Cargando autos';return Promise.race([loadGLBs(homeCat()),new Promise(r=>setTimeout(r,15000))])}).then(()=>setTimeout(boot,30));

/* ================= ganchos de prueba ================= */
// sim(ti,ci,diff,skill): corre una carrera completa sin dibujar, con el jugador manejado por la IA
if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)||/[?&]dev\b/.test(location.search))window.__apex={get state(){return state},get karts(){return karts},get trk(){return trk},get S(){return S},get player(){return player},CATS,TRACKS,
 startRace,finishRace,toMenu,openPlay,openGarage,openCareer,openSettings:()=>{backTo='menu';openSettings()},pause,careerNext,nav,
 ff(sec,auto=true){AUTOP=auto;if(auto)player.ai=player.ai||{off:0,tOff:0,skill:.96};if(state==='countdown'){cdT=.001;updCountdown(.01)}for(let i=0;i<sec*60;i++)raceTick(1/60);for(const k of karts)syncKart(k,1/60);raceCamT=5;for(let i=0;i<30;i++)updCam(.1);snapCam();AUTOP=false;if(!player.fin&&auto)player.ai=null},
 sim(ti,ci,diff=1,skill=.95,lapsN){const sd=S.set.diff;S.set.diff=diff;SIM=true;
  try{startRace({mode:'race',ci,ti,laps:lapsN||lapsFor(ci,ti),field:makeField(ci,hashS('sim'+ti+ci+diff))});state='race';raceT=0;player.ai={off:0,tOff:0,skill};
   let t=0,off=0;while(!player.fin&&t<900){raceTick(1/60);t+=1/60;if(player.off)off+=1/60;if(state==='done')state='race'}
   while(karts.some(k=>!k.fin)&&t<1200){raceTick(1/60);t+=1/60}
   const rk=karts.slice().sort((a,b)=>raceEstimate(a)-raceEstimate(b));
   return{track:TRACKS[ti].id,cat:CATS[ci].id,diff,skill,pos:rk.indexOf(player)+1,best:+player.best.toFixed(3),total:+player.ft.toFixed(2),win:+raceEstimate(rk[0]).toFixed(2),winner:rk[0].name,
    order:rk.map(k=>k.short).join(' '),lapLen:Math.round(trk.L),off:+off.toFixed(1)}}
  finally{SIM=false;S.set.diff=sd;state='menu';preview(homeCat());}}};
