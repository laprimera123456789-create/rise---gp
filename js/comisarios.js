'use strict';
/* ================= sanciones y comisarios deportivos =================
   Los comisarios revisan cada choque entre dos autos con las guías de la FIA para 2026 (la de sanciones y la de conducta en pista), simplificadas:
   1. De cada auto se guardan los últimos dos segundos: por dónde iba, a qué velocidad, si frenaba y cuánto se corrió hacia el otro.
   2. Después del golpe se espera a ver las consecuencias: lugares perdidos, salida de pista, trompo, piezas rotas, abandono.
   3. Solo hay sanción si uno es «total o mayormente» responsable; si la culpa se reparte, es un incidente de carrera.
   Un roce sin consecuencias no se sanciona, y un golpe fuerte y claro son 5 s aunque el otro no pierda nada. Con consecuencias, en fórmulas son 10 s, o 5 s si el golpe o la consecuencia fueron leves o la pista está
   mojada; 20 s, lo mismo que una pasada por boxes, si fue temerario. En karting son 5 o 10 s. En la primera vuelta, con todos juntos, solo se sanciona lo
   grave. Las de 5 y 10 s se cumplen en la parada siguiente, con el auto quieto y sin que nadie lo toque; si no hay otra parada, se suman al final.
   Lo agregado al reglamento: si el choque solo te dio un lugar, podés devolverlo y no hay sanción (la FIA lo prevé para las ventajas por salir de la pista). */

/* ---------- las sanciones de cada auto (choques, límites de pista y dos compuestos) ----------
   k.san: t qué fue (co choque, tl límites de pista, go no usar dos compuestos) · s segundos · lap vuelta · sv ya cumplida en boxes */
const penDe=k=>{let s=0;for(const x of k.san)if(!x.sv)s+=x.s;return s},penTot=k=>k.san.reduce((a,x)=>a+x.s,0),
 // las que se cumplen parado en el box. Las de 20 s equivalen a una pasada por boxes y van al tiempo final
 penPar=k=>{let s=0;for(const x of k.san)if(!x.sv&&x.s<=10)s+=x.s;return s};
function penPon(k,x){x.lap=x.lap||clamp(k.lap,1,laps);k.san.push(x);if(k.fin)k.ft+=x.s}
function penBox(k){const s=penPar(k);if(s)for(const x of k.san)if(x.s<=10)x.sv=1;return s}
// marca para la tabla: los segundos pendientes; los que ya cumplió en boxes, con tilde
const penMk=k=>{const p=penDe(k),t=penTot(k);return p?`<span class="snc">+${p}</span>`:t?`<span class="snc ok">${t}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.4 4.9 9.2 10 3.2"/></svg></span>`:''};

