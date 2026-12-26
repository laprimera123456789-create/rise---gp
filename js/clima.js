'use strict';
/* ================= clima: lluvia durante la carrera =================
   Un solo estado para todo el juego; de acá leen el cielo, la luz, la bruma, la pista, la estela, el sonido, el agarre, los rivales y la radio.
     nu  nubes (0 a 1): se cierran antes de que llueva
     ll  lluvia que cae (0 a 1)
     ag  agua en la pista (0 a 1): sube y baja más lento que la lluvia. Es el mismo valor que usa el piso (CINE.wet)
   En la Fórmula Mundial, que para en boxes, la lluvia puede llegar en plena carrera y hay que cambiar a intermedias o lluvia.
   Las demás categorías no paran: si llueve de entrada, la carrera se declara mojada y todos salen con goma de lluvia; si llega más tarde es una
   lluvia floja, y todos la aguantan con las lisas. */
const CLI={on:false,dec:false,cs:false,m:0,p:[],ll:0,nu:0,nf:0,f1:0,f2:0,acc:0,iv:0,im:0,av:{},tll:0,sd:false,sc:false,F:[0],P:[[],[],[],[],[]],tb:null,u:{nu:{value:0},cam:{value:new THREE.Vector3()},sky:{value:new THREE.Color(.5,.5,.5)}}};
Object.defineProperty(CLI,'ag',{get:()=>CINE.wet.value,set:v=>{CINE.wet.value=v}});
/* probabilidad de carrera con lluvia por circuito: estimación propia a partir del clima de cada lugar en la época de la fecha
   (días con lluvia del mes, reducidos porque la carrera dura poco). No es una estadística oficial */
const LLUP={baires:.15,zandvoort:.22,spielberg:.27,mogyorod:.15,monza:.12,montmelo:.09,mexico:.1,silverstone:.2,spa:.3,interlagos:.28,melbourne:.13,montreal:.23,austin:.12,monaco:.1,suzuka:.2,shanghai:.2,miami:.18,madrid:.06,baku:.05,sepang:.33,singapur:.24,vegas:.03,lusail:.02,abudhabi:.02,imola:.17,mugello:.13,ricard:.04,hockenheim:.2,misano:.11,vallelunga:.12,
 lonato:.16,adria:.15,genk:.24,zuera:.06,zuerac:.06,laconca:.09,sarno:.13,viterbo:.12,franciacorta:.16,valencia:.07,mulsen:.22,kristianstad:.24};
function cliCero(){Object.assign(CLI,{on:false,dec:false,sd:false,m:0,p:[],ll:0,nu:0,nf:0,f1:0,f2:0,acc:0,iv:0,av:{},tll:0,tb:null});CLI.ag=0;if(CLI.cs){CLI.cs=false;if(S.set.q<3)sun.castShadow=true}cliSombra(0)}
// intensidad de lluvia prevista en el segundo t de carrera: tramos con pendiente de 25 s entre uno y otro
function cliLl(t){let v=CLI.p.length?CLI.p[0][1]:0;for(let i=1;i<CLI.p.length;i++){const[a,b]=CLI.p[i];if(t<=a)break;v=lerp(v,b,clamp((t-a)/25,0,1))}return v}
const cliAgua=(a,ll,dt)=>{const T=Math.min(1,ll*1.12);return a+(T-a)*(1-Math.exp(-dt/(T>a?42:95)))};
/* pronóstico: agua en la pista cada 4 s, hasta 400 s. Más allá de los dos minutos se supone que sigue lloviendo igual, como con el radar de verdad.
   Con eso, y para las categorías que paran, lo que va a ir perdiendo cada goma (P: sumas acumuladas) */
const cliPron=()=>{let a=CLI.ag;const F=CLI.F,l=cliLl(raceT+120);F.length=0;F.push(a);for(let i=1;i<=100;i++)F.push(a=cliAgua(a,i<=30?cliLl(raceT+i*4):l,4));CLI.f1=F[10];CLI.f2=F[30];
 if(CLI.tb)for(let t=0;t<5;t++){const P=CLI.P[t],g=t<3?TYRES[t].g:1;let s=0;P[0]=0;for(let i=0;i<100;i++){const q=(F[i]+F[i+1])/2;P[i+1]=s+=cliPier(cliGt(t,q)*g-(t>2?.09*Math.max(0,1-q/.2):0))}}};
const cliVta=()=>refT(trk.T.id,CATS[RC.ci].id)||trk.L/45;
const cliDur=()=>laps*cliVta()*1.1;
/* clima de la carrera. cfg.clima: 0 seco, 1 cambiante, 2 lluvia; sin definir o −1, lo decide el lugar. En el modo historia sale de la fecha:
   si repetís la carrera, el clima es el mismo */
