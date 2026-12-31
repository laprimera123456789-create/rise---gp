'use strict';
/* ================= sonido =================
   Los motores salen de los tramos simulados (más abajo). Si el archivo no se puede leer queda la voz de respaldo: onda periódica con los
   armónicos del tipo de motor, a la frecuencia real de encendido (rpm/60 × explosiones por vuelta), con ruido, saturación y filtro.
   Todo se actualiza cuadro a cuadro con el estado físico del auto. */
const AU={ac:null,tp:-1,tr:-9e9};
/* Cada orden que recibe un parámetro de sonido queda en una lista hasta que el motor la procesa. Con el motor detenido (el navegador lo bloquea
   hasta el primer toque, una llamada, se corta la salida) la lista crece sin fin: a 53 órdenes por cuadro, en la prueba de 10 minutos del celular
   cada cuadro terminó costando 25 ms más. Por eso solo se manda algo si el reloj del sonido avanzó desde el cuadro anterior */
const auAnda=()=>{const t=AU.ac.currentTime;if(t===AU.tp)return false;AU.tp=t;return true};
// los efectos sueltos tampoco se guardan para después: al volver el sonido saldrían todos juntos. Se deja pasar el del toque que lo enciende
const auSuena=()=>!!AU.ac&&(AU.ac.state==='running'||performance.now()-AU.tr<1200);
const VOICE={
 '2t':{h:[1,.85,.7,.5,.42,.3,.26,.2,.16,.14,.12,.1,.08,.07,.06,.05],form:540,lpOn:5600,lpOff:1500,drive:3.2,noise:.5,sub:0,nb:3.2,rasp:.09},
 'i4':{h:[1,.55,.42,.3,.2,.16,.1,.08,.06,.05,.04],form:320,lpOn:4200,lpOff:1000,drive:2.2,noise:.22,sub:.2,nb:2.4},
 'i4t':{h:[1,.55,.45,.32,.22,.18,.12,.09,.07,.05],form:360,lpOn:4400,lpOff:1000,drive:2.4,noise:.22,sub:.2,nb:2.4,turbo:1},
 'i3t':{h:[1,.72,.62,.46,.32,.26,.18,.13,.09,.07,.05],form:420,lpOn:4600,lpOff:1100,drive:2.6,noise:.24,sub:.38,nb:2.6,turbo:1},
 'v6':{h:[1,.7,.62,.5,.4,.33,.28,.22,.18,.15,.12,.1,.08],form:720,lpOn:7000,lpOff:1800,drive:2.6,noise:.16,sub:.32,nb:2.8},
 'v6t':{h:[1,.66,.58,.46,.36,.3,.24,.2,.16,.13,.1,.08],form:640,lpOn:6200,lpOff:1600,drive:2.5,noise:.16,sub:.3,nb:2.8,turbo:1},
 'v6h':{h:[1,.62,.55,.44,.34,.28,.22,.18,.15,.12,.1,.08],form:760,lpOn:7200,lpOff:1700,drive:2.4,noise:.14,sub:.28,nb:3,turbo:1,hyb:1}};
const WAVES={};
function waveFor(v){if(WAVES[v])return WAVES[v];const p=VOICE[v],n=p.h.length+1,re=new Float32Array(n),im=new Float32Array(n),r=rng(hashS(v));for(let i=1;i<n;i++){const a=p.h[i-1],ph=r()*6.283;re[i]=a*Math.cos(ph);im[i]=a*Math.sin(ph)}return WAVES[v]=AU.ac.createPeriodicWave(re,im)}
function shaper(d){const n=1024,c=new Float32Array(n),t=Math.tanh(d);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(d*x)/t}return c}
let NOISE=null;
function noiseSrc(){const ac=AU.ac,s=ac.createBufferSource();s.buffer=NOISE;s.loop=true;s.start(0,rnd()*1.5);return s}
function filt(type,f,q){const b=AU.ac.createBiquadFilter();b.type=type;b.frequency.value=f;if(q!==undefined)b.Q.value=q;return b}
function gainN(v=0){const g=AU.ac.createGain();g.gain.value=v;return g}
function chain(...n){for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1]}
function panN(dest){const ac=AU.ac;if(ac.createStereoPanner){const p=ac.createStereoPanner();p.connect(dest);return p}const g=gainN(1);g.connect(dest);g.pan={setTargetAtTime(){}};return g}
function mkVoice(vk,dest,simple){
 const ac=AU.ac,p=VOICE[vk],o=ac.createOscillator();o.setPeriodicWave(waveFor(vk));o.frequency.value=60;
 const pre=gainN(1);o.connect(pre);let sub=null,bp=null;
 if(p.sub){sub=ac.createOscillator();sub.setPeriodicWave(waveFor(vk));const sg=gainN(p.sub);sub.connect(sg);sg.connect(pre);sub.frequency.value=30}
 if(!simple){const nz=noiseSrc();bp=filt('bandpass',800,.8);const ng=gainN(p.noise*.55),am=gainN(p.noise*.5);chain(nz,bp,ng,pre);o.connect(am);am.connect(ng.gain)}
 const ws=ac.createWaveShaper();ws.curve=shaper(p.drive);ws.oversample=simple?'none':'2x';
 const pk=filt('peaking',p.form,1.3);pk.gain.value=7;const lp=filt('lowpass',1200,.7),out=gainN(0),pan=panN(dest);
 chain(pre,ws,pk,lp,out,pan);o.start();if(sub)sub.start();
 // aspereza del escape: diente de sierra filtrado que sube con la carga; y una sala corta que da cuerpo
 let rs=null;if(!simple){const ro=ac.createOscillator();ro.type='sawtooth';ro.frequency.value=60;const rh=filt('bandpass',2200,1.1),rg=gainN(0);chain(ro,rh,rg,out);ro.start();rs={o:ro,g:rg,h:rh};
  if(AU.room){const snd2=gainN(.22);out.connect(snd2);snd2.connect(AU.room)}}
 let tb=null,hy=null;if(p.turbo&&!simple){tb=ac.createOscillator();tb.type='sine';const tg=gainN(0);chain(tb,tg,dest);tb.start();tb.g=tg}
 if(p.hyb&&!simple){hy=ac.createOscillator();hy.type='triangle';const hg=gainN(0);chain(hy,filt('lowpass',4000),hg,dest);hy.start();hy.g=hg}
 return{p,o,sub,bp,lp,out,pan,tb,hy,rs,f:60,
  set(rpm,load,vol,pn=0,dop=1){const t=ac.currentTime,f=rpm/60*this.fir*dop;this.f=f;o.frequency.setTargetAtTime(f,t,.012);if(sub)sub.frequency.setTargetAtTime(f/2,t,.012);if(bp)bp.frequency.setTargetAtTime(Math.min(9000,f*p.nb),t,.03);
   lp.frequency.setTargetAtTime(Math.min(16000,p.lpOff+(p.lpOn-p.lpOff)*load+f*1.2),t,.035);out.gain.setTargetAtTime(vol*(.38+.62*load),t,.025);if(rs){rs.o.frequency.setTargetAtTime(f*.5,t,.012);rs.h.frequency.setTargetAtTime(Math.min(7000,1400+f*2.2),t,.03);rs.g.gain.setTargetAtTime((p.rasp??.05)*load*vol,t,.03)}pan.pan.setTargetAtTime(clamp(pn,-1,1),t,.05)},
  stop(){try{o.stop();rs&&rs.o.stop();sub&&sub.stop();tb&&tb.stop();hy&&hy.stop()}catch(e){}out.disconnect()}}}
