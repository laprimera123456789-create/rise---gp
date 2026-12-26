'use strict';
/* ================= dirección de carrera: auto de seguridad virtual y límites de pista =================
   VSC: cuando un auto pierde la nariz y quedan restos en la pista, Dirección de Carrera neutraliza la carrera.
   Todos quedan limitados a ~50 % de su velocidad máxima (el tope solo pesa en rectas y curvas rápidas, como el delta real),
   sin DRS. Parar en boxes cuesta menos tiempo relativo, así que la IA con neumáticos gastados aprovecha.
   Límites de pista: cada salida con ventaja (sin perder velocidad, sin pasar por la grava) es una advertencia.
   Tres advertencias = bandera blanca y negra; desde la cuarta, 5 s cada una. La vuelta con salida no cuenta como récord. */
const VSC={on:false,t:0,f:.5,n:0,warn:false};
const vscOk=()=>RC&&RC.dmg&&(RC.mode==='race'||RC.mode==='career')&&state==='race'&&!SIM;
function vscReset(){VSC.on=false;VSC.t=0;VSC.n=0;VSC.warn=false;vscHud()}
function vscDebris(k){if(!vscOk()||VSC.on||raceT<6)return;const lead=ranking()[0];if(lead&&lead.lap>=laps)return;
 if(VSC.n>=2||rnd()>.75)return;// no siempre: a veces los restos quedan fuera de la trazada
 setTimeout(()=>{if(!vscOk()||VSC.on)return;vscStart()},1200+rnd()*900)}
function vscStart(){VSC.on=true;VSC.n++;VSC.t=16+rnd()*7;VSC.warn=false;
 flash(L({es:'Auto de seguridad virtual: bajá el ritmo',en:'Virtual safety car: slow down',pt:'Safety car virtual: baixe o ritmo',it:'Virtual safety car: rallenta',fr:'Voiture de sécurité virtuelle : ralentis',de:'Virtuelles Safety-Car: langsamer'}),2400,true);snd('deny');vscHud();
 // con la carrera neutralizada, la parada cuesta menos: la IA con desgaste entra en esta vuelta
 if(RC.pit)for(const k of karts){if(k.ai&&k!==player&&!k.pitDone&&!k.pitReq&&!k.fin&&k.tw>.45&&k.lap<laps&&!cliEspera(k))k.pitReq=true}
 if(player&&vscConv(player)){const k=player;setTimeout(()=>{if(player===k&&vscConv(k))radSay(()=>L({es:`Box, box. Con el VSC la parada cuesta menos: ponemos ${gomN(tyPick(k))}.`,en:`Box, box. The stop is cheaper under the VSC: we fit ${gomN(tyPick(k))}.`,pt:`Box, box. Com o VSC a parada custa menos: vamos colocar ${gomN(tyPick(k))}.`,it:`Box, box. Con la VSC la sosta costa meno: montiamo ${gomN(tyPick(k))}.`,fr:`Box, box. Avec la VSC, l’arrêt coûte moins cher : on monte ${gomN(tyPick(k))}.`,de:`Box, Box. Unter VSC kostet der Stopp weniger: Wir ziehen ${gomN(tyPick(k))} auf.`})+radBoxHint(),3,'vscb',30,()=>vscConv(k))||flash(L({es:'Parada barata: tocá Boxes',en:'Cheap stop: tap Pits',pt:'Parada barata: toque em Boxes',it:'Sosta conveniente: tocca Box',fr:'Arrêt avantageux : touche Stands',de:'Günstiger Stopp: auf Box tippen'}),2000,true)},2600)}}
