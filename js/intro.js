'use strict';
/* ================= introducción del modo historia =================
   Cinco láminas animadas que explican de qué se trata antes de que hable la jefa de equipo:
   la escalera de categorías, el calendario real, el formato del fin de semana, los daños y el equipo. */
let INTRO_ST=null;
function introSlides(){const en=LANG==='en',cad=SEASON.cad.r,fm=SEASON.fm.r;
 const kmh=v=>S.set.unit?Math.round(v/1.609)+' mph':v+' km/h';
 const fl=id=>{const T=TRACKS[TRI[id]];return T?flagEl(T.cc):''};
 return[
  {t:L({es:'Del kart a la Fórmula Mundial',en:'From karts to World Formula',pt:'Do kart à Fórmula Mundial'}),
   p:L({es:'Ocho categorías, una escalera. Empezás en un kart de 60 cc. Si terminás el campeonato entre los tres primeros, subís un escalón.',en:'Eight categories, one ladder. You start in a 60 cc kart. Finish the championship in the top three and you move up a step.',pt:'Oito categorias, uma escada. Você começa em um kart de 60 cc. Se terminar o campeonato entre os três primeiros, sobe um degrau.'}),
   g:`<div class="ig lad8">${CATS.map((C2,i)=>`<div style="--i:${i};--h:${18+i*10}%"><i></i><b>${tr(C2.sh)}</b><em>${kmh(C2.kmh)}</em></div>`).join('')}<span class="me17">${S.pilot.num}</span></div>`},
  {t:L({es:'El calendario de verdad',en:'The real calendar',pt:'O calendário de verdade'}),
   p:L({es:`Cada categoría corre su campeonato de 2026, con los mismos circuitos, países y fechas. En Cadete son ${cad.length} fechas en Italia; en la Fórmula Mundial, ${fm.length} Grandes Premios.`,en:`Each category runs its 2026 championship, with the same tracks, countries and dates. Cadet has ${cad.length} rounds in Italy; World Formula has ${fm.length} Grands Prix.`,pt:`Cada categoria corre o seu campeonato de 2026, com os mesmos circuitos, países e datas. No Cadete são ${cad.length} etapas na Itália; na Fórmula Mundial, ${fm.length} Grandes Prêmios.`}),
   g:`<div class="ig cal2"><div class="c1">${cad.map((r,i)=>`<div style="--i:${i}">${fl(r[0])}<b>${esc(TRACKS[TRI[r[0]]]?.n||r[0])}</b><em>${fmtDate(r[1])}</em></div>`).join('')}</div>
     <div class="c2"><div class="fl23">${fm.map((r,i)=>`<span style="--i:${i}">${fl(r[0])}</span>`).join('')}</div><b class="n23">${fm.length}</b><em>${L({es:'fechas en la Fórmula Mundial',en:'rounds in World Formula',pt:'etapas na Fórmula Mundial'})}</em></div></div>`},
  {t:L({es:'Un fin de semana completo',en:'A full race weekend',pt:'Um fim de semana completo'}),
   p:L({es:'Clasificación, sprint con grilla invertida y carrera principal, como en cada categoría real. Los puntos son los oficiales: 25 al ganador y hasta el décimo.',en:'Qualifying, a reversed-grid sprint and the feature race, as in each real category. Points are the official ones: 25 to the winner, down to tenth.',pt:'Classificação, sprint com grid invertido e corrida principal, como em cada categoria real. Os pontos são os oficiais: 25 para o vencedor e até o décimo.'}),
   g:`<div class="ig wk3"><div class="tl">${[L({es:'Clasificación',en:'Qualifying',pt:'Classificação'}),'Sprint',L({es:'Carrera principal',en:'Feature race',pt:'Corrida principal'})].map((n,i)=>`<div style="--i:${i}"><i></i><b>${n}</b><em>${[L({es:'Define la grilla',en:'Sets the grid',pt:'Define o grid'}),L({es:'Los 10 primeros, al revés',en:'Top 10 reversed',pt:'Os 10 primeiros, ao contrário'}),L({es:'La que más puntos da',en:'Worth the most points',pt:'A que dá mais pontos'})][i]}</em></div>`).join('')}</div>
     <div class="pb">${P25.map((v,i)=>`<div style="--i:${i};--h:${v/25*100}%"><i></i><em>${v}</em></div>`).join('')}</div></div>`},
  {t:L({es:'Cada golpe cuenta',en:'Every hit counts',pt:'Cada batida conta'}),
   p:L({es:'Al lado de la pista ves el auto: blanco está sano, amarillo tocado y rojo grave. Si conviene, el equipo te llama a boxes para cambiar la pieza. Si el auto no da más, abandonás.',en:'Next to the track you see the car: white is fine, yellow is damaged and red is serious. When it pays off, the team calls you in to swap the part. If the car is finished, you retire.',pt:'Ao lado da pista você vê o carro: branco está bem, amarelo foi tocado e vermelho é grave. Se valer a pena, a equipe chama você aos boxes para trocar a peça. Se o carro não aguentar mais, você abandona.'}),
   g:`<div class="ig dm4">${DMSVG.f}<div class="lg"><span><i class="w"></i>${L({es:'Sano',en:'Fine',pt:'Bem'})}</span><span><i class="y"></i>${L({es:'Tocado',en:'Damaged',pt:'Tocado'})}</span><span><i class="r"></i>${L({es:'Grave',en:'Serious',pt:'Grave'})}</span></div></div>`},
  {t:L({es:'Tu equipo y tu auto',en:'Your team and your car',pt:'Sua equipe e seu carro'}),
   p:L({es:'Lo que ganás se guarda. Al subir de categoría llegan ofertas: los equipos grandes dan mejor auto y pagan menos; los chicos pagan más. Las mejoras se instalan entre temporadas.',en:'What you earn is saved. When you move up, offers arrive: big teams give you a better car and pay less; small ones pay more. Upgrades go in between seasons.',pt:'O que você ganha fica guardado. Ao subir de categoria chegam propostas: as equipes grandes dão um carro melhor e pagam menos; as pequenas pagam mais. As melhorias são instaladas entre temporadas.'}),
   g:`<div class="ig tm5">${[[L({es:'De punta',en:'Top team',pt:'De ponta'}),[5,4,2]],[L({es:'Mitad de tabla',en:'Midfield',pt:'Meio do pelotão'}),[3,3,3]],[L({es:'Equipo chico',en:'Small team',pt:'Equipe pequena'}),[2,2,5]]].map(([n,v],i)=>`<div style="--i:${i}"><b>${n}</b>${[L({es:'Motor',en:'Engine',pt:'Motor'}),L({es:'Chasis',en:'Chassis',pt:'Chassi'}),L({es:'Sueldo',en:'Salary',pt:'Salário'})].map((k,j)=>`<p><span>${k}</span><i style="--w:${v[j]*20}%;--j:${j}"></i></p>`).join('')}</div>`).join('')}</div>`}]}