function cliPlan(cfg){cliCero();if(['tt','quali','prac','preview'].includes(cfg.mode)||cfg.tut||cfg.chal)return;const id=trk.T.id,c=cfg.mode==='career'?S.car:null,
  r=rng(c?hashS('clima'+c.season+'|'+c.round+'|'+c.ci+'|'+(cfg.ses&&cfg.ses.k||'')):cfg.cs??(cfg.cs=Math.floor(rnd()*1e9)));let m=cfg.clima??-1;const q=r();
 // la primera fecha del modo historia siempre es en seco
 if(m<0)m=c&&c.season<=1&&c.round===0&&c.ci===0?0:q<(LLUP[id]??.12)?(r()<.5?1:2):RC.ci>=5&&q<(LLUP[id]??.12)*1.7?3:0;
 if(!m)return;const D=Math.max(90,cliDur()),P=RC.pit;CLI.on=true;CLI.m=m;let ag=0;
 if(m===3)CLI.p=[[0,0]];
 else if(m===1){const t0=D*(.24+.22*r());CLI.p=P?[[0,0],[t0,.3],[t0+22,.45+.5*r()]]:[[0,0],[t0,.22+.16*r()]];if(r()<.4)CLI.p.push([D*(.68+.14*r()),0])}
 else{const a=.5+.45*r(),w=r();CLI.dec=!P;CLI.p=[[0,a]];ag=Math.min(.95,a+.05);if(P&&w<.4)CLI.p.push([D*(.18+.2*r()),0]);else if(w<.8)CLI.p.push([D*(.25+.25*r()),a>.72?.4+.1*r():.92])}
 CLI.ag=ag;CLI.ll=CLI.tll=CLI.p[0][1];CLI.sd=cliSd();CLI.nu=ag>.2?1:m===1?.25:.2;
 // si va a estar cubierto toda la carrera no hay sombra dura que dibujar: se decide acá, antes de compilar los materiales
 if(CLI.dec&&S.set.q<3&&!SIM){CLI.cs=true;sun.castShadow=false}
 if(P)CLI.tb=cliTabla(player||karts[0]);cliPron();if(P)for(const k of karts){const w=cliGoma(k);if(w>2){k.tc=w;k.used=[w];if(k.ai&&k!==player)k.ai.pitLap=99}}
 for(const k of karts)cliVt(k)}
/* ---- agarre ----
   Relativo a la pista seca. Lisa: se cae apenas hay película de agua. Intermedia: la mejor entre húmedo y mojado. Lluvia: la única que evacúa mucha agua,
   pero en seco se recalienta. Los cruces quedan en 24 % (lisa a intermedia) y 61 % de agua (intermedia a lluvia). Medido en Monza con 22 autos: la vuelta sale
   8 % más lenta en húmedo y 12 % en mojado con el neumático correcto; con lisas en mojado se pierde el doble */
const cliGt=(tc,a)=>tc===3?(a<.35?lerp(.88,.84,a/.35):.84-.24*sstep(.35,1.1,a)):tc===4?(a<.35?lerp(.8,.815,a/.35):lerp(.815,.71,(a-.35)/.65)):1-.55*sstep(.04,.62,a);
const cliTc=k=>RC&&RC.pit?k.tc:CLI.dec?4:0;
// agua debajo de cada auto respecto de la que hay a cielo abierto: en el túnel no llueve y queda solo la que meten las gomas por la huella
function tunW(k){const T=trk&&trk.tun;if(!T||k.idx<T[0]||k.idx>T[1])return 1;return tunAgua((k.idx-T[0])*trk.ds,(T[1]-T[0])*trk.ds,(k.d||0)-trk.lo[k.idx])}
const cliAgK=k=>CLI.ag&&CLI.ag*tunW(k);
function cliG(k,todo){if(!CLI.on)return 1;const a=todo?CLI.ag:cliAgK(k);let g=cliGt(cliTc(k),a);if(a>.15&&k.kerb)g*=1-.14*Math.min(1,a*1.4);return g}
// tracción al salir despacio: con agua las ruedas patinan; a más velocidad deja de limitar
const cliTr=(k,sp,g)=>CLI.on&&cliAgK(k)>.04?Math.min(1,g*1.08+.6*sp/k.st.vmax):1;
// la goma de agua sobre pista seca se destruye; la lisa sobre agua casi no se gasta
const cliUso=k=>!CLI.on?1:k.tc>2?1+4*(1-clamp(CLI.ag/.22,0,1)):1-.5*Math.min(1,CLI.ag*2);
// los rivales (y la línea de frenada del jugador) calculan sus velocidades con el agarre del momento
function cliVt(k){const q=Math.round(cliG(k,1)/.04)*.04,o=k.vq??1;if(Math.abs(q-o)<.02)return;k.vq=q;const s=k.st,bf=k.ai&&k!==player?DIF().bf:.8;k.vt=q>.98?vtFor(s,bf):vtFor(Object.assign({},s,{lat:s.lat*q,df:s.df*q,brk:s.brk*q}),bf);
 if(k===player&&!SIM&&trk.lineMesh)paintLine(q>.98?s:Object.assign({},s,{lat:s.lat*q,df:s.df*q,brk:s.brk*q}))}
/* ---- neumáticos en la Fórmula Mundial: 3 = intermedia, 4 = lluvia ----
   La cuenta es la de un muro de boxes: con el pronóstico del agua y lo que pierde cada goma en este circuito se busca el plan más rápido de acá a la
   bandera, contando lo que cuesta cada parada. Así no se manda a poner intermedias una vuelta antes de que ya vayan las lisas */
