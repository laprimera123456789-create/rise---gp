/* ================= radio del equipo (Fórmula 3, Fórmula 2 y Fórmula Mundial) =================
   El ingeniero manda mensajes escritos y breves en una placa debajo de la torre de posiciones: consejos para el momento
   (atacar, defender, dejar pasar, parar en boxes, límites de pista, parciales, última vuelta).
   Todo lo que dice tiene que ser cierto cuando se lee, no cuando se pensó. Por eso cada mensaje puede llevar una condición (ok) y un texto que se arma
   al mostrarlo: si mientras esperaba su turno dejó de ser verdad, no sale; si deja de serlo ya en pantalla, se va; y las distancias siguen corriendo
   mientras se lee. Uno por vez y con pausa entre mensajes para no saturar; los urgentes (boxes, bandera azul, final) pasan antes. */
const RAD={p:null,on:false,acc:0,q:[],cur:null};
function radOn(){return !!(RC&&player&&karts.length>1&&CATS[RC.ci]&&['f3','f2','fm'].includes(CATS[RC.ci].id)&&!['tt','quali','prac','preview'].includes(RC.mode))}
const rDrs=k=>k.st.drs&&!CLI.sd;// con lluvia no hay DRS
const radBoxHint=()=>L({es:isTouch?' Tocá Boxes.':' Apretá B.',en:isTouch?' Tap Pits.':' Press B.',pt:isTouch?' Toque em Boxes.':' Aperte B.'});
// los neumáticos como se nombran al hablar: gomN con artículo (lo que se va a poner), gomS sin artículo (lo que ya está puesto)
const GOM={es:['los blandos','los medios','los duros','las intermedias','las de lluvia'],en:['softs','mediums','hards','inters','full wets'],pt:['os macios','os médios','os duros','os intermediários','os de chuva']};
const gomN=i=>(GOM[LANG]||GOM.es)[i],gomS=i=>gomN(i).replace(/^(?:l[ao]s|os) (?!de )/,''),gomK=k=>RC.pit?gomS(k.tc):CLI.dec?gomS(4):L({es:'lisas',en:'slicks',pt:'slicks'});
// ¿va con una goma que no sirve para el agua que hay?
const cliMal=k=>!!RC.pit&&cliPide(k)>=0;
const radN=o=>o.short||o.name,radPos=o=>ranking().indexOf(o)+1;
// distancia con otro auto en segundos, con la misma cuenta que la torre: los dos números tienen que coincidir
const radG=o=>Math.abs(o.prog-player.prog)*trk.ds/RAD.v;
// cuánto más agarra la goma de otro que la mía con el agua que hay ahora
const radGoma=o=>CLI.on?cliGt(cliTc(o),CLI.ag)-cliGt(cliTc(player),CLI.ag):0;
// rota entre maneras de decir lo mismo, para que no suene grabado
const radR=(k,n)=>RAD.vr[k]=((RAD.vr[k]??-1)+1)%n;
function radReset(){clearTimeout(RAD.h2);
 Object.assign(RAD,{p:player,on:radOn(),acc:0,t:-99,q:[],cur:null,cd:{},vr:{},ls:new Map(),lt:new Map(),ta:new Map(),lap:player?player.lap:0,grid:0,pos:0,ah:null,bh:null,ahp:false,of:-99,tl:0,fl:Infinity,vsc:false,fin:false,dnf:false,pit:false,pe:-99,ll:0,rep:0,pw:0,cw:0,box:0,pre:0,aArm:1,bArm:1,rj:0,pn:0,sa:[],
  v:trk&&RC?trk.L/(refT(trk.T.id,CATS[RC.ci].id)||trk.L/45):45});
 const e=$('#radio'),h=$('#radH');if(e)e.className='';if(h)h.textContent=L({es:'Radio del equipo',en:'Team radio',pt:'Rádio da equipe'})}
// pr: 4 respuesta a algo que tocaste (sale en el acto), 3 urgente, 2 táctico, 1 informativo. key+cd: el mismo aviso no se repite antes de cd segundos.
// txt: texto, o función que lo arma. ok: si sigue siendo cierto. no: qué deshacer si al final no llegó a salir.
// Devuelve false si la radio no corre en esta carrera (así quien llama usa el cartel de siempre).
const RADV=[0,8,10,14,6],radGap=pr=>pr>=3?3.5:8;// cuánto puede esperar un mensaje y cuánto aire dejar después del anterior
function radSay(txt,pr=2,key,cd=30,ok,no){if(!RAD.on||SIM||RAD.p!==player)return false;const now=raceT;
 if(key){if(now<(RAD.cd[key]??-1))return true;RAD.cd[key]=now+cd}
 const m={txt,pr,key,ok,no,at:now};if(pr>=4||now-RAD.t>=radGap(pr)&&!RAD.q.some(o=>o.pr>pr)){if(!radShow(m))radNo(m);return true}
 const Q=RAD.q,i=key?Q.findIndex(o=>o.key===key):-1;if(i>=0)Q.splice(i,1);Q.push(m);Q.sort((a,b)=>b.pr-a.pr||a.at-b.at);while(Q.length>3)radNo(Q.pop());return true}
const radTxt=m=>m.ok&&!m.ok()?'':typeof m.txt==='function'?m.txt()||'':m.txt,radNo=m=>{if(m.key)RAD.cd[m.key]=-1;if(m.no)m.no()};
function radShow(m){if(typeof m!=='object')m={txt:m,pr:2};const e=$('#radio'),p=$('#radM');if(!e||!p)return false;const s=radTxt(m);if(!s)return false;
 RAD.t=raceT;RAD.cur=m;m.s=s;m.mal=0;m.u=RAD.rj;m.fin=RAD.rj+clamp(2.4+s.length*.055,3.8,8);p.textContent=s;e.className='';void e.offsetWidth;e.className='on';radCabe();clearTimeout(RAD.h2);
 if(typeof tone==='function'){tone(1250,.05,.04,'sine');setTimeout(()=>tone(1660,.07,.035,'sine'),75)}return true}
