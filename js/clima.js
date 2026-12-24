'use strict';
/* ================= clima: lluvia durante la carrera =================
   Un solo estado para todo el juego; de acá leen el cielo, la luz, la bruma, la pista, la estela, el sonido, el agarre, los rivales y la radio.
     nu  nubes (0 a 1): se cierran antes de que llueva
     ll  lluvia que cae (0 a 1)
     ag  agua en la pista (0 a 1): sube y baja más lento que la lluvia. Es el mismo valor que usa el piso (CINE.wet)
   En la Fórmula Mundial, que para en boxes, la lluvia puede llegar en plena carrera y hay que cambiar a intermedias o lluvia.
   Las demás categorías no paran: si llueve de entrada, la carrera se declara mojada y todos salen con goma de lluvia; si llega más tarde es una
   lluvia floja, y todos la aguantan con las lisas. */
const CLI={on:false,dec:false,cs:false,m:0,p:[],ll:0,nu:0,nf:0,f1:0,f2:0,acc:0,iv:0,av:{},tll:0,sd:false,sc:false,F:[0],u:{nu:{value:0},cam:{value:new THREE.Vector3()},sky:{value:new THREE.Color(.5,.5,.5)}}};
Object.defineProperty(CLI,'ag',{get:()=>CINE.wet.value,set:v=>{CINE.wet.value=v}});
/* probabilidad de carrera con lluvia por circuito: estimación propia a partir del clima de cada lugar en la época de la fecha
   (días con lluvia del mes, reducidos porque la carrera dura poco). No es una estadística oficial */
const LLUP={baires:.15,zandvoort:.22,spielberg:.27,mogyorod:.15,monza:.12,montmelo:.09,mexico:.1,silverstone:.2,spa:.3,interlagos:.28,melbourne:.13,montreal:.23,austin:.12,monaco:.1,suzuka:.2,shanghai:.2,miami:.18,madrid:.06,baku:.05,sepang:.33,singapur:.24,vegas:.03,lusail:.02,abudhabi:.02,imola:.17,mugello:.13,ricard:.04,hockenheim:.2,misano:.11,vallelunga:.12,
 lonato:.16,adria:.15,genk:.24,zuera:.06,zuerac:.06,laconca:.09,sarno:.13,viterbo:.12,franciacorta:.16,valencia:.07,mulsen:.22,kristianstad:.24};
function cliCero(){Object.assign(CLI,{on:false,dec:false,sd:false,m:0,p:[],ll:0,nu:0,nf:0,f1:0,f2:0,acc:0,iv:0,av:{},tll:0});CLI.ag=0;if(CLI.cs){CLI.cs=false;if(S.set.q<3)sun.castShadow=true}cliSombra(0)}
// intensidad de lluvia prevista en el segundo t de carrera: tramos con pendiente de 25 s entre uno y otro
function cliLl(t){let v=CLI.p.length?CLI.p[0][1]:0;for(let i=1;i<CLI.p.length;i++){const[a,b]=CLI.p[i];if(t<=a)break;v=lerp(v,b,clamp((t-a)/25,0,1))}return v}
const cliAgua=(a,ll,dt)=>{const T=Math.min(1,ll*1.12);return a+(T-a)*(1-Math.exp(-dt/(T>a?42:95)))};
/* pronóstico: agua en la pista cada 4 s, hasta dos minutos; más allá se supone que sigue igual, como el radar de verdad */
const cliPron=()=>{let a=CLI.ag;const F=CLI.F;F.length=0;F.push(a);for(let i=1;i<=30;i++)F.push(a=cliAgua(a,cliLl(raceT+i*4),4));CLI.f1=F[10];CLI.f2=F[30]};
const cliF=s=>{const F=CLI.F,x=clamp(s/4,0,F.length-1),i=x|0;return i>=F.length-1?F[F.length-1]:lerp(F[i],F[i+1],x-i)};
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
 cliPron();if(P)for(const k of karts){const w=cliGoma(k);if(w>2){k.tc=w;k.used=[w];if(k.ai&&k!==player)k.ai.pitLap=99}}
 for(const k of karts)cliVt(k)}