/* ================= motores simulados =================
   Cada categoría tiene su archivo snd/m_*.mp3 con tramos en bucle a varios regímenes, a fondo y con el pie levantado. Salen de una simulación
   propia del motor (tools/motor): la explosión de cada cilindro en su orden de encendido, los gases recorriendo los caños, la turbina y la
   admisión. Canal izquierdo: como se oye desde afuera. Derecho: desde la cabina.
   Todos los tramos giran juntos y arrancan en el mismo punto del ciclo, así que al pasar de uno a otro no se oye el empalme. Una sola fuente
   constante (las vueltas) mueve la velocidad de todos: una orden por cuadro en lugar de una por tramo.
   t: tiempos · l: [ciclos, muestras a 48 kHz, 1 a fondo o 0 sin gas] · r: tramos que usan los rivales · e: largo de cada explosión del escape · c: parecido entre vecinos */
const MOTP=2400,MOTD={cad:{t:2,l:[[136,115200,1],[172,115200,1],[216,115200,1],[268,115200,1],[332,115200,1],[412,115200,1],[516,115200,1],[117,96276,0],[163,95804,0],[233,95864,0],[333,95904,0]],r:[0,2,4,6,8,10],e:[],c:[0.57,0.69]},
 jun:{t:2,l:[[148,115200,1],[184,115200,1],[228,115200,1],[284,115200,1],[352,115200,1],[436,115200,1],[532,115200,1],[127,96252,0],[173,95816,0],[243,95868,0],[350,96000,0]],r:[0,2,4,6,8,10],e:[],c:[0.75,0.46]},
 sen:{t:2,l:[[164,115200,1],[204,115200,1],[256,115200,1],[320,115200,1],[400,115200,1],[500,115200,1],[616,115200,1],[140,96000,0],[193,95836,0],[277,96116,0],[400,96000,0]],r:[0,2,4,6,8,10],e:[],c:[0.73,0.42]},
 f4:{t:4,l:[[46,115200,1],[55,115200,1],[66,115200,1],[79,115200,1],[94,115200,1],[108,115200,1],[123,115200,1],[40,96000,0],[52,96620,0],[68,95532,0],[90,96000,0]],r:[0,2,4,6,8,10],e:[14400,14400,14400,14400],c:[0.76,0.71],x:1},
 freg:{t:4,l:[[51,104960,1],[34,56000,1],[41,54880,1],[51,55360,1],[61,54880,1],[73,55360,1],[51,104960,0],[25,41120,0],[30,40160,0],[38,41280,0],[45,40480,0],[54,40960,0]],r:[0,2,3,5,7,11],e:[14400,14400,14400,14400],c:[0.66,0.62],x:1},
 f3:{t:4,l:[[68,115200,1],[80,115200,1],[94,115200,1],[110,115200,1],[126,115200,1],[142,115200,1],[158,115200,1],[58,95452,0],[73,95564,0],[93,95656,0],[118,95728,0]],r:[0,2,4,6,8,10],e:[14400,14400,14400,14400],c:[0.74,0.6],x:1},
 f2:{t:4,l:[[72,115200,1],[84,115200,1],[98,115200,1],[114,115200,1],[132,115200,1],[150,115200,1],[170,115200,1],[62,96520,0],[78,95592,0],[100,96000,0],[127,96252,0]],r:[0,2,4,6,8,10],e:[14400,14400,14400,14400],c:[0.85,0.68],x:1},
 fm:{t:4,l:[[86,115200,1],[100,115200,1],[116,115200,1],[134,115200,1],[154,115200,1],[176,115200,1],[198,115200,1],[220,115200,1],[244,115200,1],[75,96000,0],[95,96000,0],[120,96000,0],[150,96000,0],[183,95824,0]],r:[0,3,5,8,10,13],e:[14400,14400,14400,14400],c:[0.77,0.63],x:1}};
const MOT={},MOTG=2.6;/* volumen de los tramos frente al resto de los sonidos */
function motPide(id){const D=MOTD[id],ac=AU.ac;if(!D||!ac||!ac.createConstantSource)return null;let M=MOT[id];if(M&&M.mal&&performance.now()-M.us>2e4){delete MOT[id];M=null}if(M){M.us=performance.now();return M}
 M=MOT[id]={id,D,ok:false,mal:false,us:performance.now()};
 M.p=fetch('snd/m_'+id+'.mp3').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((s,n)=>{const q=ac.decodeAudioData(b,s,n);if(q&&q.catch)q.catch(n)})).then(B=>{
  const k=B.sampleRate/48000,ch=[B.getChannelData(0),B.getChannelData(B.numberOfChannels>1?1:0)];let o=0;
  const corta=(a,n,cs)=>{const i=Math.round(a*k),b=ac.createBuffer(cs.length,Math.round(n*k),B.sampleRate);cs.forEach((c,j)=>b.getChannelData(j).set(ch[c].subarray(i,i+b.length)));return b};
  M.L=D.l.map(([nc,n,on],i)=>{const T=n/48000/nc,q={r:30*D.t/T,T,on,b:corta(o+MOTP,n,[0,1]),m:D.r.includes(i)?corta(o+MOTP,n,[0]):null};o+=n+2*MOTP;return q});
  M.e=D.e.map(n=>{const b=corta(o+MOTP-240,n+1400,[0,1]);o+=n+2*MOTP;return b});M.ok=true;return M}).catch(e=>{M.mal=true;return M});
 // en memoria quedan los dos últimos motores usados (unos 8 MB cada uno ya decodificado)
 Object.values(MOT).filter(m=>m!==M).sort((a,b)=>b.us-a.us).slice(1).forEach(m=>{delete MOT[m.id]});return M}