const cliFr=k=>((k.prog%trk.N)+trk.N)%trk.N/trk.N;
/* segundos que se pierden por vuelta según el agarre (de 0,4 a 1,08), en este circuito: distancia sobre velocidad objetivo, comparada con pista seca.
   Contra autos corriendo en Spa, Monza y Silverstone, con 10 a 90 % de agua y las tres clases de goma, acierta dentro del 15 % */
function cliTabla(k){const s=k.st,N=trk.N,ds=trk.ds,kl=trk.kl,v=new Float32Array(N),vm=s.vmax*1.05,A=[];
 for(let j=0;j<18;j++){const q=.4+j*.04,la=s.lat*q,df=s.df*q,st=Object.assign({},s,{lat:la,df,brk:s.brk*q});for(let i=0;i<N;i++){const c=Math.abs(kl[i]);v[i]=c<=df+1e-5?vm:Math.min(vm,Math.sqrt(la/(c-df)))}
  for(let p=0;p<2;p++)for(let i=N-1;i>=0;i--){const n=v[(i+1)%N];v[i]=Math.min(v[i],Math.sqrt(n*n+2*brkOf(st,n)*ds))}let t=0;for(let i=0;i<N;i++)t+=ds/v[i];A.push(t)}
 return A.map(t=>(t-A[15])*1.06)}
const cliPier=g=>{const T=CLI.tb,x=clamp((g-.4)/.04,0,16.999),i=x|0;return T[i]+(T[i+1]-T[i])*(x-i)};
// segundos por vuelta que pierde la goma t, en promedio, entre dos momentos de acá en adelante
const cliSum=(t,s)=>{const P=CLI.P[t],x=s/4;if(x>=100)return P[100]+(P[100]-P[99])*(x-100);const i=x|0;return P[i]+(P[i+1]-P[i])*(x-i)},cliLs=(t,a,b)=>(cliSum(t,b)-cliSum(t,a))*4/Math.max(1,b-a);
/* el plan: de la última vuelta hacia atrás, lo mínimo que se puede perder con cada goma si se la lleva desde ahí (A, todavía sin parar; B, ya parado).
   w: goma por la que conviene parar al final de esta vuelta · ad: segundos que se ganan contra seguir y parar en el mejor momento más adelante ·
   vta: lo que se gana en la primera vuelta · g: la mejor para poner si se para igual · V: lo que se pierde hasta el final con cada una */
function cliPlanB(k){const o=k.cpb;if(o&&o.tc===k.tc&&o.lap===k.lap&&o.ph===k.pitPh&&o.es===state&&raceT>=o.t&&raceT-o.t<.24)return o;
 const lar=state==='countdown',n=lar?laps:laps-k.lap,T=cliVta(),te=lar||k.pitPh?0:(1-cliFr(k))*T,PL=pitLoss(),s=tySeca(k),G=k.tc<3?[k.tc,s,3,4]:[s,3,4],r=k.cpb={t:raceT,tc:k.tc,lap:k.lap,ph:k.pitPh,es:state,w:-1,ad:-PL,vta:0,g:s,V:{}};if(n<1)return r;
 let A=G.map(()=>tyDebe(k)?PL:0),B=G.map(()=>0);for(let i=n-1;i>=0;i--){const z=i<n-1?PL+Math.min(...B):1e9,l=G.map(t=>cliLs(t,te+i*T,te+(i+1)*T));A=l.map((x,t)=>x+Math.min(A[t],z));B=l.map((x,t)=>x+Math.min(B[t],z))}
 const S=A[G.indexOf(k.tc)];let m=1e9,q=1e9;G.forEach((t,i)=>{r.V[t]=B[i];if(t!==k.tc&&B[i]<m){m=B[i];r.w=t}if((t>2||t===s)&&B[i]<q-.05){q=B[i];r.g=t}});r.ad=S-PL-m;r.vta=cliLs(k.tc,te,te+T)-cliLs(r.w,te,te+T);return r}
