'use strict';
/* ================= navegación ================= */
let cur='load',backTo='menu';const selIx={};
const SCR={pod:window.SCRPOD};
const items=()=>$$('#'+cur+' [data-nav] .it');
/* desplaza solo el contenedor propio: el desplazamiento nativo del navegador dentro de un iframe puede mover también la página que lo aloja */
function scrollIn(el,mode){const sc=el&&el.parentElement;if(!sc)return;const hz=sc.scrollWidth>sc.clientWidth+2;
 if(hz){const a=el.offsetLeft,w=el.offsetWidth,cw=sc.clientWidth;let x=sc.scrollLeft;if(mode==='center')x=a-(cw-w)/2;else if(a<x)x=a-6;else if(a+w>x+cw)x=a+w-cw+6;sc.scrollTo({left:Math.max(0,x),behavior:'smooth'})}
 else{const a=el.offsetTop,h=el.offsetHeight,ch=sc.clientHeight;let y=sc.scrollTop;if(mode==='center')y=a-(ch-h)/2;else if(a<y)y=a-4;else if(a+h>y+ch)y=a+h-ch+4;sc.scrollTop=Math.max(0,y)}}
function moveCursor(el,instant){const list=el.parentElement,c=list&&list.querySelector('.cur');if(!c)return;if(instant)c.style.transition='none';c.style.height=el.offsetHeight+'px';c.style.transform=`translateY(${el.offsetTop}px) skewX(-12deg)`;if(instant){c.offsetHeight;c.style.transition=''}}
function select(i,quiet,wrap){const its=items();if(!its.length)return;i=wrap?(i+its.length)%its.length:clamp(i,0,its.length-1);const prev=selIx[cur];selIx[cur]=i;its.forEach((e,j)=>e.classList.toggle('sel',j===i));moveCursor(its[i]);
 const l=its[i].parentElement,t=its[i].offsetTop,b=t+its[i].offsetHeight;if(t<l.scrollTop)l.scrollTop=t-4;else if(b>l.scrollTop+l.clientHeight)l.scrollTop=b-l.clientHeight+4;
 if(prev!==i&&!quiet)snd('move');SCR[cur]?.sel?.(its[i],i)}
const HINTS={
 menu:[['← → ↑ ↓','Elegir'],['Enter','Entrar'],...(isTouch?[]:[['F','Pantalla completa']])],
 career:[['↑ ↓','Elegir'],['Enter','Confirmar'],['Esc','Volver']],
 story:[['Enter','Seguir']],
 offer:[['↑ ↓','Elegir'],['Enter','Firmar']],
 pilot:[['Q E','Pestaña'],['↑ ↓','Elegir'],['← →','Cambiar'],['G','Guardar'],['Esc','Volver']],
 play:[['← → ↑ ↓','Elegir'],['G','Garaje'],['Enter','Largar'],['Esc','Volver']],
 garage:[['↑ ↓','Elegir'],['Enter','Instalar'],['← →','Cambiar'],['Esc','Volver']],
 settings:[['Q E','Pestaña'],['↑ ↓','Opción'],['← →','Cambiar'],['Esc','Volver']],
 pause:[['↑ ↓','Elegir'],['Enter','Confirmar'],['Esc','Seguir']],
 results:[['Enter','Seguir'],['Esc','Menú']]};
function show(id){const prev=$('.frame.on:not(.leave)');
 if(prev&&prev.id!==id){prev.classList.add('leave');prev.classList.remove('enter');setTimeout(()=>{prev.classList.remove('leave');if(cur!==prev.id)prev.classList.remove('on')},170)}
 cur=id;const f=$('#'+id);f.classList.remove('leave');f.classList.add('on','enter');clearTimeout(f._t);f._t=setTimeout(()=>f.classList.remove('enter'),1100);
 $$('#'+id+' [data-nav] .it').forEach((e,i)=>e.style.setProperty('--i',i));
 const kb=f.querySelector('.kb');if(kb&&HINTS[id])kb.innerHTML=HINTS[id].map(([k,t])=>`<span>${k.split(' ').map(x=>`<kbd>${x}</kbd>`).join('')}${t}</span>`).join('');
 $$('.cv').forEach(e=>e.textContent=money(S.coins));
 if(items().length)requestAnimationFrame(()=>{select(selIx[id]??0,true);const it=items()[selIx[id]??0];if(it)moveCursor(it,true)})}
function fadeTo(v,ms){const f=$('#fade');f.style.transitionDuration=ms+'ms';f.style.opacity=v;return new Promise(r=>setTimeout(r,ms+20))}
const through=(fn,a=220,b=340)=>fadeTo(1,a).then(()=>{errStep('transición desde '+cur);try{fn();updCam(.016);snapCam();if(window.warmGPU)warmGPU()}catch(e){console.error(e);if(window.errNote){errNote(e,'pantalla');errToast(L({es:'No se pudo abrir esa pantalla. Probá de nuevo.',en:"That screen couldn't open. Try again."}))}}errStepEnd();return fadeTo(0,b)});
document.addEventListener('click',e=>{const tr=e.target.closest('[data-d]');const it=e.target.closest('.it');if(!it)return;const f=it.closest('.frame');if(!f||f.id!==cur)return;const its=items(),i=its.indexOf(it);if(i<0)return;
 audioInit();const op=e.target.closest('[data-o]');if(op&&SCR[cur]?.pick){select(i,true);SCR[cur].pick(it,+op.dataset.o);return}
 if(tr&&SCR[cur]?.lr){select(i,true);SCR[cur].lr(it,+tr.dataset.d);return}
 if(SCR[cur]?.clickSel&&selIx[cur]!==i){select(i);return}select(i,true);SCR[cur]?.act?.(it,i)});
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const it=e.target.closest('.it');if(!it||SCR[cur]?.clickSel)return;const f=it.closest('.frame');if(!f||f.id!==cur)return;const i=items().indexOf(it);if(i>=0&&i!==selIx[cur])select(i)});
$$('[data-back]').forEach(b=>b.onclick=()=>{snd('back');SCR[cur]?.back?.()});
const tri=d=>`<svg data-d="${d}" width="22" height="22" viewBox="0 0 22 22" style="padding:5px;margin:-5px"><path d="${d<0?'M15 4 6 11l9 7z':'M7 4l9 7-9 7z'}" fill="currentColor"/></svg>`;
const cyc=t=>tri(-1)+'<b style="font-weight:600;min-width:4.5em;text-align:center">'+t+'</b>'+tri(1);
// selector segmentado: cada opción se toca directo; con teclado ← → la recorre
const seg=(opts,v,cls='')=>`<span class="seg ${cls}">${opts.map((o,i)=>Array.isArray(o)?`<i data-o="${i}" class="${i===v?'on':''}" aria-label="${o[0]}"><b class="fl">${o[0]}</b><b class="sh">${o[1]}</b></i>`:`<i data-o="${i}" class="${i===v?'on':''}">${o}</i>`).join('')}</span>`;
// íconos de la hora del día para pantallas angostas
const TODI=['<b class="ta">Auto</b>','<svg viewBox="0 0 24 16" width="22" height="15"><path d="M2 13h20M6 13a6 6 0 0 1 12 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 2v2.5M4.5 5.5l1.6 1.6M19.5 5.5l-1.6 1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>','<svg viewBox="0 0 24 16" width="22" height="15"><circle cx="12" cy="8" r="3.6" fill="currentColor"/><path d="M12 .8v2M12 13.2v2M4.8 8h2M17.2 8h2M6.9 2.9l1.4 1.4M15.7 11.7l1.4 1.4M6.9 13.1l1.4-1.4M15.7 4.3l1.4-1.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>','<svg viewBox="0 0 24 16" width="22" height="15"><path d="M2 13h20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M7 13a5 5 0 0 1 10 0z" fill="currentColor"/><path d="M4 9.5h3M17 9.5h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>','<svg viewBox="0 0 24 16" width="22" height="15"><path d="M14.5 2.2a6.2 6.2 0 1 0 5.6 9.3A5 5 0 0 1 14.5 2.2z" fill="currentColor"/></svg>'];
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
function ensureTrack(ti,tod){if(!trk||trk.ti!==ti||(tod!==undefined&&trk.tod!==tod)||trk.uq!==pbrOn())buildTrack(ti,tod??(trk&&trk.ti===ti?trk.tod:undefined))}
const qsTod=ti=>S.qs.tod>=0?S.qs.tod:todOf(TRACKS[ti]);
const carTod=c=>(c.tods||[])[c.round]??todOf(TRACKS[c.tracks[c.round]]);
// auto en exhibición: el del jugador para la categoría dada, en la grilla de la pista dada
function preview(ci,ti,tod,team){const gid=CATS[ci].id;if(glbWait(gid))loadGLB(gid).then(()=>{if(GLB[gid]&&RC&&RC.mode==='preview'&&RC.ci===ci)preview(ci,ti,tod,team)});if(ti===undefined)ti=trk&&TRACKS[trk.ti].type===CATS[ci].type?trk.ti:typeTracks(CATS[ci].type)[0];ensureTrack(ti,tod);clearKarts();RC={mode:'preview',ci,ti};laps=3;
 const tm=team?teamOf(ci):null;player=addKart(0,{ci,c1:tm?tm.c1:PAINT[S.color][0],c2:tm?tm.c2:DETC[S.det][0],num:String((PILD||S.pilot).num||17),seed:7+S.color*8+S.det,st:catStats(ci,team?upsOf(ci):upsQ(ci)),n:'Vos',sh:'Vos',id:'me',ai:null});
 if(trk.lineMesh)trk.lineMesh.visible=false;setGantry(0,false);if(AU.ac)audioVehicle(ci)}
const homeCat=()=>S.car?S.car.ci:S.qs.cat;
const homeTrack=()=>S.car?S.car.tracks[S.car.round]:(TRACKS[S.qs.tr].type===CATS[S.qs.cat].type?S.qs.tr:typeTracks(CATS[S.qs.cat].type)[0]);
function calm(){$('#ctl').classList.remove('on');$('#lights').style.display='none';$('#msg').className='';$('#hud').classList.remove('enter')}

/* ================= menú principal ================= */
// grilla: 0 historia (columna 1), 1 carrera rápida (columna 2), 2-3 piloto y ajustes apilados en la columna 3
const MGRID={left:[0,0,1,1],right:[1,2,2,3],up:[0,1,2,2],down:[0,1,3,3]};let tileBusy=false;
function tileEnter(el,fn){const r=lrect(el),W=vpW,H=vpH,o=document.createElement('div');o.id='tzoom';
 o.innerHTML=`<img src="${el.querySelector('img').src}" alt=""><b>${el.querySelector('b').textContent}</b>`;o.style.cssText=`inset:0;clip-path:inset(${r.top}px ${W-r.right}px ${H-r.bottom}px ${r.left}px)`;
 const t=o.querySelector('b');t.style.transform=`translate(${r.left-6}px,${r.bottom+6-H}px) scale(.62)`;t.style.transformOrigin='0 100%';
 document.body.appendChild(o);o.offsetWidth;o.classList.add('go');o.style.clipPath='inset(0px 0px 0px 0px)';t.style.transform='none';
 setTimeout(()=>{errStep('mosaico '+(el.dataset.go||''));try{fn()}catch(e){console.error(e);if(window.errNote){errNote(e,'menú');errToast(L({es:'No se pudo abrir esa pantalla. Probá de nuevo.',en:"That screen couldn't open. Try again."}))}}errStepEnd();setTimeout(()=>{o.classList.add('out');setTimeout(()=>{o.remove();tileBusy=false},360)},120)},460)}
SCR.menu={move(cmd){const i=selIx.menu??0,n=MGRID[cmd][i];if(n!==i)select(n)},
 act(e){if(tileBusy)return;tileBusy=true;audioInit();snd('ok');const g=e.dataset.go;e.classList.add('sel');
  tileEnter(e,()=>{if(g==='career')openCareer(true);else if(g==='race'){S.qs.mode='race';save();openPlay()}else if(g==='pilot'){openPilot()}else{backTo='menu';openSettings()}})}};
function renderMenu(){const c=S.car,st=S.set.steer,rec=Object.keys(S.best).length;
 const sub={career:c?`${CATS[c.ci].n}, temporada ${c.season}, fecha ${Math.min(c.round+1,c.tracks.length)} de ${c.tracks.length}`:'Del Kart Cadete a la Fórmula Mundial',
  race:L({es:`${CATS.length} categorías, ${TRACKS.length} circuitos`+(rec?`, ${rec} récords tuyos`:''),en:`${CATS.length} categories, ${TRACKS.length} tracks`+(rec?`, ${rec} of your records`:'')}),
  pilot:`${pilName()}, número ${S.pilot.num}`,settings:'Controles, cámara, sonido y gráficos'};
 for(const k in sub){const e=$('#ts_'+k);if(e)e.textContent=sub[k]}}
function toMenu(fade=true){audioInit();calm();backTo='menu';
 const go=()=>{preview(homeCat(),homeTrack());state='menu';renderMenu();show('menu')};
 if(fade)through(go);else{go();updCam(.016);snapCam()}}

