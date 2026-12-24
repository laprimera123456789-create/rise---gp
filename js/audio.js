'use strict';
/* ================= audio procedural =================
   Motor: onda periódica con los armónicos del tipo de motor, a la frecuencia real de encendido
   (rpm/60 × explosiones por vuelta), ruido de combustión modulado por la misma onda, saturación,
   resonancia de escape y filtro que abre con el acelerador. Todo se actualiza cuadro a cuadro
   con el estado físico del auto. */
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
function audioInit(){
 if(AU.ac){if(AU.ac.state!=='running'&&AU.ac.state!=='closed'){AU.tr=performance.now();AU.ac.resume().catch(()=>{})}return}
 AU.tr=performance.now();
 try{const ac=new(window.AudioContext||window.webkitAudioContext)();AU.ac=ac;
  const n=ac.sampleRate*2|0;NOISE=ac.createBuffer(1,n,ac.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<n;i++)d[i]=rnd()*2-1;
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.2;comp.connect(ac.destination);
  AU.master=gainN(.9);AU.master.connect(comp);AU.eng=gainN(0);AU.sfx=gainN(0);AU.amb=gainN(0);AU.ui=gainN(0);AU.mus=gainN(0);[AU.sfx,AU.amb,AU.ui,AU.mus].forEach(g=>g.connect(AU.master));
  // bus de motores con ecualizador de cámara: desde afuera manda el escape (graves), desde la cabina la admisión y la mecánica (medios)
  AU.eqLo=filt('lowshelf',220);AU.eqMid=filt('peaking',1500,.8);AU.eqHi=filt('highshelf',5200);chain(AU.eng,AU.eqLo,AU.eqMid,AU.eqHi,AU.master);
  // capas continuas
  const L=(src,...f)=>{const g=gainN(0);chain(src,...f,g,AU.sfx);return g};
  AU.sq=L(noiseSrc(),AU.sqf=filt('bandpass',1250,7),filt('peaking',2500,3));
  // chirrido con tono: dos osciladores desafinados con vibrato irregular, como la goma que vibra en el límite
  {const a=ac.createOscillator(),b=ac.createOscillator();a.type='triangle';b.type='sine';a.frequency.value=930;b.frequency.value=1410;const g=gainN(0),lfo=ac.createOscillator(),lg=gainN(38);lfo.frequency.value=13;chain(lfo,lg);lg.connect(a.frequency);lg.connect(b.frequency);
   const bp=filt('bandpass',1100,1.4);a.connect(bp);b.connect(bp);chain(bp,g,AU.sfx);a.start();b.start();lfo.start();AU.sqt=g;AU.sqa=a;AU.sqb=b;AU.sql=lfo}
  AU.wind=L(noiseSrc(),AU.wf=filt('lowpass',500,.5));
  AU.grav=L(noiseSrc(),filt('bandpass',2400,.7));
  AU.grass=L(noiseSrc(),filt('lowpass',380,.6));
  // lluvia sobre el casco y la carrocería, y siseo de la goma sobre el agua
  AU.llu=L(noiseSrc(),filt('highpass',900,.4),filt('peaking',3400,.9),filt('lowpass',7800,.4));AU.sis=L(noiseSrc(),AU.sisf=filt('bandpass',3000,.55));
  const kb=ac.createOscillator();kb.type='square';kb.frequency.value=20;kb.start();AU.kbo=kb;AU.kerb=L(kb,filt('lowpass',190,1.2));
  const cr=gainN(0);chain(noiseSrc(),filt('bandpass',1100,.45),filt('peaking',380,1),cr,AU.amb);AU.crowd=cr;
  const bd=gainN(0);chain(noiseSrc(),filt('lowpass',900,.4),bd,AU.amb);AU.bed=bd;
  {const L2=ac.sampleRate*.32|0,ir=ac.createBuffer(2,L2,ac.sampleRate);for(let c=0;c<2;c++){const d2=ir.getChannelData(c);for(let i=0;i<L2;i++)d2[i]=(rnd()*2-1)*Math.pow(1-i/L2,3.2)*(i<ac.sampleRate*.004?0:1)}
   const cv=ac.createConvolver();cv.buffer=ir;const rg=gainN(.5);chain(cv,filt('lowpass',3800),rg,AU.eng);AU.room=cv}
  // silbido de la caja de dientes rectos (monoplazas)
  {const w=ac.createOscillator();w.type='triangle';w.frequency.value=300;const wg=gainN(0);chain(w,filt('bandpass',1800,2),wg,AU.sfx);w.start();AU.wh=wg;AU.who=w}
  AU.rv=[];setVolumes();musicInit()}catch(e){AU.ac=null}}