/* ---- agarre ----
   Relativo a la pista seca. Lisa: se cae apenas hay película de agua. Intermedia: la mejor entre húmedo y mojado. Lluvia: la única que evacúa mucha agua,
   pero en seco se recalienta. Los cruces quedan en 24 % (lisa a intermedia) y 61 % de agua (intermedia a lluvia). Medido en Monza con 22 autos: la vuelta sale
   8 % más lenta en húmedo y 12 % en mojado con el neumático correcto; con lisas en mojado se pierde el doble */
const cliGt=(tc,a)=>tc===3?(a<.35?lerp(.88,.84,a/.35):.84-.24*sstep(.35,1.1,a)):tc===4?(a<.35?lerp(.8,.815,a/.35):lerp(.815,.71,(a-.35)/.65)):1-.55*sstep(.04,.62,a);
const cliTc=k=>RC&&RC.pit?k.tc:CLI.dec?4:0;
function cliG(k){if(!CLI.on)return 1;const a=CLI.ag;let g=cliGt(cliTc(k),a);if(a>.15&&k.kerb)g*=1-.14*Math.min(1,a*1.4);return g}
// tracción al salir despacio: con agua las ruedas patinan; a más velocidad deja de limitar
const cliTr=(k,sp,g)=>CLI.on&&CLI.ag>.04?Math.min(1,g*1.08+.6*sp/k.st.vmax):1;
// la goma de agua sobre pista seca se destruye; la lisa sobre agua casi no se gasta
const cliUso=k=>!CLI.on?1:k.tc>2?1+4*(1-clamp(CLI.ag/.22,0,1)):1-.5*Math.min(1,CLI.ag*2);
// los rivales (y la línea de frenada del jugador) calculan sus velocidades con el agarre del momento
function cliVt(k){const q=Math.round(cliG(k)/.04)*.04,o=k.vq??1;if(Math.abs(q-o)<.02)return;k.vq=q;const s=k.st,bf=k.ai&&k!==player?DIF().bf:.8;k.vt=q>.98?vtFor(s,bf):vtFor(Object.assign({},s,{lat:s.lat*q,df:s.df*q,brk:s.brk*q}),bf);
 if(k===player&&!SIM&&trk.lineMesh)paintLine(q>.98?s:Object.assign({},s,{lat:s.lat*q,df:s.df*q,brk:s.brk*q}))}
/* ---- neumáticos en la Fórmula Mundial: 3 = intermedia, 4 = lluvia ----
   La cuenta que se hace es la de un muro de boxes: cuánto se gana por vuelta con la otra goma, según el pronóstico, contra los 20 s que cuesta
   parar. Medido en el juego, perder 10 % de agarre alarga la vuelta cerca de 4 % */
const cliFr=k=>((k.prog%trk.N)+trk.N)%trk.N/trk.N;
const cliMed=(tc,a,b)=>{let s=0;for(let i=0;i<8;i++){const q=cliF(a+(b-a)*(i+.5)/8);s+=cliGt(tc,q)-(tc>2?.09*Math.max(0,1-q/.2):0)}return s/8*(tc<3?TYRES[tc].g:1)};
// la mejor goma para poner en la próxima entrada a boxes (o ya, si está largando o parado)
function cliGoma(k){if(!CLI.on||!RC.pit)return -1;const T=cliVta(),te=k.pitPh||state==='countdown'?0:(1-cliFr(k))*T,r=Math.max(T*.6,Math.min(150,(laps-k.lap)*T)),l=tySeca(k);let b=l,m=cliMed(l,te,te+r);
 for(const i of[3,4]){const v=cliMed(i,te,te+r);if(v>m+.004){m=v;b=i}}return b}