// reparte el volumen entre los dos tramos vecinos al régimen actual, sin que el pasaje suba ni baje
function motCruce(S,rpm,niv,c,t){const x=Math.log(Math.max(200,rpm)),n=S.length;let i=0;while(i<n-2&&x>S[i+1].lr)i++;const f=n>1?clamp(((x-S[i].lr)/(S[i+1].lr-S[i].lr)-.12)/.76,0,1)*Math.PI/2:0,a=Math.cos(f),b=Math.sin(f),k=niv/Math.sqrt(1+2*c*a*b);
 for(let j=0;j<n;j++){const s=S[j],v=j===i?a*k:j===i+1?b*k:0;if(Math.abs(v-s.v)>.004||v<.002&&s.v>=.002){s.v=v<.002?0:v;s.g.setTargetAtTime(s.v,t,.016)}}}
function mkMotor(M,en,dest,simple){const ac=AU.ac,D=M.D,out=gainN(0),lp=filt('lowpass',16000,.5),pan=panN(dest),lo=simple?null:filt('lowshelf',700);lo?chain(lp,lo,out,pan):chain(lp,out,pan);
 const v={p:VOICE[en.v],nuevo:true,M,out,lp,pan,tb:null,hy:null,fir:en.fir,S:null,bl:0,ld:0,vg:0,tp:ac.currentTime,sp:0,ob:-1,src:[],
  arma(){if(this.fin||!M.ok)return;const L=simple?D.r.map(i=>M.L[i]):M.L,t0=ac.currentTime+.03,j=simple?rnd()*8|0:0,cs=this.cs=ac.createConstantSource(),bus=this.bus=gainN(1);cs.offset.value=en.idle/1000;
   this.co=gainN(1);const S=L.map(q=>{const s=ac.createBufferSource(),k=gainN(1000/q.r),g=gainN(0);s.buffer=simple?q.m:q.b;s.loop=true;s.playbackRate.value=0;cs.connect(k);k.connect(s.playbackRate);chain(s,g,bus);s.start(t0,j*q.T);this.src.push(s);return{lr:Math.log(q.r),on:q.on,g:g.gain,v:0}});
   cs.start(t0);this.src.push(cs);this.A=S.filter(q=>q.on);this.B=S.filter(q=>!q.on);
   if(simple)bus.connect(lp);else{const sp=ac.createChannelSplitter(2);this.ga=gainN(1);this.gc=gainN(0);chain(bus,this.co,sp);sp.connect(this.ga,0);sp.connect(this.gc,1);this.ga.connect(lp);this.gc.connect(lp);if(AU.room){this.gr=gainN(.08);chain(out,this.gr,AU.room)}if(AU.paI)out.connect(AU.paI)}
   this.S=S;this.ob=-1},
  // desde dónde se escucha: 0 afuera, 1 en la cabina
  lado(ob,t){if(!this.S||this.ob===ob)return;this.ob=ob;this.ga.gain.setTargetAtTime(ob?.14:1,t,.05);this.gc.gain.setTargetAtTime(ob?1:0,t,.05)},
  set(rpm,load,vol,pn=0,dop=1){const t=ac.currentTime,dt=clamp(t-this.tp,0,.1);this.tp=t;out.gain.setTargetAtTime(vol*MOTG,t,.02);pan.pan.setTargetAtTime(clamp(pn,-1,1),t,.05);if(!this.S)return;
   this.bl*=Math.exp(-dt/.09);this.ld=D.x&&load<this.ld?this.ld+(load-this.ld)*Math.min(1,dt/.13):load;load=Math.max(this.ld,this.bl);this.vg+=((rnd()-.5)*.03-this.vg)*Math.min(1,dt*9);/* las vueltas nunca están clavadas */
   this.cs.offset.setTargetAtTime(Math.max(600,rpm)*dop*(1+this.vg)/1000,t,.012);
   const r=clamp((rpm-en.idle)/(en.red-en.idle),0,1.05),q=sstep(.05,.7,load)*Math.PI/2;
   motCruce(this.A,rpm,Math.sin(q)*(.5+.5*Math.pow(r,.8)),D.c[0],t);/* al soltar sigue el mismo motor, apenas más oscuro, y se cierra de a poco; parado, en ralentí, se oye igual que siempre */motCruce(this.B,rpm,Math.cos(q)*(!D.x?.27+.17*r+.05*Math.max(0,1-r*4):simple?.2+.12*r:.36+.2*r),D.c[1],t);
   if(lo){lp.frequency.setTargetAtTime(9000+8500*load,t,.05);lo.gain.setTargetAtTime((D.x?-1:-3.5)*(1-Math.min(1,load*1.6))*Math.min(1,r*4),t,.05)}},
  // cambio de marcha: la chispa se corta un instante, vuelve con un empujón y recién después se acomoda
  corte(d){if(!this.S||!auSuena())return;const g=this.co.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(.22,t,.0035);g.setTargetAtTime(1.13,t+d,.006);g.setTargetAtTime(1,t+d+.055,.05)},
  // soplido del escape, al soltar a muchas vueltas y al subir una marcha alta: entra de a poco y sin agudos, para que no suene a explosión
  pop(vol,rt=1,dl=0){fgoSuena(vol,dl);if(!this.S||!M.e.length||!auSuena())return;const s=ac.createBufferSource(),g=gainN(0),t=ac.currentTime+dl;g.gain.setTargetAtTime(vol,t,.018);s.buffer=M.e[rnd()*M.e.length|0];s.playbackRate.value=rt*(.9+rnd()*.22);chain(s,filt('lowpass',1100,.5),g,this.bus);s.start(t)},
  stop(){this.fin=true;for(const s of this.src)try{s.stop()}catch(e){}if(this.tb){this.tb.stop();this.tb.nz.stop()}if(this.hy)this.hy.stop();out.disconnect()}};
 if(!simple){if(v.p.turbo){const o=v.tb=ac.createOscillator(),g=o.g=gainN(0),nz=o.nz=noiseSrc();o.f=filt('bandpass',4000,9);const ng=gainN(1.6),og=gainN(.55);chain(nz,o.f,ng,g);chain(o,og,g);g.connect(dest);o.start()}
  if(v.p.hyb){const h=v.hy=ac.createOscillator(),g=h.g=gainN(0);h.type='triangle';chain(h,filt('lowpass',6500),g,dest);h.start()}}
 v.arma();return v}
