'use strict';
/* ================= red de seguridad =================
   Ningún error deja el juego trabado: se anota, y si la pantalla quedó en negro o el mismo error se repite
   cuadro tras cuadro, se vuelve al menú con un aviso. Si volver al menú tampoco alcanza, se recarga una vez;
   si después de recargar sigue fallando, se muestra un cartel con Reintentar en vez de entrar en un bucle.
   Los últimos errores quedan guardados en el teléfono para copiarlos desde Ajustes. */
const GBUILD='33',GVER='1.9.0';
const ERR={log:[],n:0,t0:0,busy:0,boot:1};
(function(){try{const l=JSON.parse(localStorage.getItem('risegp.errlog')||'[]');if(Array.isArray(l))ERR.log=l.slice(-25)}catch(e){}})();
function errSave(){try{localStorage.setItem('risegp.errlog',JSON.stringify(ERR.log))}catch(e){}}
function errNote(e,src){const msg=String(e&&e.message||e||'?').slice(0,240),stk=String(e&&e.stack||'').split('\n').slice(0,5).map(s=>s.trim()).join(' | ').replace(/https?:\/\/[^\s)]*\//g,'').slice(0,600);
 const st=typeof state!=='undefined'?state:'',sc=typeof cur!=='undefined'?cur:'',now=Date.now(),last=ERR.log[ERR.log.length-1];
 if(last&&last.m===msg&&now-last.t<10000){last.k=(last.k||1)+1;last.t=now}
 else ERR.log.push({t:now,m:msg,s:stk,st,sc,src:src||'',b:GBUILD});
 if(ERR.log.length>25)ERR.log.splice(0,ERR.log.length-25);errSave();
 const p=performance.now();if(p-ERR.t0>3000){ERR.t0=p;ERR.n=0}ERR.n++;
 clearTimeout(ERR.ct);ERR.ct=setTimeout(errCheck,ERR.n>=15?0:800)}
addEventListener('error',ev=>{if(ev.target&&ev.target!==window&&ev.target.tagName)return;errNote(ev.error||ev.message,'error')});
addEventListener('unhandledrejection',ev=>errNote(ev.reason,'promesa'));
// ¿quedó trabado? fundido en negro que no se levanta, el arranque que no termina o un error en cada cuadro
function errCheck(){if(ERR.busy)return;const fd=document.getElementById('fade'),ld=document.getElementById('load');
 if(ERR.boot&&ld&&ld.classList.contains('on')){clearTimeout(ERR.bt);ERR.bt=setTimeout(()=>{if(ld.classList.contains('on'))errFatal()},6000);return}
 const dark=fd&&!fd.classList.contains('esp')&&+getComputedStyle(fd).opacity>.9;
 if(ERR.n>=15||dark){if(dark)setTimeout(()=>{if(+getComputedStyle(fd).opacity>.9)errRecover()},500);else errRecover()}}
function errT(es,en,pt){return typeof LANG==='undefined'?es:LANG==='en'?en:LANG==='pt'?pt||es:es}
function errRecover(){if(ERR.busy)return;ERR.busy=1;ERR.n=0;const now=Date.now();let r=[];
 try{r=JSON.parse(sessionStorage.getItem('risegp.rec')||'[]').filter(t=>now-t<60000)}catch(e){}
 r.push(now);try{sessionStorage.setItem('risegp.rec',JSON.stringify(r))}catch(e){}
 if(r.length>=3){errReload();return}
 try{const fd=document.getElementById('fade');fd.style.transitionDuration='0ms';fd.style.opacity=0;if(typeof thrN!=='undefined'){thrN=0;thrTapa()}
  if(typeof toMenu==='function'){try{state='menu'}catch(_){}toMenu(false);errToast(errT('Algo falló y volviste al menú. Tu progreso está guardado.','Something went wrong and you are back at the menu. Your progress is saved.','Algo falhou e você voltou ao menu. Seu progresso está salvo.'))}
  else errReload()}
 catch(e){errNote(e,'recuperar');errReload();return}
 setTimeout(()=>{ERR.busy=0;ERR.n=0},2500)}
