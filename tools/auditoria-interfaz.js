// Auditoría de interfaz de Rise GP. Requiere Node y Playwright (npm i -D playwright; npx playwright install chromium).
// Servir el juego:  python3 -m http.server 8765   y correr:  node tools/auditoria-interfaz.js
// Opcionales: tamaños (WxH[@escala de texto],...), pantallas (menu,play.race,...,hud) y 1 para guardar capturas en shots/.
// PORT=xxxx cambia el puerto y LANGX=en audita en inglés. Sale con código 1 si encuentra algo, para usarlo antes de publicar.
// En #tower los apellidos largos terminan en «…» a propósito, como en la tabla de una transmisión.
// uso: node tools/auditoria-interfaz.js [tamaños WxH[@tz],...] [pantallas,...] [capturas 0|1]
const {chromium}=require('playwright');
const SIZES=(process.argv[2]||'360x640,360x780,375x667,390x844,393x851,412x915,414x896,430x932,460x900,393x851@1.15,412x915@1.3,768x1024,800x1280,1280x720,1366x768,1920x1080').split(',');
const SCREENS=(process.argv[3]||'menu,qmode,tutq,play.race,play.tt,play.prac,play.chal,set.0,set.1,set.2,set.3,set.4,garage,gared,pilot,pilot2,pilot3,career,cartray,intro,story,hud,hudbox,pause,pauseq,offer,offer2,results,resana,rescom').split(',');
const SHOT=process.argv[4]==='1';
const AUDIT=()=>{const vis=e=>{for(let x=e;x&&x!==document.documentElement;x=x.parentElement){const s=getComputedStyle(x);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.05)return false}return true};
 const R=e=>lrect(e);
 // rectángulo visible: recortado por los ancestros que recortan
 const clipR=e=>{let q=R(e),r={l:q.left,t:q.top,r:q.right,b:q.bottom};for(let x=e.parentElement;x&&x!==document.body;x=x.parentElement){const s=getComputedStyle(x);if(s.overflowX!=='visible'||s.overflowY!=='visible'||s.clipPath!=='none'){const c=R(x);if(s.overflowX!=='visible'){r.l=Math.max(r.l,c.left);r.r=Math.min(r.r,c.right)}if(s.overflowY!=='visible'){r.t=Math.max(r.t,c.top);r.b=Math.min(r.b,c.bottom)}if(s.overflowY==='auto'||s.overflowY==='scroll'){const hd=x.querySelector('thead');if(hd&&!e.closest('thead')&&getComputedStyle(hd.querySelector('th')||hd).position==='sticky')r.t=Math.max(r.t,R(hd.querySelector('th')||hd).bottom)}}}return r};
 const hidR=e=>{let q=R(e),r={l:-1e9,t:-1e9,r:1e9,b:1e9};for(let x=e.parentElement;x&&x!==document.body;x=x.parentElement){const s=getComputedStyle(x),c=R(x);if(s.overflowX==='hidden'||s.overflowX==='clip'){r.l=Math.max(r.l,c.left);r.r=Math.min(r.r,c.right)}if(s.overflowY==='hidden'||s.overflowY==='clip'){r.t=Math.max(r.t,c.top);r.b=Math.min(r.b,c.bottom)}}return r};
 const name=e=>{let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;else if(e.className&&typeof e.className==='string')s+='.'+e.className.trim().split(/\s+/)[0];const t=(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,16);return s+'«'+t+'»'};
 const frame=document.querySelector('.frame.on:not(.leave)');const root=document.body;
 const T=[];root.querySelectorAll('*').forEach(e=>{if(e.closest('#fade,#load,#tzoom,.kb,#msg')||['SCRIPT','STYLE','svg','path','CANVAS'].includes(e.tagName))return;
  const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own&&!(e.tagName==='BUTTON'&&e.textContent.trim()))return;if(!vis(e))return;
  const c=clipR(e);if(c.r-c.l<2||c.b-c.t<2)return;
  // caja de texto real (un rango sobre los nodos de texto propios), no la caja del bloque
  let tb=null;const rg=document.createRange();for(const n of e.childNodes)if(n.nodeType===3&&n.textContent.trim()){rg.selectNodeContents(n);for(const q of rg.getClientRects()){const p=lrect({getBoundingClientRect:()=>q});tb=tb?{l:Math.min(tb.l,p.left),t:Math.min(tb.t,p.top),r:Math.max(tb.r,p.right),b:Math.max(tb.b,p.bottom)}:{l:p.left,t:p.top,r:p.right,b:p.bottom}}}
  if(!tb){const q=R(e);tb={l:q.left,t:q.top,r:q.right,b:q.bottom}}
  const v={l:Math.max(tb.l,c.l),t:Math.max(tb.t,c.t),r:Math.min(tb.r,c.r),b:Math.min(tb.b,c.b)};if(v.r-v.l<2||v.b-v.t<2)return;
  T.push({e,n:name(e),v,tb})});
 const ov=[],cut=[],off=[];
 for(let i=0;i<T.length;i++){const a=T[i];
  if(a.v.l<-1||a.v.t<-1||a.v.r>vpW+1||a.v.b>vpH+1)off.push(a.n);
  const s=getComputedStyle(a.e);if((s.overflowX!=='visible'||s.textOverflow==='ellipsis')&&a.e.scrollWidth>a.e.clientWidth+2&&s.whiteSpace!=='normal'&&!a.e.closest('#tower'))cut.push(a.n+' '+a.e.scrollWidth+'>'+a.e.clientWidth);
  // texto recortado por un ancestro (se ve partido)
  {const h=hidR(a.e),dx=Math.max(a.tb.r-h.r,h.l-a.tb.l),dy=Math.max(a.tb.b-h.b,h.t-a.tb.t);if(dx>3||dy>3)cut.push(a.n+' recortado '+(dx>3?Math.round(dx)+'px horiz ':'')+(dy>3?Math.round(dy)+'px vert':''))}
  for(let j=i+1;j<T.length;j++){const b=T[j];if(a.e.contains(b.e)||b.e.contains(a.e))continue;const x=Math.min(a.v.r,b.v.r)-Math.max(a.v.l,b.v.l),y=Math.min(a.v.b,b.v.b)-Math.max(a.v.t,b.v.t);if(x>2&&y>2)ov.push(a.n+' × '+b.n+' '+Math.round(x)+'x'+Math.round(y))}}
 // paneles con más contenido que alto (se desplazan): no es un error, se lista para revisar que lo importante quede a la vista
 const scr=[];(frame?[frame]:[]).concat([...document.querySelectorAll('#hud')]).forEach(f=>f.querySelectorAll('*').forEach(e=>{const s=getComputedStyle(e);if((s.overflowY==='auto'||s.overflowY==='scroll')&&e.scrollHeight>e.clientHeight+4&&vis(e)&&e.clientHeight>0)scr.push(name(e).replace(/«.*$/,'')+' '+e.scrollHeight+'>'+e.clientHeight)}));
 // texto tapado por un control (botón, campo, interruptor, paso − +, muestra de color) que no lo contiene
 const tap=[],CT=[];document.querySelectorAll('button,input,select,textarea,[data-d],[data-o],.stp,.chg,.pal i,[role=button],[role=switch]').forEach(e=>{if(e.closest('#fade,#load,#tzoom')||!vis(e))return;const c=clipR(e);if(c.r-c.l>2&&c.b-c.t>2)CT.push({e,c})});
 for(const a of T)for(const o of CT){if(o.e.contains(a.e)||a.e.contains(o.e))continue;const x=Math.min(a.v.r,o.c.r)-Math.max(a.v.l,o.c.l),y=Math.min(a.v.b,o.c.b)-Math.max(a.v.t,o.c.t);if(x>2&&y>2)tap.push(a.n+' bajo '+name(o.e)+' '+Math.round(x)+'x'+Math.round(y))}
 return{frame:frame&&frame.id,n:T.length,ov,cut,off,scr,tap}};