// segundos que se ganan con la goma w: en la vuelta siguiente a la parada y hasta el final
function cliGana(k,w){const n=laps-k.lap;if(n<1)return[0,0];const T=cliVta(),te=(1-cliFr(k))*T,d=(a,b)=>(cliMed(w,a,b)-cliMed(k.tc,a,b))*(b-a)*.42;return[d(te,te+T),d(te,te+n*T)]}
const cliConv=(k,w,u=1)=>{if(w<0||w===k.tc||w<3&&k.tc<3||k.lap>=laps)return false;const[a,b]=cliGana(k,w);return a>.9*u&&b>(tyDebe(k)?4:pitLoss()*1.05)*u};
// el reglamento de los dos compuestos solo vale en seco: si usaste goma de agua, la parada deja de ser obligatoria
const tyPen=k=>new Set(k.used).size<2&&!k.used.some(i=>i>2),tyDebe=k=>!!(RC&&RC.pit&&!k.pitDone&&tyPen(k));
const cliViene=()=>CLI.on&&(CLI.f2>.24||CLI.ag>.12);
// los tres compuestos que se ofrecen: en seco los tres lisos; con agua o lluvia en camino, el liso recomendado y los dos de agua
const tyOp=()=>cliViene()||player&&player.tc>2?[tySeca(player),3,4]:[0,1,2];
// cada rival decide en la segunda mitad de la vuelta, con más o menos paciencia; así no entran los 22 juntos
function cliIA(k){if(!k.ai||k===player||k.fin||k.dnf||k.pitPh||k.pitReq||k.lap>=laps||cliFr(k)<.45)return;const w=cliGoma(k),u=k.ai.hu??(k.ai.hu=.7+rnd()*.8);if(cliConv(k,w,u)){k.ai.nextT=w;k.pitReq=true}}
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
 if((CLI.acc+=dt)<.5)return;CLI.acc=0;CLI.sd=cliSd();cliPron();if(state==='race'){if(RC.pit)for(const k of karts)cliIA(k);if(!SIM&&player&&!player.fin&&!player.dnf)cliRadio()}}
/* ---- avisos ----
   Por la radio en las categorías que la tienen (F3, F2 y Mundial); en las demás, cartel corto en pantalla */