function audioInit(){
 if(AU.ac){if(AU.ac.state!=='running'&&AU.ac.state!=='closed'){AU.tr=performance.now();AU.ac.resume().catch(()=>{})}return}
 AU.tr=performance.now();
 try{const ac=new(window.AudioContext||window.webkitAudioContext)();AU.ac=ac;
  const n=ac.sampleRate*2|0;NOISE=ac.createBuffer(1,n,ac.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<n;i++)d[i]=rnd()*2-1;
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-11;comp.knee.value=14;comp.ratio.value=3;comp.attack.value=.004;comp.release.value=.14;
  // tope suave: hasta .7 no toca nada; por arriba redondea en lugar de recortar
  {const sh=ac.createWaveShaper(),n=2049,cu=new Float32Array(n);for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*2,a=Math.abs(x);cu[i]=Math.sign(x)*(a<.7?a:.7+.28*Math.tanh((a-.7)/.28))}sh.curve=cu;chain(comp,gainN(.5),sh,ac.destination)}
  AU.master=gainN(.9);AU.master.connect(comp);AU.eng=gainN(0);AU.sfx=gainN(0);AU.amb=gainN(0);AU.ui=gainN(0);AU.mus=gainN(0);[AU.sfx,AU.amb,AU.ui,AU.mus].forEach(g=>g.connect(AU.master));
  // bus de motores con ecualizador de cámara: desde afuera manda el escape (graves), desde la cabina la admisión y la mecánica (medios)
  AU.eqLo=filt('lowshelf',220);AU.eqMid=filt('peaking',1500,.8);AU.eqHi=filt('highshelf',5200);chain(AU.eng,AU.eqLo,AU.eqMid,AU.eqHi,AU.master);
  // todo lo que no es motor (viento, agua, pasto, piano, chirrido) va por una llave propia, con techo: nunca tapa al motor
  AU.ext=gainN(1);AU.ext.connect(AU.sfx);
  // paredes: el escape rebota y vuelve por cada costado con la demora que da la distancia
  AU.paI=gainN(1);AU.pa=[-1,1].map(s=>{const d=ac.createDelay(.12),g=gainN(0),p=panN(AU.eng);d.delayTime.value=.02;p.pan.value=s*.8;chain(AU.paI,d,filt('lowpass',2600,.4),g,p);return{d:d.delayTime,g:g.gain,v:0}});
  // capas continuas
  const L=(src,...f)=>{const g=gainN(0);chain(src,...f,g,AU.ext);return g};
  AU.sq=L(noiseSrc(),AU.sqf=filt('bandpass',1250,7),filt('peaking',2500,3));
  // chirrido con tono: dos osciladores desafinados con vibrato irregular, como la goma que vibra en el límite
  {const a=ac.createOscillator(),b=ac.createOscillator();a.type='triangle';b.type='sine';a.frequency.value=930;b.frequency.value=1410;const g=gainN(0),lfo=ac.createOscillator(),lg=gainN(38);lfo.frequency.value=13;chain(lfo,lg);lg.connect(a.frequency);lg.connect(b.frequency);
   const bp=filt('bandpass',1100,1.4);a.connect(bp);b.connect(bp);chain(bp,g,AU.ext);a.start();b.start();lfo.start();AU.sqt=g;AU.sqa=a;AU.sqb=b;AU.sql=lfo}
  AU.wind=L(noiseSrc(),AU.wf=filt('lowpass',500,.5));
  AU.grav=L(noiseSrc(),filt('bandpass',2400,.7));
  AU.grass=L(noiseSrc(),filt('lowpass',380,.6));
  // lluvia sobre el casco y la carrocería, y siseo de la goma sobre el agua
  AU.llu=L(noiseSrc(),filt('highpass',600,.4),filt('lowpass',5200,.4));AU.sis=L(noiseSrc(),AU.sisf=filt('bandpass',3000,.55));
  AU.roz=L(noiseSrc(),filt('highpass',1100,.5),filt('peaking',2700,2.2),filt('peaking',5200,3),filt('lowpass',8200,.4));// metal contra la pared
  const kb=ac.createOscillator();kb.type='square';kb.frequency.value=20;kb.start();AU.kbo=kb;AU.kerb=L(kb,filt('lowpass',190,1.2));
  const cr=gainN(0);chain(noiseSrc(),filt('bandpass',1100,.45),filt('peaking',380,1),cr,AU.amb);AU.crowd=cr;
  const bd=gainN(0);chain(noiseSrc(),filt('lowpass',900,.4),bd,AU.amb);AU.bed=bd;
  {const L2=ac.sampleRate*.32|0,ir=ac.createBuffer(2,L2,ac.sampleRate);for(let c=0;c<2;c++){const d2=ir.getChannelData(c);for(let i=0;i<L2;i++)d2[i]=(rnd()*2-1)*Math.pow(1-i/L2,3.2)*(i<ac.sampleRate*.004?0:1)}
   const cv=ac.createConvolver();cv.buffer=ir;const rg=gainN(.5);chain(cv,filt('lowpass',3800),rg,AU.eng);AU.room=cv}
  // silbido de la caja de dientes rectos (monoplazas)
  {const m=ac.sampleRate,b=ac.createBuffer(1,m,m),d=b.getChannelData(0),A=[[598,1],[572,.34],[624,.3],[546,.13],[650,.12],[1196,.42],[1170,.16],[1222,.15],[1794,.2]].map(([f,g])=>{const w=2*Math.PI*f/m,p=rnd()*6.28;return[2*Math.cos(w),g*Math.sin(p-w),g*Math.sin(p-2*w)]});
   for(let i=0;i<m;i++){let y=0;for(const q of A){const z=q[0]*q[1]-q[2];q[2]=q[1];q[1]=z;y+=z}d[i]=y*.4}
   const w=ac.createBufferSource(),wg=gainN(0);w.buffer=b;w.loop=true;chain(w,filt('bandpass',1800,.7),wg,AU.sfx);w.start();AU.wh=wg;AU.who=w}
  AU.rv=[];setVolumes();musicInit()}catch(e){AU.ac=null}}
function setVolumes(){if(!AU.ac)return;const t=AU.ac.currentTime,s=S.set;AU.eng.gain.setTargetAtTime(s.eng/10*.55,t,.05);AU.sfx.gain.setTargetAtTime(s.sfx/10*.8,t,.05);AU.ui.gain.setTargetAtTime(s.sfx/10*.7,t,.05);AU.amb.gain.setTargetAtTime(s.amb/10*.6,t,.05);AU.mus.gain.setTargetAtTime(MUS.on?musVol():0,t,.05);if(MUS.el){if(MUS.on&&s.mus>0)musDale();else if(s.mus===0)musPausa()}}
// voces: la del jugador y tres para los rivales más cercanos
function audioVehicle(ci){if(!AU.ac)return;const c=CATS[ci],en=c.en;if(c.type!=='kart')pisPide();if(AU.pv&&AU.pvk===c.id)return;if(AU.pv)AU.pv.stop();AU.rv.forEach(r=>r.stop());const M=motPide(c.id),ok=M&&!M.mal;
 const mk=sim=>{if(ok)return mkMotor(M,en,AU.eng,sim);const r=mkVoice(en.v,AU.eng,sim);r.fir=en.fir;return r};AU.pvk=c.id;AU.pv=mk(false);AU.rv=[0,1,2].map(()=>mk(true));
 if(ok&&!M.ok)M.p.then(()=>{if(AU.pvk!==c.id||AU.pv.M!==M)return;if(M.ok){AU.pv.arma();AU.rv.forEach(r=>r.arma())}else{AU.pvk=null;audioVehicle(ci)}})}
