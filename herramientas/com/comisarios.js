'use strict';
/* ================= comisarios deportivos =================
   Revisan cada choque entre dos autos con las guías de la FIA para 2026 (la de sanciones y la de conducta en pista), simplificadas:
   1. De cada auto se guardan los últimos dos segundos: por dónde iba, a qué velocidad, si frenaba y cuánto se corrió hacia el otro.
   2. Después del golpe se espera a ver las consecuencias: lugares perdidos, salida de pista, trompo, piezas rotas, abandono.
   3. Solo hay sanción si uno es «total o mayormente» responsable; si la culpa se reparte, es un incidente de carrera.
   Un roce sin consecuencias no se sanciona. Con consecuencias son 10 s, o 5 s con atenuantes (primera vuelta, pista mojada, golpe leve). Un choque
   muy violento o la tercera sanción valen 20 s, lo mismo que una pasada por boxes dada en las últimas vueltas. En karting se tolera más: 5 y 10 s.
   El tiempo se cumple en la parada siguiente, con el auto quieto y sin que nadie lo toque; si no hay otra parada, se suma al final. */
const COM={on:false,sim:false,I:[],L:[],a:0};
const comOn=()=>!!(RC&&(RC.mode==='race'||RC.mode==='career')&&!RC.tut&&karts.length>1&&(!SIM||COM.sim)&&(S.set.com??1));
// muestras de cada auto: [tiempo, metros recorridos, lugar a lo ancho, lo mismo contado desde la trazada, velocidad, freno, desvío del rumbo, fuera de pista]
const HBN=24,HBW=8;
const comS=k=>{const i=k.idx;return k.prog*trk.ds+(k.x-trk.px[i])*trk.tx[i]+(k.z-trk.pz[i])*trk.tz[i]};
const comYaw=k=>{let a=k.h+(k.yO||0)-Math.atan2(trk.tx[k.idx],trk.tz[k.idx]);while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const comWb=k=>k.T.type==='kart'?1.05:CATS[k.ci].car.wb,comAn=k=>k.T.type==='kart'?1.2:CATS[k.ci].car.Wd;
function comReset(){COM.on=comOn();COM.I=[];COM.L=[];COM.a=0;for(const k of karts){k.san=[];k.hb=COM.on?new Float32Array(HBN*HBW):null;k.hn=0;k.gol=null}}
function comMira(k){const h=k.hb;if(!h)return;const o=(k.hn++%HBN)*HBW;h[o]=raceT;h[o+1]=comS(k);h[o+2]=k.d;h[o+3]=k.d-trk.lo[k.idx];h[o+4]=k.vf;h[o+5]=k.brkIn;h[o+6]=comYaw(k);h[o+7]=k.off?1:0}
// cómo estaba hace «a» segundos (la muestra más cercana)
function comAt(k,a){const h=k.hb,n=Math.min(k.hn,HBN),t=raceT-a;let b=-1,m=1e9;for(let i=0;i<n;i++){const e=Math.abs(h[i*HBW]-t);if(e<m){m=e;b=i}}if(b<0)return{s:comS(k),d:k.d,e:k.d-trk.lo[k.idx],v:k.vf,b:k.brkIn,y:comYaw(k)};const o=b*HBW;return{s:h[o+1],d:h[o+2],e:h[o+3],v:h[o+4],b:h[o+5],y:h[o+6]}}
const comFuera=(k,a)=>{const h=k.hb,n=Math.min(k.hn,HBN);for(let i=0;i<n;i++)if(raceT-h[i*HBW]<a&&h[i*HBW+7])return true;return false};
// lo llama carContact en cada golpe. Los toques seguidos de los mismos dos autos son un solo incidente
function comGolpe(A,B,hit){if(!COM.on||state!=='race'||A.fin||B.fin||A.dnf||B.dnf||A.pitPh||B.pitPh)return;let I=null;for(const o of COM.I)if(o.a===A&&o.b===B&&raceT-o.tu<2.5){I=o;break}
 if(!I){if(hit<.3)return;I=comAbre(A,B);COM.I.push(I)}I.tu=raceT;if(hit>I.h)I.h=hit;
 if(hit>1.5){const v=I.q>=.7?I.l:I.q<=.3?I.f:null;/* al que empujaron: si enseguida choca a otro, no es culpa suya */if(v)v.gol={t:raceT,de:v===A?B:A}}}
/* reparto de la culpa en el momento del primer toque. l es el que va adelante y f el que va atrás; q, la parte de culpa de f (0 a 1).
   p: cuánto atrás va, en distancias entre ejes. Desde 1, la trompa de uno está detrás de las ruedas traseras del otro: es un alcance.
   Hasta .42, el eje delantero del que ataca llegó al espejo del otro: se ganó el lugar y hay que dejarle el ancho de un auto. */
function comAbre(A,B){const sa=comS(A),sb=comS(B),[l,f]=sa>=sb?[A,B]:[B,A],F=l.T.type==='f',p=Math.abs(sa-sb)/comWb(l),wl=comAn(l),wf=comAn(f),L=comAt(l,.7),G=comAt(f,.7),g=G.d-L.d,sd=Math.sign(Math.abs(g)>.35?g:f.d-l.d)||1,
  // lo que se arrimó cada uno al otro en ese tiempo: contado desde la trazada (m) y sobre la pista (r)
  ml=sd*(l.d-trk.lo[l.idx]-L.e),mf=-sd*(f.d-trk.lo[f.idx]-G.e),rl=Math.max(0,sd*(l.d-L.d)),rf=Math.max(0,-sd*(f.d-G.d)),mv=F?1:.5,fila=Math.abs(g)<(wl+wf)*.4,
  c=trk.kl[l.idx],cv=Math.abs(c)>(F?.004:.012),/* lado de adentro de la curva */ad=cv?-Math.sign(c):0,W=trk.W/2+.3,dv=G.v-L.v,
  lento=raceT>12&&l.vf<.68*l.vt[l.idx]&&f.vf>1.2*l.vf;
 let q=.5,m='at',n='ci';
 if(p>=.95){q=.95;if(!fila&&ml>mv&&ml>1.5*Math.max(0,mf))q=ml>1.6*mv||L.b>.2?.2:.45;else if(lento)q=.5}
 else if(p>.42){const den=ad&&sd===ad;m=den?'in':'ci';if(mf>.7*mv&&mf>1.5*Math.max(0,ml))q=.9;else if(ml>mv&&ml>1.5*Math.max(0,mf)&&!cv)q=.15;else if(ml>1.6*mv)q=.3;else q=den&&dv>(F?5:2.5)?.85:.55}
 else{const t=rl+rf,hl=W-(sd*l.d+wl/2),hf=W-(-sd*f.d+wf/2);let s=t<.3?.5:rl/t;if(hl<wf)s+=.15;else if(hl>wf+.7)s-=.15;if(hf<wl)s-=.15;else if(hf>wl+.7)s+=.15;q=1-clamp(s,0,1);/* el de adentro que se abre */n=ad&&-sd===ad?'an':'ci';m=ad&&sd===ad?'an':'ci'}
 // un auto cruzado ya no maneja: ni él ni quien se lo encuentra
 const yl=Math.abs(comYaw(l)),yf=Math.abs(comYaw(f));if(yl>.7)q=Math.min(q,.5);if(yf>.7)q=.5;
 // el que vuelve a la pista tiene que esperar que pase el que viene
 const vl=comFuera(l,1.3)&&Math.abs(l.d)<Math.abs(L.d)-.3,vf=comFuera(f,1.3)&&Math.abs(f.d)<Math.abs(G.d)-.3;if(vl!==vf&&!(vl?l:f).gol){if(vl){q=.1;n='re'}else{q=.9;m='re'}}
 const X=q>=.7?f:q<=.3?l:null;/* venía empujado por un tercero */let ca=null;if(X&&X.gol&&raceT-X.gol.t<1.2&&X.gol.de!==(X===l?f:l)){ca=X.gol.de;q=.5}
 const est=k=>{const r=Math.max(.05,Math.max(0,k.vf)/Math.max(8,k.vt[k.idx]));return{k,off:0,y:0,s:comS(k),dm:dmTotal(k),v:r,v0:r}};
 return{a:A,b:B,l,f,t:raceT,tu:raceT,h:0,q,p,m,n,ca,lap:l.lap,dv,dbg:{g,ml,mf,rl,rf,cv,fila,lento,vl,vf},X:[est(l),est(f)],S:karts.map(comS),ini:raceT<40&&l.lap<=1,agua:CLI.on&&CLI.ag>.12}}
function comTick(dt){if(!COM.on||state!=='race')return;if((COM.a+=dt)>=.1){COM.a=0;for(const k of karts)if(!k.dnf&&!k.pitPh)comMira(k)}
 for(let i=COM.I.length;i--;){const I=COM.I[i];for(const x of I.X){const k=x.k;if(k.off)x.off+=dt;x.y=Math.max(x.y,Math.abs(comYaw(k)));if(raceT-I.t<3&&!k.pitPh)x.v=Math.min(x.v,Math.max(0,k.vf)/Math.max(8,k.vt[k.idx]))}
  if(raceT-I.t>6){COM.I.splice(i,1);comFalla(I)}}}
// consecuencias para uno de los dos: 0 ninguna, 1 leve, 2 clara, 3 grave. Un lugar perdido cuenta solo si además perdió ritmo: si no, lo pasaron y ya
function comDano(I,x){const k=x.k,j=karts.indexOf(k),s0=I.S[j],s1=comS(k);let n=0;karts.forEach((o,i)=>{if(o!==k&&!o.dnf&&I.S[i]<s0&&comS(o)>s1&&!o.pitPh)n++});if(k.pitPh)n=0;
 const dm=dmTotal(k)-x.dm,sp=x.y>.9,off=x.off>.5,per=x.v<.72*x.v0;x.n=n;x.dd=dm;return k.dnf||sp&&n>3||dm>.55?3:sp||n&&(off||dm>.2)||n>1&&per?2:off||dm>.2||n&&per?1:0}
/* la decisión. Fórmulas: 10 s de base, 5 con atenuantes (golpe leve, pista mojada) o si la consecuencia fue leve; 20 s, como una pasada por boxes, si fue temerario.
   Karting: 5 y 10. En la primera vuelta, con todos juntos, solo se sanciona lo grave, como hacen los comisarios de verdad */
function comPena(I,n,F){const lev=I.h<(F?3:2.5);if(I.ini)return n===3&&I.h>=8?10:n===3&&I.h>=4||n===2&&I.h>=(F?7:5)?5:0;
 if(F)return n===1?lev?0:5:n===2?lev||I.agua?5:10:I.h>=12&&I.dv>8&&I.q>=.85?20:lev&&I.agua?5:10;return n===1?I.h<4?0:5:n===2?5:10}
function comFalla(I){const F=I.l.T.type==='f',C=I.q>=.7?I.f:I.q<=.3?I.l:null,V=C?C===I.l?I.f:I.l:null,xv=C?I.X.find(x=>x.k===V):null,n=C?comDano(I,xv):Math.max(comDano(I,I.X[0]),comDano(I,I.X[1]));
 if(I.h<(F?1.2:1.6)&&n<2)return;/* un roce */
 const s=C&&n?comPena(I,n,F):0;
 COM.L.push({t:I.t,lap:I.lap,C,V,a:I.a,b:I.b,s,n,h:I.h,q:I.q,p:I.p,m:C===I.f?I.m:I.n,ca:I.ca,dbg:I.dbg,ini:I.ini,X:I.X.map(x=>({k:x.k.short,n:x.n,off:+x.off.toFixed(1),y:+x.y.toFixed(2),v:+(x.v/x.v0).toFixed(2),dd:x.dd}))})}
