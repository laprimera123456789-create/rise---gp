'use strict';
/* ================= seguir la carrera =================
   Un juego en segundo plano es lo primero que Android saca de la memoria: contestás un mensaje, volvés, y arranca de cero. Al salir (y en cada paso por la meta)
   queda anotada la carrera entera: dónde está cada auto, a qué velocidad, gomas, roturas, tiempos, sanciones y clima. En el arranque siguiente se puede seguir
   desde ahí, en pausa. No se anotan modelos ni dibujos: se arma la misma carrera de nuevo y encima se ponen los datos. */
const RET={K:'risegp.carrera',v:1,pide:0,q:null,k:null,o:null};
// de cada auto no se guarda lo que se vuelve a armar solo: modelo, medidas, ficha técnica, velocidad por punto de la pista, giro de las ruedas y suspensión dibujada
const RETN=new Set(['m','T','st','std','dmL','vt','rue','pe','id','name','short','cc','color','tm','_home','_ix','_iz','_sx','_sz','_sh','_sd']),RETH=new Set([...RETN,'hist','hn']);
const retVale=()=>!SIM&&!AUTOP&&RC&&trk&&player&&(RC.mode==='race'||RC.mode==='career')&&!RC.tut&&!RC.q;
const retNum=v=>Number.isInteger(v)?v:isFinite(v)?Math.round(v*1e6)/1e6:{$n:v!==v?0:v>0?1:-1};
function retPk(v,d,no){const t=typeof v;if(v===null||t==='string'||t==='boolean')return v;if(t==='number')return retNum(v);if(t!=='object')return undefined;
 const i=d?karts.indexOf(v):-1;if(i>=0)return{$k:i};
 if(ArrayBuffer.isView(v))return v.length<=9000?{$f:Array.from(v,x=>isFinite(x)?Math.round(x*1e4)/1e4:null)}:undefined;
 if(d>6)return undefined;if(Array.isArray(v))return v.length>500?undefined:v.map(x=>{const y=retPk(x,d+1);return y===undefined?null:y});
 const p=Object.getPrototypeOf(v);if(p!==Object.prototype&&p!==null)return undefined;
 const o={};for(const k in v){if(no&&no.has(k))continue;const y=retPk(v[k],d+1);if(y!==undefined)o[k]=y}return o}
function retPn(v,old){if(v===null||typeof v!=='object')return v;if('$n'in v)return v.$n?v.$n/0:NaN;if('$k'in v)return RET.k[v.$k]||null;
 if('$f'in v){const a=v.$f.map(x=>x===null?NaN:x);if(ArrayBuffer.isView(old)&&old.length===a.length){old.set(a);return old}return Float32Array.from(a)}
 if(Array.isArray(v))return v.map(x=>retPn(x));const o=old&&typeof old==='object'&&Object.getPrototypeOf(old)===Object.prototype?old:{};for(const k in v)o[k]=retPn(v[k],o[k]);return o}
const RETC=new Set(['u','tb','hm','cla']),RETT=new Set(['ref','ref0','cmp','gm','gsrc','rec','best','laps','cs','cv','cb']);
// en qué fecha del modo historia era: si la partida ya siguió por otro lado, lo anotado no vale
const retFecha=()=>{const c=S.car;return c?[c.season,c.round,c.ci,wkOf(c).s].join():''};
function retArma(corta){const st=state==='paused'?prevState:state;if(!retVale()||st!=='race'&&st!=='done')return null;const c=RC;
  return{v:RET.v,b:GBUILD,t:Date.now(),fe:c.mode==='career'?retFecha():'',cfg:retPk(c,0),ids:karts.map(k=>k.id),ks:karts.map(k=>retPk(k,0,corta?RETH:RETN)),raceT:retNum(raceT),laps,fl:retPk(fastLap,0),
   tr:curTrace&&curTrace.length<9000?retPk(curTrace,0):null,tm:retPk(TM,0,RETT),tl:TM.laps.map(l=>{const q={};for(const k in l)if(typeof l[k]!=='object'||k==='sec')q[k]=retPk(l[k],0);return q}),
   com:retPk(COM,0),vsc:retPk(VSC,0),cli:retPk(CLI,0,RETC),
   ver:{ti:c.ti,ci:c.ci,l:clamp(player.lap,1,laps),n:laps,p:ranking().indexOf(player)+1,fin:!!player.fin}}}
