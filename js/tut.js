'use strict';
/* ================= tutorial de la primera carrera =================
   Antes de la primera sesión (carrera rápida, contrarreloj, práctica, desafío o modo historia) se ofrece una práctica
   guiada en la misma pista y con el mismo auto, sin rivales: acelerar, doblar, frenar, cambiar la cámara y llegar a la
   meta. Cada paso se cumple manejando, no tocando «siguiente». El texto sale del control que se está usando (pedales y
   flechas, volante o inclinación en pantalla, teclado o joystick) y de dónde está cada control, y ese control late
   mientras dura su paso. Se ofrece una sola vez; se repite desde Ajustes › Controles. */
const TSTEPS=['gas','steer','brake','cam','lap'];
const TUT={o:null,next:null,menu:false,from:'menu',rc:null,dead:null,on:false,i:0,fin:false,okT:-1,acc:0,t:0,pt:0,sig:'',cam0:0,idx:0,cov:0,need:1,side:'',box:null,hi:null};

// ---- oferta: se muestra en lugar de largar; la respuesta queda guardada y no se vuelve a preguntar
const tutGoLabel=k=>k==='tt'?L({es:'Ir a la contrarreloj',en:'Go to the time trial',pt:'Ir para o contra o relógio'}):k==='prac'?L({es:'Ir a la práctica',en:'Go to practice',pt:'Ir para o treino'}):k==='chal'?L({es:'Ir al desafío',en:'Go to the challenge',pt:'Ir para o desafio'}):L({es:'Ir a la carrera',en:'Go to the race',pt:'Ir para a corrida'});
// devuelve true si mostró la pregunta: quien llamó no larga y run() se llama después, con la respuesta
function tutAsk(run,o){if(S.tut||typeof run!=='function')return false;TUT.next=run;TUT.o=o;TUT.menu=false;TUT.from=cur;audioInit();snd('ok');
 const b=$('#tutq [data-t="go"] .tx b');if(b)b.textContent=tutGoLabel(o.kind);selIx.tutq=0;show('tutq');return true}
SCR.tutq={act(e){const t=e.dataset.t;S.tut=1;save();if(t==='tut'){tutStart();return}const r=TUT.next;TUT.next=null;if(r)r()},
 back(){TUT.next=null;show(TUT.from&&$('#'+TUT.from)?TUT.from:'menu')}};
function tutStart(){const o=TUT.o||{};snd('ok');audioInit();TUT.dead=null;
 through(()=>startRace({mode:'prac',ci:o.ci,ti:o.ti,tod:o.tod,laps:99,dur:36000,field:[],tut:1,team:!!o.team}),240,420)}
// desde Ajustes: mismo circuito y auto que el menú; al terminar se vuelve al menú
function tutReplay(){if(backTo==='pause')return false;TUT.next=null;TUT.menu=true;TUT.o={ci:homeCat(),ti:homeTrack(),team:!!S.car,kind:'menu'};tutStart();return true}
// fin (o «Saltar»): directo a la sesión que se iba a largar, o al menú si se lo repitió desde Ajustes
function tutFinish(){if(!RC||!RC.tut||RC===TUT.dead)return;TUT.dead=RC;const r=TUT.next,menu=TUT.menu||!r;TUT.next=null;tutOff();
 if(menu){snd('back');toMenu()}else r()}
const tutOk=()=>{if(TUT.on&&TUT.fin&&cur==='hud'&&state==='race'){tutFinish();return true}return false};

// ---- tarjeta: durante los pasos, a un costado y por debajo de la torre, el espejo y los botones de arriba (así ningún cartel del
// centro la pisa) y por encima de los controles táctiles; al terminar, en el centro, con el auto frenando solo y sin controles
function tutEl(){let b=$('#tutBox');if(b&&b.parentElement){TUT.box=b;return b}const h=$('#hud');if(!h)return null;
 b=document.createElement('div');b.id='tutBox';b.setAttribute('role','status');b.setAttribute('aria-live','polite');
 b.innerHTML='<div class="tbh"><span class="tbn"></span><button type="button" class="tbs"></button></div><b class="tbt"></b><p class="tbp"></p><i class="tbb" aria-hidden="true"><i></i></i><button type="button" class="cta tbgo"></button>';
 b.querySelector('.tbs').addEventListener('click',e=>{e.stopPropagation();tutFinish()});
 b.querySelector('.tbgo').addEventListener('click',e=>{e.stopPropagation();tutFinish()});
 h.appendChild(b);TUT.box=b;return b}