// la mejor goma para poner en la próxima entrada a boxes (o ya, si está largando o parado)
const cliGoma=k=>CLI.on&&RC.pit?cliPlanB(k).g:-1;
// Con lo que dice el radar no alcanza para mandar a parar a alguien que va con lisas en seco: hace falta que ya llueva o que haya agua en la pista
const cliMoja=()=>CLI.ll>.05||CLI.ag>.12;
// la goma por la que conviene parar en esta vuelta, o −1 si no conviene. um: segundos que tiene que ganar el plan para valer la pena
const cliPide=(k,um=1.5)=>{if(!CLI.on||!RC.pit||k.lap>=laps)return-1;const r=cliPlanB(k),w=r.w;return w>=0&&(w>2||k.tc>2)&&(w<3||k.tc>2||cliMoja())&&r.ad>um&&r.vta>1?w:-1},cliConv=(k,w)=>w>=0&&cliPide(k)===w;
// el reglamento de los dos compuestos solo vale en seco: si usaste goma de agua, la parada deja de ser obligatoria
const tyPen=k=>new Set(k.used).size<2&&!k.used.some(i=>i>2),tyDebe=k=>!!(RC&&RC.pit&&!k.pitDone&&tyPen(k));
const cliViene=()=>CLI.on&&(CLI.f2>.24||CLI.ag>.12);
// los tres compuestos que se ofrecen: en seco los tres lisos; con agua o lluvia en camino, el liso recomendado y los dos de agua
const tyOp=()=>cliViene()||player&&player.tc>2?[tySeca(player),3,4]:[0,1,2];
// cada rival decide en la segunda mitad de la vuelta, con más o menos paciencia; así no entran los 22 juntos
function cliIA(k){if(!k.ai||k===player||k.fin||k.dnf||k.pitPh||k.pitReq||k.lap>=laps||cliFr(k)<.45)return;const w=cliPide(k,k.ai.hu??(k.ai.hu=1+rnd()*6));if(w>=0){k.ai.nextT=w;k.pitReq=true}}
// con la goma equivocada cada vuelta cuesta más que esperar en la calle de boxes: vale entrar atrás del compañero
const cliUrge=k=>CLI.on&&!!RC.pit&&!!k.ai&&k.pitReq&&(k.tc>2||k.ai.nextT>2)&&cliGt(k.ai.nextT,CLI.ag)-cliGt(k.tc,CLI.ag)>.06;
// la parada en seco que ya estaba planeada espera si la lluvia está por llegar, y no se hace si ya se corre con goma de agua
const cliEspera=k=>CLI.on&&(k.tc>2||cliViene()&&k.tw<1.02&&!(tyDebe(k)&&k.lap>=laps-1));
/* ---- paso del tiempo ---- */
// con lluvia o pista mojada dirección de carrera deshabilita el DRS (reglamento de F3 2026, art. 21.4: poca visibilidad)
const cliSd=()=>CLI.ag>(CLI.sd?.14:.22)||CLI.ll>(CLI.sd?.1:.2);
function cliTick(dt){if(!CLI.on)return;const t=state==='countdown'?0:raceT,tg=cliLl(t);CLI.ll+=clamp(tg-CLI.ll,-dt*.06,dt*.06);if(state!=='countdown')CLI.ag=cliAgua(CLI.ag,CLI.ll,dt);
 let n=CLI.ll>.02?1:0;for(let s=10;s<=70&&!n;s+=12)if(cliLl(t+s)>.05)n=1;if(CLI.m===3){const D=cliDur(),x=t/D;n=x>.15&&x<.6?.85:.3}n=Math.max(n,CLI.ag*.75,CLI.m===1&&!CLI.dec?.25:0);CLI.nu+=clamp(n-CLI.nu,-dt/45,dt/45);
 if(karts.length)cliVt(karts[CLI.iv=(CLI.iv+1)%karts.length]);
 if((CLI.acc+=dt)<.5)return;CLI.acc=0;CLI.sd=cliSd();cliPron();if(state==='race'){if(RC.pit)for(let i=CLI.im^=1;i<karts.length;i+=2)cliIA(karts[i]);if(!SIM&&player&&!player.fin&&!player.dnf){cliSigue(player);cliRadio()}}}
/* ---- avisos ----
   Por la radio en las categorías que la tienen (F3, F2 y Mundial); en las demás, cartel corto en pantalla.
   Lo que pasa en la pista se dice con el agua y la lluvia de este momento; lo que dice el radar, como pronóstico */
// f: arma el texto cuando se muestra. ok: si todavía es cierto. Si no llegó a salir, puede volver a intentarse
function cliDice(k,f,pr=2,corto,ok){const A=CLI.av;if(A[k])return false;A[k]=raceT||.01;if(!radSay(f,pr,'cli'+k,40,ok,()=>{A[k]=0})&&corto)flash(L(corto),2200,true);return true}
const cliSeg=x=>x<1.5?L({es:'más de un segundo',en:'over a second',pt:'mais de um segundo'}):x>12?L({es:`más de ${Math.floor(x/5)*5} s`,en:`over ${Math.floor(x/5)*5} s`,pt:`mais de ${Math.floor(x/5)*5} s`}):L({es:`unos ${Math.round(x)} s`,en:`about ${Math.round(x)} s`,pt:`uns ${Math.round(x)} s`});
// la orden de entrar: qué tenés puesto, cómo está la pista, qué se pone y cuánto se gana
function cliOrden(k,w){const a=CLI.ag,t=k.tc,T=gomS(t),W=gomN(w),g=cliSeg(cliPlanB(k).vta);
 return L({es:'Box, box. ',en:'Box, box. ',pt:'Box, box. '})+(t<3?a<.2?L({es:`La pista se está mojando y tenés ${T}: ponemos ${W}.`,en:`The track is getting wet and you are on ${T}: we fit ${W}.`,pt:`A pista está molhando e você tem ${T}: vamos colocar ${W}.`}):L({es:`Tenés ${T} y la pista está mojada: con ${W} ganás ${g} por vuelta.`,en:`You are on ${T} and the track is wet: ${W} gain you ${g} a lap.`,pt:`Você tem ${T} e a pista está molhada: com ${W} você ganha ${g} por volta.`})
  :w<3?a>.16?L({es:`La pista se seca y tenés ${T}: con ${W} ganás ${g} por vuelta.`,en:`The track is drying and you are on ${T}: ${W} gain you ${g} a lap.`,pt:`A pista está secando e você tem ${T}: com ${W} você ganha ${g} por volta.`}):L({es:`La pista está seca y tenés ${T}: con ${W} ganás ${g} por vuelta.`,en:`The track is dry and you are on ${T}: ${W} gain you ${g} a lap.`,pt:`A pista está seca e você tem ${T}: com ${W} você ganha ${g} por volta.`})
  :w>t?L({es:`Tenés ${T} y ${a>.5?'hay mucha agua':'cada vez hay más agua'}: con ${W} ganás ${g} por vuelta.`,en:`You are on ${T} and there is ${a>.5?'a lot of water':'more and more water'}: ${W} gain you ${g} a lap.`,pt:`Você tem ${T} e ${a>.5?'há muita água':'há cada vez mais água'}: com ${W} você ganha ${g} por volta.`})
  :L({es:`Tenés ${T} y ya hay menos agua: con ${W} ganás ${g} por vuelta.`,en:`You are on ${T} and there is less water now: ${W} gain you ${g} a lap.`,pt:`Você tem ${T} e já há menos água: com ${W} você ganha ${g} por volta.`}))+radBoxHint()}