function retFoto(){RET.pide=0;RET.q=null;try{const o=retArma();if(o)SAV.pone(RET.K,JSON.stringify(o))}catch(e){errNote(e,'anotar carrera')}}
// en cada paso por la meta se anota en tres cuadros seguidos: juntos se comerían un cuadro
function retTurno(){const p=RET.pide;RET.pide=0;try{if(p===1){RET.q=retArma(1);if(RET.q)RET.pide=2}else if(p===2){RET.q=JSON.stringify(RET.q);RET.pide=3}else{SAV.pone(RET.K,RET.q);RET.q=null}}catch(e){RET.q=null;errNote(e,'anotar carrera')}}
function retSaca(){RET.o=RET.q=null;RET.pide=0;if(SAV.lee(RET.K)!==null)SAV.saca(RET.K)}
// lo anotado, si sirve: de esta versión del juego (otra puede tener otra pista u otros datos) y de la fecha en la que está el modo historia
function retLee(){try{const s=SAV.lee(RET.K);if(!s)return null;const o=JSON.parse(s);if(o.v!==RET.v||o.b!==GBUILD||!o.ver||!TRACKS[o.cfg.ti]||!CATS[o.cfg.ci]||o.cfg.mode==='career'&&(!S.car||o.fe!==retFecha()))throw 0;return o}catch(e){retSaca();return null}}
function retSigue(){const o=RET.o;if(!o)return;RET.o=null;const cfg=retPn(o.cfg);cfg._r=o;through(()=>startRace(cfg),240,420)}
// la carrera ya está armada en la grilla: cada auto vuelve a su lugar y a su estado
function retPoner(o){try{const por={};for(const k of karts)por[k.id]=k;RET.k=o.ids.map(i=>por[i]);if(RET.k.some(k=>!k)||RET.k.length!==karts.length)throw new Error('otra grilla');
  o.ks.forEach((q,i)=>{const k=RET.k[i];for(const n in q)k[n]=retPn(q[n],k[n])});
  raceT=o.raceT;laps=o.laps;fastLap=retPn(o.fl);retPn(o.tm,TM);TM.laps=o.tl.map(l=>retPn(l));if(o.tr)curTrace=retPn(o.tr);retPn(o.com,COM);retPn(o.vsc,VSC);retPn(o.cli,CLI);RC._r=undefined;
  acc=0;cdT=0;state='race';if(player.fin){state='done';endT=1.2;player.ai=player.ai||{off:0,tOff:0,skill:.8}}
  for(const k of karts){k.x0=k.x;k.z0=k.z;k.h0=k.h;k._ix=undefined;k.gaI=undefined;if(CLI.on)cliVt(k);if(RC.dmg&&!k.pitPh)dmFx(k);k.y=pisoEje(k);pesoCero(k);syncKart(k,0)}
  $('#lights').style.display='none';setGantry(0,false);vscHud();updBoxB();updTyreSel();updDmg();camH=player.h;raceCamT=5;for(let i=0;i<20;i++)updCam(.1);snapCam();repClear();updTower();
  if(state==='race')pause()}
 catch(e){errNote(e,'seguir carrera');retSaca();toMenu(false)}RET.k=null}
