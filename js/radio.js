/* ================= radio del equipo (Fórmula 3, Fórmula 2 y Fórmula Mundial) =================
   El ingeniero manda mensajes escritos y breves en una placa debajo de la torre de posiciones: consejos para el momento
   (atacar, defender, dejar pasar, parar en boxes, límites de pista, parciales, última vuelta). Uno por vez y con pausa entre
   mensajes para no saturar; los urgentes (boxes, bandera azul, final) pasan antes. */
const RAD={p:null,on:false,acc:0};
function radOn(){return !!(RC&&player&&karts.length>1&&CATS[RC.ci]&&['f3','f2','fm'].includes(CATS[RC.ci].id)&&!['tt','quali','prac','preview'].includes(RC.mode))}
const rDrs=k=>k.st.drs&&!CLI.sd;// con lluvia no hay DRS
const radBoxHint=()=>L({es:isTouch?' Tocá Boxes.':' Apretá B.',en:isTouch?' Tap Pits.':' Press B.'});
function radReset(){clearTimeout(RAD.h1);clearTimeout(RAD.h2);
 Object.assign(RAD,{p:player,on:radOn(),acc:0,t:-99,q:null,cd:{},ls:new Map(),lt:new Map(),lap:player?player.lap:0,grid:0,pos:0,ah:null,bh:null,tl:0,fl:Infinity,vsc:false,fin:false,dnf:false,pit:false,pe:-99,ll:0,rep:0,pw:0,cw:0,box:0,pre:0,aArm:1,bArm:1});
 const e=$('#radio'),h=$('#radH');if(e)e.className='';if(h)h.textContent=L({es:'Radio del equipo',en:'Team radio'})}
// pr: 3 urgente, 2 táctico, 1 informativo. key+cd: el mismo aviso no se repite antes de cd segundos.
// Devuelve false si la radio no corre en esta carrera (así quien llama usa el cartel de siempre).
function radSay(txt,pr=2,key,cd=30){if(!RAD.on||SIM||RAD.p!==player)return false;const now=raceT;
 if(key){if(now<(RAD.cd[key]??-1))return true;RAD.cd[key]=now+cd}
 if(now-RAD.t<(pr>=3?3.5:8)){if(!RAD.q||pr>=RAD.q.pr)RAD.q={txt,pr,at:now};return true}
 radShow(txt);return true}
function radShow(txt){const e=$('#radio'),m=$('#radM');if(!e||!m)return;RAD.t=raceT;m.textContent=txt;e.className='';void e.offsetWidth;e.className='on';
 clearTimeout(RAD.h1);clearTimeout(RAD.h2);RAD.h1=setTimeout(()=>{e.className='on out';RAD.h2=setTimeout(()=>{e.className=''},280)},clamp(2400+txt.length*55,3800,7500));
 if(typeof tone==='function'){tone(1250,.05,.04,'sine');setTimeout(()=>tone(1660,.07,.035,'sine'),75)}}
// dónde saldrías si parás ahora (como la ventana de boxes): posición y si hay pista libre
function radRejoin(k,v){const PL=typeof pitLoss==='function'?pitLoss():20;let pos=1,ahd=1e9,bhd=1e9;
 for(const o of karts){if(o===k||o.fin||o.dnf)continue;const dt=(k.prog-o.prog)*trk.ds/v;if(dt<PL){pos++;ahd=Math.min(ahd,PL-dt)}else bhd=Math.min(bhd,dt-PL)}
 return{pos,clean:ahd>2&&bhd>1.2}}
