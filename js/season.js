'use strict';
/* ================= temporada real: calendario 2026, formato del fin de semana y puntos =================
   Calendarios tal como se corrieron en 2026 (con las cancelaciones de Baréin y Arabia Saudita y el traslado a Sepang).
   Las categorías usan nombres propios en el juego, pero cada una sigue el campeonato real de su escalón:
   Cadete: WSK Super Master Series (Mini). Junior: Europeo FIA OK-Junior. Senior: Europeo FIA OK y Mundial.
   F4: F4 italiana. Regional: Europeo de Fórmula Regional. F3, F2 y Mundial: los campeonatos FIA. */
const SEASON={
 cad:{s:{es:'Serie invernal italiana, clase Mini',en:'Italian winter series, Mini class',pt:'Série de inverno italiana, classe Mini',it:'Campionato invernale italiano, classe Mini',fr:'Championnat d’hiver italien, catégorie Mini',de:'Italienische Winterserie, Klasse Mini'},r:[['laconca','01-25'],['sarno','02-08'],['viterbo','02-22'],['lonato','03-08'],['franciacorta','03-22']]},
 jun:{s:{es:'Campeonato Europeo, OK-Junior',en:'European Championship, OK-Junior',pt:'Campeonato Europeu, OK-Junior',it:'Campionato europeo OK-Junior',fr:'Championnat d’Europe OK-Junior',de:'Europameisterschaft OK-Junior'},r:[['laconca','04-12'],['valencia','05-10'],['mulsen','06-14'],['kristianstad','08-02']]},
 sen:{s:{es:'Campeonato Europeo OK y Mundial',en:'OK European Championship and World Championship',pt:'Campeonato Europeu OK e Mundial',it:'Campionato europeo OK e Mondiale',fr:'Championnat d’Europe OK et championnat du monde',de:'Europa- und Weltmeisterschaft OK'},r:[['laconca','04-12'],['valencia','05-10'],['mulsen','06-14'],['kristianstad','08-02'],['laconca','11-08',{wc:1}]]},
 f4:{s:{es:'Fórmula 4 italiana',en:'Italian F4',pt:'Fórmula 4 italiana',it:'F4 italiana',fr:'F4 italienne',de:'Italienische F4'},r:[['misano','05-10'],['vallelunga','05-24'],['monza','06-21'],['mugello','07-26'],['imola','09-06'],['misano','09-20'],['mugello','11-01']]},
 freg:{s:{es:'Campeonato Europeo Regional',en:'European Regional Championship',pt:'Campeonato Europeu Regional',it:'Campionato europeo Regional',fr:'Championnat d’Europe Régionale',de:'Europameisterschaft Regional'},r:[['spielberg','04-26',{r3:1}],['zandvoort','05-24'],['spa','05-31',{r3:1}],['monza','06-21',{r3:1}],['mogyorod','07-05'],['ricard','07-19'],['imola','09-06',{r3:1}],['hockenheim','09-13']]},
 f3:{s:{es:'Campeonato de Fórmula 3',en:'Formula 3 Championship',pt:'Campeonato de Fórmula 3',it:'Campionato di Formula 3',fr:'Championnat de Formule 3',de:'Formel-3-Meisterschaft'},r:[['melbourne','03-08'],['monaco','06-07'],['montmelo','06-14'],['spielberg','06-28'],['silverstone','07-05'],['spa','07-19'],['mogyorod','07-26'],['monza','09-06'],['madrid','09-13',{f2x:1}]]},
 f2:{s:{es:'Campeonato de Fórmula 2',en:'Formula 2 Championship',pt:'Campeonato de Fórmula 2',it:'Campionato di Formula 2',fr:'Championnat de Formule 2',de:'Formel-2-Meisterschaft'},r:[['melbourne','03-08'],['miami','05-03'],['montreal','05-24'],['monaco','06-07'],['montmelo','06-14'],['spielberg','06-28'],['silverstone','07-05'],['spa','07-19'],['mogyorod','07-26'],['monza','09-06'],['madrid','09-13'],['baku','09-26'],['lusail','11-29'],['abudhabi','12-06']]},
 fm:{s:{es:'Campeonato Mundial de Fórmula',en:'World Formula Championship',pt:'Campeonato Mundial de Fórmula',it:'Campionato di Formula Mondiale',fr:'Championnat de Formule Mondiale',de:'Meisterschaft der Formel Welt'},r:[['melbourne','03-08'],['shanghai','03-15',{sp:1}],['suzuka','03-29'],['miami','05-03',{sp:1}],['montreal','05-24',{sp:1}],['monaco','06-07'],['montmelo','06-14'],['spielberg','06-28'],['silverstone','07-05',{sp:1}],
  ['spa','07-19'],['mogyorod','07-26'],['zandvoort','08-23',{sp:1}],['monza','09-06'],['madrid','09-13'],['baku','09-26'],['sepang','10-04',{gp:{es:'Gran Premio de Baréin en Malasia',en:'Bahrain Grand Prix in Malaysia',pt:'Grande Prêmio do Bahrein na Malásia',it:'Gran Premio del Bahrain in Malesia',fr:'Grand Prix de Bahreïn en Malaisie',de:'Großer Preis von Bahrain in Malaysia'}}],['singapur','10-11',{sp:1}],
  ['austin','10-25'],['mexico','11-01'],['interlagos','11-08'],['vegas','11-21'],['lusail','11-29'],['abudhabi','12-06']]}};
