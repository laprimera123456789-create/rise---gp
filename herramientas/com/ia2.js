/* rivales que miran al costado. Reemplaza a aiInput de game.js.
   Antes cada rival veía solo al que tenía adelante, dentro de un cono: al que iba a la par se le tiraba encima en cada curva.
   Ahora cada uno mide el lugar que queda a sus costados y hace lo que pide el reglamento de conducta: el que va a la par tiene derecho a su carril,
   el que llega adelante a la curva elige la línea y el que no llegó levanta. Con el jugador ceden siempre que haya un pedazo de auto al lado. */
window.IA = Object.assign({ g: .45, gk: .22, c: 3, y: 2, fr: .72, esq: 1, vis: .3, zt: .42, pi: .65, ff: 1, mi: .9, zc: .08, kc: .03, vu: 2.4, vb: .4, fa: .5, rv: .88, rt: 6 }, window.IA || {});
const anDe2 = k => CATS[k.ci].car ? CATS[k.ci].car.Wd : 1.2, ejDe2 = k => CATS[k.ci].car ? CATS[k.ci].car.wb : 1.05;
window.aiInputN = function aiInput(k){
 if(k.pitPh){k.ai.vu=raceT;return pitInput(k)}
 const N=trk.N,v=Math.max(0,k.vf),a=k.ai,isF=trk.T.type==='f',lim=trk.W/2-1.3;
 if(rnd()<.003)a.tOff=(rnd()*2-1)*(isF?2.2:1.6);
 if(a.mP&&k.prog>=a.mP&&(Math.abs(trk.kl[k.idx])>(isF?.004:.012)||k.prog>a.mP+N*.3)){a.mP=0;if(state==='race'&&!VSC.on&&!k.pitReq&&!k.fin){a.mT=raceT;a.mD=1.2+rnd()*1.6;a.mK=.6+rnd()*.18;a.tOff=-Math.sign(trk.kl[k.idx]||1)*lim}}
 const fx=Math.sin(k.h),fz=Math.cos(k.h),j=(k.idx+Math.round(((isF?10:6)+v*.42)/trk.ds))%N,look=isF?22:9,side=isF?2.5:1.8,pass=isF?3.8:2.8,
  wb=ejDe2(k),an=anDe2(k),kM=Math.max(Math.abs(trk.kl[j]),Math.abs(trk.kl[(k.idx+Math.round(v*.9/trk.ds))%N])),cur=kM>(isF?.004:.012),zt=kM>(isF?IA.kc:IA.kc*2.4)?IA.zc:IA.zt;
 let block=0,nb=null,nal=isF?Math.max(look,v*1.6):look,nsd=0,oA=-99,oB=99,ced=Infinity,vie=0;
 if(k.off)a.vu=raceT;/* a.vu: cuándo estuvo afuera o en boxes por última vez */const len=IA.vu&&raceT>6&&(k.off||v<k.vt[k.idx]*(raceT-(a.vu??-99)<IA.rt?IA.rv:.62));// lento o volviendo a la pista: mira quién viene de atrás
 for(const o of karts){if(o===k)continue;const dx=o.x-k.x,dz=o.z-k.z,al=dx*fx+dz*fz;
  if(al<14&&al>-14&&dx*dx+dz*dz<220&&o.pitPh<2&&Math.abs((o.y||0)-(k.y||0))<2){const q=o.d-k.d,an2=(an+anDe2(o))/2,ov=(k.T.len+o.T.len)/2+.5,dv=o.vf-k.vf;
   // a la par: se superponen a lo largo (con lo que tardan en alcanzarse) y no están en fila
   if(al<ov+Math.max(0,-dv)*.35&&al>-ov-Math.max(0,dv)*.35&&Math.abs(q)>an2*.6&&!(cur&&al<-Math.max(zt,IA.mi)*wb&&o!==player)){
    const m=an2+(isF?IA.g:IA.gk),e=o.d+clamp(o.vx*trk.nx[o.idx]+o.vz*trk.nz[o.idx],-4,4)*.25;if(q>0)oB=Math.min(oB,e-m);else oA=Math.max(oA,e+m);
    if(cur&&al>zt*wb)ced=Math.min(ced,Math.max(3,o.vf-IA.c*(1-clamp((al-zt*wb)/ov,0,1)*.5)))}}
  if(len&&al<0&&al>-120&&!o.pitPh&&-al<(o.vf-v)*IA.vu&&o.vf>v+6&&Math.abs(o.d)<trk.W/2+1.5)vie=1;
  if(al<=0||al>=nal)continue;const sd=dx*fz-dz*fx;if(Math.abs(sd)<side){nb=o;nal=al;nsd=sd}}
 if(nb){const cv=v-Math.max(0,nb.vf),par=IA.esq&&cv>6&&nb.vf<nb.vt[nb.idx]*.55;
  if(nal<look||par){let s=k.d>nb.d?1:-1;if(par&&Math.abs(k.d-nb.d)<1.6)s=nb.d>0?-1:1;a.tOff=clamp(nb.d-trk.lo[j]+s*pass,-lim-trk.lo[j],lim-trk.lo[j])}
  if(nal<look&&cv>0&&nal<(isF?4:2)+cv*.55&&Math.abs(nsd)<side*.8)block=nal<(isF?6:3)?(cv>(isF?4:2.5)?3:2):1}
 a.off+=(a.tOff-a.off)*.02;
 const lm=lim*(1-clamp(Math.abs(trk.kl[j])*(isF?45:16),0,.55));let o=clamp(trk.lo[j]+clamp(a.off,-lm-trk.lo[j],lm-trk.lo[j]),-lim,lim);
 if(oA>-90||oB<90){const A=Math.max(-lim,oA),B=Math.min(lim,oB);if(A<=B)o=clamp(o,A,B);else{o=oA<-90?-lim:oB>90?lim:clamp((oA+oB)/2,-lim,lim);ced=Math.min(ced,Math.max(3,v-IA.y))}a.off=clamp(o-trk.lo[j],-2*lim,2*lim)}
 const cta=oA>-90||oB<90;if(IA.ff&&(cta||IA.fa)){const L=(isF?10:6)+v*.42,n=Math.round(L/trk.ds),K=trk.k,q=(K[k.idx]+K[(k.idx+(n>>1))%N]+K[j])/3;const e=clamp(L*q*(v*v/((isF?4.2:3.2)*latOf(k.st,v)*(k.vq??1))-L/2),-5,5)*(cta?IA.ff:IA.fa);o=e*q<0?clamp(o+e,-lim,lim):o+e}
 if(vie)o=Math.abs(k.d)>trk.W/2-IA.vb?Math.sign(k.d)*(trk.W/2-IA.vb):k.d;// se queda en su lugar (o en el borde) hasta que pasen
 const tx=trk.px[j]+trk.nx[j]*o,tz=trk.pz[j]+trk.nz[j]*o;
 let da=Math.atan2(tx-k.x,tz-k.z)-k.h;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
 const li=Math.round((isF?7:3)/trk.ds),mt=a.mT>0?(raceT-a.mT)/a.mD:2,vb=k.vt[(k.idx+li)%N],vt0=(mt>=1&&vb>=k.st.vmax*(VTOP-.001)?1e3:vb*a.skill)*(mt<1?1-(1-a.mK)*Math.sin(Math.PI*mt):1);
 let cap=Infinity;if(isF&&nb&&Math.abs(nsd)<side*.8){const gap=nal-(k.T.len+nb.T.len)/2,b2=Math.min(36,2*IA.fr*brkOf(k.st,v)*(k.vq??1));cap=Math.sqrt(Math.max(0,nb.vf)**2+b2*Math.max(0,gap-1.5));if(nb.ai&&!nb.pitPh)cap=Math.min(cap,nb.vt[(nb.idx+li)%N]*nb.ai.skill+Math.max(0,gap-3)*.6)}
 cap=Math.min(cap,Math.max(ced,IA.pi*vb*a.skill));
 const vt=Math.min(vt0,cap);
 return{steer:clamp(-da*(isF?2.8:2.4),-1,1),thr:block||v>cap-.3?0:v<vt-.4?1:v<vt?.5:0,brk:v>vt0+(isF?2.2:1.6)||block>2||v>cap+.6?1:block>1?.45:0}};
// al salir de boxes se queda del lado de la salida, sin pisar la línea blanca: a la trazada va recién cuando no viene nadie (aiInput)
window.pitOffN = function pitOff(k,i){const p=trk.pit,N=trk.N,ds=trk.ds,lane=p.s*p.ln;
 if(k.pitPh===1){if(k.pitI0!=null){const len=Math.max(1,(N-p.n-k.pitI0+N)%N),t=clamp((((i-k.pitI0)+N)%N)/len,0,1);return lerp(k.pitO0,lane,sstep(0,1,t))}let d=((i-(N-p.n-Math.round(150/ds)))%N+N)%N;if(d>N/2)d=0;return lerp(trk.lo[i],lane,sstep(0,1,clamp(d/Math.round(120/ds),0,1)))}
 if(k.pitPh===4&&i>=p.nf&&i<N-p.n)return lerp(lane,p.s*(trk.W/2-1.5),sstep(0,1,(i-p.nf)/p.ex/.867));
 return k.pitPh?lane:trk.lo[i]};