// recargar una sola vez por minuto; si ya se recargó, cartel fijo con Reintentar
function errReload(){let t=0;try{t=+sessionStorage.getItem('risegp.rld')||0}catch(e){}
 if(Date.now()-t<60000){errFatal();return}
 try{sessionStorage.setItem('risegp.rld',Date.now())}catch(e){}location.reload()}
function errFatal(){if(document.getElementById('errF'))return;ERR.busy=1;const d=document.createElement('div');d.id='errF';
 d.innerHTML=`<b>${errT('Rise GP no pudo seguir','Rise GP could not continue','O Rise GP não conseguiu continuar')}</b><p>${errT('Tu progreso está guardado. Probá de nuevo; si vuelve a pasar, en Ajustes, Datos, está el informe de errores para mandarlo.','Your progress is saved. Try again; if it happens again, Settings, Info has the error report to send.','Seu progresso está salvo. Tente de novo; se acontecer outra vez, em Ajustes, Dados, está o relatório de erros para enviar.')}</p><button type="button">${errT('Reintentar','Try again','Tentar de novo')}</button>`;
 d.querySelector('button').onclick=()=>{try{sessionStorage.removeItem('risegp.rld');sessionStorage.removeItem('risegp.rec')}catch(e){}location.reload()};
 document.body.appendChild(d)}
function errToast(t){let d=document.getElementById('errT');if(!d){d=document.createElement('div');d.id='errT';document.body.appendChild(d)}
 d.textContent=t;d.classList.add('on');clearTimeout(d._t);d._t=setTimeout(()=>d.classList.remove('on'),4200)}
// informe para copiar: dispositivo, pantalla y los últimos errores
function errReport(){const p=n=>String(n).padStart(2,'0'),f=t=>{const d=new Date(t);return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`};
 const h=document.documentElement,q=typeof S!=='undefined'&&S.set?S.set.q:'?';
 const head=[`Rise GP, informe de errores (versión ${GBUILD})`,`Generado: ${f(Date.now())}`,
  `Pantalla: ${typeof vpW!=='undefined'?Math.round(vpW)+'x'+Math.round(vpH):innerWidth+'x'+innerHeight} px, densidad ${devicePixelRatio}, clases: ${h.className||'-'}, calidad ${q}, idioma ${typeof LANG!=='undefined'?LANG:'?'}`,
  `Navegador: ${navigator.userAgent}`,''];
 return head.concat(ERR.log.slice().reverse().map(e=>`[${f(e.t)}]${e.k>1?' x'+e.k:''} ${e.src||''} en ${e.st||'-'}/${e.sc||'-'} (v${e.b||'?'})\n${e.m}\n${e.s||''}`)).join('\n')}
function errClear(){ERR.log=[];errSave()}
// rastro: antes de un paso pesado se anota cuál es y al terminar se borra. Si al abrir el juego el rastro sigue ahí,
// la vez anterior el juego quedó colgado (o se cerró) justo en ese paso: un cuelgue no dispara ningún error, así se ve igual.
function errStep(n){try{localStorage.setItem('risegp.step',JSON.stringify({n,t:Date.now(),st:typeof state!=='undefined'?state:''}))}catch(e){}}
function errStepEnd(){try{localStorage.removeItem('risegp.step')}catch(e){}}
(function(){try{const s=JSON.parse(localStorage.getItem('risegp.step')||'null');if(s&&s.n){localStorage.removeItem('risegp.step');
 ERR.log.push({t:s.t,m:'La vez anterior el juego quedó trabado o se cerró en: '+s.n,s:'',st:s.st||'',sc:'',src:'trabado',b:GBUILD});if(ERR.log.length>25)ERR.log.shift();errSave()}}catch(e){}})();
// el teléfono se quedó sin memoria de video: sin esto la imagen queda congelada para siempre
function errGL(cv){cv.addEventListener('webglcontextlost',ev=>{ev.preventDefault();errNote(new Error('Se perdió el contexto gráfico (memoria de video del teléfono)'),'gpu');errFatal()},false)}
setTimeout(()=>{ERR.boot=0},20000);