// una vuelta después, si seguiste: un solo recordatorio y después silencio. El botón de boxes queda titilando
const cliOtra=(k,w)=>L({es:`Seguís con ${gomS(k.tc)} y perdés ${cliSeg(cliPlanB(k).vta)} por vuelta. Si querés ${gomN(w)}, ${isTouch?'tocá Boxes':'apretá B'}.`,en:`Still on ${gomS(k.tc)}, losing ${cliSeg(cliPlanB(k).vta)} a lap. If you want ${gomN(w)}, ${isTouch?'tap Pits':'press B'}.`,pt:`Você segue com ${gomS(k.tc)} e perde ${cliSeg(cliPlanB(k).vta)} por volta. Se quiser ${gomN(w)}, ${isTouch?'toque em Boxes':'aperte B'}.`});
// parada pedida: la goma sigue al clima hasta que el auto entra, salvo que la hayas elegido vos. Y si ya no hace falta parar, se avisa
function cliSigue(k){if(!RC.pit||!k.pitReq||k.pitPh)return;if(!k.tyMan){const w=tyPick(k),V=cliPlanB(k).V;if(w!==k.nextT&&!(V[k.nextT]-V[w]<2)){k.nextT=w;updTyreSel();radSay(()=>L({es:`Cambio de plan: ponemos ${gomN(w)}.`,en:`Change of plan: we fit ${gomN(w)}.`,pt:`Mudança de plano: vamos colocar ${gomN(w)}.`}),3,'plan',8,()=>k.pitReq&&k.nextT===w)}}
 if(k.boxFor==='agua'&&!boxSirve(k))radSay(()=>L({es:`Quedate afuera: con ${gomN(k.tc)} estás bien. Tocá Boxes para cancelar.`,en:`Stay out: ${gomN(k.tc)} are fine. Tap Pits to cancel.`,pt:`Fique na pista: com ${gomN(k.tc)} você está bem. Toque em Boxes para cancelar.`}),3,'afuera',30,()=>k.pitReq&&!k.pitPh&&!boxSirve(k))}