function tutOff(){TUT.on=false;TUT.fin=false;TUT.side='';tutHi(null);const b=$('#tutBox');if(b){b.classList.remove('on','ok','fin','tight','tiny');b.style.width=''}const h=$('#hud');if(h)h.classList.remove('tutFin')}
function tutHi(el){if(TUT.hi&&TUT.hi!==el)TUT.hi.classList.remove('tutHi');TUT.hi=el||null;if(el)el.classList.add('tutHi')}
const tutDev=()=>pad.on?'pad':isTouch?'touch':'kb';
const tutCtl=()=>{const c=$('#ctl');return c&&c.dataset.m||'arrows'};
const tutSteerSel=()=>({arrows:'#arrows',wheel:'#wheel',tilt:'#tiltW'}[tutCtl()]||'#arrows');
// rectángulo en pantalla de un elemento visible (null si no se ve)
function tutR(s){const e=typeof s==='string'?$(s):s;if(!e)return null;const q=lrect(e);if(!(q.width>0&&q.height>0))return null;const cs=getComputedStyle(e);return cs.visibility==='hidden'||cs.display==='none'?null:q}
const tutLR=(l,en)=>en?(l?'left':'right'):PTB?(l?'esquerda':'direita'):(l?'izquierda':'derecha');
// lado de la pantalla de un control («las flechas de la izquierda»)
function tutSide(sel){const q=tutR(sel);return tutLR(!!q&&q.left+q.width/2<vpW/2,LANG==='en')}
// los dos pedales están juntos en la misma esquina: se nombran uno respecto del otro; con un solo pedal, sin lado
function tutPedal(which){const g=tutR('#pGas'),k=tutR('#pBrk');if(!g||!k)return'';const gx=g.left+g.width/2,kx=k.left+k.width/2;
 return tutLR(which==='gas'?gx<kx:kx<gx,LANG==='en')}