function cliDice(k,es,en,pr=2,corto){if(CLI.av[k])return false;CLI.av[k]=raceT||.01;const r=radSay(L({es,en}),pr,'cli'+k,40);if(!r&&corto)flash(L(corto),2200,true);return true}
function cliRadio(){const k=player,a=CLI.ag,ll=CLI.ll,t=raceT,f=x=>cliLl(t+x),A=CLI.av,P=RC.pit;
 // antes de la primera gota
 if(!A.ll&&ll<.04){let s=0;for(let x=20;x<=85;x+=5)if(f(x)>.08){s=x;break}
  if(s&&t>4)cliDice('viene',k.lap%2?`Parece que llueve en un ratito: el radar la da en ${s>50?'un minuto':'menos de un minuto'}.`:'Se está cerrando el cielo. Parece que se larga a llover en cualquier momento.',k.lap%2?`Looks like rain: the radar has it ${s>50?'about a minute':'under a minute'} away.`:'The sky is closing in. Looks like rain any moment now.',2,{es:'Se nubla: parece que llueve',en:'Clouds building: looks like rain'})}
 if(CLI.m===3){const x=t/cliDur();if(x>.2&&x<.55)cliDice('quiza','El cielo se puso feo. Puede llover, pero todavía no es seguro: seguí con este plan.','The sky looks bad. It may rain, but nothing certain yet: stick to the plan.',1);else if(x>=.62&&A.quiza)cliDice('paso','La lluvia pasó de largo. Seguimos con el plan.','The rain missed us. We stay on plan.',1)}
 if(ll>.07&&!A.ll){A.ll=t;if(a<.2)cliDice('gotas',P?'Empezó a llover. Pianos y pasto ya resbalan: frená un poco antes. Te aviso cuándo conviene parar.':'Empezó a llover y acá no se para: seguís con lisas. Frená antes y acelerá suave.',P?'It has started raining. Kerbs and grass are slippery now: brake a little earlier. I will tell you when to stop.':'It has started raining and there are no stops here: you stay on slicks. Brake earlier and be gentle on the throttle.',3,{es:'Empezó a llover: frená antes',en:'It has started raining: brake earlier'})}
 // con la pista ya mojada, el radar también avisa si va a aflojar o a apretar
 if(a>.2&&t>12&&!A.mas&&ll<.62&&f(50)>.72)cliDice('sube','Según el radar, en menos de un minuto llueve más fuerte.','Radar says heavier rain in under a minute.',2);
 if(a>.2&&t>12&&ll>.2&&f(55)<.04)cliDice('baja','Parece que en un ratito para de llover.','Looks like the rain stops in a little while.',1);
 if(ll>.72&&CLI.tll<.62)cliDice('mas','Ahora llueve más fuerte. Si no ves, guiate por la luz roja del de adelante.','It is raining harder. If you cannot see, follow the red light ahead.',2,{es:'Llueve más fuerte',en:'Raining harder'});
 if(k.st.drs){if(CLI.sd&&!A.d0){if(t<8)A.d0=t;else cliDice('d0','Dirección de carrera deshabilitó el DRS por la lluvia: ahora se pasa en la frenada.','Race control has disabled DRS because of the rain: overtake under braking now.',2)}else if(!CLI.sd&&A.d0)cliDice('d1','El DRS está habilitado otra vez.','DRS is enabled again.',1)}
 if(ll>.2)A.hubo=1;if(A.hubo&&ll<.05&&a>.2)cliDice('paro','Paró de llover. La pista va a ir secándose.','The rain has stopped. The track will start drying.',2,{es:'Paró de llover',en:'The rain has stopped'});
 CLI.tll+=clamp(ll-CLI.tll,-.02,.02);
 // qué goma va: solo si se gana tiempo de verdad y todavía llega a la entrada de esta vuelta
 if(P&&!k.pitPh&&!k.pitReq&&!VSC.on&&t-(A.box||-99)>48){const fr=cliFr(k),w=cliGoma(k);if(fr>.25&&(1-fr)*cliVta()>13&&cliConv(k,w)){A.box=t;
   radSay((w===3?(k.tc===4?L({es:'Hay menos agua: ya son más rápidas las intermedias. Box, box.',en:'Less water now: intermediates are quicker. Box, box.'}):a<.2?L({es:'En minutos la goma lisa no va más: entrá esta vuelta y ponemos intermedias. Box, box.',en:'Slicks will be done in minutes: come in this lap for intermediates. Box, box.'}):L({es:'Con esta agua la goma lisa no va: ponemos intermedias. Box, box.',en:'Slicks are done in this water: we fit intermediates. Box, box.'})):w===4?L({es:'Hay mucha agua: van las de lluvia. Box, box.',en:'Too much water: full wets. Box, box.'}):a>.16?L({es:'La pista se seca rápido: ponemos lisas esta vuelta. Box, box.',en:'The track is drying fast: slicks this lap. Box, box.'}):L({es:'La pista se secó y la goma lisa ya es más rápida. Box, box.',en:'The track has dried and slicks are quicker. Box, box.'}))+radBoxHint(),3,'clibox',40)}}}
// se suma al mensaje de la largada
const cliPre=()=>!CLI.on?'':CLI.ag>.2?(player&&player.st.drs?L({es:' La pista está mojada y no hay DRS: salí suave y frená antes.',en:' The track is wet and DRS is disabled: easy launch and brake early.'}):L({es:' La pista está mojada: salí suave y frená antes.',en:' The track is wet: easy launch and brake early.'})):CLI.m===1||CLI.m===3?L({es:' Hay nubes cerca: puede llover.',en:' Clouds nearby: it may rain.'}):'';
/* ---- lo que se ve ---- */
// nubes, bruma y luz: se actualiza una vez por cuadro, antes de dibujar, en todas las calidades
function cliCuadro(){const ag=CLI.ag,nu=CLI.on?CLI.nu:sstep(.1,.35,ag),ll=CLI.on?CLI.ll:ag>.3?1:0;CLI.u.nu.value=nu;CLI.vll=ll;if(nu>0||ag>0)CINE.time.value=(CINE.reloj??performance.now()/1000)%1000;CLI.u.cam.value.copy(cam.position);CINE.noche.value=trk&&trk.night?1:0;CINE.tarde.value=trk&&trk.tod===2?.4:0;const f=scene.fog;
 if(f){if(f.c0===undefined){f.c0=f.color.clone();f.n0=f.near;f.f0=f.far}const q=ag>.05?EST.den:0,h=Math.max(ll,q,nu*.3);if(nu>0||h>0||f.mv){f.mv=nu>0||h>0;f.near=lerp(f.n0,Math.min(f.n0,60-54*q),h);f.far=lerp(f.f0,Math.min(f.f0,1500-1120*Math.sqrt(q)),h);const c=f.c0,l=(c.r*.2126+c.g*.7152+c.b*.0722)*.90+(trk&&trk.night?.115*Math.max(ll,q):0);f.color.setRGB(lerp(c.r,l*.965,nu*.86),lerp(c.g,l,nu*.86),lerp(c.b,l*1.045,nu*.86))}
  CLI.u.sky.value.copy(f.color).convertSRGBToLinear().multiplyScalar(.95)}
 if(CLI.cs&&sun.castShadow)sun.castShadow=false;if(!CLI.cs)cliSombra(nu);cliLluvia(ll);cliFocos()}
