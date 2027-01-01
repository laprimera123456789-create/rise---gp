'use strict';
/* ================= navegación ================= */
let cur='load',backTo='menu';const selIx={},TJ={ya:-1e9,t:0,n:0,x:0,y:0,it:null};/* TJ: último gesto sobre una tarjeta (giro, barrido o flecha sostenida) */
const SCR={pod:window.SCRPOD};
const items=()=>$$('#'+cur+' [data-nav] .it');
/* desplaza solo el contenedor propio: el desplazamiento nativo del navegador dentro de un iframe puede mover también la página que lo aloja */
function scrollIn(el,mode){const sc=el&&el.parentElement;if(!sc)return;const hz=sc.scrollWidth>sc.clientWidth+2;
 if(hz){const a=el.offsetLeft,w=el.offsetWidth,cw=sc.clientWidth;let x=sc.scrollLeft;if(mode==='center')x=a-(cw-w)/2;else if(a<x)x=a-6;else if(a+w>x+cw)x=a+w-cw+6;sc.scrollTo({left:Math.max(0,x),behavior:'smooth'})}
 else{const a=el.offsetTop,h=el.offsetHeight,ch=sc.clientHeight;let y=sc.scrollTop;if(mode==='center')y=a-(ch-h)/2;else if(a<y)y=a-4;else if(a+h>y+ch)y=a+h-ch+4;sc.scrollTop=Math.max(0,y)}}
function moveCursor(el,instant){const list=el.parentElement,c=list&&list.querySelector('.cur');if(!c)return;if(instant)c.style.transition='none';c.style.height=el.offsetHeight+'px';c.style.transform=`translateY(${el.offsetTop}px) skewX(-12deg)`;if(instant){c.offsetHeight;c.style.transition=''}}
function select(i,quiet,wrap){const its=items();if(!its.length)return;i=wrap?(i+its.length)%its.length:clamp(i,0,its.length-1);const prev=selIx[cur],M=SOFT.mark(its[i].parentElement),A=SOFT.onCard(its[i]);selIx[cur]=i;its.forEach((e,j)=>e.classList.toggle('sel',j===i));moveCursor(its[i]);
 const l=its[i].parentElement,t=its[i].offsetTop,b=t+its[i].offsetHeight;if(t<l.scrollTop)l.scrollTop=t-4;else if(b>l.scrollTop+l.clientHeight)l.scrollTop=b-l.clientHeight+4;
 SOFT.play(M);if(prev!==i&&!quiet)snd('move');SCR[cur]?.sel?.(its[i],i);SOFT.ring(A,its[i])}
const HINTS={
 menu:[['← → ↑ ↓','Elegir'],['Enter','Entrar'],...(isTouch?[]:[['F','Pantalla completa']])],
 qmode:[['← →','Elegir'],['Enter','Entrar'],['Esc','Volver']],
 career:[['↑ ↓','Elegir'],['Enter','Confirmar'],['Esc','Volver']],
 story:[['Enter','Seguir']],
 offer:[['↑ ↓','Elegir'],['Enter','Firmar']],
 pilot:[['Q E','Categoría'],['↑ ↓','Elegir'],['← →','Cambiar'],['G','Guardar'],['Esc','Volver']],
 circ:[['← → ↑ ↓','Elegir'],['Enter','Confirmar'],['Esc','Volver']],
 play:[['↑ ↓','Opción'],['← →','Cambiar'],['G','Garaje'],['Enter','Largar'],['Esc','Volver']],
 settings:[['Q E','Categoría'],['↑ ↓','Opción'],['← →','Cambiar'],['Esc','Volver']],
 pause:[['↑ ↓','Elegir'],['Enter','Confirmar'],['Esc','Seguir']],
 tutq:[['↑ ↓','Elegir'],['Enter','Confirmar'],['Esc','Volver']],
 results:[['Enter','Seguir'],['Esc','Menú']]};
// con el telón cerrado, o con las animaciones del celu apagadas, no hay salida que mostrar: la pantalla anterior se va en el acto.
// Borrarla solo con un temporizador la dejaba dibujada encima mientras los primeros cuadros de la carrera eran lentos
const sinMov=window.matchMedia?matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};
function show(id){if(ENT.p&&!ENT.s&&!thrN)entCierra();const on=ENT.s&&!thrN,prev=$('.frame.on:not(.leave):not(.sale)');
 if(prev&&prev.id!==id){if(on){prev.classList.add('sale');prev.classList.remove('enter')}else if(thrN||sinMov.matches)prev.classList.remove('on','enter');
  else{prev.classList.add('leave');prev.classList.remove('enter');setTimeout(()=>{prev.classList.remove('leave');if(cur!==prev.id)prev.classList.remove('on')},170)}}
 cur=id;$('#lights').classList.toggle('hid',id!=='hud');const f=$('#'+id);f.classList.remove('leave','sale','onda','enter');f.classList.add('on',on?'onda':'enter');clearTimeout(f._t);f._t=setTimeout(()=>f.classList.remove('enter','onda'),1100);
 $$('#'+id+' [data-nav] .it').forEach((e,i)=>e.style.setProperty('--i',i));
 const kb=f.querySelector('.kb');if(kb&&HINTS[id])kb.innerHTML=HINTS[id].map(([k,t])=>`<span>${k.split(' ').map(x=>`<kbd>${x}</kbd>`).join('')}${t}</span>`).join('');
 $$('.cv').forEach(e=>e.textContent=money(S.coins));
 if(items().length)requestAnimationFrame(()=>{select(selIx[id]??0,true);const it=items()[selIx[id]??0];if(it)moveCursor(it,true)})}
function fadeTo(v,ms){const f=$('#fade');f.style.transitionDuration=ms+'ms';f.style.opacity=v;return new Promise(r=>setTimeout(r,ms+20))}
// mientras se cierra el telón no se toma otro toque: un doble toque largaba dos veces. Si a la carrera le faltan datos, el telón espera cerrado, con un aviso
let thrN=0;
const thrMal=e=>{console.error(e);if(window.errNote){errNote(e,'pantalla');errToast(L({es:'No se pudo abrir esa pantalla. Probá de nuevo.',en:"That screen couldn't open. Try again.",pt:'Não foi possível abrir essa tela. Tente de novo.',it:'Quella schermata non si è aperta. Riprova.',fr:'Cet écran ne s’est pas ouvert. Réessaie.',de:'Diese Seite ließ sich nicht öffnen. Versuch es noch mal.'}))}},
 thrCam=()=>{updCam(.016);snapCam();/* con el telón cerrado se dibuja una vez, solo si la pantalla que sigue muestra un auto o la pista */if(['menu','qmode','play','career','settings','story'].includes(state))return;if(window.stuWanted&&stuWanted())stuSync();if(window.warmGPU)warmGPU()},thrTapa=()=>{$('#fade').style.pointerEvents=thrN?'auto':''};
addEventListener('click',e=>{if(thrN){e.stopPropagation();e.preventDefault()}},true);
/* ---------- cambiar de pantalla ----------
   Una luz inclinada cruza la pantalla: adelante de ella se va lo que estaba y atrás aparece lo nuevo, cada pieza cuando le pasa por encima. El
   fondo se corre con ella y no se corta. La pantalla nueva se arma con la luz ya en marcha: no hay espera. Al volver, va para el otro lado */
const ENT={p:0,s:0,v:null,a:[],h:0,ms:470};
/* cuándo pasa la luz por la fracción x del ancho */
const entT=(x,s)=>{const p=clamp(((s>0?1-x:x)+.12)/1.24,0,1);let a=0,b=1;for(let i=0;i<11;i++){const m=(a+b)/2;if(m*m*(3-2*m)<p)a=m;else b=m}return a*ENT.ms};
/* las piezas de una pantalla: las tarjetas de a una y el resto por bloques */
function entPz(f){const L=[],b=(e,n)=>{const r=lrect(e);if(r.width<2||r.height<2||getComputedStyle(e).visibility==='hidden')return;
  if(n<5&&L.length<30&&!e.matches('.it,.cta,.info,table,canvas,svg')&&e.children.length&&r.width>vpW*.42&&(r.height>vpH*.24||e.matches('.top,.hints'))&&![...e.childNodes].some(c=>c.nodeType===3&&c.data.trim())){for(const c of e.children)b(c,n+1)}
  else L.push([e,clamp((r.left+r.width/2)/vpW,0,1),clamp((r.top+r.height/2)/vpH,0,1)])};for(const c of f.children)b(c,0);return L}
function entCierra(){clearTimeout(ENT.h);const e=ENT.v,c=$('#entF');ENT.p=0;ENT.v=null;if(e){e.classList.remove('sale');if(cur!==e.id)e.classList.remove('on')}
 for(const a of ENT.a)a.cancel();ENT.a=[];$('#entra').style.visibility=c.style.visibility='';c.width=c.height=1}
/* el auto o el piloto que se estaba viendo se desvanece en vez de desaparecer de golpe */
function entFoto(){const c=$('#entF'),g=R.domElement;try{drawScene();c.width=g.width;c.height=g.height;c.getContext('2d').drawImage(g,0,0)}catch(e){return}
 c.style.visibility='visible';ENT.a.push(c.animate([{opacity:1},{opacity:0}],{duration:330,delay:50,easing:'ease-in-out',fill:'both'}))}
function entPasa(go,s){const e=$('#'+cur);if(sinMov.matches||!e||!e.animate||thrN||ENT.p)return false;
 const b=$('#entra'),Q=[];ENT.p=s;ENT.v=e;ENT.a=[];if(s<0&&(cur==='pilot'||cur==='garage'))entFoto();
 for(const[q,x]of entPz(e)){const T=entT(x,s),d=clamp(T+20,110,200);ENT.a.push(q.animate([{opacity:0,translate:-26*s+'px 0'}],{duration:d,delay:Math.max(0,T+12-d),easing:'cubic-bezier(.4,0,.8,.6)',fill:'forwards'}))}
 for(let i=0;i<=20;i++){const t=i/20,p=-.12+1.24*t*t*(3-2*t);Q.push({transform:`translateX(${((s>0?1-p:p)*vpW).toFixed(1)}px) skewX(-7deg) scaleX(${s})`,opacity:Math.min(1,Math.sin(Math.PI*t)*1.7)})}
 b.style.visibility='visible';const l=b.animate(Q,{duration:ENT.ms,fill:'both'});ENT.a.push(l);
 const arma=()=>{errStep('transición desde '+e.id);ENT.s=s;try{go()}catch(x){thrMal(x)}ENT.s=0;errStepEnd();clearTimeout(ENT.h);const u=+l.currentTime||0;ENT.h=setTimeout(entCierra,Math.max(60,ENT.ms+110-u));
  if(thrN){/* hay que cargar algo: con el telón cerrado, la luz sigue pasando hasta que esté */const D=Math.max(0,ENT.ms-u),c=b.animate(Q,{duration:900,delay:D,iterations:Infinity});ENT.a.push(c);clearTimeout(ENT.h);
   const f=()=>{if(thrN){ENT.h=setTimeout(f,40);return}const t=+c.currentTime||0,k=Math.max(0,Math.ceil((t-D)/900));c.effect.updateTiming({iterations:k});ENT.h=setTimeout(entCierra,Math.max(30,D+k*900-t))};ENT.h=setTimeout(f,300);return}
  const n=$('#'+cur);if(!n||n===e)return;
  updCam(.016);snapCam();const P=entPz(n);
  for(const[q,x,y]of P)q.animate([{opacity:0,translate:32*s+'px 0',offset:0}],{duration:430,delay:Math.max(0,entT(x,s)-15+y*50-u),easing:'cubic-bezier(.16,.84,.32,1)',fill:'backwards'})};
 requestAnimationFrame(()=>requestAnimationFrame(arma));return true}
const entra=(e,go)=>{if(!entPasa(go,1))go()},entVuelve=go=>['qmode','play','pilot','settings','career','garage'].includes(cur)&&entPasa(go,-1);
const thrEsp=f=>{f.dataset.t=L({es:'Preparando la pista',en:'Preparing the track',pt:'Preparando a pista',it:'Prepariamo la pista',fr:'Préparation de la piste',de:'Strecke wird vorbereitet'});f.classList.add('esp')};
const through=(fn,a=220,b=340)=>{const f=$('#fade');thrN++;thrTapa();
 return fadeTo(1,a).then(()=>{errStep('transición desde '+cur);try{fn();thrCam()}catch(e){thrMal(e)}errStepEnd();const w=carP;
  if(!w)return;thrEsp(f);return Promise.race([w.then(thrCam).catch(thrMal),new Promise(r=>setTimeout(r,15000))])}).catch(()=>{}).then(()=>{if(state==='countdown'&&TXP.n>0)return texLlega();if(state==='menu'&&griPropia()){const e=setTimeout(()=>thrEsp(f),350);return griTapa(5000).then(()=>clearTimeout(e))}})
 .then(()=>{f.classList.remove('esp');thrN=Math.max(0,thrN-1);thrTapa();return fadeTo(0,b)})};
// tocar una opción la muestra (su información, el auto con esa pintura); lo que tiene consecuencias (firmar con un equipo,
// instalar una mejora, largar la fecha) va en su botón. Tocar otra vez la opción ya elegida la ejecuta solo donde no cuesta nada;
// donde sí cuesta, el botón late para mostrar dónde está la acción. Un doble toque rápido no cuenta como segundo toque
const CHEV='<svg viewBox="0 0 12 20"><path d="M2.5 2.5l7.5 7.5-7.5 7.5" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
let tapAt=0;
function ctaNudge(b){if(!b||b.disabled||!b.getClientRects().length){snd('deny');return}snd('move');b.classList.remove('nudge');void b.offsetWidth;b.classList.add('nudge')}
document.addEventListener('click',e=>{if(performance.now()-TJ.ya<320)return;const tr=e.target.closest('[data-d]');const it=e.target.closest('.it');if(!it)return;const f=it.closest('.frame');if(!f||f.id!==cur)return;const its=items(),i=its.indexOf(it);if(i<0)return;
 audioInit();const op=e.target.closest('[data-o]');if(op&&SCR[cur]?.pick){select(i,true);SCR[cur].pick(it,+op.dataset.o);return}
 if(tr&&SCR[cur]?.lr){select(i,true);SCR[cur].lr(it,+tr.dataset.d);return}
 const sc=SCR[cur],now=performance.now();
 if(sc?.clickSel&&selIx[cur]!==i){select(i);tapAt=now;return}
 if(sc?.clickSel&&now-tapAt<450)return;
 if(sc?.tapSel?.(it)){select(i,true);ctaNudge(sc.cta?.(it));return}
 select(i,true);sc?.act?.(it,i)});
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const it=e.target.closest('.it');if(!it||SCR[cur]?.clickSel)return;const f=it.closest('.frame');if(!f||f.id!==cur)return;const i=items().indexOf(it);if(i>=0&&i!==selIx[cur])select(i)});
// girar el auto arrastrando sobre el espacio libre (nunca desde listas, paneles ni botones). En el garaje con un auto
// elegido gira la plataforma; en el menú, el modo historia y los ajustes, la cámara alrededor del auto
document.addEventListener('pointerdown',e=>{if(ORB.id!==null||e.button>0||!e.isPrimary)return;const t=e.target,c=t&&t.classList;
 if(!(t===document.body||t.id==='gl'||c&&(c.contains('frame')||c.contains('main')||c.contains('tjc')||c.contains('tjH'))))return;const f=t.closest&&t.closest('.frame');if(f&&f.id!==cur)return;
 const tg=state==='garage'&&HG.on?(!HG.ov&&!HG.tr?'yaw':null):state!=='menu'&&orbState()?'orbit':null;if(!tg)return;
 ORB.id=e.pointerId;ORB.x=lpt(e).x;ORB.t=performance.now();ORB.v=0;ORB.idle=0;ORB.tgt=tg;ORB.dist=0});
document.addEventListener('pointermove',e=>{if(e.pointerId!==ORB.id)return;const now=performance.now(),dtm=Math.max(8,now-ORB.t)/1000,lx=lpt(e).x,d=(lx-ORB.x)*clamp(6.5/vpW,.0045,.011);
 ORB.dist+=Math.abs(lx-ORB.x);ORB.x=lx;ORB.t=now;if(ORB.tgt==='yaw')HG.yaw+=d;else orbit+=d;ORB.v=ORB.v*.5+d/dtm*.5});
const orbEnd=e=>{if(e.pointerId!==ORB.id)return;if(performance.now()-ORB.t>90)ORB.v=0;ORB.v=clamp(ORB.v,-7,7);ORB.id=null;ORB.idle=0;if(ORB.dist>10)TJ.ya=performance.now();
 if(!S.set.spun&&ORB.dist>40){S.set.spun=1;save();document.documentElement.classList.add('spun')}};
document.addEventListener('pointerup',orbEnd);document.addEventListener('pointercancel',orbEnd);
$$('[data-back]').forEach(b=>b.onclick=()=>{snd('back');SCR[cur]?.back?.()});
const tri=d=>`<svg data-d="${d}" width="22" height="22" viewBox="0 0 22 22" style="padding:5px;margin:-5px"><path d="${d<0?'M15 4 6 11l9 7z':'M7 4l9 7-9 7z'}" fill="currentColor"/></svg>`;
const cyc=t=>tri(-1)+'<b style="font-weight:600;min-width:4.5em;text-align:center">'+t+'</b>'+tri(1);
// selector segmentado: cada opción se toca directo; con teclado ← → la recorre
const seg=(opts,v,cls='')=>`<span class="seg ${cls}">${opts.map((o,i)=>Array.isArray(o)?`<i data-o="${i}" class="${i===v?'on':''}" aria-label="${o[0]}"><b class="fl">${o[0]}</b><b class="sh">${o[1]}</b></i>`:`<i data-o="${i}" class="${i===v?'on':''}">${o}</i>`).join('')}</span>`;
// íconos de la hora del día para pantallas angostas
const AUTO_='Auto\u200b';// el espacio de ancho cero evita que el diccionario lo tome por el auto (Car)
const TODI=[`<b class="ta">${AUTO_}</b>`,'<svg viewBox="0 0 24 16" width="22" height="15"><path d="M2 13h20M6 13a6 6 0 0 1 12 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 2v2.5M4.5 5.5l1.6 1.6M19.5 5.5l-1.6 1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>','<svg viewBox="0 0 24 16" width="22" height="15"><circle cx="12" cy="8" r="3.6" fill="currentColor"/><path d="M12 .8v2M12 13.2v2M4.8 8h2M17.2 8h2M6.9 2.9l1.4 1.4M15.7 11.7l1.4 1.4M6.9 13.1l1.4-1.4M15.7 4.3l1.4-1.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>','<svg viewBox="0 0 24 16" width="22" height="15"><path d="M2 13h20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M7 13a5 5 0 0 1 10 0z" fill="currentColor"/><path d="M4 9.5h3M17 9.5h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>','<svg viewBox="0 0 24 16" width="22" height="15"><path d="M14.5 2.2a6.2 6.2 0 1 0 5.6 9.3A5 5 0 0 1 14.5 2.2z" fill="currentColor"/></svg>'];
// escala de 0 a 10: tocar la barra más alta encendida la apaga
const lvl=v=>`<span class="lvl">${[1,2,3,4,5,6,7,8,9,10].map(i=>`<i data-o="${i===v?i-1:i}" class="${i<=v?'on':''}"></i>`).join('')}<b>${v}</b></span>`;
const swl=(P,v)=>`<span class="swl">${P.map((p,i)=>`<i data-o="${i}" class="${i===v?'on':''}" style="background:${hexs(p[0])}" title="${p[1]}"></i>`).join('')}</span>`;
// navegación con flechas por posición en pantalla, para pantallas en grilla
function spatial(cmd){const its=items(),i=selIx[cur]??0,a=its[i];if(!a)return;const r=lrect(a),cx=r.left+r.width/2,cy=r.top+r.height/2;let best=-1,bs=1e9;
 its.forEach((e,j)=>{if(j===i)return;const q=lrect(e),dx=q.left+q.width/2-cx,dy=q.top+q.height/2-cy;
  const[p,o]=cmd==='left'?[-dx,dy]:cmd==='right'?[dx,dy]:cmd==='up'?[-dy,dx]:[dy,dx];if(p<=6)return;const sc=p+Math.abs(o)*2.4;if(sc<bs){bs=sc;best=j}});
 if(best>=0)select(best)}
