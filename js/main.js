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
 if(fps>hi&&dynS<1){if(++dynHi>=4){dynHi=0;n=Math.min(1,dynS+.04)}}else dynHi=0;if(n!==dynS){dynS=n;resP=1;dynW=.4/* no medir el tirón del cambio */}}
/* cambiar el tamaño del lienzo lo borra: los ajustes de nitidez y de calidad se anotan y se aplican justo antes del dibujo siguiente.
   Hechos después de dibujar, cada ajuste dejaba un cuadro negro a la vista */
let resP=0,calP=0;
function resAp(){if(calP){calP=0;S.set.q=Math.min(3,S.set.q+1);save();applyQualityLive(false);flash('Calidad gráfica ajustada para más fluidez',1600)}
 if(resP){resP=0;R.setPixelRatio(PR*dynS);fxResize()}}
const _cr=V(),_cf=V();
// pantallas de 120 Hz o más: en celular se dibuja un cuadro sí y otro no (60 por segundo). La física va aparte a 120 Hz,
// así que el manejo no cambia, y el teléfono gasta la mitad de batería y calienta menos (lo que más tira abajo el rendimiento al rato de jugar)
let rafN=0,rafA=0,rafHi=false,rafOdd=0,rafPrev=0;
/* RITMO PAREJO (en el celular, en todas las calidades). La pantalla refresca cada T ms y el cuadro que no llega espera al refresco siguiente. En una de 90 Hz, dibujar
   "todo lo que dé" mezcla cuadros de 11, 22 y 33 ms: 57 de promedio pero a los saltos, y calienta el teléfono hasta que él mismo baja la velocidad.
   Acá se dibuja siempre cada N refrescos (60 Hz: 60 o 30; 90 Hz: 90, 45 o 30, y en Ultra desde 45; 120 Hz: 60, 40 o 30) con el N más chico que se sostiene.
   Si llegan tarde demasiados cuadros se prueba con menos nitidez; si eso no los mejora, el límite es el procesador y no los píxeles:
   se devuelve la nitidez y se baja el ritmo. Cada tanto, si sobra tiempo, vuelve a probar un escalón más rápido */
const RIT={T:0,m:[],c:0,ct:0,pv:0,dv:0,ult:0,it:0,n:0,l:0,t:0,esp:1.2,mal:0,bien:0,prb:0,np:0,s0:1,f0:0,inu:0,su:8,ts:99,ru:25,tr:99,sd:1,cp:0,cf:0};// cp: milisegundos de procesador por cuadro; cf: los que había cuando se bajó el ritmo
const ritBase=T=>S.set.fps60===false?Math.max(1,Math.floor(34.5/T)):T>=13||T>9.6&&S.set.q>0?1:Math.ceil((S.set.q>0?13:16)/T-.12),ritMax=T=>Math.max(ritBase(T),Math.floor(34.5/T)),ritOn=()=>isTouch&&RIT.T>0;
// al cambiar la calidad se empieza de cero, y en la app se elige la frecuencia de pantalla que mejor reparte los cuadros de esa calidad
let ritQl=-1;function ritCal(){ritQl=S.set.q;if(window.pantHz)pantHz(ritQl);if(!(RIT.T>0))return;RIT.dv=ritBase(RIT.T);RIT.esp=1;RIT.prb=RIT.bien=RIT.mal=0;RIT.inu=0;RIT.sd=1;RIT.ru=25;RIT.su=8;if(isTouch&&dynS<1){dynS=1;resP=1}}
function ritT(t){const p=RIT.T*RIT.dv;RIT.T=t;RIT.dv=p?clamp(Math.round(p/t),ritBase(t),ritMax(t)):ritBase(t);RIT.esp=.6;RIT.prb=0;RIT.c=0}
// período de la pantalla: el intervalo más corto que se repite. Uno mayor se acepta recién si insiste y no es un múltiplo (eso son cuadros perdidos)
function ritMide(now){const d=now-RIT.pv;RIT.pv=now;if(d<4||d>40)return;RIT.m.push(d);if(RIT.m.length<48)return;const a=RIT.m.sort((x,y)=>x-y),T=RIT.T;RIT.m=[];
 let t=0,n=0;for(const x of a)if(Math.abs(x-a[9])<a[9]*.25){t+=x;n++}t/=n;if(t<5.5||t>17.5)return;
 if(!T||t<T*.94)ritT(t);else if(t>T*1.06){const r=t/T;if(Math.abs(r-Math.round(r))<.07)RIT.c=0;else if(RIT.c&&Math.abs(t-RIT.ct)<t*.05){if(++RIT.c>=3)ritT(t)}else{RIT.ct=t;RIT.c=1}}else{RIT.T=T*.9+t*.1;RIT.c=0}}