function setVolumes(){if(!AU.ac)return;const t=AU.ac.currentTime,s=S.set;AU.eng.gain.setTargetAtTime(s.eng/10*.55,t,.05);AU.sfx.gain.setTargetAtTime(s.sfx/10*.8,t,.05);AU.ui.gain.setTargetAtTime(s.sfx/10*.7,t,.05);AU.amb.gain.setTargetAtTime(s.amb/10*.6,t,.05);AU.mus.gain.setTargetAtTime(MUS.on?musVol():0,t,.05);if(MUS.el){if(MUS.on&&s.mus>0&&MUS.el.paused)MUS.el.play().catch(()=>{});else if(s.mus===0)MUS.el.pause()}}
// voces: la del jugador y dos para los rivales más cercanos
function audioVehicle(ci){if(!AU.ac)return;const v=CATS[ci].en.v;if(AU.pv&&AU.pvk===v)return;if(AU.pv)AU.pv.stop();AU.rv.forEach(r=>r.stop());AU.pv=mkVoice(v,AU.eng,false);AU.pv.fir=CATS[ci].en.fir;AU.pvk=v;
 AU.rv=[0,1,2].map(()=>{const r=mkVoice(v,AU.eng,true);r.fir=CATS[ci].en.fir;return r})}
let quietT=0;
function audioQuiet(){if(!AU.ac)return;const t=AU.ac.currentTime;if(AU.pv)AU.pv.out.gain.setTargetAtTime(0,t,.08);AU.rv.forEach(r=>r.out.gain.setTargetAtTime(0,t,.08));
 for(const g of[AU.sq,AU.sqt,AU.wind,AU.grav,AU.grass,AU.kerb,AU.wh])g.gain.setTargetAtTime(0,t,.06);AU.crowd.gain.setTargetAtTime(.0,t,.3);AU.bed.gain.setTargetAtTime(.0,t,.3);if(AU.pv&&AU.pv.tb)AU.pv.tb.g.gain.setTargetAtTime(0,t,.05);if(AU.pv&&AU.pv.hy)AU.pv.hy.g.gain.setTargetAtTime(0,t,.05)}