const P25=[25,18,15,12,10,8,6,4,2,1],PF1S=[8,7,6,5,4,3,2,1],PF2S=[10,8,6,5,4,3,2,1],PF3S=[10,9,8,7,6,5,4,3,2,1],
 PF4=[30,26,22,20,18,16,14,12,10,9,8,6,4,2,1],PKH=[25,22,19,17,15,13,11,9,7,6,5,4,3,2,1],PKF=[50,44,38,34,30,26,22,18,14,10,8,6,4,2,1];
// sesiones del fin de semana. q: clasificación (arma una grilla con su id). Carreras: grilla, puntos, vuelta rápida y pole.
// grid: id de una clasificación, 'rN' = los N primeros de la clasificación 'q' invertidos, 'prev' = llegada de la carrera anterior
const S_Q=(id,n)=>({k:'q',id,n}),S_R=(n,o)=>Object.assign({k:'r',n,grid:'q',pts:P25,len:1},o);
function wkSessions(ci,fl){const id=CATS[ci].id,f=fl||{};let s;
 if(id==='fm')s=f.sp?[S_Q('sq','Clasificación sprint'),S_R('Sprint',{grid:'sq',pts:PF1S,len:.34}),S_Q('q','Clasificación'),S_R('Gran Premio')]:[S_Q('q','Clasificación'),S_R('Gran Premio')];
 else if(id==='f2')s=[S_Q('q','Clasificación'),S_R('Sprint',{grid:'r10',pts:PF2S,fl:1,len:.6}),S_R('Carrera principal',{fl:1,pole:'q'})];
 else if(id==='f3')s=f.f2x?[S_Q('q','Clasificación'),S_R('Sprint',{grid:'r12',pts:PF3S,fl:1,len:.6}),S_R('Carrera principal',{fl:1,pole:'q'}),S_Q('q2','Segunda clasificación'),S_R('Segunda carrera principal',{grid:'q2',fl:1,pole:'q2'})]
  :[S_Q('q','Clasificación'),S_R('Sprint',{grid:'r12',pts:PF3S,fl:1,len:.6}),S_R('Carrera principal',{fl:1,pole:'q'})];
 // Regional (reglamento 2026, art. 6.3, 33 y 35): una clasificación antes de cada carrera, 2 puntos por pole y 1 por vuelta rápida si está en el top 10.
 // En las fechas de tres carreras, la del medio larga con los 12 primeros de la primera clasificación invertidos y da 10-9-…-1, sin puntos de pole.
 else if(id==='freg')s=f.r3?[S_Q('q','Clasificación 1'),S_R('Carrera 1',{pole:'q',fl:2,len:.7}),S_R('Carrera con grilla invertida',{grid:'r12',pts:PF3S,fl:2,len:.7}),S_Q('q2','Clasificación 2'),S_R('Carrera 2',{grid:'q2',pole:'q2',fl:2,len:.7})]
  :[S_Q('q','Clasificación 1'),S_R('Carrera 1',{pole:'q',fl:2,len:.7}),S_Q('q2','Clasificación 2'),S_R('Carrera 2',{grid:'q2',pole:'q2',fl:2,len:.7})];
 else if(id==='f4')s=[S_Q('q','Clasificación'),S_R('Carrera 1',{pts:PF4,len:.55}),S_R('Carrera 2',{grid:'q2nd',pts:PF4,len:.55}),S_R('Carrera 3',{pts:PF4,len:.55}),S_R('Carrera 4',{grid:'q2nd',pts:PF4,len:.55})];
 else s=[S_Q('q','Cronometrada'),S_R('Manga clasificatoria',{pts:PKH,len:.45}),S_R(f.wc?'Final del Mundial':'Final',{grid:'prev',pts:PKF,fl:1})];
 // fin de semana corto (ajuste): clasificación y la carrera que más puntos da
 if(S.set.wk===1){const main=s.filter(x=>x.k==='r').sort((a,b)=>b.pts[0]-a.pts[0]||b.len-a.len)[0];s=[S_Q('q',s[0].n),Object.assign({},main,{grid:'q',len:1})]}
 return s}