// con la interfaz y los botones en grande, en un celu chico la placa no entra entre la tabla y los controles: achica la letra hasta un 20 % y, si no alcanza, sube sobre la última fila de la tabla
function radCabe(){const e=$('#radio'),l=TWF.lim;if(!e||!l)return;e.style.setProperty('--rs',1);e.style.marginTop='';const t=()=>e.offsetHeight*(parseFloat(getComputedStyle($('#hud')).zoom)||1),y=lrect($('#tRows')).bottom+8*(parseFloat($('#hud').style.getPropertyValue('--hs'))||1),q=l-y;
 if(t()<=q)return;for(const s of[.93,.86,.8]){e.style.setProperty('--rs',s);if(t()<=q)return}e.style.marginTop=(q-t()).toFixed(1)+'px'}
function radSale(){const e=$('#radio');RAD.cur=null;if(!e)return;e.className='on out';clearTimeout(RAD.h2);RAD.h2=setTimeout(()=>{if(!RAD.cur)e.className=''},280)}
// lo que está en pantalla sigue vivo. El reloj de la placa es el real y se frena en la pausa: el mensaje no se pierde
function radVivo(){const n=performance.now(),m=RAD.cur;RAD.rj+=clamp((n-(RAD.pn||n))/1000,0,.9);RAD.pn=n;
 if(m){if(RAD.rj>=m.fin)radSale();else if(m.ok||typeof m.txt==='function'){const s=radTxt(m);if(!s){if(++m.mal>1){radSale();RAD.t=Math.min(RAD.t,raceT-6)}}else{m.mal=0;if(s!==m.s&&RAD.rj-m.u>=.5){m.u=RAD.rj;m.s=s;$('#radM').textContent=s;radCabe()}}}}
 const Q=RAD.q;for(let i=Q.length;i--;){const q=Q[i];if(raceT-q.at>RADV[q.pr]||q.ok&&!q.ok()){Q.splice(i,1);radNo(q)}}
 while(Q.length&&raceT-RAD.t>=radGap(Q[0].pr)){const q=Q.shift();if(radShow(q))break;radNo(q)}}
// dónde saldrías si parás ahora (como la ventana de boxes): posición y si hay pista libre
function radRejoin(k,v){const PL=pitLoss()+penPar(k);let pos=1,ahd=1e9,bhd=1e9;
 for(const o of karts){if(o===k||o.fin||o.dnf)continue;const dt=(k.prog-o.prog)*trk.ds/v;if(dt<PL){pos++;ahd=Math.min(ahd,PL-dt)}else bhd=Math.min(bhd,dt-PL)}
 return{pos,clean:ahd>2&&bhd>1.2}}
/* ---- ¿para qué serviría parar ahora? ----
   dan: hay un alerón roto y se recupera lo que cuesta cambiarlo · obl: falta la parada obligatoria · agua: hay una goma mejor para esta pista ·
   uso: la goma no llega al final · '' para nada: entrar sería perder el tiempo de la calle de boxes */
function boxSirve(k){if(!RC||!RC.box||!k||k.fin||k.dnf)return'';if(tyDebe(k))return'obl';if(k.lap>=laps)return'';
 const q=boxCuenta(k);return q.g<q.c*.65?'':q.a>=q.d&&q.a>=q.u?'agua':q.d>=q.u?'dan':'uso'}
// segundos que se recuperan hasta el final parando en esta vuelta (a: goma para el agua, d: alerones, u: goma gastada; g: todo junto) y lo que cuesta (c)
function boxCuenta(k){const dn=dmBoxWorth(k),r=RC.pit&&CLI.on?cliPlanB(k):null,a=r&&(r.w>2||r.w>=0&&k.tc>2)?Math.max(0,r.ad+pitLoss()):0,d=dn?dmGana(k):0,u=RC.pit?gomaPierde(k):0;return{a,d,u,g:a+d+u,c:pitLoss()+(dn?dmPitTime(k):0)}}
// segundos que se van a perder hasta el final por la goma gastada, si no se cambia
function gomaPierde(k){const li=TYRES[k.tc].life,q=laps-(k.lap-1)-cliFr(k),w0=k.tu/li,dw=cliUso(k)/(laps*li);let s=0;for(let i=0;i<8;i++)s+=clamp((w0+dw*q*(i+.5)/8-1)/.3,0,1);return s/8*.14*.42*q*cliVta()}
// la respuesta cuando tocás Boxes: qué te van a poner, o por qué no conviene (y en ese caso hay que confirmar con otro toque; ver pitToggle)
function boxNo(k){if(k.lap>=laps)return L({es:'Es la última vuelta: entrar a boxes no sirve. Traelo hasta la bandera.',en:'It is the last lap: pitting makes no sense. Bring it to the flag.',pt:'É a última volta: entrar nos boxes não adianta. Traga até a bandeira.'});
 const q=boxCuenta(k),c=Math.round(q.c),g=Math.round(q.g),o=L({es:` Si igual querés entrar, ${isTouch?'tocá Boxes':'apretá B'} otra vez.`,en:` If you still want to come in, ${isTouch?'tap Pits':'press B'} again.`,pt:` Se mesmo assim quiser entrar, ${isTouch?'toque em Boxes':'aperte B'} de novo.`});
 return(g>1?L({es:`Parar cuesta unos ${c} s y recuperarías ${g}: no conviene.`,en:`A stop costs about ${c} s and you would only win back ${g}: not worth it.`,pt:`Parar custa uns ${c} s e você recuperaria ${g}: não vale a pena.`}):k.tc>2?L({es:`Ya tenés ${gomN(k.tc)} y son las que van: parar cuesta ${c} s.`,en:`You already have ${gomN(k.tc)}, the right tyre: a stop costs ${c} s.`,pt:`Você já tem ${gomN(k.tc)} e são os certos: parar custa ${c} s.`}):L({es:`La parada ya está hecha y ${gomN(k.tc)} llegan: entrar cuesta ${c} s.`,en:`Your stop is done and the ${gomN(k.tc)} will last: coming in costs ${c} s.`,pt:`A parada já foi feita e ${gomN(k.tc)} aguentam: entrar custa ${c} s.`}))+o}
