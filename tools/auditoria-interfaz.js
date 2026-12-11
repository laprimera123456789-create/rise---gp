// Auditoría de interfaz de Rise GP. Requiere Node y Playwright (npm i -D playwright; npx playwright install chromium).
// Servir el juego:  python3 -m http.server 8765   y correr:  node tools/auditoria-interfaz.js
// Opcionales: tamaños (WxH[@escala de texto],...), pantallas (menu,play.race,...,hud) y 1 para guardar capturas en shots/.
// PORT=xxxx cambia el puerto. Sale con código 1 si encuentra algo, para usarlo antes de publicar.
// En #tower los apellidos largos terminan en «…» a propósito, como en la tabla de una transmisión.
// uso: node tools/auditoria-interfaz.js [tamaños WxH[@tz],...] [pantallas,...] [capturas 0|1]
const {chromium}=require('playwright');
const SIZES=(process.argv[2]||'360x640,360x780,375x667,390x844,393x851,412x915,414x896,430x932,460x900,393x851@1.15,412x915@1.3,768x1024,800x1280,1280x720,1366x768,1920x1080').split(',');
const SCREENS=(process.argv[3]||'menu,play.race,play.tt,play.prac,play.chal,set.0,set.1,set.2,set.3,set.4,garage,gared,pilot,career,intro,story,hud').split(',');
const SHOT=process.argv[4]==='1';
const AUDIT=()=>{const vis=e=>{for(let x=e;x&&x!==document.documentElement;x=x.parentElement){const s=getComputedStyle(x);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.05)return false}return true};
 const R=e=>lrect(e);
 // rectángulo visible: recortado por los ancestros que recortan
 const clipR=e=>{let q=R(e),r={l:q.left,t:q.top,r:q.right,b:q.bottom};for(let x=e.parentElement;x&&x!==document.body;x=x.parentElement){const s=getComputedStyle(x);if(s.overflowX!=='visible'||s.overflowY!=='visible'||s.clipPath!=='none'){const c=R(x);if(s.overflowX!=='visible'){r.l=Math.max(r.l,c.left);r.r=Math.min(r.r,c.right)}if(s.overflowY!=='visible'){r.t=Math.max(r.t,c.top);r.b=Math.min(r.b,c.bottom)}}}return r};
 const hidR=e=>{let q=R(e),r={l:-1e9,t:-1e9,r:1e9,b:1e9};for(let x=e.parentElement;x&&x!==document.body;x=x.parentElement){const s=getComputedStyle(x),c=R(x);if(s.overflowX==='hidden'||s.overflowX==='clip'){r.l=Math.max(r.l,c.left);r.r=Math.min(r.r,c.right)}if(s.overflowY==='hidden'||s.overflowY==='clip'){r.t=Math.max(r.t,c.top);r.b=Math.min(r.b,c.bottom)}}return r};
 const name=e=>{let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;else if(e.className&&typeof e.className==='string')s+='.'+e.className.trim().split(/\s+/)[0];const t=(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,16);return s+'«'+t+'»'};
 const frame=document.querySelector('.frame.on:not(.leave)');const root=document.body;
 const T=[];root.querySelectorAll('*').forEach(e=>{if(e.closest('#fade,#load,#tzoom,.kb,#msg')||['SCRIPT','STYLE','svg','path','I','CANVAS'].includes(e.tagName))return;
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
 return{frame:frame&&frame.id,n:T.length,ov,cut,off}};
const GO={
 menu:async p=>p.evaluate(()=>{toMenu(false)}),
 play:async(p,m)=>p.evaluate(m=>{S.qs.mode=m;save();openPlay()},m),
 set:async(p,t)=>p.evaluate(t=>{backTo='menu';openSettings();sTab=+t;renderTabs();renderSets()},t),
 garage:async p=>p.evaluate(()=>{backTo='play';openGarage()}),
 // hangar con un auto elegido: lista y panel de datos a la vista
 gared:async p=>{await p.evaluate(()=>{backTo='play';openGarage()});await p.waitForTimeout(1200);await p.evaluate(()=>{hgPick(CATS.length-1)});await p.waitForTimeout(1500);await p.evaluate(()=>{const it=$$('#gList .it').find(x=>x.dataset.k==='tires');if(it){selIx.garage=$$('#gList .it').indexOf(it);gk='tires';renderGInfo()}})},
 pilot:async p=>p.evaluate(()=>{openPilot()}),
 career:async p=>p.evaluate(()=>{if(!S.car){newSeason(0,1);S.car.team=S.car.team||null}state='career';renderCareer();show('career')}),
 intro:async p=>p.evaluate(()=>{openIntro(()=>toMenu(false));INTRO_ST.i=1;renderIntro()}),
 story:async p=>p.evaluate(()=>{openStory(storyIntro(),()=>toMenu(false))}),
 hud:async p=>{await p.evaluate(()=>{S.qs.cat=CATS.length-1;S.qs.mode='race';S.qs.quali=0;save();startRace({mode:'race',ci:S.qs.cat,ti:S.qs.tr,tod:0,laps:5,field:quickField(S.qs.cat)})});await p.waitForFunction(()=>state==='countdown'||state==='race',null,{timeout:60000});await p.evaluate(()=>{__apex.ff(4,false);S.set.fpsv=true;applyHud();$('#hFps').textContent='60 FPS'})}};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let total=0;const sum={};
 for(const sz of SIZES){const [wh,tz]=sz.split('@'),[W,H]=wh.split('x').map(Number),mob=W<1000||H>W;
  const c=await b.newContext({viewport:{width:W,height:H},isMobile:mob,hasTouch:mob});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html'+(tz?'?tz='+tz:''));await p.waitForFunction(()=>window.__apex&&__apex.state==='menu',null,{timeout:90000});
  await p.evaluate(()=>{window.drawScene=()=>{};window.renderMirror=()=>{}});await p.waitForTimeout(2000);
  for(const sc of SCREENS){const [k,a]=sc.split('.');try{await GO[k](p,a);await p.waitForTimeout(k==='hud'?900:1300);
   const r=await p.evaluate(AUDIT);const bad=r.ov.length+r.cut.length+r.off.length;total+=bad;sum[sc]=(sum[sc]||0)+bad;
   if(bad)console.log(`${sz} ${sc} [${r.frame}] textos ${r.n}`+(r.ov.length?'\n  PISA '+r.ov.join(' | '):'')+(r.cut.length?'\n  CORTA '+r.cut.join(' | '):'')+(r.off.length?'\n  AFUERA '+r.off.join(' | '):''));
   // capturas solo si se pidieron (tercer argumento 1), y solo de las pantallas con problemas
   if(SHOT&&bad){require('fs').mkdirSync('shots',{recursive:true});await p.screenshot({path:`shots/ovl_${sz.replace('@','t')}_${sc}.png`})}
   if(k==='hud')await p.evaluate(()=>toMenu(false))}catch(e){console.log(sz,sc,'FALLÓ',e.message.split('\n')[0]);total++}}
  if(errs.length)console.log(sz,'errores',errs.slice(0,3));await c.close()}
 console.log('RESUMEN',JSON.stringify(sum),'total',total);await b.close();process.exitCode=total?1:0})();