const wkFlags=c=>(c.flags||[])[c.round]||{};
const wkOf=c=>{if(!c.wk||c.wk.r!==c.round)c.wk={r:c.round,s:0,g:{},last:null,pole:{}};return c.wk};
const wkSes=c=>wkSessions(c.ci,wkFlags(c))[wkOf(c).s];
// punto de la vuelta rápida (F2, F3, Regional y karting): la vuelta válida más rápida entre los 10 primeros clasificados, como dice el reglamento
// (no hace falta tener la vuelta más rápida de toda la carrera: alcanza con ser el más rápido de los que terminaron en los puntos)
function flWin(rk,o){let w=null,t=Infinity;rk.slice(0,10).forEach(k=>{if(k.dnf||(k===player&&o&&o.dnf))return;if(isFinite(k.best)&&k.best<t){t=k.best;w=k}});return w}
// fl 1 (F2, F3): el más rápido de los 10 primeros. fl 2 (Regional): solo si el dueño de la vuelta más rápida de toda la carrera terminó en el top 10
const sesPts=(se,i,k,o,flk)=>{if(!se||se.k!=='r'||(k===player&&o&&o.dnf)||k.dnf)return 0;const fl=se.fl&&i<10&&k===(se.fl===2?fastLap.k:flk);return(se.pts[i]||0)+(fl?1:0)};
// nombre oficial de la fecha en Fórmula 2, Fórmula 3 y Mundial (el del Gran Premio que acompañan)
const GPN={melbourne:['Australia','Australian'],shanghai:['China','Chinese'],suzuka:['Japón','Japanese'],miami:['Miami','Miami'],montreal:['Canadá','Canadian'],monaco:['Mónaco','Monaco'],
 montmelo:['Barcelona-Cataluña','Barcelona-Catalunya'],spielberg:['Austria','Austrian'],silverstone:['Gran Bretaña','British'],spa:['Bélgica','Belgian'],mogyorod:['Hungría','Hungarian'],zandvoort:['Países Bajos','Dutch'],
 monza:['Italia','Italian'],madrid:['España','Spanish'],baku:['Azerbaiyán','Azerbaijan'],singapur:['Singapur','Singapore'],austin:['Estados Unidos','United States'],mexico:['la Ciudad de México','Mexico City'],
 interlagos:['São Paulo','São Paulo'],vegas:['Las Vegas','Las Vegas'],lusail:['Qatar','Qatar'],abudhabi:['Abu Dabi','Abu Dhabi']};