function tutText(st,d){
 if(st==='gas'){const sd=tutPedal('gas');return[L({es:'Acelerá',en:'Accelerate',pt:'Acelere'}),S.set.auto?L({es:'Con el acelerador automático el auto acelera solo: dejalo tomar velocidad.',en:'With auto-accelerate on, the car speeds up by itself: let it pick up speed.',pt:'Com o acelerador automático o carro acelera sozinho: deixe pegar velocidade.'})
  :d==='pad'?L({es:'Mantené apretado el gatillo derecho (RT) y tomá velocidad.',en:'Hold the right trigger (RT) and pick up speed.',pt:'Mantenha apertado o gatilho direito (RT) e ganhe velocidade.'})
  :d==='touch'?L({es:`Mantené apretado el pedal ${sd?'de la '+sd:'de acelerar'} y tomá velocidad.`,en:`Hold the ${sd?sd+' pedal':'accelerator'} and pick up speed.`,pt:`Mantenha apertado o pedal ${sd?'da '+sd:'do acelerador'} e ganhe velocidade.`})
  :L({es:'Mantené apretada la flecha ↑ o la W y tomá velocidad.',en:'Hold ↑ or W and pick up speed.',pt:'Mantenha apertada a seta ↑ ou o W e ganhe velocidade.'})]}
 if(st==='steer'){const m=tutCtl(),sd=tutSide(tutSteerSel());return[L({es:'Doblá',en:'Steer',pt:'Vire'}),
  d==='pad'?L({es:'Doblá con el stick izquierdo. Movelo de a poco: no hace falta llevarlo al tope.',en:'Steer with the left stick. Move it gradually: no need to push it all the way.',pt:'Vire com o analógico esquerdo. Mova aos poucos: não é preciso levar até o limite.'})
  :d!=='touch'?L({es:'Doblá con las flechas ← → o con A y D.',en:'Steer with ← → or A and D.',pt:'Vire com as setas ← → ou com A e D.'})
  :m==='wheel'?L({es:`Girá el volante de la ${sd} con el dedo, en círculo. Al soltarlo vuelve solo al centro.`,en:`Turn the wheel on the ${sd} with your finger, in a circle. Let go and it recentres.`,pt:`Gire o volante da ${sd} com o dedo, em círculo. Ao soltar, ele volta sozinho ao centro.`})
  :m==='tilt'?L({es:'Incliná el teléfono hacia los costados, como un volante.',en:'Tilt the phone sideways, like a steering wheel.',pt:'Incline o celular para os lados, como um volante.'})
  :L({es:`Usá las flechas de la ${sd}: un toque corrige poco y si mantenés, dobla más.`,en:`Use the arrows on the ${sd}: a tap corrects a little, holding turns more.`,pt:`Use as setas da ${sd}: um toque corrige pouco e, se segurar, vira mais.`})]}
 if(st==='brake'){const sd=tutPedal('brk');return[L({es:'Frená',en:'Brake',pt:'Freie'}),d==='pad'?L({es:'Con el auto andando, frená con el gatillo izquierdo (LT) antes de la curva.',en:'With the car moving, brake with the left trigger (LT) before the corner.',pt:'Com o carro andando, freie com o gatilho esquerdo (LT) antes da curva.'})
  :d==='touch'?L({es:`Con el auto andando, apretá el pedal ${sd?'de la '+sd:'de freno'} antes de la curva.`,en:`With the car moving, press the ${sd?sd+' pedal':'brake'} before the corner.`,pt:`Com o carro andando, aperte o pedal ${sd?'da '+sd:'do freio'} antes da curva.`})
  :L({es:'Con el auto andando, frená con ↓, S o la barra espaciadora antes de la curva.',en:'With the car moving, brake with ↓, S or the space bar before the corner.',pt:'Com o carro andando, freie com ↓, S ou a barra de espaço antes da curva.'})]}
 if(st==='cam')return[L({es:'Cambiá la cámara',en:'Change the camera',pt:'Troque a câmera'}),d==='pad'?L({es:'Apretá Y (triángulo) para cambiar la vista. La que elijas queda guardada.',en:'Press Y (triangle) to change the view. The one you pick is saved.',pt:'Aperte Y (triângulo) para trocar a vista. A que você escolher fica salva.'})
  :d==='touch'?L({es:'Tocá el botón de la cámara, arriba a la derecha. La vista que elijas queda guardada.',en:'Tap the camera button at the top right. The view you pick is saved.',pt:'Toque no botão da câmera, em cima à direita. A vista que você escolher fica salva.'})
  :L({es:'Apretá C o tocá el botón de la cámara, arriba a la derecha. La vista que elijas queda guardada.',en:'Press C or click the camera button at the top right. The view you pick is saved.',pt:'Aperte C ou toque no botão da câmera, em cima à direita. A vista que você escolher fica salva.'})];
 if(st==='lap')return[L({es:'Llegá a la meta',en:'Reach the finish line',pt:'Chegue à linha de chegada'}),L({es:'Seguí la pista hasta cruzar la línea de llegada. Si te salís, volvé al asfalto.',en:'Follow the track until you cross the finish line. If you go off, get back on the tarmac.',pt:'Siga a pista até cruzar a linha de chegada. Se sair, volte ao asfalto.'})];
 return[L({es:'¡Listo!',en:'All set!',pt:'Pronto!'}),L({es:'¿La dirección quedó dura o muy sensible? Cambiá la sensibilidad en Ajustes, en Controles. La cámara y las ayudas también se cambian en Ajustes.',en:'Steering too heavy or too sensitive? Change the sensitivity in Settings, under Controls. Camera and assists are in Settings too.',pt:'A direção ficou dura ou sensível demais? Mude a sensibilidade em Ajustes, em Controles. A câmera e as ajudas também são trocadas em Ajustes.'})]}
function tutHiEl(st,d){if(st==='cam')return d==='pad'?null:$('#camB');if(d!=='touch')return null;
 if(st==='gas')return S.set.auto?null:$('#pGas');if(st==='steer')return $(tutSteerSel());if(st==='brake')return $('#pBrk');return null}