const resel=()=>{const its=items(),i=selIx[cur]??0;its.forEach((e,j)=>e.classList.toggle('sel',j===i))};
const lockI='<svg width="14" height="16" viewBox="0 0 14 16" aria-label="Bloqueada"><rect x="1" y="7" width="12" height="9" fill="currentColor"/><path d="M3.5 7V5a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
function countTo(el,a,b){if(!el)return;const t0=performance.now(),d=620;const f=t=>{const p=Math.min(1,(t-t0)/d),e=1-(1-p)**3;el.textContent=money(a+(b-a)*e);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
const dl=rows=>`<dl class="swap">${rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const kmh=v=>S.set.unit?Math.round(v*2.237)+' mph':Math.round(v*3.6)+' km/h';

/* ================= escenario de fondo ================= */
const typeTracks=type=>TRACKS.filter(T=>T.type===type).map(T=>T.i);
// vueltas según el circuito: se apunta a una duración por categoría (más larga cuanto más alta, como en la realidad)
// usando el tiempo de vuelta de referencia; en la Fórmula Mundial siempre alcanzan para una parada
const RACEMIN={cad:4.5,jun:5,sen:5.5,f4:6,freg:6.5,f3:7,f2:7.5,fm:8};
function lapsFor(ci,ti){const C2=CATS[ci],T=TRACKS[ti],ln=S.set.len,r=T&&refT(T.id,C2.id)||(C2.type==='kart'?60:100),
 tgt=RACEMIN[C2.id]*60*[.5,1,2][ln],mn=[2,3,4][ln]+(C2.pit?1:0);return clamp(Math.round(tgt/(r*1.07)),mn,C2.type==='kart'?20:15)}
// hay que armar la pista de nuevo: cambió el circuito, la hora o la calidad, o recién llegaron los datos de su entorno
const trkMal=(ti,tod)=>!trk||trk.ti!==ti||(tod!==undefined&&trk.tod!==tod)||trk.qk!==trkQK()||(!SIM&&!trk.hz&&horListo(TRACKS[ti].id));
// si el entorno del circuito todavía no se leyó, el menú sigue con la pista anterior (no se ve) y se arma una sola vez, completa
function ensureTrack(ti,tod){if(trk&&horFalta(TRACKS[ti].id)&&TRACKS[trk.ti].type===TRACKS[ti].type)return;if(trkMal(ti,tod))buildTrack(ti,tod??(trk&&trk.ti===ti?trk.tod:undefined))}
const qsTod=ti=>S.qs.tod>=0?S.qs.tod:todOf(TRACKS[ti]);
const carTod=c=>(c.tods||[])[c.round]??todOf(TRACKS[c.tracks[c.round]]);
// auto en exhibición: el del jugador para la categoría dada, en la grilla de la pista dada
function preview(ci,ti,tod,team){const gid=CATS[ci].id;if(glbWait(gid))loadGLB(gid).then(()=>{if(GLB[gid]&&RC&&RC.mode==='preview'&&RC.ci===ci)preview(ci,ti,tod,team)});if(ti===undefined)ti=trk&&TRACKS[trk.ti].type===CATS[ci].type?trk.ti:typeTracks(CATS[ci].type)[0];if(horFalta(TRACKS[ti].id))horPide(TRACKS[ti].id).then(()=>{if(RC&&RC.mode==='preview'&&RC.ci===ci&&RC.ti===ti)preview(ci,ti,tod,team)});ensureTrack(ti,tod);clearKarts();RC={mode:'preview',ci,ti};laps=3;
 const tm=team?(team.c1!==undefined?team:teamOf(ci)):null;player=stuArma(()=>addKart(0,{ci,c1:tm?tm.c1:PAINT[S.color][0],c2:tm?tm.c2:DETC[S.det][0],num:String((PILD||S.pilot).num||17),seed:7+S.color*8+S.det,st:catStats(ci,team?upsOf(ci):upsQ(ci)),n:'Vos',sh:'Vos',id:'me',ai:null}));player.h=0;player.m.g.rotation.y=0;
 if(trk.lineMesh)trk.lineMesh.visible=false;setGantry(0,false);if(AU.ac)audioVehicle(ci)}
const homeCat=()=>S.car?S.car.ci:0;
/* la pista de la tarjeta de Modo historia: la de la próxima fecha, a su hora. Sin historia empezada, un circuito de karting */
const homeTrack=()=>S.car?S.car.tracks[Math.min(S.car.round,S.car.tracks.length-1)]:TRACKS[S.qs.tr].type===CATS[0].type?S.qs.tr:typeTracks(CATS[0].type)[0];
const homeTod=()=>{const c=S.car,t=c&&c.tods?c.tods[Math.min(c.round,c.tracks.length-1)]:undefined;return t??todOf(TRACKS[homeTrack()])};
function calm(){$('#ctl').classList.remove('on');$('#lights').style.display='none';$('#msg').className='';$('#hud').classList.remove('enter')}

/* ================= menú principal ================= */
// lista vertical: historia, carrera rápida, piloto y ajustes. Un toque entra (son destinos, no opciones con vista previa)
let tileBusy=false;
SCR.menu={move(k){spatial(k)},act(e){if(tileBusy)return;tileBusy=true;audioInit();snd('ok');const g=e.dataset.go;
  const go=()=>{if(g==='career')openCareer(true);else if(g==='race')openQMode();else if(g==='garage'){backTo='home';openGarage()}else if(g==='pilot')openPilot();else{backTo='menu';openSettings()}};
  errStep('menú '+(g||''));try{entra(e,go)}catch(err){console.error(err);if(window.errNote){errNote(err,'menú');errToast(L({es:'No se pudo abrir esa pantalla. Probá de nuevo.',en:"That screen couldn't open. Try again.",pt:'Não foi possível abrir essa tela. Tente de novo.',it:'Quella schermata non si è aperta. Riprova.',fr:'Cet écran ne s’est pas ouvert. Réessaie.',de:'Diese Seite ließ sich nicht öffnen. Versuch es noch mal.'}))}}errStepEnd();
  setTimeout(()=>{tileBusy=false},280)}};
const tjCabe=e=>{if(!e)return;e.style.fontSize='';let f=parseFloat(getComputedStyle(e).fontSize),n=0;while(n++<18&&e.clientWidth&&e.scrollWidth>e.clientWidth+1)e.style.fontSize=(f-=.9)+'px'};
/* al girar la pantalla los títulos se vuelven a medir */
function tjAjusta(){$$(`#${cur} .tj .tjt b,#${cur} .tjm .nm>b`).forEach(tjCabe)}
function renderMenu(){const c=S.car,ci=homeCat(),s=c?c.season:0,fin=c&&c.round>=c.tracks.length,r=c?c.round+1:0,n=c?c.tracks.length:0,pi=c&&!fin?TRACKS[c.tracks[c.round]].n:'',nc=CATS.length,nt=TRACKS.length,nm=`${S.pilot.num}`;
 $('#mHb').textContent=CATS[ci].n;{const e=$('#mHv'),id=c?TRACKS[homeTrack()].id:'laconca',u=`img/h_${CATS[ci].id}_${id}.webp`;if(e&&e.dataset.u!==u){e.dataset.u=u;e.onerror=()=>{e.onerror=null;e.src=`img/v_${id}.webp`};e.src=u}}
 const sub={career:!c?L({es:'Arrancás acá y llegás hasta la Fórmula Mundial',en:'You start here and climb to World Formula',pt:'Você começa aqui e sobe até a Fórmula Mundial',it:'Parti da qui e arrivi fino alla Formula Mondiale',fr:'Tu commences ici, jusqu’à la Formule Mondiale',de:'Hier startest du, das Ziel ist die Formel Welt'}):fin?L({es:`Temporada ${s} terminada`,en:`Season ${s} complete`,pt:`Temporada ${s} encerrada`,it:`Stagione ${s} completata`,fr:`Saison ${s} terminée`,de:`Saison ${s} beendet`}):L({es:`Temporada ${s}, fecha ${r} de ${n}: ${pi}`,en:`Season ${s}, round ${r} of ${n}: ${pi}`,pt:`Temporada ${s}, etapa ${r} de ${n}: ${pi}`,it:`Stagione ${s}, tappa ${r} di ${n}: ${pi}`,fr:`Saison ${s}, manche ${r} sur ${n} : ${pi}`,de:`Saison ${s}, Lauf ${r} von ${n}: ${pi}`}),
  race:L({es:`${nc} categorías, ${nt} circuitos`,en:`${nc} categories, ${nt} tracks`,pt:`${nc} categorias, ${nt} circuitos`,it:`${nc} categorie, ${nt} circuiti`,fr:`${nc} catégories, ${nt} circuits`,de:`${nc} Kategorien, ${nt} Strecken`}),
  garage:L({es:'Mejoras y pintura de tus autos',en:'Upgrades and paint for your cars',pt:'Melhorias e pintura dos seus carros',it:'Migliorie e colori delle tue macchine',fr:'Améliorations et peinture de tes voitures',de:'Upgrades und Lackierung für deine Autos'}),settings:'Controles, cámara, sonido y gráficos'};
 for(const k in sub){const e=$('#ts_'+k);if(e)e.textContent=sub[k]}document.documentElement.classList.toggle('spun',!!S.set.spun);
 /* como en las gráficas de TV: inicial y apellido, así entra */
 {const f=String(S.pilot.fn||'').trim(),l=String(S.pilot.ln||'').trim(),q=f&&l?f[0]+'. '+l:tr(pilName());$('#mPilN').textContent=nm;$('#ts_pilot').innerHTML=(S.pilot.cc?flagEl(S.pilot.cc):'')+esc(q)}
 $('#mHe').innerHTML=CATS.map((x,i)=>`<i class="${i<ci?'ya':i===ci?'on':''}"></i>`).join('');
 $('#mHc').textContent=c?L({es:'Continuar',en:'Continue',pt:'Continuar',it:'Continua',fr:'Continuer',de:'Weiter'}):L({es:'Empezar',en:'Start',pt:'Começar',it:'Inizia',fr:'Commencer',de:'Starten'});
 requestAnimationFrame(()=>{tjCabe($('#mHb'));$$('#menu .tjG .tjt b').forEach(tjCabe)});PFT.t=setTimeout(pilRetrato,350)}
// carrera rápida: primero contra quién. Contra la IA es la carrera rápida de siempre; con amigos todavía no está
SCR.qmode={move(k){spatial(k)},act(e){const q=e.dataset.q;audioInit();
  if(q!=='ai'){snd('deny');const t=e.querySelector('.ptag');if(t){t.classList.remove('bump');void t.offsetWidth;t.classList.add('bump')}
   errToast(L({es:'Próximamente: jugar con amigos llega en una próxima actualización.',en:'Coming soon: playing with friends arrives in a future update.',pt:'Em breve: jogar com amigos chega em uma próxima atualização.',it:'In arrivo: giocare con gli amici arriverà in un prossimo aggiornamento.',fr:'Bientôt : jouer avec des amis arrivera dans une prochaine mise à jour.',de:'Demnächst: Mit Freunden spielen kommt in einem künftigen Update.'}));return}
  if(tileBusy)return;tileBusy=true;snd('ok');S.qs.mode='race';save();
  errStep('carrera rápida');try{entra(e,openPlay)}catch(err){console.error(err);if(window.errNote){errNote(err,'carrera rápida');errToast(L({es:'No se pudo abrir esa pantalla. Probá de nuevo.',en:"That screen couldn't open. Try again.",pt:'Não foi possível abrir essa tela. Tente de novo.',it:'Quella schermata non si è aperta. Riprova.',fr:'Cet écran ne s’est pas ouvert. Réessaie.',de:'Diese Seite ließ sich nicht öffnen. Versuch es noch mal.'}))}}errStepEnd();
  setTimeout(()=>{tileBusy=false},280)},
 back(){toMenu()}};
// desde el menú el escenario ya está armado (mismo auto, misma toma): cambia solo la lista. Desde la pista se vuelve con fundido
function openQMode(fade){audioInit();backTo='menu';const go=()=>{if(fade)preview(homeCat(),homeTrack());state='qmode';show('qmode')};
 if(fade)through(go);else go()}
function toMenu(fade=true){audioInit();calm();backTo='menu';carTk++;carP=null;
 const go=()=>{preview(homeCat(),homeTrack(),homeTod());state='menu';renderMenu();show('menu')};
 if(fade){/* si cambió la fecha hay que armar otra pista: con el telón, y la luz sigue pasando hasta que esté */const t=()=>through(go);if(!entVuelve(trkMal(homeTrack(),homeTod())?t:go))t()}else{go();updCam(.016);snapCam()}}

/* ================= modo historia ================= */
const ELENA=['Elena Ruiz','Jefa de equipo'];
function makeField(ci,seed,nr){const r=rng(seed),F=CATS[ci].type!=='kart',cols=RCOL.slice().sort(()=>r()-.5),used=new Set([1,S.pilot.num]),names=new Set([NEM.n]),shs=new Set([NEM.sh,S.pilot.ln]),teams=TEAMS.filter(t=>t!==NEM.team).sort(()=>r()-.5);
 const num=()=>{let n;do n=2+Math.floor(r()*97);while(used.has(n));used.add(n);return n};
 const f=[{n:NEM.n,sh:NEM.sh,cc:NEM.cc,team:NEM.team,c1:NEM.col,c2:NEM.col2,sk:NEM.sk,lv:NEM.lv,num:1,nem:true}],N=window.FIELD_N||nr||fieldN(ci);
 // en fórmula los compañeros de equipo comparten pintura, como en la realidad
 while(f.length<N){const cc=NCC[Math.floor(r()*NCC.length)],[fn,ln]=NAMES[cc],a=fn[Math.floor(r()*fn.length)],b=ln[Math.floor(r()*ln.length)],n=a+' '+b;if(names.has(n)||shs.has(b))continue;names.add(n);shs.add(b);
  const ti=f.length-1,t=F?ti>>1:ti,c=cols[t%cols.length];f.push({n,sh:b,cc,team:teams[t%teams.length],c1:c[0],c2:c[1],sk:.888+r()*.06,lv:r()*1.4,num:num()})}return f}
function newSeason(ci,season){const seed=hashS('t'+ci+'s'+season+'x'+(Date.now()&4095)),cal=SEASON[CATS[ci].id].r.filter(r=>TRI[r[0]]!==undefined);
 const keep=S.car&&S.car.ci===ci?S.car.field.slice(0,fieldN(ci)):null,tr=cal.map(r=>TRI[r[0]]);
 // hora real de cada fecha: las nocturnas de noche y el resto de día; el Mundial de karting cierra el año con luz de tarde
 const tods=tr.map(ti=>todOf(TRACKS[ti]));
 S.car={ci,season,round:0,tracks:tr,tods,dates:cal.map(r=>r[1]),flags:cal.map(r=>r[2]||{}),field:keep||makeField(ci,seed),pts:{},hist:S.car?S.car.hist:[],last:null,wk:null};S.maxCat=Math.max(S.maxCat,ci);save()}
function standings(){const c=S.car;fieldFit(c);const rows=[{n:'Vos',sh:'Vos',me:true,c1:PAINT[S.color][0]},...c.field.map(f=>({n:f.n,sh:f.sh,nem:f.nem,c1:f.c1}))];rows.forEach(r=>r.p=c.pts[r.n]||0);
 return rows.sort((a,b)=>b.p-a.p||(a.me?-1:b.me?1:0))}
const INTRO={
 cad:L({es:`Kart Cadete: motor de 60 cc, unos 10 CV y más de 100 km/h de punta. Acá se aprende a no levantar el pie en las curvas rápidas. El campeonato sigue el calendario real de la Super Master Series y los tres primeros pasan a Junior. Ojo con ${NEM.n}, el número 1: ganó el año pasado.`,en:`Cadet Kart: 60 cc engine, about 10 hp and over 100 km/h flat out. This is where you learn to keep your foot down through the fast corners. The championship follows the real Super Master Series calendar, and the top three move up to Junior. Watch out for ${NEM.n}, the number 1: last year's winner.`,pt:`Kart Cadete: motor de 60 cc, cerca de 10 cv e mais de 100 km/h de máxima. Aqui se aprende a não tirar o pé nas curvas rápidas. O campeonato segue o calendário real da Super Master Series e os três primeiros passam para o Júnior. Cuidado com ${NEM.n}, o número 1: venceu no ano passado.`,it:`Kart Cadet: motore da 60 cc, circa 10 CV e oltre 100 km/h di punta. Qui impari a tenere giù il piede nelle curve veloci. Il campionato segue il calendario vero della Super Master Series e i primi tre salgono in Junior. Occhio a ${NEM.n}, il numero 1: ha vinto l’anno scorso.`,fr:`Kart Cadet : moteur de 60 cc, environ 10 ch et plus de 100 km/h en pointe. C’est ici que tu apprends à garder le pied dedans dans les virages rapides. Le championnat suit le vrai calendrier de la Super Master Series et les trois premiers montent en Junior. Méfie-toi de ${NEM.n}, le numéro 1 : le vainqueur de l’an dernier.`,de:`Cadet-Kart: 60-cm³-Motor, etwa 10 PS und über 100 km/h Spitze. Hier lernst du, in schnellen Kurven auf dem Gas zu bleiben. Die Meisterschaft folgt dem echten Kalender der Super Master Series, und die ersten drei steigen in die Junior auf. Achte auf ${NEM.n}, die Nummer 1: Sieg im letzten Jahr.`}),
 jun:L({es:`Kart Junior: 125 cc y más del doble de potencia que en Cadete. Llegás más rápido a todas las curvas, así que los frenados se adelantan un poco. ${NEM.n} también subió, así que lo vas a tener al lado otra vez.`,en:`Junior Kart: 125 cc and more than twice the power of a Cadet. You reach every corner faster, so each braking point comes a little earlier. ${NEM.n} moved up too, so you'll be side by side again.`,pt:`Kart Júnior: 125 cc e mais que o dobro da potência do Cadete. Você chega mais rápido a todas as curvas, então as frenagens começam um pouco antes. ${NEM.n} também subiu, então vocês vão se encontrar de novo.`,it:`Kart Junior: 125 cc e più del doppio della potenza della Cadet. Arrivi più forte a ogni curva, quindi ogni punto di frenata arriva un po' prima. Anche ${NEM.n} è salito di categoria: sarete di nuovo fianco a fianco.`,fr:`Kart Junior : 125 cc et plus du double de la puissance d’un Cadet. Tu arrives plus vite à chaque virage, donc chaque freinage vient un peu plus tôt. ${NEM.n} est monté aussi : vous serez de nouveau côte à côte.`,de:`Junior-Kart: 125 cm³ und mehr als doppelt so viel Leistung wie im Cadet. Du kommst schneller an jede Kurve, also liegt jeder Bremspunkt etwas früher. ${NEM.n} ist auch aufgestiegen: Ihr fahrt wieder Seite an Seite.`}),
 sen:L({es:`Kart Senior es el último escalón del karting: 32 CV y frenos más fuertes. El top 3 de este campeonato tiene lugar en Fórmula 4.`,en:`Senior Kart is the last step in karting: 32 hp and stronger brakes. The top 3 of this championship get a seat in Formula 4.`,pt:`Kart Sênior é o último degrau do kart: 32 cv e freios mais fortes. O top 3 deste campeonato tem vaga na Fórmula 4.`,it:'Kart Senior è l’ultimo gradino del karting: 32 CV e freni più potenti. I primi 3 di questo campionato hanno un posto in Formula 4.',fr:'Le Kart Senior est la dernière marche du karting : 32 ch et des freins plus puissants. Les 3 premiers de ce championnat ont une place en Formule 4.',de:'Das Senior-Kart ist die letzte Stufe im Kartsport: 32 PS und stärkere Bremsen. Die ersten 3 dieser Meisterschaft bekommen einen Platz in der Formel 4.'}),
 f4:L({es:`Primer auto con caja: seis marchas que se cambian solas, 180 CV y 240 km/h. Pesa el triple que un kart y casi no tiene apoyo aerodinámico, así que frená antes y en línea recta.`,en:`Your first car with a gearbox: six gears that shift by themselves, 180 hp and 240 km/h. It weighs three times as much as a kart and has almost no downforce, so brake earlier and in a straight line.`,pt:`Primeiro carro com câmbio: seis marchas que trocam sozinhas, 180 cv e 240 km/h. Pesa o triplo de um kart e quase não tem pressão aerodinâmica, então freie antes e em linha reta.`,it:'La tua prima macchina con il cambio: sei marce che salgono da sole, 180 CV e 240 km/h. Pesa tre volte un kart e non ha quasi carico aerodinamico: frena prima e a ruote dritte.',fr:'Ta première voiture avec une boîte : six rapports qui passent tout seuls, 180 ch et 240 km/h. Elle pèse trois fois un kart et n’a presque pas d’appui : freine plus tôt et en ligne droite.',de:'Dein erstes Auto mit Getriebe: sechs Gänge, die von selbst schalten, 180 PS und 240 km/h. Es wiegt dreimal so viel wie ein Kart und hat kaum Abtrieb: Brems früher und geradeaus.'}),
 freg:L({es:`Fórmula Regional: 270 CV y bastante más apoyo aerodinámico. Cuanto más rápido vas, más se pega el auto al piso: las curvas rápidas se toman más fuerte de lo que parece.`,en:`Formula Regional: 270 hp and a lot more downforce. The faster you go, the harder the car sticks to the ground: fast corners can be taken harder than they look.`,pt:`Fórmula Regional: 270 cv e bem mais pressão aerodinâmica. Quanto mais rápido você vai, mais o carro gruda no chão: as curvas rápidas são feitas mais forte do que parece.`,it:'Formula Regional: 270 CV e molto più carico. Più vai forte, più la macchina si incolla a terra: le curve veloci si fanno più forte di quanto sembri.',fr:'Formule Régionale : 270 ch et beaucoup plus d’appui. Plus tu vas vite, plus la voiture colle au sol : les virages rapides passent plus fort qu’ils n’en ont l’air.',de:'Formel Regional: 270 PS und viel mehr Abtrieb. Je schneller du fährst, desto fester klebt das Auto am Boden: Schnelle Kurven gehen schneller, als sie aussehen.'}),
 f3:L({es:`Fórmula 3 trae DRS. En la recta marcada, si estás cerca del de adelante, el alerón trasero se abre solo y ganás unos 5 % de velocidad. Te avisa el indicador verde abajo.`,en:`Formula 3 brings DRS. On the marked straight, if you're close to the car ahead, the rear wing opens by itself and you gain about 5% in speed. The green indicator at the bottom tells you.`,pt:`A Fórmula 3 traz o DRS. Na reta marcada, se você estiver perto do carro da frente, a asa traseira abre sozinha e você ganha uns 5% de velocidade. O indicador verde embaixo avisa.`,it:'La Formula 3 porta il DRS. Sul rettilineo segnato, se sei vicino a chi sta davanti, l’ala posteriore si apre da sola e guadagni circa il 5% di velocità. Te lo dice l’indicatore verde in basso.',fr:'La Formule 3 apporte le DRS. Dans la ligne droite marquée, si tu es près de la voiture de devant, l’aileron arrière s’ouvre tout seul et tu gagnes environ 5 % de vitesse. Le témoin vert en bas te l’indique.',de:'Mit der Formel 3 kommt DRS. Bist du auf der markierten Geraden nah am Auto vor dir, öffnet sich der Heckflügel von selbst und du gewinnst etwa 5 % Tempo. Die grüne Anzeige unten sagt es dir.'}),
 f2:L({es:`Fórmula 2: 620 CV, último paso antes de la Fórmula Mundial. Los equipos grandes miran esta tabla. Frenás con mucha más fuerza: confiá en los frenos a alta velocidad.`,en:`Formula 2: 620 hp, the last step before World Formula. The big teams watch this table. You brake much harder: trust the brakes at high speed.`,pt:`Fórmula 2: 620 cv, último passo antes da Fórmula Mundial. As equipes grandes olham esta tabela. Você freia com muito mais força: confie nos freios em alta velocidade.`,it:'Formula 2: 620 CV, l’ultimo passo prima della Formula Mondiale. I team grandi guardano questa classifica. Si frena molto più forte: fidati dei freni ad alta velocità.',fr:'Formule 2 : 620 ch, la dernière marche avant la Formule Mondiale. Les grandes équipes regardent ce classement. On freine beaucoup plus fort : fais confiance aux freins à haute vitesse.',de:'Formel 2: 620 PS, die letzte Stufe vor der Formel Welt. Die großen Teams schauen auf diese Tabelle. Gebremst wird viel härter: Vertrau den Bremsen bei hohem Tempo.'}),
 fm:L({es:`Fórmula Mundial: motor híbrido de más de 1000 CV, 350 km/h y frenadas brutales. Llegaste al último escalón. ${NEM.n} también está acá.`,en:`World Formula: hybrid engine with over 1000 hp, 350 km/h and brutal braking. You've reached the top step. ${NEM.n} is here too.`,pt:`Fórmula Mundial: motor híbrido de mais de 1000 cv, 350 km/h e frenagens brutais. Você chegou ao último degrau. ${NEM.n} também está aqui.`,it:`Formula Mondiale: motore ibrido da oltre 1000 CV, 350 km/h e frenate brutali. Sei in cima alla scala. C’è anche ${NEM.n}.`,fr:`Formule Mondiale : moteur hybride de plus de 1000 ch, 350 km/h et des freinages brutaux. Tu es au sommet. ${NEM.n} est là aussi.`,de:`Formel Welt: Hybridmotor mit über 1000 PS, 350 km/h und brutale Bremsmanöver. Du bist ganz oben. ${NEM.n} ist auch da.`})};
function storyIntro(){return[[...ELENA,L({es:'Soy Elena Ruiz y manejo este equipo. Vas a correr con el número 17. Cada temporada sigue el calendario real de la categoría, con sus circuitos, sus fechas y su formato; si terminás entre los tres primeros del campeonato, subís de categoría.',en:"I'm Elena Ruiz and I run this team. You'll race with number 17. Every season follows the category's real calendar, with its tracks, dates and format; finish in the top three of the championship and you move up a category.",pt:'Sou Elena Ruiz e comando esta equipe. Você vai correr com o número 17. Cada temporada segue o calendário real da categoria, com seus circuitos, datas e formato; se terminar entre os três primeiros do campeonato, você sobe de categoria.',it:'Sono Elena Ruiz e dirigo questo team. Correrai con il numero 17. Ogni stagione segue il calendario vero della categoria, con le sue piste, le sue date e il suo formato; chiudi il campionato tra i primi tre e sali di categoria.',fr:'Je suis Elena Ruiz et je dirige cette équipe. Tu courras avec le numéro 17. Chaque saison suit le vrai calendrier de la catégorie, avec ses circuits, ses dates et son format ; termine le championnat dans les trois premiers et tu montes de catégorie.',de:'Ich bin Elena Ruiz und leite dieses Team. Du fährst mit der Nummer 17. Jede Saison folgt dem echten Kalender der Kategorie, mit ihren Strecken, Terminen und ihrem Format. Beende die Meisterschaft unter den ersten drei und du steigst auf.'})],
 [...ELENA,INTRO.cad]]}
let story=null;
function openStory(pages,done){story={pages,i:0,done};state='story';show('story');renderStory()}
function renderStory(){const p=story.pages[story.i];{/* el auto en la pista de la próxima fecha, al costado del texto */const c=S.car,id=c?TRACKS[c.tracks[clamp(c.round,0,c.tracks.length-1)]].id:'laconca',v=`img/v_${id}.webp`,h=griPropia()?v:`img/h_${CATS[c?c.ci:0].id}_${id}.webp`,st=$('#stImg');if(st.dataset.u!==h){st.dataset.u=h;st.onerror=()=>{st.onerror=null;st.src=v};st.src=h;}}
 $('#stWho').textContent=p[0];$('#stRole').textContent=p[1];const t=$('#stText');t.textContent=p[2];t.classList.remove('in');void t.offsetWidth;t.classList.add('in');
 $('#stPg').textContent=story.pages.length>1?(story.i+1)+L({es:' de ',en:' of ',pt:' de ',it:' di ',fr:' sur ',de:' von '})+story.pages.length:'';$('#bStory').textContent=story.i<story.pages.length-1?'Seguir':'Listo'}
function storyNext(){if(!story)return;snd('ok');if(story.i<story.pages.length-1){story.i++;renderStory()}else{const d=story.done;story=null;d()}}
$('#bStory').onclick=storyNext;
SCR.story={ok:storyNext};
function openCareer(fromMenu){
 /* temporada terminada sin pasar por «Siguiente» (por ejemplo, volviendo al menú desde los resultados de la última fecha): va al cierre de temporada en vez de buscar una fecha que no existe */
 if(S.car&&S.car.round>=S.car.tracks.length){careerNext();return}
 if(S.car){S.car.dates=S.car.dates||[];S.car.flags=S.car.flags||[]}
 if(!S.car){newSeason(0,1);mejAbre();save();const go=()=>{preview(0,S.car.tracks[0],carTod(S.car),1);openIntro(()=>openStory(storyIntro().map((p,i)=>i?p:[p[0],p[1],p[2].replace('17',S.pilot.num)]),()=>through(()=>openPilot(true))))};through(go);return}
 const go=()=>{errStep('modo historia: armar pista y auto');preview(S.car.ci,S.car.tracks[S.car.round],carTod(S.car),1);if(S.car.offers&&!S.car.team){errStep('modo historia: ofertas');openOffers();return}if(S.car.mjp&&S.car.mjp.length){errStep('modo historia: mejora');openMej();return}errStep('modo historia: pantalla');state='career';renderCareer();show('career')};
 if(fromMenu&&trk&&trk.ti===S.car.tracks[S.car.round]&&trk.tod===carTod(S.car)&&player&&player.ci===S.car.ci){go()}else through(go)}
SCR.career={clickSel:true,tapSel:e=>e.dataset.c==='run',cta:()=>$('#bCRun'),sel(e){renderCInfo(e.dataset.c)},act(e){const c=e.dataset.c;if(c==='run')careerRun();else if(c==='garage'){snd('ok');backTo='career';openGarage()}else snd('move')},back(){toMenu()}};
// íconos de la trayectoria (Phosphor, MIT): tilde de categoría superada y candado de categoría cerrada
const TICK='<svg viewBox="0 0 256 256" fill="currentColor"><path d="M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z"/></svg>',TLOCK='<svg viewBox="0 0 256 256" fill="currentColor"><path d="M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96Z"/></svg>';
const CICO={run:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="2" width="2.2" height="20" rx="1.1"/><path d="M5.2 3.2h15.6v10.6H5.2z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.2 3.2h3.9v3.55H5.2zM13 3.2h3.9v3.55H13zM9.1 6.75H13v3.5H9.1zM16.9 6.75h3.9v3.5h-3.9zM5.2 10.25h3.9v3.55H5.2zM13 10.25h3.9v3.55H13z"/></svg>',garage:'<svg viewBox="0 0 24 24"><path d="M2.6 10.2L12 4l9.4 6.2V21h-3.2v-8.8H5.8V21H2.6z" fill="currentColor"/><path d="M7.4 14.3h9.2M7.4 16.9h9.2M7.4 19.5h9.2" stroke="currentColor" stroke-width="1.5"/></svg>',cal:'<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M7 2.5h2v2h6v-2h2v2h2.5c.8 0 1.5.7 1.5 1.5v13.5c0 .8-.7 1.5-1.5 1.5h-15c-.8 0-1.5-.7-1.5-1.5V6c0-.8.7-1.5 1.5-1.5H7zM5 9.5v9.5h14V9.5zM7 11.5h3v2.6H7zM10.6 11.5h3v2.6h-3zM14.2 11.5h3v2.6h-3zM7 15.2h3v2.6H7zM10.6 15.2h3v2.6h-3z"/></svg>',champ:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 3h10v5.2a5 5 0 0 1-10 0z"/><path d="M7 5.2H4.2v1.9a3.9 3.9 0 0 0 3.4 3.9M17 5.2h2.8v1.9a3.9 3.9 0 0 1-3.4 3.9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.9 13h2.2v4.2h-2.2zM7.8 18h8.4v3H7.8z"/></svg>',lad:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.5 20.5h19v1.8h-19zM3.5 15h4.4v4.6H3.5zM9.8 10.5h4.4v9.1H9.8zM16.1 5.5h4.4v14.1h-4.4z"/></svg>'};
function renderCareer(){const c=S.car,ci=c.ci,T=TRACKS[c.tracks[c.round]],st=standings(),me=st.findIndex(r=>r.me);
 $('#cCat').textContent=tr(CATS[ci].n)+L({es:', temporada ',en:', season ',pt:', temporada ',it:', stagione ',fr:', saison ',de:', Saison '})+c.season+(teamOf(ci)?', '+teamOf(ci).n:'');
 $('#cList').innerHTML=[
  ['run',L({es:'Fecha ',en:'Round ',pt:'Etapa ',it:'Tappa ',fr:'Manche ',de:'Lauf '})+(c.round+1)+L({es:' de ',en:' of ',pt:' de ',it:' di ',fr:' sur ',de:' von '})+c.tracks.length,tr(wkSes(c).n)],['garage','Garaje',c.dev&&c.round===0?L({es:'Desarrollo abierto',en:'Development open',pt:'Desenvolvimento aberto',it:'Sviluppo aperto',fr:'Développement ouvert',de:'Entwicklung offen'}):c.mj&&ci<CATS.length-1?tr(UPG.find(x=>x.k===c.mj).n):upgSum(ci)],['cal',L({es:'Calendario',en:'Calendar',pt:'Calendário',it:'Calendario',fr:'Calendrier',de:'Kalender'}),c.tracks.length+L({es:' fechas',en:' rounds',pt:' etapas',it:' tappe',fr:' manches',de:' Läufe'})],['champ','Campeonato',Object.keys(c.pts).length?ord(me+1)+L({es:' con ',en:' with ',pt:' com ',it:' con ',fr:' avec ',de:' mit '})+st[me].p:'Sin carreras'],['lad',L({es:'Trayectoria',en:'Career path',pt:'Trajetória',it:'Percorso',fr:'Parcours',de:'Karriereweg'}),(ci+1)+L({es:' de ',en:' of ',pt:' de ',it:' di ',fr:' sur ',de:' von '})+CATS.length]]
  .map(([k,a,b])=>`<button class="it" data-c="${k}"><i class="ic" aria-hidden="true">${CICO[k]}</i><span class="tx"><b>${a}</b></span><span class="v">${b}</span></button>`).join('');
 const i=selIx.career??0;$$('#cList .it').forEach((e,j)=>{e.classList.toggle('sel',j===i);e.style.setProperty('--i',j)});renderCInfo(['run','garage','cal','champ','lad'][i])}
const upgSum=(ci,u=upsOf(ci))=>{const U=upgOf(ci),n=U.reduce((a,x)=>a+(u[x.k]|0),0);return n?n+L({es:` de ${U.length*MAXL} mejoras`,en:` of ${U.length*MAXL} upgrades`,pt:` de ${U.length*MAXL} melhorias`,it:` di ${U.length*MAXL} migliorie`,fr:` sur ${U.length*MAXL} améliorations`,de:` von ${U.length*MAXL} Upgrades`}):'Sin mejoras'};
function renderCInfo(k){const c=S.car,ci=c.ci,box=$('#cInfo');
 if(k==='run'){const T=TRACKS[c.tracks[c.round]],st=standings(),me=st.findIndex(r=>r.me);
  const say=L({es:c.round===0?(S.set.quali?'Primera fecha de la temporada. La clasificación define dónde largás: dos vueltas limpias valen más que una arriesgada.':`Primera fecha de la temporada. Largás ${ord(difGrid(fieldN(ci)+1)+1)}: en el primer giro no pelees, la carrera es larga.`)
   :`Vas ${ord(me+1)} con ${st[me].p} puntos. ${rivTxt(st)} ${me<3?'Hoy alcanza con no regalar puntos.':'Hace falta terminar adelante de los que están en el top 3.'}`,en:c.round===0?(S.set.quali?`First round of the season. Qualifying decides where you start: two clean laps are worth more than one risky one.`:`First round of the season. You start ${ord(difGrid(fieldN(ci)+1)+1)}: don't fight in the first corner, the race is long.`)
   :`You're ${ord(me+1)} with ${st[me].p} points. ${rivTxt(st)} ${me<3?"Today it's enough not to give points away.":'You need to finish ahead of the drivers in the top 3.'}`,pt:c.round===0?(S.set.quali?'Primeira etapa da temporada. A classificação define onde você larga: duas voltas limpas valem mais que uma arriscada.':`Primeira etapa da temporada. Você larga em ${ord(difGrid(fieldN(ci)+1)+1)}: não brigue na primeira curva, a corrida é longa.`)
   :`Você está em ${ord(me+1)} com ${st[me].p} pontos. ${rivTxt(st)} ${me<3?'Hoje basta não dar pontos de presente.':'É preciso terminar à frente de quem está no top 3.'}`,it:c.round===0?(S.set.quali?'Prima tappa della stagione. La qualifica decide da dove parti: due giri puliti valgono più di uno rischiato.':`Prima tappa della stagione. Parti ${ord(difGrid(fieldN(ci)+1)+1)}: alla prima curva non lottare, la gara è lunga.`)
   :`Sei ${ord(me+1)} con ${st[me].p} punti. ${rivTxt(st)} ${me<3?'Oggi basta non regalare punti.':'Devi chiudere davanti a chi è nella top 3.'}`,fr:c.round===0?(S.set.quali?'Première manche de la saison. Les qualifications fixent ta place de départ : deux tours propres valent mieux qu’un tour risqué.':`Première manche de la saison. Tu pars ${ord(difGrid(fieldN(ci)+1)+1)} : ne te bats pas au premier virage, la course est longue.`)
   :`Tu es ${ord(me+1)} avec ${st[me].p} points. ${rivTxt(st)} ${me<3?'Aujourd’hui, il suffit de ne pas offrir de points.':'Il faut finir devant ceux du top 3.'}`,de:c.round===0?(S.set.quali?'Erster Lauf der Saison. Das Qualifying bestimmt deinen Startplatz: Zwei saubere Runden sind mehr wert als eine riskante.':`Erster Lauf der Saison. Du startest auf ${ord(difGrid(fieldN(ci)+1)+1)}: Kämpf nicht in der ersten Kurve, das Rennen ist lang.`)
   :`Du bist auf ${ord(me+1)} mit ${st[me].p} Punkten. ${rivTxt(st)} ${me<3?'Heute reicht es, keine Punkte zu verschenken.':'Du musst vor den Top 3 ins Ziel kommen.'}`});
  const se=wkSes(c),wl=wkList(c),laps=se.k==='q'?'':Math.max(2,Math.round(lapsFor(ci,c.tracks[c.round])*(se.len||1)));
  box.innerHTML=`<div class="swap">${svgOf(T)}<h2>${esc(roundName(c,c.round))}</h2><p class="sub" style="margin-top:2px">${flagEl(T.cc)}${roundName(c,c.round)!==T.n?T.n+', ':''}${fmtDate(c.dates&&c.dates[c.round])}, ${minL(tr(TOD[carTod(c)]))}</p></div>`+
   `<div class="wkl swap">${wl.map(x=>`<div class="${x.now?'now':x.done?'done':''}"><b>${esc(x.n)}</b><em>${x.k==='q'?(x.done?L({es:'Hecha',en:'Done',pt:'Feita',it:'Superata',fr:'Réussi',de:'Geschafft'}):''):x.pts+L({es:' pts al ganador',en:' pts to the winner',pt:' pts ao vencedor',it:' pt al vincitore',fr:' pts au vainqueur',de:' Pkt. für den Sieg'})}</em></div>`).join('')}</div>`+
   dl([laps?['Vueltas',laps]:['Formato',tr(qFmt(ci).ko?'Q1, Q2 y Q3':qFmt(ci).ses[0])],['Premio al ganador',money(sesPrize(0,ci,se))]])+`<p class="say swap"><b style="font-family:var(--fd);font-stretch:112.5%;font-size:16px">Elena Ruiz.</b> ${say}</p>`}
 else if(k==='garage'){const u=upsOf(ci),s=catStats(ci,u);box.innerHTML=`<div class="swap"><h2>${CATS[ci].n}</h2><p style="margin-top:6px">${tr(CATS[ci].spec)}.</p></div>${dl(upgOf(ci).map(x=>[x.n,L({es:'Nivel ',en:'Level ',pt:'Nível ',it:'Livello ',fr:'Niveau ',de:'Stufe '})+(u[x.k]|0)+L({es:' de 5',en:' of 5',pt:' de 5',it:' di 5',fr:' sur 5',de:' von 5'})]))}${dl([['Velocidad máxima',kmh(vPun(s))],['Créditos',money(S.coins)]])}`}
 else if(k==='champ'){const st=standings();box.innerHTML=`<div class="swap"><h3>${L({es:'Campeonato de ',en:'Championship: ',pt:'Campeonato de ',it:'Campionato: ',fr:'Championnat : ',de:'Meisterschaft: '})}${tr(CATS[ci].sh)}</h3><p class="sub" style="margin-top:4px">${L({es:`${c.round} de ${c.tracks.length} fechas corridas. Los tres primeros suben.`,en:`${c.round} of ${c.tracks.length} rounds run. The top three move up.`,pt:`${c.round} de ${c.tracks.length} etapas disputadas. Os três primeiros sobem.`,it:`${c.round} tappe corse su ${c.tracks.length}. I primi tre salgono di categoria.`,fr:`${c.round} manches courues sur ${c.tracks.length}. Les trois premiers montent.`,de:`${c.round} von ${c.tracks.length} Läufen gefahren. Die ersten drei steigen auf.`})}</p></div><div class="lad swap">${st.map((r,i)=>`<div class="${r.me?'now':i<3?'done':''}"><em>${i+1}</em><b><span class="tick" style="background:${hexs(r.c1)}"></span>${esc(r.n)}</b><em>${r.p} pts</em></div>`).join('')}</div>`}
 else if(k==='cal'){box.innerHTML=`<div class="swap"><h3>${L({es:'Calendario ',en:'Calendar ',pt:'Calendário ',it:'Calendario ',fr:'Calendrier ',de:'Kalender '})}${2025+c.season}</h3><p class="sub" style="margin-top:4px">${L(SEASON[CATS[ci].id].s)}</p></div><div class="lad cal swap">${c.tracks.map((ti,i)=>{const T2=TRACKS[ti],f=c.flags[i]||{};return`<div class="${i===c.round?'now':i<c.round?'done':''}"><em>${i+1}</em><b>${flagEl(T2.cc)}${esc(roundName(c,i))}${f.sp?`<small>${L({es:'Sprint',en:'Sprint',pt:'Sprint',it:'Sprint',fr:'Sprint',de:'Sprint'})}</small>`:f.wc?`<small>${L({es:'Mundial',en:'World Ch.',pt:'Mundial',it:'Mondiale',fr:'Mondial',de:'WM'})}</small>`:''}</b><em>${fmtDate(c.dates[i])}</em></div>`}).join('')}</div>`}
 else{const st=standings(),me=st.findIndex(r=>r.me),ran=Object.keys(c.pts).length,yr=s=>2025+s,
  top=(C2)=>L({es:'Hasta ',en:'Up to ',pt:'Até ',it:'Fino a ',fr:'Jusqu’à ',de:'Bis zu '})+(S.set.unit?Math.round(C2.kmh/1.609)+' mph':C2.kmh+' km/h'),
  // tu mejor resultado final en cada categoría (temporadas terminadas)
  best=i=>(c.hist||[]).filter(h=>h.ci===i).reduce((a,h)=>!a||h.pos<a.pos?h:a,null);
  box.innerHTML=`<div class="swap"><h2>${L({es:'Tu trayectoria',en:'Your career path',pt:'Sua trajetória',it:'Il tuo percorso',fr:'Ton parcours',de:'Dein Karriereweg'})}</h2><p class="sub" style="margin-top:6px">${L({es:'De los karts a la Fórmula Mundial: los tres primeros de cada campeonato suben de categoría.',en:'From karts to World Formula: the top three in each championship move up.',pt:'Dos karts à Fórmula Mundial: os três primeiros de cada campeonato sobem de categoria.',it:'Dai kart alla Formula Mondiale: salgono i primi tre di ogni campionato.',fr:'Du karting à la Formule Mondiale : les trois premiers de chaque championnat montent.',de:'Vom Kart zur Formel Welt: Die ersten drei jeder Meisterschaft steigen auf.'})}</p></div>`+
   `<ol class="tline swap">${CATS.map((C2,i)=>{const b=best(i),k=i<ci?'done':i===ci?'now':i<=S.maxCat?'open':'lock';
    const sub=k==='now'?yr(c.season)+' · '+(ran?ord(me+1)+L({es:' con ',en:' with ',pt:' com ',it:' con ',fr:' avec ',de:' mit '})+st[me].p+' pts':L({es:'Fecha ',en:'Round ',pt:'Etapa ',it:'Tappa ',fr:'Manche ',de:'Lauf '})+(c.round+1)+L({es:' de ',en:' of ',pt:' de ',it:' di ',fr:' sur ',de:' von '})+c.tracks.length)
     :b?(b.pos===1?L({es:'Campeón ',en:'Champion ',pt:'Campeão ',it:'Titolo ',fr:'Titre ',de:'Titel '}):ord(b.pos)+L({es:' en ',en:' in ',pt:' em ',it:' nel ',fr:' en ',de:' in '}))+yr(b.season):k==='done'?L({es:'Superada',en:'Completed',pt:'Superada',it:'Superata',fr:'Réussie',de:'Geschafft'}):top(C2);
    return`<li class="${k}" style="--i:${i}"><i class="nd" aria-hidden="true">${k==='done'?TICK:k==='lock'?TLOCK:i+1}</i><span class="tc"><b>${tr(C2.n)}</b><small>${sub}</small></span>${k==='now'?`<img src="img/cat_${C2.id}.webp" alt="">`:''}</li>`}).join('')}</ol>`+
   `<p class="swap">${tr(CATS[ci].spec)}. ${tr(CATS[ci].age)}.</p>`;
  // la categoría actual (y la que sigue) quedan a la vista; si ya entran, el panel no se mueve y se ve el título
  requestAnimationFrame(()=>{const n=box.querySelector('.tline .now');if(!n)return;const nx=n.nextElementSibling,b=n.parentElement.offsetTop+(nx||n).offsetTop+(nx||n).offsetHeight+8;if(b>box.clientHeight)box.scrollTop=b-box.clientHeight})}}
function careerRun(){const c=S.car;if(!S.tut&&c&&tutAsk(careerRun,{ci:c.ci,ti:c.tracks[c.round],tod:carTod(c),kind:'career',team:1}))return;snd('ok');audioInit();through(careerSession,240,420)}
$('#bCRun').onclick=careerRun;

/* ================= carrera rápida: una tarjeta por opción, con flechas ================= */
const TODO=['Habitual',...TOD],CLIO=['Según el lugar','Todo seco','Arranca seco','Arranca mojado'],QMODES=['race','tt','prac','chal'],QMN=['Carrera','Contrarreloj','Práctica','Desafío'];
const qChal=()=>S.qs.mode==='chal'?chalToday():null,qTodR=()=>{const c=qChal();return c?c.tod:qsTod(S.qs.tr)};
const qPon=(k,v,d)=>{S.qs[k]=v;save();snd('move');qMueve(k,d)};
/* t: nombre; v: lo elegido; i: foto de la tarjeta; g: pasar a la anterior (-1) o la siguiente (1) */
const QC={tr:{g:d=>{const A=typeTracks(CATS[S.qs.cat].type),i=A.indexOf(S.qs.tr);qSetTrack(A[(i+d+A.length)%A.length],d)}},
 cat:{t:'Categoría',v:()=>CATS[S.qs.cat].n,i:()=>'cat_'+CATS[S.qs.cat].id,g:d=>qSetCat((S.qs.cat+d+CATS.length)%CATS.length,d)},
 mode:{t:'Modo',v:()=>QMN[Math.max(0,QMODES.indexOf(S.qs.mode))],g:d=>qSetMode(QMODES[(QMODES.indexOf(S.qs.mode)+d+4)%4],d)},
 riv:{t:'Rivales',v:()=>String(RIVN[rivI()]),g:d=>{qPon('riv',(rivI()+d+3)%3,d);qDat()}},
 pd:{t:'Duración',v:()=>PRAC_MIN[S.qs.pd??1]+' min',g:d=>{qPon('pd',((S.qs.pd??1)+d+3)%3,d);qDat()}},
 tod:{t:'Hora del día',v:()=>TODO[(S.qs.tod??-1)+1],i:()=>'t_'+qTodR(),g:d=>qPon('tod',((S.qs.tod??-1)+1+d+5)%5-1,d)},
 clima:{t:'Clima',v:()=>CLIO[(S.qs.clima??-1)+1],i:()=>'c_'+[1,0,1,2][(S.qs.clima??-1)+1],g:d=>qPon('clima',((S.qs.clima??-1)+1+d+4)%4-1,d)}};
const flech=()=>[-1,1].map(d=>`<button class="fl" data-d="${d}" tabindex="-1" aria-label="${tr(d<0?'Anterior':'Siguiente')}">${CHV(d)}</button>`).join('');
const qDentro=k=>{const q=QC[k];return `<i class="tjf" aria-hidden="true">${q.i?`<img src="img/${q.i()}.webp" alt="" decoding="async">`:''}</i><span class="tjt"><small>${q.t}</small><b>${q.v()}</b></span>${flech()}`};
const qTarj=k=>`<div class="it tj tjo" data-k="${k}" role="group" aria-label="${tr(QC[k].t)}">${qDentro(k)}</div>`;
const qLlave=(k,n,v)=>`<div class="it tj tjo tjw" data-k="${k}"><i class="tjf" aria-hidden="true"></i><span class="lb">${n}</span>${tog(v)}</div>`;
/* lo nuevo entra desde el lado de la flecha; la foto se funde con la anterior */
const qDesl=(e,d,w=26)=>{if(e&&d&&!sinMov.matches&&e.animate)e.animate([{transform:`translateX(${w*d}px)`,opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})};
function qFoto(f,u,d){const im=f.querySelectorAll('img'),o=im[im.length-1];if(!o||o.getAttribute('src')===u)return;const n=new Image();n.alt='';n.src=u;f.insertBefore(n,o.nextSibling);const fin=()=>{if(o.isConnected)o.remove()};
 if(sinMov.matches||!n.animate){n.onload=fin;n.onerror=fin;return}const ir=()=>{if(!n.isConnected)return;n.animate([{opacity:0,translate:`${18*d}px 0`},{opacity:1,translate:'0 0'}],{duration:280,easing:'ease-out'}).onfinish=fin};n.style.opacity=0;n.decode().then(()=>{n.style.opacity='';ir()},()=>{n.style.opacity='';fin()})}
function qMueve(k,d=1){const e=$(`#play .it[data-k="${k}"]`),q=QC[k];if(!e||!q.v)return;const b=e.querySelector('.tjt b');b.textContent=q.v();tjCabe(b);qDesl(b,d);if(q.i)qFoto(e.querySelector('.tjf'),`img/${q.i()}.webp`,d)}
/* plano del circuito: el trazo se dibuja al cambiar y un punto lo recorre en el sentido de la carrera */
function mapaTj(T,vivo){const P=T.prev;let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){a=Math.min(a,p.x);b=Math.max(b,p.x);c=Math.min(c,p.z);d=Math.max(d,p.z)}const W=240,H=196,m=13,s=Math.min((W-2*m)/(b-a),(H-2*m)/(d-c)),ox=(W-(b-a)*s)/2,oy=(H-(d-c)*s)/2,q=P.map(p=>[((p.x-a)*s+ox).toFixed(1),((p.z-c)*s+oy).toFixed(1)]),D='M'+q.map(v=>v.join(' ')).join('L')+'Z',an=Math.atan2(q[3][1]-q[0][1],q[3][0]-q[0][0])*180/Math.PI;
 return `<svg class="mpa" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="s" d="${D}"/><path class="l" pathLength="1" d="${D}"/><g transform="translate(${q[0]}) rotate(${an.toFixed(1)})"><rect x="-2.2" y="-9.5" width="4.4" height="19" fill="#ff3b24"/></g>${vivo&&!sinMov.matches?`<circle class="p" r="5.4"><animateMotion dur="${clamp(T.len/620,2.4,12).toFixed(1)}s" repeatCount="indefinite" path="${D}"/></circle>`:''}</svg>`}
function qDat(){const T=TRACKS[S.qs.tr],ci=S.qs.cat,m=S.qs.mode,b=S.best[T.id+'|'+CATS[ci].id],km=[dec(T.len/1000,2)+' km',L({es:'De largo',en:'Length',pt:'Extensão',it:'Lunghezza',fr:'Longueur',de:'Länge'})],rc=[b?fmt(b):'—',L({es:'Récord',en:'Record',pt:'Recorde',it:'Record',fr:'Record',de:'Rekord'})];let d;
 if(m==='tt'){const g=medalTargets(T.id,CATS[ci].id);d=[...g.map(x=>[medalSvg(x.i,14)+fmt(x.t),tr(x.n)]),rc]}
 else if(m==='chal'){const c=chalToday(),st=chalStreak(),ok=chalDone();d=[km,[tr(TOD[c.tod]),L({es:'Hora',en:'Time',pt:'Hora',it:'Ora',fr:'Heure',de:'Tageszeit'})],[ok?L({es:'Hecho',en:'Done',pt:'Feito',it:'Superata',fr:'Réussi',de:'Geschafft'}):money(chalReward(c)),ok?L({es:'Volvé mañana',en:'Come back tomorrow',pt:'Volte amanhã',it:'Torna domani',fr:'Reviens demain',de:'Morgen geht’s weiter'}):L({es:'Premio',en:'Reward',pt:'Prêmio',it:'Premio',fr:'Récompense',de:'Belohnung'})],[String(st),L({es:st===1?'Día seguido':'Días seguidos',en:'Day streak',pt:st===1?'Dia seguido':'Dias seguidos',it:st===1?'Giorno di fila':'Giorni di fila',fr:st===1?'Jour de suite':'Jours de suite',de:st===1?'Tag in Folge':'Tage in Folge'})]]}
 else d=m==='prac'?[km,[PRAC_MIN[S.qs.pd??1],L({es:'Minutos',en:'Minutes',pt:'Minutos',it:'Minuti',fr:'Minutes',de:'Minuten'})],['5',tr('Rivales')],rc]:[km,[lapsFor(ci,S.qs.tr),tr('Vueltas')],[money(rivPz(0,ci,rivN())),tr('Al ganador')],rc];
 $('#qDat').innerHTML=d.map(([x,y])=>`<div><b>${x}</b><span>${y}</span></div>`).join('')}
function qMapa(d=0){const T=TRACKS[S.qs.tr],A=typeTracks(CATS[S.qs.cat].type),n=A.length,e=$('#qMapa');if(!e.querySelector('.fl'))e.insertAdjacentHTML('beforeend',flech());e.querySelector('.mp').innerHTML=mapaTj(T,1);{const f=e.querySelector('.tjf'),u=`img/v_${T.id}.webp`;if(f.querySelector('img'))qFoto(f,u,d);else{const i=new Image();i.alt='';i.src=u;f.appendChild(i)}}const b=e.querySelector('.nm>b');b.textContent=T.n;tjCabe(b);qDesl(b,d);
 e.querySelector('.nm>small').innerHTML=flagEl(T.cc)+L({es:`Circuito ${A.indexOf(S.qs.tr)+1} de ${n}`,en:`Track ${A.indexOf(S.qs.tr)+1} of ${n}`,pt:`Circuito ${A.indexOf(S.qs.tr)+1} de ${n}`,it:`Circuito ${A.indexOf(S.qs.tr)+1} di ${n}`,fr:`Circuit ${A.indexOf(S.qs.tr)+1} sur ${n}`,de:`Strecke ${A.indexOf(S.qs.tr)+1} von ${n}`});
 $('#qTodos').textContent=L({es:`Ver los ${n}`,en:`See all ${n}`,pt:`Ver os ${n}`,it:`Vedi tutti e ${n}`,fr:`Voir les ${n}`,de:`Alle ${n} ansehen`});qDat()}
/* lo que cambia con el modo: hora y clima, rivales y clasificación, fantasma, duración o la consigna del desafío */
function qFilas(){const m=S.qs.mode,c=qChal(),M=$('#qMas'),D=$('#qDon');
 D.innerHTML=c?`<div class="it tj tjo tjx" data-k="info"><i class="tjf" aria-hidden="true"></i><span class="tjt"><b>${esc(L(chalInfo(c.ty).n))}</b><small>${esc(chalText(c))}</small></span></div>`:qTarj('tod')+(m==='race'?qTarj('clima'):'');
 M.innerHTML=m==='race'?qTarj('riv')+qLlave('quali',tr('Clasificación'),S.qs.quali):m==='tt'?qLlave('ghost',tr('Fantasma'),S.set.ghost):m==='prac'?qTarj('pd'):'';
 requestAnimationFrame(()=>$$('#play .tjo .tjt b').forEach(tjCabe))}
function qArma(){for(const k of['cat','mode'])$(`#play .it[data-k="${k}"]`).innerHTML=qDentro(k);qMapa();qFilas()}
/* pista y auto se arman al largar; mientras tanto se baja lo que va a hacer falta */
let qPT=0;const qPide=()=>{clearTimeout(qPT);qPT=setTimeout(()=>{if(state!=='play')return;const g=CATS[S.qs.cat].id,h=TRACKS[S.qs.tr].id;if(glbWait(g))loadGLB(g).catch(()=>0);if(horFalta(h))horPide(h).catch(()=>0)},900)};
/* tocar el circuito o la categoría sale del desafío del día, que trae los suyos */
const qDejaChal=()=>{if(S.qs.mode!=='chal')return false;S.qs.mode='race';qMueve('mode',1);qFilas();return true};
function qSetCat(c,d=1){if(c===S.qs.cat)return;qDejaChal();const A=CATS[S.qs.cat].type,B=CATS[c].type,U=S.qs.ul=S.qs.ul||{};U[A]=S.qs.tr;S.qs.cat=c;if(A!==B)S.qs.tr=U[B]!==undefined&&TRACKS[U[B]]&&TRACKS[U[B]].type===B?U[B]:typeTracks(B)[0];save();snd('move');qMueve('cat',d);if(A!==B){qMapa(d);qMueve('tod',d)}else qDat();qPide()}
function qSetTrack(ti,d=1){if(ti===S.qs.tr)return;qDejaChal();S.qs.tr=ti;save();snd('move');qMapa(d);if((S.qs.tod??-1)<0)qFotoTod(d);qPide()}
const qFotoTod=d=>{const f=$('#qDon .it[data-k="tod"] .tjf');if(f)qFoto(f,`img/${QC.tod.i()}.webp`,d)};
function qSetMode(m,d=1){if(m===S.qs.mode)return;S.qs.mode=m;if(m==='chal'){const c=chalToday();S.qs.cat=c.ci;S.qs.tr=c.ti;qMueve('cat',d)}save();snd('move');qMueve('mode',d);qMapa(m==='chal'?d:0);qFilas();qPide()}
function qLlaveV(k){let v;if(k==='quali')v=S.qs.quali=S.qs.quali?0:1;else v=S.set.ghost=S.set.ghost?0:1;save();snd('move');const g=$(`#qMas [data-k="${k}"] .tg`);if(g){SOFT.tog(g,!!v);g.classList.toggle('on',!!v);g.dataset.o=v?0:1;g.setAttribute('aria-checked',v?'true':'false')}}
SCR.play={lr(e,d){const k=e.dataset.k;if(k==='quali'||k==='ghost')qLlaveV(k);else if(QC[k])QC[k].g(d)},act(e){const k=e.dataset.k;if(k==='tr')qLista();else SCR.play.lr(e,1)},pick(e){SCR.play.lr(e,1)},ok(){tryStart()},key(c){if(c==='KeyG')qGarage()},back(){openQMode()}};
/* flecha sostenida: sigue pasando (para llegar rápido a un circuito lejano). Barrer la tarjeta con el dedo también cambia */
const tjFin=()=>{clearTimeout(TJ.t);clearInterval(TJ.t)};
document.addEventListener('pointerdown',()=>{TJ.ya=-1e9},true);
document.addEventListener('pointerdown',e=>{tjFin();TJ.it=null;TJ.n=0;if(cur!=='play'||e.button>0)return;const it=e.target.closest('.tjo'),b=e.target.closest('.fl');if(!it)return;const p=lpt(e);TJ.it=it;TJ.x=p.x;TJ.y=p.y;
 if(b){const d=+b.dataset.d;TJ.t=setTimeout(()=>{TJ.t=setInterval(()=>{if(cur!=='play')return tjFin();TJ.n++;SCR.play.lr(it,d)},210)},450)}});
document.addEventListener('pointerup',e=>{tjFin();const it=TJ.it;TJ.it=null;if(!it||cur!=='play')return;if(TJ.n){TJ.ya=performance.now();return}const p=lpt(e),x=p.x-TJ.x;if(Math.abs(x)>34&&Math.abs(x)>1.6*Math.abs(p.y-TJ.y)){TJ.ya=performance.now();audioInit();SCR.play.lr(it,x<0?1:-1)}});
document.addEventListener('pointercancel',()=>{tjFin();TJ.it=null});
/* lista completa: el mismo plano, chico; tocar uno lo elige y vuelve */
function qLista(){const A=typeTracks(CATS[S.qs.cat].type),id=CATS[S.qs.cat].id;snd('ok');$('#cLis').innerHTML=A.map(ti=>{const T=TRACKS[ti];return `<button class="it tj tjk${ti===S.qs.tr?' on':''}" data-t="${ti}"><i class="tjf" aria-hidden="true"></i>${mapaTj(T)}<span class="tjt"><b>${T.n}</b><small>${flagEl(T.cc)}${dec(T.len/1000,2)} km ${medalSvg(medalOf(T.id,id),13)}</small></span></button>`}).join('');
 selIx.circ=A.indexOf(S.qs.tr);show('circ');requestAnimationFrame(()=>{$$('#cLis .tjt b').forEach(tjCabe);const on=$('#cLis .on');if(on)scrollIn(on,'center')})}
SCR.circ={move(k){spatial(k)},act(e){const ti=+e.dataset.t;snd('ok');show('play');qSetTrack(ti,1)},back(){show('play')}};
/* las elecciones quedan como se dejaron. Si se llega desde una carrera, primero se guarda esa pista */
function openPlay(){if(!CATS[S.qs.cat])S.qs.cat=0;const B=CATS[S.qs.cat].type;if(!TRACKS[S.qs.tr]||TRACKS[S.qs.tr].type!==B)S.qs.tr=typeTracks(B)[0];save();const lim=RC&&RC.mode==='preview'&&!HG.on,go=()=>{if(!RC||RC.mode!=='preview')preview(homeCat(),homeTrack());state='play';selIx.play=0;show('play');qArma();qPide()};if(lim)go();else through(go)}
function markMore(){for(const e of $$('.frame.on .info,#sList,#rSum,#rTbl,#rAna')){const m=e.scrollHeight>e.clientHeight+4&&e.scrollTop+e.clientHeight<e.scrollHeight-4;e.classList.toggle('more-b',m);if(!e._mm){e._mm=1;e.addEventListener('scroll',markMore,{passive:true})}}}
setInterval(()=>{if(state!=='race'&&state!=='countdown')markMore()},700);
function quickField(ci,n){return makeField(ci,hashS('q'+Date.now()),n)}
function tryStart(){const ci=S.qs.cat,ti=S.qs.tr,race=S.qs.mode==='race';
 if(!S.tut){const ch=S.qs.mode==='chal'?chalToday():null;if(tutAsk(tryStart,ch?{ci:ch.ci,ti:ch.ti,tod:ch.tod,kind:'chal'}:{ci,ti,tod:qsTod(ti),kind:S.qs.mode}))return}
 snd('ok');audioInit();
 if(S.qs.mode==='chal'){const c=chalCfg(chalToday());through(()=>startRace(c),240,420);return}
 if(S.qs.mode==='prac'){const c=pracCfg(ci,ti,qsTod(ti));through(()=>startRace(c),240,420);return}
 const cfg={mode:race?'race':'tt',ci,ti,tod:qsTod(ti),laps:race?lapsFor(ci,ti):5,field:race?quickField(ci,rivN()):[]};if(race)cfg.clima=S.qs.clima??-1;through(()=>race&&S.qs.quali?startWeekend(cfg):startRace(cfg),240,420)}
$('#bStart').onclick=tryStart;
// Garaje de Carrera rápida: el auto de la categoría elegida; al volver, otra vez a Carrera rápida
function qGarage(){snd('ok');audioInit();backTo='play';openGarage()}
$('#bGar').onclick=qGarage;

/* ================= garage ================= */
// A la vista quedan el auto entero, su nombre y, abajo, la tira de mejoras. La que se toca se abre hacia el costado con la explicación, el antes y el
// después y el botón, y las demás se corren. gk es la que está abierta (ninguna al llegar)
let gk=null,blip=0;
const gStory=()=>backTo==='career'&&!!S.car;
const gCat=()=>gStory()?S.car.ci:HG.on&&!HG.ov?HG.foc:S.qs.cat;
const gUps=ci=>gStory()?upsOf(ci):upsQ(ci);
// en Carrera rápida se puede instalar siempre; en el modo historia, solo en la ventana entre temporadas
const canBuy=ci=>!gStory()||canDev(ci);
const gKs=()=>[...upgOf(gCat()).map(u=>u.k),'paint','det'],gCo=k=>k==='paint'?[PAINT,S.color]:k==='det'?[DETC,S.det]:null;
// atajos del pie según la vista: en el hangar las flechas recorren los autos; con uno de cerca, las mejoras
function gHints(){const kb=$('#garage .kb');if(!kb)return;const H=HG.on&&HG.ov?[['← →','Auto'],['Enter','Elegir'],['Esc','Volver']]:[['← →','Mejoras'],['Enter',gCo(gk)?'Cambiar':'Instalar'],...(gStory()?[]:[['Q E','Auto']]),['Esc','Volver']];
 kb.innerHTML=H.map(([k,t])=>`<span>${k.split(' ').map(x=>`<kbd>${x}</kbd>`).join('')}${t}</span>`).join('')}
// dónde sirve la mejora o, en el modo historia, si se puede instalar ahora
function gNota(ci){if(!canBuy(ci))return devNote(ci);if(gStory())return L({es:'Ventana de desarrollo abierta hasta la primera fecha.',en:'Development window open until the first round.',pt:'Janela de desenvolvimento aberta até a primeira etapa.',it:'Finestra di sviluppo aperta fino alla prima tappa.',fr:'Fenêtre de développement ouverte jusqu’à la première manche.',de:'Entwicklungsfenster offen bis zum ersten Lauf.'});
 const b=S.pst[CATS[ci].id];return gk==='crew'?L({es:'Sirve en Carrera. En los Desafíos atiende un equipo de fábrica.',en:'Used in Race. Challenges use a stock crew.',pt:'Vale na Corrida. Nos Desafios atende uma equipe de fábrica.',it:'Vale in Gara. La Sfida usa i meccanici di serie.',fr:'Vaut pour Course. Le Défi utilise des mécaniciens de série.',de:'Gilt im Rennen. Die Challenge nutzt die Standard-Crew.'})+(b?` ${tr('Tu mejor parada')}: ${dec(b,2)} s.`:''):L({es:'Sirve en Carrera y Práctica. Contrarreloj y Desafío usan el auto de fábrica.',en:'Used in Race and Practice. Time trial and Challenge use the stock car.',pt:'Vale para Corrida e Treino. Contra o relógio e Desafio usam o carro de fábrica.',it:'Vale in Gara e Prove. Prova a tempo e Sfida usano la macchina di serie.',fr:'Vaut pour Course et Essais. Contre-la-montre et Défi utilisent la voiture de série.',de:'Gilt in Rennen und Training. Zeitfahren und Challenge nutzen das Serienauto.'})}
// nombre y datos sobre la tira, y el botón para correr con ese auto (o la marca de que ya es el elegido)
function gOvUI(){const c=HG.foc,C=CATS[c],st=gStory(),ov=HG.on&&HG.ov,own=st||c===S.qs.cat;$('#garage').classList.toggle('solo',st);
 $('#goT').textContent=ov?L({es:'Elegí tu auto',en:'Choose your car',pt:'Escolha seu carro',it:'Scegli la tua macchina',fr:'Choisis ta voiture',de:'Wähle dein Auto'}):C.n;
 $('#goD').textContent=ov?hgPista():gk&&!gCo(gk)||st&&!canBuy(c)?gNota(c):`${tr(C.spec)}. ${tr(C.age)}.`;
 $('#bGo').style.display=ov||own?'none':'';$('#gOk').style.display=ov||st||!own?'none':''}
// correr con el auto que se está mirando
function gElige(){const c=HG.foc;if(HG.ov||gStory()||c===S.qs.cat)return;S.qs.cat=c;if(S.qs.mode==='chal')S.qs.mode='race';if(CATS[c].type!==TRACKS[S.qs.tr].type)S.qs.tr=typeTracks(CATS[c].type)[0];save();snd('ok');blip=.9;gOvUI()}
$('#bGo').onclick=gElige;$('#gPrev').onclick=()=>hgFocus(-1);$('#gNext').onclick=()=>hgFocus(1);
SCR.garage={
 move(cmd){if(HG.on&&HG.ov){if(cmd==='left'||cmd==='right')hgFocus(cmd==='left'?-1:1);return}const K=gKs(),i=K.indexOf(gk),n=K.length;
  if(cmd==='left'||cmd==='right')gAbre(K[i<0?(cmd==='left'?n-1:0):(i+(cmd==='left'?-1:1)+n)%n]);else if(gCo(gk))gColor(gk,cmd==='up'?-1:1)},
 ok(){if(HG.on&&HG.ov)hgVa(HG.foc);else if(gCo(gk))gColor(gk,1);else if(gk)buy(gk);else gElige()},
 tab(d){if(HG.on&&!HG.ov)hgFocus(d)},
 back(){if(HG.on&&!HG.ov&&!gStory()){hgBack();return}if(!gStory()&&player.ci!==S.qs.cat)preview(S.qs.cat);if(backTo==='career'){backTo='menu';openCareer()}else if(backTo==='home'){backTo='menu';toMenu()}else{backTo='menu';openPlay(true)}}};
// hangar: en Carrera rápida se abre la vista general con todos los autos; en el modo historia, directo al auto propio
function openGarage(){const ci=gCat();
 through(()=>{if(!player||player.ci!==ci)preview(ci);state='garage';gk=null;hgEnter(gStory()?ci:-1);show('garage');blip=.5})}
const GICO={motor:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 6.5h6v2h2.6l2 2.2H20V9h2v7h-2v-1.7h-2.4l-2 2.7H8.8L6.6 14.4H4.8v2H2.8V9.6h2v2.1h1.8l1.4-1.6V8.5H7z"/></svg>',
 trans:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M5 5v14M12 5v14M19 5v7H5"/><circle cx="5" cy="4.6" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="4.6" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="4.6" r="1.6" fill="currentColor" stroke="none"/><circle cx="5" cy="19.4" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="19.4" r="1.6" fill="currentColor" stroke="none"/></svg>',
 tires:'<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M12 2.6a9.4 9.4 0 1 1 0 18.8a9.4 9.4 0 0 1 0-18.8zM12 7.6a4.4 4.4 0 1 0 0 8.8a4.4 4.4 0 0 0 0-8.8zM12 10.4a1.6 1.6 0 1 1 0 3.2a1.6 1.6 0 0 1 0-3.2z"/></svg>',
 brakes:'<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M11 3.2a8.6 8.6 0 1 1 0 17.2a8.6 8.6 0 0 1 0-17.2zM11 9.4a2.4 2.4 0 1 0 0 4.8a2.4 2.4 0 0 0 0-4.8z"/><path d="M16.6 4.4c2.6 1.4 4.4 4.2 4.4 7.4s-1.8 6-4.4 7.4l-1.2-2.1c1.9-1 3.2-3 3.2-5.3s-1.3-4.3-3.2-5.3z" fill="#ff3b24"/></svg>',
 crew:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M1.8 7.4h3.6V6h3V4.6h9.8c1.6 0 2.9 1.3 2.9 2.9v2.2c0 1.6-1.3 2.9-2.9 2.9h-.5l1.2 7.6h-4.9l-1.2-7.6H8.4v-1.4h-3V9.8H1.8z"/><path d="M9.2 14h2l.5 3.2h-1.2c-.7 0-1.3-.6-1.3-1.3z" fill="#ff3b24"/></svg>',
 paint:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 2.8h5v2.6h1.6c1 0 1.8.8 1.8 1.8V20c0 .7-.5 1.2-1.2 1.2H6.8c-.7 0-1.2-.5-1.2-1.2V7.2c0-1 .8-1.8 1.8-1.8H8zM18.6 3.4l2.4-.8.4 1.2-2.4.8zM18.8 6.6h2.6v1.3h-2.6zM18.6 10.4l.4-1.2 2.4.8-.4 1.2z"/></svg>',
 det:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 16.4 13.2 3.6h4.6L7.6 16.4zM10 16.4 20.2 3.6H22v2.2L13.6 16.4zM3 18.6h19v2H3z"/></svg>'};
function t0to(st,v){let x=0,t=0;while(x<v&&t<40){x+=accOf(st,x)*.01;t+=.01}return t}
function statRows(ci,k){const u=gUps(ci),s=catStats(ci,u),u2=Object.assign({},u);if(k&&u2[k]!==undefined&&u2[k]<MAXL)u2[k]++;const n=catStats(ci,u2),mx=catStats(ci,{motor:5,trans:5,tires:5,brakes:5}),mn=catStats(ci,null),pt=l=>crewT(ci,l),ps=l=>dec(pt(l),1)+' s';
 const F=CATS[ci].type==='f',tv=F?27.78:16.67,vq=F?41.7:0,tl=F?'0 a 100 km/h':'0 a 60 km/h';
 const a=t0to(s,tv),an=t0to(n,tv),amx=t0to(mx,tv),amn=t0to(mn,tv),g=x=>dec(x/9.81,2)+' g';
 return[['Velocidad máx',s.vmax,n.vmax,mn.vmax*.85,mx.vmax,kmh(vPun(s)),kmh(vPun(n))],[tl,amn*1.25-a,amn*1.25-an,0,amn*1.25-amx,dec(a,2)+' s',dec(an,2)+' s'],
  [F?'Agarre a 150 km/h':'Agarre lateral',latOf(s,vq),latOf(n,vq),latOf(mn,vq)*.8,latOf(mx,vq),g(latOf(s,vq)),g(latOf(n,vq))],[F?'Frenada a 150 km/h':'Frenada',brkOf(s,vq),brkOf(n,vq),brkOf(mn,vq)*.8,brkOf(mx,vq),g(brkOf(s,vq)),g(brkOf(n,vq))],
  // menos segundos, barra más larga
  ...(F?[[CATS[ci].pit?'Cambio de gomas':'Cambio de nariz',-pt(u.crew|0),-pt(u2.crew|0),-pt(0)*1.12,-pt(MAXL),ps(u.crew|0),ps(u2.crew|0)]]:[])]}
function barsHTML(ci,k){return `<div class="bars swap">${statRows(ci,k).map(([n,v,vn,lo,hi,t])=>{const p=x=>clamp((x-lo)/(hi-lo)*100,3,100);return `<div class="bar"><span>${n}</span><span class="t"><i class="n" style="width:${p(vn)}%"></i><i style="width:${p(v)}%"></i></span><em>${t}</em></div>`}).join('')}</div>`}
// desarrollo: solo en el modo historia, al cerrar una temporada sin cambiar de escudería ni de categoría, hasta la primera fecha
const canDev=ci=>backTo==='career'&&!!S.car&&S.car.ci===ci&&!!S.car.dev&&S.car.round===0;
const devNote=ci=>ci===CATS.length-1&&S.car&&S.car.ci===ci?L({es:'Desarrollo cerrado: el auto queda como está durante la temporada. Se abre al terminarla, si seguís en la misma escudería.',en:'Development closed: the car stays as it is during the season. It opens at the end, if you stay with the same team.',pt:'Desenvolvimento fechado: o carro fica como está durante a temporada. Abre no fim, se você seguir na mesma equipe.',it:'Sviluppo chiuso: la macchina resta com’è per tutta la stagione. Si apre alla fine, se resti nello stesso team.',fr:'Développement fermé : la voiture reste telle quelle pendant la saison. Il s’ouvre à la fin, si tu restes dans la même équipe.',de:'Entwicklung geschlossen: Das Auto bleibt während der Saison, wie es ist. Sie öffnet am Ende, wenn du im selben Team bleibst.'})
 :L({es:'El equipo hace una sola mejora por temporada: la elegís al firmar.',en:'The team makes one upgrade per season: you choose it when you sign.',pt:'A equipe faz uma só melhoria por temporada: você escolhe ao assinar.',it:'Il team fa una sola miglioria a stagione: la scegli quando firmi.',fr:'L’équipe ne fait qu’une amélioration par saison : tu la choisis en signant.',de:'Das Team macht ein Upgrade pro Saison: Du wählst es bei der Unterschrift.'});
const gPips=n=>`<span class="pips" aria-label="${n}/5">${[0,1,2,3,4].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
const gVal=k=>{const c=gCo(k);return c?`<i class="gsw" style="background:${hexs(c[0][c[1]][0])}"></i>`:gPips(gUps(gCat())[k]|0)};
// de "350 km/h" y "353 km/h" a "350 → 353 km/h"
const gDe=(a,b)=>{const x=a.split(' '),y=b.split(' ');return (x.slice(1).join(' ')===y.slice(1).join(' ')?x[0]:a)+' <i>→</i> '+b};
function gDet(k){const ci=gCat(),P=gCo(k);
 if(P)return`<p>${k==='paint'?'Color principal de la carrocería, el buzo y el casco.':'Color de las franjas, el número y los detalles del casco.'} No tiene costo.</p><div class="sws">${P[0].map((p,i)=>`<button class="sw${i===P[1]?' on':''}" style="background:${hexs(p[0])}" aria-label="${p[1]}" data-c="${i}"></button>`).join('')}</div>`;
 const u=UPG.find(x=>x.k===k),l=gUps(ci)[k]|0,max=l>=MAXL,c=max?0:costOf(ci,l,k),can=!max&&S.coins>=c,R=statRows(ci,k)[{motor:0,trans:1,tires:2,brakes:3,crew:4}[k]],rk=i=>dec(CREWL.e[i]*100,CREWL.e[i]*100%1?1:0)+' %';
 const d=k!=='crew'?u.d:CATS[ci].pit?L({es:'La parada dura menos y es más difícil que se trabe una tuerca.',en:'Shorter pit stops, and a stuck wheel nut is less likely.',pt:'A parada dura menos e é mais difícil uma porca travar.',it:'La sosta dura meno ed è più difficile che un dado si blocchi.',fr:'L’arrêt dure moins et un écrou se bloque moins souvent.',de:'Kürzere Stopps, und eine Radmutter klemmt seltener.'})
  :L({es:'Cambian la nariz y el alerón en menos tiempo cuando los rompés.',en:'They change the nose and the rear wing in less time when you break them.',pt:'Trocam o bico e a asa em menos tempo quando você os quebra.',it:'Cambiano musetto e ala in meno tempo quando li rompi.',fr:'Ils changent le museau et l’aileron en moins de temps quand tu les casses.',de:'Sie wechseln Nase und Heckflügel schneller, wenn du sie kaputt fährst.'});
 const f=(n,a,b)=>`<span class="gst"><span>${n}</span> <b>${max?a:gDe(a,b)}</b></span>`;
 return`<div class="gmd"><p>${d}</p>${f(R[0],R[5],R[6])}${k==='crew'&&CATS[ci].pit?f('Tuerca trabada',rk(l),rk(Math.min(l+1,MAXL))):''}</div>${canBuy(ci)?`<div class="gma"><button class="cta sm gbuy" ${can?'':'disabled'}>${max?tr('Nivel máximo'):L({es:'Instalar por ',en:'Install for ',pt:'Instalar por ',it:'Monta per ',fr:'Monter pour ',de:'Einbauen für '})+money(c).replace(/ /g,'\u00a0')}</button>${!max&&!can?`<small>${L({es:'Te faltan ',en:'You need ',pt:'Faltam ',it:'Ti mancano ',fr:'Il te manque ',de:'Dir fehlen '})}${money(c-S.coins)}</small>`:''}</div>`:''}`}
// arma la tira; el contenido de cada mejora se escribe recién al abrirla
function gTira(){const K=gKs(),B=$('#gList');if(!K.includes(gk))gk=null;B.classList.toggle('ab',!!gk);
 B.innerHTML=K.map(k=>{const u=UPG.find(x=>x.k===k),n=u?u.n:k==='paint'?'Pintura':'Detalles';return`<div class="gm${k===gk?' on':''}" data-k="${k}"><button class="gmh" aria-expanded="${k===gk}"><i class="ic" aria-hidden="true">${GICO[k]}</i><b>${n}</b><span class="v">${gVal(k)}</span></button><div class="gmx">${k===gk?gDet(k):''}</div></div>`}).join('');
 B.querySelectorAll('.gm').forEach(e=>{e.firstChild.onclick=()=>gAbre(e.dataset.k===gk?null:e.dataset.k);gAta(e)});gOvUI();gHints()}
function gAta(e){const k=e.dataset.k,b=e.querySelector('.gbuy');if(b)b.onclick=()=>buy(k);e.querySelectorAll('.sw').forEach(x=>x.onclick=()=>gPone(k,+x.dataset.c))}
const gEl=k=>k&&$('#gList').querySelector(`[data-k="${k}"]`);
function gAbre(k){if(k===gk)return;const o=gEl(gk),e=gEl(k);gk=k;snd(k?'tab':'move');if(o){o.classList.remove('on');o.firstChild.setAttribute('aria-expanded','false');setTimeout(()=>{if(!o.classList.contains('on'))o.lastChild.innerHTML=''},450)}
 if(e){e.lastChild.innerHTML=gDet(k);gAta(e);e.classList.add('on');e.firstChild.setAttribute('aria-expanded','true')}$('#gList').classList.toggle('ab',!!e);gOvUI();gHints()}
// después de instalar o de cambiar un color: se actualiza en el lugar, sin volver a armar la tira
function gFila(k){const e=gEl(k);if(!e)return;e.querySelector('.v').innerHTML=gVal(k);if(k===gk){e.lastChild.innerHTML=gDet(k);gAta(e)}}
function gPone(k,v){const o=gCo(k)[1];if(v===o)return;if(k==='paint')S.color=v;else S.det=v;save();snd('move');preview(gCat(),trk.ti);gFila(k);const w=gEl(k).querySelectorAll('.sw');SOFT.ring(w[o],w[v],$('#gList'),-12)}
const gColor=(k,d)=>{const[P,v]=gCo(k);gPone(k,(v+d+P.length)%P.length)};
function buy(k){const ci=gCat(),u=gUps(ci),l=u[k]|0;if(!canBuy(ci)||l>=MAXL||S.coins<costOf(ci,l,k)){snd('deny');return}const from=S.coins;S.coins-=costOf(ci,l,k);u[k]=l+1;save();
 if(player){player.st=catStats(ci,u);player.m.b.position.y=.05;setTimeout(()=>player&&(player.m.b.position.y=0),110)}snd('buy');blip=1;
 countTo($$('#garage .cv')[0],from,S.coins);gFila(k)}

/* ================= ajustes ================= */
const vol=[...Array(11).keys()].map(String);
const TABS=['Manejo','Controles','Pantalla','Sonido','Datos'];
const TABSUB=['Dificultad, carrera y ayudas','Dirección, sensibilidad y vibración','Idioma, cámara, HUD y gráficos','Motor, efectos, ambiente y música','Partida, comentarios y créditos'];
const TABI=['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="12" cy="12" r="8.7"/><path d="M3.6 11.3c2.6-1 5.4-1.4 8.4-1.4s5.8.4 8.4 1.4M12 14.4v6.2" stroke-linecap="round"/><circle cx="12" cy="12.6" r="2.1" fill="currentColor" stroke="none"/></svg>',
 '<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M7.3 6.6h9.4c2.5 0 4.3 1.8 4.8 4.4l.9 5c.3 1.9-1.7 3.2-3.3 2.1l-3-2.1H7.9l-3 2.1c-1.6 1.1-3.6-.2-3.3-2.1l.9-5c.5-2.6 2.3-4.4 4.8-4.4zM7.2 9.4v1.7H5.5v1.6h1.7v1.7h1.6v-1.7h1.7v-1.6H8.8V9.4zM15.5 10.3a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0-2.2 0zM17.3 12.9a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0-2.2 0z"/></svg>',
 '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2.6" y="4" width="18.8" height="12.6" rx="1.4"/><path d="M8.4 20.4h7.2M12 16.6v3.8" stroke-linecap="round"/></svg>',
 '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 9.1h3.7L12 5v14l-4.9-4.1H3.4z"/><path d="M15.3 8.7a4.7 4.7 0 0 1 0 6.6M18 6.1a8.3 8.3 0 0 1 0 11.8" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>',
 '<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M4.6 3h11.9L21 7.5v12A1.5 1.5 0 0 1 19.5 21h-15A1.5 1.5 0 0 1 3 19.5v-15A1.5 1.5 0 0 1 4.6 3zM7 4.8v4.3h8.3V4.8zM6.3 13.1v6.1h11.4v-6.1z"/></svg>'];
const CHV=d=>`<svg viewBox="0 0 10 16" aria-hidden="true"><path d="${d<0?'M8 2 2 8l6 6':'M2 2l6 6-6 6'}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// controles de cada fila: Sí/No es un interruptor; una lista, ‹ valor › (las flechas cambian al toque); el volumen, barras
const isTog=s=>!!s.o&&s.o.length===2&&s.o[0]==='No';
const tog=v=>`<span class="tg${v?' on':''}" data-o="${v?0:1}" role="switch" aria-checked="${v?'true':'false'}"></span>`;
const scyc=(o,v)=>`<span class="cyc"><i data-d="-1" role="button" aria-label="Anterior">${CHV(-1)}</i><b>${o[v]??''}</b><i data-d="1" role="button" aria-label="Siguiente">${CHV(1)}</i></span>`;
const GO=`<i class="go" aria-hidden="true">${CHV(1)}</i>`;
const SETS=[
 {t:0,k:'diff',n:'Dificultad',o:DIFFS.map(d=>d.n),d:'Ritmo y errores de los rivales: en los niveles altos doblan más rápido y frenan más tarde, con casi el mismo auto. Sin clasificación también define dónde largás: adelante en Fácil, a mitad de grilla en Intermedio, más atrás en Difícil y último en Extremo.'},
 {t:0,k:'len',n:'Duración de carrera',o:['Corta','Normal','Larga'],d:'Las vueltas dependen del circuito: en Normal la carrera dura unos 5 minutos en karting y unos 8 en Fórmula Mundial. Corta es la mitad y Larga, el doble. Vale para el modo historia y la carrera rápida.'},
 {t:0,k:'grid',n:'Grilla',o:['Real','Corta'],d:'Real: 22 autos, como el Mundial y la F2 (en F3, Regional, F4 y karting la grilla real es más larga; se limita a 22 para que el celular no sufra). Corta: 12 autos en fórmula y 10 en karting, para teléfonos más lentos. En el modo historia, achicarla se aplica desde la temporada siguiente.'},
 {t:0,k:'quali',n:'Clasificación',o:['No','Sí'],d:'En el modo historia, antes de cada carrera hay una clasificación con el formato real de la categoría: cronometrada en karting, sesión única en F4, Regional, F3 y F2, y Q1, Q2 y Q3 con eliminación en Fórmula Mundial. Tu tiempo define dónde largás. Sin clasificación, largás según la dificultad.'},
 {t:0,k:'wk',n:'Fin de semana',o:['Real','Corto'],d:'Formato de cada fecha del modo historia. Real: todas las sesiones de la categoría, con sprints, carreras de grilla invertida y segunda clasificación donde corresponde. Corto: una clasificación y la carrera principal.'},
 {t:0,k:'ghost',n:'Fantasma',o:['No','Sí'],d:'En contrarreloj y clasificación corre con vos una copia transparente de tu mejor vuelta en ese circuito y esa categoría. Se guarda en el teléfono.'},
 {t:0,k:'auto',n:'Acelerador automático',o:['No','Sí'],d:'El auto acelera solo y vos manejás la dirección y el freno. Saca el pedal derecho de la pantalla.'},
 {t:0,k:'gbox',n:'Caja de cambios',o:['Automática','Manual'],d:'Solo en monoplazas. Manual: subís y bajás con los botones + y − junto a los pedales (E y Q en teclado). Si te pasás de vueltas el limitador corta, y un rebaje muy pasado se rechaza. En boxes la caja vuelve a automática.'},
 {t:0,k:'tl',n:'Límites de pista',o:['Sin control','Normal','Estricto'],d:'Salir de la pista sin perder ritmo es una advertencia; con tres te muestran la bandera blanca y negra y desde la cuarta son 5 s. Normal cuenta las salidas más allá del piano; Estricto, las cuatro ruedas pasando la línea blanca.'},
 {t:0,k:'com',n:'Comisarios',o:['No','Sí'],d:'Revisan cada choque: el responsable recibe 5 o 10 s, y un roce no se sanciona. Vale también para los rivales. El cambio corre desde la próxima carrera.'},
 {t:0,k:'assist',n:'Asistencia de dirección',o:['No','Sí'],d:'Al soltar la dirección el auto se alinea solo con la pista. No dobla por vos: corrige los desvíos chicos para que vayas derecho y prolijo.'},
 {t:0,k:'abs',n:'Asistencia de frenada',o:['No','Sí'],d:'Si llegás muy rápido a una curva, el auto frena solo lo justo y no bloquea las ruedas. Es más lento que un buen frenaje manual.'},
 {t:2,k:'pod',n:'Ceremonia de podio',o:['Siempre','Si subís','Nunca'],d:'Al terminar la carrera, los tres primeros suben al podio: saludo, trofeo y champagne. Se puede saltear con Seguir.'},
 {t:0,k:'line',n:'Línea ideal',o:['No','Sí'],d:'Dibuja la trazada sobre el asfalto. En rojo, los tramos donde hay que frenar con tu auto actual.'},
 {t:1,k:'steer',n:'Dirección táctil',o:['Flechas','Volante','Inclinación'],d:'Flechas: dos botones; un toque corrige poco y mantener aprieta el giro de a poco. Tocá varias veces seguidas para sostener un giro intermedio. Volante: arrastralo en círculo y vuelve solo al centro. Inclinación: girá el teléfono como un volante.'},
 {t:1,k:'ssens',n:'Sensibilidad de dirección',r:[1,100],d:'De 1 a 100 %. Más alto: las flechas llegan antes al tope y el volante pide menos giro del dedo (57 grados a 50 %, 47 a 100 %). Más bajo: más fino cerca del centro, para correcciones chicas a alta velocidad. Entre 35 y 60 % es el rango recomendado; arriba de 60 es muy directo. A cualquier valor, a fondo el auto nunca dobla más de lo que el agarre permite.'},
 {t:1,k:'tsens',n:'Sensibilidad de inclinación',r:[1,100],d:'Cuánto hay que girar el teléfono para doblar a fondo: de 34 grados (1 %) a 12 grados (100 %). 50 % son 23 grados.'},
 {t:1,k:'tinv',n:'Invertir inclinación',o:['No','Sí'],d:'Si al inclinar a la derecha el auto dobla a la izquierda, activalo.'},
 {t:1,k:'calib',n:'Centrar inclinación',act:1,d:'Sostené el teléfono como vas a jugar y elegí esta opción. En carrera también está el botón Centrar.'},
 {t:1,k:'hand',n:'Lado de la dirección',o:['Izquierda','Derecha'],d:'Lado de la pantalla para las flechas o el volante. Los pedales van del otro lado.'},
 {t:1,k:'btn',n:'Tamaño de los controles',o:['Chico','Normal','Grande','Enorme'],d:'Agranda las flechas, el volante, los pedales y los botones de cambio. Grande y Enorme sirven en tablets o con dedos grandes.'},
 {t:1,k:'tut',n:'Tutorial',act:1,d:'Práctica guiada de unos dos minutos en la pista del menú, sin rivales: acelerar, doblar, frenar, cambiar la cámara y llegar a la meta. Usa los controles que tengas elegidos.'},
 {t:1,k:'vib',n:'Vibración',o:['No','Sí'],d:'Vibra en choques y toques con otros autos. Solo en Android con navegador compatible.'},
 {t:2,k:'lang',n:'Idioma',o:LANGS.map(l=>l[1]),d:'Idioma de los menús, la historia y la carrera. Cambia al tocar Aplicar: el juego se recarga y no se pierde nada.'},
 {t:2,k:'cam',n:'Cámara',o:['Lejana','Cercana','Cabina','Capó','Alta'],d:'Lejana y Alta muestran más pista hacia adelante y son las más fáciles. Cabina pone la cámara en el casco y Capó arriba de la toma de aire: más velocidad, menos visión de los costados. En carrera se cambia con el botón de cámara o la tecla C.'},
 {t:2,k:'mirror',n:'Retrovisor',o:['No','Sí'],d:'Espejo arriba al centro con lo que viene atrás. Cuesta algo de rendimiento: en celulares lentos conviene apagarlo.'},
 {t:2,k:'barr',n:'Desenfoque por velocidad',o:['No','Sí'],d:'A mucha velocidad, lo que pasa cerca se ve barrido, como en una filmación real. Solo en calidad Ultra.'},
 {t:2,k:'hud',n:'Tamaño del HUD',o:['Chico','Normal','Grande'],d:'Escala la torre de posiciones, el cronómetro, el minimapa, el retrovisor y el velocímetro.'},
 {t:2,k:'unit',n:'Velocidad en',o:['km/h','mph'],d:'Unidad del velocímetro y del garage.'},
 {t:2,k:'q',n:'Calidad gráfica',o:['Ultra','Alta','Media','Baja'],d:'Ultra: asfalto, agua, luces y sombras con el máximo detalle; para celulares de gama media alta y computadoras. En el celular mantiene un ritmo parejo de cuadros y, si el equipo se calienta, baja la nitidez antes de sacar efectos. Alta y Media bajan la resolución y el detalle de las sombras. Baja apaga sombras y barniz: lo más fluido en celulares de gama baja. Si el juego no llega a un ritmo fluido, baja un escalón solo.'},
 {t:2,k:'fpsv',n:'Mostrar FPS',o:['No','Sí'],d:'Muestra arriba, junto al cronómetro, cuántos cuadros por segundo dibuja tu teléfono en carrera. Sirve para elegir la calidad gráfica: con 45 parejos o más va fluido; por debajo de 30, conviene bajar la calidad. El promedio de tu última carrera se agrega solo al mensaje de Enviar comentario.'},
 {t:2,k:'full',n:'Pantalla completa',o:['No','Sí'],d:'Oculta las barras del navegador. Algunos navegadores no lo permiten dentro de esta página.'},
 {t:3,k:'eng',n:'Motor',o:vol,d:'Volumen del motor propio y de los rivales, de 0 a 10.'},
 {t:3,k:'sfx',n:'Efectos',o:vol,d:'Neumáticos, choques, piano, semáforo y menús, de 0 a 10.'},
 {t:3,k:'amb',n:'Ambiente',o:vol,d:'Público en la tribuna y viento de fondo, de 0 a 10.'},
 {t:3,k:'mus',n:'Música',o:vol,d:'Música de los menús, de 0 a 10. En carrera se apaga para que escuches el motor.'},
 {t:4,k:'exp',n:'Exportar partida',act:1,d:'Arma un código con todo tu progreso: modo historia, plata, mejoras, piloto, récords y fantasmas. Copialo o descargalo y guardalo fuera del navegador: si se borran los datos del navegador, con el código lo recuperás.'},
 {t:4,k:'imp',n:'Importar partida',act:1,d:'Pegá un código exportado o abrí el archivo guardado. Reemplaza el progreso de este dispositivo por el del código; los ajustes vienen incluidos.'},
 {t:4,k:'fb',n:'Enviar comentario',act:1,d:'Abre tu app de correo con un mensaje para Rise GP. Contá qué te gustó, qué cambiarías o qué falló. El mensaje ya trae la versión del juego, el modelo de pantalla y el rendimiento de tu última carrera, para entender mejor qué pasó. Lo mandás vos: el juego no envía nada solo.'},
 {t:4,k:'err',n:'Informe de errores',act:1,d:'Si el juego falló, acá quedan los últimos errores con los datos del teléfono. Copialo y mandalo para que se pueda arreglar. No incluye tu partida ni datos personales.'},
 {t:4,k:'cred',n:'Créditos',act:1,d:'Autores y licencias de los modelos, los datos de los circuitos, las texturas y la tipografía.'},
 {t:4,k:'reset',n:'Borrar progreso',act:1,d:'Vuelve a $ 600, borra el modo historia, las mejoras y los récords. Los ajustes se mantienen. Pide confirmación.'}];
let sTab=0,resetArm=false;
/* partida: todas las claves risegp.* del navegador (progreso, ajustes y fantasmas) comprimidas en un código de texto */
const b64e=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)},b64d=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function svPack(){const o={v:1,t:Date.now(),k:{}};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('risegp.')&&k!==RET.K)o.k[k]=localStorage.getItem(k)}
 const js=new TextEncoder().encode(JSON.stringify(o));
 if(window.CompressionStream){const z=new Uint8Array(await new Response(new Blob([js]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());return 'RISE1'+b64e(z)}return 'RISE0'+b64e(js)}
async function svUnpack(t){t=(t||'').replace(/\s+/g,'');if(!/^(RISE|APEX)[01]/.test(t)||t.length>3e6)throw 0;let u=b64d(t.slice(5));
 if(t[4]==='1'){if(!window.DecompressionStream)throw 1;u=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
 const o=JSON.parse(new TextDecoder().decode(u));if(o&&o.k&&typeof o.k==='object'){const k2={};for(const k in o.k)if(typeof o.k[k]==='string')k2[k.startsWith('apexkart.')?'risegp.'+k.slice(9):k]=o.k[k];o.k=k2}const m=o&&o.k&&JSON.parse(o.k[KEY]||'null');if(!m||typeof m!=='object'||!m.set)throw 0;return o}
// rango de ajustes: arrastrar el dedo o el mouse sobre la barra fija el valor
document.addEventListener('pointerdown',e=>{const r=e.target.closest('.rng');if(!r||cur!=='settings'&&!r.closest('#tutBox.sens'))return;e.preventDefault();e.stopPropagation();const s=SETS.find(x=>x.k===r.dataset.r),bar=r.querySelector('i');let last=-1;
 const at=ev=>{const b=lrect(bar),px=lpt(ev).x;const v=Math.round(s.r[0]+clamp((px-b.left)/b.width,0,1)*(s.r[1]-s.r[0]));if(v!==last){last=v;S.set[s.k]=v;if(cur!=='settings'){TUT.t=0;TUT.toco=1}bar.style.setProperty('--p',((v-s.r[0])/(s.r[1]-s.r[0])*100)+'%');r.querySelector('b').textContent=v+' %'}};
 const L3=['pointermove','pointerup','pointercancel'],off=()=>L3.forEach((t,i)=>window['remove'+'EventListener'](t,i?up:mv,true));
 const mv=ev=>{if(ev.pointerId===e.pointerId)at(ev)},up=ev=>{if(ev.pointerId!==e.pointerId)return;off();save();snd('move')};
 at(e);L3.forEach((t,i)=>addEventListener(t,i?up:mv,true))},true);
function svClose(){const p=$('#sPanel');if(p)p.remove()}
// exportar, importar, comentario e informe: una hoja encima de las filas, con el nombre de la opción y una cruz para cerrar
function svPanel(h,t){svClose();const it=$$('#sList .it')[selIx.settings??0],s=it&&SETS.find(x=>x.k===it.dataset.s);
 const d=document.createElement('div');d.id='sPanel';d.className='svp';d.setAttribute('role','dialog');
 d.innerHTML=`<div class="svh"><b>${s?s.n:''}</b><button class="svx" aria-label="${L({es:'Cerrar',en:'Close',pt:'Fechar',it:'Chiudi',fr:'Fermer',de:'Schließen'})}"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>${t?`<p class="svt">${t}</p>`:''}${h}`;
 $('#settings .spanel').appendChild(d);d.querySelector('.svx').onclick=()=>{snd('back');svClose()};return d}
async function svExport(){snd('ok');let code='';try{code=await svPack()}catch(e){sDesc(L({es:'No se pudo armar el código en este navegador.',en:"Couldn't build the code in this browser.",pt:'Não foi possível montar o código neste navegador.',it:'Impossibile creare il codice in questo browser.',fr:'Impossible de créer le code dans ce navigateur.',de:'Der Code ließ sich in diesem Browser nicht erstellen.'}));return}
 const kb=(code.length/1024).toFixed(1).replace('.',LANG==='en'?'.':',');
 const d=svPanel(`<textarea id="svCode" readonly spellcheck="false" aria-label="${L({es:'Código de partida',en:'Save code',pt:'Código do jogo salvo',it:'Codice di salvataggio',fr:'Code de sauvegarde',de:'Speichercode'})}"></textarea><div class="svb"><button id="svCopy">${L({es:'Copiar',en:'Copy',pt:'Copiar',it:'Copia',fr:'Copier',de:'Kopieren'})}</button><button id="svDl">${L({es:'Descargar archivo',en:'Download file',pt:'Baixar arquivo',it:'Scarica file',fr:'Télécharger le fichier',de:'Datei laden'})}</button></div><small>${L({es:`${kb} KB. Guardalo en tus notas, un mail o un archivo.`,en:`${kb} KB. Keep it in your notes, an email or a file.`,pt:`${kb} KB. Guarde nas suas notas, em um e-mail ou em um arquivo.`,it:`${kb} KB. Conservalo nelle note, in un’email o in un file.`,fr:`${kb} Ko. Garde-le dans tes notes, un e-mail ou un fichier.`,de:`${kb} KB. Bewahr ihn in Notizen, in einer E-Mail oder in einer Datei auf.`})}</small>`,L({es:'Tu código de partida:',en:'Your save code:',pt:'Seu código do jogo salvo:',it:'Il tuo codice di salvataggio:',fr:'Ton code de sauvegarde :',de:'Dein Speichercode:'}));
 const ta=d.querySelector('#svCode');ta.value=code;ta.onclick=()=>ta.select();
 d.querySelector('#svCopy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch(e){try{ta.select();ok=document.execCommand('copy')}catch(_){}}snd(ok?'ok':'deny');d.querySelector('small').textContent=ok?L({es:'Copiado. Pegalo donde lo quieras guardar.',en:'Copied. Paste it wherever you want to keep it.',pt:'Copiado. Cole onde quiser guardar.',it:'Copiato. Incollalo dove vuoi conservarlo.',fr:'Copié. Colle-le où tu veux le garder.',de:'Kopiert. Füg ihn dort ein, wo du ihn aufbewahren willst.'}):L({es:'El navegador no dejó copiar: seleccioná el texto y copialo a mano, o descargá el archivo.',en:"The browser blocked copying: select the text and copy it by hand, or download the file.",pt:'O navegador não deixou copiar: selecione o texto e copie manualmente, ou baixe o arquivo.',it:'Il browser ha bloccato la copia: seleziona il testo e copialo a mano, oppure scarica il file.',fr:'Le navigateur a bloqué la copie : sélectionne le texte et copie-le à la main, ou télécharge le fichier.',de:'Der Browser hat das Kopieren blockiert: Markier den Text und kopier ihn von Hand oder lade die Datei herunter.'})};
 d.querySelector('#svDl').onclick=()=>{const a=document.createElement('a'),dt=new Date();a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download=`rise-gp-${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}.txt`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);snd('ok')}}
// comentario: arma un correo con los datos técnicos ya cargados y lo abre en la app de correo del teléfono.
// Si no hay app de correo (o el navegador no abre el enlace), queda a la vista la dirección para copiarla.
const FB_MAIL='risegp.dev@gmail.com';
function fbBody(){const h=document.documentElement,q=['Ultra','Alta','Media','Baja'][S.set.q]||S.set.q,f=typeof FPS!=='undefined'&&FPS.cnt?`${Math.round(FPS.sum/FPS.cnt)} de promedio, ${Math.round(FPS.min)} el peor momento`:'sin datos (todavía no corriste)';
 const e=typeof ERR!=='undefined'?ERR.log.slice(-3).reverse().map(x=>`- ${(x.m||'').slice(0,140)} (${x.st||'-'}, v${x.b||'?'})`).join('\n'):'';
 return [L({es:'Contanos acá qué te gustó, qué cambiarías o qué falló:',en:'Tell us what you liked, what you would change or what went wrong:',pt:'Conte aqui do que você gostou, o que mudaria ou o que falhou:',it:'Raccontaci cosa ti è piaciuto, cosa cambieresti o cosa non ha funzionato:',fr:'Dis-nous ce que tu as aimé, ce que tu changerais ou ce qui n’a pas marché :',de:'Erzähl uns, was dir gefallen hat, was du ändern würdest oder was nicht funktioniert hat:'}),'','','','---',
  `Rise GP ${typeof GVER!=='undefined'?GVER:''} (build ${typeof GBUILD!=='undefined'?GBUILD:'?'})${window.Capacitor?' app':' web'}`,
  `Pantalla: ${Math.round(vpW)}x${Math.round(vpH)}, densidad ${devicePixelRatio}, calidad ${q}, resolución dinámica ${Math.round((typeof dynS!=='undefined'?dynS:1)*100)} %`,
  `FPS última carrera: ${f}`,`Dispositivo: ${navigator.userAgent.slice(0,180)}`,e?'Últimos errores:\n'+e:'Sin errores registrados.'].join('\n')}
function fbHref(){return `mailto:${FB_MAIL}?subject=${encodeURIComponent('Rise GP: comentario')}&body=${encodeURIComponent(fbBody())}`}
function svFeedback(){snd('ok');const d=svPanel(`<p class="fbm">${L({es:'Se abre tu app de correo con el mensaje listo. Si no se abre, escribí a',en:'Your email app opens with the message ready. If it does not open, write to',pt:'Seu app de e-mail abre com a mensagem pronta. Se não abrir, escreva para',it:'Si apre la tua app di posta con il messaggio pronto. Se non si apre, scrivi a',fr:'Ton appli de messagerie s’ouvre avec le message prêt. Si elle ne s’ouvre pas, écris à',de:'Deine Mail-App öffnet sich mit der fertigen Nachricht. Falls nicht, schreib an'})} <b>${FB_MAIL}</b></p><div class="svb"><button id="fbGo">${L({es:'Abrir correo',en:'Open email',pt:'Abrir e-mail',it:'Apri email',fr:'Ouvrir l’e-mail',de:'Mail öffnen'})}</button><button id="fbCopy">${L({es:'Copiar mail',en:'Copy email',pt:'Copiar e-mail',it:'Copia email',fr:'Copier l’e-mail',de:'Adresse kopieren'})}</button></div><small></small>`);
 const open=()=>{const a=document.createElement('a');a.href=fbHref();a.rel='noopener';document.body.appendChild(a);a.click();a.remove()};
 d.querySelector('#fbGo').onclick=()=>{snd('ok');open()};
 d.querySelector('#fbCopy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(FB_MAIL);ok=true}catch(e){}snd(ok?'ok':'deny');d.querySelector('small').textContent=ok?L({es:'Mail copiado.',en:'Email copied.',pt:'E-mail copiado.',it:'Email copiata.',fr:'E-mail copié.',de:'Adresse kopiert.'}):FB_MAIL};
 open()}
function svErrors(){snd('ok');const txt=errReport(),n=ERR.log.length;
 const d=svPanel(`<textarea id="svCode" readonly spellcheck="false" aria-label="${L({es:'Informe de errores',en:'Error report',pt:'Relatório de erros',it:'Rapporto errori',fr:'Rapport d’erreurs',de:'Fehlerbericht'})}"></textarea><div class="svb"><button id="svCopy">${L({es:'Copiar',en:'Copy',pt:'Copiar',it:'Copia',fr:'Copier',de:'Kopieren'})}</button><button id="svClr">${L({es:'Vaciar',en:'Clear',pt:'Limpar',it:'Svuota',fr:'Vider',de:'Leeren'})}</button></div><small>${n?L({es:'Copialo y pegalo en el mensaje donde contás qué pasó.',en:'Copy it and paste it in the message where you describe what happened.',pt:'Copie e cole na mensagem em que você conta o que aconteceu.',it:'Copialo e incollalo nel messaggio in cui racconti cosa è successo.',fr:'Copie-le et colle-le dans le message où tu racontes ce qui s’est passé.',de:'Kopier ihn und füg ihn in die Nachricht ein, in der du erzählst, was passiert ist.'}):L({es:'No hay errores guardados.',en:'No errors saved.',pt:'Não há erros salvos.',it:'Nessun errore salvato.',fr:'Aucune erreur enregistrée.',de:'Keine Fehler gespeichert.'})}</small>`);
 const ta=d.querySelector('#svCode');ta.value=txt;ta.onclick=()=>ta.select();
 d.querySelector('#svCopy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(e){try{ta.select();ok=document.execCommand('copy')}catch(_){}}snd(ok?'ok':'deny');d.querySelector('small').textContent=ok?L({es:'Copiado.',en:'Copied.',pt:'Copiado.',it:'Copiato.',fr:'Copié.',de:'Kopiert.'}):L({es:'El navegador no dejó copiar: seleccioná el texto y copialo a mano.',en:"The browser didn't allow copying: select the text and copy it by hand.",pt:'O navegador não deixou copiar: selecione o texto e copie manualmente.',it:'Il browser non ha permesso di copiare: seleziona il testo e copialo a mano.',fr:'Le navigateur n’a pas permis de copier : sélectionne le texte et copie-le à la main.',de:'Der Browser hat das Kopieren nicht erlaubt: Markier den Text und kopier ihn von Hand.'})};
 d.querySelector('#svClr').onclick=()=>{errClear();snd('back');svClose();renderSets()}}
function svImport(){snd('ok');let arm=null;
 const d=svPanel(`<textarea id="svCode" spellcheck="false" placeholder="${L({es:'Pegá acá el código (empieza con RISE)',en:'Paste the code here (it starts with RISE)',pt:'Cole aqui o código (começa com RISE)',it:'Incolla qui il codice (inizia con RISE)',fr:'Colle le code ici (il commence par RISE)',de:'Code hier einfügen (beginnt mit RISE)'})}"></textarea><div class="svb"><button id="svLoad">${L({es:'Cargar partida',en:'Load save',pt:'Carregar jogo salvo',it:'Carica salvataggio',fr:'Charger la sauvegarde',de:'Spielstand laden'})}</button><label class="svf">${L({es:'Abrir archivo',en:'Open file',pt:'Abrir arquivo',it:'Apri file',fr:'Ouvrir un fichier',de:'Datei öffnen'})}<input type="file" accept=".txt,text/plain" hidden></label></div><small></small>`,L({es:'Pegá el código o abrí el archivo:',en:'Paste the code or open the file:',pt:'Cole o código ou abra o arquivo:',it:'Incolla il codice o apri il file:',fr:'Colle le code ou ouvre le fichier :',de:'Füg den Code ein oder öffne die Datei:'}));
 const ta=d.querySelector('#svCode'),msg=t=>d.querySelector('small').textContent=t;
 d.querySelector('input').onchange=async e=>{const f=e.target.files[0];if(f){ta.value=await f.text();msg(L({es:'Archivo leído. Tocá Cargar partida.',en:'File read. Tap Load save.',pt:'Arquivo lido. Toque em Carregar jogo salvo.',it:'File letto. Tocca Carica salvataggio.',fr:'Fichier lu. Touche Charger la sauvegarde.',de:'Datei gelesen. Tippe auf Spielstand laden.'}))}};
 d.querySelector('#svLoad').onclick=async()=>{let o;try{o=await svUnpack(ta.value)}catch(e){snd('deny');arm=null;msg(e===1?L({es:'Este navegador no puede leer códigos comprimidos. Probá con otro más nuevo.',en:"This browser can't read compressed codes. Try a newer one.",pt:'Este navegador não consegue ler códigos comprimidos. Tente com um mais novo.',it:'Questo browser non legge i codici compressi. Provane uno più recente.',fr:'Ce navigateur ne lit pas les codes compressés. Essaie avec un plus récent.',de:'Dieser Browser liest keine komprimierten Codes. Probier einen neueren.'}):L({es:'El código no es válido o está incompleto.',en:'The code is invalid or incomplete.',pt:'O código não é válido ou está incompleto.',it:'Il codice non è valido o è incompleto.',fr:'Le code n’est pas valide ou est incomplet.',de:'Der Code ist ungültig oder unvollständig.'}));return}
  const m=JSON.parse(o.k[KEY]),c=m.car&&CATS[m.car.ci]?m.car:null,when=new Date(o.t||Date.now()).toLocaleDateString(L({es:'es-AR',en:'en-GB',pt:'pt-BR',it:'it-IT',fr:'fr-FR',de:'de-DE'}));
  const sum=L({es:`Partida del ${when}: ${money(m.coins||0)}${c?', '+CATS[c.ci].n+', fecha '+(c.round+1):''}.`,en:`Save from ${when}: ${money(m.coins||0)}${c?', '+tr(CATS[c.ci].n)+', round '+(c.round+1):''}.`,pt:`Jogo salvo de ${when}: ${money(m.coins||0)}${c?', '+tr(CATS[c.ci].n)+', etapa '+(c.round+1):''}.`,it:`Salvataggio del ${when}: ${money(m.coins||0)}${c?', '+tr(CATS[c.ci].n)+', tappa '+(c.round+1):''}.`,fr:`Sauvegarde du ${when} : ${money(m.coins||0)}${c?', '+tr(CATS[c.ci].n)+', manche '+(c.round+1):''}.`,de:`Spielstand vom ${when}: ${money(m.coins||0)}${c?', '+tr(CATS[c.ci].n)+', Lauf '+(c.round+1):''}.`});
  if(arm!==ta.value){arm=ta.value;snd('deny');msg(sum+' '+L({es:'Reemplaza el progreso actual: tocá de nuevo para confirmar.',en:'It replaces your current progress: tap again to confirm.',pt:'Substitui o progresso atual: toque de novo para confirmar.',it:'Sostituisce i tuoi progressi attuali: tocca di nuovo per confermare.',fr:'Elle remplace ta progression actuelle : touche encore pour confirmer.',de:'Er ersetzt deinen aktuellen Fortschritt: Tippe zum Bestätigen noch mal.'}));return}
  try{/* la partida que entra queda como la más nueva: si no, al arrancar volvería la anterior */const q=JSON.parse(o.k[KEY]);q.sn=(S.sn|0)+1;o.k[KEY]=JSON.stringify(q);SAV.claves().forEach(SAV.saca);for(const k in o.k)if(k.startsWith('risegp.'))SAV.pone(k,o.k[k]);SAV.firme();SAV.cierra()}catch(e){snd('deny');msg(L({es:'No hay espacio para guardar la partida en este navegador.',en:'There is no room to store the save in this browser.',pt:'Não há espaço para guardar o jogo salvo neste navegador.',it:'Non c’è spazio per salvare la partita in questo browser.',fr:'Pas assez de place pour garder la partie dans ce navigateur.',de:'In diesem Browser ist kein Platz für den Spielstand.'}));return}
  snd('ok');msg(L({es:'Partida cargada. Reiniciando…',en:'Save loaded. Restarting…',pt:'Jogo salvo carregado. Reiniciando…',it:'Salvataggio caricato. Riavvio…',fr:'Sauvegarde chargée. Redémarrage…',de:'Spielstand geladen. Neustart…'}));setTimeout(()=>location.reload(),600)}}
/* idioma, gráficos y tamaños cambian toda la pantalla: tocar una opción solo la elige (queda en PEN) y recién cambia con «Aplicar» */
const PENK=['lang','q','hud','btn'];let PEN={},penArm=0,penT=0;
const penOn=()=>Object.keys(PEN).length>0;
function penUi(){const on=penOn(),r=$('#settings');r.classList.toggle('pen',on);$('#bSApl').disabled=!on;$('#sState').textContent=!on?'':penArm?'Hay cambios sin aplicar. Tocá Volver otra vez para descartarlos.':'lang'in PEN?'Al aplicar, el juego se recarga':'Cambios sin aplicar';$('#sState').classList.toggle('warn',!!penArm);
 $$('#sList .it').forEach(e=>e.classList.toggle('pend',e.dataset.s in PEN))}
function penPone(s,v){if(v===valReal(s))delete PEN[s.k];else PEN[s.k]=v;penArm=0;clearTimeout(penT);penUi()}
function penSaca(){PEN={};penArm=0;clearTimeout(penT);penUi()}
// el primer Volver con cambios pendientes avisa; el segundo, dentro de los 4 segundos, los descarta
function penFreno(){if(!penOn())return false;if(penArm){penSaca();return false}penArm=1;snd('deny');penUi();clearTimeout(penT);penT=setTimeout(()=>{penArm=0;penUi()},4000);return true}
function penAplica(){if(!penOn())return;audioInit();const P=PEN,lg='lang'in P;for(const k in P){if(k==='lang')S.set.lang=LANGS[P[k]][0];else S.set[k]=P[k]}save();snd('ok');if(lg){$('#bSApl').disabled=true;setTimeout(()=>location.reload(),180);return}
 penSaca();if('q'in P)applyQualityLive();if('hud'in P)applyHud();$$('#sList .it').forEach(e=>{const q=SETS.find(x=>x.k===e.dataset.s);if(q&&q.k in P)e.querySelector('.v').innerHTML=setV(q)})}
function valOf(s){return s.k in PEN?PEN[s.k]:valReal(s)}
function valReal(s){if(s.k==='full')return document.fullscreenElement?1:0;if(s.k==='lang')return Math.max(0,LANGS.findIndex(l=>l[0]===LANG));const v=S.set[s.k];return typeof v==='boolean'?(v?1:0):v}
function setV(s){if(s.k==='err'){const n=typeof ERR!=='undefined'?ERR.log.length:0;return `<span class="vt">${n?(n===1?L({es:'1 registrado',en:'1 logged',pt:'1 registrado',it:'1 registrato',fr:'1 enregistrée',de:'1 gespeichert'}):L({es:n+' registrados',en:n+' logged',pt:n+' registrados',it:n+' registrati',fr:n+' enregistrées',de:n+' gespeichert'})):L({es:'Sin errores',en:'No errors',pt:'Sem erros',it:'Nessun errore',fr:'Aucune erreur',de:'Keine Fehler'})}</span>`+GO}if(s.k==='exp'||s.k==='imp'||s.k==='cred'||s.k==='fb'||s.k==='tut')return GO;if(s.k==='reset')return resetArm?'<b style="color:#ff5a45">Tocá de nuevo para confirmar</b>':GO;if(s.k==='calib')return `<span class="vt">${tilt.ok?'Listo para centrar':'Sin sensor'}</span>`;if(s.r){const v=valOf(s);return `<span class="rng" data-r="${s.k}"><i style="--p:${((v-s.r[0])/(s.r[1]-s.r[0])*100).toFixed(1)}%"></i><b>${v} %</b></span>`}return s.o===vol?lvl(valOf(s)):isTog(s)?tog(valOf(s)):scyc(s.o,valOf(s))}
function renderTabs(){$('#sTabs').innerHTML=TABS.map((t,i)=>`<button class="it${i===sTab?' sel':''}" data-tab="${i}" aria-pressed="${i===sTab}"><i class="ic" aria-hidden="true">${TABI[i]}</i><span class="tx"><b>${t}</b><small>${TABSUB[i]}</small></span></button>`).join('');$$('#sTabs .it').forEach(b=>b.onclick=()=>setTab(+b.dataset.tab))}
function setTab(i){if(i===sTab)return;const M=SOFT.mark($('#sTabs'));sTab=(i+TABS.length)%TABS.length;resetArm=false;svClose();snd('tab');renderTabs();SOFT.play(M);selIx.settings=0;renderSets(true);$('#sList').scrollTop=0}
function renderSets(anim){const L=SETS.filter(s=>s.t===sTab&&!(s.k==='tut'&&backTo==='pause')),i0=clamp(selIx.settings??0,0,L.length-1);selIx.settings=i0;
 $('#sList').innerHTML=L.map(s=>`<button class="it" data-s="${s.k}"><span class="sl">${s.n}</span><span class="v">${setV(s)}</span></button>`).join('');
 $$('#sList .it').forEach((e,j)=>{e.classList.toggle('sel',j===i0);e.style.setProperty('--i',j);if(anim)e.style.animation=`inL .3s var(--e) both ${j*30}ms`});
 const it=$$('#sList .it')[i0];if(it)requestAnimationFrame(()=>moveCursor(it,true));$('#sDesc').textContent=L[i0].d;penUi()}
const sDesc=t=>{const d=$('#sDesc');d.textContent=t};
// créditos a pantalla completa: los nombres suben en cascada, como al final de una película. Se cierran con la X, con atrás o al terminar
function openCredits(){if($('#credits'))return;const C=[
 [L({es:'Modelos 3D',en:'3D models',pt:'Modelos 3D',it:'Modelli 3D',fr:'Modèles 3D',de:'3D-Modelle'}),[[L({es:'Personas',en:'People',pt:'Pessoas',it:'Persone',fr:'Personnages',de:'Personen'}),'MakeHuman',L({es:'CC0 · cuerpo y caras; el buzo es propio, con la tela simulada',en:'CC0 · body and faces; the suit is our own, with simulated cloth',pt:'CC0 · corpo e rostos; o macacão é próprio, com o tecido simulado',it:'CC0 · corpo e volti; la tuta è nostra, con tessuto simulato',fr:'CC0 · corps et visages ; la combinaison est à nous, avec un tissu simulé',de:'CC0 · Körper und Gesichter; der Anzug ist von uns, mit simuliertem Stoff'})],
  [L({es:'Movimientos',en:'Movement',pt:'Movimentos',it:'Movimento',fr:'Mouvement',de:'Bewegung'}),'Microsoft Rocketbox · © 2020 Microsoft',L({es:'MIT · capturas de personas reales adaptadas a nuestro esqueleto',en:'MIT · captures of real people adapted to our skeleton',pt:'MIT · capturas de pessoas reais adaptadas ao nosso esqueleto',it:'MIT · riprese di persone reali adattate al nostro scheletro',fr:'MIT · captures de vraies personnes adaptées à notre squelette',de:'MIT · Aufnahmen echter Menschen, an unser Skelett angepasst'})],
  [L({es:'Público',en:'Crowd',pt:'Público',it:'Pubblico',fr:'Public',de:'Publikum'}),'Microsoft Rocketbox · © 2020 Microsoft',L({es:'MIT · imágenes hechas con sus modelos 3D',en:'MIT · images made with its 3D models',pt:'MIT · imagens feitas com seus modelos 3D',it:'MIT · immagini create con i suoi modelli 3D',fr:'MIT · images créées avec ses modèles 3D',de:'MIT · Bilder aus den 3D-Modellen'})],
  [L({es:'Movimiento de arrodillarse',en:'Kneeling movement',pt:'Movimento de ajoelhar',it:'Movimento in ginocchio',fr:'Mouvement à genoux',de:'Bewegung im Knien'}),'Universal Animation Library · Quaternius','CC0'],
  [L({es:'Casco de los mecánicos',en:'Pit crew helmet',pt:'Capacete dos mecânicos',it:'Casco dei meccanici',fr:'Casque des mécaniciens',de:'Helm der Boxencrew'}),'«Racing helmet» · mizucorp4 (Sketchfab)',L({es:'CC BY 4.0 · visera, franja y colores modificados',en:'CC BY 4.0 · visor, stripe and colours modified',pt:'CC BY 4.0 · viseira, faixa e cores modificadas',it:'CC BY 4.0 · visiera, banda e colori modificati',fr:'CC BY 4.0 · visière, bande et couleurs modifiées',de:'CC BY 4.0 · Visier, Streifen und Farben geändert'})],
  ['Karts','«3d Kart go» · koushik-gallery (CGTrader)',L({es:'Royalty Free · reducido y con la pintura del juego',en:'Royalty Free · reduced and repainted for the game',pt:'Royalty Free · reduzido e com a pintura do jogo',it:'Royalty Free · ridotto e ridipinto per il gioco',fr:'Royalty Free · réduit et repeint pour le jeu',de:'Royalty Free · für das Spiel reduziert und neu lackiert'})],
  [L({es:'Fórmulas, volante y conductor',en:'Formula cars, wheel and driver',pt:'Fórmulas, volante e piloto',it:'Monoposto, volante e pilota',fr:'Monoplaces, volant et pilote',de:'Formelautos, Lenkrad und Fahrerfigur'}),'CGTrader',L({es:'Royalty Free · adaptados para el juego',en:'Royalty Free · adapted for the game',pt:'Royalty Free · adaptados para o jogo',it:'Royalty Free · adattati al gioco',fr:'Royalty Free · adaptés au jeu',de:'Royalty Free · für das Spiel angepasst'})]]],
 [L({es:'Pistas',en:'Tracks',pt:'Pistas',it:'Circuiti',fr:'Circuits',de:'Strecken'}),[[L({es:'Trazados de Fórmula',en:'Formula layouts',pt:'Traçados de Fórmula',it:'Tracciati di formula',fr:'Tracés de formule',de:'Formelstrecken'}),'bacinger/f1-circuits · © Tomislav Bacinger','MIT'],
  [L({es:'Kartódromos y tribunas',en:'Kart tracks and grandstands',pt:'Kartódromos e arquibancadas',it:'Piste di kart e tribune',fr:'Pistes de kart et tribunes',de:'Kartbahnen und Tribünen'}),L({es:'© colaboradores de OpenStreetMap',en:'© OpenStreetMap contributors',pt:'© colaboradores do OpenStreetMap',it:'© OpenStreetMap contributors',fr:'© OpenStreetMap contributors',de:'© OpenStreetMap contributors'}),'ODbL'],
  [L({es:'Relieve real',en:'Real terrain',pt:'Relevo real',it:'Altimetria reale',fr:'Relief réel',de:'Echtes Gelände'}),'Copernicus DEM','produced using Copernicus WorldDEM-30 (WorldDEM-90 for Baku) © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved'],
  [L({es:'Bosques y color del suelo',en:'Woodland and ground colour',pt:'Bosques e cor do solo',it:'Boschi e colore del terreno',fr:'Forêts et couleur du sol',de:'Wälder und Bodenfarbe'}),'© ESA WorldCover project','CC BY 4.0 · Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium'],
  [L({es:'Relieve, edificios y suelo de Mónaco; relieve de Le Castellet',en:'Monaco terrain, buildings and ground; Le Castellet terrain',pt:'Relevo, prédios e solo de Mônaco; relevo de Le Castellet',it:'Altimetria, edifici e terreno di Monaco; altimetria di Le Castellet',fr:'Relief, bâtiments et sol de Monaco ; relief du Castellet',de:'Gelände, Gebäude und Boden von Monaco; Gelände von Le Castellet'}),'IGN (France) · RGE ALTI, LiDAR HD, BD ORTHO',L({es:'Licence Ouverte Etalab 2.0 · consultados en diciembre de 2026 y modificados',en:'Licence Ouverte Etalab 2.0 · accessed December 2026, modified',pt:'Licence Ouverte Etalab 2.0 · consultados em dezembro de 2026 e modificados',it:'Licence Ouverte Etalab 2.0 · consultato a dicembre 2026, modificato',fr:'Licence Ouverte Etalab 2.0 · consulté en décembre 2026, modifié',de:'Licence Ouverte Etalab 2.0 · abgerufen im Dezember 2026, geändert'})],
  [L({es:'Relieve de Austin, Miami y Las Vegas',en:'Austin, Miami and Las Vegas terrain',pt:'Relevo de Austin, Miami e Las Vegas',it:'Altimetria di Austin, Miami e Las Vegas',fr:'Relief d’Austin, Miami et Las Vegas',de:'Gelände von Austin, Miami und Las Vegas'}),'U.S. Geological Survey · 3DEP',L({es:'Dominio público',en:'Public domain',pt:'Domínio público',it:'Pubblico dominio',fr:'Domaine public',de:'Gemeinfrei'})],
  [L({es:'Relieve de Montreal',en:'Montreal terrain',pt:'Relevo de Montreal',it:'Altimetria di Montréal',fr:'Relief de Montréal',de:'Gelände von Montreal'}),'Mapzen Terrain Tiles','Contains information licensed under the Open Government Licence – Canada · 3DEP and SRTM data courtesy of the U.S. Geological Survey'],
  [L({es:'Relieve de Zandvoort',en:'Zandvoort terrain',pt:'Relevo de Zandvoort',it:'Altimetria di Zandvoort',fr:'Relief de Zandvoort',de:'Gelände von Zandvoort'}),'Actueel Hoogtebestand Nederland (AHN) · PDOK','CC0'],
  [L({es:'Edificios, agua, muelles y árboles del entorno',en:'Surrounding buildings, water, piers and trees',pt:'Prédios, água, píeres e árvores do entorno',it:'Edifici circostanti, acqua, moli e alberi',fr:'Bâtiments alentour, eau, quais et arbres',de:'Umliegende Gebäude, Wasser, Stege und Bäume'}),'© OpenStreetMap contributors, Overture Maps Foundation','ODbL'],
  [L({es:'Escapatorias, leca y pianos',en:'Run-offs, gravel and kerbs',pt:'Áreas de escape, brita e zebras',it:'Vie di fuga, ghiaia e cordoli',fr:'Dégagements, graviers et vibreurs',de:'Auslaufzonen, Kies und Kerbs'}),'IGN España (PNOA) · IGN France · LGL-BW · GeoSN · basemap.at · SPW Wallonie · Digitaal Vlaanderen · PDOK · Geoportale Nazionale · Regione Lombardia · Regione del Veneto · Regione Emilia-Romagna · Regione Toscana · Lantmäteriet · Québec · GCBA · GeoSampa · GSI Japan',L({es:'medidos sobre fotos aéreas públicas; el juego no incluye las fotos',en:'measured on public aerial photographs; the game does not include the photographs',pt:'medidos sobre fotos aéreas públicas; o jogo não inclui as fotos',it:'misurati su foto aeree pubbliche; il gioco non include le foto',fr:'mesurés sur des photos aériennes publiques ; le jeu ne contient pas les photos',de:'an öffentlichen Luftbildern gemessen; das Spiel enthält die Bilder nicht'})],
  [L({es:'Texturas, cielos, árboles y objetos de los garajes',en:'Textures, skies, trees and garage objects',pt:'Texturas, céus, árvores e objetos das garagens',it:'Texture, cieli, alberi e oggetti dei box',fr:'Textures, ciels, arbres et objets des garages',de:'Texturen, Himmel, Bäume und Gegenstände in den Boxen'}),'Poly Haven · ambientCG','CC0']]],
 [L({es:'Tecnología y diseño',en:'Technology and design',pt:'Tecnologia e design',it:'Tecnologia e design',fr:'Technologie et design',de:'Technik und Design'}),[[L({es:'Motor 3D',en:'3D engine',pt:'Motor 3D',it:'Motore 3D',fr:'Moteur 3D',de:'3D-Engine'}),'three.js','MIT'],
  [L({es:'Tipografía',en:'Typeface',pt:'Tipografia',it:'Caratteri',fr:'Typographie',de:'Schrift'}),L({es:'Saira · Héctor Gatti y Omnibus-Type',en:'Saira · Héctor Gatti and Omnibus-Type',pt:'Saira · Héctor Gatti e Omnibus-Type',it:'Saira · Héctor Gatti e Omnibus-Type',fr:'Saira · Héctor Gatti et Omnibus-Type',de:'Saira · Héctor Gatti und Omnibus-Type'}),'SIL OFL 1.1'],
  [L({es:'Íconos',en:'Icons',pt:'Ícones',it:'Icone',fr:'Icônes',de:'Symbole'}),'Phosphor Icons','MIT']]],
 [L({es:'Música',en:'Music',pt:'Música',it:'Musica',fr:'Musique',de:'Musik'}),[[L({es:'Temas del menú',en:'Menu tracks',pt:'Faixas do menu',it:'Brani del menu',fr:'Titres du menu',de:'Titel im Menü'}),'«Gain» · «Focus» · «What We Do» · «EZDNB2» · «EZDNB3» · Of Far Different Nature',
  L({es:'CC BY 4.0 · cortados y remasterizados',en:'CC BY 4.0 · edited and remastered',pt:'CC BY 4.0 · cortadas e remasterizadas',it:'CC BY 4.0 · tagliati e rimasterizzati',fr:'CC BY 4.0 · coupés et remasterisés',de:'CC BY 4.0 · geschnitten und neu gemastert'})+' · fardifferent.carrd.co'],
  [L({es:'Pistolas de boxes',en:'Wheel guns',pt:'Pistolas dos boxes',it:'Pistole dei box',fr:'Pistolets des stands',de:'Schlagschrauber'}),'Bobby Beck · sevenbsb (freesound.org)',L({es:'CC0 · los motores salen de nuestro propio simulador',en:'CC0 · engine sounds come from our own simulator',pt:'CC0 · os motores vêm do nosso próprio simulador',it:'CC0 · i motori vengono dal nostro simulatore',fr:'CC0 · les moteurs viennent de notre propre simulateur',de:'CC0 · die Motoren stammen aus unserem eigenen Simulator'})]]]];
 const d=document.createElement('div');d.id='credits';d.setAttribute('role','dialog');d.setAttribute('aria-label',L({es:'Créditos',en:'Credits',pt:'Créditos',it:'Crediti',fr:'Crédits',de:'Credits'}));
 d.innerHTML=`<button class="crX" aria-label="${L({es:'Cerrar',en:'Close',pt:'Fechar',it:'Chiudi',fr:'Fermer',de:'Schließen'})}"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3 3 15" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg></button><div class="crV"><div class="crIn"><img class="crLogo" src="img/logo.svg" alt="Rise GP">`+
  C.map(([h,r])=>`<h3>${esc(h)}</h3>`+r.map(([t,n,l])=>`<dl><dt>${esc(t)}</dt><dd>${esc(n)}<small>${esc(l)}</small></dd></dl>`).join('')).join('')+`<p class="crEnd">${L({es:'Gracias por jugar',en:'Thanks for playing',pt:'Obrigado por jogar',it:'Grazie per aver giocato',fr:'Merci d’avoir joué',de:'Danke fürs Spielen'})}</p></div></div>`;
 document.body.appendChild(d);const inn=d.querySelector('.crIn'),H=d.clientHeight;inn.style.transform=`translateY(${H}px)`;d.querySelector('.crX').onclick=closeCredits;
 // la subida se mide en píxeles reales (sirve con el teléfono girado y con el zoom de escritorio); la anima el compositor
 requestAnimationFrame(()=>{const h=inn.offsetHeight,a=inn.animate([{transform:`translateY(${H}px)`},{transform:`translateY(${-h}px)`}],{duration:(H+h)/42*1000,easing:'linear',fill:'forwards'});
  a.onfinish=()=>setTimeout(closeCredits,800);d.classList.add('on')});snd('ok')}
function closeCredits(){const d=$('#credits');if(!d||d.dataset.x)return;d.dataset.x=1;d.classList.remove('on');setTimeout(()=>d.remove(),360)}
async function cycle(k,dir,abs){const s=SETS.find(x=>x.k===k),it=$$('#sList .it').find(x=>x.dataset.s===k),v0=valOf(s),t0=it?.querySelector('.cyc b')?.textContent;
 if(k==='reset'){if(!resetArm){resetArm=true;snd('deny')}else{resetArm=false;const set=S.set,sn=S.sn;SAV.claves().forEach(k=>{if(k!==KEY)SAV.saca(k)});S=JSON.parse(JSON.stringify(DEF));S.set=set;S.sn=sn;save();snd('ok');sDesc('Progreso borrado. El modo historia vuelve a empezar en Kart Cadete.')}if(it)it.querySelector('.v').innerHTML=setV(s);return}
 if(k==='cred'){openCredits();return}if(k==='tut'){if(!tutReplay())snd('deny');return}if(k==='exp'){svExport();return}if(k==='err'){svErrors();return}if(k==='fb'){svFeedback();return}if(k==='imp'){svImport();return}
 if(k==='calib'){const ok=await tiltEnable();setTimeout(()=>{if(tilt.ok){tiltCalibrate();snd('ok');sDesc('Centro guardado en la posición actual del teléfono.')}else{snd('deny');sDesc(ok?'No llegan datos del sensor de movimiento. Dentro de algunas vistas el navegador lo bloquea; abrí el juego en una pestaña propia.':'El navegador no dio permiso para usar el sensor de movimiento.')}if(it)it.querySelector('.v').innerHTML=setV(s)},400);return}
 if(k==='full'){try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen();try{screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}catch(e){sDesc('Este navegador no permite pantalla completa acá.')}setTimeout(()=>{if(it){it.querySelector('.v').innerHTML=setV(s);SOFT.row(it,v0,valOf(s))}},250);return}
 if(s.r){const v=clamp(abs??valOf(s)+dir*5,s.r[0],s.r[1]);if(v===valOf(s))return;S.set[k]=v;save();snd('move');if(it){const b=it.querySelector('.rng');b.querySelector('i').style.setProperty('--p',((v-s.r[0])/(s.r[1]-s.r[0])*100)+'%');b.querySelector('b').textContent=v+' %'}return}
 const n=s.o.length,v=abs??(valOf(s)+dir+n)%n;if(k==='q'&&v===0&&!GL2){snd('deny');sDesc('Este teléfono no llega a Ultra: le falta una función gráfica. Acá la calidad más alta es Alta.');return}
 if(PENK.includes(k)){penPone(s,v);snd('move');if(it){it.querySelector('.v').innerHTML=setV(s);SOFT.row(it,v0,v,t0,dir);it.scrollIntoView({block:'nearest'})}return}
 S.set[k]=typeof DSET[k]==='boolean'?!!v:v;save();snd('move');
 if(k==='steer'&&v===2){const ok=await tiltEnable();setTimeout(()=>sDesc(tilt.ok?'Inclinación activa. Se centra sola en cada largada.':ok?'Todavía no llegan datos del sensor. Si en la carrera no responde, se pasa a flechas.':'Sin permiso para el sensor de movimiento: en la carrera vas a manejar con flechas.'),600)}
 if(k==='mirror'||k==='fpsv')applyHud();if(k==='line'&&trk)trk.lineMesh.visible=!!S.set.line&&RC&&RC.mode!=='preview';if(['eng','sfx','amb','mus'].includes(k)){audioInit();setVolumes();if(k==='eng')blip=.8}
 if(it){it.querySelector('.v').innerHTML=setV(s);SOFT.row(it,v0,v,t0,dir)}}
SCR.settings={clickSel:true,sel(e){const s=SETS.find(x=>x.k===e.dataset.s);svClose();if(s.k!=='reset'&&resetArm){resetArm=false;const r=$$('#sList .it').find(x=>x.dataset.s==='reset');if(r)r.querySelector('.v').innerHTML=''}$('#sDesc').textContent=s.d},
 act(e){const s=SETS.find(x=>x.k===e.dataset.s);if(!s.r)cycle(e.dataset.s,1)},lr(e,d){const s=SETS.find(x=>x.k===e.dataset.s);if(!s.act)cycle(s.k,d)},pick(e,v){const s=SETS.find(x=>x.k===e.dataset.s);if(s&&!s.act&&v!==valOf(s))cycle(s.k,0,v)},tab(d){setTab(sTab+d)},
 back(){if($('#sPanel')){snd('back');svClose();return}if(penFreno())return;resetArm=false;if(backTo==='pause'){backTo='menu';state='paused';openPause(true)}else toMenu()}};
function openSettings(){if(backTo!=='pause')state='settings';PEN={};penArm=0;renderTabs();renderSets();penUi();show('settings')}
$('#bSApl').onclick=penAplica;

/* ================= pausa ================= */
// reiniciar y abandonar pierden lo hecho: el primer toque (o Enter) solo los arma y la placa dice cómo confirmar; el segundo,
// al menos medio segundo después, lo hace. Seguir y Ajustes van directo; en práctica, contrarreloj y tutorial terminar no pierde nada
let prevState='race',paArm=null,paArmT=0;
const pRisky=a=>!RC.tut&&(a==='restart'||a==='skip'||a==='quit'&&!['prac','tt'].includes(RC.mode));
const pAgain=()=>pad.on?L({es:'Apretá A de nuevo para confirmar',en:'Press A again to confirm',pt:'Aperte A de novo para confirmar',it:'Premi A di nuovo per confermare',fr:'Appuie encore sur A pour confirmer',de:'Zum Bestätigen noch mal A drücken'}):isTouch?L({es:'Tocá de nuevo para confirmar',en:'Tap again to confirm',pt:'Toque de novo para confirmar',it:'Tocca di nuovo per confermare',fr:'Touche encore pour confirmer',de:'Zum Bestätigen noch mal tippen'}):L({es:'Apretá Enter de nuevo para confirmar',en:'Press Enter again to confirm',pt:'Aperte Enter de novo para confirmar',it:'Premi Invio di nuovo per confermare',fr:'Appuie encore sur Entrée pour confirmer',de:'Zum Bestätigen noch mal Enter drücken'});
const PICO={resume:'<svg viewBox="0 0 256 256" fill="currentColor"><path d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg>',
 restart:'<svg viewBox="0 0 256 256" fill="currentColor"><path d="M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L60.63,81.29l17,17A8,8,0,0,1,72,112H24a8,8,0,0,1-8-8V56A8,8,0,0,1,29.66,50.3L49.31,70,60.25,60A96,96,0,0,1,224,128Z"/></svg>',
 settings:'<svg viewBox="0 0 256 256" fill="currentColor"><path d="M237.94,107.21a8,8,0,0,0-3.89-5.4l-29.83-17-.12-33.62a8,8,0,0,0-2.83-6.08,111.91,111.91,0,0,0-36.72-20.67,8,8,0,0,0-6.46.59L128,41.85,97.88,25a8,8,0,0,0-6.47-.6A111.92,111.92,0,0,0,54.73,45.15a8,8,0,0,0-2.83,6.07l-.15,33.65-29.83,17a8,8,0,0,0-3.89,5.4,106.47,106.47,0,0,0,0,41.56,8,8,0,0,0,3.89,5.4l29.83,17,.12,33.63a8,8,0,0,0,2.83,6.08,111.91,111.91,0,0,0,36.72,20.67,8,8,0,0,0,6.46-.59L128,214.15,158.12,231a7.91,7.91,0,0,0,3.9,1,8.09,8.09,0,0,0,2.57-.42,112.1,112.1,0,0,0,36.68-20.73,8,8,0,0,0,2.83-6.07l.15-33.65,29.83-17a8,8,0,0,0,3.89-5.4A106.47,106.47,0,0,0,237.94,107.21ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z"/></svg>',
 skip:'<svg viewBox="0 0 256 256" fill="currentColor"><path d="M256,128a15.76,15.76,0,0,1-7.33,13.34L160.48,197.5A15.91,15.91,0,0,1,136,184.16v-37.3L56.48,197.5A15.91,15.91,0,0,1,32,184.16V71.84A15.91,15.91,0,0,1,56.48,58.5L136,109.14V71.84A15.91,15.91,0,0,1,160.48,58.5l88.19,56.16A15.76,15.76,0,0,1,256,128Z"/></svg>',
 quit:'<svg viewBox="0 0 256 256" fill="currentColor"><path d="M120,216a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H56V208h56A8,8,0,0,1,120,216Zm109.66-93.66-40-40A8,8,0,0,0,176,88v32H112a8,8,0,0,0,0,16h64v32a8,8,0,0,0,13.66,5.66l40-40A8,8,0,0,0,229.66,122.34Z"/></svg>'};
const PDESC={resume:'Volvés a la pista donde la dejaste.',restart:'Larga de nuevo desde la grilla, con los mismos rivales.',settings:'Dirección, cámara, retrovisor y sonido. Algunos cambios se aplican al seguir.',
 skip:()=>{const p=ord(qSkipP()+1),n=QW.race.field.length+1,t=isFinite(player.best);return L({es:`Saltás la clasificación. Largás ${p} de ${n}, ${t?'con el tiempo que marcaste':'el lugar que te da la dificultad'}.`,en:`You skip qualifying and start ${p} of ${n}, ${t?'with the time you set':'the place your difficulty gives you'}.`,pt:`Você pula a classificação. Larga em ${p} de ${n}, ${t?'com o tempo que marcou':'a posição que a dificuldade define'}.`,it:`Salti la qualifica e parti ${p} su ${n}, ${t?'con il tempo che hai fatto':'nel posto che ti dà la difficoltà'}.`,fr:`Tu sautes les qualifications et tu pars ${p} sur ${n}, ${t?'avec le temps que tu as fait':'à la place que donne la difficulté'}.`,de:`Du überspringst das Qualifying und startest auf ${p} von ${n}, ${t?'mit deiner gefahrenen Zeit':'auf dem Platz, den die Schwierigkeit vorgibt'}.`})},
 quit:()=>RC.tut?(TUT.menu||!TUT.next?'Volvés al menú. El tutorial se repite desde Ajustes, en Controles.':'Vas directo a la sesión que ibas a largar. El tutorial se repite desde Ajustes, en Controles.'):RC.mode==='quali'||RC.mode==='prac'?'Termina la sesión con el mejor tiempo que marcaste.':RC.mode==='career'?'Abandonar cuenta como carrera no terminada: 0 puntos y sin premio.':RC.mode==='tt'?'Termina la sesión y guarda tu mejor vuelta.':'Volvés al menú sin premio.'};
SCR.pause={sel(e){const a=e.dataset.a;if(paArm&&a!==paArm){paArm=null;renderPause();return}const d=PDESC[a];$('#paDesc').textContent=typeof d==='function'?d():d},
 act(e){const a=e.dataset.a,now=performance.now();
  if(pRisky(a)&&(paArm!==a||now-paArmT<450)){if(paArm!==a){paArm=a;paArmT=now;snd('deny');renderPause()}return}
  paArm=null;
  if(a==='resume'){snd('ok');resume()}
  else if(a==='restart'){snd('ok');through(()=>RC.mode==='quali'&&QW?startQuali():startRace(Object.assign({},RC,{field:RC.field})),220,380)}
  else if(a==='skip'){snd('ok');through(qSkip,220,380)}
  else if(a==='settings'){snd('ok');backTo='pause';openSettings()}
  else{snd('back');
   if(RC.tut){tutFinish();return}if(RC.mode==='race'){retSaca();toMenu()}else through(()=>finishRace({dnf:RC.mode==='career'}),200,300)}},
 back(){resume()}};
function renderPause(){const qm=RC.mode==='quali'||RC.mode==='prac'||RC.mode==='tt',tu=!!RC.tut,PL=[['resume','Seguir'],...(RC.mode!=='career'?[['restart',tu?'Reiniciar tutorial':qm?'Reiniciar sesión':'Reiniciar carrera']]:[]),...(RC.mode==='quali'&&QW&&!tu?[['skip','Ir a la carrera']]:[]),['settings','Ajustes'],['quit',tu?(TUT.menu||!TUT.next?'Terminar tutorial':'Saltar tutorial'):qm?'Terminar sesión':'Abandonar']];
 $('#paList').classList.toggle('n5',PL.length>4);$('#paList').innerHTML=PL.map(([a,t])=>`<button class="it${paArm===a?' arm':''}" data-a="${a}"><i class="ic" aria-hidden="true">${PICO[a]}</i><span class="tx"><b>${tr(t)}</b>${paArm===a?`<small>${pAgain()}</small>`:''}</span><i class="chev" aria-hidden="true">${CHEV}</i></button>`).join('');
 const i=clamp(selIx.pause??0,0,PL.length-1);selIx.pause=i;$$('#paList .it').forEach((e,j)=>{e.classList.toggle('sel',j===i);e.style.setProperty('--i',j)});
 const d=PDESC[PL[i][0]];$('#paDesc').textContent=typeof d==='function'?d():d}
function pause(){if(!['race','countdown','done'].includes(state)||cur!=='hud'||!player||!trk)return;prevState=state;state='paused';audioQuiet();paArm=null;
 $('#pInfo').textContent=RC.tut?'Tutorial, '+trk.T.n:trk.T.n+', vuelta '+clamp(player.lap,1,laps)+' de '+laps;$('#ctl').classList.remove('on');selIx.pause=0;openPause()}
function openPause(keep){renderPause();show('pause')}
function resume(){if(state!=='paused')return;state=prevState;backTo='menu';show('hud');applyHud();showCtl();for(const k in keys)keys[k]=false;tc.l=tc.r=tc.gas=tc.brake=0;lastT=performance.now()}
$('#pauseB').onclick=e=>{e.stopPropagation();pause()};

/* ================= resultados ================= */
const PRIZE=[900,700,560,460,380,320,270,230];
// en el modo historia el premio se reparte por carrera: más carreras por temporada, menos por cada una
const sesPrize=(p,ci,se)=>{const c=S.car;let n=0;if(c)c.tracks.forEach((_,i)=>wkSessions(c.ci,(c.flags||[])[i]).forEach(x=>{if(x.k==='r')n+=x.len||1}));return Math.round(prizeOf(p,ci,'career')*clamp(Math.sqrt(5/Math.max(1,n)),.3,1)*Math.min(1,(se&&se.len)||1)/10)*10};
const prizeOf=(p,ci,mode)=>Math.round((PRIZE[p]??PRIZE[PRIZE.length-1]*.7)*CATS[ci].mult*(mode==='career'?(teamOf(ci)?.pay??1):.5)/10)*10;
// premio de Carrera rápida según cuántos rivales hay
const rivPz=(p,ci,n)=>Math.round(prizeOf(p,ci,'race')*rivK(n)/10)*10;
let resNext=null;
function finishRace(o={}){if(RC.mode==='quali'){qResults(o);return}if(RC.mode==='prac'){pracResults(o);return}
 comCierra();const mode=RC.mode,ci=RC.ci,T=trk.T,key=recKey();state='results';calm();
 const rk=karts.slice();const est=k=>k===player&&o.dnf?Infinity:raceEstimate(k);rk.sort((a,b)=>est(a)-est(b));const pos=rk.indexOf(player);
 const prev=S.best[key]??Infinity,rec=isFinite(player.best)&&player.best<prev;if(rec)S.best[key]=player.best;
 let coins=0;if(o.dnf)coins=0;else if(mode==='tt')coins=Math.round((rec?200:60)*CATS[ci].mult/10)*10;else coins=mode==='career'?sesPrize(pos,ci,RC.ses):RC.chal?prizeOf(pos,ci,mode):rivPz(pos,ci,karts.length-1);
 const CH=chalEval(pos,o);if(CH)coins+=CH.coins;
 const from=S.coins;S.coins+=coins;
 // ganaste con más de 8 s: se sugiere el nivel siguiente
 const mgn=pos===0&&!o.dnf&&rk.length>1?est(rk[1])-est(rk[0]):0,up=(mode==='career'||mode==='race'&&!RC.chal&&!RC.tut)&&mgn>8&&isFinite(mgn)&&S.set.diff<DIFFS.length-1?tr(DIFFS[S.set.diff+1].n):'',mg=Math.round(mgn);
 // lo que te costaron tus sanciones: los que terminaron adelante y sin esos segundos quedaban atrás
 const pn=o.dnf?0:penDe(player),et=est(player),pl=pn?rk.filter(k=>k!==player&&est(k)<et&&est(k)>=et-pn).length:0,
  penT=pn?pl?L({es:`Los ${pn} s de penalización te costaron ${pl} ${pl>1?'lugares':'lugar'}. `,en:`The ${pn} s penalty cost you ${pl} ${pl>1?'places':'place'}. `,pt:`Os ${pn} s de punição custaram ${pl} ${pl>1?'posições':'posição'}. `,it:`I ${pn} s di penalità ti sono costati ${pl} ${pl>1?'posizioni':'posizione'}. `,fr:`Les ${pn} s de pénalité t’ont coûté ${pl} ${pl>1?'places':'place'}. `,de:`Die ${pn} s Strafe haben dich ${pl} ${pl>1?'Plätze':'Platz'} gekostet. `}):L({es:`Los ${pn} s de penalización no te costaron lugares. `,en:`The ${pn} s penalty cost you no places. `,pt:`Os ${pn} s de punição não custaram posições. `,it:`I ${pn} s di penalità non ti sono costati posizioni. `,fr:`Les ${pn} s de pénalité ne t’ont coûté aucune place. `,de:`Die ${pn} s Strafe haben dich keinen Platz gekostet. `}):'';
 let say=mode==='race'?penT+(up?L({es:`¿Muy fácil? Probá en ${up}.`,en:`Too easy? Try ${up}.`,pt:`Fácil demais? Tente no ${up}.`,it:`Troppo facile? Prova ${up}.`,fr:`Trop facile ? Essaie ${up}.`,de:`Zu einfach? Probier ${up}.`}):''):'',pts=0;
 if(mode==='career'){const c=S.car,se=RC.ses||wkSes(c),w=wkOf(c),rn=roundName(c,c.round),ses=tr(se.n);
  const flk=flWin(rk,o);rk.forEach((k,i)=>{const n=k===player?'Vos':k.name;c.pts[n]=(c.pts[n]||0)+sesPts(se,i,k,o,flk)});pts=sesPts(se,pos,player,o,flk);
  w.last=rk.map(k=>k===player?'me':k.name);RC.sesN=ses;RC.rnd=c.round;
  c.last={ti:trk.ti,pos,dnf:!!o.dnf};c.res=(c.res||[]).concat(o.dnf?karts.length-1:pos);
  const endW=wkAdvance(c),nx=endW?null:wkSes(c);
  const st=standings(),me=st.findIndex(r=>r.me);RC.rv=rivIds();
  const left=c.tracks.length-c.round,flp=se.fl&&pos<10&&!o.dnf&&player===(se.fl===2?fastLap.k:flk);
  say=L({es:(up?`Ganaste por ${mg} s: ya estás para ${up} (Ajustes). `:'')+(flp?'Sumaste el punto de la vuelta más rápida. ':'')+penT+
   (nx?`Sigue: ${tr(nx.n).toLowerCase()}.`:left?`Quedan ${left} ${left>1?'fechas':'fecha'}.`:'Terminó la temporada.'),en:(up?`You won by ${mg} s: you are ready for ${up} (Settings). `:'')+(flp?'You scored the fastest-lap point. ':'')+penT+
   (nx?`Next up: ${tr(nx.n)}.`:left?`${left} ${left>1?'rounds':'round'} left.`:'The season is over.'),pt:(up?`Você venceu por ${mg} s: já está pronto para ${up} (Ajustes). `:'')+(flp?'Você somou o ponto da volta mais rápida. ':'')+penT+
   (nx?`A seguir: ${tr(nx.n).toLowerCase()}.`:left?`${left>1?'Faltam':'Falta'} ${left} ${left>1?'etapas':'etapa'}.`:'A temporada terminou.'),it:(up?`Hai vinto per ${mg} s: puoi passare a ${up} (Impostazioni). `:'')+(flp?'Hai preso il punto del giro più veloce. ':'')+penT+
   (nx?`Ora tocca a: ${minL(tr(nx.n))}.`:left?`${left>1?'Mancano':'Manca'} ${left} ${left>1?'tappe':'tappa'}.`:'La stagione è finita.'),fr:(up?`Victoire avec ${mg} s d’avance : tu peux passer en ${up} (Réglages). `:'')+(flp?'Tu prends le point du meilleur tour. ':'')+penT+
   (nx?`À suivre : ${minL(tr(nx.n))}.`:left?`Il reste ${left} ${left>1?'manches':'manche'}.`:'La saison est terminée.'),de:(up?`Sieg mit ${mg} s Vorsprung: Du bist bereit für ${up} (Einstellungen). `:'')+(flp?'Du bekommst den Punkt für die schnellste Runde. ':'')+penT+
   (nx?`Als Nächstes: ${tr(nx.n)}.`:left?`Noch ${left} ${left>1?'Läufe':'Lauf'}.`:'Die Saison ist vorbei.')})}
 save();retSaca();
 $('#rTrack').textContent=T.n;const rnm=mode==='career'?roundName(S.car,RC.rnd??0):'';$('#rMode').textContent=mode==='career'?tr(CATS[ci].sh)+', '+(rnm!==T.n?rnm:L({es:'Fecha ',en:'Round ',pt:'Etapa ',it:'Tappa ',fr:'Manche ',de:'Lauf '})+((RC.rnd??0)+1))+', '+RC.sesN:(RC.chal?L({es:'Desafío del día',en:'Daily challenge',pt:'Desafio do dia',it:'Sfida del giorno',fr:'Défi du jour',de:'Tages-Challenge'}):mode==='race'?tr('Carrera rápida'):tr('Contrarreloj'))+', '+tr(CATS[ci].sh);
 $('#rPos').textContent=mode==='tt'?fmt(player.best):o.dnf?'Abandono':ord(pos+1);$('#rPos').style.fontSize='';$('#rPos').classList.toggle('wordy',mode==='tt'||!!o.dnf);
 $('#rTitle').textContent=mode==='tt'?(rec?'Nuevo récord de pista':'Tu mejor vuelta'):o.dnf?'Sin puntos':pos===0?'Ganaste la carrera':pos<=2?'Subiste al podio':L({es:'Terminaste ',en:'You finished ',pt:'Você terminou em ',it:'Hai chiuso ',fr:'Tu finis ',de:'Du beendest das Rennen auf '})+ord(pos+1);
 const md=medalKy(key,S.best[key]??1/0),md0=medalKy(key,prev),sum=[['Premio','+'+money(coins)],['Tu mejor vuelta',fmt(player.best)],['Récord de pista',rec?L({es:'Nuevo: ',en:'New: ',pt:'Novo: ',it:'Nuovo: ',fr:'Nouveau : ',de:'Neu: '})+fmt(player.best):fmt(prev)]];if(md>=0)sum.push(['Medalla',medalSvg(md,18)+' '+tr(MEDALS[md].n)+(md!==md0&&(md0<0||md<md0)?L({es:', nueva',en:', new',pt:', nova',it:', nuova',fr:', nouvelle',de:', neu'}):'')]);let tb='';if(mode==='career'){/* tu mejor vuelta ya está en la tabla: acá solo si es récord */sum.splice(0,3,...(rec?[['Récord de pista',fmt(player.best)]]:[]));if(md===md0)sum.length=rec?1:0;tb=rivTab(standings())}if(CH)sum.unshift(CH.row);
 $('#rSum').innerHTML=(mode==='career'?`<div class="r2"><dt>${tr('Premio')}</dt><dd>+${money(coins)}</dd><dt>${tr('Puntos')}</dt><dd>+${pts}</dd></div>`:'')+sum.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')+tb+(say?`<p class="say rsay"><b>Elena Ruiz.</b> ${say}</p>`:'');
 const lead=est(rk[0]),showP=mode==='career';$('#rPh').style.display=showP?'':'none';
 $('#rBody').innerHTML=rk.map((k,i)=>{const t=est(k),nm=k===player?'Vos':k.name;return `<tr class="${k===player?'me':''}${RC.rv&&RC.rv.has(k.id)?' nem':''}" style="--i:${i}"><td class="p">${i+1}</td><td><span class="tick" style="background:${hexs(k.color)}"></span>${k.cc?flagEl(k.cc):''}<span class="fn">${esc(k===player?pilName():nm)}</span><span class="sn">${esc(k===player?pilShort():(k.short||nm))}</span></td><td class="r">${!isFinite(t)?'Abandonó':penMk(k)+(i===0?fmt(t):gapTxt(t,lead))}</td><td class="r${fastLap.k===k&&karts.length>1?' fl':''}">${fmt(k.best)}</td>${showP?`<td class="r">${sesPts(RC.ses,i,k,o)}</td>`:''}</tr>`}).join('');
 $('#rH3').textContent=tr('Tiempo');$('#rH4').textContent=tr('Mejor vuelta');rTabCom(mode!=='tt');$('#rTabs').classList.toggle('one',false);rTab(mode==='tt'?1:0);$('#rTabs').classList.toggle('one',mode==='tt');resAct=null;$('#bRNext').textContent=tr('Seguir');
 const car=mode==='career';$('#bRNext').style.display=car?'':'none';$('#bRRep').style.display=typeof repHas==='function'&&repHas()?'':'none';$('#bAgain').style.display=car?'none':'';$('#bRGarage').style.display=car?'none':'';$('#bRMenu').style.display=car?'none':'';
 HINTS.results=car?[['Enter','Seguir'],['← →','Pestaña']]:mode==='tt'?[['Enter','Correr de nuevo'],['G','Garage'],['Esc','Menú']]:[['Enter','Correr de nuevo'],['← →','Pestaña'],['G','Garage'],['Esc','Menú']];
 show('results');const cv=$$('#results .cv')[0];cv.textContent=money(from);if(coins)setTimeout(()=>{countTo(cv,from,S.coins);snd('buy')},650)}
// resultado de una sesión de clasificación: tabla con zona de eliminación y paso siguiente
function qResults(o){const Q=QW;if(!Q){toMenu();return}$('#bRRep').style.display='none';state='results';calm();const F=qFinish(),rows=F.rows,en=LANG==='en',ses=Q.f.ses[Q.stage],mi=rows.findIndex(x=>x.me),cont=Q.f.ko&&!F.last&&!F.meOut;
 if(F.meOut)qSimRest();qGuarda(cont);const gp=Q.grid.indexOf('me'),mt=rows[mi].t;
 $('#rTrack').textContent=trk.T.n;$('#rMode').textContent=tr(CATS[RC.ci].n)+', '+tr(ses);
 $('#rPos').textContent=isFinite(mt)?ord(mi+1):tr('Sin tiempo');$('#rPos').style.fontSize='';$('#rPos').classList.toggle('wordy',!isFinite(mt));
 $('#rTitle').textContent=cont?(L({es:'Pasás a ',en:'Through to ',pt:'Você passa para ',it:'Accedi a ',fr:'Tu passes en ',de:'Weiter in '}))+Q.f.ses[Q.stage+1]:F.meOut?(L({es:`Afuera en ${ses}: largás ${ord(gp+1)}`,en:`Out in ${ses}: you start ${ord(gp+1)}`,pt:`Fora em ${ses}: você larga em ${ord(gp+1)}`,it:`Fuori in ${ses}: parti ${ord(gp+1)}`,fr:`Éliminé en ${ses} : tu pars ${ord(gp+1)}`,de:`Aus in ${ses}: Du startest auf ${ord(gp+1)}`})):gp===0?'Pole position':(L({es:'Largás ',en:'You start ',pt:'Você larga em ',it:'Parti ',fr:'Tu pars ',de:'Du startest auf '}))+ord(gp+1);
 const sum=[['Tu mejor vuelta',fmt(player.best)],['Vuelta ideal',fmt(idealOf(TM.me))]];
 if(isFinite(rows[0].t)&&mi>0&&isFinite(mt))sum.push([L({es:'A la primera posición',en:'Gap to first',pt:'Para o primeiro',it:'Distacco dal primo',fr:'Écart au premier',de:'Rückstand auf Platz eins'}),'+'+decT(mt-rows[0].t,3)]);
 if(Q.f.ko&&!F.last&&F.cut<rows.length&&isFinite(rows[F.cut-1].t))sum.push([L({es:'Tiempo de corte',en:'Cut-off time',pt:'Tempo de corte',it:'Tempo limite',fr:'Temps limite',de:'Zeitlimit'}),fmt(rows[F.cut-1].t)]);
 $('#rSum').innerHTML=sum.map(([a,b])=>`<div><dt>${tr(a)}</dt><dd>${b}</dd></div>`).join('');
 $('#rH3').textContent=tr('Mejor vuelta');$('#rH4').textContent=tr('Diferencia');$('#rPh').style.display='none';
 $('#rBody').innerHTML=rows.map((x,i)=>`<tr class="${x.me?'me':''}${i>=F.cut?' ko':''}${i===F.cut?' cutl':''}" style="--i:${i}"><td class="p">${i+1}</td><td><span class="tick" style="background:${hexs(x.me?player.color:x.c1)}"></span>${x.cc?flagEl(x.cc):''}<span class="fn">${esc(x.n)}</span><span class="sn">${esc(x.sh||x.n)}</span></td><td class="r">${fmt(x.t)}</td><td class="r">${i===0||!isFinite(x.t)||!isFinite(rows[0].t)?'':'+'+decT(x.t-rows[0].t,3)}</td></tr>`).join('');
 rTabCom(false);$('#rTabs').classList.remove('one');rTab(0);
 for(const id of['#bAgain','#bRGarage','#bRMenu'])$(id).style.display='none';const nx=cont?(L({es:'Ir a ',en:'Go to ',pt:'Ir para ',it:'Vai a ',fr:'Passer à ',de:'Weiter zu '}))+Q.f.ses[Q.stage+1]:tr('Ir a la carrera');$('#bRNext').style.display='';$('#bRNext').textContent=nx;
 resAct=()=>{snd('ok');if(cont){Q.stage++;through(startQuali,220,380)}else through(qToRace,240,420)};
 HINTS.results=[['Enter',nx],['← →','Pestaña']];show('results');snd(cont||gp<3?'ok':'back')}
/* ================= escuderías: ofertas al subir de categoría =================
   Lo que te ofrecen depende de cómo terminaste el campeonato y de tu promedio de llegada. */
function offersFor(me,avg){const by=t=>ESC.filter(e=>e.tier===t).sort(()=>rnd()-.5),perf=me+(avg>3.5?1:0)+(avg>5.5?1:0);
 if(perf<=0)return[...by(1),by(2)[0]];if(perf===1)return[by(1)[0],...by(2)];if(perf===2)return[by(2)[0],...by(3)];return by(3).concat(by(2).slice(0,1))}
const lvW=v=>['Débil','Normal','Bueno','Muy bueno','El mejor'][clamp(v+1,0,4)];
const TIERN=['','De punta','Mitad de tabla','Equipo chico'];
// escudo del equipo: sus dos colores en diagonal dentro del escudo, con filete blanco. Cada uso lleva su propio id de recorte
const SHLD='M224,56v56c0,52.72-25.52,84.67-46.93,102.19-23.06,18.86-46,25.27-47,25.53a8,8,0,0,1-4.2,0c-1-.26-23.91-6.67-47-25.53C57.52,196.67,32,164.72,32,112V56A16,16,0,0,1,48,40H208A16,16,0,0,1,224,56Z';
const teamBadge=(e,u)=>`<svg viewBox="0 0 256 256" aria-hidden="true"><clipPath id="${u}"><path d="${SHLD}"/></clipPath><g clip-path="url(#${u})"><rect width="256" height="256" fill="${hexs(e.c1)}"/><path d="M0 182L256 62v58L0 240z" fill="${hexs(e.c2)}"/></g><path d="${SHLD}" fill="none" stroke="#fff" stroke-opacity=".92" stroke-width="14"/></svg>`;
// medidor de cinco tramos: débil, normal, bueno, muy bueno, el mejor
const mtr=v=>`<i class="mtr" aria-hidden="true">${[1,2,3,4,5].map(i=>`<i${i<=clamp(v+2,1,5)?' class="on"':''}></i>`).join('')}</i>`;
function openOffers(){state='offer';OFM.m=false;selIx.offer=0;$('#offer .crumb b').textContent=tr('Ofertas de equipo');renderOffers();show('offer')}
function renderOffers(){const c=S.car,O=c.offers.map(id=>ESCI[id]);$('#oCat').textContent=tr(CATS[c.ci].n);
 $('#oList').innerHTML=O.map(e=>`<button class="it" data-o="${e.id}"><i class="ic" aria-hidden="true">${teamBadge(e,'tbl'+e.id)}</i><span class="tx"><b>${esc(e.n)}</b><small>${flagEl(e.cc)}${e.id===c.prev?L({es:'Tu equipo actual',en:'Your current team',pt:'Sua equipe atual',it:'Il tuo team attuale',fr:'Ton équipe actuelle',de:'Dein jetziges Team'}):tr(TIERN[e.tier])}</small></span><i class="chev" aria-hidden="true">${CHEV}</i></button>`).join('');
 const i=clamp(selIx.offer??0,0,O.length-1);selIx.offer=i;$$('#oList .it').forEach((e,j)=>{e.classList.toggle('sel',j===i);e.style.setProperty('--i',j)});renderOInfo(O[i].id)}
function renderOInfo(id){const e=ESCI[id],ci=S.car.ci,sg=id===S.car.prev,F=ci===CATS.length-1,base=catStats(ci,sg?upsOf(ci):null),t=teamStats(base,e);
 $('#oInfo').innerHTML=`<div class="ohd swap"><i class="obd">${teamBadge(e,'tbi'+e.id)}</i><div class="ohn"><h2>${esc(e.n)}</h2><p class="sub">${flagEl(e.cc)}${esc(cName(e.cc))}<span class="osep" aria-hidden="true">/</span>${tr(TIERN[e.tier])}</p></div></div>`+
  `<div class="orows swap">${[['Motor',mtr(e.mot),tr(lvW(e.mot))+', '+kmh(vPun(t))],['Chasis',mtr(e.chas),tr(lvW(e.chas))],['Frenos',mtr(e.brk),tr(lvW(e.brk))],
   ['Sueldo','',Math.round(e.pay*100)+L({es:' % del premio',en:'% of prize money',pt:'% do prêmio',it:'% del premio',fr:' % des primes',de:' % der Preisgelder'})],['Mejoras','',F?sg?upgSum(ci):e.upg<1?Math.round((1-e.upg)*100)+L({es:' % más baratas',en:'% cheaper',pt:'% mais baratas',it:'% più economiche',fr:' % moins chères',de:' % günstiger'}):L({es:'Precio normal',en:'Normal price',pt:'Preço normal',it:'Prezzo normale',fr:'Prix normal',de:'Normaler Preis'}):e.tier===3?L({es:'Una, y rinde el doble',en:'One, and it counts double',pt:'Uma, e vale o dobro',it:'Una, e vale doppio',fr:'Une, qui compte double',de:'Eines, zählt doppelt'}):L({es:'Una por temporada',en:'One per season',pt:'Uma por temporada',it:'Una a stagione',fr:'Une par saison',de:'Eines pro Saison'})]]
   .map(([a,m,v])=>`<div><span>${tr(a)}</span>${m||'<i></i>'}<b>${v}</b></div>`).join('')}</div>`+
  `<p class="swap pc"><b>${tr('A favor.')}</b> ${tr(e.pro)}</p><p class="swap pc"><b>${tr('En contra.')}</b> ${tr(e.con)}</p>`;
 $('#bSign').textContent=sg?L({es:'Seguir con ',en:'Stay with ',pt:'Seguir com ',it:'Resta con ',fr:'Rester chez ',de:'Bleiben bei '})+e.n:L({es:'Firmar con ',en:'Sign with ',pt:'Assinar com ',it:'Firma con ',fr:'Signer avec ',de:'Unterschreiben bei '})+e.n;offerCar(e)}
// vista previa: el auto de la categoría nueva con la pintura del equipo elegido (tus colores guardados no cambian)
function offerCar(e){if(state!=='offer'||!S.car)return;if(player&&player._tm===e.id)return;const c=S.car;preview(c.ci,c.tracks[c.round],carTod(c),e);if(player)player._tm=e.id}
// tocar un equipo solo lo muestra (datos y pintura en el auto): se firma con el botón «Firmar con…» o con Enter
SCR.offer={clickSel:true,tapSel:()=>true,cta:()=>$('#bSign'),sel(e){OFM.m?mejInfo(e.dataset.o):renderOInfo(e.dataset.o)},act(e){OFM.m?mejPone(e.dataset.o):sign(e.dataset.o)},back(){snd('deny')}};
let resAct=null;$('#bRNext').onclick=()=>resAct?resAct():careerNext();
$$('#rTabs .rtab').forEach((b,i)=>b.onclick=()=>{snd('tab');rTab(i)});
$('#bSign').onclick=()=>{const it=items()[selIx.offer??0];if(cur==='offer'&&it)SCR.offer.act(it)};
$('#bAgain').onclick=()=>{snd('ok');const c=Object.assign({},RC,{field:RC.mode==='race'?quickField(RC.ci,RC.field.length):RC.field});delete c.grid;delete c.qres;delete c.fs;delete c.cs;through(()=>RC.mode==='race'&&S.qs.quali?startWeekend(c):startRace(c),220,380)};
$('#bRMenu').onclick=()=>{snd('back');toMenu()};
$('#bRGarage').onclick=()=>{snd('ok');backTo='play';S.qs.cat=RC.ci;if(CATS[RC.ci].type!==TRACKS[S.qs.tr].type)S.qs.tr=RC.ti;save();through(()=>{preview(RC.ci,trk.ti);openGarage()})};
SCR.results={ok(){(RC.mode==='career'||RC.mode==='quali'?$('#bRNext'):$('#bAgain')).click()},back(){if(RC.mode!=='career'&&RC.mode!=='quali')$('#bRMenu').click()},key(c){if(c==='KeyG'&&RC.mode!=='career'&&RC.mode!=='quali')$('#bRGarage').click();else if(c==='KeyT'&&!$('#rTabs').classList.contains('one'))rTab((rTabI()+1)%rTabN())},
 move(cmd){if((cmd==='left'||cmd==='right')&&!$('#rTabs').classList.contains('one')){const i=clamp(rTabI()+(cmd==='left'?-1:1),0,rTabN()-1);if(i!==rTabI())rTab(i)}}};

/* ================= entrada: teclado, gamepad ================= */
// pantalla completa con F en computadora
function toggleFull(){const d=document;try{if(d.fullscreenElement)d.exitFullscreen();else d.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})}catch(e){}}
function nav(cmd){if(thrN)return;if($('#credits')){closeCredits();return}
 const inRace=['race','countdown','done'].includes(state)&&cur==='hud';
 if(inRace){if(cmd==='start'||cmd==='back')pause();else if(cmd==='ok'){if(typeof tutOk==='function')tutOk()}else if(cmd==='cam')camNext();else if(cmd==='pit')pitToggle();else if(cmd==='tabR')shiftReq(1);else if(cmd==='tabL')shiftReq(-1);return}
 const h=SCR[cur];if(!h)return;const i=selIx[cur]??0;
 if(h.move&&['up','down','left','right'].includes(cmd))h.move(cmd);
 else if(cmd==='up')select(i-1,false,true);else if(cmd==='down')select(i+1,false,true);
 else if((cmd==='left'||cmd==='right')&&h.lr){const it=items()[i];if(it)h.lr(it,cmd==='left'?-1:1)}
 else if((cmd==='tabL'||cmd==='tabR')&&h.tab)h.tab(cmd==='tabL'?-1:1);
 else if(cmd==='ok'){audioInit();if(h.ok)h.ok();else{const it=items()[i];if(it)h.act?.(it,i)}}
 else if(cmd==='back'||(cmd==='start'&&cur==='pause')){if(h.back){if(cur!=='results'||RC.mode!=='career')snd('back');h.back()}}}
const uiPad=nav;
const KEYNAV={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Enter:'ok',Space:'ok',NumpadEnter:'ok',Escape:'back',Backspace:'back',KeyQ:'tabL',KeyE:'tabR',KeyC:'cam',KeyP:'start'};
addEventListener('keydown',e=>{if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')){if(e.key==='Escape'||(e.key==='Enter'&&e.target.tagName==='INPUT'))e.target.blur();return}audioInit();keys[e.code]=true;
 if(e.code==='KeyF'&&!e.repeat&&!isTouch){e.preventDefault();toggleFull();return}
 const inRace=['race','countdown','done'].includes(state)&&cur==='hud';
 if(inRace){if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.repeat)return;if(e.code==='Escape'||e.code==='KeyP')nav('start');else if(e.code==='KeyC')nav('cam');else if(e.code==='KeyB')pitToggle();else if(/^Digit[123]$/.test(e.code))tySel(+e.code[5]-1);else if(e.code==='KeyE'||e.code==='ShiftLeft'||e.code==='ShiftRight')shiftReq(1);else if(e.code==='KeyQ'||e.code==='ControlLeft'||e.code==='ControlRight')shiftReq(-1);return}
 if(e.repeat&&['Enter','Escape','Space','Backspace'].includes(e.code))return;
 if(SCR[cur]?.key)SCR[cur].key(e.code);const c=KEYNAV[e.code];if(!c||c==='cam'||c==='start')return;if(cur==='story'&&c!=='ok')return;e.preventDefault();nav(c)});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('pointerdown',()=>audioInit(),{passive:true});
/* arrastre táctil propio para listas y carruseles: no depende del desplazamiento nativo (que el visor que aloja el juego puede quedarse) y un arrastre nunca cuenta como toque */
{const SCS='.list,.info,.cgrid,.tbl,.lad.cal,.seg.scroll,.tjl,.scrl';let d=null,killClick=0;
 const canX=e=>e.scrollWidth>e.clientWidth+2,canY=e=>e.scrollHeight>e.clientHeight+2;
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||d||e.target.closest('.rng'))return;let sc=e.target.closest(SCS);while(sc&&!(canX(sc)||canY(sc)))sc=sc.parentElement&&sc.parentElement.closest(SCS);if(!sc)return;
  {const q=lpt(e);d={sc,id:e.pointerId,x:q.x,y:q.y,ax:canX(sc)&&!canY(sc)?'x':canY(sc)&&!canX(sc)?'y':null,on:false,vx:0,vy:0,t:performance.now()}};if(sc._fl)cancelAnimationFrame(sc._fl)},{passive:true,capture:true});
 document.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const q=lpt(e),dx=q.x-d.x,dy=q.y-d.y;
  if(!d.on){if(Math.hypot(dx,dy)<8)return;if(!d.ax)d.ax=Math.abs(dx)>Math.abs(dy)?'x':'y';if(d.ax==='x'&&!canX(d.sc)||d.ax==='y'&&!canY(d.sc)){d=null;return}d.on=true;d.sb=d.sc.style.scrollBehavior;d.sc.style.scrollBehavior='auto';d.sc.classList.add('drag')}
  const now=performance.now(),dt=Math.max(1,now-d.t);if(d.ax==='x'){d.sc.scrollLeft-=dx;d.vx=d.vx*.5+(-dx/dt)*.5}else{d.sc.scrollTop-=dy;d.vy=d.vy*.5+(-dy/dt)*.5}d.x=q.x;d.y=q.y;d.t=now},{passive:true,capture:true});
 const up=e=>{if(!d||e.pointerId!==d.id)return;const g=d;d=null;if(!g.on)return;killClick=performance.now();g.sc.classList.remove('drag');
  let v=g.ax==='x'?g.vx:g.vy;if(performance.now()-g.t>90)v=0;let last=performance.now();
  const fl=t=>{const dt=Math.min(40,t-last);last=t;v*=Math.pow(.95,dt/16.7);if(Math.abs(v)<.02){g.sc.style.scrollBehavior=g.sb||'';return}if(g.ax==='x')g.sc.scrollLeft+=v*dt;else g.sc.scrollTop+=v*dt;g.sc._fl=requestAnimationFrame(fl)};g.sc._fl=requestAnimationFrame(fl)};
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
 document.addEventListener('click',e=>{if(killClick&&performance.now()-killClick<400){e.stopPropagation();e.preventDefault();killClick=0}},true)}