/* la pregunta, en el menú, una sola vez por arranque */
function retAsk(){const o=retLee();if(!o)return false;RET.o=o;const v=o.ver,T=TRACKS[v.ti],car=o.cfg.mode==='career',q=$('#retq'),t=(s,x)=>{q.querySelector(s).textContent=x};
 t('.crumb b',L({es:'Carrera sin terminar',en:'Unfinished race',pt:'Corrida inacabada',it:'Gara in sospeso',fr:'Course inachevée',de:'Offenes Rennen'}));
 t('h2',v.fin?L({es:'Cruzaste la meta',en:'You crossed the line',pt:'Você cruzou a linha',it:'Hai tagliato il traguardo',fr:'Ligne franchie',de:'Im Ziel'}):L({es:'¿Seguís la carrera?',en:'Carry on racing?',pt:'Continuar a corrida?',it:'Riprendi la gara?',fr:'Reprendre la course ?',de:'Weiterfahren?'}));
 t('.tqh p',T.n+', '+tr(CATS[v.ci].n)+'. '+(v.fin?L({es:`Llegaste ${ord(v.p)}. Falta ver el resultado y sumarlo a tu partida.`,en:`You finished ${ord(v.p)}. The result still has to be added to your save.`,pt:`Você chegou em ${ord(v.p)}. Falta somar o resultado ao seu jogo.`,it:`Sei arrivato ${ord(v.p)}. Manca aggiungere il risultato alla tua partita.`,fr:`Tu as fini ${ord(v.p)}. Il reste à ajouter le résultat à ta partie.`,de:`Du bist ${ord(v.p)} geworden. Das Ergebnis muss noch in deinen Spielstand.`})
  :L({es:`Vuelta ${v.l} de ${v.n}, ibas ${ord(v.p)}. Vuelve en pausa, así te acomodás antes de arrancar.`,en:`Lap ${v.l} of ${v.n}, you were ${ord(v.p)}. It comes back paused, so you can get ready first.`,pt:`Volta ${v.l} de ${v.n}, você estava em ${ord(v.p)}. Volta em pausa, para você se preparar antes.`,it:`Giro ${v.l} di ${v.n}, eri ${ord(v.p)}. Riparte in pausa, così ti prepari prima.`,fr:`Tour ${v.l} sur ${v.n}, tu étais ${ord(v.p)}. Elle revient en pause, le temps de te préparer.`,de:`Runde ${v.l} von ${v.n}, du warst ${ord(v.p)}. Es startet pausiert, damit du dich bereit machen kannst.`})));
 t('[data-t="si"] .tx b',v.fin?L({es:'Ver el resultado',en:'See the result',pt:'Ver o resultado',it:'Vedi il risultato',fr:'Voir le résultat',de:'Ergebnis ansehen'}):L({es:'Seguir la carrera',en:'Carry on',pt:'Continuar a corrida',it:'Riprendi la gara',fr:'Reprendre la course',de:'Weiterfahren'}));
 t('[data-t="si"] .tx small',v.fin?'':L({es:'Desde donde la dejaste',en:'From where you left it',pt:'De onde você parou',it:'Da dove l’hai lasciata',fr:'Là où tu l’as laissée',de:'Genau da, wo du warst'}));
 t('[data-t="no"] .tx b',L({es:'Descartarla',en:'Drop it',pt:'Descartar',it:'Scartala',fr:'L’abandonner',de:'Verwerfen'}));
 t('[data-t="no"] .tx small',car?L({es:'La corrés de nuevo desde la largada',en:'You race it again from the start',pt:'Você corre de novo desde a largada',it:'La corri di nuovo dalla partenza',fr:'Tu la refais depuis le départ',de:'Du fährst es noch mal ab dem Start'}):L({es:'No cambia nada de tu partida',en:'Nothing in your save changes',pt:'Nada muda no seu jogo',it:'Non cambia nulla nella tua partita',fr:'Rien ne change dans ta partie',de:'Dein Spielstand bleibt gleich'}));
 selIx.retq=0;show('retq');return true}
SCR.retq={act(e){if(e.dataset.t==='si'){snd('ok');audioInit();retSigue()}else{snd('back');retSaca();show('menu')}},back(){snd('back');show('menu')}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state!=='load'){retFoto();save()}});
addEventListener('pagehide',()=>{if(state!=='load'){retFoto();save()}});