// si elegís a mano una goma que no va con el agua que hay, el ingeniero lo dice una vez
function cliOjo(k,i){if(!CLI.on)return;const w=tyPick(k),V=cliPlanB(k).V;if(w!==i&&V[i]-V[w]>6)radSay(()=>L({es:`Ojo: con esta pista ${gomN(i)} van a ser más ${i>2?'lentas':'lentos'} que ${gomN(w)}. Vos decidís.`,en:`Careful: on this track ${gomN(i)} will be slower than ${gomN(w)}. Your call.`,pt:`Atenção: com esta pista ${gomN(i)} vão ser mais lentos que ${gomN(w)}. Você decide.`}),4,0,0,()=>k.pitReq&&!k.pitPh&&k.nextT===i)}
// título del selector de neumáticos: la recomendación con el motivo real
const cliRot=(w,en)=>w===3?CLI.ag>.2?(en?'Wet track: intermediates':PTB?'Pista molhada: intermediários':'Pista mojada: intermedias'):CLI.ll>.05?(en?'Rain starting: intermediates':PTB?'Começa a chover: intermediários':'Empieza a llover: intermedias'):(en?'Rain on its way: intermediates':PTB?'Vem chuva: intermediários':'Viene lluvia: intermedias'):CLI.ag>.5?(en?'Lots of water: full wets':PTB?'Muita água: pneus de chuva':'Mucha agua: neumáticos de lluvia'):CLI.ll>.05?(en?'Rain building: full wets':PTB?'Chove mais: pneus de chuva':'Llueve más: neumáticos de lluvia'):(en?'Heavy rain coming: full wets':PTB?'Vem muita água: os de chuva':'Viene mucha agua: los de lluvia');
function cliRadio(){const k=player,a=CLI.ag,ll=CLI.ll,t=raceT,f=x=>cliLl(t+x),A=CLI.av,P=RC.pit;
 // antes de la primera gota
 if(!A.ll&&ll<.04){let s=0;for(let x=20;x<=85;x+=5)if(f(x)>.08){s=x;break}
  if(s&&t>4){const i=k.lap%2,u=s>50;cliDice('viene',()=>(i?L({es:`Parece que llueve en un ratito: el radar la da en ${u?'un minuto':'menos de un minuto'}.`,en:`Looks like rain: the radar has it ${u?'about a minute':'under a minute'} away.`,pt:`Parece que vai chover daqui a pouco: o radar indica em ${u?'um minuto':'menos de um minuto'}.`}):L({es:'Se está cerrando el cielo. Parece que se larga a llover en cualquier momento.',en:'The sky is closing in. Looks like rain any moment now.',pt:'O céu está fechando. Parece que vai chover a qualquer momento.'}))+(P&&!k.pitReq&&tyDebe(k)&&cliEspera(k)?L({es:' No pares todavía.',en:' Don’t stop yet.',pt:' Não pare ainda.'}):''),2,{es:'Se nubla: parece que llueve',en:'Clouds building: looks like rain',pt:'Está nublando: parece que vai chover'},()=>CLI.ll<.07)}}
 if(CLI.m===3){const x=t/cliDur();if(x>.2&&x<.55)cliDice('quiza',()=>L({es:'El cielo se puso feo. Puede llover, pero todavía no es seguro: seguí con este plan.',en:'The sky looks bad. It may rain, but nothing certain yet: stick to the plan.',pt:'O céu ficou feio. Pode chover, mas ainda não é certo: siga com este plano.'}),1);else if(x>=.62&&A.quiza)cliDice('paso',()=>L({es:'La lluvia pasó de largo. Seguimos con el plan.',en:'The rain missed us. We stay on plan.',pt:'A chuva passou longe. Seguimos com o plano.'}),1)}
 if(ll>.07&&!A.ll){A.ll=t;A.g0=a<.2}
 if(A.g0&&t-A.ll<20)cliDice('gotas',()=>!P?L({es:'Empezó a llover y acá no se para: seguís con lisas. Frená antes y acelerá suave.',en:'It has started raining and there are no stops here: you stay on slicks. Brake earlier and be gentle on the throttle.',pt:'Começou a chover e aqui não se para: siga com os slicks. Freie antes e acelere suave.'}):k.tc>2?L({es:`Empezó a llover y ya tenés ${gomS(k.tc)}: bien jugado. Ojo con los pianos, que resbalan.`,en:`It has started raining and you are already on ${gomS(k.tc)}: good call. Mind the kerbs, they are slippery.`,pt:`Começou a chover e você já tem ${gomS(k.tc)}: boa jogada. Cuidado com as zebras, que escorregam.`}):L({es:'Empezó a llover. Pianos y pasto ya resbalan: frená un poco antes. Te aviso cuándo conviene parar.',en:'It has started raining. Kerbs and grass are slippery now: brake a little earlier. I will tell you when to stop.',pt:'Começou a chover. Zebras e grama já escorregam: freie um pouco antes. Eu aviso quando valer a pena parar.'}),3,{es:'Empezó a llover: frená antes',en:'It has started raining: brake earlier',pt:'Começou a chover: freie antes'},()=>CLI.ll>.03);
 // con la pista ya mojada, el radar también avisa si va a aflojar o a apretar
 if(a>.2&&t>12&&!A.mas&&ll<.62&&f(50)>.72)cliDice('sube',()=>L({es:'Según el radar, en menos de un minuto llueve más fuerte.',en:'Radar says heavier rain in under a minute.',pt:'Segundo o radar, em menos de um minuto a chuva aperta.'})+(!P?'':k.tc===4?L({es:' Ya tenés las de lluvia: quedate en pista.',en:' You are already on full wets: stay out.',pt:' Você já tem os de chuva: fique na pista.'}):k.tc===3?L({es:' Si las intermedias no alcanzan, te aviso.',en:' If the inters are not enough, I will tell you.',pt:' Se os intermediários não bastarem, eu aviso.'}):''),2,null,()=>CLI.ll<.72);
 if(a>.2&&t>12&&ll>.2&&f(55)<.04)cliDice('baja',()=>L({es:'Parece que en un ratito para de llover.',en:'Looks like the rain stops in a little while.',pt:'Parece que daqui a pouco para de chover.'})+(P&&k.tc>2?L({es:' Cuidá las gomas: con poca agua se recalientan.',en:' Look after the tyres: they overheat when the water goes.',pt:' Cuide dos pneus: com pouca água eles superaquecem.'}):''),1,null,()=>CLI.ll>.1);
 if(ll>.72&&CLI.tll<.62)cliDice('mas',()=>P&&k.tc===4?L({es:'Llueve más fuerte y ya tenés las de lluvia: quedate en pista. Guiate por la luz roja del de adelante.',en:'Heavier rain and you already have full wets: stay out. Follow the red light ahead.',pt:'A chuva apertou e você já tem os de chuva: fique na pista. Oriente-se pela luz vermelha do carro da frente.'}):L({es:'Ahora llueve más fuerte. Si no ves, guiate por la luz roja del de adelante.',en:'It is raining harder. If you cannot see, follow the red light ahead.',pt:'Agora chove mais forte. Se não enxergar, oriente-se pela luz vermelha do carro da frente.'}),2,{es:'Llueve más fuerte',en:'Raining harder',pt:'Chuva mais forte'},()=>CLI.ll>.55);
 if(k.st.drs){if(CLI.sd&&!A.d0){if(t<8)A.d0=t;else cliDice('d0',()=>L({es:'Dirección de carrera deshabilitó el DRS por la lluvia: ahora se pasa en la frenada.',en:'Race control has disabled DRS because of the rain: overtake under braking now.',pt:'A direção de prova desativou o DRS por causa da chuva: agora se passa na frenagem.'}),2,null,()=>CLI.sd)}else if(!CLI.sd&&A.d0)cliDice('d1',()=>L({es:'El DRS está habilitado otra vez.',en:'DRS is enabled again.',pt:'O DRS está liberado de novo.'}),1,null,()=>!CLI.sd)}
 if(trk.tun&&a>.25&&!A.tun){const d=(trk.tun[0]-k.idx)*trk.ds;if(d>90&&d<330)cliDice('tun',()=>L({es:'En el túnel no llueve y el piso está casi seco: ahí tenés más agarre. A la salida volvés al agua: frená antes para la chicana.',en:'No rain in the tunnel and the road is nearly dry: more grip in there. At the exit you are back in the wet: brake earlier for the chicane.',pt:'No túnel não chove e o chão está quase seco: ali você tem mais aderência. Na saída volta a água: freie antes para a chicane.'}),1,{es:'Túnel casi seco: a la salida frená antes',en:'Tunnel nearly dry: brake earlier at the exit',pt:'Túnel quase seco: na saída, freie antes'},()=>k.idx<trk.tun[1]-90/trk.ds&&CLI.ag>.2)}
 if(ll>.2)A.hubo=1;if(A.hubo&&ll<.05&&a>.2)cliDice('paro',()=>L({es:'Paró de llover. La pista va a ir secándose.',en:'The rain has stopped. The track will start drying.',pt:'Parou de chover. A pista vai secar aos poucos.'})+(P&&k.tc>2&&!k.pitReq&&!cliMal(k)?L({es:' Te aviso cuándo cambiar.',en:' I will tell you when to change.',pt:' Eu aviso quando trocar.'}):''),2,{es:'Paró de llover',en:'The rain has stopped',pt:'Parou de chover'},()=>CLI.ll<.12);
 CLI.tll+=clamp(ll-CLI.tll,-.02,.02);
 // qué goma va: solo si se gana tiempo de verdad y todavía se llega a la entrada de esta vuelta. Dos avisos por decisión, en vueltas distintas
 if(!P||k.pitPh||k.pitReq)return;const w=cliPide(k);if(w<0){if(t-(A.sin??(A.sin=t))>40)A.c={};return}A.sin=undefined;
 const C=A.c||(A.c={}),id=k.tc+'>'+w,o=C[id]||(C[id]={n:0,l:-1}),fr=cliFr(k);if(k.tc<3&&a<.2&&!(t-A.ll>8))return;if(o.n>1||o.l===k.lap||t-(A.box||-99)<25||VSC.on||fr<.25||(1-fr)*cliVta()<13)return;
 const n=o.n++,l0=o.l,b0=A.box;o.l=k.lap;A.box=t;radSay(()=>n?cliOtra(k,w):cliOrden(k,w),3,'clibox'+id,15,()=>!k.pitReq&&!k.pitPh&&cliPide(k)===w,()=>{o.n=n;o.l=l0;A.box=b0})}