/* ================= controles táctiles ================= */
// zona de dirección (flechas) y pedales: cada dedo puede deslizarse de un botón al otro
function slideZone(zone,sel,apply){const ptr=new Map();
 const upd=()=>{const on=new Set(ptr.values());zone.querySelectorAll(sel).forEach(b=>{const v=on.has(b);b.classList.toggle('on',v)});apply(on)};
 const hit=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.closest(sel)&&zone.contains(el)?el.closest(sel):null};
 zone.addEventListener('pointerdown',e=>{e.preventDefault();audioInit();try{zone.setPointerCapture(e.pointerId)}catch(_){}const b=hit(e);if(b)vib(6);ptr.set(e.pointerId,b);upd()});
 zone.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const b=hit(e);if(b!==ptr.get(e.pointerId)){ptr.set(e.pointerId,b);upd()}});
 const end=e=>{if(ptr.delete(e.pointerId))upd()};['pointerup','pointercancel','lostpointercapture'].forEach(t=>zone.addEventListener(t,end));zone.addEventListener('contextmenu',e=>e.preventDefault())}
slideZone($('#arrows'),'.pad',on=>{tc.l=[...on].some(b=>b&&b.dataset.a==='l')?1:0;tc.r=[...on].some(b=>b&&b.dataset.a==='r')?1:0});
slideZone($('#pedals'),'.ped',on=>{tc.gas=[...on].some(b=>b&&b.dataset.p==='gas')?1:0;tc.brake=[...on].some(b=>b&&b.dataset.p==='brake')?1:0});
// volante: el ángulo del dedo alrededor del centro gira el volante; al soltar vuelve al centro
{const w=$('#wheel'),WMAX=Math.PI*100/180;let pid=null,a0=0,base=0;
 const ang=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientX-(r.left+r.width/2),-(e.clientY-(r.top+r.height/2)))};
 w.addEventListener('pointerdown',e=>{e.preventDefault();if(pid!==null)return;pid=e.pointerId;try{w.setPointerCapture(pid)}catch(_){}a0=ang(e);base=tc.wheel*WMAX;tc.wheelHeld=true});
 w.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;let d=ang(e)-a0;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;tc.wheel=clamp((base+d)/WMAX,-1,1)});
 const end=e=>{if(e.pointerId!==pid)return;pid=null;tc.wheelHeld=false};['pointerup','pointercancel','lostpointercapture'].forEach(t=>w.addEventListener(t,end));w.addEventListener('contextmenu',e=>e.preventDefault())}