// con el cielo cerrado la sombra ya no se ve: se vacía el mapa una vez y se deja de dibujar. Apagar castShadow en plena carrera recompilaría todo
function cliSombra(nu){const on=nu>.93&&R.shadowMap.enabled&&sun.castShadow;if(on&&!CLI.sc){const m=sun.shadow.map;if(!m)return;CLI.sc=true;const t=R.getRenderTarget(),c=R.getClearColor(new THREE.Color()).clone(),a=R.getClearAlpha();R.setRenderTarget(m);R.setClearColor(0xffffff,1);R.clear();R.setRenderTarget(t);R.setClearColor(c,a)}
 else if(!on&&CLI.sc&&nu<.88){CLI.sc=false;R.shadowMap.autoUpdate=true}if(CLI.sc){R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false}}
/* lluvia que cae: trazos en dos capas adelante de la cámara (cerca, pocos y gruesos; lejos, muchos y finos), estirados según la velocidad con que
   pasan frente al lente, más las gotas que revientan contra el piso. Las cajas se repiten en el mundo, así que cada gota cae en su lugar aunque la
   cámara avance. Todo en un solo dibujo y calculado en la GPU */
const LLU={me:null,N:[3000,1900,1100,600],S:[420,260,120,0],d:new THREE.Vector3()};
function cliLluvia(int){if(int<.02||state==='play'&&!CLI.on){if(LLU.me)LLU.me.visible=false;return}if(!LLU.me){const M=LLU.N[0]+LLU.S[0],g=new THREE.InstancedBufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('sd',new THREE.InstancedBufferAttribute(new Float32Array(M*4),4));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:CINE.time,uV:{value:new THREE.Vector3()},uC:{value:new THREE.Color()},uP:{value:new THREE.Vector3(1,1,1)},uF:{value:LLU.d}},
   vertexShader:`attribute vec4 sd;uniform float uT;uniform vec3 uV,uP,uF;varying float vA,vS;varying vec2 vQ;
    float h1(float n){return fract(sin(n)*43758.5453);}
    void main(){vQ=position.xy;vec3 cp=cameraPosition;
     // sd.w > 1: gota que revienta en el piso; dura un décimo de segundo y salta dos o tres centímetros
     if(sd.w>1.){float ph=uT*7.+sd.x*17.,c=floor(ph),t=fract(ph);vec2 B=vec2(22.),ce=cp.xz+uF.xz*10.,w=vec2(h1(sd.y*91.+c*7.1),h1(sd.z*57.+c*3.3))*B;vec3 p=vec3(0.,.034,0.);p.xz=mod(w-ce,B)-B*.5+ce;
      vec4 mv=viewMatrix*vec4(p,1.);float s=.010+.012*sd.z,d=-mv.z;mv.xyz+=vec3(position.x*s*(1.+1.6*t),position.y*(.018+.045*sd.y)*sin(min(1.,t*1.25)*3.1416),0.);gl_Position=projectionMatrix*mv;
      vS=1.;vA=uP.z*.85*(1.-t*t)*smoothstep(20.,8.,d)*smoothstep(.6,1.6,d)/(1.+dot(uV,uV)*.0011);return;}
     bool L=sd.w>.32;vec3 B=L?vec3(44.,18.,44.):vec3(11.,8.,11.),vl=vec3(sin(sd.x*40.)*.8+1.1,-8.6-2.4*sd.y,cos(sd.z*40.)*.8+.5),ce=vec3(cp.xz+uF.xz*(B.x*.5-(L?3.:1.)),0.).xzy;ce.y=max(B.y*.5,cp.y-1.);
     vec3 p=mod(sd.xyz*B+vl*uT-ce,B)-B*.5+ce,rv=(vl-uV)*(L?.021:.0155);vec4 a=viewMatrix*vec4(p,1.),b=viewMatrix*vec4(p-rv,1.);float d=-a.z,e=-b.z;vA=0.;vS=0.;
     if(d<.5||e<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
     vec4 A=projectionMatrix*a,C=projectionMatrix*b;vec2 s=(C.xy/C.w-A.xy/A.w)*vec2(uP.x,1.);float l=length(s);vec2 n=l>1e-5?vec2(-s.y,s.x)/l:vec2(1.,0.);
     float wd=max(uP.y,(L?.0052:.0036)/d*projectionMatrix[1][1]);vec4 q=position.y<.5?A:C;q.xy+=n*position.x*wd/vec2(uP.x,1.)*q.w;gl_Position=q;
     vA=uP.z*(.42+.58*sd.y)*(L?smoothstep(42.,20.,d)*smoothstep(3.,6.,d)*.62:smoothstep(7.5,5.,d)*smoothstep(.7,2.2,d)*.8)*min(1.,.16/max(l,.05)+.45);}`,
   fragmentShader:`uniform vec3 uC;varying float vA,vS;varying vec2 vQ;void main(){float a=vS>.5?(1.-vQ.x*vQ.x)*(1.-vQ.y*vQ.y):(1.-vQ.x*vQ.x)*smoothstep(0.,.22,vQ.y)*smoothstep(1.,.6,vQ.y);gl_FragColor=vec4(uC,a*vA);}`});
  m.userData.agua=1;LLU.me=new THREE.Mesh(g,m);LLU.me.frustumCulled=false;LLU.me.renderOrder=9}
 const o=LLU.me,q=S.set.q;if(o.parent!==scene)scene.add(o);o.visible=true;const u=o.material.uniforms,k=player,v=k&&!window.__libre&&state!=='replay'?k.vf||0:0;u.uV.value.set(k?Math.sin(k.h)*v:0,0,k?Math.cos(k.h)*v:0);
 cam.getWorldDirection(LLU.d);LLU.d.y=0;LLU.d.normalize();const f=scene.fog,n=trk&&trk.night?.44:0;if(f)u.uC.value.setRGB(clamp(f.color.r*1.12+.15,n,1),clamp(f.color.g*1.12+.155,n,1),clamp(f.color.b*1.12+.16,n*1.03,1));
 u.uP.value.set(vpW/vpH,1.3/Math.max(300,R.domElement.height),Math.min(1,.35+.65*int));
 // menos lluvia, menos trazos: los más tenues salen primero porque están mezclados al azar
 const N=LLU.N[q],a=o.geometry.attributes.sd;if(LLU.q!==q){LLU.q=q;const A=a.array,r=rng(8);for(let i=0;i<N+LLU.S[q];i++){A[i*4]=r();A[i*4+1]=r();A[i*4+2]=r();A[i*4+3]=i<LLU.S[q]?1.001+r():r()}a.needsUpdate=true}
 o.geometry.instanceCount=LLU.S[q]+Math.round(N*Math.min(1,.18+.82*int))}
