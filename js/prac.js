'use strict';
/* ================= prácticas libres =================
   Sesión por tiempo (5, 10 o 15 minutos) con rivales de verdad en pista, repartidos por el circuito: hay tráfico,
   hay que buscar aire limpio y los tiempos de la torre son vueltas reales, no números sorteados.
   Sin largada, sin boxes ni daños; cuenta para el récord de pista y el fantasma como la contrarreloj.
   Al cumplirse el tiempo se muestra la bandera a cuadros y la sesión termina cuando cruzás la línea. */
const PRAC_MIN=[5,10,15];
const pracOn=()=>RC&&RC.mode==='prac';
function pracCfg(ci,ti,tod){return{mode:'prac',ci,ti,tod,laps:99,dur:PRAC_MIN[S.qs.pd??1]*60,field:quickField(ci).slice(0,5)}}
// el jugador sale como en clasificación; los rivales, repartidos a lo largo de la vuelta y ya lanzados
function pracPlace(){qPlace(false);const N=trk.N,ai=karts.filter(k=>k!==player),n=ai.length;
 ai.forEach((k,j)=>{const i=(player.idx+Math.round((j+1)*N/(n+1)))%N,o=trk.lo[i];k.x=trk.px[i]+trk.nx[i]*o;k.z=trk.pz[i]+trk.nz[i]*o;k.h=Math.atan2(trk.tx[i],trk.tz[i]);
  k.idx=i;k.idx=locate(k);k.prog=k.prog0=k.idx;k.lap=0;k.cp=false;const v=Math.max(8,(k.vt?k.vt[i]:k.st.vmax*.5)*.75);k.vf=v;k.vx=Math.sin(k.h)*v;k.vz=Math.cos(k.h)*v;k.x0=k.x;k.z0=k.z;k.h0=k.h;syncKart(k,0)})}
function pracTick(){if(!pracOn()||state!=='race'||RC.chk||RC.tut)return;if(raceT>=RC.dur){RC.chk=1;laps=Math.max(1,player.lap);for(const k of karts)if(k!==player)k.fin=k.lap>laps;
 if(!SIM){flash(L({es:'Bandera a cuadros: terminá esta vuelta',en:'Chequered flag: finish this lap',pt:'Bandeira quadriculada: termine esta volta',it:'Bandiera a scacchi: finisci questo giro',fr:'Drapeau à damier : termine ce tour',de:'Zielflagge: Fahr diese Runde zu Ende'}),2600,true);snd('flag')}}}
const pracLeft=()=>Math.max(0,RC.dur-raceT);
function pracClock(){if(RC.tut)return L({es:'Tutorial',en:'Tutorial',pt:'Tutorial',it:'Tutorial',fr:'Tutoriel',de:'Tutorial'});const t=pracLeft(),m=Math.floor(t/60),s=Math.floor(t%60);return RC.chk?L({es:'Última vuelta',en:'Final lap',pt:'Última volta',it:'Ultimo giro',fr:'Dernier tour',de:'Letzte Runde'}):L({es:'Práctica ',en:'Practice ',pt:'Treino ',it:'Prove ',fr:'Essais ',de:'Training '})+m+':'+String(s).padStart(2,'0')}
const pracRank=()=>karts.slice().sort((a,b)=>(isFinite(a.best)?a.best:1e9)-(isFinite(b.best)?b.best:1e9));
function pracTower(){const rk=pracRank(),pi0=rk.indexOf(player);const lo=towLo(pi0,rk.length);const b0=rk[0].best;
 rk.forEach((k,i)=>{const vis=i>=lo&&i<lo+towN;k.row.style.opacity=vis?1:0;k.row.style.transform=`translateY(${(i-lo)*100}%)`;k.row.children[0].textContent=i+1;k.row.classList.toggle('fl',false);
  k.row.children[4].textContent=!isFinite(k.best)?L({es:'Sin tiempo',en:'No time',pt:'Sem tempo',it:'Senza tempo',fr:'Pas de temps',de:'Keine Zeit'}):i===0?fmt(k.best):'+'+decT(k.best-b0,3)});
 setT('#hPos',(pi0+1)+'/'+rk.length)}