function ritPasa(now){if(RIT.dv>1&&now-RIT.ult<(RIT.dv-.5)*RIT.T)return false;RIT.it=now-RIT.ult;RIT.ult=now;return true}
function ritNit(s){if(Math.abs(s-dynS)<.005)return;if(s>dynS)RIT.ts=0;else RIT.su=RIT.ts<30?Math.min(120,RIT.su*2):8;dynS=s;resP=1;RIT.esp=.5/* no medir el tirón del cambio */}
// cambia el ritmo. Si el escalón rápido duró menos de 40 s, la próxima prueba espera el doble: que no ande subiendo y bajando
function ritRit(d,s){if(d<RIT.dv)RIT.tr=0;else{if(S.set.q===0&&d===3&&RIT.T<9.6&&window.pantHz)pantHz(0,1);/* a 60 no llega: 45 parejos a 90 Hz en vez de 40 a 120 */RIT.ru=RIT.tr<40?Math.min(240,RIT.ru*2):25;RIT.cf=RIT.cp}RIT.dv=d;RIT.bien=RIT.mal=0;const u=RIT.su;ritNit(s);RIT.su=u;RIT.esp=.6}
// el procesador solo ya se lleva casi todo el tiempo del cuadro: dibujar con menos píxeles no lo ayuda
const ritCpu=()=>RIT.cp>RIT.dv*RIT.T*.78;
// hasta dónde se baja la nitidez para sostener el ritmo: en Ultra manda la imagen; en Alta, Media y Baja, la fluidez
const ritMin=()=>S.set.q>0?.62:.7;
const ritFin=()=>RIT.dv>=ritMax(RIT.T)&&(dynS<.62||RIT.inu>0);// ya no queda nada para bajar sin sacar efectos
function ritMira(dt){if(dt>.4){RIT.n=RIT.l=RIT.t=0;RIT.esp=.6;return}if((RIT.esp-=dt)>0){RIT.n=RIT.l=RIT.t=0;return}
 RIT.n++;RIT.t+=dt;if(RIT.it>(RIT.dv+.5)*RIT.T)RIT.l++;if(RIT.t<2.5)return;
 // f: parte de los cuadros que llegó tarde. tol: cuántos conviene aguantar antes de pasar al ritmo siguiente (de 60 a 30 se pierde más que de 45 a 30)
 const f=RIT.l/RIT.n,d=RIT.dv,mx=ritMax(RIT.T),pr=RIT.prb,tol=d<mx?clamp((1-d/(d+1))*1.1-.17,.12,.38):9;RIT.n=RIT.l=RIT.t=0;RIT.prb=0;RIT.inu-=2.5;RIT.tr+=2.5;RIT.ts+=2.5;
 if(pr===1&&f>Math.max(RIT.f0*.72,.06)){/* menos nitidez no ayudó. Un escalón puede ser poco: se prueba otro antes de decidir que no son los píxeles */
  if(RIT.np<(S.set.q>0?4:1)&&d<mx&&dynS>ritMin()+.01&&!ritCpu()){RIT.np++;RIT.prb=1;ritNit(Math.max(ritMin(),dynS-.1));return}
  RIT.inu=90;RIT.sd=Math.min(RIT.s0,.9);if(f>tol)ritRit(d+1,.9);else ritNit(RIT.s0);return}
 if(pr===2&&f>.1){/* no da para más nitidez */ritNit(RIT.s0);RIT.bien=0;return}
 if(pr===3&&f>tol){/* no da para más ritmo: la próxima vez, con menos nitidez */RIT.sd=Math.max(ritMin(),Math.min(RIT.sd,dynS)-.1);ritRit(d+1,.9);return}
 if(f>.1){RIT.bien=0;if(++RIT.mal<2&&f<.3)return;RIT.mal=0;const min=d<mx?ritMin():.6,cpu=ritCpu();
  if(cpu&&d>=mx){if(dynS<.895){RIT.inu=90;ritNit(.9)}return}
  if(!cpu&&RIT.inu<=0&&dynS>min+.01&&(d>=mx||f<.6||dynS>.85||S.set.q>0)){RIT.f0=f;RIT.s0=dynS;RIT.prb=1;RIT.np=f>.6?1:0;ritNit(Math.max(min,dynS-(f>.6?.2:.1)))}else if(f>tol){RIT.sd=RIT.inu>0?Math.min(dynS,.9):dynS;ritRit(d+1,.9)}return}
 RIT.mal=0;if(f>.045){RIT.bien=Math.max(0,RIT.bien-2.5);return}RIT.bien+=2.5;
 const tp=d>ritBase(RIT.T)?.9:1;
 if(dynS<tp-.005&&RIT.inu<=0&&RIT.bien>=RIT.su){RIT.bien=0;RIT.s0=dynS;RIT.prb=2;ritNit(Math.min(tp,dynS+.1))}
 /* más ritmo: si al procesador le alcanza el tiempo, y sin esperar si se alivió de golpe (el teléfono se enfrió) */
 else if(d>ritBase(RIT.T)&&dynS>=tp-.005&&RIT.cp<(d-1)*RIT.T*.95&&(RIT.bien>=RIT.ru||RIT.bien>=5&&RIT.cp<RIT.cf*.75)){ritRit(d-1,RIT.sd);RIT.prb=3}}