const GO={
 menu:async p=>p.evaluate(()=>{toMenu(false)}),
 qmode:async p=>p.evaluate(()=>{openQMode()}),
 // la pregunta del tutorial (sale una sola vez, antes de la primera carrera): se fuerza desde Carrera rápida
 tutq:async p=>p.evaluate(()=>{S.qs.mode='race';openPlay();S.tut=0;tutAsk(()=>{},{ci:S.qs.cat,ti:S.qs.tr,kind:'race'});S.tut=1}),
 play:async(p,m)=>p.evaluate(m=>{S.qs.mode=m;save();openPlay()},m),
 set:async(p,t)=>p.evaluate(t=>{backTo='menu';openSettings();sTab=+t;renderTabs();renderSets()},t),
 garage:async p=>p.evaluate(()=>{backTo='play';openGarage()}),
 // hangar con un auto elegido: lista y panel de datos a la vista
 gared:async p=>{await p.evaluate(()=>{backTo='play';openGarage()});await p.waitForTimeout(1200);await p.evaluate(()=>{hgPick(CATS.length-1)});await p.waitForTimeout(1500);await p.evaluate(()=>{const it=$$('#gList .it').find(x=>x.dataset.k==='tires');if(it){selIx.garage=$$('#gList .it').indexOf(it);gk='tires';renderGInfo()}})},
 pilot:async p=>p.evaluate(()=>{openPilot()}),
 // el peor caso del piloto: nombre, apellido y país largos (ficha de la izquierda y panel)
 pilot2:async p=>p.evaluate(()=>{if(state!=='pilot')openPilot();Object.assign(PILD,{fn:'Maximiliano',ln:'Villavicencio',cc:'cd',num:88});renderPilot()}),
 // la categoría Casco: colores, franja y visor con sus nombres
 pilot3:async p=>p.evaluate(()=>{if(state!=='pilot')openPilot();pSetTab(1)}),
 // pausa en carrera rápida con «Abandonar» armado (la placa más alta: título y cómo confirmar)
 pause:async p=>{await p.evaluate(()=>{S.qs.mode='race';S.qs.quali=0;save();startRace({mode:'race',ci:3,ti:S.qs.tr=typeTracks(CATS[3].type)[0],laps:3,field:quickField(3)})});await p.waitForFunction(()=>state==='countdown'||state==='race',null,{timeout:60000});await p.evaluate(()=>{pause();const q=[...document.querySelectorAll('#paList .it')].find(x=>x.dataset.a==='quit');q.click()})},
 // ofertas al subir a Fórmula 4, con el equipo de nombre y país más largos elegido (va al final: deja el modo historia en ofertas)
 offer:async p=>p.evaluate(()=>{newSeason(3,1);S.car.offers=['novara','halden','ridgeway'];S.car.team=null;save();preview(S.car.ci,S.car.tracks[0],carTod(S.car),1);openOffers();select(1)}),
 // la misma, con el equipo de subtítulo más largo elegido («Equipo chico»)
 offer2:async p=>p.evaluate(()=>{select(2)}),
 career:async p=>p.evaluate(()=>{if(!S.car){newSeason(0,1);S.car.team=S.car.team||null}state='career';renderCareer();show('career')}),
 cartray:async p=>p.evaluate(()=>{if(!S.car){newSeason(0,1);S.car.team=S.car.team||null}S.car.hist=S.car.hist||[];state='career';renderCareer();show('career');select(items().findIndex(e=>e.dataset.c==='lad'))}),
 intro:async p=>p.evaluate(()=>{openIntro(()=>toMenu(false));INTRO_ST.i=1;renderIntro()}),
 story:async p=>p.evaluate(()=>{openStory(storyIntro(),()=>toMenu(false))}),
 hud:async p=>{await p.evaluate(()=>{S.qs.cat=CATS.length-1;S.qs.mode='race';S.qs.quali=0;save();startRace({mode:'race',ci:S.qs.cat,ti:S.qs.tr,tod:0,laps:5,field:quickField(S.qs.cat)})});await p.waitForFunction(()=>state==='countdown'||state==='race',null,{timeout:60000});await p.evaluate(()=>{__apex.ff(4,false);S.set.fpsv=true;applyHud();$('#hFps').textContent='60 FPS';{const R=ranking(),i=R.indexOf(player);R.forEach((k,j)=>{if(j%2===i%2||j===0)k.san=[{t:'co',s:j%3?10:20,lap:1,sv:j%4===2?1:0}]});const o=R[i?i-1:1];COM.I=[{a:o,b:o,av:1,t:raceT,X:[],fin:1e9,l:R[R.length-1],f:R[R.length-1]}];updTower()}if(!document.getElementById('audNoTr')){const st=document.createElement('style');st.id='audNoTr';st.textContent='#tRows .tr{transition:none!important}';document.head.appendChild(st)}if(typeof radShow==='function'){RAD.on=true;RAD.p=player;radShow(L({es:'Box, box esta vuelta: salís 12º con pista libre. Gomas frías: cuidado en las primeras curvas.',en:'Box, box this lap: you rejoin P12 in clean air. Cold tyres: careful in the first corners.'}))}})},
 hudbox:async p=>{await GO.hud(p);await p.evaluate(()=>{COM.I=[];$('#hud').classList.add('pc');pckLab(1);$('#pclk b').textContent=dec(10,2);pckRow(L({es:'Nadie puede tocar el auto',en:'Nobody may touch the car'}))})},
 // la pausa de la clasificación, que suma «Ir a la carrera»
 pauseq:async p=>{await p.evaluate(()=>{toMenu(false);S.qs.mode='race';S.qs.quali=1;S.qs.cat=3;save();QW=null;startWeekend({mode:'race',ci:3,ti:S.qs.tr=typeTracks(CATS[3].type)[0],laps:3,field:quickField(3)})});await p.waitForFunction(()=>(state==='countdown'||state==='race')&&RC.mode==='quali',null,{timeout:60000});await p.evaluate(()=>{pause()})},
 results:async p=>{await p.evaluate(()=>{if(state!=='menu')toMenu(false);S.qs.mode='race';S.qs.quali=0;save();startRace({mode:'race',ci:3,ti:S.qs.tr=typeTracks(CATS[3].type)[0],laps:3,field:quickField(3)})});await p.waitForFunction(()=>state==='countdown'||state==='race',null,{timeout:60000});await p.evaluate(()=>{__apex.ff(6,false);COM.on=true;COM.L=[];const R=ranking().filter(k=>k!==player),z=(C,V,a,m,n,s,e={},w={})=>{const c=Object.assign({t:10+COM.L.length*9,lap:1+(COM.L.length>>2),C,V,a:C||a,b:V||player,m,n,s,h:6,q:.9,x:Object.assign({k:V||player,n:0,sp:false,af:false,rot:false,dnf:false},e),at:'',ver:true},w);if(s){c.p={t:'co',s,lap:c.lap};if(w.sv)c.p.sv=1;penPon(C,c.p)}COM.L.push(c)};z(R[1],R[3],0,'at',2,10,{n:3,sp:true,rot:true});z(null,null,R[2],'ci',2,0,{n:2});z(player,R[4],0,'ci',2,10,{n:1,af:true,rot:true});z(R[5],player,0,'in',1,5,{n:2},{at:'agua'});z(R[8],R[9],0,'cm',3,20,{dnf:true},{sv:1});z(R[6],R[7],0,'re',1,0,{n:1},{ca:R[9]});R[10].tlN=12;penPon(R[10],{t:'tl',s:5,lap:3});finishRace({})})},
 resana:async p=>p.evaluate(()=>rTab(1)),
 // la revisión de los comisarios
 rescom:async p=>p.evaluate(()=>rTab(2))};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let total=0;const sum={};
 for(const sz of SIZES){const [wh,tz]=sz.split('@'),[W,H]=wh.split('x').map(Number),mob=W<1000||H>W;
  const c=await b.newContext({viewport:{width:W,height:H},isMobile:mob,hasTouch:mob});if(process.env.LANGX==='en')await c.addInitScript(()=>{if(!localStorage.getItem('risegp.v4'))localStorage.setItem('risegp.v4',JSON.stringify({set:{lang:'en'}}))});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html'+(tz?'?tz='+tz:''));await p.waitForFunction(()=>window.__apex&&__apex.state==='menu',null,{timeout:90000});
  await p.evaluate(()=>{window.drawScene=()=>{};window.renderMirror=()=>{}});await p.waitForTimeout(2000);
  for(const sc of SCREENS){const [k,a]=sc.split('.');try{const qt=()=>p.waitForFunction(()=>typeof thrN==='undefined'||thrN===0,null,{timeout:60000}).catch(()=>{});await qt();await GO[k](p,a);await p.waitForTimeout(k.startsWith('hud')?900:1300);await qt();
   const r=await p.evaluate(AUDIT);const bad=r.ov.length+r.cut.length+r.off.length+r.tap.length;total+=bad;sum[sc]=(sum[sc]||0)+bad;
   if(r.scr.length)console.log(`${sz} ${sc} desplaza: ${r.scr.join(' | ')}`);
   if(bad)console.log(`${sz} ${sc} [${r.frame}] textos ${r.n}`+(r.ov.length?'\n  PISA '+r.ov.join(' | '):'')+(r.cut.length?'\n  CORTA '+r.cut.join(' | '):'')+(r.off.length?'\n  AFUERA '+r.off.join(' | '):'')+(r.tap.length?'\n  TAPA '+r.tap.join(' | '):''));
   // capturas solo si se pidieron (tercer argumento 1), y solo de las pantallas con problemas
   if(SHOT&&bad){require('fs').mkdirSync('shots',{recursive:true});await p.screenshot({path:`shots/ovl_${sz.replace('@','t')}_${sc}.png`})}
   if(k==='hud'||k==='hudbox')await p.evaluate(()=>toMenu(false))}catch(e){console.log(sz,sc,'FALLÓ',e.message.split('\n')[0]);total++}}
  if(errs.length)console.log(sz,'errores',errs.slice(0,3));await c.close()}
 console.log('RESUMEN',JSON.stringify(sum),'total',total);await b.close();process.exitCode=total?1:0})();