// se suma al mensaje de la largada
const cliPre=()=>!CLI.on?'':CLI.ag>.2?L({es:` La pista está mojada${RC.pit?` y tenés ${gomS(player.tc)}`:player.st.drs?' y no hay DRS':''}: salí suave y frená antes.`,en:` The track is wet${RC.pit?` and you are on ${gomS(player.tc)}`:player.st.drs?' and DRS is disabled':''}: easy launch and brake early.`,pt:` A pista está molhada${RC.pit?` e você tem ${gomS(player.tc)}`:player.st.drs?' e não há DRS':''}: saia suave e freie antes.`}):CLI.m===1||CLI.m===3?L({es:' Hay nubes cerca: puede llover.',en:' Clouds nearby: it may rain.',pt:' Há nuvens por perto: pode chover.'}):'';
/* ---- lo que se ve ---- */
// nubes, bruma y luz: se actualiza una vez por cuadro, antes de dibujar, en todas las calidades
function cliCuadro(){const ag=CLI.ag,nu=CLI.on?CLI.nu:sstep(.1,.35,ag),ll=CLI.on?CLI.ll:ag>.3?1:0;CLI.u.nu.value=nu;CLI.vll=ll;if(nu>0||ag>0)CINE.time.value=(CINE.reloj??performance.now()/1000)%1000;CLI.u.cam.value.copy(cam.position);CINE.noche.value=trk&&trk.night?1:0;CINE.tarde.value=trk&&trk.tod===2?.4:0;const f=scene.fog;
 if(f){if(f.c0===undefined){f.c0=f.color.clone();f.n0=f.near;f.f0=f.far}const q=ag>.05?EST.den:0,h=Math.max(ll,q,nu*.3);if(nu>0||h>0||f.mv){f.mv=nu>0||h>0;f.near=lerp(f.n0,Math.min(f.n0,60-54*q),h);f.far=lerp(f.f0,Math.min(f.f0,1500-1120*Math.sqrt(q)),h);const c=f.c0,l=(c.r*.2126+c.g*.7152+c.b*.0722)*.90+(trk&&trk.night?.115*Math.max(ll,q):0);f.color.setRGB(lerp(c.r,l*.965,nu*.86),lerp(c.g,l,nu*.86),lerp(c.b,l*1.045,nu*.86))}
  CLI.u.sky.value.copy(f.color).convertSRGBToLinear().multiplyScalar(.95)}
 if(CLI.cs&&sun.castShadow)sun.castShadow=false;if(!CLI.cs)cliSombra(nu);cliLluvia(ll);cliFocos()}