/* reflejo de los focos en la pista mojada, de noche: cada torre se dibuja espejada bajo el piso como una franja vertical de luz. Va justo después del
   asfalto y antes que todo lo demás, con la prueba de profundidad al revés: solo aparece donde hay asfalto, y pasto, muros y autos la tapan */
const FOC={me:null,t:null};
function cliFocos(){const on=!!(trk&&trk.night&&trk.focos&&trk.focos.length&&CLI.ag>.06);if(!on){if(FOC.me)FOC.me.visible=false;return}
 if(FOC.t!==trk){FOC.t=trk;if(FOC.me){scene.remove(FOC.me);FOC.me.geometry.dispose()}const F=trk.focos,n=F.length/3,g=new THREE.BufferGeometry(),P=new Float32Array(n*12),U=new Float32Array(n*8),I=[];
  for(let i=0;i<n;i++){for(let j=0;j<4;j++){P.set([F[i*3],F[i*3+1],F[i*3+2]],(i*4+j)*3);U.set([j===1||j===2?1:-1,j>1?1:0],(i*4+j)*2)}I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);
  FOC.m=FOC.m||new THREE.ShaderMaterial({blending:THREE.AdditiveBlending,depthWrite:false,depthFunc:THREE.GreaterDepth,side:THREE.DoubleSide,uniforms:{uAg:CINE.wet,tM:{value:texMacro}},
   vertexShader:`varying vec2 vU;varying vec3 vP;varying float vD;void main(){vU=uv;vec3 c=cameraPosition,p=position;vec2 a=normalize(p.xz-c.xz);vD=distance(p.xz,c.xz);float H=p.y;p.xz+=vec2(-a.y,a.x)*uv.x*(1.5+vD*.016);p.y=-mix(H*.10,H*2.6,uv.y);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform float uAg;uniform sampler2D tM;varying vec2 vU;varying vec3 vP;varying float vD;void main(){vec3 c=cameraPosition;vec2 q=mix(c.xz,vP.xz,c.y/(c.y-vP.y));
    float n=texture2D(tM,q*.11).r,b=texture2D(tM,q*.0037+.31).r,x=vU.x*(1.+(n-.5)*.9)+(n-.5)*.45,g=exp(-x*x*5.)*(1.-vU.x*vU.x),l=smoothstep(0.,.25,vU.y)*smoothstep(1.,.45,vU.y);
    float a=g*l*(.45+1.1*smoothstep(.35,.7,b))*smoothstep(.05,.45,uAg)*smoothstep(260.,60.,vD);gl_FragColor=vec4(vec3(1.,.965,.90)*a*.58,1.);}`});
  FOC.me=new THREE.Mesh(g,FOC.m);FOC.me.frustumCulled=false;FOC.me.renderOrder=-2;scene.add(FOC.me)}
 FOC.me.visible=true}