function openIntro(done){INTRO_ST={i:0,done,sl:introSlides()};state='intro';show('intro');renderIntro()}
function renderIntro(){const st=INTRO_ST,s=st.sl[st.i],box=$('#inStage');
 box.innerHTML=`<div class="isl"><div class="itx"><h2>${s.t}</h2><p>${s.p}</p></div>${s.g}</div>`;
 $('#inBar').innerHTML=st.sl.map((_,i)=>`<i class="${i<st.i?'done':i===st.i?'now':''}"></i>`).join('');
 $('#bIntro').textContent=st.i<st.sl.length-1?tr('Seguir'):L({es:'Empezar',en:'Start',pt:'Começar'});$('#bInSkip').style.visibility=st.i<st.sl.length-1?'':'hidden'}
function introNext(){const st=INTRO_ST;if(!st)return;snd('ok');if(st.i<st.sl.length-1){st.i++;renderIntro()}else introEnd()}
function introPrev(){const st=INTRO_ST;if(st&&st.i>0){snd('move');st.i--;renderIntro()}}
function introEnd(){if(!INTRO_ST)return;const d=INTRO_ST.done;INTRO_ST=null;d()}
$('#bIntro').onclick=introNext;$('#bInSkip').onclick=()=>{snd('back');introEnd()};
SCR.intro={ok:introNext,back(){snd('back');introEnd()},move(c){if(c==='left')introPrev();else if(c==='right')introNext()}};
HINTS.intro=[['Enter','Seguir'],['← →','Lámina'],['Esc','Saltar']];