let quietT=0;
function audioQuiet(){if(!AU.ac)return;const t=AU.ac.currentTime;if(AU.pv)AU.pv.out.gain.setTargetAtTime(0,t,.08);AU.rv.forEach(r=>r.out.gain.setTargetAtTime(0,t,.08));
 for(const g of[AU.sq,AU.sqt,AU.wind,AU.grav,AU.grass,AU.kerb,AU.wh,AU.llu,AU.sis,AU.roz])g.gain.setTargetAtTime(0,t,.06);AU.pa.forEach(q=>{q.v=0;q.g.setTargetAtTime(0,t,.06)});AU.rv.forEach(r=>{r.k=null});AU.crowd.gain.setTargetAtTime(.0,t,.3);AU.bed.gain.setTargetAtTime(.0,t,.3);if(AU.pv&&AU.pv.tb)AU.pv.tb.g.gain.setTargetAtTime(0,t,.05);if(AU.pv&&AU.pv.hy)AU.pv.hy.g.gain.setTargetAtTime(0,t,.05)}
// ralentí del auto exhibido en el garage
function audioIdle(k,blip){if(!AU.ac||!AU.pv||!k||!auAnda())return;const en=CATS[k.ci].en,r=en.idle*(1+blip*1.6);if(AU.pv.nuevo)AU.pv.lado(0,AU.ac.currentTime);AU.pv.set(r,blip*.8,AU.pv.nuevo?.5:.3);AU.rv.forEach(v=>v.out.gain.setTargetAtTime(0,AU.ac.currentTime,.1))}
const _ap=V(),_ar=V();
/* el régimen nunca queda clavado: las gomas de atrás se cargan y descargan con la ondulación de la pista (dos o tres décimas de por ciento) y mucho más sobre los pianitos.
   Sin eso, en una recta larga el motor suena a nota sostenida de alarma */