$('#bRecen').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();tiltCalibrate();snd('ok');flash('Centro de inclinación guardado',900)});
let wv=0;
function updTouchWidgets(dt){if(!$('#ctl').classList.contains('on'))return;const m=$('#ctl').dataset.m;
 if(m==='wheel'){if(!tc.wheelHeld){wv+=(-tc.wheel*90-wv*15)*dt;tc.wheel+=wv*dt;if(Math.abs(tc.wheel)<.002&&Math.abs(wv)<.01){tc.wheel=0;wv=0}}else wv=0;$('#wheelG').setAttribute('transform',`rotate(${(tc.wheel*100).toFixed(1)} 80 80)`)}
 else if(m==='tilt'){const t=tiltSteer()??0;$('#tiltG').setAttribute('transform',`rotate(${(t*90).toFixed(1)} 80 80)`)}
 else if(m==='arrows'){const a=tc.arw||0,f=$$('#arrows .pad i');f[0].style.height=(a<0?-a*100:0).toFixed(0)+'%';f[1].style.height=(a>0?a*100:0).toFixed(0)+'%'}}
// botones de carrera: cámara, boxes y cambios (pointerdown: responden al toque sin esperar el click)
const tapB=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();f();const b=e.currentTarget;b.classList.add('on');setTimeout(()=>b.classList.remove('on'),120)});
tapB('#camB',()=>{if(['race','countdown','done'].includes(state))camNext()});
tapB('#boxB',pitToggle);$$('#tsel button').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();tySel(+b.dataset.t)}));
tapB('#gUp',()=>{shiftReq(1);vib(8)});tapB('#gDn',()=>{shiftReq(-1);vib(8)});