/* pista mojada en Alta, Media y Baja: una capa sobre el material de siempre (más oscuro y, según el ángulo, el color del cielo, con más fuerza donde
   se juntan los charcos). En seco no suma nada */
function cliPiso(m){if(!m||m.userData.cli)return m;m.userData.cli=1;const p=m.onBeforeCompile,k0=m.customProgramCacheKey,ps=p?p.toString():'';
 m.onBeforeCompile=function(s,r){if(p)p.call(this,s,r);Object.assign(s.uniforms,{uAgC:CINE.wet,uCmC:CLI.u.cam,uCsC:CLI.u.sky,uMcC:{value:texMacro}});
  s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vCl;\nvoid main() {').replace('#include <project_vertex>','#include <project_vertex>\n vCl=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('void main() {','uniform float uAgC;uniform vec3 uCmC,uCsC;uniform sampler2D uMcC;varying vec3 vCl;\nvoid main() {').replace('#include <tonemapping_fragment>',`if(uAgC>.02){vec3 vv=normalize(uCmC-vCl);float ff=.02+.98*pow(1.-clamp(vv.y,0.,1.),5.),aa=texture2D(uMcC,vCl.xz*.013).r,bb=texture2D(uMcC,vCl.xz*.0037+.31).r,pp=smoothstep(0.,.42,uAgC*1.05-.72+(bb-.5)*2.1+(aa-.5)*1.5),fi=smoothstep(0.,.5,uAgC);
   gl_FragColor.rgb=mix(gl_FragColor.rgb*mix(1.,.52,fi),uCsC,clamp(ff*mix(.45,1.,pp)*fi+pp*.05,0.,.9));}
   #include <tonemapping_fragment>`)};
 m.customProgramCacheKey=function(){return(k0===THREE.Material.prototype.customProgramCacheKey?ps:k0.call(this))+'|cli'};return m}
window.cliCero=cliCero;