function boxSi(k){const d=dmOf(k),n=d.fw>=.2,r=d.rw>=.3,x=[RC.pit?k.nextT===k.tc?L({es:'ponemos un juego nuevo',en:'a fresh set',pt:'colocamos um jogo novo'}):L({es:'ponemos ',en:'we fit ',pt:'colocamos '})+gomN(k.nextT):'',n?L({es:'cambiamos la nariz',en:'new nose',pt:'trocamos o bico'}):'',r?L({es:'cambiamos el alerón trasero',en:'new rear wing',pt:'trocamos a asa traseira'}):''].filter(x=>x),T=x.pop(),t=x.length?x.join(', ')+L({es:' y ',en:' and ',pt:' e '})+T:T;
 return L({es:`Copiado: ${t}. Te esperamos al final de ${boxLlega(k)?'esta vuelta':'la próxima vuelta'}.`,en:`Copy that: ${t}. See you at the end of ${boxLlega(k)?'this lap':'the next lap'}.`,pt:`Copiado: ${t}. Esperamos você no fim ${boxLlega(k)?'desta volta':'da próxima volta'}.`})}
// ¿todavía llega a la entrada de boxes de esta vuelta? Y, con el auto de seguridad virtual, ¿llega antes de que termine?
const boxDist=k=>{const p=trk.pit,N=trk.N;return p?((N-p.n-k.idx)+N)%N*trk.ds:0},boxLlega=k=>!!trk.pit&&(trk.N-trk.pit.n-k.idx)*trk.ds>150;
const vscLlega=k=>VSC.on&&boxDist(k)>200&&(boxDist(k)-150)/Math.max(8,k.st.vmax*VSC.f*.92)<VSC.t;
// parciales: a veces (no siempre) el ingeniero comenta el sector que acabás de cerrar: tu mejor parcial, el más rápido
// de todos, cómo andás contra el de adelante en ese sector o cuánto perdiste. Nunca en la primera vuelta, en boxes ni con VSC.
// Si la pista cambió desde aquel parcial (se mojó o se secó), compararlo con el de antes no dice nada de cómo manejaste
function radSector(k,j,t,pm,po,pur){if(!RAD.on||SIM||k!==player||RAD.p!==player)return;const ig=!CLI.on||Math.abs(CLI.ag-(RAD.sa[j]??9))<.06;if(!(t>=pm)||!isFinite(pm))RAD.sa[j]=CLI.ag;
 if(state!=='race'||k.lap<2||k.pitPh||(typeof VSC!=='undefined'&&VSC.on)||Math.random()>.4)return;
 const n=j+1,d=x=>dec(x,2)+' s',rk=ranking(),a=rk[rk.indexOf(k)-1],at=a&&a.secL?a.secL[j]:NaN,near=!!a&&!a.pitPh&&(a.prog-k.prog)*trk.ds<140;let m=null;
 if(pur&&isFinite(po)&&ig)m=L({es:`Sector ${n} violeta: el más rápido de todos. Seguí así.`,en:`Purple sector ${n}: fastest of anyone. Keep it up.`,pt:`Setor ${n} roxo: o mais rápido de todos. Continue assim.`});
 else if(ig&&isFinite(pm)&&pm-t>.08&&pm-t<4)m=L({es:`Sector ${n}: tu mejor parcial, ${d(pm-t)} más rápido.`,en:`Sector ${n}: personal best, ${d(pm-t)} quicker.`,pt:`Setor ${n}: sua melhor parcial, ${d(pm-t)} mais rápido.`});
 else if(near&&isFinite(at)&&at-t>.15&&at-t<1.5)m=L({es:`Le sacás ${d(at-t)} a ${radN(a)} en el sector ${n}. Ahí lo podés atacar.`,en:`You're ${d(at-t)} quicker than ${radN(a)} in sector ${n}. Attack there.`,pt:`Você tira ${d(at-t)} de ${radN(a)} no setor ${n}. Ali dá para atacar.`});
 else if(near&&isFinite(at)&&t-at>.15&&t-at<1.5)m=L({es:`${radN(a)} es ${d(t-at)} más rápido en el sector ${n}. Recuperá en el resto de la vuelta.`,en:`${radN(a)} is ${d(t-at)} quicker in sector ${n}. Make it up elsewhere.`,pt:`${radN(a)} é ${d(t-at)} mais rápido no setor ${n}. Recupere no resto da volta.`});
 else if(ig&&isFinite(pm)&&t-pm>.5&&t-pm<3)m=L({es:`Perdiste ${d(t-pm)} en el sector ${n} contra tu mejor parcial.`,en:`You lost ${d(t-pm)} in sector ${n} against your best.`,pt:`Você perdeu ${d(t-pm)} no setor ${n} em relação à sua melhor parcial.`});
 if(m)radSay(m,1,'sec',75)}