/* ================= piloto ================= */
// se edita un borrador (PILD); nada se guarda hasta tocar Guardar
const PTABS=['Datos','Casco','Buzo'],PCOL=new Set(['h1','h2','suit']);
// categorías en placas, como en Ajustes: ícono, nombre y qué tiene adentro
const PTABSUB=['Nombre, país y número','Colores, franja y visor','Color del buzo'];
const PTABI=['<svg viewBox="0 0 256 256" fill="currentColor"><path d="M112,120a16,16,0,1,1-16-16A16,16,0,0,1,112,120ZM232,56V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM135.75,166a39.76,39.76,0,0,0-17.19-23.34,32,32,0,1,0-45.12,0A39.84,39.84,0,0,0,56.25,166a8,8,0,0,0,15.5,4c2.64-10.25,13.06-18,24.25-18s21.62,7.73,24.25,18a8,8,0,1,0,15.5-4ZM200,144a8,8,0,0,0-8-8H152a8,8,0,0,0,0,16h40A8,8,0,0,0,200,144Zm0-32a8,8,0,0,0-8-8H152a8,8,0,0,0,0,16h40A8,8,0,0,0,200,112Z"/></svg>','<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M12 4C7 4 3 7.6 3 12.6V17c0 .6.4 1 1 1h9.5l2-3.1H21c.6 0 1-.5.9-1.1C21.2 8.3 17.2 4 12 4zM13 9.3h7.3c.3.8.5 1.7.6 2.6H13z"/></svg>','<svg viewBox="0 0 256 256" fill="currentColor"><path d="M247.59,61.22,195.83,33A8,8,0,0,0,192,32H160a8,8,0,0,0-8,8,24,24,0,0,1-48,0,8,8,0,0,0-8-8H64a8,8,0,0,0-3.84,1L8.41,61.22A15.76,15.76,0,0,0,1.82,82.48l19.27,36.81A16.37,16.37,0,0,0,35.67,128H56v80a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V128h20.34a16.37,16.37,0,0,0,14.58-8.71l19.27-36.81A15.76,15.76,0,0,0,247.59,61.22ZM35.67,112a.62.62,0,0,1-.41-.13L16.09,75.26,56,53.48V112Zm185.07-.14a.55.55,0,0,1-.41.14H200V53.48l39.92,21.78Z"/></svg>'];
// la placa de la categoría ya dice si es el casco o el buzo: la fila dice solo «Color»
const PROWS=[[['fn','Nombre'],['ln','Apellido'],['cc','País'],['num','Número']],[['h1','Color'],['h2','Franja'],['vis','Visor']],[['suit','Color']]];
let pTab=0,pArm=0,pArmT=0,pSaved=false,pick=false,pilT=0;
const clone=o=>JSON.parse(JSON.stringify(o)),pDirty=()=>!!PILD&&JSON.stringify(PILD)!==JSON.stringify(S.pilot);
const pkCat=()=>2;// el editor muestra el piloto en un Kart Senior: el casco y el buzo se ven enteros
// story: se abre al empezar el modo historia, para arrancar con tu identidad; guardar o volver siguen a la pantalla del modo historia
let pStory=false;
function openPilot(story=false){backTo='menu';pStory=!!story&&!!S.car;PILD=clone(S.pilot);pTab=0;pArm=0;pSaved=false;selIx.pilot=0;pilA=0;pilOff=0;state='pilot';
 $('#pilot .crumb b').textContent=pStory?L({es:'Tu piloto',en:'Your driver',pt:'Seu piloto',it:'Il tuo pilota',fr:'Ton pilote',de:'Dein Fahrerprofil'}):tr('Piloto');$('#pilot [data-back]').textContent=pStory?L({es:'Seguir',en:'Continue',pt:'Continuar',it:'Continua',fr:'Continuer',de:'Weiter'}):tr('Volver');
 preview(pkCat(),trk?trk.ti:undefined);renderPilot();show('pilot')}
