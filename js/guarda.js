'use strict';
/* ================= guardado firme =================
   Todo lo que el juego guarda pasa por acá. En el navegador va al almacenamiento de siempre. En la app, además, cada dato se escribe en un archivo propio
   (RisePlugin.java): el almacenamiento web pasa los cambios al disco unos segundos después, y si el teléfono cierra el juego antes, lo último se pierde.
   La partida lleva un número que sube con cada guardado (S.sn): al arrancar vale la copia con el número más alto. */
const SAV=(()=>{
 const P='risegp.',K=P+'v4',E=P+'errlog';let N=null;try{N=window.RiseNat&&window.RiseNat.poner?window.RiseNat:null}catch(e){}
 const mal=e=>{try{errNote(e,'guardado')}catch(_){}},sn=s=>{try{const o=JSON.parse(s);return o&&typeof o==='object'?o.sn|0:-1}catch(e){return-1}};
 const claves=()=>{const r=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(P)&&k!==E)r.push(k)}}catch(e){mal(e)}return r};
 if(N)try{const nk=JSON.parse(N.claves()||'[]').filter(k=>k.startsWith(P)),lk=claves(),a=localStorage.getItem(K),b=nk.includes(K)?N.leer(K):null,na=a?sn(a):-1,nb=b?sn(b):-1;
  // la copia de los archivos es más nueva: pasa al navegador. Si no, al revés (la primera vez, o si algún archivo no se llegó a escribir)
  if(nb>na)for(const k of nk){const v=N.leer(k);if(v!=null)localStorage.setItem(k,v)}
  else for(const k of nk)if(!lk.includes(k))N.sacar(k);
  for(const k of lk)if(nb<=na?na>nb||!nk.includes(k):!nk.includes(k))N.poner(k,localStorage.getItem(k))}catch(e){mal(e)}
 let fin=false;
 return{app:!!N,claves,
  pone(k,v){if(fin)return;try{localStorage.setItem(k,v)}catch(e){if(!N)throw e;mal(e)}if(N)try{N.poner(k,v)}catch(e){mal(e)}},
  saca(k){if(fin)return;try{localStorage.removeItem(k)}catch(e){mal(e)}if(N)try{N.sacar(k)}catch(e){mal(e)}},
  lee(k){try{return localStorage.getItem(k)}catch(e){return null}},
  // espera a que esté todo en el disco (antes de recargar el juego)
  firme(){if(N)try{N.firme()}catch(e){mal(e)}},
  // se cargó otra partida y el juego está por reiniciar: lo que quedó en memoria ya no se guarda
  cierra(){fin=true}}})();