function pracResults(o){const ci=RC.ci,key=recKey(),en=LANG==='en';state='results';calm();$('#bRRep').style.display='none';
 const rk=pracRank(),mi=rk.indexOf(player),b0=rk[0].best,prev=S.best[key]??1/0,rec=isFinite(player.best)&&player.best<prev;if(rec)S.best[key]=player.best;save();
 $('#rTrack').textContent=trk.T.n;$('#rMode').textContent=tr(CATS[ci].n)+', '+L({es:'práctica libre',en:'free practice',pt:'treino livre',it:'prove libere',fr:'essais libres',de:'freies Training'});
 $('#rPos').textContent=isFinite(player.best)?ord(mi+1):tr('Sin tiempo');$('#rPos').style.fontSize='';$('#rPos').classList.toggle('wordy',!isFinite(player.best));
 $('#rTitle').textContent=rec?tr('Nuevo récord de pista'):isFinite(player.best)?(mi===0?L({es:'El más rápido de la sesión',en:'Fastest of the session',pt:'O mais rápido da sessão',it:'Miglior tempo della sessione',fr:'Meilleur temps de la séance',de:'Bestzeit der Session'}):L({es:'Terminaste la sesión ',en:'You ended the session ',pt:'Você terminou a sessão em ',it:'Hai chiuso la sessione ',fr:'Tu finis la séance ',de:'Du beendest die Session auf '})+ord(mi+1)):L({es:'Sin vueltas completas',en:'No complete laps',pt:'Sem voltas completas',it:'Nessun giro completo',fr:'Aucun tour complet',de:'Keine komplette Runde'});
 const sum=[['Tu mejor vuelta',fmt(player.best)],['Vuelta ideal',fmt(idealOf(TM.me))],[L({es:'Vueltas',en:'Laps',pt:'Voltas',it:'Giri',fr:'Tours',de:'Runden'}),String(Math.max(0,TM.laps.length))]];
 if(mi>0&&isFinite(player.best)&&isFinite(b0))sum.push([L({es:'Al más rápido',en:'Gap to first',pt:'Para o mais rápido',it:'Distacco dal primo',fr:'Écart au premier',de:'Rückstand auf Platz eins'}),'+'+decT(player.best-b0,3)]);
 $('#rSum').innerHTML=sum.map(([a,b])=>`<div><dt>${tr(a)}</dt><dd>${b}</dd></div>`).join('');
 $('#rH3').textContent=tr('Mejor vuelta');$('#rH4').textContent=tr('Diferencia');$('#rPh').style.display='none';
 $('#rBody').innerHTML=rk.map((k,i)=>`<tr class="${k===player?'me':''}" style="--i:${i}"><td class="p">${i+1}</td><td><span class="tick" style="background:${hexs(k.color)}"></span>${k.cc?flagEl(k.cc):''}<span class="fn">${esc(k===player?pilName():k.name)}</span><span class="sn">${esc(k===player?pilShort():(k.short||k.name))}</span></td><td class="r">${fmt(k.best)}</td><td class="r">${i===0||!isFinite(k.best)||!isFinite(b0)?'':'+'+decT(k.best-b0,3)}</td></tr>`).join('');
 rTabCom(false);$('#rTabs').classList.remove('one');rTab(0);resAct=null;
 $('#bRNext').style.display='none';for(const id of['#bAgain','#bRGarage','#bRMenu'])$(id).style.display='';
 HINTS.results=[['Enter','Correr de nuevo'],['← →','Pestaña'],['G','Garage'],['Esc','Menú']];show('results');snd(rec?'ok':'back')}