// parciales: a veces (no siempre) el ingeniero comenta el sector que acabás de cerrar: tu mejor parcial, el más rápido
// de todos, cómo andás contra el de adelante en ese sector o cuánto perdiste. Nunca en la primera vuelta, en boxes ni con VSC.
function radSector(k,j,t,pm,po,pur){if(!RAD.on||SIM||k!==player||RAD.p!==player||state!=='race'||k.lap<2||k.pitPh||(typeof VSC!=='undefined'&&VSC.on)||Math.random()>.4)return;
 const n=j+1,nm=o=>o.short||o.name,d=x=>decT(x,2)+' s',rk=ranking(),a=rk[rk.indexOf(k)-1],at=a&&a.secL?a.secL[j]:NaN,near=!!a&&!a.pitPh&&(a.prog-k.prog)*trk.ds<140;let m=null;
 if(pur&&isFinite(po))m=L({es:`Sector ${n} violeta: el más rápido de todos. Seguí así.`,en:`Purple sector ${n}: fastest of anyone. Keep it up.`});
 else if(isFinite(pm)&&pm-t>.08)m=L({es:`Sector ${n}: tu mejor parcial, ${d(pm-t)} más rápido.`,en:`Sector ${n}: personal best, ${d(pm-t)} quicker.`});
 else if(near&&isFinite(at)&&at-t>.15)m=L({es:`Le sacás ${d(at-t)} a ${nm(a)} en el sector ${n}. Ahí lo podés atacar.`,en:`You're ${d(at-t)} quicker than ${nm(a)} in sector ${n}. Attack there.`});
 else if(near&&isFinite(at)&&t-at>.15)m=L({es:`${nm(a)} es ${d(t-at)} más rápido en el sector ${n}. Recuperá en el resto de la vuelta.`,en:`${nm(a)} is ${d(t-at)} quicker in sector ${n}. Make it up elsewhere.`});
 else if(isFinite(pm)&&t-pm>.5&&t-pm<3)m=L({es:`Perdiste ${d(t-pm)} en el sector ${n} contra tu mejor parcial.`,en:`You lost ${d(t-pm)} in sector ${n} against your best.`});
 if(m)radSay(m,1,'sec',75)}