/* ---- atacar y defender: el texto se arma con lo que pasa en ese momento ---- */
const radPeg=(o,ad)=>{const g=radG(o),n=radN(o);return g<.2?(ad?L({es:`Estás pegado a ${n}`,en:`You are right on ${n}`,pt:`Você está colado em ${n}`}):L({es:`${n} está pegado atrás`,en:`${n} is right behind you`,pt:`${n} está colado atrás`})):ad?L({es:`${n} a ${dec(g)} s`,en:`${n} is ${dec(g)} s ahead`,pt:`${n} a ${dec(g)} s`}):L({es:`${n} a ${dec(g)} s atrás`,en:`${n} is ${dec(g)} s behind`,pt:`${n} a ${dec(g)} s atrás`})};
const radYa=(o,t,g)=>{const u=RAD.ta.get(o)??-99;if(raceT-u<t&&radG(o)>g)return true;RAD.ta.set(o,raceT);return false};
function radAtaca(a){if(radYa(a,60,.35))return;const k=player,i=radR('atk',3),lk=RAD.lt.get(k),la=RAD.lt.get(a),x=lk&&la?la-lk:0,f=x>.15&&x<3?L({es:`, y vas ${dec(x)} s más rápido por vuelta`,en:`, you are ${dec(x)} s a lap quicker`,pt:`, e você é ${dec(x)} s mais rápido por volta`}):'',mj=radGoma(a);
 if(mj>.06)return;// tiene mejor goma para esta agua: no es momento
 radSay(mj<-.06?()=>radPeg(a,1)+(CLI.ag<.2?L({es:` y va con ${gomK(a)} en pista casi seca: no tiene agarre. Pasalo ya.`,en:` and on ${gomK(a)} on a nearly dry track: no grip. Go past now.`,pt:` e vai com ${gomK(a)} em pista quase seca: não tem aderência. Passe já.`}):cliTc(a)<3?L({es:` y sigue con ${gomK(a)}: con esta agua no tiene agarre. Pasalo ya.`,en:` and still on ${gomK(a)}: no grip in this water. Go past now.`,pt:` e segue com ${gomK(a)}: com esta água não tem aderência. Passe já.`}):L({es:` y va con ${gomK(a)}: con esta pista las tuyas agarran más.`,en:` and on ${gomK(a)}: your tyres have more grip on this track.`,pt:` e vai com ${gomK(a)}: nesta pista os seus agarram mais.`}))
  :()=>radPeg(a,1)+f+'. '+(rDrs(k)?[L({es:'Tenés DRS: atacalo en la recta.',en:'You have DRS: attack on the straight.',pt:'Você tem DRS: ataque na reta.'}),L({es:'Salí bien de la curva y abrí el DRS.',en:'Get a good exit and open the DRS.',pt:'Saia bem da curva e abra o DRS.'}),L({es:'Esperá la recta: con el DRS lo pasás.',en:'Wait for the straight: DRS gets you past.',pt:'Espere a reta: com o DRS você passa.'})][i]
   :CLI.ag>.4?[L({es:'Salí de su estela de agua para ver y pasalo en la frenada.',en:'Move out of the spray so you can see, then pass under braking.',pt:'Saia da nuvem de água dele para enxergar e passe na frenagem.'}),L({es:'Frená derecho y buscá el lado de adentro.',en:'Brake in a straight line and look for the inside.',pt:'Freie reto e busque o lado de dentro.'}),L({es:'Con agua se equivoca cualquiera: presionalo.',en:'Anyone can slip up in the wet: pressure them.',pt:'Com água qualquer um erra: pressione.'})][i]
   :[L({es:'Atacalo en la frenada.',en:'Attack under braking.',pt:'Ataque na frenagem.'}),L({es:'Salí pegado de la curva y tirate por adentro.',en:'Stay close through the exit and dive inside.',pt:'Saia colado da curva e mergulhe por dentro.'}),L({es:'Usá el rebufo y buscá el lado de adentro.',en:'Use the slipstream and go for the inside.',pt:'Use o vácuo e busque o lado de dentro.'})][i]),2,'atk',20,()=>!VSC.on&&!k.pitPh&&!a.pitPh&&!a.fin&&a.prog>k.prog&&radG(a)<1.5)}
function radDefiende(b){if(radYa(b,45,.25))return;const k=player,i=radR('def',3),ok=()=>!VSC.on&&!k.pitPh&&!b.pitPh&&b.prog<k.prog&&radG(b)<1.3,mj=radGoma(b);
 if(mj>.06)radSay(()=>L({es:`${radN(b)} viene con ${gomK(b)} y es más rápido: no lo pelees, cuidá el auto.`,en:`${radN(b)} is on ${gomK(b)} and quicker: don't fight, look after the car.`,pt:`${radN(b)} vem com ${gomK(b)} e é mais rápido: não brigue, cuide do carro.`}),2,'nf',40,ok);
 else if(RC.pit&&b.pitDone&&!k.pitDone&&b.tw<k.tw-.3)radSay(()=>L({es:`${radN(b)} viene con gomas nuevas y es más rápido: no lo pelees, cuidá las tuyas.`,en:`${radN(b)} is on fresh tyres and quicker: don't fight, look after yours.`,pt:`${radN(b)} vem com pneus novos e é mais rápido: não brigue, cuide dos seus.`}),2,'nf',40,ok);
 else radSay(()=>radPeg(b)+(rDrs(b)&&radG(b)<1?L({es:', con DRS',en:' with DRS',pt:', com DRS'}):'')+'. '+[L({es:'Defendé la interna antes de la frenada.',en:'Defend the inside before braking.',pt:'Defenda o lado de dentro antes da frenagem.'}),L({es:'Cubrí el lado de adentro y salí bien de la curva.',en:'Cover the inside and get a good exit.',pt:'Cubra o lado de dentro e saia bem da curva.'}),L({es:'No le des lugar por adentro.',en:'Leave no room on the inside.',pt:'Não dê espaço por dentro.'})][i],2,'def',20,ok)}