// cuadros por segundo: se cuentan cada medio segundo en carrera. Con el ajuste Mostrar FPS se ven en pantalla;
// el promedio y el peor valor de la última carrera van en el mensaje de Enviar comentario
const FPS={a:0,n:0,cur:0,sum:0,cnt:0,min:0,el:null};
function fpsTick(dt){FPS.a+=dt;FPS.n++;if(FPS.a<.5)return;FPS.cur=FPS.n/FPS.a;FPS.a=0;FPS.n=0;if(raceT>4&&state==='race'){FPS.sum+=FPS.cur;FPS.cnt++;FPS.min=FPS.cnt===1?FPS.cur:Math.min(FPS.min,FPS.cur)}
 if(S.set.fpsv){FPS.el=FPS.el||$('#hFps');if(FPS.el){const v=Math.round(FPS.cur),tg=S.set.fps60===false?30:ritOn()?1000/(RIT.T*ritBase(RIT.T)):60;FPS.el.textContent=v+' FPS';FPS.el.className=v<tg*.5?'bad':v<tg*.75?'lo':''}}}
function fpsReset(){FPS.sum=0;FPS.cnt=0;FPS.min=0;FPS.a=0;FPS.n=0;FPS.el=FPS.el||$('#hFps');if(FPS.el){FPS.el.textContent='';FPS.el.className=''}}
const RITE={countdown:1,race:1,done:1,results:1,paused:1,replay:1};// en el menú y el garaje se sigue dibujando a la velocidad de la pantalla
let ritQ=true;requestAnimationFrame(function m(t){if(ritQ){ritMide(t);requestAnimationFrame(m)}});// durante la carga: la pantalla se mide sin dibujar nada
function frame(now){requestAnimationFrame(frame);ritQ=false;
 if(rafN<90){if(rafPrev){rafA+=now-rafPrev;rafN++;if(rafN===90)rafHi=isTouch&&rafA/90<9.6}rafPrev=now}
 if(ritQl!==S.set.q)ritCal();ritMide(now);if(ritOn()&&RITE[state]){if(!ritPasa(now))return}else if(rafHi&&(rafOdd^=1))return;
 const rdt=Math.max(0,now-lastT)/1000,dt=Math.min(.05,rdt),cp0=performance.now();lastT=now;
 interpOff();pollPad();if(!trk||!player)return;
 const racing=['countdown','race','done','results'].includes(state);
 if(state==='countdown'){updCountdown(dt);const i=playerInput(dt);player.thr=i.thr;for(const k of karts)if(k.ai)k.thr=0}
 // en pausa se sigue dibujando la posición interpolada del último cuadro: sin esto el auto saltaba hasta un paso de física
 // adelante de la cámara (a 300 km/h, más de medio metro) y en la cabina la vista quedaba detrás del asiento
 if(state==='replay')repUpdate(dt);const gs=racing?ganTime(dt):ganSale(),dw=dt*gs*repDw();brdDt(dw,dt);/* el festejo del ganador va en cámara lenta */
 if(racing){raceTick(dw);interpOn()}else if(state==='paused'||state==='settings'&&backTo==='pause')interpOn();
 const live=state!=='paused';
 for(const k of karts)syncKart(k,live?dw:0);
 if(live&&['countdown','race','done'].includes(state))for(const k of karts){vfxKart(k,dw);hulPaso(k);chqFx(k)}else if(state==='replay'&&dw>0)for(const k of karts){vfxKart(k,dw);hulPaso(k)}
 updPuffs(live?dw:0);updVfx(live?dw:0);if(state==='podium')podUpdate(dt);updCam(dt);crewUpdate(live?dw:0);festUpdate(live?dt*Math.min(1,gs+.5):0);ganUpdate(live?dt:0);if(player)cockKitTick(player.m,player,dt);
 // los cuadros por segundo se miden con el tiempo real (sin el tope de física) todo el tiempo que la HUD está a la vista
 if(['countdown','race','done'].includes(state)&&cur==='hud'){updHUD(dt);updTouchWidgets(dt);if(window.tutTick)tutTick(dt);if(!document.hidden)fpsTick(Math.min(.5,rdt))}
 // sonido según el estado
 if(AU.ac){const rp=state==='replay',mw=!racing&&!rp&&state!=='garage'&&state!=='paused';if(mw!==MUS.on)musicWant(mw);
  if(racing&&cur!=='pause'){cam.getWorldDirection(_cf);_cr.crossVectors(_cf,UP).normalize();audioFrame(dt,player,karts.filter(k=>k!==player),cam.position,_cr,_cf,state==='results'?.12:0);audState='race'}
  else if(rp&&!REP.pause){const k=karts[REP.ki]||player;cam.getWorldDirection(_cf);_cr.crossVectors(_cf,UP).normalize();audioFrame(dt,k,karts.filter(o=>o!==k),cam.position,_cr,_cf,0);audState='race'}
  else if(state==='garage'){if(audState!=='garage'){audioQuiet();audioVehicle(player.ci);audState='garage'}blip=Math.max(0,blip-dt*1.8);audioIdle(player,blip*blip)}
  else if(audState!=='quiet'){audioQuiet();audState='quiet'}}
 if(window.stuSync)stuSync();rimUpd();shadFreeze(dt);resAp();smbPlanas(dt);hulCuadro();if(!window.griCuadro||!griCuadro(dt))drawScene();cockMirror();renderMirror();
 // calidad adaptativa: si el teléfono no llega a 40 cuadros sostenidos, baja un escalón una sola vez
 if(racing&&(state==='race'||state==='countdown')&&!document.hidden){if(ritOn())ritMira(rdt);else dynRes(dt)}else{dynW=0;RIT.esp=1.2}shadCull(dt,racing&&(state==='race'||state==='countdown'));/* también en la largada, que es lo más pesado */
 RIT.cp+=(performance.now()-cp0-RIT.cp)*.05;
 {const vq=S.set.q<=1&&racing&&(state==='race'||state==='countdown');if(vq!==vigOn){vigOn=vq;document.documentElement.classList.toggle('vigon',vq)}}
 if(racing&&state==='race'){fpsAcc+=dt;fpsN++;if(fpsAcc>4){const fps=fpsN/fpsAcc;fpsAcc=0;fpsN=0;if(fps<[24,30,38][S.set.q]&&S.set.q<3&&fpsLow<1&&(!ritOn()||ritFin())){fpsLow++;calP=1}}}}