// ralentí del auto exhibido en el garage
function audioIdle(k,blip){if(!AU.ac||!AU.pv||!k||!auAnda())return;const en=CATS[k.ci].en,r=en.idle*(1+blip*1.6);AU.pv.set(r,blip*.8,.3);AU.rv.forEach(v=>v.out.gain.setTargetAtTime(0,AU.ac.currentTime,.1))}
const _ap=V(),_ar=V();
function audioFrame(dt,pl,others,camPos,camRight,camFwd,crowdBoost){
 const ac=AU.ac;if(!ac||!AU.pv||!pl||!auAnda())return;const t=ac.currentTime,st=pl.st,v=Math.abs(pl.vf),vr=v/st.vmax;
 // motor propio
 AU.pv.set(pl.rpm,pl.load,pl.cut>0?.25:1);
 if(AU.pv.tb){const r=pl.rpm/CATS[pl.ci].en.red;AU.pv.tb.frequency.setTargetAtTime(2600+5200*r,t,.05);AU.pv.tb.g.gain.setTargetAtTime(.022*r*r*pl.load,t,.06)}
 if(AU.pv.hy){AU.pv.hy.frequency.setTargetAtTime(1400+2600*vr,t,.05);AU.pv.hy.g.gain.setTargetAtTime(.012*(pl.load>.5?1:.4)*Math.min(1,vr*2),t,.08)}
 if(AU.wh){const g=CATS[pl.ci].en.gears;AU.who.frequency.setTargetAtTime(Math.max(60,v*(g?34:0)),t,.03);AU.wh.gain.setTargetAtTime(g&&v>3?.035*Math.min(1,v/30)*(pl.load>.3?1:.55):0,t,.06)}
 // superficie, derrape, viento
 const onA=!pl.off&&!pl.kerb,slip=pl.slip+(pl.lock?3:0);
 const sq=onA&&v>4?sstep(1.3,4.2,slip):0;const mj=1-.85*Math.min(1,CLI.ag*1.6);AU.sq.gain.setTargetAtTime(sq*.3*mj,t,.04);AU.sqt.gain.setTargetAtTime(sq*sq*.1*(pl.lock?1.3:1)*mj,t,.05);AU.llu.gain.setTargetAtTime(.155*(CLI.vll||0)*(S.set.cam===2||S.set.cam===3?1.35:1),t,.4);AU.sis.gain.setTargetAtTime(.16*Math.min(1,CLI.ag*1.5)*Math.min(1,v/42)*(pl.off?.3:1),t,.12);AU.sisf.frequency.setTargetAtTime(2100+vr*2400,t,.15);AU.sqa.frequency.setTargetAtTime(880+slip*40+v*2,t,.08);AU.sqb.frequency.setTargetAtTime(1340+slip*55+v*3,t,.08);AU.sql.frequency.setTargetAtTime(9+rnd()*9,t,.1);
 // ecualizador de cámara
 {const ob=S.set.cam===2||S.set.cam===3;AU.eqLo.gain.setTargetAtTime(ob?-3:3.5,t,.2);AU.eqMid.gain.setTargetAtTime(ob?4:0,t,.2);AU.eqHi.gain.setTargetAtTime(ob?-5:-1.5,t,.2)}AU.sqf.frequency.setTargetAtTime(1050+slip*70+Math.sin(t*23)*40,t,.03);
 AU.wind.gain.setTargetAtTime(.2*vr*vr,t,.1);AU.wf.frequency.setTargetAtTime(300+vr*1500,t,.1);
 AU.grav.gain.setTargetAtTime(pl.gv?Math.min(.5,v/18)*(.55+.9*rnd()):0,t,.02);
 AU.grass.gain.setTargetAtTime(pl.off&&!pl.gv?Math.min(.55,v/14):0,t,.05);
 AU.kbo.frequency.setTargetAtTime(Math.max(8,v/.85),t,.02);AU.kerb.gain.setTargetAtTime(pl.kerb&&v>3?.5:0,t,.02);
 // rivales: los dos más cercanos, con paneo, distancia y Doppler
 const cand=others.map(o=>({o,d:Math.hypot(o.x-camPos.x,o.z-camPos.z)})).sort((a,b)=>a.d-b.d).slice(0,3);
 AU.rv.forEach((rv,i)=>{const c=cand[i];if(!c){rv.out.gain.setTargetAtTime(0,t,.1);return}const o=c.o,dx=o.x-camPos.x,dz=o.z-camPos.z,d=Math.max(1,c.d),ux=dx/d,uz=dz/d;
  const rel=(o.vx-pl.vx)*ux+(o.vz-pl.vz)*uz,dop=clamp(343/(343+rel),.8,1.25),pn=(dx*camRight.x+dz*camRight.z)/d;
  const vol=.75/(1+(d/(pl.T.len*4.5))**2);rv.set(o.rpm,o.load,vol,pn*.9,dop);rv.lp.frequency.setTargetAtTime(Math.max(500,7000/(1+d/30)),t,.05)});
 // público cerca de la tribuna y ambiente
 let cv=0;if(trk&&trk.stand){const d=Math.hypot(camPos.x-trk.stand[0],camPos.z-trk.stand[1]);cv=.28/(1+(d/45)**2)}AU.crowd.gain.setTargetAtTime(cv+(crowdBoost||0),t,.3);AU.bed.gain.setTargetAtTime(.05,t,.5)}