function radTick(dt){if(SIM||!player)return;if(RAD.p!==player)radReset();if(!RAD.on)return;
 if((RAD.acc+=dt)<.25)return;RAD.acc=0;radVivo();
 const k=player,rk=ranking(),pi=rk.indexOf(k),pos=pi+1;
 if(state==='countdown'){if(!RAD.grid)RAD.grid=pos;
  if(!RAD.pre&&(typeof cdT!=='number'||cdT<3.6)){RAD.pre=1;radSay(()=>(pos===1?L({es:'Largás desde la pole. Cubrí la interna en la primera curva.',en:'Starting from pole. Cover the inside into turn one.',pt:'Você larga da pole. Cubra o lado de dentro na primeira curva.'}):L({es:`Largás ${pos}º. Cuidado en la primera curva: evitá el contacto.`,en:`Starting P${pos}. Careful into turn one: avoid contact.`,pt:`Você larga em ${pos}º. Cuidado na primeira curva: evite o contato.`}))+cliPre(),2,'pre',999)}
  return}
 if(state!=='race'&&state!=='done')return;if(!RAD.grid)RAD.grid=pos;
 // tiempos de vuelta de todos (desde la segunda vuelta, la primera es con largada detenida; la de una parada en boxes no cuenta)
 for(const o of karts){const p=RAD.ls.get(o);if(o.pitPh)o.radB=1;if(p===undefined){RAD.ls.set(o,o.ls);continue}if(o.ls!==p){if(o.radB)RAD.lt.delete(o);else if(o.lap>=3)RAD.lt.set(o,o.ls-p);o.radB=0;RAD.ls.set(o,o.ls)}}
 const v=RAD.v,N=trk.N,nm=radN;
 if(k.dnf){if(!RAD.dnf){RAD.dnf=true;RAD.q=[];radSay(L({es:'Tenemos que abandonar. Lo lamento, la próxima será.',en:'We have to retire. Sorry, next time.',pt:'Temos que abandonar. Uma pena, fica para a próxima.'}),4)}return}
 if(k.fin){if(!RAD.fin){RAD.fin=true;RAD.q=[];const rp=1+karts.filter(o=>o!==k&&o.fin&&o.ft<k.ft).length,g=RAD.grid-rp,pen=penDe(k);
   let t=pen?L({es:`Bandera a cuadros. Cruzamos ${rp}º, pero hay ${pen} s de penalización.`,en:`Chequered flag. We crossed P${rp}, but there is a ${pen} s penalty.`,pt:`Bandeira quadriculada. Cruzamos em ${rp}º, mas há ${pen} s de punição.`}):rp===1?L({es:'¡Ganamos! ¡Qué carrera!',en:'We won! What a race!',pt:'Vencemos! Que corrida!'}):rp<=3?L({es:`¡Podio! Terminamos ${rp}º. Gran trabajo.`,en:`Podium! P${rp}. Great job.`,pt:`Pódio! Terminamos em ${rp}º. Grande trabalho.`}):L({es:`Bandera a cuadros: terminamos ${rp}º.`,en:`Chequered flag: P${rp}.`,pt:`Bandeira quadriculada: terminamos em ${rp}º.`});
   if(!pen&&g>=3)t+=L({es:` Remontaste ${g} lugares.`,en:` You gained ${g} places.`,pt:` Você recuperou ${g} posições.`});radSay(t,4)}return}
 if(state!=='race')return;if(k.off&&!k.pitPh)RAD.of=raceT;
 const a=rk[pi-1]||null,b=rk[pi+1]||null,ga=a&&!a.pitPh&&!a.fin?radG(a):99,gb=b&&!b.pitPh&&!b.fin?radG(b):99,enP=()=>k.lap<=laps&&!k.pitReq&&!k.pitPh&&!k.fin;
 // entrada y salida de boxes
 if(!!k.pitPh!==RAD.pit){RAD.pit=!!k.pitPh;if(!RAD.pit&&k.pitT0){RAD.pe=raceT;const cold=RC.pit&&k.tt<.72;
   const slow=k.pitCl&&k.cwl<3,t=k.pitT0||0;
   radSay((k.pitE?L({es:`Se trabó una tuerca y perdimos ${dec(k.pitE)} s.`,en:`A wheel nut got stuck and we lost ${dec(k.pitE)} s.`,pt:`Uma porca travou e perdemos ${dec(k.pitE)} s.`}):slow?L({es:`Parada de ${dec(t)} s.`,en:`${dec(t)} s stop.`,pt:`Parada de ${dec(t)} s.`}):L({es:'Buena parada.',en:'Good stop.',pt:'Boa parada.'}))+(RC.pit?L({es:` Salimos ${pos}º con ${gomN(k.tc)}.`,en:` We rejoin P${pos} on ${gomN(k.tc)}.`,pt:` Saímos em ${pos}º com ${gomN(k.tc)}.`}):L({es:` Salimos ${pos}º.`,en:` We rejoin P${pos}.`,pt:` Saímos em ${pos}º.`}))+(cold?L({es:' Gomas frías: cuidado en las primeras curvas.',en:' Cold tyres: careful in the first corners.',pt:' Pneus frios: cuidado nas primeiras curvas.'}):''),2,'pe',20);
   // una vez por temporada, el ingeniero avisa que a los mecánicos se los puede mejorar
   if(slow&&RC.mode==='career'&&S.car&&S.car.cwh!==S.car.season){S.car.cwh=S.car.season;save();RAD.cw=raceT+13}}}
 if(RAD.cw&&raceT>RAD.cw){RAD.cw=0;const o=karts.filter(o=>o!==k&&o.pitCl&&o.pitDone).map(o=>o.pitT0),m=o.length?o.reduce((a,b)=>a+b,0)/o.length:2.7;radSay(L({es:`Los rivales paran en ${dec(m)} s y nosotros en ${dec(k.pitT0-(k.pitE||0))}. Entre temporadas podés mejorar a los mecánicos.`,en:`Our rivals stop in ${dec(m)} s and we take ${dec(k.pitT0-(k.pitE||0))}. You can upgrade the pit crew between seasons.`,pt:`Os rivais param em ${dec(m)} s e nós em ${dec(k.pitT0-(k.pitE||0))}. Entre temporadas você pode melhorar os mecânicos.`}),1,'cw',999)}
 // el de adelante entra a boxes
 if(a&&a===RAD.ah&&a.pitPh&&!RAD.ahp&&!k.pitReq&&!k.pitPh&&!VSC.on&&k.lap<laps&&radG(a)<4)radSay(()=>{const c=ranking().filter(o=>o.prog>k.prog&&!o.pitPh&&!o.fin&&!o.dnf).pop(),g=c?radG(c):99;return L({es:`${nm(a)} entró a boxes`,en:`${nm(a)} is in the pits`,pt:`${nm(a)} entrou nos boxes`})+(g>2.5?CLI.ag>.12||cliMal(k)?L({es:': tenés pista libre adelante.',en:': clear track ahead.',pt:': você tem pista livre à frente.'}):L({es:': tenés pista libre, apretá ahora.',en:': clear track ahead, push now.',pt:': você tem pista livre, acelere agora.'}):L({es:`. Ahora adelante tenés a ${nm(c)}, a ${dec(g)} s.`,en:`. Now ${nm(c)} is next, ${dec(g)} s ahead.`,pt:`. Agora à frente você tem ${nm(c)}, a ${dec(g)} s.`}))},2,'ap',25,()=>a.pitPh>0&&!k.pitPh);
 RAD.ahp=!!(a&&a.pitPh);
 // vuelta nueva
 if(k.lap!==RAD.lap){const pl=RAD.lap;RAD.lap=k.lap;RAD.pw=raceT+3.5;
  if(pl===1&&k.lap===2&&laps>2&&!k.pitPh){const g=RAD.grid-pos,mal=cliMal(k);
   if(g>=2)radSay(L({es:`¡Gran primera vuelta! Ganaste ${g} lugares: vas ${pos}º.`,en:`Great first lap! ${g} places gained, P${pos}.`,pt:`Ótima primeira volta! Você ganhou ${g} posições: está em ${pos}º.`}),2,'st',999);
   else if(g<=-2)radSay(L({es:`Perdiste ${-g} lugares en la primera vuelta.`,en:`Lost ${-g} places on the first lap.`,pt:`Você perdeu ${-g} posições na primeira volta.`})+(mal?L({es:` Con ${gomS(k.tc)} no hay agarre: aguantá hasta boxes.`,en:` There is no grip on ${gomS(k.tc)}: hang on until the stop.`,pt:` Com ${gomS(k.tc)} não há aderência: aguente até os boxes.`}):dmBoxWorth(k)?L({es:' El auto está tocado: cuidalo.',en:' The car is damaged: nurse it.',pt:' O carro foi tocado: cuide dele.'}):L({es:' Paciencia: hay ritmo para recuperar.',en:' Stay patient, the pace is there.',pt:' Paciência: há ritmo para recuperar.'})),2,'st',999)}
  if(k.lap===laps&&laps>1)RAD.ll=raceT+2.4;else if(k.lap>3&&k.lap%3===1)RAD.rep=raceT+4;
  if(tyDebe(k)&&!k.pitReq&&!k.pitPh&&k.lap===laps-1&&laps>2)radSay(()=>L({es:`Box, box. Quedan dos vueltas y falta la parada obligatoria: ponemos ${gomN(tyPick(k))}.`,en:`Box, box. Two laps to go and the mandatory stop is pending: we fit ${gomN(tyPick(k))}.`,pt:`Box, box. Faltam duas voltas e a parada obrigatória: vamos colocar ${gomN(tyPick(k))}.`})+radBoxHint(),3,'pl',999,enP)}
 // vuelta más rápida de la carrera
 if(fastLap.k===k&&fastLap.t<RAD.fl){RAD.fl=fastLap.t;if(k.lap>2){const t=fastLap.t;radSay(L({es:`Vuelta más rápida de la carrera: ${fmt(t)}. ¡Excelente!`,en:`Fastest lap of the race: ${fmt(t)}. Mega!`,pt:`Volta mais rápida da corrida: ${fmt(t)}. Excelente!`}),1,'fl',20,()=>fastLap.k===k&&fastLap.t===t)}}
 // límites de pista (el cartel avisa la advertencia; la radio aconseja)
 const tl=k.tlN||0;if(tl!==RAD.tl){RAD.tl=tl;
  if(tl===2)radSay(L({es:'Ya van dos advertencias por límites de pista. Dejá margen en las salidas.',en:'Two track-limit warnings now. Leave some margin on the exits.',pt:'Já são duas advertências por limites de pista. Deixe margem nas saídas.'}),2,'tl2',99);
  else if(tl===3)radSay(L({es:'Bandera blanca y negra: la próxima son 5 s de penalización.',en:'Black and white flag: the next one is a 5 s penalty.',pt:'Bandeira preta e branca: na próxima são 5 s de punição.'}),3,'tl3',99);
  else if(tl>=4)radSay(L({es:'Nos dieron 5 s de penalización. Tranquilo: recuperalos en pista.',en:'We got a 5 s penalty. Stay calm and make it up on track.',pt:'Recebemos 5 s de punição. Calma: recupere na pista.'}),3,'tl4',30)}
 // VSC: si llegás a la entrada antes de que termine, la parada cuesta menos (lo avisan las reglas); si no, solo cuidar el ritmo
 if(VSC.on!==RAD.vsc){RAD.vsc=VSC.on;if(VSC.on&&!vscConv(k))radSay(L({es:'VSC: bajá el ritmo, respetá el delta y no adelantes.',en:'VSC: slow down, keep to the delta and no overtaking.',pt:'VSC: baixe o ritmo, respeite o delta e não ultrapasse.'}),3,'vsc',30,()=>VSC.on)}
 // adelantamientos: el de adelante quedó atrás (o el de atrás pasó) sin boxes de por medio
 if(RAD.pos&&k.lap>=2&&!k.pitPh&&raceT-RAD.pe>8){const A=RAD.ah,B=RAD.bh;
  if(pos<RAD.pos&&A&&rk.indexOf(A)>pi&&!A.pitPh&&!A.dnf){const i=radR('ov',3);radSay(()=>{const n=ranking()[radPos(k)-2],g=n&&!n.pitPh?radG(n):99;return[L({es:`¡Bien ahí! Pasaste a ${nm(A)}.`,en:`Nice move on ${nm(A)}!`,pt:`Muito bem! Você passou ${nm(A)}.`}),L({es:`Pasaste a ${nm(A)}. ¡Muy buena!`,en:`You are past ${nm(A)}. Great stuff!`,pt:`Você passou ${nm(A)}. Muito boa!`}),L({es:`¡Eso! ${nm(A)} quedó atrás: vas ${radPos(k)}º.`,en:`Yes! ${nm(A)} is behind: P${radPos(k)}.`,pt:`Isso! ${nm(A)} ficou para trás: você está em ${radPos(k)}º.`})][i]+(g>=.2&&g<3?L({es:` Ahora ${nm(n)}, a ${dec(g)} s.`,en:` ${nm(n)} is next, ${dec(g)} s ahead.`,pt:` Agora ${nm(n)}, a ${dec(g)} s.`}):'')},2,'ov',20,()=>A.prog<k.prog)}
  else if(pos>RAD.pos&&B&&rk.indexOf(B)<pi&&!B.pitPh){const i=radR('lo',2),n=laps-k.lap;
   radSay(raceT-RAD.of<7?L({es:'Perdimos lugares por la salida de pista. ',en:'We lost places going off. ',pt:'Perdemos posições pela saída de pista. '})+(cliMal(k)?L({es:`Con ${gomS(k.tc)} no hay agarre: te conviene parar.`,en:`There is no grip on ${gomS(k.tc)}: you should stop.`,pt:`Com ${gomS(k.tc)} não há aderência: vale a pena parar.`}):n>1?L({es:`Tranquilo: quedan ${n} vueltas para recuperar.`,en:`Stay calm: ${n} laps left to recover.`,pt:`Calma: faltam ${n} voltas para recuperar.`}):L({es:'Cerrá la carrera sin errores.',en:'Bring it home cleanly.',pt:'Feche a corrida sem erros.'}))
    :radGoma(B)>.06?L({es:`Te pasó ${nm(B)}, que va con ${gomK(B)} y tiene más agarre. No lo sigas.`,en:`${nm(B)} got past on ${gomK(B)} with more grip. Don't chase.`,pt:`${nm(B)} passou você: vai com ${gomK(B)} e tem mais aderência. Não siga.`})
    :[L({es:`Te pasó ${nm(B)}. Quedate cerca: ${rDrs(k)?'con el DRS':'con el rebufo'} se la devolvés.`,en:`${nm(B)} got past. Stay close: ${rDrs(k)?'use DRS':'use the slipstream'} to get it back.`,pt:`${nm(B)} passou você. Fique perto: ${rDrs(k)?'com o DRS':'com o vácuo'} você devolve.`}),L({es:`${nm(B)} te pasó. No lo dejes ir y buscalo en la próxima recta.`,en:`${nm(B)} is through. Don't let them go: try again on the next straight.`,pt:`${nm(B)} passou você. Não deixe escapar e busque na próxima reta.`})][i],2,'lo',25,()=>B.prog>k.prog&&(raceT-RAD.of<12||radG(B)<4))}}
 RAD.pos=pos;RAD.ah=a;RAD.bh=b;
 // banderas azules: te saca una vuelta el de atrás / el de adelante está una vuelta abajo
 if(!k.pitPh)for(const o of karts){if(o===k||o.fin||o.dnf||o.pitPh)continue;const id=karts.indexOf(o),rel=()=>(((o.prog-k.prog)%N)+N)%N,up=()=>o.prog-k.prog>N*.5&&rel()>N*.5?(N-rel())*trk.ds/v:99,dn=()=>o.prog-k.prog<-N*.5&&rel()<N*.5?rel()*trk.ds/v:99;
  if(up()<1.1)radSay(L({es:`Bandera azul: dejá pasar a ${nm(o)}, que te saca una vuelta. No pierdas tiempo peleando.`,en:`Blue flag: let ${nm(o)} through, they are lapping you. Don't lose time fighting.`,pt:`Bandeira azul: deixe passar ${nm(o)}, que está uma volta à frente. Não perca tempo brigando.`}),3,'bf'+id,40,()=>!o.pitPh&&!k.pitPh&&up()<2);
  else if(dn()<1.3)radSay(L({es:`${nm(o)} está una vuelta abajo y tiene bandera azul: pasalo sin arriesgar.`,en:`${nm(o)} is a lap down with blue flags: pass without taking risks.`,pt:`${nm(o)} está uma volta atrás e tem bandeira azul: passe sem arriscar.`}),1,'lp'+id,60,()=>!o.pitPh&&!k.pitPh&&dn()<2.2)}
 // atacar / defender (se rearma cuando la distancia vuelve a abrirse)
 if(ga>1.4)RAD.aArm=1;if(gb>1.2)RAD.bArm=1;
 if(!VSC.on&&k.lap>=2&&!k.pitPh){if(ga<1&&RAD.aArm){RAD.aArm=0;radAtaca(a)}else if(gb<.7&&RAD.bArm){RAD.bArm=0;radDefiende(b)}}
 // estrategia de boxes (parada obligatoria con dos compuestos). Pedir «esta vuelta» solo si todavía llega a la entrada
 if(RC.pit&&!k.pitDone&&enP()&&!VSC.on&&!cliEspera(k)&&tyDebe(k)&&boxLlega(k)){
  if(k.tw>=.92)radSay(()=>L({es:`Box, box. Las gomas están terminadas: ponemos ${gomN(tyPick(k))}.`,en:`Box, box. The tyres are finished: we fit ${gomN(tyPick(k))}.`,pt:`Box, box. Os pneus acabaram: vamos colocar ${gomN(tyPick(k))}.`})+radBoxHint(),3,'tw'+k.lap,999,enP);
  else if(RAD.pw&&raceT>=RAD.pw&&k.lap>=Math.max(2,Math.ceil(laps*.35))&&k.lap<laps-1&&k.tw>=.4&&RAD.box<2){RAD.pw=0;if(radRejoin(k,v).clean){RAD.box++;radSay(()=>L({es:`Box, box esta vuelta: ponemos ${gomN(tyPick(k))} y salís ${radRejoin(k,v).pos}º con pista libre.`,en:`Box, box this lap: we fit ${gomN(tyPick(k))} and you rejoin P${radRejoin(k,v).pos} in clean air.`,pt:`Box, box nesta volta: colocamos ${gomN(tyPick(k))} e você sai em ${radRejoin(k,v).pos}º com pista livre.`})+radBoxHint(),3,'pw',40,enP,()=>RAD.box--)}}}
 else if(RC.pit&&k.pitDone&&k.tw>=1&&!k.pitReq&&!k.pitPh)radSay(L({es:'Gomas al límite: cuidá la tracción a la salida de las curvas.',en:'Tyres on the limit: careful with traction out of the corners.',pt:'Pneus no limite: cuide da tração na saída das curvas.'}),1,'tw2',120);
 // última vuelta y parte de distancias
 if(RAD.ll&&raceT>=RAD.ll){RAD.ll=0;const ok=()=>k.lap>=laps&&!k.fin&&!k.pitPh;if(!tyDebe(k)){
  if(a&&ga<1.2)radSay(()=>L({es:'Última vuelta. ',en:'Last lap. ',pt:'Última volta. '})+radPeg(a,1)+L({es:': ¡es ahora!',en:': now or never!',pt:': é agora!'}),3,'ll',99,()=>ok()&&a.prog>k.prog);
  else if(b&&gb<1)radSay(()=>L({es:'Última vuelta. ',en:'Last lap. ',pt:'Última volta. '})+radPeg(b)+L({es:': sin errores y la traemos.',en:': no mistakes and we bring it home.',pt:': sem erros e trazemos para casa.'}),3,'ll',99,()=>ok()&&b.prog<k.prog);
  else radSay(()=>radPos(k)===1?L({es:'Última vuelta. Vas primero: traela a casa.',en:'Last lap. Leading: bring it home.',pt:'Última volta. Você está em primeiro: traga para casa.'}):L({es:`Última vuelta, vas ${radPos(k)}º. Traela a casa.`,en:`Last lap, P${radPos(k)}. Bring it home.`,pt:`Última volta, você está em ${radPos(k)}º. Traga para casa.`}),2,'ll',99,ok)}}
 if(RAD.rep&&raceT>=RAD.rep){RAD.rep=0;if((ga<15||gb<15)&&raceT-RAD.t>14)radSay(()=>{const R=ranking(),i=R.indexOf(k),A=R[i-1],B=R[i+1],x=A&&!A.pitPh?radG(A):99,y=B&&!B.pitPh?radG(B):99,q=x<15,w=y<15;
  return(i===0?L({es:'Vas primero.',en:'Leading.',pt:'Você está em primeiro.'}):L({es:`Vas ${i+1}º.`,en:`P${i+1}.`,pt:`Você está em ${i+1}º.`}))+(q?L({es:` ${nm(A)} ${x<.2?'justo':`a ${dec(x)} s`} adelante`,en:` ${nm(A)} ${x<.2?'right':dec(x)+' s'} ahead`,pt:` ${nm(A)} ${x<.2?'logo':`a ${dec(x)} s`} à frente`}):'')+(q&&w?',':'')+(w?L({es:` ${nm(B)} ${y<.2?'justo':`a ${dec(y)} s`} atrás`,en:` ${nm(B)} ${y<.2?'right':dec(y)+' s'} behind`,pt:` ${nm(B)} ${y<.2?'logo':`a ${dec(y)} s`} atrás`}):'')+(q||w?'.':'')},1,'rep',25,()=>!k.pitPh)}
}