/* ================= modo historia ================= */
const ELENA=['Elena Ruiz','Jefa de equipo'];
function makeField(ci,seed){const r=rng(seed),F=CATS[ci].type!=='kart',cols=RCOL.slice().sort(()=>r()-.5),used=new Set([1,S.pilot.num]),names=new Set([NEM.n]),shs=new Set([NEM.sh,S.pilot.ln]),teams=TEAMS.filter(t=>t!==NEM.team).sort(()=>r()-.5);
 const num=()=>{let n;do n=2+Math.floor(r()*97);while(used.has(n));used.add(n);return n};
 const f=[{n:NEM.n,sh:NEM.sh,cc:NEM.cc,team:NEM.team,c1:NEM.col,c2:NEM.col2,sk:.962,lv:1.8,num:1,nem:true}],N=window.FIELD_N||fieldN(ci);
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
 cad:L({es:`Kart Cadete: motor de 60 cc, unos 10 CV y 85 km/h de punta. Acá se aprende a no levantar el pie en las curvas rápidas. El campeonato sigue el calendario real de la Super Master Series y los tres primeros pasan a Junior. Ojo con ${NEM.n}, el número 1: ganó el año pasado.`,en:`Cadet Kart: 60 cc engine, about 10 hp and 85 km/h flat out. This is where you learn to keep your foot down through the fast corners. The championship follows the real Super Master Series calendar, and the top three move up to Junior. Watch out for ${NEM.n}, the number 1: last year's winner.`}),
 jun:L({es:`Kart Junior: 125 cc y casi 30 km/h más que en Cadete. Todos los puntos de frenado se adelantan un poco. ${NEM.n} también subió, así que lo vas a tener al lado otra vez.`,en:`Junior Kart: 125 cc and almost 30 km/h more than Cadet. Every braking point comes a little earlier. ${NEM.n} moved up too, so you'll have him alongside again.`}),
 sen:L({es:`Kart Senior es el último escalón del karting: 32 CV y frenos más fuertes. El top 3 de este campeonato tiene lugar en Fórmula 4.`,en:`Senior Kart is the last step in karting: 32 hp and stronger brakes. The top 3 of this championship get a seat in Formula 4.`}),
 f4:L({es:`Primer auto con caja: seis marchas que se cambian solas, 180 CV y 230 km/h. Pesa el triple que un kart y casi no tiene apoyo aerodinámico, así que frená antes y en línea recta.`,en:`Your first car with a gearbox: six gears that shift by themselves, 180 hp and 230 km/h. It weighs three times as much as a kart and has almost no downforce, so brake earlier and in a straight line.`}),
 freg:L({es:`Fórmula Regional: 270 CV y bastante más apoyo aerodinámico. Cuanto más rápido vas, más se pega el auto al piso: las curvas rápidas se toman más fuerte de lo que parece.`,en:`Formula Regional: 270 hp and a lot more downforce. The faster you go, the harder the car sticks to the ground: fast corners can be taken harder than they look.`}),
 f3:L({es:`Fórmula 3 trae DRS. En la recta marcada, si estás cerca del de adelante, el alerón trasero se abre solo y ganás unos 5 % de velocidad. Te avisa el indicador verde abajo.`,en:`Formula 3 brings DRS. On the marked straight, if you're close to the car ahead, the rear wing opens by itself and you gain about 5% in speed. The green indicator at the bottom tells you.`}),
 f2:L({es:`Fórmula 2: 620 CV, último paso antes de la Fórmula Mundial. Los equipos grandes miran esta tabla. Frenás con mucha más fuerza: confiá en los frenos a alta velocidad.`,en:`Formula 2: 620 hp, the last step before World Formula. The big teams watch this table. You brake much harder: trust the brakes at high speed.`}),
 fm:L({es:`Fórmula Mundial: motor híbrido de más de 1000 CV, 350 km/h y frenadas brutales. Llegaste al último escalón. ${NEM.n} también está acá.`,en:`World Formula: hybrid engine with over 1000 hp, 350 km/h and brutal braking. You've reached the top step. ${NEM.n} is here too.`})};
function storyIntro(){return[[...ELENA,L({es:'Soy Elena Ruiz y manejo este equipo. Vas a correr con el número 17. Cada temporada sigue el calendario real de la categoría, con sus circuitos, sus fechas y su formato; si terminás entre los tres primeros del campeonato, subís de categoría.',en:"I'm Elena Ruiz and I run this team. You'll race with number 17. Every season follows the category's real calendar, with its tracks, dates and format; finish in the top three of the championship and you move up a category."})],
 [...ELENA,INTRO.cad]]}
let story=null;
function openStory(pages,done){story={pages,i:0,done};state='story';show('story');renderStory()}
function renderStory(){const p=story.pages[story.i];$('#stWho').textContent=p[0];$('#stRole').textContent=p[1];const t=$('#stText');t.textContent=p[2];t.classList.remove('in');void t.offsetWidth;t.classList.add('in');
 $('#stPg').textContent=story.pages.length>1?(story.i+1)+L({es:' de ',en:' of '})+story.pages.length:'';$('#bStory').textContent=story.i<story.pages.length-1?'Seguir':'Listo'}
function storyNext(){snd('ok');if(story.i<story.pages.length-1){story.i++;renderStory()}else{const d=story.done;story=null;d()}}
$('#bStory').onclick=storyNext;
SCR.story={ok:storyNext};
function openCareer(fromMenu){
 if(S.car){S.car.dates=S.car.dates||[];S.car.flags=S.car.flags||[]}
 if(!S.car){newSeason(0,1);const go=()=>{preview(0,S.car.tracks[0],carTod(S.car),1);openIntro(()=>openStory(storyIntro(),()=>through(()=>openPilot(true))))};through(go);return}
 const go=()=>{errStep('modo historia: armar pista y auto');preview(S.car.ci,S.car.tracks[S.car.round],carTod(S.car),1);if(S.car.offers&&!S.car.team){errStep('modo historia: ofertas');openOffers();return}errStep('modo historia: pantalla');state='career';renderCareer();show('career')};
 if(fromMenu&&trk&&trk.ti===S.car.tracks[S.car.round]&&trk.tod===carTod(S.car)&&player&&player.ci===S.car.ci){go()}else through(go)}
SCR.career={sel(e){renderCInfo(e.dataset.c)},act(e){const c=e.dataset.c;if(c==='run')careerRun();else if(c==='garage'){snd('ok');backTo='career';openGarage()}else snd('move')},back(){toMenu()}};
function renderCareer(){const c=S.car,ci=c.ci,T=TRACKS[c.tracks[c.round]],st=standings(),me=st.findIndex(r=>r.me);
 $('#cCat').textContent=tr(CATS[ci].n)+L({es:', temporada ',en:', season '})+c.season+(teamOf(ci)?', '+teamOf(ci).n:'');
 $('#cList').innerHTML='<span class="cur"></span>'+[
  ['run',L({es:'Fecha ',en:'Round '})+(c.round+1)+L({es:' de ',en:' of '})+c.tracks.length,tr(wkSes(c).n)],['garage','Garaje',c.dev&&c.round===0?L({es:'Desarrollo abierto',en:'Development open'}):upgSum(ci)],['cal',L({es:'Calendario',en:'Calendar'}),c.tracks.length+L({es:' fechas',en:' rounds'})],['champ','Campeonato',Object.keys(c.pts).length?ord(me+1)+L({es:' con ',en:' with '})+st[me].p:'Sin carreras'],['lad','Escalera',CATS[ci].sh]]
  .map(([k,a,b])=>`<button class="it" data-c="${k}">${a}<span class="v">${b}</span></button>`).join('');
 const i=selIx.career??0;$$('#cList .it').forEach((e,j)=>{e.classList.toggle('sel',j===i);e.style.setProperty('--i',j)});renderCInfo(['run','garage','cal','champ','lad'][i])}
const upgSum=(ci,u=upsOf(ci))=>{const n=u.motor+u.trans+u.tires+u.brakes;return n?n+L({es:' de 20 mejoras',en:' of 20 upgrades'}):'Sin mejoras'};
function renderCInfo(k){const c=S.car,ci=c.ci,box=$('#cInfo');
 if(k==='run'){const T=TRACKS[c.tracks[c.round]],st=standings(),me=st.findIndex(r=>r.me),nm=st.findIndex(r=>r.nem);
  const say=LANG==='en'?(c.round===0?(S.set.quali?`First round of the season. Qualifying decides where you start: two clean laps are worth more than one risky one.`:`First round of the season. You start ${ord(DIFFS[S.set.diff].grid+1)}: don't fight in the first corner, the race is long.`)
   :`You're ${ord(me+1)} with ${st[me].p} points. ${nm<me?`${NEM.n} leads you by ${st[nm].p-st[me].p}.`:`You lead ${NEM.n} by ${st[me].p-st[nm].p}.`} ${me<3?"Today it's enough not to give points away.":'You need to finish ahead of the drivers in the top 3.'}`)
   :c.round===0?(S.set.quali?'Primera fecha de la temporada. La clasificación define dónde largás: dos vueltas limpias valen más que una arriesgada.':`Primera fecha de la temporada. Largás ${ord(DIFFS[S.set.diff].grid+1)}: en el primer giro no pelees, la carrera es larga.`)
   :`Vas ${ord(me+1)} con ${st[me].p} puntos. ${nm<me?`${NEM.n} te lleva ${st[nm].p-st[me].p}.`:`Le llevás ${st[me].p-st[nm].p} a ${NEM.n}.`} ${me<3?'Hoy alcanza con no regalar puntos.':'Hace falta terminar adelante de los que están en el top 3.'}`;
  const se=wkSes(c),wl=wkList(c),laps=se.k==='q'?'':Math.max(2,Math.round(lapsFor(ci,c.tracks[c.round])*(se.len||1)));
  box.innerHTML=`<div class="swap">${svgOf(T)}<h2>${esc(roundName(c,c.round))}</h2><p class="sub" style="margin-top:2px">${flagEl(T.cc)}${roundName(c,c.round)!==T.n?T.n+', ':''}${fmtDate(c.dates&&c.dates[c.round])}, ${tr(TOD[carTod(c)]).toLowerCase()}</p></div>`+
   `<div class="wkl swap">${wl.map(x=>`<div class="${x.now?'now':x.done?'done':''}"><b>${esc(x.n)}</b><em>${x.k==='q'?(x.done?L({es:'Hecha',en:'Done'}):''):x.pts+L({es:' pts al ganador',en:' pts to the winner'})}</em></div>`).join('')}</div>`+
   dl([laps?['Vueltas',laps]:['Formato',tr(qFmt(ci).ko?'Q1, Q2 y Q3':qFmt(ci).ses[0])],['Premio al ganador',money(sesPrize(0,ci,se))]])+`<p class="say swap"><b style="font-family:var(--fd);font-stretch:112.5%;font-size:16px">Elena Ruiz.</b> ${say}</p>`}
 else if(k==='garage'){const u=upsOf(ci),s=catStats(ci,u);box.innerHTML=`<div class="swap"><h2>${CATS[ci].n}</h2><p style="margin-top:6px">${tr(CATS[ci].spec)}.</p></div>${dl(UPG.map(x=>[x.n,L({es:'Nivel ',en:'Level '})+u[x.k]+L({es:' de 5',en:' of 5'})]))}${dl([['Velocidad máxima',kmh(s.vmax)],['Créditos',money(S.coins)]])}`}
 else if(k==='champ'){const st=standings();box.innerHTML=`<div class="swap"><h3>${L({es:'Campeonato de ',en:'Championship: '})}${tr(CATS[ci].sh)}</h3><p class="sub" style="margin-top:4px">${L({es:`${c.round} de ${c.tracks.length} fechas corridas. Los tres primeros suben.`,en:`${c.round} of ${c.tracks.length} rounds run. The top three move up.`})}</p></div><div class="lad swap">${st.map((r,i)=>`<div class="${r.me?'now':i<3?'done':''}"><em>${i+1}</em><b><span class="tick" style="background:${hexs(r.c1)}"></span>${esc(r.n)}</b><em>${r.p} pts</em></div>`).join('')}</div>`}
 else if(k==='cal'){box.innerHTML=`<div class="swap"><h3>${L({es:'Calendario ',en:'Calendar '})}${2025+c.season}</h3><p class="sub" style="margin-top:4px">${L(SEASON[CATS[ci].id].s)}</p></div><div class="lad cal swap">${c.tracks.map((ti,i)=>{const T2=TRACKS[ti],f=c.flags[i]||{};return`<div class="${i===c.round?'now':i<c.round?'done':''}"><em>${i+1}</em><b>${flagEl(T2.cc)}${esc(roundName(c,i))}${f.sp?`<small>${L({es:'Sprint',en:'Sprint'})}</small>`:f.wc?`<small>${L({es:'Mundial',en:'World Ch.'})}</small>`:''}</b><em>${fmtDate(c.dates[i])}</em></div>`}).join('')}</div>`}
 else{box.innerHTML=`<div class="swap"><h3>Escalera hasta la Fórmula Mundial</h3><p class="sub" style="margin-top:4px">Velocidad de punta aproximada de cada categoría.</p></div><div class="lad swap">${CATS.map((C2,i)=>`<div class="${i===ci?'now':i<ci?'done':i>S.maxCat?'lock':''}"><em>${i+1}</em><b>${C2.n}</b><em>${S.set.unit?Math.round(C2.kmh/1.609)+' mph':C2.kmh+' km/h'}</em></div>`).join('')}</div><p class="swap">${tr(CATS[ci].spec)}. ${tr(CATS[ci].age)}.</p>`}}
function careerRun(){snd('ok');audioInit();through(careerSession,240,420)}
$('#bCRun').onclick=careerRun;

/* ================= carrera rápida y contrarreloj ================= */
let swapT=0;
const TODO=['Habitual',...TOD];
SCR.play={clickSel:true,
 move(cmd){const it=items()[selIx.play??0];if(it&&it.dataset.k&&(cmd==='left'||cmd==='right')){SCR.play.lr(it,cmd==='left'?-1:1);return}spatial(cmd)},
 sel(e){if(e.dataset.t!==undefined)scrollIn(e);if(e.dataset.c!==undefined)qSetCat(+e.dataset.c);else if(e.dataset.t!==undefined)qSetTrack(+e.dataset.t)},
 act(e){},ok(){tryStart()},key(c){if(c==='KeyG')qGarage()},
 lr(e,d){const k=e.dataset.k;if(k==='mode')qSetMode(QMODES[(QMODES.indexOf(S.qs.mode)+d+4)%4]);else if(k==='pd')qSetPd(clamp((S.qs.pd??1)+d,0,2));else if(k==='tod')qSetTod(((S.qs.tod??-1)+1+d+5)%5-1);else if(k==='quali'||k==='ghost')qSetFlag(k)},
 pick(e,v){const k=e.dataset.k;if(k==='mode')qSetMode(QMODES[v]);else if(k==='pd')qSetPd(v);else if(k==='tod')qSetTod(v-1);else if((k==='quali'||k==='ghost')&&v!==+!!(k==='quali'?S.qs.quali:S.set.ghost))qSetFlag(k)},
 back(){toMenu()}};