/* efectos sueltos */
// campanita de interfaz: seno con parcial inarmónico que se apaga rápido, en la tonalidad de la música (re menor)
function bell(fq,d,vol,delay=0){if(!auSuena())return;const ac=AU.ac,t=ac.currentTime+delay,o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),g2=ac.createGain(),f=filt('lowpass',5200,.5);
 o.type='sine';o2.type='sine';o.frequency.value=fq;o2.frequency.value=fq*2.76;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0003,t+d);
 g2.gain.setValueAtTime(0,t);g2.gain.linearRampToValueAtTime(vol*.35,t+.002);g2.gain.exponentialRampToValueAtTime(.0002,t+d*.35);o.connect(g);o2.connect(g2);g.connect(f);g2.connect(f);f.connect(AU.ui);o.start(t);o2.start(t);o.stop(t+d+.05);o2.stop(t+d+.05)}
document.addEventListener('visibilitychange',()=>{if(!MUS.el)return;if(document.hidden)MUS.el.pause();else if(MUS.on&&(S.set.mus??5)>0)MUS.el.play().catch(()=>{})});
function tone(fq,d,vol,type='square',f2,dest){if(!auSuena())return;const ac=AU.ac,o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(fq,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(dest||AU.ui);o.start(t);o.stop(t+d+.03)}
function burst(d,f,q,vol,type='bandpass',dest,delay=0){if(!auSuena())return;const ac=AU.ac,t=ac.currentTime+delay,s=noiseSrc(),b=filt(type,f,q),g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.003);g.gain.exponentialRampToValueAtTime(.0004,t+d);chain(s,b,g,dest||AU.sfx);s.stop(t+d+.05)}
function snd(n){if(!AU.ac)return;({
 move:()=>{burst(.012,1900,1.2,.16,'bandpass',AU.ui);bell(1174.7,.05,.035)},
 ok:()=>{bell(880,.32,.07);bell(1318.5,.42,.06,.06)},
 back:()=>{bell(987.8,.22,.05);bell(659.3,.3,.05,.05)},
 buy:()=>{[880,1108.7,1318.5,1760].forEach((f,i)=>bell(f,.5,.055,i*.06))},
 deny:()=>{bell(233,.2,.09);bell(220,.22,.07,.07)},
 tab:()=>{burst(.016,2200,1.4,.2,'bandpass',AU.ui);bell(1568,.06,.025)},
 light:()=>tone(440,.26,.16,'square',null,AU.sfx),
 go:()=>tone(880,.5,.18,'square',null,AU.sfx),
 shift:()=>{burst(.035,2600,4,.3);burst(.05,900,2,.3,'bandpass',AU.sfx,.01);burst(.06,120,1,.5,'lowpass')},
 down:()=>{burst(.04,700,2,.28);for(let i=0;i<2;i++)burst(.03,260+rnd()*160,1.6,.5,'bandpass',AU.sfx,.05+i*.06)},
 pitgo:()=>{tone(1320,.12,.12,'triangle',null,AU.sfx)},
 pop:()=>{for(let i=0;i<2+(rnd()*3|0);i++)burst(.035,220+rnd()*200,1.4,.55,'bandpass',AU.sfx,i*.07+rnd()*.04)},
 bov:()=>burst(.28,3200,.8,.2,'highpass'),
 flag:()=>{[880,660,880,660].forEach((f,i)=>setTimeout(()=>tone(f,.12,.1),i*120))},
 cheer:()=>{if(AU.crowd){const t=AU.ac.currentTime;AU.crowd.gain.cancelScheduledValues(t);AU.crowd.gain.setTargetAtTime(.55,t,.2)}}})[n]?.()}