function tutBar(p){const b=TUT.box;if(!b)return;const w=b.querySelector('.tbb');w.style.visibility=p===null?'hidden':'';if(p!==null)w.firstElementChild.style.width=(clamp(p,0,1)*100).toFixed(1)+'%'}
function tutRender(){const b=tutEl();if(!b)return;const st=TUT.fin?'fin':TSTEPS[TUT.i],d=tutDev();
 b.classList.toggle('fin',TUT.fin);b.classList.remove('ok');
 b.querySelector('.tbn').textContent=TUT.fin?L({es:'Tutorial completo',en:'Tutorial complete',pt:'Tutorial completo'}):L({es:`Paso ${TUT.i+1} de ${TSTEPS.length}`,en:`Step ${TUT.i+1} of ${TSTEPS.length}`,pt:`Passo ${TUT.i+1} de ${TSTEPS.length}`});
 const[t,p]=tutText(st,d);b.querySelector('.tbt').textContent=t;b.querySelector('.tbp').textContent=p;
 const sk=b.querySelector('.tbs');sk.textContent=L({es:'Saltar',en:'Skip',pt:'Pular'});sk.setAttribute('aria-label',L({es:'Saltar el tutorial',en:'Skip the tutorial',pt:'Pular o tutorial'}));
 b.querySelector('.tbgo').textContent=TUT.menu?L({es:'Volver al menú',en:'Back to menu',pt:'Voltar ao menu'}):tutGoLabel(TUT.o&&TUT.o.kind);
 tutBar(st==='cam'||TUT.fin?null:0);tutHi(TUT.fin?null:tutHiEl(st,d));tutPlace()}
// ubicación: debajo de todo lo de arriba (torre, espejo, botones) y por encima de los controles de abajo. Se prueba a la izquierda,
// a la derecha y en el centro, entre los controles; primero de tamaño normal, después compacta y, como último recurso, sin el texto
// largo. Se prefiere el lugar que ya tenía, para que no salte de un lado al otro entre pasos. Al terminar va al centro y el
// velocímetro se esconde, que ahí ya no hace falta
function tutPlace(){const b=TUT.box;if(!b||!b.classList.contains('on'))return;const H=vpH,W=vpW,hud=$('#hud'),z=parseFloat(getComputedStyle(hud).zoom)||1;
 hud.classList.toggle('tutFin',TUT.fin);b.classList.remove('tight','tiny');b.style.width='';
 const mw=tutR('#mirwrap'),put=(x,y)=>{b.style.left=Math.round(x/z)+'px';b.style.top=Math.round(y/z)+'px'};
 if(TUT.fin){const t0=mw?mw.bottom+10:12;let r=lrect(b);if(r.height>H-t0-8){b.classList.add('tight');r=lrect(b)}
  put((W-r.width)/2,Math.max(t0,Math.min((H-r.height)/2,H-8-r.height)));return}
 const tw=tutR('#tower'),trc=tutR('#trc'),top=Math.max(tw?tw.bottom:0,mw?mw.bottom:0,trc?trc.bottom:0)+10,w0=lrect(b).width;
 const bot=['#wheel','#arrows','#tiltW','#gbx','#bRecen','#pedals','#dash'].map(tutR).filter(q=>q&&q.bottom>top);
 const room=(x,w)=>{let l=H-8;for(const q of bot)if(q.left<x+w&&q.right>x)l=Math.min(l,q.top-8);return l-top};
 // el centro: entre lo que está abajo a la izquierda y abajo a la derecha (el velocímetro, si está en el medio, pone el límite de abajo)
 let a=14,c=W-14;for(const q of bot){if(q.right<W*.42)a=Math.max(a,q.right+12);else if(q.left>W*.58)c=Math.min(c,q.left-12)}
 const wc=Math.max(180,Math.min(w0,c-a)),cand={l:{x:tw?tw.left:14,w:w0},r:{x:(trc?trc.right:W-14)-w0,w:w0},c:{x:a+(c-a-wc)/2,w:wc}};
 const order=[TUT.side,'l','r','c'].filter((k,i,A)=>k&&A.indexOf(k)===i);
 for(const sz of['','tight','tiny'])for(const k of order){const o=cand[k];b.classList.remove('tight','tiny');if(sz)b.classList.add(sz);if(sz==='tiny')b.classList.add('tight');
  b.style.width=o.w===w0?'':Math.round(o.w/z)+'px';const h=lrect(b).height;if(h<=room(o.x,o.w)){TUT.side=k;put(o.x,top);return}}
 // nada entra: en el centro, compacta y sin el texto largo
 const o=cand.c;b.classList.add('tight','tiny');b.style.width=Math.round(o.w/z)+'px';TUT.side='c';put(o.x,top)}