const GPT={melbourne:'da Austrália',shanghai:'da China',suzuka:'do Japão',miami:'de Miami',montreal:'do Canadá',monaco:'de Mônaco',montmelo:'de Barcelona-Catalunha',spielberg:'da Áustria',silverstone:'da Grã-Bretanha',spa:'da Bélgica',mogyorod:'da Hungria',zandvoort:'dos Países Baixos',monza:'da Itália',madrid:'da Espanha',baku:'do Azerbaijão',singapur:'de Singapura',austin:'dos Estados Unidos',mexico:'da Cidade do México',interlagos:'de São Paulo',vegas:'de Las Vegas',lusail:'do Catar',abudhabi:'de Abu Dhabi'};
const GPI={melbourne:'d’Australia',shanghai:'di Cina',suzuka:'del Giappone',miami:'di Miami',montreal:'del Canada',monaco:'di Monaco',montmelo:'di Barcellona-Catalogna',spielberg:'d’Austria',silverstone:'di Gran Bretagna',spa:'del Belgio',mogyorod:'d’Ungheria',zandvoort:'d’Olanda',monza:'d’Italia',madrid:'di Spagna',baku:'dell’Azerbaigian',singapur:'di Singapore',austin:'degli Stati Uniti',mexico:'di Città del Messico',interlagos:'di San Paolo',vegas:'di Las Vegas',lusail:'del Qatar',abudhabi:'di Abu Dhabi'};
const GPF={melbourne:'d’Australie',shanghai:'de Chine',suzuka:'du Japon',miami:'de Miami',montreal:'du Canada',monaco:'de Monaco',montmelo:'de Barcelone-Catalogne',spielberg:'d’Autriche',silverstone:'de Grande-Bretagne',spa:'de Belgique',mogyorod:'de Hongrie',zandvoort:'des Pays-Bas',monza:'d’Italie',madrid:'d’Espagne',baku:'d’Azerbaïdjan',singapur:'de Singapour',austin:'des États-Unis',mexico:'de Mexico',interlagos:'de São Paulo',vegas:'de Las Vegas',lusail:'du Qatar',abudhabi:'d’Abou Dabi'};
const GPD={melbourne:'von Australien',shanghai:'von China',suzuka:'von Japan',miami:'von Miami',montreal:'von Kanada',monaco:'von Monaco',montmelo:'von Barcelona-Katalonien',spielberg:'von Österreich',silverstone:'von Großbritannien',spa:'von Belgien',mogyorod:'von Ungarn',zandvoort:'der Niederlande',monza:'von Italien',madrid:'von Spanien',baku:'von Aserbaidschan',singapur:'von Singapur',austin:'der USA',mexico:'von Mexiko-Stadt',interlagos:'von São Paulo',vegas:'von Las Vegas',lusail:'von Katar',abudhabi:'von Abu Dhabi'};
const roundName=(c,i)=>{const f=(c.flags||[])[i]||{},T=TRACKS[c.tracks[i]],g=GPN[T.id];if(f.gp)return L(f.gp);
 if(g&&['f3','f2','fm'].includes(CATS[c.ci].id))return L({es:'Gran Premio de '+g[0],en:g[1]+' Grand Prix',pt:'Grande Prêmio '+GPT[T.id],it:'Gran Premio '+GPI[T.id],fr:'Grand Prix '+GPF[T.id],de:'Großer Preis '+GPD[T.id]});
 if(f.wc)return L({es:'Mundial de Karting',en:'Karting World Championship',pt:'Mundial de Kart',it:'Mondiale di karting',fr:'Championnat du monde de karting',de:'Kart-Weltmeisterschaft'});return T.n};