function auOnda(k){const t=AU.ac.currentTime,u=(k.idx0||0)+(k.no||k.ci||0)*1.7,v=Math.min(1,Math.abs(k.vf||0)/60);return 1+(Math.sin(t*19.3+u)*.5+Math.sin(t*31.7+u*2.3)*.32+Math.sin(t*7.1+u*.7)*.45+Math.sin(t*53.9+u*3.1)*.18)*v*(.0019+(k.kerb&&!k.air?.0085:0))}
function auVueltas(k,dt){if(state==='replay'||k.rpO===undefined)return k.rpm*auOnda(k);const a=k.ra;return(k.ra=a===undefined||Math.abs(a-k.rpm)>CATS[k.ci].en.red*.4?k.rpm:a+(k.rpO-a)*(1-Math.exp(-dt/(k.rpO<a?.011:.03))))*auOnda(k)}
function audioFrame(dt,pl,others,camPos,camRight,camFwd,crowdBoost){
 const ac=AU.ac;if(!ac||!AU.pv||!pl||!auAnda())return;const t=ac.currentTime,st=pl.st,v=Math.abs(pl.vf),vr=v/st.vmax;
 // motor propio. En la repetición por televisión el auto pasa por delante del micrófono: distancia, costado y Doppler
 const P=AU.pv,nv=!!P.nuevo,rep=state==='replay',ob=rep?REP.cm===2:S.set.cam===2||S.set.cam===3,ext=rep&&(REP.cm===0||REP.cm===3);let vp=1;
 // en la grilla los motores suben de vueltas cuando se prenden las luces rojas y quedan esperando el verde
 const pg=nv&&state==='countdown'&&RC&&RC.mode!=='quali'&&RC.mode!=='prac'?sstep(3.1,1.7,cdT):0,vu=(k,i)=>pg?lerp(auVueltas(k,dt),CATS[k.ci].en.red*(.54+.05*Math.sin(t*(3.3+i*.41)+i*2.1)+.03*Math.sin(t*(7.9+i*.6)+i)),pg):auVueltas(k,dt),cg=(k,i)=>pg?Math.max(k.load,pg*(.42+.2*Math.sin(t*(4.1+i*.5)+i))):k.load;
 if(ext){const dx=pl.x-camPos.x,dy=pisoEje(pl)-camPos.y,dz=pl.z-camPos.z,d=Math.max(1,Math.hypot(dx,dy,dz)),rel=(pl.vx*dx+pl.vz*dz)/d;vp=1.1/(1+Math.pow(d/42,1.5));P.set(vu(pl,0),pl.load,vp,(dx*camRight.x+dz*camRight.z)/d*.8,clamp(343/(343+rel),.74,1.4));if(nv)P.lado(0,t)}
 else{if(nv)P.lado(ob?1:0,t);P.set(vu(pl,0),cg(pl,0),pl.cut>0?nv?pl.lim?.45:1:.25:1)}
 if(nv){const r=pl.rpm/CATS[pl.ci].en.red,c=ext?vp*.5:ob?1:.55;if(P.gr)P.gr.gain.setTargetAtTime((ob?.04:.08)+.6*CER.dt,t,.15);/* en el túnel rebota */
  if(P.tb){const q=pl.load*Math.pow(r,.8);P.sp+=(q-P.sp)*Math.min(1,dt*(q>P.sp?3.4:1.6));const f=(P.p.hyb?3600:2700)+6000*P.sp;P.tb.frequency.setTargetAtTime(f,t,.05);P.tb.f.frequency.setTargetAtTime(f,t,.05);P.tb.g.gain.setTargetAtTime(.008*c*P.sp*P.sp,t,.05)}
  if(P.hy){P.hy.frequency.setTargetAtTime(pl.rpm*.32,t,.03);P.hy.g.gain.setTargetAtTime(.003*c*(pl.load>.5?1:pl.brkIn>.1?1.3:.5)*Math.min(1,vr*3),t,.08)}}
 else{if(P.tb){const r=pl.rpm/CATS[pl.ci].en.red;AU.pv.tb.frequency.setTargetAtTime(2600+5200*r,t,.05);AU.pv.tb.g.gain.setTargetAtTime(.022*r*r*pl.load,t,.06)}
 if(AU.pv.hy){AU.pv.hy.frequency.setTargetAtTime(1400+2600*vr,t,.05);AU.pv.hy.g.gain.setTargetAtTime(.012*(pl.load>.5?1:.4)*Math.min(1,vr*2),t,.08)}}
 if(AU.wh){const g=CATS[pl.ci].en.gears;AU.who.playbackRate.setTargetAtTime(Math.max(60,v*(g?34:0))/598,t,.03);AU.wh.gain.setTargetAtTime(g&&v>3?(ext?.008*vp:ob?.034:.012)*Math.min(1,v/30)*(pl.load>.3?1:.7):0,t,.06)}
 // superficie, derrape, viento
 const onA=(!pl.off||pl.asf)&&!pl.kerb,slip=(pl.slT>0?pl.slip:Math.min(pl.slip,2.1))/* doblando en el límite apenas se queja; chilla si va de costado */+(pl.lock&&(!pl.rue||pl.rue.lt>0)?3:0),/* chirrido: lo que dura el bloqueo de verdad */
  roz=(onA&&pl.roT>0?(pl.roF||0)*Math.min(1,v/40):0)*.26*(.75+rnd()*.5),sq=onA&&v>4?sstep(1.3,4.2,slip):0,mj=1-.85*Math.min(1,cliAgK(pl)*1.6),
  /* cada capa con su volumen y cuánto pesa en el oído */N={sq:[sq*.24*mj,.04,.5],sqt:[sq*sq*.08*(pl.lock?1.3:1)*mj,.05,1],llu:[.10*(CLI.vll||0)*(1-.94*CER.dt)*(ob?1.3:1),CER.dt?.08:.4,.6],sis:[.095*Math.min(1,cliAgK(pl)*1.5)*Math.min(1,v/42)*(pl.off&&!pl.asf?.3:1),.12,.6],
   wind:[(ext?.06*vp:ob?.13:.10)*vr*vr,.1,.4],grav:[pl.gv?Math.min(.36,v/22)*(.55+.9*rnd()):0,.02,.5],grass:[pl.off&&!pl.gv&&!pl.asf?Math.min(.42,v/18):0,.05,.3],kerb:[v>3?pl.kerb?.36:pl.pch?.3*pl.pch.f:0:0,.02,.4],roz:[roz,roz?.012:.05,.6]};
 let su=0;for(const n in N){const q=N[n];su+=q[0]*q[0]*q[2]*q[2];AU[n].gain.setTargetAtTime(q[0],t,q[1])}
 /* techo: entre todas no pasan de cierto nivel, y con el motor a fondo se corren un poco más */AU.ext.gain.setTargetAtTime(Math.min(1,.10/Math.sqrt(su+1e-9))*(1-.25*pl.load*(ext?0:1)),t,.08);
 AU.sisf.frequency.setTargetAtTime(1500+vr*1700,t,.15);AU.sqa.frequency.setTargetAtTime(880+slip*40+v*2,t,.08);AU.sqb.frequency.setTargetAtTime(1340+slip*55+v*3,t,.08);AU.sql.frequency.setTargetAtTime(9+rnd()*9,t,.1);
 // ecualizador de cámara
 AU.eqLo.gain.setTargetAtTime(nv?0:ob?-3:3.5,t,.2);AU.eqMid.gain.setTargetAtTime(nv?0:ob?4:0,t,.2);AU.eqHi.gain.setTargetAtTime(nv?0:ob?-5:-1.5,t,.2);AU.sqf.frequency.setTargetAtTime(1050+slip*70+Math.sin(t*23)*40,t,.03);
 AU.wf.frequency.setTargetAtTime(260+vr*1100,t,.1);AU.kbo.frequency.setTargetAtTime(Math.max(8,v/.85),t,.02);
 // paredes: cuanto más cerca, más fuerte y más pronto vuelve el escape
 {const W=trk&&trk.wr,i=pl.idx,Q=trk&&trk.pit,pz=Q&&(i>=trk.N-Q.n||i<Q.nf);for(let s=0;s<2;s++){const q=AU.pa[s],si=s?0:1/* la salida derecha es la pared derecha */,sg=si?-1:1;let D=99;if(W&&W[si]){D=W[si][i];if(pz&&Q.s===sg)D=Math.min(D,Q.wo);D=Math.abs(D-sg*pl.d)}
   const e=nv&&!ext?Math.max(CER.dt*.75,Math.pow(clamp(1-(D-2)/11,0,1),1.4)):0,g=e*(ob?.2:.42);if(Math.abs(g-q.v)>.004||g===0&&q.v){q.v=g;q.g.setTargetAtTime(g,t,.05)}if(g)q.d.setTargetAtTime(clamp(D*2/343+.003,.004,.1),t,.06)}}
 // rivales: los tres más cercanos. Cada voz se queda con su auto mientras siga entre ellos; de atrás se oye el escape, de frente llega apagado
 const cand=others.map(o=>({o,d:Math.hypot(o.x-camPos.x,o.z-camPos.z)})).sort((a,b)=>a.d-b.d).slice(0,3);
 for(const r of AU.rv)if(r.k&&!cand.some(c=>c.o===r.k)){r.k=null}
 for(const c of cand)if(!AU.rv.some(r=>r.k===c.o)){const r=AU.rv.find(r=>!r.k);r.k=c.o;r.nu=2}
 AU.rv.forEach((rv,i)=>{const c=cand.find(c=>c.o===rv.k);if(!c){rv.k=null;rv.out.gain.setTargetAtTime(0,t,.1);return}const o=c.o,dx=o.x-camPos.x,dz=o.z-camPos.z,d=Math.max(1,c.d),ux=dx/d,uz=dz/d;
  const rel=ext?o.vx*ux+o.vz*uz:(o.vx-pl.vx)*ux+(o.vz-pl.vz)*uz,dop=clamp(343/(343+rel),.8,1.25),pn=(dx*camRight.x+dz*camRight.z)/d,at=ux*Math.sin(o.h)+uz*Math.cos(o.h)/* 1: le veo la cola */,di=.95+.3*at;
  const vol=rv.nu>0?0:(nv?.42*di:.75)/(1+(nv?Math.pow(d/13,1.5):(d/(pl.T.len*4.5))**2));rv.nu=Math.max(0,(rv.nu||0)-1);rv.set(vu(o,i+1),cg(o,i+1),vol,pn*.9,dop);rv.lp.frequency.setTargetAtTime(nv?Math.max(600,13000*(.72+.28*at)/(1+d/24)):Math.max(500,7000/(1+d/30)),t,.05)});
 // público cerca de la tribuna y ambiente
 let cv=0;if(trk&&trk.stand){const d=Math.hypot(camPos.x-trk.stand[0],camPos.z-trk.stand[1]);cv=.2/(1+(d/45)**2)}AU.crowd.gain.setTargetAtTime(cv+(crowdBoost||0),t,.3);AU.bed.gain.setTargetAtTime(.012,t,.5)}