addEventListener('resize',()=>{if(TUT.on)setTimeout(tutPlace,150)});
// cada paso arranca con su referencia: cámara de ese momento y distancia hasta la línea de llegada
function tutStepStart(){TUT.acc=0;TUT.t=0;TUT.okT=-1;TUT.cam0=S.set.cam;
 if(TSTEPS[TUT.i]==='lap'&&trk&&player){const N=trk.N;TUT.idx=player.idx;TUT.cov=0;let need=((N-player.idx)%N)/N;if(need<.35)need+=1;TUT.need=need}}
function tutReset(){TUT.rc=RC;TUT.on=true;TUT.i=0;TUT.fin=false;TUT.sig='';TUT.side='';const b=tutEl();if(!b)return;b.classList.add('on');tutStepStart();tutRender()}
// el tutorial terminado: el auto frena solo (sin llegar a la marcha atrás) y se van los controles táctiles, que tapaban el cartel
function tutDone(){TUT.fin=true;RC.hold=1;snd('ok');const c=$('#ctl');if(c)c.classList.remove('on');tutRender()}
// entradas del jugador sin ayudas: el freno automático y el acelerador automático no cumplen pasos por él
function tutSteer(){let s=0;if(keys.ArrowLeft||keys.KeyA||tc.l)s-=1;if(keys.ArrowRight||keys.KeyD||tc.r)s+=1;
 if(S.set.steer===1&&isTouch)s+=tc.wheel||0;if(S.set.steer===2&&tilt.ok){const v=tiltSteer();if(v!==null)s+=v}if(pad.on)s+=pad.steer||0;return s}
const tutBrk=()=>Math.max(keys.ArrowDown||keys.KeyS||keys.Space?1:0,tc.brake||0,pad.on?pad.brake||0:0);
function tutTick(dt){
 if(!RC||!RC.tut||RC===TUT.dead){if(TUT.on)tutOff();return}
 if(RC!==TUT.rc)tutReset();if(!TUT.box||!TUT.box.parentElement){TUT.box=null;tutRender();if(TUT.box)TUT.box.classList.add('on')}
 if(state!=='race'||!player||!trk)return;
 // el texto sigue al control en uso (un joystick que se conecta, otro modo de dirección elegido en la pausa)
 const sig=tutDev()+'|'+tutCtl()+'|'+(S.set.auto?1:0)+'|'+S.set.hand+'|'+S.set.btn+'|'+LANG;if(sig!==TUT.sig){if(TUT.sig)tutRender();TUT.sig=sig}
 // la ubicación se revisa seguido: el espejo, el tamaño de los controles o la rotación pueden cambiar en la pausa
 TUT.pt+=dt;if(TUT.pt>.5){TUT.pt=0;tutPlace()}
 if(TUT.fin){const c=$('#ctl');if(c&&c.classList.contains('on'))c.classList.remove('on');return}
 if(TUT.okT>=0){TUT.okT+=dt;if(TUT.okT>1.1){TUT.i++;if(TUT.i>=TSTEPS.length){tutDone();return}tutStepStart();tutRender()}return}
 TUT.t+=dt;const p=player,st=TSTEPS[TUT.i];let prog=0;
 if(st==='gas')prog=p.vf/Math.max(11,p.st.vmax*.3);
 else if(st==='steer'){if(Math.abs(tutSteer())>.3&&p.vf>3)TUT.acc+=dt;prog=TUT.acc/.8}
 else if(st==='brake'){if(tutBrk()>.5&&p.vf>3)TUT.acc+=dt;prog=TUT.acc/.35}
 else if(st==='cam')prog=S.set.cam!==TUT.cam0||TUT.t>15?1:null;
 else if(st==='lap'){const N=trk.N;let d=p.idx-TUT.idx;if(d<-N/2)d+=N;else if(d>N/2)d-=N;TUT.idx=p.idx;TUT.cov+=d/N;prog=TUT.cov/TUT.need}
 tutBar(prog);if(prog!==null&&prog>=1){TUT.okT=0;TUT.box.classList.add('ok');tutHi(null);tutBar(st==='cam'?null:1);snd('move')}}
// Enter en el teclado cierra el cartel final (el botón A del joystick llega por nav)
document.addEventListener('keydown',e=>{if((e.code==='Enter'||e.code==='NumpadEnter')&&tutOk())e.preventDefault()});
