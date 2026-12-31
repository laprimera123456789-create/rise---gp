'use strict';
/* Rise GP como app de Android (Capacitor). En el navegador este archivo no hace nada.
   - Botón Atrás del sistema: hace lo mismo que Escape en la compu (pausa en carrera, vuelve una pantalla en los menús);
     en el menú principal deja la app en segundo plano en vez de cerrarla de golpe.
   - Al salir de la app (otra app, llamada, bloqueo de pantalla): pausa la carrera y corta el sonido; al volver lo retoma.
   - Textos de Ajustes que hablaban del navegador. */
(function(){
 const C=window.Capacitor;if(!C||typeof C.isNativePlatform!=='function'||!C.isNativePlatform())return;
 const A=C.Plugins&&C.Plugins.App;
 document.documentElement.classList.add('app');window.APP=true;

 // Ajustes: la app ya va siempre a pantalla completa; no hay descarga de archivos ni navegador
 try{
  const i=SETS.findIndex(s=>s.k==='full');if(i>=0)SETS.splice(i,1);
  const v=SETS.find(s=>s.k==='vib');if(v)v.d='Vibra en choques y toques con otros autos.';
  const x=SETS.find(s=>s.k==='exp');if(x)x.d='Arma un código con todo tu progreso: modo historia, plata, mejoras, piloto, récords y fantasmas. Copialo y guardalo fuera de la app (en una nota o un mensaje): si desinstalás el juego o borrás sus datos, con el código lo recuperás.';
 }catch(e){if(window.errNote)errNote(e,'app')}
 /* Frecuencia de la pantalla. En una de 90 Hz los 60 cuadros por segundo no se pueden repartir parejos (16,7 ms no es múltiplo de 11,1) y la imagen va a los
    saltos: se pide 120 o 60 Hz. En Ultra, donde sostener 60 es para pocos, 90 Hz da 45 parejos: es lo primero si no hay 120, y también si a 120 no llega a 60 (queda
    anotado hasta que se cambie la calidad) */
 const N=window.RiseNat;let hzQ=-1;window.pantHz=(q,baja)=>{try{if(!N||!N.modos)return;if(baja)S.set.hz9=1;else if(hzQ>=0&&hzQ!==q)S.set.hz9=0;hzQ=q;const[l,a]=N.modos().split('|'),M=l.split(';').filter(Boolean).map(x=>x.split(':')).map(x=>({i:+x[0],h:+x[1]}));
  for(const h of q===0?S.set.hz9?[90,120,60]:[120,90,60]:[120,60,90]){const m=M.find(x=>Math.abs(x.h-h)<2);if(m){if(m.i!==+a)N.modo(m.i);return}}}catch(e){if(window.errNote)errNote(e,'pantalla')}};
 if(!A)return;

 const ocupado=()=>{const f=document.getElementById('fade');return tileBusy||(f&&+getComputedStyle(f).opacity>.4)};
 A.addListener('backButton',()=>{
  try{
   if(document.getElementById('errF')||state==='load'){A.minimizeApp();return}
   const ae=document.activeElement;if(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA')){ae.blur();return}
   if(ocupado())return;
   if(cur==='menu'){A.minimizeApp();return}
   dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true}));
   dispatchEvent(new KeyboardEvent('keyup',{key:'Escape',code:'Escape',bubbles:true}));
  }catch(e){if(window.errNote)errNote(e,'atrás')}
 });

 A.addListener('pause',()=>{
  try{pause()}catch(e){}
  try{if(AU.ac&&AU.ac.state==='running')AU.ac.suspend()}catch(e){}
  try{musPausa()}catch(e){}
 });
 A.addListener('resume',()=>{
  try{if(AU.ac&&AU.ac.state==='suspended')AU.ac.resume()}catch(e){}
  try{musDale()}catch(e){}
 });
})();