/* efectos sueltos */
// campanita de interfaz: seno con parcial inarmónico que se apaga rápido, en la tonalidad de la música (re menor)
function bell(fq,d,vol,delay=0){if(!auSuena())return;const ac=AU.ac,t=ac.currentTime+delay,o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),g2=ac.createGain(),f=filt('lowpass',5200,.5);
 o.type='sine';o2.type='sine';o.frequency.value=fq;o2.frequency.value=fq*2.76;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0003,t+d);
 g2.gain.setValueAtTime(0,t);g2.gain.linearRampToValueAtTime(vol*.35,t+.002);g2.gain.exponentialRampToValueAtTime(.0002,t+d*.35);o.connect(g);o2.connect(g2);g.connect(f);g2.connect(f);f.connect(AU.ui);o.start(t);o2.start(t);o.stop(t+d+.05);o2.stop(t+d+.05)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)musPausa();else musDale()});
function tone(fq,d,vol,type='square',f2,dest){if(!auSuena())return;const ac=AU.ac,o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(fq,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(dest||AU.ui);o.start(t);o.stop(t+d+.03)}
/* el volumen nace en cero: si no, un golpe programado para más tarde deja pasar el ruido a todo volumen hasta que llega su momento */
function burst(d,f,q,vol,type='bandpass',dest,delay=0){if(!auSuena())return;const ac=AU.ac,t=ac.currentTime+delay,s=noiseSrc(),b=filt(type,f,q),g=gainN(0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.003);g.gain.exponentialRampToValueAtTime(.0004,t+d);chain(s,b,g,dest||AU.sfx);s.stop(t+d+.05)}
// alta: en los cambios, si es una marcha de la mitad de la caja para arriba
function snd(n,alta){if(!AU.ac)return;({
 move:()=>{burst(.012,1900,1.2,.16,'bandpass',AU.ui);bell(1174.7,.05,.035)},
 ok:()=>{bell(880,.32,.07);bell(1318.5,.42,.06,.06)},
 back:()=>{bell(987.8,.22,.05);bell(659.3,.3,.05,.05)},
 buy:()=>{[880,1108.7,1318.5,1760].forEach((f,i)=>bell(f,.5,.055,i*.06))},
 deny:()=>{bell(233,.2,.09);bell(220,.22,.07,.07)},
 tab:()=>{burst(.016,2200,1.4,.2,'bandpass',AU.ui);bell(1568,.06,.025)},
 light:()=>tone(440,.26,.16,'square',null,AU.sfx),
 go:()=>tone(880,.5,.18,'square',null,AU.sfx),
 shift:()=>{if(AU.pv&&AU.pv.nuevo){AU.pv.corte(Math.max(.014,(CATS.find(c=>c.id===AU.pvk)||{en:{}}).en.cut||0));if(alta)AU.pv.pop(.12+rnd()*.04,.92);return}burst(.035,2600,4,.3);burst(.05,900,2,.3,'bandpass',AU.sfx,.01);burst(.06,120,1,.5,'lowpass')},
 down:()=>{if(AU.pv&&AU.pv.nuevo){AU.pv.bl=AU.pv.M.D.x?alta?.42:.34:alta?.24:.16;/* rebaje con un toque de acelerador */return}burst(.04,700,2,.28);for(let i=0;i<2;i++)burst(.03,260+rnd()*160,1.6,.5,'bandpass',AU.sfx,.05+i*.06)},
 pitgo:()=>{tone(1320,.12,.12,'triangle',null,AU.sfx)},
 pop:()=>{if(AU.pv&&AU.pv.nuevo){if(rnd()<.6)AU.pv.pop(.32,1,.02);if(rnd()<.25)AU.pv.pop(.2,.95,.16+rnd()*.2);return}for(let i=0;i<2+(rnd()*3|0);i++)burst(.035,220+rnd()*200,1.4,.55,'bandpass',AU.sfx,i*.07+rnd()*.04)},
 bov:()=>{if(AU.pv&&AU.pv.nuevo){if(!auSuena()||AU.pv.p.hyb)return;const t=AU.ac.currentTime+.03,s=noiseSrc(),f=filt('bandpass',4600,1.1),g=gainN(0);f.frequency.setValueAtTime(4600,t);f.frequency.exponentialRampToValueAtTime(1500,t+.26);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.26,t+.012);g.gain.exponentialRampToValueAtTime(.0005,t+.3);chain(s,f,g,AU.sfx);s.stop(t+.35);return}burst(.28,3200,.8,.2,'highpass')},
 flag:()=>{[880,660,880,660].forEach((f,i)=>setTimeout(()=>tone(f,.12,.1),i*120))},
 cheer:()=>{if(AU.crowd){const t=AU.ac.currentTime;AU.crowd.gain.cancelScheduledValues(t);AU.crowd.gain.setTargetAtTime(.55,t,.2)}}})[n]?.()}
// pistola neumática: ruido del aire cortado por los golpes del martillo (rt por segundo) más el zumbido del motor
function gunS(at,d,f,vol,rt=26){if(!auSuena()||d<=.03)return;const ac=AU.ac,t=ac.currentTime+at,s=noiseSrc(),b=filt('bandpass',f,1.6),am=ac.createGain(),g=gainN(0),o=ac.createOscillator(),og=ac.createGain(),w=ac.createOscillator(),wf=filt('lowpass',1500,.7),wg=ac.createGain();
 am.gain.value=.55;o.type='square';o.frequency.setValueAtTime(rt*1.5,t);o.frequency.linearRampToValueAtTime(rt,t+d);og.gain.value=.45;o.connect(og);og.connect(am.gain);w.type='sawtooth';w.frequency.setValueAtTime(190,t);w.frequency.linearRampToValueAtTime(330,t+d*.5);w.frequency.linearRampToValueAtTime(240,t+d);wg.gain.value=.16;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.setValueAtTime(vol,t+Math.max(.025,d-.05));g.gain.exponentialRampToValueAtTime(.0004,t+d);chain(s,b,am,g);w.connect(wf);wf.connect(wg);wg.connect(am);g.connect(AU.sfx);o.start(t);w.start(t);o.stop(t+d+.05);w.stop(t+d+.05);s.stop(t+d+.05)}