// keep: al volver del Garaje se respeta el circuito que ya estaba elegido
function openPlay(keep){if(!keep)S.qs.tr=homeTrack();if(TRACKS[S.qs.tr].type!==CATS[S.qs.cat].type)S.qs.tr=typeTracks(CATS[S.qs.cat].type)[0];save();
 const go=()=>{preview(S.qs.cat,S.qs.tr,qsTod(S.qs.tr));state='play';$('#pMode').textContent='Carrera rápida';renderQ();selIx.play=S.qs.cat;show('play')};
 if(trk&&trk.ti===S.qs.tr&&trk.tod===qsTod(S.qs.tr)&&player&&player.ci===S.qs.cat)go();else through(go)}
function renderQ(){const c=S.qs.cat;
 $('#qCats').innerHTML=CATS.map((C,i)=>`<button class="it qc${i===c?' on':''}" data-c="${i}"><img src="img/cat_${C.id}.webp" alt="" decoding="async"><b>${C.sh}</b></button>`).join('');
 renderQSide();renderQTracks()}
const QMODES=['race','tt','prac','chal'];
function renderQSide(){const m=S.qs.mode,race=m==='race';
 $('#qSide').innerHTML=`<div class="it qo" data-k="mode"><span>Modo</span>${seg(['Carrera',['Contrarreloj','Crono'],'Práctica','Desafío'],Math.max(0,QMODES.indexOf(m)),'eq4')}</div>`+(race?`<div class="it qo" data-k="quali"><span>Clasificación</span>${seg(['No','Sí'],S.qs.quali?1:0,'eq2')}</div>`:m==='tt'?`<div class="it qo" data-k="ghost"><span>Fantasma</span>${seg(['No','Sí'],S.set.ghost?1:0,'eq2')}</div>`:m==='prac'?`<div class="it qo" data-k="pd"><span>Duración</span>${seg(PRAC_MIN.map(x=>x+' min'),S.qs.pd??1,'eq3')}</div>`:'')+(m==='chal'?'':`<div class="it qo" data-k="tod"><span>Hora del día<em class="qv" id="qTodV">${TODO[(S.qs.tod??-1)+1]}</em></span>${seg(TODO.map((t,i)=>[t,TODI[i]]),(S.qs.tod??-1)+1,'eq')}</div>`)+`<div id="qFacts"></div>`;renderQFacts()}
function qSetFlag(k){if(k==='quali')S.qs.quali=S.qs.quali?0:1;else S.set.ghost=S.set.ghost?0:1;save();snd('move');setSeg(k,k==='quali'?S.qs.quali:S.set.ghost);renderQFacts()}
function renderQTracks(){const tr=typeTracks(CATS[S.qs.cat].type),ci=S.qs.cat;
 $('#qTracks').innerHTML=tr.map(ti=>{const T=TRACKS[ti],b=S.best[T.id+'|'+CATS[ci].id];const md=medalOf(T.id,CATS[ci].id);return `<button class="it qt${ti===S.qs.tr?' on':''}" data-t="${ti}">${svgOf(T,'qmap')}<b>${T.n}</b><small>${flagEl(T.cc)}${dec(T.len/1000,2)} km</small><em>${medalSvg(md,15)}${b?'Récord '+fmt(b):'Sin récord'}</em></button>`}).join('');
 const on=$('#qTracks .on');if(on)requestAnimationFrame(()=>scrollIn(on,'center'))}
// la columna derecha nunca se mete debajo de Largar: si no entra se compacta en pasos y, como último recurso, se desplaza
function markMore(){for(const e of $$('.frame.on .info,.frame.on .qside,#sList')){const m=e.scrollHeight>e.clientHeight+4&&e.scrollTop+e.clientHeight<e.scrollHeight-4;e.classList.toggle('more-b',m);if(!e._mm){e._mm=1;e.addEventListener('scroll',markMore,{passive:true})}}}
setInterval(()=>{if(state!=='race'&&state!=='countdown')markMore()},700);
function fitQSide(){const q=$('#qSide');if(!q||cur!=='play')return;q.classList.remove('c1','c2','c3');
 for(const c of['c1','c2','c3']){if(q.scrollHeight<=q.clientHeight+1)break;q.classList.add(c)}}
function renderQFacts(){try{rqf()}finally{requestAnimationFrame(fitQSide)}}
function rqf(){const T=TRACKS[S.qs.tr],ci=S.qs.cat,race=S.qs.mode==='race',f=$('#qFacts');if(!f)return;
 if(S.qs.mode==='chal'){f.innerHTML=chalCard();return}
 if(S.qs.mode==='prac'){const b=S.best[T.id+'|'+CATS[ci].id];f.innerHTML=`<h3>${T.n}</h3><div class="qst"><div><b>${PRAC_MIN[S.qs.pd??1]}</b><span>${L({es:'Minutos',en:'Minutes'})}</span></div><div><b>5</b><span>${L({es:'Rivales en pista',en:'Rivals on track'})}</span></div><div><b>${b?fmt(b):'—'}</b><span>${tr('Récord de pista')}</span></div></div>`;return}
 if(!race){const tg=medalTargets(T.id,CATS[ci].id),b=S.best[T.id+'|'+CATS[ci].id]??1/0,m=medalIx(b,refT(T.id,CATS[ci].id));f.innerHTML=`<h3>${T.n}</h3><div class="mdl">${tg.map(x=>`<div class="${m>=0&&m<=x.i?'got':''}">${medalSvg(x.i,15)}<b>${tr(x.n)}</b>${fmt(x.t)}</div>`).join('')}</div>`;return}
 f.innerHTML=`<h3>${T.n}</h3><div class="qst"><div><b>${race?lapsFor(ci,S.qs.tr):5}</b><span>Vueltas</span></div><div><b>${race?fieldN(ci):0}</b><span>${race?'Rivales, '+DIFFS[S.set.diff].n.toLowerCase():'Rivales'}</span></div><div><b>${money(race?prizeOf(0,ci,'race'):Math.round(200*CATS[ci].mult/10)*10)}</b><span>${race?'Al ganador':'Por récord'}</span></div></div>`}
const setSeg=(k,v)=>{const e=$(`#qSide [data-k="${k}"]`);if(e)e.querySelectorAll('.seg i').forEach((x,i)=>x.classList.toggle('on',i===v))};
// el fondo 3D se cambia en el lugar, sin fundido de pantalla; espera a que la selección se asiente para no reconstruir la pista en cada paso
const qPrev=(fade,ms=170)=>{clearTimeout(swapT);swapT=setTimeout(()=>{if(state!=='play')return;const c=S.qs.mode==='chal'?chalToday():null;preview(S.qs.cat,S.qs.tr,c?c.tod:qsTod(S.qs.tr));updCam(.016);snapCam()},Math.max(ms,320))};
function qLeaveChal(){if(S.qs.mode!=='chal')return;S.qs.mode='race';renderQSide()}
function qSetCat(c){if(c===S.qs.cat)return;qLeaveChal();const tyCh=CATS[c].type!==CATS[S.qs.cat].type;S.qs.cat=c;if(tyCh)S.qs.tr=typeTracks(CATS[c].type)[0];save();
 $$('#qCats .qc').forEach((e,i)=>e.classList.toggle('on',i===c));if(tyCh){renderQTracks();resel()}renderQFacts();qPrev(tyCh)}
function qSetTrack(ti){if(ti===S.qs.tr)return;qLeaveChal();S.qs.tr=ti;save();$$('#qTracks .qt').forEach(e=>e.classList.toggle('on',+e.dataset.t===ti));renderQFacts();qPrev(true,220)}
function qSetMode(m){if(m===S.qs.mode)return;S.qs.mode=m;save();snd('move');
 if(m==='chal'){const c=chalToday();S.qs.cat=c.ci;S.qs.tr=c.ti;save();$$('#qCats .qc').forEach((e,i)=>e.classList.toggle('on',i===c.ci));renderQTracks();qPrev(false)}
 renderQSide();resel()}
function qSetPd(v){if(v===(S.qs.pd??1))return;S.qs.pd=v;save();snd('move');setSeg('pd',v);renderQFacts()}
function qSetTod(t){if(t===(S.qs.tod??-1))return;S.qs.tod=t;save();snd('move');setSeg('tod',t+1);{const e=$('#qTodV');if(e)e.textContent=TODO[t+1]}renderQFacts();qPrev(true,200)}
const todName=()=>S.qs.tod>=0?TOD[S.qs.tod]:'Habitual';
function quickField(ci){const f=makeField(ci,hashS('q'+Date.now()));return f}
function tryStart(){const ci=S.qs.cat,ti=S.qs.tr,race=S.qs.mode==='race';snd('ok');audioInit();
 if(S.qs.mode==='chal'){const c=chalCfg(chalToday());through(()=>startRace(c),240,420);return}
 if(S.qs.mode==='prac'){const c=pracCfg(ci,ti,qsTod(ti));through(()=>startRace(c),240,420);return}
 const cfg={mode:race?'race':'tt',ci,ti,tod:qsTod(ti),laps:race?lapsFor(ci,ti):5,field:race?quickField(ci):[]};through(()=>race&&S.qs.quali?startWeekend(cfg):startRace(cfg),240,420)}
$('#bStart').onclick=tryStart;
// Garaje de Carrera rápida: el auto de la categoría elegida; al volver, otra vez a Carrera rápida
function qGarage(){snd('ok');audioInit();backTo='play';openGarage()}
$('#bGar').onclick=qGarage;

/* ================= garage ================= */
let gk=null,blip=0;
const gStory=()=>backTo==='career'&&!!S.car;
const gCat=()=>gStory()?S.car.ci:S.qs.cat;
const gUps=ci=>gStory()?upsOf(ci):upsQ(ci);
// en Carrera rápida se puede instalar siempre; en el modo historia, solo en la ventana entre temporadas
const canBuy=ci=>!gStory()||canDev(ci);
SCR.garage={clickSel:true,
 sel(e){gk=e.dataset.k;renderGInfo()},
 // en el hangar (vista general) las flechas recorren los autos y Aceptar elige; con un auto elegido, la lista de siempre
 move(cmd){if(HG.on&&HG.ov){if(cmd==='left'||cmd==='right')hgFocus(cmd==='left'?-1:1);return}const i=selIx.garage??0;
  if(cmd==='up')select(i-1,false,true);else if(cmd==='down')select(i+1,false,true);else{const it=items()[i];if(it)SCR.garage.lr(it,cmd==='left'?-1:1)}},
 ok(){if(HG.on&&HG.ov){hgPick(HG.foc);return}const i=selIx.garage??0,it=items()[i];if(it)SCR.garage.act(it,i)},
 act(e){const k=e.dataset.k;if(UPG.some(u=>u.k===k))buy(k);else SCR.garage.lr(e,1)},
 lr(e,d){const k=e.dataset.k;
  if(k==='cat'){const n=CATS.length,p=S.qs.cat,c=(p+d+n)%n;if(c===p){snd('deny');return}S.qs.cat=c;if(S.qs.mode==='chal')S.qs.mode='race';if(CATS[c].type!==CATS[p].type)S.qs.tr=typeTracks(CATS[c].type)[0];save();snd('move');renderGList();blip=.6;
   if(CATS[c].type!==TRACKS[trk.ti].type)through(()=>preview(c),150,240);else preview(c,trk.ti);renderGInfo()}
  else if(k==='paint'){S.color=(S.color+d+PAINT.length)%PAINT.length;save();snd('move');preview(gCat(),trk.ti);e.querySelector('.v').innerHTML=swl(PAINT,S.color);renderGInfo()}
  else if(k==='det'){S.det=(S.det+d+DETC.length)%DETC.length;save();snd('move');preview(gCat(),trk.ti);e.querySelector('.v').innerHTML=swl(DETC,S.det);renderGInfo()}},
 pick(e,v){const k=e.dataset.k,c=k==='cat'?S.qs.cat:k==='paint'?S.color:k==='det'?S.det:null;if(c!==null&&v!==c)SCR.garage.lr(e,v-c)},
 back(){if(HG.on&&!HG.ov&&!gStory()){hgBack();return}if(backTo==='career'){backTo='menu';openCareer()}else{backTo='menu';openPlay(true)}}};
// hangar: en Carrera rápida se abre la vista general con todos los autos; en el modo historia, directo al auto propio
function openGarage(){const ci=gCat();
 through(()=>{if(!player||player.ci!==ci)preview(ci);state='garage';hgEnter(gStory()?ci:-1);selIx.garage=0;renderGList();show('garage');gk=$$('#gList .it')[0]?.dataset.k;renderGInfo();blip=.5})}
function renderGList(){const ci=gCat(),u=gUps(ci),car=gStory();
 $('#gCat').textContent=HG.on&&HG.ov?'':CATS[ci].n;
 const rows=[].concat(UPG.map(x=>`<button class="it" data-k="${x.k}">${x.n}<span class="v">${'<span class="pips" aria-label="'+u[x.k]+'/5">'+[0,1,2,3,4].map(i=>'<i class="'+(i<u[x.k]?'on':'')+'"></i>').join('')+'</span>'}</span></button>`),
  [`<button class="it" data-k="paint">Pintura<span class="v">${swl(PAINT,S.color)}</span></button>`,`<button class="it" data-k="det">Detalles<span class="v">${swl(DETC,S.det)}</span></button>`]);
 $('#gList').innerHTML='<span class="cur"></span>'+rows.join('');$$('#gList .seg.scroll').forEach(g=>{const o=g.querySelector('.on');if(o)g.scrollLeft=o.offsetLeft-g.clientWidth/2+o.offsetWidth/2});const n=rows.length;selIx.garage=clamp(selIx.garage??0,0,n-1);const i=selIx.garage;
 $$('#gList .it').forEach((e,j)=>{e.classList.toggle('sel',j===i);e.style.setProperty('--i',j)});requestAnimationFrame(()=>{const it=$$('#gList .it')[i];if(it)moveCursor(it,true)})}