// pistola neumática: ruido del aire cortado por los golpes del martillo (rt por segundo) más el zumbido del motor
function gunS(at,d,f,vol,rt=26){if(!auSuena()||d<=.03)return;const ac=AU.ac,t=ac.currentTime+at,s=noiseSrc(),b=filt('bandpass',f,1.6),am=ac.createGain(),g=ac.createGain(),o=ac.createOscillator(),og=ac.createGain(),w=ac.createOscillator(),wf=filt('lowpass',1500,.7),wg=ac.createGain();
 am.gain.value=.55;o.type='square';o.frequency.setValueAtTime(rt*1.5,t);o.frequency.linearRampToValueAtTime(rt,t+d);og.gain.value=.45;o.connect(og);og.connect(am.gain);w.type='sawtooth';w.frequency.setValueAtTime(190,t);w.frequency.linearRampToValueAtTime(330,t+d*.5);w.frequency.linearRampToValueAtTime(240,t+d);wg.gain.value=.16;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.setValueAtTime(vol,t+Math.max(.025,d-.05));g.gain.exponentialRampToValueAtTime(.0004,t+d);chain(s,b,am,g);w.connect(wf);wf.connect(wg);wg.connect(am);g.connect(AU.sfx);o.start(t);w.start(t);o.stop(t+d+.05);w.stop(t+d+.05);s.stop(t+d+.05)}
// sonido de la parada, al ritmo de los mecánicos: aflojar, ajustar, la tuerca que se resiste y el auto que cae de los gatos
function pitSnd(k){if(!AU.ac)return;const q=k.pitB/2.5,E=k.pitE;if(RC.pit){for(let i=0;i<3;i++){gunS(.03*q+i*.035,.4*q,3300+i*420,.17,25+i*2);gunS(1.18*q+i*.03,.47*q,3000+i*380,.17,24+i*2)}if(E)for(const[a,b]of[[0,.3],[.4,.7],[.8,1]])gunS(1.68*q+E*a,E*(b-a),4100,.24,31)}
 const z=Math.max(.2,k.pitT0-.42);burst(.16,110,1,.9,'lowpass',AU.sfx,z);burst(.05,1700,2,.22,'bandpass',AU.sfx,z)}
let thudT=0;
function thud(v,kind){if(!AU.ac||performance.now()-thudT<120)return;thudT=performance.now();
 if(kind==='car'){burst(.07,1900,2.5,.5*v);burst(.12,320,1,.5*v,'lowpass')}
 else{burst(.22,420,.7,.75*v,'lowpass');tone(70,.2,.4*v,'sine',40,AU.sfx);if(v>.5)burst(.1,1200,1,.25*v)}}

/* ================= música de menús =================
   Pista grabada (nu-jazz a 100 bpm, renderizada offline con Rhodes, vibráfono, bajo y batería) que se reproduce
   en streaming por un elemento de audio: no ocupa decenas de MB decodificados en el celular. El final de la pista
   desemboca en la intro, así que el loop del elemento es natural. Durante la carrera se pausa. */
const MUS={on:false,el:null,node:null};
function musicInit(){if(MUS.el||!AU.ac)return;try{const el=new Audio();el.src='snd/menu.mp3';el.loop=true;el.preload='auto';el.crossOrigin='anonymous';
  MUS.node=AU.ac.createMediaElementSource(el);MUS.node.connect(AU.mus);MUS.el=el;if(MUS.on)el.play().catch(()=>{})}catch(e){MUS.el=null}}
function musicWant(on){MUS.on=on;if(!AU.ac)return;const t=AU.ac.currentTime,g=AU.mus.gain;g.cancelScheduledValues(t);g.setTargetAtTime(on?musVol():0,t,on?.8:.3);
 const el=MUS.el;if(!el)return;clearTimeout(MUS.pt);if(on&&(S.set.mus??5)>0){if(el.paused)el.play().catch(()=>{})}else MUS.pt=setTimeout(()=>{if(!MUS.on)el.pause()},1400)}
const musVol=()=>(S.set.mus??5)/10*.5;