// con el cielo cerrado la sombra ya no se ve: se vacía el mapa una vez y se deja de dibujar. Apagar castShadow en plena carrera recompilaría todo
function cliSombra(nu){const on=nu>.93&&R.shadowMap.enabled&&sun.castShadow;if(on&&!CLI.sc){const m=sun.shadow.map;if(!m)return;CLI.sc=true;const t=R.getRenderTarget(),c=R.getClearColor(new THREE.Color()).clone(),a=R.getClearAlpha();R.setRenderTarget(m);R.setClearColor(0xffffff,1);R.clear();R.setRenderTarget(t);R.setClearColor(c,a)}
 else if(!on&&CLI.sc&&nu<.88){CLI.sc=false;R.shadowMap.autoUpdate=true}if(CLI.sc){R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false}}
/* reflejo de los focos en la pista mojada, de noche: cada torre se dibuja espejada bajo el piso como una franja vertical de luz. Va justo después del
   asfalto y antes que todo lo demás, con la prueba de profundidad al revés: solo aparece donde hay asfalto, y pasto, muros y autos la tapan */
const FOC={me:null,t:null};
function cliFocos(){const on=!!(trk&&trk.night&&trk.focos&&trk.focos.length&&CLI.ag>.06);if(!on){if(FOC.me)FOC.me.visible=false;return}
 if(FOC.t!==trk){FOC.t=trk;if(FOC.me){scene.remove(FOC.me);FOC.me.geometry.dispose()}const F=trk.focos,n=F.length/3,g=new THREE.BufferGeometry(),P=new Float32Array(n*12),U=new Float32Array(n*8),I=[];
  for(let i=0;i<n;i++){for(let j=0;j<4;j++){P.set([F[i*3],F[i*3+1],F[i*3+2]],(i*4+j)*3);U.set([j===1||j===2?1:-1,j>1?1:0],(i*4+j)*2)}I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);
  FOC.m=FOC.m||new THREE.ShaderMaterial({blending:THREE.AdditiveBlending,depthWrite:false,depthFunc:THREE.GreaterDepth,side:THREE.DoubleSide,uniforms:{uAg:CINE.wet,tM:{value:texMacro},uGy:{value:0}},
   vertexShader:`uniform float uGy;varying vec2 vU;varying vec3 vP;varying float vD;void main(){vU=uv;vec3 c=cameraPosition,p=position;vec2 a=normalize(p.xz-c.xz);vD=distance(p.xz,c.xz);float H=p.y-uGy;p.xz+=vec2(-a.y,a.x)*uv.x*(1.5+vD*.016);p.y=uGy-mix(H*.10,H*2.6,uv.y);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform float uAg,uGy;uniform sampler2D tM;varying vec2 vU;varying vec3 vP;varying float vD;void main(){vec3 c=cameraPosition;vec2 q=mix(c.xz,vP.xz,(c.y-uGy)/(c.y-vP.y));
    float n=texture2D(tM,q*.11).r,b=texture2D(tM,q*.0037+.31).r,x=vU.x*(1.+(n-.5)*.9)+(n-.5)*.45,g=exp(-x*x*5.)*(1.-vU.x*vU.x),l=smoothstep(0.,.25,vU.y)*smoothstep(1.,.45,vU.y);
    float a=g*l*(.45+1.1*smoothstep(.35,.7,b))*smoothstep(.05,.45,uAg)*smoothstep(260.,60.,vD);gl_FragColor=vec4(vec3(1.,.965,.90)*a*.58,1.);}`});
  FOC.me=new THREE.Mesh(g,FOC.m);FOC.me.frustumCulled=false;FOC.me.renderOrder=-2;scene.add(FOC.me)}
 FOC.m.uniforms.uGy.value=player&&trk.rel?pisoEje(player):0;FOC.me.visible=true}
window.cliCero=cliCero;