function pStoryGo(){pStory=false;$('#pilot .crumb b').textContent=tr('Piloto');$('#pilot [data-back]').textContent=tr('Volver');through(()=>{preview(S.car.ci,S.car.tracks[S.car.round],carTod(S.car),1);carSigue()})}
function pilV(k){const p=PILD;
 if(k==='fn'||k==='ln')return `<input class="ed" data-k="${k}" maxlength="14" value="${esc(p[k])}" autocomplete="off" spellcheck="false">`;
 if(k==='num')return `<i class="stp" data-d="-1">−</i><input class="ed nm" data-k="num" inputmode="numeric" maxlength="2" value="${p.num}" autocomplete="off"><i class="stp" data-d="1">+</i>`;
 if(k==='cc')return `<span class="cnw">${flagEl(p.cc)}<b class="cnm">${cName(p.cc)}</b></span><i class="chg">Cambiar</i>`;
 if(k==='vis')return `<span class="pcn">${VISP[p.vis][0]}</span><span class="pal p5">${VISP.map((v,i)=>`<i data-c="${i}" class="${i===p.vis?'on':''}" style="background:${v[4]}" title="${v[0]}"></i>`).join('')}</span>`;
 return `<span class="pcn">${HPAL[p[k]][1]}</span><span class="pal">${HPAL.map((c,i)=>`<i data-c="${i}" class="${i===p[k]?'on':''}" style="background:${hexs(c[0])}" title="${c[1]}"></i>`).join('')}</span>`}