/* ---------- la revisión de los choques ---------- */
const COM={on:false,sim:false,I:[],L:[],a:0,fin:false};
const comOn=()=>!!(RC&&(RC.mode==='race'||RC.mode==='career')&&!RC.tut&&karts.length>1&&(!SIM||COM.sim)&&(S.set.com??1));
// muestras de cada auto: [tiempo, metros recorridos, lugar a lo ancho, lo mismo contado desde la trazada, velocidad, freno, fuera de pista]
const COMN=24,COMW=7;
const comS=k=>{const i=k.idx;return k.prog*trk.ds+(k.x-trk.px[i])*trk.tx[i]+(k.z-trk.pz[i])*trk.tz[i]};
const comYaw=k=>{let a=k.h+(k.yO||0)-Math.atan2(trk.tx[k.idx],trk.tz[k.idx]);while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const comRit=k=>Math.max(0,k.vf)/Math.max(8,k.vt[k.idx]);// ritmo: velocidad sobre la que corresponde ahí
function comReset(){COM.on=comOn();COM.I=[];COM.L=[];COM.a=0;COM.fin=false;for(const k of karts){k.hist=COM.on?new Float32Array(COMN*COMW):null;k.hn=0;k.gol=null;k.gT=-9}}
function comMira(k){const h=k.hist;if(!h)return;const o=(k.hn++%COMN)*COMW;h[o]=raceT;h[o+1]=comS(k);h[o+2]=k.d;h[o+3]=k.d-trk.lo[k.idx];h[o+4]=k.vf;h[o+5]=k.brkIn;h[o+6]=k.off?1:0}
// cómo venía hace «a» segundos (la muestra más cercana)
function comAt(k,a){const h=k.hist,n=Math.min(k.hn,COMN),t=raceT-a;let b=-1,m=1e9;for(let i=0;i<n;i++){const e=Math.abs(h[i*COMW]-t);if(e<m){m=e;b=i}}if(b<0)return{s:comS(k),d:k.d,e:k.d-trk.lo[k.idx],v:k.vf,b:k.brkIn};const o=b*COMW;return{s:h[o+1],d:h[o+2],e:h[o+3],v:h[o+4],b:h[o+5]}}
const comFuera=(k,a)=>{const h=k.hist,n=Math.min(k.hn,COMN);for(let i=0;i<n;i++)if(raceT-h[i*COMW]<a&&h[i*COMW+6])return true;return false};
// lo llama carContact en cada golpe (hit: velocidad con que se encuentran, m/s). Los toques seguidos de los mismos dos autos son un solo incidente
function comGolpe(A,B,hit){if(state!=='race')return;
 if(!COM.on){if(hit>.8)A.gT=B.gT=raceT;return}
 if(A.fin||B.fin||A.dnf||B.dnf||A.pitPh||B.pitPh)return;let I=null;for(const o of COM.I)if(o.a===A&&o.b===B&&raceT-o.tu<2.5){I=o;break}
 if(!I){if(hit<.3)return;I=comAbre(A,B);COM.I.push(I)}I.tu=raceT;if(hit>I.h)I.h=hit;
 if(hit>.8){/* gT: a quien sacaron de la pista no se le cuenta la salida como límite de pista */if(I.q<.7)I.f.gT=raceT;if(I.q>.3)I.l.gT=raceT}
 if(hit>1.5){const v=I.q>=.7?I.l:I.q<=.3?I.f:null;/* al que empujaron: si enseguida choca a otro, no es culpa suya */if(v)v.gol={t:raceT,de:v===A?B:A}}}
/* reparto de la culpa en el momento del primer toque. l es el que va adelante y f el que va atrás; q, la parte de culpa de f (0 a 1).
   p: cuánto atrás va, en distancias entre ejes. Desde 1, la trompa de uno está detrás de las ruedas traseras del otro: es un alcance.
   Hasta .42, el eje delantero del que ataca llegó al espejo del otro: se ganó el lugar y hay que dejarle el ancho de un auto.
   Motivos: at de atrás · ci cerró el paso · in se tiró por adentro · an se abrió · re volvió a la pista encima · cm en contramano */
function comAbre(A,B){const sa=comS(A),sb=comS(B),[l,f]=sa>=sb?[A,B]:[B,A],F=l.T.type!=='kart',p=Math.abs(sa-sb)/l.eje,L=comAt(l,.7),G=comAt(f,.7),g=G.d-L.d,sd=Math.sign(Math.abs(g)>.35?g:f.d-l.d)||1,
  // lo que se arrimó cada uno al otro en ese tiempo: contado desde la trazada (m) y sobre la pista (r)
  ml=sd*(l.d-trk.lo[l.idx]-L.e),mf=-sd*(f.d-trk.lo[f.idx]-G.e),rl=Math.max(0,sd*(l.d-L.d)),rf=Math.max(0,-sd*(f.d-G.d)),mv=F?1:.5,fila=Math.abs(g)<(l.anc+f.anc)*.4,
  c=trk.kl[l.idx],cv=Math.abs(c)>(F?.004:.012),/* lado de adentro de la curva */ad=cv?-Math.sign(c):0,W=trk.W/2+.3,dv=G.v-L.v,
  /* el de adelante anda muy por debajo del ritmo del lugar: rara vez se lo puede esquivar */lento=raceT>12&&l.vf<.68*l.vt[l.idx]&&f.vf>1.2*l.vf;
 let q=.5,m='at',n='ci';
 if(p>=.95){const cr=!fila&&ml>mv;/* se le cruzó */q=.95;if(cr&&ml>1.5*Math.max(0,mf))q=ml>1.6*mv||L.b>.2?.2:.45;else if(lento||cr&&ml>.7*mf)q=.5}
 else if(p>.42){const den=ad&&sd===ad;m=den?'in':'ci';if(mf>.7*mv&&mf>1.5*Math.max(0,ml))q=.9;else if(ml>mv&&ml>1.5*Math.max(0,mf)&&!cv)q=.15;else if(ml>1.6*mv)q=.3;else q=den&&dv>(F?5:2.5)?.85:.55}
 else{const t=rl+rf,hl=W-(sd*l.d+l.anc/2),hf=W-(-sd*f.d+f.anc/2);let s=t<.3?.5:rl/t;/* a la par: pesa quién se movió y si le dejó al otro el ancho de un auto */if(hl<f.anc)s+=.15;else if(hl>f.anc+.7)s-=.15;if(hf<l.anc)s-=.15;else if(hf>l.anc+.7)s+=.15;q=1-clamp(s,0,1);n=ad&&-sd===ad?'an':'ci';m=ad&&sd===ad?'an':'ci'}
 // un auto cruzado ya no maneja: ni él ni quien se lo encuentra
 if(Math.abs(comYaw(l))>.7)q=Math.min(q,.5);if(Math.abs(comYaw(f))>.7)q=.5;
 // el que vuelve a la pista tiene que esperar que pase el que viene
 const vl=comFuera(l,1.3)&&Math.abs(l.d)<Math.abs(L.d)-.3,vf=comFuera(f,1.3)&&Math.abs(f.d)<Math.abs(G.d)-.3;if(vl!==vf&&!(vl?l:f).gol){if(vl){q=.1;n='re'}else{q=.9;m='re'}}
 // el jugador en contramano y andando: es suyo
 let cm=false;for(const k of[l,f])if(k===player&&Math.abs(comYaw(k))>1.9&&k.vf>6){cm=true;q=k===f?.95:.05;m=n='cm'}
 const X=q>=.7?f:q<=.3?l:null;/* venía empujado por un tercero */let ca=null;if(X&&X.gol&&raceT-X.gol.t<1.2&&X.gol.de!==(X===l?f:l)){ca=X.gol.de;q=.5}
 const est=k=>{const r=Math.max(.05,comRit(k));return{k,off:0,y:0,dm:dmTotal(k),v:r,v0:r}};
 return{a:A,b:B,l,f,F,t:raceT,tu:raceT,h:0,q,p,m,n,cm,ca,lap:Math.max(1,l.lap),dv,X:[est(l),est(f)],S:karts.map(comS),ini:raceT<40&&l.lap<=1,agua:CLI.on&&CLI.ag>.12,fin:6,pr:0,av:0,dev:0,dvt:0}}
// consecuencias para uno de los dos: 0 ninguna, 1 leve, 2 clara, 3 grave. Un lugar perdido cuenta solo si además perdió ritmo: si no, lo pasaron y ya
// sin: no cuenta el lugar que le ganó ese auto (para saber qué quedaría si se lo devuelve)
function comDano(I,x,sin){const k=x.k,s0=I.S[karts.indexOf(k)],s1=comS(k);let n=0;if(!k.pitPh&&!k.fin)karts.forEach((o,i)=>{if(o!==k&&o!==sin&&!o.dnf&&!o.pitPh&&I.S[i]<s0&&comS(o)>s1)n++});
 const dm=dmTotal(k)-x.dm,sp=x.y>.9,off=x.off>.5,per=x.v<.72*x.v0;Object.assign(x,{n,rot:dm>.2,sp,af:off});
 return k.dnf||sp&&n>3||dm>.55?3:sp||n&&(off||dm>.2)||n>1&&per?2:off||dm>.2||n&&per?1:0}
// segundos según el golpe y la consecuencia
function comPena(I,n){const F=I.F,lev=I.h<(F?3:2.5);/* un golpe fuerte y claro se sanciona aunque el otro no haya perdido nada */if(!n)return I.h>=6&&!I.ini&&!I.agua&&Math.abs(I.q-.5)>=.35?5:0;if(I.cm)return F?20:10;
 if(I.ini)return n===3&&I.h>=8?10:n===3&&I.h>=4||n===2&&I.h>=(F?7:5)?5:0;
 if(F)return n===1?lev?0:5:n===2?lev||I.agua?5:10:I.h>=12&&I.dv>8&&I.q>=.85?20:lev&&I.agua?5:10;return n===1?I.h<4?0:5:n===2?5:10}
// cómo está el caso ahora: C responsable, V el otro, n consecuencia, s segundos
function comVe(I){const C=I.q>=.7?I.f:I.q<=.3?I.l:null,V=C?C===I.l?I.f:I.l:null,n=C?comDano(I,I.X[V===I.l?0:1]):Math.max(comDano(I,I.X[0]),comDano(I,I.X[1]));return{C,V,n,s:C?comPena(I,n):0}}
function comTick(dt){if(!COM.on||state!=='race')return;if((COM.a+=dt)>=.1){COM.a=0;for(const k of karts)if(!k.dnf&&!k.pitPh)comMira(k)}
 for(let i=COM.I.length;i--;){const I=COM.I[i],e=raceT-I.t;for(const x of I.X){const k=x.k;if(k.off)x.off+=dt;x.y=Math.max(x.y,Math.abs(comYaw(k)));if(e<3&&!k.pitPh)x.v=Math.min(x.v,comRit(k))}
  if(e>I.fin||I.a.fin||I.b.fin||!SIM&&e>1.2&&(I.a===player||I.b===player)&&raceT>=I.pr&&comSigue(I,e)){COM.I.splice(i,1);comFalla(I,comVe(I))}}}
// choque con el jugador, mientras se revisa: se avisa y, si solo le ganó el lugar, puede devolverlo. Devuelve true si ya se puede decidir
function comSigue(I,e){I.pr=raceT+.25;const r=comVe(I),o=I.a===player?I.b:I.a;
 if(I.dev){if(comS(r.V)>comS(player)+1){I.dvt=1;return true}return false}
 if(r.C===player&&r.s&&!I.cm&&!r.V.dnf&&!r.V.pitPh&&I.S[karts.indexOf(r.V)]>I.S[karts.indexOf(player)]&&comS(r.V)<comS(player)&&comS(player)-comS(r.V)<90&&!comPena(I,comDano(I,I.X[r.V===I.l?0:1],player))){
  I.dev=I.av=1;I.fin=e+9;flash(L({es:`Le ganaste el lugar a ${o.short} con el choque: devolvelo o son ${r.s} s`,en:`You took the place from ${o.short} with the contact: give it back or it is ${r.s} s`,pt:`Você ganhou a posição de ${o.short} com a batida: devolva ou são ${r.s} s`}),3200,true);snd('deny');return false}
 if(!I.av&&(r.s||r.n>1)){I.av=1;flash(L({es:`Choque con ${o.short}: lo revisan los comisarios`,en:`Contact with ${o.short}: under investigation`,pt:`Batida com ${o.short}: os comissários vão analisar`}),1900,true)}return false}
// la decisión
function comFalla(I,r){const{C,V,n}=r,ab=!!(C&&C.dnf&&r.s),s=ab?0:r.s,F=I.F,P=I.a===player||I.b===player;if(I.h<(F?1.2:1.6)&&n<2&&!I.av)return;/* un roce */
 const x=C?I.X[V===I.l?0:1]:I.X[0].n+I.X[0].sp*2+(I.X[0].k.dnf?9:0)>=I.X[1].n+I.X[1].sp*2+(I.X[1].k.dnf?9:0)?I.X[0]:I.X[1],
  c={t:I.t,lap:I.lap,C,V,ab,a:I.a,b:I.b,m:C===I.f?I.m:I.n,n,s,h:I.h,q:I.q,ca:I.ca,dv:I.dvt,x:{k:x.k,n:x.n,sp:x.sp,af:x.af,rot:x.rot,dnf:x.k.dnf},
   // por qué fueron menos segundos de los que correspondían
   at:C&&n&&!ab&&s<comPena(Object.assign({},I,{ini:false,agua:false,h:Math.max(I.h,F?3:4)}),n)?I.ini?'ini':I.agua?'agua':'leve':'',ver:s>0||ab||P&&(n>0||I.av||I.h>=(F?3:4))||n>1};
 COM.L.push(c);if(s){c.p={t:'co',s,lap:I.lap};penPon(C,c.p)}if(!SIM)comDice(I,c)}
// los avisos: siempre si toca al jugador; entre rivales, por radio y solo si pelean cerca
function comDice(I,c){const{C,V,s}=c,o=I.a===player?I.b:I.a,dice=(t,ms=2600)=>COM.fin?setTimeout(()=>flash(t,ms,true),2700):flash(t,ms,true);
 if(I.a===player||I.b===player){
  if(s&&C===player){dice(L({es:`${s} s de penalización por el choque con ${o.short}`,en:`${s} s penalty for the collision with ${o.short}`,pt:`${s} s de punição pela batida com ${o.short}`}));if(!COM.fin){snd('deny');vib(60)}
   const par=s<=10&&RC.box&&!player.fin&&laps-player.lap>0&&(tyDebe(player)||player.pitReq);
   radSay(()=>par&&penPar(player)?L({es:`Nos dieron ${s} s por el choque con ${o.short}. Los cumplimos en la próxima parada.`,en:`We got ${s} s for the contact with ${o.short}. We serve it at the next stop.`,pt:`Recebemos ${s} s pela batida com ${o.short}. Cumprimos na próxima parada.`}):L({es:`Nos dieron ${s} s por el choque con ${o.short}. Se suman al final: hay que sacarle más de ${penDe(player)} s al de atrás.`,en:`We got ${s} s for the contact with ${o.short}. It is added at the end: we need more than ${penDe(player)} s over the car behind.`,pt:`Recebemos ${s} s pela batida com ${o.short}. Somam no final: é preciso abrir mais de ${penDe(player)} s para quem vem atrás.`}),3,'san',4,()=>!player.fin)}
  else if(s)dice(L({es:`${C.short}: ${s} s de penalización por chocarte`,en:`${C.short}: ${s} s penalty for hitting you`,pt:`${C.short}: ${s} s de punição por bater em você`}));
  else if(c.dv)dice(L({es:'Devolviste el lugar: sin sanción',en:'Place given back: no penalty',pt:'Você devolveu a posição: sem punição'}),2200);
  else if(I.av&&!player.dnf)dice(C?L({es:`Choque con ${o.short}: sin sanción`,en:`Contact with ${o.short}: no penalty`,pt:`Batida com ${o.short}: sem punição`}):L({es:`Incidente de carrera con ${o.short}: sin sanción`,en:`Racing incident with ${o.short}: no penalty`,pt:`Incidente de corrida com ${o.short}: sem punição`}),2200);return}
 if(!s||COM.fin)return;const R=ranking(),d=R.indexOf(C)-R.indexOf(player);if(Math.abs(d)>4&&R.indexOf(C)>2)return;
 radSay(()=>L({es:`${s} s de penalización para ${C.short} por chocar a ${V.short}.`,en:`${s} s penalty for ${C.short} for hitting ${V.short}.`,pt:`${s} s de punição para ${C.short} por bater em ${V.short}.`})+(C.prog>player.prog&&penDe(C)&&!C.pitPh&&radG(C)<penDe(C)+12?L({es:` Si terminás a menos de ${penDe(C)} s, le ganás el lugar.`,en:` Finish within ${penDe(C)} s and you take the place.`,pt:` Se você terminar a menos de ${penDe(C)} s, ganha a posição.`}):''),2,'sanR',15,()=>!C.dnf&&!player.fin)}
// al cruzar la meta (o abandonar) se decide todo lo pendiente con lo que se vio hasta ahí, así la clasificación sale corregida
function comCierra(){if(!COM.on||COM.fin)return;COM.fin=true;const Q=COM.I;COM.I=[];for(const I of Q)comFalla(I,comVe(I))}
// la lupa (Phosphor Icons, MIT): lo están revisando
const COMLU='<span class="snc rv"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z"/></svg></span>';
const comRev=k=>COM.on&&COM.I.some(I=>(I.a===k||I.b===k)&&(I.av||raceT-I.t>1.2&&I.h>1.5&&comVe(I).s>0));

/* ---------- la revisión del final: qué decidieron y por qué ---------- */
const COMT={// [vos chocaste a V, C te chocó, C chocó a V]
 at:{es:['Chocaste de atrás a V','C te chocó de atrás','C chocó de atrás a V'],en:['You ran into the back of V','C ran into the back of you','C ran into the back of V'],pt:['Você bateu por trás em V','C bateu em você por trás','C bateu por trás em V']},
 ci:{es:['Le cerraste el paso a V','C te cerró el paso','C le cerró el paso a V'],en:['You squeezed V','C squeezed you','C squeezed V'],pt:['Você fechou V','C fechou você','C fechou V']},
 in:{es:['Te tiraste por adentro y chocaste a V','C se tiró por adentro y te chocó','C se tiró por adentro y chocó a V'],en:['You dived inside and hit V','C dived inside and hit you','C dived inside and hit V'],pt:['Você se jogou por dentro e bateu em V','C se jogou por dentro e bateu em você','C se jogou por dentro e bateu em V']},
 an:{es:['Te abriste y chocaste a V','C se abrió y te chocó','C se abrió y chocó a V'],en:['You ran wide into V','C ran wide into you','C ran wide into V'],pt:['Você abriu e bateu em V','C abriu e bateu em você','C abriu e bateu em V']},
 re:{es:['Volviste a la pista encima de V','C volvió a la pista encima tuyo','C volvió a la pista encima de V'],en:['You rejoined into the path of V','C rejoined into your path','C rejoined into the path of V'],pt:['Você voltou à pista em cima de V','C voltou à pista em cima de você','C voltou à pista em cima de V']},
 cm:{es:['Ibas en contramano y chocaste a V','C iba en contramano y te chocó','C iba en contramano y chocó a V'],en:['You were going the wrong way and hit V','C was going the wrong way and hit you','C was going the wrong way and hit V'],pt:['Você ia na contramão e bateu em V','C ia na contramão e bateu em você','C ia na contramão e bateu em V']}};
const comNom=k=>`<b>${esc(k.short||k.name)}</b>`;
function comTexto(c){const en=LANG==='en',g=COMT[c.m]||COMT.at;if(!c.C){const o=c.a===player?c.b:c.b===player?c.a:null;return o?en?`Contact between you and ${comNom(o)}`:PTB?`Batida entre você e ${comNom(o)}`:`Choque entre vos y ${comNom(o)}`:en?`Contact between ${comNom(c.a)} and ${comNom(c.b)}`:PTB?`Batida entre ${comNom(c.a)} e ${comNom(c.b)}`:`Choque entre ${comNom(c.a)} y ${comNom(c.b)}`}
 return (g[LANG]||g.es)[c.C===player?0:c.V===player?1:2].replace(/\b[CV]\b/g,x=>comNom(x==='C'?c.C:c.V))}
// las consecuencias para el que recibió el golpe y, si las hubo, las atenuantes
function comDet(c){const x=c.x,y=x.k===player?0:1,en=LANG==='en',T=[],q=x.n>1;
 if(x.dnf)T.push(en?'retired':PTB?'abandonou':['abandonaste','abandonó'][y]);else{if(x.sp)T.push(en?'spun':PTB?'rodou':['hiciste un trompo','hizo un trompo'][y]);else if(x.af)T.push(en?'went off':PTB?'saiu da pista':['te fuiste de la pista','se fue de la pista'][y]);
  if(x.n)T.push(en?`lost ${x.n} ${q?'places':'place'}`:PTB?`perdeu ${x.n} ${q?'posições':'posição'}`:`${['perdiste','perdió'][y]} ${x.n} ${q?'lugares':'lugar'}`);if(x.rot)T.push(en?'picked up damage':PTB?'ficou com danos':['quedaste con daños','quedó con daños'][y])}
 let t=T.length?(y?esc(x.k.short)+' ':en?'you ':PTB?'você ':'')+(T.length<2?T[0]:T.slice(0,-1).join(', ')+(en?' and ':PTB?' e ':' y ')+T[T.length-1]):'';
 const k=c.dv&&!c.s?L({es:'devolviste el lugar',en:'you gave the place back',pt:'você devolveu a posição'}):c.ca?L({es:`venía empujado por ${esc(c.ca.short)}`,en:`pushed by ${esc(c.ca.short)}`,pt:`vinha empurrado por ${esc(c.ca.short)}`}):{ini:L({es:'atenuante: primera vuelta',en:'mitigating: first lap',pt:'atenuante: primeira volta'}),agua:L({es:'atenuante: pista mojada',en:'mitigating: wet track',pt:'atenuante: pista molhada'}),leve:c.s?L({es:'atenuante: golpe leve',en:'mitigating: light contact',pt:'atenuante: toque leve'}):L({es:'golpe leve',en:'light contact',pt:'toque leve'})}[c.at]||'';
 t=[t,k].filter(Boolean).join('. ').replace(/(^|\. )(.)/g,(_,a,b)=>a+b.toUpperCase());return t||(c.s?L({es:'Golpe fuerte, sin más consecuencias',en:'Heavy contact, no further consequences',pt:'Batida forte, sem mais consequências'}):L({es:'Sin consecuencias',en:'No consequences',pt:'Sem consequências'}))}
function comFilas(){const en=LANG==='en',F=COM.L.filter(c=>c.ver).map(c=>({t:c.t,lap:c.lap,me:c.a===player||c.b===player,h:comTexto(c),d:comDet(c),s:c.s,sv:c.p&&c.p.sv,no:c.ab?L({es:'Ya había abandonado',en:'Already retired',pt:'Já havia abandonado'}):c.C?L({es:'Sin sanción',en:'No penalty',pt:'Sem punição'}):L({es:'De carrera',en:'Racing',pt:'De corrida'})}));
 for(const k of karts){const me=k===player,tl=k.san.filter(x=>x.t==='tl'),go=k.san.find(x=>x.t==='go');
  if(tl.length){const s=tl.reduce((a,x)=>a+x.s,0),sv=tl.every(x=>x.sv);F.push({t:1e5+tl[tl.length-1].lap,lap:tl[tl.length-1].lap,me,h:en?`${me?'You':comNom(k)} exceeded track limits ${k.tlN} times`:PTB?`${me?'Você':comNom(k)} passou dos limites de pista ${k.tlN} vezes`:`${me?'Superaste':comNom(k)+' superó'} los límites de pista ${k.tlN} veces`,d:L({es:'Tres avisos y 5 s por cada una de las siguientes',en:'Three warnings, then 5 s for each one after that',pt:'Três avisos e 5 s por cada uma das seguintes'}),s,sv})}
  if(go)F.push({t:2e5,lap:go.lap,me,h:en?`${me?'You':comNom(k)} did not use two compounds`:PTB?`${me?'Você':comNom(k)} não usou dois compostos`:me?'No usaste dos compuestos':`${comNom(k)} no usó dos compuestos`,d:L({es:'Es obligatorio en carreras con pista seca',en:'Mandatory in dry races',pt:'É obrigatório em corridas com pista seca'}),s:go.s})}
 return F.sort((a,b)=>a.lap-b.lap||a.t-b.t)}
function comHTML(){const F=comFilas(),en=LANG==='en';if(!F.length)return`<p class="anote">${COM.on?en?'Clean race: the stewards had nothing to penalise.':PTB?'Corrida limpa: os comissários não precisaram punir ninguém.':'Carrera limpia: los comisarios no tuvieron que sancionar a nadie.':en?'No penalties. Collision reviews are off in Settings.':PTB?'Sem punições. A análise de batidas está desligada em Ajustes.':'Sin sanciones. La revisión de choques está apagada en Ajustes.'}</p>`;
 return`<ol class="coml">`+F.map((f,i)=>`<li class="${f.me?'me':''}" style="--i:${i}"><span class="cv">${en?'L':'V'}${f.lap}</span><div><p>${f.h}</p><small>${f.d}</small></div><span class="cs">${f.s?`<span class="snc${f.sv?' ok':''}">+${f.s} s</span><small>${f.sv?L({es:'Cumplida en boxes',en:'Served in the pits',pt:'Cumprida nos boxes'}):L({es:'Al tiempo final',en:'Added to the time',pt:'No tempo final'})}</small>`:`<em>${f.no}</em>`}</span></li>`).join('')+'</ol>'}