// pistola de boxes grabada de verdad (CC0), en snd/pistola.mp3. [principio,duración] de cada ráfaga: 0-3 aflojar, 4-7 ajustar, 8-9 la tuerca que se resiste
const PISV=1.35,PISD=[[0.05,0.468],[0.688,0.496],[1.354,0.383],[1.906,0.404],[2.481,0.449],[3.1,0.459],[3.729,0.467],[4.366,0.441],[4.977,0.3],[5.447,0.29]];
function pisPide(){const ac=AU.ac;if(!ac||AU.pis)return;const P=AU.pis={};fetch('snd/pistola.mp3').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((s,n)=>{const q=ac.decodeAudioData(b,s,n);if(q&&q.catch)q.catch(n)})).then(b=>{P.b=b}).catch(()=>{if(AU.pis===P)AU.pis=null})}
// ráfaga i dentro de at segundos, con d de duración; si el mecánico tarda más que la grabación, aprieta el gatillo de nuevo
function pisT(i,at,d,vol,pan){const ac=AU.ac,[o,n]=PISD[i],m=Math.max(1,Math.round(d/n)),v=clamp(n*m/d,.88,1.2);for(let j=0;j<m;j++){const s=ac.createBufferSource(),p=panN(AU.sfx);s.buffer=AU.pis.b;s.playbackRate.value=v;p.pan.value=pan;chain(s,gainN(vol),p);s.start(ac.currentTime+at+j*d/m,o,n+.11)}}
// sonido de la parada, al ritmo de los mecánicos: aflojar, ajustar, la tuerca que se resiste y el auto que cae de los gatos
function pitSnd(k){if(!AU.ac)return;const q=k.pitB/2.5,E=k.pitE;
 /* cuatro pistolas, una por rueda: apenas desparejas, cada una con su lado y su distancia */
 if(RC.pit&&AU.pis&&AU.pis.b&&auSuena()){for(let i=0;i<4;i++){const z=(q*37+i*.618)%1*.08*q,v=PISV*[1,.8,.7,.6][i],p=[-.55,.55,-.3,.35][i];pisT(i,.03*q+z,.4*q,v,p);pisT(4+i,1.18*q+z,.47*q,v,p)}if(E)[0,.4,.8].forEach((a,i)=>pisT(8+i%2,1.68*q+E*a,E*.26,PISV,.2))}
 else if(RC.pit){for(let i=0;i<3;i++){gunS(.03*q+i*.035,.4*q,3300+i*420,.17,25+i*2);gunS(1.18*q+i*.03,.47*q,3000+i*380,.17,24+i*2)}if(E)for(const[a,b]of[[0,.3],[.4,.7],[.8,1]])gunS(1.68*q+E*a,E*(b-a),4100,.24,31)}
 else if(k.pch){/* una sola rueda: un aflojar y un ajustar, del lado que corresponde */const u=1.85*(k.pitF||1),p=(k.pch.w&1?1:-1)*.4;if(AU.pis&&AU.pis.b&&auSuena()){pisT(1,.06*u+.1,.6,PISV,p);pisT(5,1.18*u,.75,PISV,p)}else{gunS(.06*u+.1,.6,3400,.2,26);gunS(1.18*u,.75,3100,.2,25)}}
 const z=Math.max(.2,k.pitT0-.42);burst(.16,110,1,.9,'lowpass',AU.sfx,z);burst(.05,1700,2,.22,'bandpass',AU.sfx,z)}
let thudT=0;
function thud(v,kind){if(!AU.ac||performance.now()-thudT<120)return;thudT=performance.now();
 if(kind==='car'){burst(.07,1900,2.5,.5*v);burst(.12,320,1,.5*v,'lowpass')}
 else{burst(.22,420,.7,.75*v,'lowpass');tone(70,.2,.4*v,'sine',40,AU.sfx);if(v>.5)burst(.1,1200,1,.25*v)}}

/* ================= música de menús =================
   Cuatro temas de drum & bass, electro y bass de «Of Far Different Nature» (CC BY 4.0), cortados en frases enteras, ecualizados para parlante de
   celular y nivelados. Suenan uno detrás del otro en orden sorteado; el siguiente entra encima del final del anterior. Van por elementos de audio en
   streaming: no ocupan decenas de MB decodificados. Durante la carrera se pausan y al volver al menú siguen donde estaban. */
const MUSL=['focus','gain','what','dnb'],MUS={on:false,el:null,ot:null,q:[],ul:'',er:0};
// pasan los cuatro antes de que se repita uno, y nunca suena dos veces seguidas el mismo
function musSig(){if(!MUS.q.length){const l=MUSL.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)),x=l[i];l[i]=l[j];l[j]=x}if(l[0]===MUS.ul)l.push(l.shift());MUS.q=l}
 return'snd/mus_'+(MUS.ul=MUS.q.shift())+'.mp3'}
const musDale=()=>{if(MUS.on&&musVol()>0&&MUS.el&&MUS.el.paused)MUS.el.play().catch(()=>{})};
function musPausa(){for(const e of[MUS.el,MUS.ot])if(e)e.pause()}
function musPasa(){const e=MUS.el,o=MUS.ot;if(!o._t)o.src=musSig();o._t=0;MUS.el=o;MUS.ot=e;musDale()}
function musicInit(){if(MUS.el||!AU.ac)return;try{const hace=()=>{const el=new Audio();el.preload='auto';el.crossOrigin='anonymous';AU.ac.createMediaElementSource(el).connect(AU.mus);
   el.ontimeupdate=()=>{if(el!==MUS.el||!(el.duration>20)||MUS.er>3)return;const r=el.duration-el.currentTime,o=MUS.ot;if(r<14&&!o._t){o._t=1;o.src=musSig()}if(r<2.3)musPasa()};
   el.onended=()=>{if(el===MUS.el)musPasa()};el.onplaying=()=>{MUS.er=0};el.onerror=()=>{el._t=0;if(++MUS.er<4&&el===MUS.el)musPasa()};return el};
  MUS.el=hace();MUS.ot=hace();MUS.ot.load();/* habilita el segundo elemento con el mismo toque que inició el audio */MUS.el.src=musSig();musDale()}catch(e){MUS.el=null}}
function musicWant(on){MUS.on=on;if(!AU.ac)return;const t=AU.ac.currentTime,g=AU.mus.gain;g.cancelScheduledValues(t);g.setTargetAtTime(on?musVol():0,t,on?.8:.3);
 if(!MUS.el)return;clearTimeout(MUS.pt);if(on&&musVol()>0)musDale();else MUS.pt=setTimeout(()=>{if(!MUS.on||!(musVol()>0))musPausa()},1400)}
const musVol=()=>(S.set.mus??5)/10*.56;