// parar con el auto de seguridad virtual solo es más barato si la parada sirve para algo y se llega a la entrada antes de que termine
const vscConv=k=>VSC.on&&state==='race'&&!!RC.pit&&k.lap<laps&&!k.pitReq&&!k.pitPh&&!k.fin&&!k.dnf&&!!boxSirve(k)&&vscLlega(k)&&(!cliEspera(k)||cliPide(k)>=0);
function vscTick(dt){if(!VSC.on)return;if(state!=='race'&&state!=='done'){return}VSC.t-=dt;
 if(VSC.t<3.2&&!VSC.warn){VSC.warn=true;if(!SIM)flash(L({es:'El VSC termina',en:'VSC ending',pt:'O VSC termina',it:'La VSC sta per finire',fr:'Fin de la VSC imminente',de:'VSC endet gleich'}),1600,true)}
 if(VSC.t<=0){VSC.on=false;debClear();if(!SIM){flash(L({es:'Bandera verde',en:'Green flag',pt:'Bandeira verde',it:'Bandiera verde',fr:'Drapeau vert',de:'Grüne Flagge'}),1500,true);snd('go')}vscHud()}}
function vscCap(k,vmax){return VSC.on&&!k.pitPh?Math.min(vmax,k.st.vmax*VSC.f):vmax}
function vscHud(){const e=document.getElementById('hVsc');if(e)e.classList.toggle('on',VSC.on);const h=document.getElementById('hud');if(h)h.classList.toggle('vsc',VSC.on)}

// límites de pista. Nivel: 0 sin control, 1 normal (fuera del piano), 2 estricto (las cuatro ruedas pasan la línea blanca)
const tlLevel=()=>RC&&(RC.mode==='race'||RC.mode==='career')?(S.set.tl??1):0;
function tlCheck(k,dt){const lv=tlLevel();if(!lv||state!=='race'||k.pitPh||k.fin||k.lap<1)return;
 const ad=Math.abs(k.d),hw=k.T.type==='kart'?.62:.95,out=lv===2?ad>trk.W/2+hw+.12:k.off,back=ad<trk.W/2+(lv===2?hw:.3),v=Math.abs(k.vf);
 if(!k.tlx){if(out&&v>9){k.tlx={t:0,v0:v,gv:false,em:raceT-(k.gT??-9)<2.5/* lo sacaron de un golpe: no cuenta */}}return}
 const x=k.tlx;x.t+=dt;if(k.gv)x.gv=true;
 if(back){k.tlx=null;if(x.t>=.25&&!x.gv&&!x.em&&v>x.v0*.6)tlStrike(k)}
 else if(x.t>6)k.tlx=null}
function tlStrike(k){k.tlN=(k.tlN||0)+1;k.tlInv=true;const n=k.tlN;
 if(n>=4)penPon(k,{t:'tl',s:5});
 if(k!==player||SIM)return;
 if(n<3)flash(L({es:`Límites de pista: advertencia ${n} de 3`,en:`Track limits: warning ${n} of 3`,pt:`Limites de pista: advertência ${n} de 3`,it:`Limiti della pista: avvertimento ${n} di 3`,fr:`Limites de piste : avertissement ${n} sur 3`,de:`Streckenlimits: Verwarnung ${n} von 3`}),1700,true);
 else if(n===3)flash(L({es:'Bandera blanca y negra: una más y son 5 s',en:'Black and white flag: one more is 5 s',pt:'Bandeira preta e branca: mais uma e são 5 s',it:'Bandiera bianconera: un’altra e sono 5 s',fr:'Drapeau noir et blanc : encore une et c’est 5 s',de:'Schwarz-weiße Flagge: Noch einmal und es gibt 5 s'}),2200,true);
 else{const q=(n-3)*5;flash(L({es:`Penalización de 5 s por límites de pista`,en:`5 s penalty for track limits`,pt:`Punição de 5 s por limites de pista`,it:'5 s di penalità per i limiti della pista',fr:'5 s de pénalité pour limites de piste',de:'5 s Strafe wegen Streckenlimits'})+(q>5?L({es:` (ya son ${q} s)`,en:` (${q} s so far)`,pt:` (já são ${q} s)`,it:` (sono già ${q} s)`,fr:` (déjà ${q} s)`,de:` (schon ${q} s)`}):''),2200,true)}
 vib(40)}