function t0to(st,v){let x=0,t=0;while(x<v&&t<40){x+=st.acc*Math.max(.05,1-(x/st.vmax)**2)*.01;t+=.01}return t}
function statRows(ci,k){const u=gUps(ci),s=catStats(ci,u),u2=Object.assign({},u);if(k&&u2[k]!==undefined&&u2[k]<MAXL)u2[k]++;const n=catStats(ci,u2),mx=catStats(ci,{motor:5,trans:5,tires:5,brakes:5}),mn=catStats(ci,null);
 const F=CATS[ci].type==='f',tv=F?27.78:16.67,vq=F?41.7:0,tl=F?'0 a 100 km/h':'0 a 60 km/h';
 const a=t0to(s,tv),an=t0to(n,tv),amx=t0to(mx,tv),amn=t0to(mn,tv),g=x=>dec(x/9.81,2)+' g';
 return[['Velocidad máx',s.vmax,n.vmax,mn.vmax*.85,mx.vmax,kmh(s.vmax),kmh(n.vmax)],[tl,amn*1.25-a,amn*1.25-an,0,amn*1.25-amx,dec(a,2)+' s',dec(an,2)+' s'],
  [F?'Agarre a 150 km/h':'Agarre lateral',latOf(s,vq),latOf(n,vq),latOf(mn,vq)*.8,latOf(mx,vq),g(latOf(s,vq)),g(latOf(n,vq))],[F?'Frenada a 150 km/h':'Frenada',brkOf(s,vq),brkOf(n,vq),brkOf(mn,vq)*.8,brkOf(mx,vq),g(brkOf(s,vq)),g(brkOf(n,vq))]]}
function barsHTML(ci,k){return `<div class="bars swap">${statRows(ci,k).map(([n,v,vn,lo,hi,t])=>{const p=x=>clamp((x-lo)/(hi-lo)*100,3,100);return `<div class="bar"><span>${n}</span><span class="t"><i class="n" style="width:${p(vn)}%"></i><i style="width:${p(v)}%"></i></span><em>${t}</em></div>`}).join('')}</div>`}
// desarrollo: solo en el modo historia, al cerrar una temporada sin cambiar de escudería ni de categoría, hasta la primera fecha
const canDev=ci=>backTo==='career'&&!!S.car&&S.car.ci===ci&&!!S.car.dev&&S.car.round===0;
const devNote=ci=>backTo!=='career'||!S.car||S.car.ci!==ci?L({es:'Las mejoras se instalan desde el modo historia, al cerrar una temporada en la que seguís con la misma escudería y categoría.',en:'Upgrades are installed from story mode, when a season ends and you stay with the same team and category.'})
 :L({es:'Desarrollo cerrado: el auto queda como está durante la temporada. Se abre al terminarla si seguís en la misma escudería y categoría.',en:'Development closed: the car stays as it is during the season. It opens when the season ends if you stay with the same team and category.'});
function renderGInfo(){const ci=gCat(),k=gk,box=$('#gInfo');
 if(k==='cat'){box.innerHTML=`<div class="swap"><h2>${CATS[ci].n}</h2><p style="margin-top:6px">${tr(CATS[ci].spec)}. ${tr('Las mejoras se compran por separado para cada categoría.')}</p></div>${dl([['Mejoras instaladas',upgSum(ci,gUps(ci))],['Velocidad de punta real',S.set.unit?Math.round(CATS[ci].kmh/1.609)+' mph':CATS[ci].kmh+' km/h']])}${barsHTML(ci)}`;return}
 if(k==='paint'||k==='det'){const P=k==='paint'?PAINT:DETC,v=k==='paint'?S.color:S.det;
  box.innerHTML=`<div class="swap"><h2>${k==='paint'?'Pintura':'Detalles'}</h2><p style="margin-top:6px">${k==='paint'?'Color principal de la carrocería, el buzo y el casco.':'Color de las franjas, el número y los detalles del casco.'} No tiene costo.</p></div><div class="sws swap">${P.map((p,i)=>`<button class="sw${i===v?' on':''}" style="background:${hexs(p[0])}" aria-label="${p[1]}" data-c="${i}"></button>`).join('')}</div><p class="swap" style="color:#fff;font-weight:600">${P[v][1]}</p>`;
  box.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const it=$$('#gList .it').find(x=>x.dataset.k===k),d=+b.dataset.c-(k==='paint'?S.color:S.det);if(d)SCR.garage.lr(it,d)});return}
 const u=UPG.find(x=>x.k===k);if(!u){box.innerHTML='';return}const l=gUps(ci)[k],c=l<MAXL?costOf(ci,l):0,max=l>=MAXL,can=!max&&S.coins>=c,rows=statRows(ci,k),ri={motor:0,trans:1,tires:2,brakes:3}[k];
 const note=!canBuy(ci)?`<p class="swap dnote">${devNote(ci)}</p>`:`<p class="swap dnote on">${gStory()?L({es:'Ventana de desarrollo abierta hasta la primera fecha.',en:'Development window open until the first round.'}):L({es:'Sirve en Carrera y Práctica. Contrarreloj y Desafío usan el auto de fábrica.',en:'Used in Race and Practice. Time trial and Challenge use the stock car.'})}</p>`;
 // el botón va arriba, junto al nivel: en pantallas bajas tiene que verse sin desplazar
 const bt=!canBuy(ci)?'':`<div class="swap" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><button class="cta sm" id="bBuy" ${can?'':'disabled'}>${max?tr('Nivel máximo'):L({es:'Instalar por ',en:'Install for '})+money(c)}</button>${!max&&!can?`<span style="color:var(--mute)">${L({es:'Te faltan ',en:'You need '})}${money(c-S.coins)}</span>`:''}</div>`;
 box.innerHTML=`<div class="swap"><h2>${u.n}</h2><p style="margin-top:6px">${u.d}</p></div><div class="seg5 swap">${[0,1,2,3,4].map(i=>`<i class="${i<l?'f':i===l&&!max?'n':''}"></i>`).join('')}</div>${bt}
 ${dl([['Nivel',l+L({es:' de 5',en:' of 5'})],[rows[ri][0]+' ahora',rows[ri][5]],...(max?[]:[['Con la mejora',rows[ri][6]]])])}${note}${barsHTML(ci,k)}`;
 const bb=$('#bBuy');if(bb)bb.onclick=()=>buy(k)}
function buy(k){const ci=gCat(),u=gUps(ci),l=u[k];if(!canBuy(ci)||l>=MAXL||S.coins<costOf(ci,l)){snd('deny');return}const from=S.coins;S.coins-=costOf(ci,l);u[k]++;save();
 if(player){player.st=catStats(ci,u);player.m.b.position.y=.05;setTimeout(()=>player&&(player.m.b.position.y=0),110)}snd('buy');blip=1;
 countTo($$('#garage .cv')[0],from,S.coins);renderGList();renderGInfo()}

/* ================= ajustes ================= */
const vol=[...Array(11).keys()].map(String);
const TABS=['Manejo','Controles','Pantalla','Sonido','Datos'];
const SETS=[
 {t:0,k:'diff',n:'Dificultad',o:DIFFS.map(d=>d.n),d:'Ritmo de los rivales, nivel de sus autos y lugar de largada: en Fácil largás 4º, en Normal 6º y en Difícil o Experto, último.'},
 {t:0,k:'len',n:'Duración de carrera',o:['Corta','Normal','Larga'],d:'Las vueltas dependen del circuito: en Normal la carrera dura unos 5 minutos en karting y unos 8 en Fórmula Mundial. Corta es la mitad y Larga, el doble. Vale para el modo historia y la carrera rápida.'},
 {t:0,k:'grid',n:'Grilla',o:['Real','Corta'],d:'Real: 22 autos, como el Mundial y la F2 (en F3, Regional, F4 y karting la grilla real es más larga; se limita a 22 para que el celular no sufra). Corta: 12 autos en fórmula y 10 en karting, para teléfonos más lentos. En el modo historia, achicarla se aplica desde la temporada siguiente.'},
 {t:0,k:'quali',n:'Clasificación',o:['No','Sí'],d:'En el modo historia, antes de cada carrera hay una clasificación con el formato real de la categoría: cronometrada en karting, sesión única en F4, Regional, F3 y F2, y Q1, Q2 y Q3 con eliminación en Fórmula Mundial. Tu tiempo define dónde largás. Sin clasificación, largás según la dificultad.'},
 {t:0,k:'wk',n:'Fin de semana',o:['Real','Corto'],d:'Formato de cada fecha del modo historia. Real: todas las sesiones de la categoría, con sprints, carreras de grilla invertida y segunda clasificación donde corresponde. Corto: una clasificación y la carrera principal.'},
 {t:0,k:'ghost',n:'Fantasma',o:['No','Sí'],d:'En contrarreloj y clasificación corre con vos una copia transparente de tu mejor vuelta en ese circuito y esa categoría. Se guarda en el teléfono.'},
 {t:0,k:'auto',n:'Acelerador automático',o:['No','Sí'],d:'El auto acelera solo y vos manejás la dirección y el freno. Saca el pedal derecho de la pantalla.'},
 {t:0,k:'gbox',n:'Caja de cambios',o:['Automática','Manual'],d:'Solo en monoplazas. Manual: subís y bajás con los botones + y − junto a los pedales (E y Q en teclado). Si te pasás de vueltas el limitador corta, y un rebaje muy pasado se rechaza. En boxes la caja vuelve a automática.'},
 {t:0,k:'tl',n:'Límites de pista',o:['Sin control','Normal','Estricto'],d:'Salir de la pista sin perder ritmo es una advertencia; con tres te muestran la bandera blanca y negra y desde la cuarta son 5 s. Normal cuenta las salidas más allá del piano; Estricto, las cuatro ruedas pasando la línea blanca.'},
 {t:0,k:'assist',n:'Asistencia de dirección',o:['No','Sí'],d:'Al soltar la dirección el auto se alinea solo con la pista. No dobla por vos: corrige los desvíos chicos para que vayas derecho y prolijo.'},
 {t:0,k:'abs',n:'Asistencia de frenada',o:['No','Sí'],d:'Si llegás muy rápido a una curva, el auto frena solo lo justo y no bloquea las ruedas. Es más lento que un buen frenaje manual.'},
 {t:2,k:'pod',n:'Ceremonia de podio',o:['Siempre','Si subís','Nunca'],d:'Al terminar la carrera, los tres primeros suben al podio: saludo, trofeo y champagne. Se puede saltear con Seguir.'},
 {t:0,k:'line',n:'Línea ideal',o:['No','Sí'],d:'Dibuja la trazada sobre el asfalto. En rojo, los tramos donde hay que frenar con tu auto actual.'},
 {t:1,k:'steer',n:'Dirección táctil',o:['Flechas','Volante','Inclinación'],d:'Flechas: dos botones; un toque corrige poco y mantener aprieta el giro de a poco. Tocá varias veces seguidas para sostener un giro intermedio. Volante: arrastralo en círculo y vuelve solo al centro. Inclinación: girá el teléfono como un volante.'},
 {t:1,k:'ssens',n:'Sensibilidad de dirección',r:[1,100],d:'De 1 a 100 %. Más alto: las flechas llegan antes al tope y el volante pide menos giro del dedo (55 grados a 80 %, 47 a 100 %). Más bajo: más fino cerca del centro, para correcciones chicas a alta velocidad. Entre 50 y 80 % es el rango recomendado; arriba de 80 es muy directo. A cualquier valor, a fondo el auto nunca dobla más de lo que el agarre permite.'},
 {t:1,k:'tsens',n:'Sensibilidad de inclinación',r:[1,100],d:'Cuánto hay que girar el teléfono para doblar a fondo: de 34 grados (1 %) a 12 grados (100 %). 50 % son 23 grados.'},
 {t:1,k:'tinv',n:'Invertir inclinación',o:['No','Sí'],d:'Si al inclinar a la derecha el auto dobla a la izquierda, activalo.'},
 {t:1,k:'calib',n:'Centrar inclinación',act:1,d:'Sostené el teléfono como vas a jugar y elegí esta opción. En carrera también está el botón Centrar.'},
 {t:1,k:'hand',n:'Lado de la dirección',o:['Izquierda','Derecha'],d:'Lado de la pantalla para las flechas o el volante. Los pedales van del otro lado.'},
 {t:1,k:'btn',n:'Tamaño de los controles',o:['Chico','Normal','Grande','Enorme'],d:'Agranda las flechas, el volante, los pedales y los botones de cambio. Grande y Enorme sirven en tablets o con dedos grandes.'},
 {t:1,k:'vib',n:'Vibración',o:['No','Sí'],d:'Vibra en choques y toques con otros autos. Solo en Android con navegador compatible.'},
 {t:2,k:'lang',n:'Idioma',o:LANGS.map(l=>l[1]),d:'Idioma de los menús, la historia y la carrera. Al cambiarlo el juego se recarga en el mismo lugar del menú; no se pierde nada.'},
 {t:2,k:'cam',n:'Cámara',o:['Lejana','Cercana','Cabina','Capó','Alta'],d:'Lejana y Alta muestran más pista hacia adelante y son las más fáciles. Cabina pone la cámara en el casco y Capó arriba de la toma de aire: más velocidad, menos visión de los costados. En carrera se cambia con el botón de cámara o la tecla C.'},
 {t:2,k:'mirror',n:'Retrovisor',o:['No','Sí'],d:'Espejo arriba al centro con lo que viene atrás. Cuesta algo de rendimiento: en celulares lentos conviene apagarlo.'},
 {t:2,k:'hud',n:'Tamaño del HUD',o:['Chico','Normal','Grande'],d:'Escala la torre de posiciones, el cronómetro, el minimapa, el retrovisor y el velocímetro.'},
 {t:2,k:'unit',n:'Velocidad en',o:['km/h','mph'],d:'Unidad del velocímetro y del garage.'},
 {t:2,k:'q',n:'Calidad gráfica',o:['Ultra','Alta','Media','Baja'],d:'Ultra: resolución completa, sombras finas, brillo de luces y más árboles; para celulares de gama alta y computadoras. Alta y Media bajan la resolución y el detalle de las sombras. Baja apaga sombras y barniz: lo más fluido en celulares de gama baja. Si el juego no llega a 38 cuadros por segundo, baja un escalón solo.'},
 {t:2,k:'fpsv',n:'Mostrar FPS',o:['No','Sí'],d:'Muestra arriba, junto al cronómetro, cuántos cuadros por segundo dibuja tu teléfono en carrera. Sirve para elegir la calidad gráfica: con 50 o más va fluido; por debajo de 30, conviene bajar la calidad. El promedio de tu última carrera se agrega solo al mensaje de Enviar comentario.'},
 {t:2,k:'full',n:'Pantalla completa',o:['No','Sí'],d:'Oculta las barras del navegador. Algunos navegadores no lo permiten dentro de esta página.'},
 {t:3,k:'eng',n:'Motor',o:vol,d:'Volumen del motor propio y de los rivales, de 0 a 10.'},
 {t:3,k:'sfx',n:'Efectos',o:vol,d:'Neumáticos, choques, piano, semáforo y menús, de 0 a 10.'},
 {t:3,k:'amb',n:'Ambiente',o:vol,d:'Público en la tribuna y viento de fondo, de 0 a 10.'},
 {t:3,k:'mus',n:'Música',o:vol,d:'Música de los menús, de 0 a 10. En carrera se apaga para que escuches el motor.'},
 {t:4,k:'exp',n:'Exportar partida',act:1,d:'Arma un código con todo tu progreso: modo historia, plata, mejoras, piloto, récords y fantasmas. Copialo o descargalo y guardalo fuera del navegador: si se borran los datos del navegador, con el código lo recuperás.'},
 {t:4,k:'imp',n:'Importar partida',act:1,d:'Pegá un código exportado o abrí el archivo guardado. Reemplaza el progreso de este dispositivo por el del código; los ajustes vienen incluidos.'},
 {t:4,k:'fb',n:'Enviar comentario',act:1,d:'Abre tu app de correo con un mensaje para Rise GP. Contá qué te gustó, qué cambiarías o qué falló. El mensaje ya trae la versión del juego, el modelo de pantalla y el rendimiento de tu última carrera, para entender mejor qué pasó. Lo mandás vos: el juego no envía nada solo.'},
 {t:4,k:'err',n:'Informe de errores',act:1,d:'Si el juego falló, acá quedan los últimos errores con los datos del teléfono. Copialo y mandalo para que se pueda arreglar. No incluye tu partida ni datos personales.'},
 {t:4,k:'cred',n:'Créditos',act:1,d:'Piloto: cuerpo «Universal Base Characters» de Quaternius (CC0); el buzo, los guantes y las botas están hechos sobre esa misma malla. Casco: «Racing helmet» de mizucorp4 en Sketchfab (CC BY 4.0), con visera, franja y colores cambiados. Karts: «3d Kart go» de koushik-gallery en CGTrader (Royalty Free), reducido y con la pintura del juego. Texturas de superficie: Poly Haven (CC0). Trazados de Fórmula: bacinger/f1-circuits, © Tomislav Bacinger (MIT). Kartódromos y tribunas: © colaboradores de OpenStreetMap (ODbL). Motor 3D: three.js (MIT). Tipografía: Quicksilver de Darrell Flood.'},
 {t:4,k:'reset',n:'Borrar progreso',act:1,d:'Vuelve a $ 600, borra el modo historia, las mejoras y los récords. Los ajustes se mantienen. Pide confirmación.'}];