function renderPilot(){
 $('#pTabs').innerHTML=PTABS.map((t,i)=>`<button class="it${i===pTab?' sel':''}" data-tab="${i}" aria-pressed="${i===pTab}"><i class="ic" aria-hidden="true">${PTABI[i]}</i><span class="tx"><b>${tr(t)}</b><small>${tr(PTABSUB[i])}</small></span></button>`).join('');$$('#pTabs .it').forEach(b=>b.onclick=()=>{audioInit();if(+b.dataset.tab!==pTab)pSetTab(+b.dataset.tab)});
 $('#piList').innerHTML=PROWS[pTab].map(([k,n])=>`<div class="it${PCOL.has(k)||k==='vis'||k==='cc'?' col':''}" data-k="${k}" tabindex="-1"><span class="lb">${n}</span><span class="v">${pilV(k)}</span></div>`).join('');
 const i=Math.min(selIx.pilot??0,PROWS[pTab].length-1);selIx.pilot=i;$$('#piList .it').forEach((e,j)=>{e.classList.toggle('sel',j===i);e.style.setProperty('--i',j)});
 $$('#piList input').forEach(inp=>{const k=inp.dataset.k;
  inp.addEventListener('input',()=>{if(k==='num'){const n=parseInt(inp.value.replace(/\D/g,''),10);if(n>=2&&n<=99){PILD.num=n;pChanged('num',true)}}else{PILD[k]=inp.value.replace(/[<>"&]/g,'').slice(0,14);pChanged(k,true)}});
  inp.addEventListener('blur',()=>{if(!PILD)return;if(k==='num')inp.value=PILD.num;else if(!PILD.fn.trim()&&!PILD.ln.trim()){PILD.fn='Piloto';inp.value=PILD[k]||'';pChanged(k)}});inp.addEventListener('pointerdown',e=>e.stopPropagation())});
 renderPCard();renderPState()}
function renderPCard(){const p=PILD;$('#pCard').innerHTML=`<div class="nr"><b class="no">${p.num}</b>${flagEl(p.cc,'nf')}</div><div class="nm"><span>${esc(p.fn)}</span><b>${esc(p.ln)}</b><small>${flagEl(p.cc)}${cName(p.cc)}</small></div>`}
function renderPState(){const d=pDirty(),b=$('#bPSave');if(pStory){b.disabled=false;b.textContent=L({es:'Guardar y seguir',en:'Save and continue',pt:'Salvar e continuar',it:'Salva e continua',fr:'Enregistrer et continuer',de:'Speichern und weiter'});$('#pState').textContent=pArm?L({es:'Hay cambios sin guardar. Tocá Seguir otra vez para descartarlos.',en:'Unsaved changes. Tap Continue again to discard them.',pt:'Há alterações não salvas. Toque em Continuar de novo para descartá-las.',it:'Modifiche non salvate. Tocca di nuovo Continua per scartarle.',fr:'Modifications non enregistrées. Touche encore Continuer pour les abandonner.',de:'Nicht gespeicherte Änderungen. Zum Verwerfen noch mal auf Weiter tippen.'}):L({es:'Elegí tu nombre, número, país, casco y buzo. Se puede cambiar después desde Piloto.',en:'Pick your name, number, country, helmet and suit. You can change it later from Driver.',pt:'Escolha seu nome, número, país, capacete e macacão. Dá para mudar depois em Piloto.',it:'Scegli nome, numero, paese, casco e tuta. Puoi cambiarli dopo da Pilota.',fr:'Choisis ton nom, ton numéro, ton pays, ton casque et ta combinaison. Tu pourras les changer plus tard dans Pilote.',de:'Wähl Name, Nummer, Land, Helm und Anzug. Später änderst du alles unter Fahrer.'});$('#pState').classList.toggle('warn',!!pArm);return}
 b.disabled=!d;b.textContent=d||!pSaved?'Guardar':'Guardado';
 $('#pState').textContent=pArm?'Hay cambios sin guardar. Tocá Volver otra vez para descartarlos.':d?'Cambios sin guardar':'';$('#pState').classList.toggle('warn',!!pArm)}
function pChanged(k,quiet){if(!quiet){const it=$$('#piList .it').find(x=>x.dataset.k===k);if(it){const ix=p=>p?[...p.children].findIndex(x=>x.classList.contains('on')):-1,o=ix(it.querySelector('.pal'));it.querySelector('.v').innerHTML=pilV(k);const p=it.querySelector('.pal');if(p&&o>=0)SOFT.ring(p.children[o],p.children[ix(p)],it)}}
 pSaved=false;pArm=0;renderPCard();renderPState();
 if(['h1','h2','vis','suit','num'].includes(k)){clearTimeout(pilT);pilT=setTimeout(()=>{if(state==='pilot')preview(pkCat(),trk?trk.ti:undefined)},120)}}
function pilCycle(k,d){const p=PILD;
 if(k==='cc'){const L=COUNTRIES,i=L.findIndex(x=>x.c===p.cc);p.cc=L[(i+d+L.length)%L.length].c}
 else if(k==='num')p.num=(p.num-2+d+98)%98+2;
 else if(PCOL.has(k))p[k]=(p[k]+d+HPAL.length)%HPAL.length;
 else if(k==='vis')p.vis=(p.vis+d+VISP.length)%VISP.length;else return;
 snd('move');pChanged(k)}
function pSetTab(i){pPickClose();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();const M=SOFT.mark($('#pTabs'));pTab=(i+PTABS.length)%PTABS.length;selIx.pilot=0;renderPilot();SOFT.play(M);snd('move')}
function pSave(){if(pStory&&!pDirty()){snd('ok');pStoryGo();return}if(!pDirty())return;PILD.fn=PILD.fn.trim();PILD.ln=PILD.ln.trim();PILD.made=true;S.pilot=clone(PILD);save();setTimeout(()=>{if(state==='pilot')pilGuarda()},320);snd('ok');pSaved=true;pArm=0;
 if(pStory){pStoryGo();return}renderPCard();renderPState();const b=$('#bPSave');b.classList.remove('ok');void b.offsetWidth;b.classList.add('ok')}
// buscador de país
const fold=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function pPickOpen(){pick=true;const P=$('#piPick');P.innerHTML=`<div class="ph"><input class="ed srch" id="pSrch" placeholder="Buscar país" autocomplete="off" spellcheck="false"><button class="back" id="pPx">Cerrar</button></div><div class="cgrid" id="pCG"></div>`;P.classList.add('on');
 const s=$('#pSrch');s.addEventListener('input',()=>pPickFill(s.value));s.addEventListener('keydown',e=>{if(e.key==='Enter'){const f=$('#pCG button');if(f)f.click();e.preventDefault()}else if(e.key==='Escape'){e.stopPropagation();pPickClose()}});
 $('#pPx').onclick=()=>{snd('back');pPickClose()};pPickFill('');const on=$('#pCG .on');if(on)scrollIn(on,'center');if(!isTouch)s.focus()}
function pPickFill(q){const f=fold(q.trim());$('#pCG').innerHTML=COUNTRIES.filter(x=>!f||fold(x.n).includes(f)).map(x=>`<button data-cc="${x.c}" class="${x.c===PILD.cc?'on':''}">${flagEl(x.c)}<span>${x.n}</span></button>`).join('')||'<p>No hay países con ese nombre.</p>';
 $$('#pCG button').forEach(b=>b.onclick=()=>{PILD.cc=b.dataset.cc;snd('ok');pPickClose();pChanged('cc')})}
function pPickClose(){if(!pick)return;pick=false;const P=$('#piPick');P.classList.remove('on');P.innerHTML=''}
$('#piList').addEventListener('click',e=>{const ch=e.target.closest('.chg');if(ch){e.stopPropagation();audioInit();select(items().indexOf(ch.closest('.it')),true);snd('ok');if(pick)pPickClose();else pPickOpen();return}
 const sw=e.target.closest('[data-c]');if(!sw)return;e.stopPropagation();audioInit();const it=sw.closest('.it'),k=it.dataset.k;select(items().indexOf(it),true);PILD[k]=+sw.dataset.c;snd('move');pChanged(k)});
$('#bPSave').onclick=()=>{audioInit();pSave()};
// arrastrar sobre la vista gira la cámara alrededor del casco
{const v=$('#pView');let id=null,x0=0;
 v.addEventListener('pointerdown',e=>{id=e.pointerId;x0=lpt(e).x;pilDrag=true;try{v.setPointerCapture(id)}catch(_){}});
 v.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;pilOff+=(lpt(e).x-x0)*.012;x0=lpt(e).x});
 const end=e=>{if(e.pointerId!==id)return;id=null;pilDrag=false};['pointerup','pointercancel','lostpointercapture'].forEach(t=>v.addEventListener(t,end))}
SCR.pilot={clickSel:true,act(e){const k=e.dataset.k;if(k==='fn'||k==='ln'||k==='num'){const i=e.querySelector('input');if(i&&document.activeElement!==i){i.focus();i.select()}}else if(k==='cc')pick?pPickClose():pPickOpen();else pilCycle(k,1)},
 lr(e,d){pilCycle(e.dataset.k,d)},tab(d){pSetTab(pTab+d)},key(c){if(c==='KeyG')pSave()},
 back(){if(pick){pPickClose();return}if(pDirty()&&!pArm){pArm=1;clearTimeout(pArmT);pArmT=setTimeout(()=>{pArm=0;renderPState()},4000);renderPState();return}
  pArm=0;clearTimeout(pilT);PILD=null;if(pStory){pStoryGo();return}toMenu()}};