// fecha "8 de marzo"
const MES={es:['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],en:['January','February','March','April','May','June','July','August','September','October','November','December'],pt:['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],it:['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'],fr:['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],de:['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember']};
const fmtDate=d=>{if(!d)return'';const[m,dd]=d.split('-').map(Number);const M=L(MES)[m-1];return LANG==='en'?M+' '+dd:LANG==='it'?dd+' '+M:LANG==='fr'?(dd===1?'1er':dd)+' '+M:LANG==='de'?dd+'. '+M:dd+' de '+M};
// grilla de una carrera a partir de las clasificaciones y la carrera anterior
function wkGrid(c,se){const w=wkOf(c),all=['me',...c.field.map(f=>f.n)];let g;
 const q=w.g[se.grid]||w.g.q;
 if(se.grid==='prev')g=w.last||q;
 else if(/^r\d+$/.test(se.grid)){const n=+se.grid.slice(1),b=(w.g.q||[]).slice();if(b.length){const top=b.slice(0,n).reverse();g=top.concat(b.slice(n))}}
 else if(se.grid==='q2nd'&&w.g.q){g=w.g.q.slice();for(let i=0;i<g.length-1;i++)if(rnd()<.3){const t=g[i];g[i]=g[i+1];g[i+1]=t;i++}}
 else g=q;
 if(!g)return null;return g.filter(n=>all.includes(n)).concat(all.filter(n=>!g.includes(n)))}
// clasificación simulada (cuando el ajuste de clasificación está apagado): tu lugar sale de la dificultad
function wkSimQ(c){const ref=refT(TRACKS[c.tracks[c.round]].id,CATS[c.ci].id)||90;
 const ai=c.field.map(r=>{const s=aiLvl(r,{mode:'career'});return{n:r.n,t:lapModel(ref,s.sk,s.lv)*(1+((rnd()+rnd()+rnd())/3-.5)*.012)}}).sort((a,b)=>a.t-b.t).map(x=>x.n);
 ai.splice(difGrid(ai.length+1),0,'me');return ai}
// avanza la sesión; devuelve true si se terminó el fin de semana
/* Hasta la versión 1.9.0, abrir el juego con la temporada más allá de la cuarta fecha la devolvía a la cuarta. Ya no pasa, y a quien le quedó
   así se le devuelve la fecha por la que iba: la última carrera corrida (`last`) o el fin de semana empezado (`wk`) están más adelante que la fecha */
function carSana(c){if(!c||c.round!==3||!c.last||!c.tracks)return false;const u=c.last.ti,w=c.wk;if(u===c.tracks[2]||w&&w.r===3&&w.s>0)return false;
 const i=c.tracks.indexOf(u,3),r=w&&w.r>3?w.r:i<0?3:i+1;if(r<=3||r>c.tracks.length)return false;c.round=r;return true}
function wkAdvance(c){const w=wkOf(c),ss=wkSessions(c.ci,wkFlags(c));w.s++;if(w.s>=ss.length){c.round++;c.wk=null;return true}return false}
// campeonatos empezados con la grilla corta: suma los pilotos que faltan (con cero puntos) para llegar a la real.
// En fórmula completa primero los equipos de un solo auto y después arma equipos nuevos de a dos, con su pintura.
function fieldFit(c){if(!c||!c.field)return;for(const g of c.field)if(g.nem&&g.sk>NEM.sk){g.sk=NEM.sk;g.lv=Math.min(g.lv,NEM.lv)}const N=fieldN(c.ci);if(c.field.length>=N)return;
 const F=CATS[c.ci].type!=='kart',cnt={},col={},has=f=>c.field.some(g=>g.n===f.n||g.sh===f.sh||g.num===f.num);
 for(const g of c.field){cnt[g.team]=(cnt[g.team]||0)+1;if(!col[g.team])col[g.team]=[g.c1,g.c2]}
 for(const f of makeField(c.ci,hashS('fit'+c.ci+'s'+(c.season||0)))){if(c.field.length>=N)break;if(f.nem||has(f))continue;
  if(F){const t=Object.keys(cnt).find(t=>cnt[t]<2&&t!==NEM.team)||TEAMS.find(x=>!(x in cnt)&&x!==NEM.team);
   if(t){f.team=t;cnt[t]=(cnt[t]||0)+1;if(col[t]){f.c1=col[t][0];f.c2=col[t][1]}else col[t]=[f.c1,f.c2]}}
  c.field.push(f)}}
// inicio de la sesión que toca
function careerSession(){const c=S.car;fieldFit(c);const se=wkSes(c),ti=c.tracks[c.round],tod=carTod(c);
 if(se.k==='q'){const w=wkOf(c);if(!S.set.quali){wkPole(c,se,wkSimQ(c));wkAdvance(c);save();return careerSession()}
  const cfg={mode:'career',ci:c.ci,ti,tod,laps:lapsFor(c.ci,ti),field:c.field,ses:se};startWeekend(cfg);return}
 const laps=Math.max(2,Math.round(lapsFor(c.ci,ti)*(se.len||1))),cfg={mode:'career',ci:c.ci,ti,tod,laps,field:c.field,ses:se},g=wkGrid(c,se);if(g)cfg.grid=g;startRace(cfg)}
// la clasificación terminó: guarda la grilla y sigue con la próxima sesión
// puntos de la pole (F2 y F3: 2 puntos a quien larga primero en la carrera principal)
function wkPole(c,se,grid){const w=wkOf(c);w.g[se.id]=grid.slice();w.pole[se.id]=grid[0];
 if(wkSessions(c.ci,wkFlags(c)).some(x=>x.pole===se.id)){const n=grid[0]==='me'?'Vos':grid[0];c.pts[n]=(c.pts[n]||0)+2;w.pp=grid[0]}}
function wkQDone(grid){const c=S.car,se=wkSes(c);wkPole(c,se,grid);wkAdvance(c);save();careerSession()}
// tabla de sesiones para la pantalla de la carrera
function wkList(c){const ss=wkSessions(c.ci,wkFlags(c)),w=wkOf(c);return ss.map((x,i)=>({n:tr(x.n),k:x.k,done:i<w.s,now:i===w.s,pts:x.k==='r'?x.pts[0]:0}))}