function radTick(dt){if(SIM||!player)return;if(RAD.p!==player)radReset();if(!RAD.on)return;
 if((RAD.acc+=dt)<.25)return;RAD.acc=0;
 const k=player,rk=ranking(),pi=rk.indexOf(k),pos=pi+1;
 if(state==='countdown'){if(!RAD.grid)RAD.grid=pos;
  if(!RAD.pre&&(typeof cdT!=='number'||cdT<3.6)){RAD.pre=1;radSay(pos===1?L({es:'Largás desde la pole. Buena salida y cubrí la interna en la primera curva.',en:'Starting from pole. Good launch and cover the inside into turn one.'})+cliPre():L({es:`Largás ${pos}º. Cuidado en la primera curva: evitá el contacto.`,en:`Starting P${pos}. Careful into turn one: avoid contact.`})+cliPre(),2,'pre',999)}
  return}
 if(state!=='race'&&state!=='done')return;if(!RAD.grid)RAD.grid=pos;
 if(RAD.q){if(raceT-RAD.q.at>6)RAD.q=null;else if(raceT-RAD.t>=(RAD.q.pr>=3?3.5:8)){const q=RAD.q;RAD.q=null;radShow(q.txt)}}
 // tiempos de vuelta de todos (desde la segunda vuelta, la primera es con largada detenida)
 for(const o of karts){const p=RAD.ls.get(o);if(p===undefined){RAD.ls.set(o,o.ls);continue}if(o.ls!==p){if(o.lap>=3)RAD.lt.set(o,o.ls-p);RAD.ls.set(o,o.ls)}}
 const v=trk.L/(refT(trk.T.id,CATS[RC.ci].id)||trk.L/45),gap=o=>(o.prog-k.prog)*trk.ds/v,nm=o=>o.short||o.name,N=trk.N;
 if(k.dnf){if(!RAD.dnf){RAD.dnf=true;radSay(L({es:'Tenemos que abandonar. Lo lamento, la próxima será.',en:'We have to retire. Sorry, next time.'}),3)}return}
 if(k.fin){if(!RAD.fin){RAD.fin=true;const rp=1+karts.filter(o=>o!==k&&o.fin).length,g=RAD.grid-rp,pen=(k.pen||0)+(k.tlPen||0);
   let t=pen?L({es:`Bandera a cuadros. Cruzamos ${rp}º, pero hay ${pen} s de penalización.`,en:`Chequered flag. We crossed P${rp}, but there is a ${pen} s penalty.`}):rp===1?L({es:'¡Ganamos! ¡Qué carrera!',en:'We won! What a race!'}):rp<=3?L({es:`¡Podio! Terminamos ${rp}º. Gran trabajo.`,en:`Podium! P${rp}. Great job.`}):L({es:`Bandera a cuadros: terminamos ${rp}º.`,en:`Chequered flag: P${rp}.`});
   if(!pen&&g>=3)t+=L({es:` Remontaste ${g} lugares.`,en:` You gained ${g} places.`});radSay(t,3)}return}
 if(state!=='race')return;
 const a=rk[pi-1]||null,b=rk[pi+1]||null,ga=a&&!a.pitPh&&!a.fin?gap(a):99,gb=b&&!b.pitPh&&!b.fin?-gap(b):99;
 // entrada y salida de boxes
 if(!!k.pitPh!==RAD.pit){RAD.pit=!!k.pitPh;if(!RAD.pit){RAD.pe=raceT;const cold=RC.pit&&k.tt<.72;
   const slow=k.pitCl&&k.cwl<3,t=k.pitT0||0;
   radSay((k.pitE?L({es:`Se trabó una tuerca y perdimos ${dec(k.pitE)} s.`,en:`A wheel nut got stuck and we lost ${dec(k.pitE)} s.`}):slow?L({es:`Parada de ${dec(t)} s.`,en:`${dec(t)} s stop.`}):L({es:'Buena parada.',en:'Good stop.'}))+L({es:` Salimos ${pos}º.`,en:` We rejoin P${pos}.`})+(cold?L({es:' Gomas frías: cuidado en las primeras curvas.',en:' Cold tyres: careful in the first corners.'}):''),2,'pe',20);
   // una vez por temporada, el ingeniero avisa que a los mecánicos se los puede mejorar
   if(slow&&RC.mode==='career'&&S.car&&S.car.cwh!==S.car.season){S.car.cwh=S.car.season;save();RAD.cw=raceT+13}}}
 if(RAD.cw&&raceT>RAD.cw){RAD.cw=0;const o=karts.filter(o=>o!==k&&o.pitCl&&o.pitDone).map(o=>o.pitT0),m=o.length?o.reduce((a,b)=>a+b,0)/o.length:2.7;radSay(L({es:`Los rivales paran en ${dec(m)} s y nosotros en ${dec(k.pitT0-(k.pitE||0))}. Entre temporadas podés mejorar a los mecánicos.`,en:`Our rivals stop in ${dec(m)} s and we take ${dec(k.pitT0-(k.pitE||0))}. You can upgrade the pit crew between seasons.`}),1,'cw',999)}
 // vuelta nueva
 if(k.lap!==RAD.lap){const pl=RAD.lap;RAD.lap=k.lap;RAD.pw=raceT+3.5;
  if(pl===1&&k.lap===2&&laps>2){const g=RAD.grid-pos;
   if(g>=2)radSay(L({es:`¡Gran largada! Ganaste ${g} lugares: vas ${pos}º.`,en:`Great start! ${g} places gained, P${pos}.`}),2,'st',999);
   else if(g<=-2)radSay(L({es:`Perdiste ${-g} lugares en la largada. Paciencia: hay ritmo para recuperar.`,en:`Lost ${-g} places at the start. Stay patient, the pace is there.`}),2,'st',999)}
  if(k.lap===laps&&laps>1)RAD.ll=raceT+2.4;else if(k.lap>3&&k.lap%3===1)RAD.rep=raceT+4;
  if(tyDebe(k)&&!k.pitReq&&!k.pitPh&&k.lap===laps-1&&laps>2)radSay(L({es:'Box, box: quedan dos vueltas y falta la parada obligatoria.',en:'Box, box: two laps to go and the mandatory stop is still pending.'})+radBoxHint(),3,'pl',999)}
 // vuelta más rápida de la carrera
 if(fastLap.k===k&&fastLap.t<RAD.fl){RAD.fl=fastLap.t;if(k.lap>2)radSay(L({es:`Vuelta más rápida de la carrera: ${fmt(fastLap.t)}. ¡Excelente!`,en:`Fastest lap of the race: ${fmt(fastLap.t)}. Mega!`}),1,'fl',20)}
 // límites de pista (el cartel avisa la advertencia; la radio aconseja)
 const tl=k.tlN||0;if(tl!==RAD.tl){RAD.tl=tl;
  if(tl===2)radSay(L({es:'Ya van dos advertencias por límites de pista. Dejá margen en las salidas.',en:'Two track-limit warnings now. Leave some margin on the exits.'}),2,'tl2',99);
  else if(tl===3)radSay(L({es:'Bandera blanca y negra: la próxima son 5 s de penalización.',en:'Black and white flag: the next one is a 5 s penalty.'}),3,'tl3',99);
  else if(tl>=4)radSay(L({es:'Nos dieron 5 s de penalización. Tranquilo: recuperalos en pista.',en:'We got a 5 s penalty. Stay calm and make it up on track.'}),3,'tl4',30)}
 // VSC (si conviene parar, el aviso de parada barata sale por la radio desde las reglas)
 if(VSC.on!==RAD.vsc){RAD.vsc=VSC.on;if(VSC.on&&!(tyDebe(k)&&!k.pitReq&&k.lap<laps))radSay(L({es:'VSC: bajá el ritmo, respetá el delta y no adelantes.',en:'VSC: slow down, keep to the delta and no overtaking.'}),2,'vsc',30)}
 // adelantamientos: el de adelante quedó atrás (o el de atrás pasó) sin boxes de por medio
 if(RAD.pos&&k.lap>=2&&!k.pitPh&&raceT-RAD.pe>8){
  if(pos<RAD.pos&&RAD.ah&&rk.indexOf(RAD.ah)>pi&&!RAD.ah.pitPh&&!RAD.ah.dnf)radSay(L({es:`¡Bien ahí! Pasaste a ${nm(RAD.ah)}.`,en:`Nice move on ${nm(RAD.ah)}!`})+(a&&ga>=.3&&ga<3?L({es:` ${nm(a)} está a ${dec(ga)} s.`,en:` ${nm(a)} is ${dec(ga)} s ahead.`}):''),2,'ov',20);
  else if(pos>RAD.pos&&RAD.bh&&rk.indexOf(RAD.bh)<pi&&!RAD.bh.pitPh)radSay(L({es:`Te pasó ${nm(RAD.bh)}. Quedate cerca: ${rDrs(k)?'con el DRS':'con el rebufo'} se la devolvés.`,en:`${nm(RAD.bh)} got past. Stay close: ${rDrs(k)?'use DRS':'use the slipstream'} to get it back.`}),2,'lo',25)}
 RAD.pos=pos;RAD.ah=a;RAD.bh=b;
 // banderas azules: te saca una vuelta el de atrás / el de adelante está una vuelta abajo
 if(!k.pitPh)for(const o of karts){if(o===k||o.fin||o.dnf||o.pitPh)continue;const d=o.prog-k.prog,rel=((d%N)+N)%N,id=karts.indexOf(o);
  if(d>N*.5&&rel>N*.5){if((N-rel)*trk.ds/v<1.1)radSay(L({es:`Bandera azul: dejá pasar a ${nm(o)}, que te saca una vuelta. No pierdas tiempo peleando.`,en:`Blue flag: let ${nm(o)} through, they are lapping you. Don't lose time fighting.`}),3,'bf'+id,40)}
  else if(d<-N*.5&&rel<N*.5&&rel*trk.ds/v<1.3)radSay(L({es:`${nm(o)} está una vuelta abajo y tiene bandera azul: pasalo sin arriesgar.`,en:`${nm(o)} is a lap down with blue flags: pass without taking risks.`}),1,'lp'+id,60)}
 // atacar / defender (se rearma cuando la distancia vuelve a abrirse)
 if(ga>1.4)RAD.aArm=1;if(gb>1.2)RAD.bArm=1;
 if(!VSC.on&&k.lap>=2&&!k.pitPh){
  if(ga<1&&RAD.aArm){RAD.aArm=0;const lk=RAD.lt.get(k),la=RAD.lt.get(a),f=lk&&la&&la-lk>.15?la-lk:0;
   radSay(L({es:`${nm(a)} a ${dec(ga)} s`+(f?`, y vas ${dec(f)} s más rápido por vuelta`:'')+(rDrs(k)?'. Tenés DRS: atacalo en la recta.':'. Atacalo en la frenada.'),en:`${nm(a)} is ${dec(ga)} s ahead`+(f?`, you are ${dec(f)} s a lap quicker`:'')+(rDrs(k)?'. You have DRS: attack on the straight.':'. Attack under braking.')}),2,'atk',20)}
  else if(gb<.7&&RAD.bArm){RAD.bArm=0;
   if(RC.pit&&b.pitDone&&!k.pitDone&&b.tw<k.tw-.3)radSay(L({es:`${nm(b)} viene con gomas nuevas y es más rápido: no lo pelees, cuidá las tuyas.`,en:`${nm(b)} is on fresh tyres and quicker: don't fight, look after yours.`}),2,'nf',40);
   else radSay(L({es:`${nm(b)} a ${dec(gb)} s atrás`+(rDrs(b)?', con DRS':'')+'. Defendé la interna antes de la frenada.',en:`${nm(b)} is ${dec(gb)} s behind`+(rDrs(b)?' with DRS':'')+'. Defend the inside before braking.'}),2,'def',20)}}
 // estrategia de boxes (parada obligatoria con dos compuestos)
 if(RC.pit&&!k.pitDone&&!k.pitReq&&!k.pitPh&&!VSC.on&&!cliEspera(k)){
  if(k.tw>=.92)radSay(L({es:'Las gomas están terminadas: ¡box, box!',en:'The tyres are finished: box, box!'})+radBoxHint(),3,'tw',45);
  else if(RAD.pw&&raceT>=RAD.pw&&k.lap>=Math.max(2,Math.ceil(laps*.35))&&k.lap<laps-1&&k.tw>=.4&&RAD.box<2){RAD.pw=0;const r=radRejoin(k,v);
   if(r.clean){RAD.box++;radSay(L({es:`Box, box esta vuelta: salís ${r.pos}º con pista libre.`,en:`Box, box this lap: you rejoin P${r.pos} in clean air.`})+radBoxHint(),3,'pw',40)}}}
 else if(RC.pit&&k.pitDone&&k.tw>=1)radSay(L({es:'Gomas al límite: cuidá la tracción a la salida de las curvas.',en:'Tyres on the limit: careful with traction out of the corners.'}),1,'tw2',90);
 // última vuelta y parte de distancias
 if(RAD.ll&&raceT>=RAD.ll){RAD.ll=0;if(!tyDebe(k)){
  if(a&&ga<1.2)radSay(L({es:`Última vuelta. ${nm(a)} a ${dec(ga)} s: ¡es ahora!`,en:`Last lap. ${nm(a)} is ${dec(ga)} s ahead: now or never!`}),3,'ll',99);
  else if(b&&gb<1)radSay(L({es:`Última vuelta. ${nm(b)} a ${dec(gb)} s atrás: sin errores y la traemos.`,en:`Last lap. ${nm(b)} is ${dec(gb)} s behind: no mistakes and we bring it home.`}),3,'ll',99);
  else radSay(pos===1?L({es:'Última vuelta. Vas primero: traela a casa.',en:'Last lap. Leading: bring it home.'}):L({es:`Última vuelta, vas ${pos}º. Traela a casa.`,en:`Last lap, P${pos}. Bring it home.`}),2,'ll',99)}}
 if(RAD.rep&&raceT>=RAD.rep){RAD.rep=0;const A=a&&ga<15,B=b&&gb<15;if((A||B)&&raceT-RAD.t>14)
  radSay((pos===1?L({es:'Vas primero.',en:'Leading.'}):L({es:`Vas ${pos}º.`,en:`P${pos}.`}))+(A?L({es:` ${nm(a)} a ${dec(ga)} s adelante`,en:` ${nm(a)} ${dec(ga)} s ahead`}):'')+(A&&B?',':'')+(B?L({es:` ${nm(b)} a ${dec(gb)} s atrás`,en:` ${nm(b)} ${dec(gb)} s behind`}):'')+(A||B?'.':''),1,'rep',25)}
}