let sTab=0,resetArm=false;
/* partida: todas las claves risegp.* del navegador (progreso, ajustes y fantasmas) comprimidas en un código de texto */
const b64e=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)},b64d=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function svPack(){const o={v:1,t:Date.now(),k:{}};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('risegp.'))o.k[k]=localStorage.getItem(k)}
 const js=new TextEncoder().encode(JSON.stringify(o));
 if(window.CompressionStream){const z=new Uint8Array(await new Response(new Blob([js]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());return 'RISE1'+b64e(z)}return 'RISE0'+b64e(js)}
async function svUnpack(t){t=(t||'').replace(/\s+/g,'');if(!/^(RISE|APEX)[01]/.test(t)||t.length>3e6)throw 0;let u=b64d(t.slice(5));
 if(t[4]==='1'){if(!window.DecompressionStream)throw 1;u=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
 const o=JSON.parse(new TextDecoder().decode(u));if(o&&o.k&&typeof o.k==='object'){const k2={};for(const k in o.k)if(typeof o.k[k]==='string')k2[k.startsWith('apexkart.')?'risegp.'+k.slice(9):k]=o.k[k];o.k=k2}const m=o&&o.k&&JSON.parse(o.k[KEY]||'null');if(!m||typeof m!=='object'||!m.set)throw 0;return o}
// rango de ajustes: arrastrar el dedo o el mouse sobre la barra fija el valor
document.addEventListener('pointerdown',e=>{const r=e.target.closest('.rng');if(!r||cur!=='settings')return;e.preventDefault();e.stopPropagation();const s=SETS.find(x=>x.k===r.dataset.r),bar=r.querySelector('i');let last=-1;
 const at=ev=>{const b=lrect(bar),px=lpt(ev).x;const v=Math.round(s.r[0]+clamp((px-b.left)/b.width,0,1)*(s.r[1]-s.r[0]));if(v!==last){last=v;S.set[s.k]=v;bar.style.setProperty('--p',((v-s.r[0])/(s.r[1]-s.r[0])*100)+'%');r.querySelector('b').textContent=v+' %'}};
 const L3=['pointermove','pointerup','pointercancel'],off=()=>L3.forEach((t,i)=>window['remove'+'EventListener'](t,i?up:mv,true));
 const mv=ev=>{if(ev.pointerId===e.pointerId)at(ev)},up=ev=>{if(ev.pointerId!==e.pointerId)return;off();save();snd('move')};
 at(e);L3.forEach((t,i)=>addEventListener(t,i?up:mv,true))},true);
function svClose(){const p=$('#sPanel');if(p)p.remove()}
function svPanel(h,t){svClose();sDesc(t);const d=document.createElement('div');d.id='sPanel';d.className='svp';d.innerHTML=h;$('#sDesc').after(d);return d}
async function svExport(){snd('ok');let code='';try{code=await svPack()}catch(e){sDesc(L({es:'No se pudo armar el código en este navegador.',en:"Couldn't build the code in this browser."}));return}
 const kb=(code.length/1024).toFixed(1).replace('.',LANG==='en'?'.':',');
 const d=svPanel(`<textarea id="svCode" readonly spellcheck="false" aria-label="${L({es:'Código de partida',en:'Save code'})}"></textarea><div class="svb"><button id="svCopy">${L({es:'Copiar',en:'Copy'})}</button><button id="svDl">${L({es:'Descargar archivo',en:'Download file'})}</button></div><small>${L({es:`${kb} KB. Guardalo en tus notas, un mail o un archivo.`,en:`${kb} KB. Keep it in your notes, an email or a file.`})}</small>`,L({es:'Tu código de partida:',en:'Your save code:'}));
 const ta=d.querySelector('#svCode');ta.value=code;ta.onclick=()=>ta.select();
 d.querySelector('#svCopy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch(e){try{ta.select();ok=document.execCommand('copy')}catch(_){}}snd(ok?'ok':'deny');d.querySelector('small').textContent=ok?L({es:'Copiado. Pegalo donde lo quieras guardar.',en:'Copied. Paste it wherever you want to keep it.'}):L({es:'El navegador no dejó copiar: seleccioná el texto y copialo a mano, o descargá el archivo.',en:"The browser blocked copying: select the text and copy it by hand, or download the file."})};
 d.querySelector('#svDl').onclick=()=>{const a=document.createElement('a'),dt=new Date();a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download=`rise-gp-${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}.txt`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);snd('ok')}}
// comentario: arma un correo con los datos técnicos ya cargados y lo abre en la app de correo del teléfono.
// Si no hay app de correo (o el navegador no abre el enlace), queda a la vista la dirección para copiarla.
const FB_MAIL='risegp.dev@gmail.com';
function fbBody(){const h=document.documentElement,q=['Ultra','Alta','Media','Baja'][S.set.q]||S.set.q,f=typeof FPS!=='undefined'&&FPS.cnt?`${Math.round(FPS.sum/FPS.cnt)} de promedio, ${Math.round(FPS.min)} el peor momento`:'sin datos (todavía no corriste)';
 const e=typeof ERR!=='undefined'?ERR.log.slice(-3).reverse().map(x=>`- ${(x.m||'').slice(0,140)} (${x.st||'-'}, v${x.b||'?'})`).join('\n'):'';
 return [L({es:'Contanos acá qué te gustó, qué cambiarías o qué falló:',en:'Tell us what you liked, what you would change or what went wrong:'}),'','','','---',
  `Rise GP ${typeof GVER!=='undefined'?GVER:''} (build ${typeof GBUILD!=='undefined'?GBUILD:'?'})${window.Capacitor?' app':' web'}`,
  `Pantalla: ${Math.round(vpW)}x${Math.round(vpH)}, densidad ${devicePixelRatio}, calidad ${q}, resolución dinámica ${Math.round((typeof dynS!=='undefined'?dynS:1)*100)} %`,
  `FPS última carrera: ${f}`,`Dispositivo: ${navigator.userAgent.slice(0,180)}`,e?'Últimos errores:\n'+e:'Sin errores registrados.'].join('\n')}
function fbHref(){return `mailto:${FB_MAIL}?subject=${encodeURIComponent('Rise GP: comentario')}&body=${encodeURIComponent(fbBody())}`}
function svFeedback(){snd('ok');const d=svPanel(`<p class="fbm">${L({es:'Se abre tu app de correo con el mensaje listo. Si no se abre, escribí a',en:'Your email app opens with the message ready. If it does not open, write to'})} <b>${FB_MAIL}</b></p><div class="svb"><button id="fbGo">${L({es:'Abrir correo',en:'Open email'})}</button><button id="fbCopy">${L({es:'Copiar mail',en:'Copy email'})}</button></div><small></small>`);
 const open=()=>{const a=document.createElement('a');a.href=fbHref();a.rel='noopener';document.body.appendChild(a);a.click();a.remove()};
 d.querySelector('#fbGo').onclick=()=>{snd('ok');open()};
 d.querySelector('#fbCopy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(FB_MAIL);ok=true}catch(e){}snd(ok?'ok':'deny');d.querySelector('small').textContent=ok?L({es:'Mail copiado.',en:'Email copied.'}):FB_MAIL};
 open()}
function svErrors(){snd('ok');const txt=errReport(),n=ERR.log.length;
 const d=svPanel(`<textarea id="svCode" readonly spellcheck="false" aria-label="${L({es:'Informe de errores',en:'Error report'})}"></textarea><div class="svb"><button id="svCopy">${L({es:'Copiar',en:'Copy'})}</button><button id="svClr">${L({es:'Vaciar',en:'Clear'})}</button></div><small>${n?L({es:'Copialo y pegalo en el mensaje donde contás qué pasó.',en:'Copy it and paste it in the message where you describe what happened.'}):L({es:'No hay errores guardados.',en:'No errors saved.'})}</small>`);
 const ta=d.querySelector('#svCode');ta.value=txt;ta.onclick=()=>ta.select();
 d.querySelector('#svCopy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(e){try{ta.select();ok=document.execCommand('copy')}catch(_){}}snd(ok?'ok':'deny');d.querySelector('small').textContent=ok?L({es:'Copiado.',en:'Copied.'}):L({es:'El navegador no dejó copiar: seleccioná el texto y copialo a mano.',en:"The browser didn't allow copying: select the text and copy it by hand."})};
 d.querySelector('#svClr').onclick=()=>{errClear();snd('back');svClose();renderSets()}}
function svImport(){snd('ok');let arm=null;
 const d=svPanel(`<textarea id="svCode" spellcheck="false" placeholder="${L({es:'Pegá acá el código (empieza con RISE)',en:'Paste the code here (it starts with RISE)'})}"></textarea><div class="svb"><button id="svLoad">${L({es:'Cargar partida',en:'Load save'})}</button><label class="svf">${L({es:'Abrir archivo',en:'Open file'})}<input type="file" accept=".txt,text/plain" hidden></label></div><small></small>`,L({es:'Pegá el código o abrí el archivo:',en:'Paste the code or open the file:'}));
 const ta=d.querySelector('#svCode'),msg=t=>d.querySelector('small').textContent=t;
 d.querySelector('input').onchange=async e=>{const f=e.target.files[0];if(f){ta.value=await f.text();msg(L({es:'Archivo leído. Tocá Cargar partida.',en:'File read. Tap Load save.'}))}};
 d.querySelector('#svLoad').onclick=async()=>{let o;try{o=await svUnpack(ta.value)}catch(e){snd('deny');arm=null;msg(e===1?L({es:'Este navegador no puede leer códigos comprimidos. Probá con otro más nuevo.',en:"This browser can't read compressed codes. Try a newer one."}):L({es:'El código no es válido o está incompleto.',en:'The code is invalid or incomplete.'}));return}
  const m=JSON.parse(o.k[KEY]),c=m.car&&CATS[m.car.ci]?m.car:null,when=new Date(o.t||Date.now()).toLocaleDateString(LANG==='en'?'en-GB':'es-AR');
  const sum=L({es:`Partida del ${when}: ${money(m.coins||0)}${c?', '+CATS[c.ci].n+', fecha '+(c.round+1):''}.`,en:`Save from ${when}: ${money(m.coins||0)}${c?', '+CATS[c.ci].n+', round '+(c.round+1):''}.`});
  if(arm!==ta.value){arm=ta.value;snd('deny');msg(sum+' '+L({es:'Reemplaza el progreso actual: tocá de nuevo para confirmar.',en:'It replaces your current progress: tap again to confirm.'}));return}
  try{const del=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('risegp.'))del.push(k)}del.forEach(k=>localStorage.removeItem(k));for(const k in o.k)if(k.startsWith('risegp.'))localStorage.setItem(k,o.k[k])}catch(e){snd('deny');msg(L({es:'No hay espacio para guardar la partida en este navegador.',en:'There is no room to store the save in this browser.'}));return}
  snd('ok');msg(L({es:'Partida cargada. Reiniciando…',en:'Save loaded. Restarting…'}));setTimeout(()=>location.reload(),600)}}
function valOf(s){if(s.k==='full')return document.fullscreenElement?1:0;if(s.k==='lang')return Math.max(0,LANGS.findIndex(l=>l[0]===LANG));const v=S.set[s.k];return typeof v==='boolean'?(v?1:0):v}
function setV(s){if(s.k==='err'){const n=typeof ERR!=='undefined'?ERR.log.length:0;return n?(n===1?L({es:'1 registrado',en:'1 logged'}):L({es:n+' registrados',en:n+' logged'})):L({es:'Sin errores',en:'No errors'})}if(s.k==='exp'||s.k==='imp'||s.k==='cred'||s.k==='fb')return '';if(s.k==='reset')return resetArm?'<b style="color:#fff">Tocá de nuevo para confirmar</b>':'';if(s.k==='calib')return tilt.ok?'Listo para centrar':'Sin sensor';if(s.r){const v=valOf(s);return `<span class="rng" data-r="${s.k}"><i style="--p:${((v-s.r[0])/(s.r[1]-s.r[0])*100).toFixed(1)}%"></i><b>${v} %</b></span>`}return s.o===vol?lvl(valOf(s)):seg(s.o,valOf(s))}
function renderTabs(){$('#sTabs').innerHTML=TABS.map((t,i)=>`<button class="tab${i===sTab?' on':''}" data-tab="${i}">${t}</button>`).join('');$$('#sTabs .tab').forEach(b=>b.onclick=()=>setTab(+b.dataset.tab))}
function setTab(i){if(i===sTab)return;sTab=(i+TABS.length)%TABS.length;resetArm=false;snd('tab');renderTabs();selIx.settings=0;renderSets(true)}
function renderSets(anim){const L=SETS.filter(s=>s.t===sTab),i0=clamp(selIx.settings??0,0,L.length-1);selIx.settings=i0;
 $('#sList').innerHTML='<span class="cur"></span>'+L.map(s=>`<button class="it" data-s="${s.k}">${s.n}<span class="v">${setV(s)}</span></button>`).join('');
 $$('#sList .it').forEach((e,j)=>{e.classList.toggle('sel',j===i0);e.style.setProperty('--i',j);if(anim)e.style.animation=`inL .3s var(--e) both ${j*30}ms`});
 const it=$$('#sList .it')[i0];if(it)requestAnimationFrame(()=>moveCursor(it,true));$('#sDesc').textContent=L[i0].d}
const sDesc=t=>{const d=$('#sDesc');d.textContent=t};
async function cycle(k,dir,abs){const s=SETS.find(x=>x.k===k),it=$$('#sList .it').find(x=>x.dataset.s===k);
 if(k==='reset'){if(!resetArm){resetArm=true;snd('deny')}else{resetArm=false;const set=S.set;S=JSON.parse(JSON.stringify(DEF));S.set=set;save();snd('ok');sDesc('Progreso borrado. El modo historia vuelve a empezar en Kart Cadete.')}if(it)it.querySelector('.v').innerHTML=setV(s);return}
 if(k==='cred')return;if(k==='exp'){svExport();return}if(k==='err'){svErrors();return}if(k==='fb'){svFeedback();return}if(k==='imp'){svImport();return}
 if(k==='calib'){const ok=await tiltEnable();setTimeout(()=>{if(tilt.ok){tiltCalibrate();snd('ok');sDesc('Centro guardado en la posición actual del teléfono.')}else{snd('deny');sDesc(ok?'No llegan datos del sensor de movimiento. Dentro de algunas vistas el navegador lo bloquea; abrí el juego en una pestaña propia.':'El navegador no dio permiso para usar el sensor de movimiento.')}if(it)it.querySelector('.v').innerHTML=setV(s)},400);return}
 if(k==='full'){try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen();try{screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}catch(e){sDesc('Este navegador no permite pantalla completa acá.')}setTimeout(()=>{if(it)it.querySelector('.v').innerHTML=setV(s)},250);return}
 if(s.r){const v=clamp(abs??valOf(s)+dir*5,s.r[0],s.r[1]);if(v===valOf(s))return;S.set[k]=v;save();snd('move');if(it){const b=it.querySelector('.rng');b.querySelector('i').style.setProperty('--p',((v-s.r[0])/(s.r[1]-s.r[0])*100)+'%');b.querySelector('b').textContent=v+' %'}return}
 const n=s.o.length,v=abs??(valOf(s)+dir+n)%n;if(k==='lang'){S.set.lang=LANGS[v][0];save();snd('ok');setTimeout(()=>location.reload(),180);return}S.set[k]=typeof DSET[k]==='boolean'?!!v:v;save();snd('move');
 if(k==='steer'&&v===2){const ok=await tiltEnable();setTimeout(()=>sDesc(tilt.ok?'Inclinación activa. Se centra sola en cada largada.':ok?'Todavía no llegan datos del sensor. Si en la carrera no responde, se pasa a flechas.':'Sin permiso para el sensor de movimiento: en la carrera vas a manejar con flechas.'),600)}
 if(k==='q')applyQuality();if(k==='hud'||k==='mirror'||k==='fpsv')applyHud();if(k==='line'&&trk)trk.lineMesh.visible=!!S.set.line&&RC&&RC.mode!=='preview';if(['eng','sfx','amb','mus'].includes(k)){audioInit();setVolumes();if(k==='eng')blip=.8}
 if(it)it.querySelector('.v').innerHTML=setV(s)}
SCR.settings={sel(e){const s=SETS.find(x=>x.k===e.dataset.s);svClose();if(s.k!=='reset'&&resetArm){resetArm=false;const r=$$('#sList .it').find(x=>x.dataset.s==='reset');if(r)r.querySelector('.v').innerHTML=''}$('#sDesc').textContent=s.d},
 act(e){const s=SETS.find(x=>x.k===e.dataset.s);if(!s.r)cycle(e.dataset.s,1)},lr(e,d){const s=SETS.find(x=>x.k===e.dataset.s);if(!s.act)cycle(s.k,d)},pick(e,v){const s=SETS.find(x=>x.k===e.dataset.s);if(s&&!s.act&&v!==valOf(s))cycle(s.k,0,v)},tab(d){setTab(sTab+d)},
 back(){resetArm=false;if(backTo==='pause'){backTo='menu';state='paused';openPause(true)}else toMenu()}};
function openSettings(){if(backTo!=='pause')state='settings';renderTabs();renderSets();show('settings')}

/* ================= pausa ================= */
let prevState='race',quitArm=false;
const PDESC={resume:'Volvés a la pista donde la dejaste.',restart:'Larga de nuevo desde la grilla, con los mismos rivales.',settings:'Dirección, cámara, retrovisor y sonido. Algunos cambios se aplican al seguir.',
 quit:()=>RC.mode==='quali'||RC.mode==='prac'?'Termina la sesión con el mejor tiempo que marcaste.':RC.mode==='career'?'Abandonar cuenta como carrera no terminada: 0 puntos y sin premio.':RC.mode==='tt'?'Termina la sesión y guarda tu mejor vuelta.':'Volvés al menú sin premio.'};
SCR.pause={sel(e){const a=e.dataset.a;if(a!=='quit'&&quitArm){quitArm=false;renderPause()}const d=PDESC[a];$('#paDesc').textContent=typeof d==='function'?d():d},
 act(e){const a=e.dataset.a;
  if(a==='resume'){snd('ok');resume()}
  else if(a==='restart'){snd('ok');through(()=>RC.mode==='quali'&&QW?startQuali():startRace(Object.assign({},RC,{field:RC.field})),220,380)}
  else if(a==='settings'){snd('ok');backTo='pause';openSettings()}
  else{if(RC.mode==='career'&&!quitArm){quitArm=true;snd('deny');renderPause();return}snd('back');quitArm=false;
   if(RC.mode==='race')toMenu();else through(()=>finishRace({dnf:RC.mode==='career'}),200,300)}},
 back(){resume()}};
function renderPause(){const qm=RC.mode==='quali'||RC.mode==='prac',L=[['resume','Seguir'],...(RC.mode!=='career'?[['restart',qm?'Reiniciar sesión':'Reiniciar carrera']]:[]),['settings','Ajustes'],['quit',qm?'Terminar sesión':quitArm?'Confirmar abandono':'Abandonar']];
 $('#paList').innerHTML='<span class="cur"></span>'+L.map(([a,t])=>`<button class="it" data-a="${a}">${t}</button>`).join('');
 const i=clamp(selIx.pause??0,0,L.length-1);$$('#paList .it').forEach((e,j)=>{e.classList.toggle('sel',j===i);e.style.setProperty('--i',j)});requestAnimationFrame(()=>{const it=$$('#paList .it')[i];if(it)moveCursor(it,true)});
 const d=PDESC[L[i][0]];$('#paDesc').textContent=typeof d==='function'?d():d}
function pause(){if(!['race','countdown','done'].includes(state)||cur!=='hud'||!player||!trk)return;prevState=state;state='paused';audioQuiet();quitArm=false;
 $('#pInfo').textContent=trk.T.n+', vuelta '+clamp(player.lap,1,laps)+' de '+laps;$('#ctl').classList.remove('on');selIx.pause=0;openPause()}
function openPause(keep){renderPause();show('pause')}
function resume(){if(state!=='paused')return;state=prevState;backTo='menu';show('hud');applyHud();showCtl();for(const k in keys)keys[k]=false;tc.l=tc.r=tc.gas=tc.brake=0;lastT=performance.now()}
$('#pauseB').onclick=e=>{e.stopPropagation();pause()};

/* ================= resultados ================= */
const PRIZE=[900,700,560,460,380,320,270,230];
// en el modo historia el premio se reparte por carrera: más carreras por temporada, menos por cada una
const sesPrize=(p,ci,se)=>{const c=S.car;let n=0;if(c)c.tracks.forEach((_,i)=>wkSessions(c.ci,(c.flags||[])[i]).forEach(x=>{if(x.k==='r')n+=x.len||1}));return Math.round(prizeOf(p,ci,'career')*clamp(Math.sqrt(5/Math.max(1,n)),.3,1)*Math.min(1,(se&&se.len)||1)/10)*10};
const prizeOf=(p,ci,mode)=>Math.round((PRIZE[p]??PRIZE[PRIZE.length-1]*.7)*CATS[ci].mult*(mode==='career'?(teamOf(ci)?.pay??1):.5)/10)*10;
let resNext=null;
function finishRace(o={}){if(RC.mode==='quali'){qResults(o);return}if(RC.mode==='prac'){pracResults(o);return}
 const mode=RC.mode,ci=RC.ci,T=trk.T,key=recKey();state='results';calm();
 const rk=karts.slice();const est=k=>k===player&&o.dnf?Infinity:raceEstimate(k);rk.sort((a,b)=>est(a)-est(b));const pos=rk.indexOf(player);
 const prev=S.best[key]??Infinity,rec=isFinite(player.best)&&player.best<prev;if(rec)S.best[key]=player.best;
 let coins=0;if(o.dnf)coins=0;else if(mode==='tt')coins=Math.round((rec?200:60)*CATS[ci].mult/10)*10;else coins=mode==='career'?sesPrize(pos,ci,RC.ses):prizeOf(pos,ci,mode);
 const CH=chalEval(pos,o);if(CH)coins+=CH.coins;
 const from=S.coins;S.coins+=coins;
 let say='',pts=0;
 if(mode==='career'){const c=S.car,se=RC.ses||wkSes(c),w=wkOf(c),rn=roundName(c,c.round),ses=tr(se.n);
  const flk=flWin(rk,o);rk.forEach((k,i)=>{const n=k===player?'Vos':k.name;c.pts[n]=(c.pts[n]||0)+sesPts(se,i,k,o,flk)});pts=sesPts(se,pos,player,o,flk);
  w.last=rk.map(k=>k===player?'me':k.name);RC.sesN=ses;RC.rnd=c.round;
  c.last={ti:trk.ti,pos,dnf:!!o.dnf};c.res=(c.res||[]).concat(o.dnf?karts.length-1:pos);
  const endW=wkAdvance(c),nx=endW?null:wkSes(c);
  const st=standings(),me=st.findIndex(r=>r.me),nm=st.findIndex(r=>r.nem),nemRace=rk.findIndex(k=>k.ai&&k.ai.nem);
  const left=c.tracks.length-c.round,flp=se.fl&&pos<10&&!o.dnf&&player===(se.fl===2?fastLap.k:flk);
  say=LANG==='en'?(o.dnf?'You retired: zero points. ':pos===0?`You won the ${ses}. `:pos<3?`Podium, ${ord(pos+1)}. `:pts?`${ord(pos+1)} and ${pts} points. `:`${ord(pos+1)}, outside the points. `)+(flp?'You scored the fastest-lap point. ':'')+(player.pen?'The penalty for not pitting cost you 20 seconds. ':'')+
   `You're ${ord(me+1)} in the championship with ${st[me].p}`+(nemRace>=0?`; ${NEM.sh} finished ${ord(nemRace+1)}${nm<me?` and leads you by ${st[nm].p-st[me].p}`:me<nm?` and you lead him by ${st[me].p-st[nm].p}`:''}`:'')+'. '+
   (nx?`Next up: ${tr(nx.n)}.`:left?`${left} ${left>1?'rounds':'round'} left.`:'The season is over.')
   :(o.dnf?'Abandonaste: cero puntos. ':pos===0?`Ganaste la ${ses.toLowerCase()}. `:pos<3?`Podio, ${ord(pos+1)}. `:pts?`${ord(pos+1)} y ${pts} puntos. `:`${ord(pos+1)}, fuera de los puntos. `)+(flp?'Sumaste el punto de la vuelta más rápida. ':'')+(player.pen?'La penalización por no parar en boxes te costó 20 segundos. ':'')+
   `Quedás ${ord(me+1)} en el campeonato con ${st[me].p}`+(nemRace>=0?`; ${NEM.sh} llegó ${ord(nemRace+1)}${nm<me?` y te lleva ${st[nm].p-st[me].p}`:me<nm?` y le llevás ${st[me].p-st[nm].p}`:''}`:'')+'. '+
   (nx?`Sigue: ${tr(nx.n).toLowerCase()}.`:left?`Quedan ${left} ${left>1?'fechas':'fecha'}.`:'Terminó la temporada.')}
 save();
 $('#rTrack').textContent=T.n;$('#rMode').textContent=mode==='career'?tr(CATS[ci].sh)+', '+roundName(S.car,RC.rnd??0)+', '+RC.sesN:(RC.chal?L({es:'Desafío del día',en:'Daily challenge'}):mode==='race'?tr('Carrera rápida'):tr('Contrarreloj'))+', '+tr(CATS[ci].sh);
 $('#rPos').textContent=mode==='tt'?fmt(player.best):o.dnf?'Abandono':ord(pos+1);$('#rPos').style.fontSize=mode==='tt'||o.dnf?'clamp(52px,8vw,96px)':'';
 $('#rTitle').textContent=mode==='tt'?(rec?'Nuevo récord de pista':'Tu mejor vuelta'):o.dnf?'Sin puntos':pos===0?'Ganaste la carrera':pos<=2?'Subiste al podio':L({es:'Terminaste ',en:'You finished '})+ord(pos+1);
 const md=medalIx(S.best[key]??1/0,refT(T.id,CATS[ci].id)),md0=medalIx(prev,refT(T.id,CATS[ci].id)),sum=[['Premio','+'+money(coins)],['Tu mejor vuelta',fmt(player.best)],['Récord de pista',rec?L({es:'Nuevo: ',en:'New: '})+fmt(player.best):fmt(prev)]];if(md>=0)sum.push(['Medalla',medalSvg(md,18)+' '+tr(MEDALS[md].n)+(md!==md0&&(md0<0||md<md0)?L({es:', nueva',en:', new'}):'')]);if(mode==='career')sum.splice(1,0,['Puntos','+'+pts]);if(CH)sum.unshift(CH.row);
 $('#rSum').innerHTML=sum.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')+(say?`<p class="say" style="margin-top:10px"><b style="font-family:var(--fd);font-stretch:112.5%;font-size:16px">Elena Ruiz.</b> ${say}</p>`:'');
 const lead=est(rk[0]),showP=mode==='career';$('#rPh').style.display=showP?'':'none';
 $('#rBody').innerHTML=rk.map((k,i)=>{const t=est(k),nm=k===player?'Vos':k.name;return `<tr class="${k===player?'me':''}${k.ai&&k.ai.nem?' nem':''}" style="--i:${i}"><td class="p">${i+1}</td><td><span class="tick" style="background:${hexs(k.color)}"></span>${k.cc?flagEl(k.cc):''}${esc(k===player?pilName():nm)}</td><td class="r">${!isFinite(t)?'Abandonó':(i===0?fmt(t):'+'+dec(t-lead,3))+(k.pen||k.tlPen?' (pen.)':'')}</td><td class="r${fastLap.k===k&&karts.length>1?' fl':''}">${fmt(k.best)}</td>${showP?`<td class="r">${sesPts(RC.ses,i,k,o)}</td>`:''}</tr>`}).join('');
 $('#rH3').textContent=tr('Tiempo');$('#rH4').textContent=tr('Mejor vuelta');$('#rTabs').classList.toggle('one',false);rTab(mode==='tt'?1:0);$('#rTabs').classList.toggle('one',mode==='tt');resAct=null;$('#bRNext').textContent=tr('Seguir');
 const car=mode==='career';$('#bRNext').style.display=car?'':'none';$('#bRRep').style.display=typeof repHas==='function'&&repHas()?'':'none';$('#bAgain').style.display=car?'none':'';$('#bRGarage').style.display=car?'none':'';$('#bRMenu').style.display=car?'none':'';
 HINTS.results=car?[['Enter','Seguir'],['← →','Pestaña']]:mode==='tt'?[['Enter','Correr de nuevo'],['G','Garage'],['Esc','Menú']]:[['Enter','Correr de nuevo'],['← →','Pestaña'],['G','Garage'],['Esc','Menú']];
 show('results');const cv=$$('#results .cv')[0];cv.textContent=money(from);if(coins)setTimeout(()=>{countTo(cv,from,S.coins);snd('buy')},650)}
// resultado de una sesión de clasificación: tabla con zona de eliminación y paso siguiente
function qResults(o){const Q=QW;if(!Q){toMenu();return}$('#bRRep').style.display='none';state='results';calm();const F=qFinish(),rows=F.rows,en=LANG==='en',ses=Q.f.ses[Q.stage],mi=rows.findIndex(x=>x.me),cont=Q.f.ko&&!F.last&&!F.meOut;
 if(F.meOut)qSimRest();const gp=Q.grid.indexOf('me'),mt=rows[mi].t;
 $('#rTrack').textContent=trk.T.n;$('#rMode').textContent=tr(CATS[RC.ci].n)+', '+tr(ses);
 $('#rPos').textContent=isFinite(mt)?ord(mi+1):tr('Sin tiempo');$('#rPos').style.fontSize=isFinite(mt)?'':'clamp(46px,7vw,86px)';
 $('#rTitle').textContent=cont?(en?'Through to ':'Pasás a ')+Q.f.ses[Q.stage+1]:F.meOut?(en?`Out in ${ses}: you start ${ord(gp+1)}`:`Afuera en ${ses}: largás ${ord(gp+1)}`):gp===0?'Pole position':(en?'You start ':'Largás ')+ord(gp+1);
 const sum=[['Tu mejor vuelta',fmt(player.best)],['Vuelta ideal',fmt(idealOf(TM.me))]];
 if(isFinite(rows[0].t)&&mi>0&&isFinite(mt))sum.push([en?'Gap to first':'A la primera posición','+'+dec(mt-rows[0].t,3)]);
 if(Q.f.ko&&!F.last&&F.cut<rows.length&&isFinite(rows[F.cut-1].t))sum.push([en?'Cut-off time':'Tiempo de corte',fmt(rows[F.cut-1].t)]);
 $('#rSum').innerHTML=sum.map(([a,b])=>`<div><dt>${tr(a)}</dt><dd>${b}</dd></div>`).join('');
 $('#rH3').textContent=tr('Mejor vuelta');$('#rH4').textContent=tr('Diferencia');$('#rPh').style.display='none';
 $('#rBody').innerHTML=rows.map((x,i)=>`<tr class="${x.me?'me':''}${i>=F.cut?' ko':''}${i===F.cut?' cutl':''}" style="--i:${i}"><td class="p">${i+1}</td><td><span class="tick" style="background:${hexs(x.me?player.color:x.c1)}"></span>${x.cc?flagEl(x.cc):''}${esc(x.n)}</td><td class="r">${fmt(x.t)}</td><td class="r">${i===0||!isFinite(x.t)||!isFinite(rows[0].t)?'':'+'+dec(x.t-rows[0].t,3)}</td></tr>`).join('');
 $('#rTabs').classList.remove('one');rTab(0);
 for(const id of['#bAgain','#bRGarage','#bRMenu'])$(id).style.display='none';const nx=cont?(en?'Go to ':'Ir a ')+Q.f.ses[Q.stage+1]:tr('Ir a la carrera');$('#bRNext').style.display='';$('#bRNext').textContent=nx;
 resAct=()=>{snd('ok');if(cont){Q.stage++;through(startQuali,220,380)}else through(qToRace,240,420)};
 HINTS.results=[['Enter',nx],['← →','Pestaña']];show('results');snd(cont||gp<3?'ok':'back')}
let pendingOffers=null;
/* ================= escuderías: ofertas al subir de categoría =================
   Lo que te ofrecen depende de cómo terminaste el campeonato y de tu promedio de llegada. */
function offersFor(me,avg){const by=t=>ESC.filter(e=>e.tier===t).sort(()=>rnd()-.5),perf=me+(avg>3.5?1:0)+(avg>5.5?1:0);
 if(perf<=0)return[...by(1),by(2)[0]];if(perf===1)return[by(1)[0],...by(2)];if(perf===2)return[by(2)[0],...by(3)];return by(3).concat(by(2).slice(0,1))}
const lvW=v=>['Débil','Normal','Bueno','Muy bueno','El mejor'][clamp(v+1,0,4)];
function openOffers(){state='offer';selIx.offer=0;renderOffers();show('offer')}
function renderOffers(){const c=S.car,L=c.offers.map(id=>ESCI[id]);$('#oCat').textContent=CATS[c.ci].n;
 $('#oList').innerHTML='<span class="cur"></span>'+L.map(e=>`<button class="it" data-o="${e.id}">${esc(e.n)}<span class="v">${['','De punta','Mitad de tabla','Equipo chico'][e.tier]}</span></button>`).join('');
 $$('#oList .it').forEach((e,j)=>{e.classList.toggle('sel',j===(selIx.offer??0));e.style.setProperty('--i',j)});renderOInfo(L[selIx.offer??0].id)}
function renderOInfo(id){const e=ESCI[id],ci=S.car.ci,base=catStats(ci,upsOf(ci)),t=teamStats(base,e);
 $('#oInfo').innerHTML=`<div class="swap"><h2>${esc(e.n)}<span class="tick" style="background:${hexs(e.c1)};margin:0 4px 0 14px;width:16px;height:16px"></span><span class="tick" style="background:${hexs(e.c2)};width:16px;height:16px"></span></h2></div>`+
  dl([['Motor',tr(lvW(e.mot))+', '+kmh(t.vmax)],['Chasis',lvW(e.chas)],['Frenos',lvW(e.brk)],['Sueldo',Math.round(e.pay*100)+(LANG==='en'?'%':' %')],['Mejoras',e.upg<1?Math.round((1-e.upg)*100)+L({es:' % menos',en:'% cheaper'}):'Normal']])+
  `<p class="swap pc"><b>${tr('A favor.')}</b> ${tr(e.pro)}</p><p class="swap pc"><b>${tr('En contra.')}</b> ${tr(e.con)}</p>`}
function sign(id){const e=ESCI[id],c=S.car;c.team=id;c.offers=null;save();snd('buy');
 through(()=>{preview(c.ci,c.tracks[c.round],carTod(c),1);openStory([[...ELENA,LANG==='en'?`You signed with ${e.n}. ${e.mot>=2?"You'll have the engine to fight on the straights.":e.chas>=2?'The car will be strong in the corners.':"The car isn't special: upgrades and your driving will make the difference."} ${e.pay<1?'The salary is lower, so watch your credits.':e.pay>1?"With what they pay you'll be able to upgrade the car fast.":''}`:`Firmaste con ${e.n}. ${e.mot>=2?'Vas a tener motor para pelear en las rectas.':e.chas>=2?'El auto va a ser fuerte en las curvas.':'El auto no sobra: las mejoras y tu manejo van a hacer la diferencia.'} ${e.pay<1?'El sueldo es más bajo, así que cuidá los créditos.':e.pay>1?'Con lo que pagan vas a poder mejorar el auto rápido.':''}`]],()=>{state='career';selIx.career=0;renderCareer();show('career')})},240,400)}
SCR.offer={sel(e){renderOInfo(e.dataset.o)},act(e){sign(e.dataset.o)},back(){snd('deny')}};
function careerNext(){const c=S.car;snd('ok');
 if(c.round<c.tracks.length){openCareer();return}
 const st=standings(),me=st.findIndex(r=>r.me),ci=c.ci,bonus=me<4?Math.round([2000,1400,1000,600][me]*CATS[ci].mult/10)*10:Math.round(300*CATS[ci].mult/10)*10;S.coins+=bonus;
 c.hist.push({ci,season:c.season,pos:me+1});const nm=st.findIndex(r=>r.nem),vsN=nm>me?L({es:` Terminaste adelante de ${NEM.n}.`,en:` You finished ahead of ${NEM.n}.`}):L({es:` ${NEM.n} terminó ${ord(nm+1)}.`,en:` ${NEM.n} finished ${ord(nm+1)}.`});
 let pages,nextCi=ci,season=c.season+1;
 if(me<3&&ci<CATS.length-1){nextCi=ci+1;season=1;
  const res=c.res||[],avg=res.length?res.reduce((a,b)=>a+b,0)/res.length:me,offs=offersFor(me,avg);
  pages=LANG==='en'?[[...ELENA,`${me===0?'Champion':ord(me+1)} in the ${tr(CATS[ci].n)} championship with ${st[me].p} points.${vsN} The team pays you a ${money(bonus)} bonus. You have a seat in ${tr(CATS[nextCi].n)}.`],
   [...ELENA,INTRO[CATS[nextCi].id]+" The new team's car is stock. Development opens at the end of each season, only if you stay with the same team and category."],
   [...ELENA,`After your season ${me===0&&avg<2?'the top teams called':avg<3.5?'there are offers from top and midfield teams':'midfield and back-of-the-grid teams called'}: ${offs.length} offers. The big teams give you a better car and pay less; the small ones pay more and make upgrades cheaper. Look at each one before signing.`]]
  :[[...ELENA,`${me===0?'Campeón':ord(me+1)} del campeonato de ${CATS[ci].n} con ${st[me].p} puntos.${vsN} El equipo te paga ${money(bonus)} de premio. Tenés lugar en ${CATS[nextCi].n}.`],
   [...ELENA,INTRO[CATS[nextCi].id]+' El auto del equipo nuevo es de serie. El desarrollo se abre al final de cada temporada, solo si seguís en la misma escudería y categoría.'],
   [...ELENA,`Con tu temporada ${me===0&&avg<2?'llamaron los equipos de punta':avg<3.5?'hay ofertas de equipos de punta y de mitad de tabla':'llamaron equipos de mitad de tabla para atrás'}: ${offs.length} ofertas. Los grandes te dan mejor auto y pagan menos; los chicos pagan más y abaratan las mejoras. Mirá cada una antes de firmar.`]];
  pendingOffers=offs.map(e=>e.id)}
 else if(ci===CATS.length-1&&me===0){pages=[[...ELENA,L({es:`Campeón de la Fórmula Mundial con ${st[me].p} puntos. Empezaste en un kart de 60 cc y terminaste arriba de todos.${vsN} Premio del equipo: ${money(bonus)}.`,en:`World Formula champion with ${st[me].p} points. You started in a 60 cc kart and finished on top of everyone.${vsN} Team bonus: ${money(bonus)}.`})],[...ELENA,L({es:'La próxima temporada se corre igual: el calendario completo, y vas a largar como el rival a vencer.',en:"Next season runs the same way: the full calendar, and you'll start as the one to beat."})]]}
 else{pages=[[...ELENA,L({es:`Terminaste ${ord(me+1)} el campeonato con ${st[me].p} puntos.${vsN} ${ci<CATS.length-1?'Para subir hacía falta el top 3, así que':'Para el título faltó poco:'} corremos otra temporada de ${CATS[ci].n} con el mismo equipo. Se abre la ventana de desarrollo: en el garage podés instalar mejoras hasta la primera fecha. Te llevás ${money(bonus)} de premio.`,en:`You finished the championship ${ord(me+1)} with ${st[me].p} points.${vsN} ${ci<CATS.length-1?'Moving up needed a top 3, so':'The title was close:'} we run another season of ${tr(CATS[ci].n)} with the same team. The development window opens: you can install upgrades in the garage until the first round. You take home a ${money(bonus)} bonus.`})]]}
 newSeason(nextCi,season);if(pendingOffers){S.car.offers=pendingOffers;S.car.team=null;pendingOffers=null;S.ups[CATS[nextCi].id]={motor:0,trans:0,tires:0,brakes:0}}else if(nextCi===ci){if(c.team)S.car.team=c.team;S.car.dev=true}save();
 through(()=>{preview(nextCi,S.car.tracks[0],carTod(S.car),1);openStory(pages,()=>{if(S.car.offers&&!S.car.team){openOffers();return}state='career';selIx.career=0;renderCareer();show('career')})},240,400)}
let resAct=null;$('#bRNext').onclick=()=>resAct?resAct():careerNext();
$$('#rTabs .rtab').forEach((b,i)=>b.onclick=()=>{snd('tab');rTab(i)});
$('#bSign').onclick=()=>{const it=items()[selIx.offer??0];if(cur==='offer'&&it)sign(it.dataset.o)};
$('#bAgain').onclick=()=>{snd('ok');const c=Object.assign({},RC,{field:RC.mode==='race'?quickField(RC.ci):RC.field});delete c.grid;delete c.qres;through(()=>RC.mode==='race'&&S.qs.quali?startWeekend(c):startRace(c),220,380)};
$('#bRMenu').onclick=()=>{snd('back');toMenu()};
$('#bRGarage').onclick=()=>{snd('ok');backTo='play';S.qs.cat=RC.ci;if(CATS[RC.ci].type!==TRACKS[S.qs.tr].type)S.qs.tr=RC.ti;save();through(()=>{preview(RC.ci,trk.ti);openGarage()})};
SCR.results={ok(){(RC.mode==='career'||RC.mode==='quali'?$('#bRNext'):$('#bAgain')).click()},back(){if(RC.mode!=='career'&&RC.mode!=='quali')$('#bRMenu').click()},key(c){if(c==='KeyG'&&RC.mode!=='career'&&RC.mode!=='quali')$('#bRGarage').click();else if(c==='KeyT'&&!$('#rTabs').classList.contains('one'))rTab($('#rTbl').hidden?0:1)},
 move(cmd){if((cmd==='left'||cmd==='right')&&!$('#rTabs').classList.contains('one'))rTab(cmd==='left'?0:1)}};

/* ================= entrada: teclado, gamepad ================= */
// pantalla completa con F en computadora
function toggleFull(){const d=document;try{if(d.fullscreenElement)d.exitFullscreen();else d.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})}catch(e){}}
function nav(cmd){
 const inRace=['race','countdown','done'].includes(state)&&cur==='hud';
 if(inRace){if(cmd==='start'||cmd==='back')pause();else if(cmd==='cam')camNext();else if(cmd==='pit')pitToggle();else if(cmd==='tabR')shiftReq(1);else if(cmd==='tabL')shiftReq(-1);return}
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
{const SCS='.list,.info,.cgrid,.tbl,.lad.cal,.qtracks,.seg.scroll,.qside,.scrl';let d=null,killClick=0;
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
const PROWS=[[['fn','Nombre'],['ln','Apellido'],['cc','País'],['num','Número']],[['h1','Color del casco'],['h2','Franja'],['vis','Visor']],[['suit','Color del buzo']]];
let pTab=0,pArm=0,pArmT=0,pSaved=false,pick=false,pilT=0;
const clone=o=>JSON.parse(JSON.stringify(o)),pDirty=()=>!!PILD&&JSON.stringify(PILD)!==JSON.stringify(S.pilot);
const pkCat=()=>2;// el editor muestra el piloto en un Kart Senior: el casco y el buzo se ven enteros
// story: se abre al empezar el modo historia, para arrancar con tu identidad; guardar o volver siguen a la pantalla del modo historia
let pStory=false;
function openPilot(story=false){backTo='menu';pStory=!!story&&!!S.car;PILD=clone(S.pilot);pTab=0;pArm=0;pSaved=false;selIx.pilot=0;pilA=0;pilOff=0;state='pilot';
 $('#pilot .crumb b').textContent=pStory?L({es:'Tu piloto',en:'Your driver'}):tr('Piloto');$('#pilot [data-back]').textContent=pStory?L({es:'Seguir',en:'Continue'}):tr('Volver');
 preview(pkCat(),trk?trk.ti:undefined);renderPilot();show('pilot')}
function pStoryGo(){pStory=false;$('#pilot .crumb b').textContent=tr('Piloto');$('#pilot [data-back]').textContent=tr('Volver');through(()=>{preview(S.car.ci,S.car.tracks[S.car.round],carTod(S.car),1);state='career';renderCareer();show('career')})}
function pilV(k){const p=PILD;
 if(k==='fn'||k==='ln')return `<input class="ed" data-k="${k}" maxlength="14" value="${esc(p[k])}" autocomplete="off" spellcheck="false">`;
 if(k==='num')return `<i class="stp" data-d="-1">−</i><input class="ed nm" data-k="num" inputmode="numeric" maxlength="2" value="${p.num}" autocomplete="off"><i class="stp" data-d="1">+</i>`;
 if(k==='cc')return flagEl(p.cc)+`<b class="cnm">${cName(p.cc)}</b><i class="chg">Cambiar</i>`;
 if(k==='vis')return `<span class="cn">${VISP[p.vis][0]}</span><span class="pal p5">${VISP.map((v,i)=>`<i data-c="${i}" class="${i===p.vis?'on':''}" style="background:${v[4]}" title="${v[0]}"></i>`).join('')}</span>`;
 return `<span class="cn">${HPAL[p[k]][1]}</span><span class="pal">${HPAL.map((c,i)=>`<i data-c="${i}" class="${i===p[k]?'on':''}" style="background:${hexs(c[0])}" title="${c[1]}"></i>`).join('')}</span>`}
function renderPilot(){
 $('#pTabs').innerHTML=PTABS.map((t,i)=>`<button class="tab${i===pTab?' on':''}" data-tab="${i}">${t}</button>`).join('');$$('#pTabs .tab').forEach(b=>b.onclick=()=>pSetTab(+b.dataset.tab));
 $('#piList').innerHTML='<span class="cur"></span>'+PROWS[pTab].map(([k,n])=>`<div class="it${PCOL.has(k)||k==='vis'?' col':''}" data-k="${k}" tabindex="-1"><span class="lb">${n}</span><span class="v">${pilV(k)}</span></div>`).join('');
 const i=Math.min(selIx.pilot??0,PROWS[pTab].length-1);selIx.pilot=i;$$('#piList .it').forEach((e,j)=>{e.classList.toggle('sel',j===i);e.style.setProperty('--i',j)});
 requestAnimationFrame(()=>{const it=items()[selIx.pilot];if(it)moveCursor(it,true)});
 $$('#piList input').forEach(inp=>{const k=inp.dataset.k;
  inp.addEventListener('input',()=>{if(k==='num'){const n=parseInt(inp.value.replace(/\D/g,''),10);if(n>=2&&n<=99){PILD.num=n;pChanged('num',true)}}else{PILD[k]=inp.value.replace(/[<>"&]/g,'').slice(0,14);pChanged(k,true)}});
  inp.addEventListener('blur',()=>{if(!PILD)return;if(k==='num')inp.value=PILD.num;else if(!PILD.fn.trim()&&!PILD.ln.trim()){PILD.fn='Piloto';inp.value=PILD[k]||'';pChanged(k)}});inp.addEventListener('pointerdown',e=>e.stopPropagation())});
 renderPCard();renderPState()}
function renderPCard(){const p=PILD;$('#pCard').innerHTML=`<b class="no">${p.num}</b><div class="nm"><span>${esc(p.fn)}</span><b>${esc(p.ln)}</b><small>${flagEl(p.cc)}${cName(p.cc)}</small></div>`}
function renderPState(){const d=pDirty(),b=$('#bPSave');if(pStory){b.disabled=false;b.textContent=L({es:'Guardar y seguir',en:'Save and continue'});$('#pState').textContent=pArm?L({es:'Hay cambios sin guardar. Tocá Seguir otra vez para descartarlos.',en:'Unsaved changes. Tap Continue again to discard them.'}):L({es:'Elegí tu nombre, número, país, casco y buzo. Se puede cambiar después desde Piloto.',en:'Pick your name, number, country, helmet and suit. You can change it later from Driver.'});$('#pState').classList.toggle('warn',!!pArm);return}
 b.disabled=!d;b.textContent=d||!pSaved?'Guardar':'Guardado';
 $('#pState').textContent=pArm?'Hay cambios sin guardar. Tocá Volver otra vez para descartarlos.':d?'Cambios sin guardar':'';$('#pState').classList.toggle('warn',!!pArm)}
function pChanged(k,quiet){if(!quiet){const it=$$('#piList .it').find(x=>x.dataset.k===k);if(it)it.querySelector('.v').innerHTML=pilV(k)}
 pSaved=false;pArm=0;renderPCard();renderPState();
 if(['h1','h2','vis','suit','num'].includes(k)){clearTimeout(pilT);pilT=setTimeout(()=>{if(state==='pilot')preview(pkCat(),trk?trk.ti:undefined)},120)}}
function pilCycle(k,d){const p=PILD;
 if(k==='cc'){const L=COUNTRIES,i=L.findIndex(x=>x.c===p.cc);p.cc=L[(i+d+L.length)%L.length].c}
 else if(k==='num')p.num=(p.num-2+d+98)%98+2;
 else if(PCOL.has(k))p[k]=(p[k]+d+HPAL.length)%HPAL.length;
 else if(k==='vis')p.vis=(p.vis+d+VISP.length)%VISP.length;else return;
 snd('move');pChanged(k)}
function pSetTab(i){pPickClose();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();pTab=(i+PTABS.length)%PTABS.length;selIx.pilot=0;renderPilot();snd('move')}
function pSave(){if(pStory&&!pDirty()){snd('ok');pStoryGo();return}if(!pDirty())return;PILD.fn=PILD.fn.trim();PILD.ln=PILD.ln.trim();PILD.made=true;S.pilot=clone(PILD);save();snd('ok');pSaved=true;pArm=0;
 if(pStory){pStoryGo();return}renderPCard();renderPState();const b=$('#bPSave');b.classList.remove('ok');void b.offsetWidth;b.classList.add('ok')}
// buscador de país
const fold=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function pPickOpen(){pick=true;const P=$('#piPick');P.innerHTML=`<div class="ph"><input class="ed srch" id="pSrch" placeholder="Buscar país" autocomplete="off" spellcheck="false"><button class="back" id="pPx">Cerrar</button></div><div class="cgrid" id="pCG"></div>`;P.classList.add('on');
 const s=$('#pSrch');s.addEventListener('input',()=>pPickFill(s.value));s.addEventListener('keydown',e=>{if(e.key==='Enter'){const f=$('#pCG button');if(f)f.click();e.preventDefault()}else if(e.key==='Escape'){e.stopPropagation();pPickClose()}});
 $('#pPx').onclick=()=>{snd('back');pPickClose()};pPickFill('');const on=$('#pCG .on');if(on)scrollIn(on,'center');if(!isTouch)s.focus()}
function pPickFill(q){const f=fold(q.trim());$('#pCG').innerHTML=COUNTRIES.filter(x=>!f||fold(x.n).includes(f)).map(x=>`<button data-cc="${x.c}" class="${x.c===PILD.cc?'on':''}">${flagEl(x.c)}<span>${x.n}</span></button>`).join('')||'<p>No hay países con ese nombre.</p>';
 $$('#pCG button').forEach(b=>b.onclick=()=>{PILD.cc=b.dataset.cc;snd('ok');pPickClose();pChanged('cc')})}
function pPickClose(){if(!pick)return;pick=false;const P=$('#piPick');P.classList.remove('on');P.innerHTML=''}
$('#piList').addEventListener('click',e=>{const sw=e.target.closest('[data-c]');if(!sw)return;e.stopPropagation();audioInit();const it=sw.closest('.it'),k=it.dataset.k;select(items().indexOf(it),true);PILD[k]=+sw.dataset.c;snd('move');pChanged(k)});
$('#bPSave').onclick=()=>{audioInit();pSave()};
// arrastrar sobre la vista gira la cámara alrededor del casco
{const v=$('#pView');let id=null,x0=0;
 v.addEventListener('pointerdown',e=>{id=e.pointerId;x0=lpt(e).x;pilDrag=true;try{v.setPointerCapture(id)}catch(_){}});
 v.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;pilOff+=(lpt(e).x-x0)*.012;x0=lpt(e).x});
 const end=e=>{if(e.pointerId!==id)return;id=null;pilDrag=false};['pointerup','pointercancel','lostpointercapture'].forEach(t=>v.addEventListener(t,end))}
SCR.pilot={act(e){const k=e.dataset.k;if(k==='fn'||k==='ln'||k==='num'){const i=e.querySelector('input');if(i){i.focus();i.select()}}else if(k==='cc')pick?pPickClose():pPickOpen();else pilCycle(k,1)},
 lr(e,d){pilCycle(e.dataset.k,d)},tab(d){pSetTab(pTab+d)},key(c){if(c==='KeyG')pSave()},
 back(){if(pick){pPickClose();return}if(pDirty()&&!pArm){pArm=1;clearTimeout(pArmT);pArmT=setTimeout(()=>{pArm=0;renderPState()},4000);renderPState();return}
  pArm=0;clearTimeout(pilT);PILD=null;if(pStory){pStoryGo();return}toMenu()}};