/* ================= arranque ================= */
i18nStart();
function boot(){$('#ldp').style.width='55%';$('#ldt').textContent='Armando la pista';
 carSana(S.car);
 if(!GL2&&S.set.q===0)S.set.q=1;applyQuality();
 setTimeout(()=>{if(!glbWait(CATS[2].id))stuCalienta();preview(homeCat(),homeTrack(),homeTod());state='menu';updCam(.016);snapCam();warmGPU();stuFija();state='load';$('#ldp').style.width='100%';
  setTimeout(()=>{state='menu';renderMenu();requestAnimationFrame(t=>{lastT=t;frame(t);
   // el menú (y la salida de la pantalla de carga, que es opaca) recién cuando su fondo ya está dibujado: sin pantallazo de la pista que precalienta la GPU
   requestAnimationFrame(()=>requestAnimationFrame(()=>{if(state==='menu'&&(cur==='load'||!cur)){const l=$('#load');show('menu');if(!griPropia()){retAsk();return}
    /* la foto del auto con sus colores se saca antes de mostrar el menú */thrN++;l.classList.remove('leave');l.classList.add('tapa');griTapa(7000).then(()=>{thrN=Math.max(0,thrN-1);l.classList.replace('tapa','leave');setTimeout(()=>l.classList.remove('leave'),170);retAsk()})}}))})},220)},40)}
(document.fonts&&document.fonts.ready?Promise.race([Promise.all([document.fonts.ready,...['700 40px','600 40px','500 20px','italic 700 40px','italic 600 20px'].map(f=>document.fonts.load(f+' '+FD).catch(()=>0))]),new Promise(r=>setTimeout(r,2500))]):Promise.resolve()).then(()=>{$('#ldp').style.width='30%';$('#ldt').textContent='Cargando autos';return Promise.race([Promise.all([loadGLBs(homeCat()),loadGLB(CATS[2].id).catch(()=>0),horPide(TRACKS[homeTrack()].id)]),new Promise(r=>setTimeout(r,15000))])}).then(()=>setTimeout(boot,30));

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
