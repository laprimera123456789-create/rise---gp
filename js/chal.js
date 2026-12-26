'use strict';
/* ================= desafío del día =================
   Uno por día, igual para todos: la fecha local es la semilla de categoría, pista, hora y objetivo.
   Cumplirlo paga una vez por día; los días seguidos suben el premio (hasta +100 % a los cinco días). */
const CHK=[
 {k:'rem',n:{es:'Remontada',en:'Comeback',pt:'Recuperação'},d:{es:'Largás último. Terminá en el podio.',en:'You start last. Finish on the podium.',pt:'Você larga em último. Termine no pódio.'}},
 {k:'win',n:{es:'Victoria',en:'Victory',pt:'Vitória'},d:{es:'Ganá la carrera.',en:'Win the race.',pt:'Vença a corrida.'}},
 {k:'clean',n:{es:'Carrera limpia',en:'Clean race',pt:'Corrida limpa'},d:{es:'Terminá entre los cinco primeros sin tocar a nadie y sin advertencias por límites de pista.',en:'Finish in the top five without touching anyone and without track-limits warnings.',pt:'Termine entre os cinco primeiros sem tocar em ninguém e sem advertências por limites de pista.'}},
 {k:'tt',n:{es:'Contra el reloj',en:'Against the clock',pt:'Contra o relógio'},d:{es:'Contrarreloj de 5 vueltas: bajá de la marca de oro.',en:'5-lap time trial: beat the gold time.',pt:'Contra o relógio de 5 voltas: fique abaixo da marca de ouro.'}}];
const dayKey=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
function chalToday(){const day=dayKey(),r=rng(hashS('chal'+day)),ci=Math.floor(r()*CATS.length),tr0=typeTracks(CATS[ci].type),ti=tr0[Math.floor(r()*tr0.length)],tod=Math.floor(r()*4),k=Math.floor(r()*CHK.length);
 const T=TRACKS[ti],tg=medalTargets(T.id,CATS[ci].id),gold=tg.length?tg[1].t:null;
 return{day,ci,ti,tod,ty:CHK[k].k==='tt'&&!gold?'win':CHK[k].k,gold}}
function chalState(){if(!S.chal)S.chal={last:0,n:0};return S.chal}
const chalDone=()=>chalState().last===dayKey();
function chalStreak(){const c=chalState();return c.last===dayKey()||c.last===dayKey(Date.now()-864e5)?c.n:0}
function chalReward(c){const base=Math.round(prizeOf(0,c.ci,'race')*.8/10)*10,n=Math.min(4,chalStreak()+(chalDone()?0:1)-1);return Math.round(base*(1+.25*Math.max(0,n))/10)*10}
const chalInfo=ty=>CHK.find(x=>x.k===ty);
function chalText(c){const t=L(chalInfo(c.ty).d);return c.ty==='tt'?t.replace(/\.$/,' ('+fmt(c.gold)+').'):t}
function chalCfg(c){if(c.ty==='tt')return{mode:'tt',ci:c.ci,ti:c.ti,tod:c.tod,laps:5,field:[],chal:c};
 const field=quickField(c.ci);return Object.assign({mode:'race',ci:c.ci,ti:c.ti,tod:c.tod,laps:lapsFor(c.ci,c.ti),field,chal:c},c.ty==='rem'?{slot:field.length}:{})}
// se evalúa al terminar; devuelve la fila para el resumen de resultados y el premio
function chalEval(pos,o){const c=RC.chal;if(!c)return null;const k=player;let ok=!o.dnf;
 if(c.ty==='rem')ok=ok&&pos<3;else if(c.ty==='win')ok=ok&&pos===0;else if(c.ty==='clean')ok=ok&&pos<5&&!(k.tlN>0)&&!(k.hits>0);else if(c.ty==='tt')ok=isFinite(k.best)&&k.best<=c.gold;
 const today=c.day===dayKey(),first=ok&&today&&!chalDone();let coins=0;
 if(first){coins=chalReward(c);const s=chalState();s.n=s.last===dayKey(Date.now()-864e5)?s.n+1:1;s.last=c.day}
 const why=!ok&&c.ty==='clean'&&!o.dnf&&pos<5?(k.hits>0?L({es:' (hubo contacto)',en:' (there was contact)',pt:' (houve contato)'}):L({es:' (límites de pista)',en:' (track limits)',pt:' (limites de pista)'})):'';
 return{ok,coins,row:[L({es:'Desafío del día',en:'Daily challenge',pt:'Desafio do dia'}),ok?(first?L({es:'Cumplido, ',en:'Done, ',pt:'Cumprido, '})+'+'+money(coins)+(chalState().n>1?L({es:`, ${chalState().n} días seguidos`,en:`, ${chalState().n}-day streak`,pt:`, ${chalState().n} dias seguidos`}):''):L({es:'Cumplido',en:'Done',pt:'Cumprido'})):L({es:'No cumplido',en:'Not done',pt:'Não cumprido'})+why]}}
// ficha para la pantalla de carrera rápida
function chalCard(){const c=chalToday(),C=CATS[c.ci],T=TRACKS[c.ti],i=chalInfo(c.ty),st=chalStreak(),done=chalDone();
 return `<h3>${esc(L(i.n))}</h3><p class="chd">${esc(chalText(c))}</p><div class="qst chq"><div><b>${esc(C.sh)}</b><span>${esc(T.n)}</span></div><div><b>${esc(tr(TOD[c.tod]))}</b><span>${L({es:'Hora',en:'Time',pt:'Hora'})}</span></div><div><b>${done?L({es:'Hecho',en:'Done',pt:'Feito'}):money(chalReward(c))}</b><span>${done?L({es:'Volvé mañana',en:'Come back tomorrow',pt:'Volte amanhã'}):st?L({es:`Racha de ${st} ${st>1?'días':'día'}`,en:`${st}-day streak`,pt:`Sequência de ${st} ${st>1?'dias':'dia'}`}):L({es:'Premio',en:'Reward',pt:'Prêmio'})}</span></div></div>`}
