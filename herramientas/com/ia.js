// borrador: rivales que miran al costado. Parte de aiInput del juego y cambia tres cosas:
// el lugar a lo ancho respeta al que va al lado, el que no llegó a ponerse a la par levanta antes de la curva y el que queda sin lugar cede
(() => { let s = aiInput.toString(); const cam = (a, b) => { if (s.split(a).length !== 2) throw new Error('no encontré: ' + a.slice(0, 60)); s = s.replace(a, b) };
  cam("let block=0,nb=null,nal=isF?Math.max(look,v*1.6):look,nsd=0;for(const o of karts){if(o===k)continue;const dx=o.x-k.x,dz=o.z-k.z,al=dx*fx+dz*fz;if(al<=0||al>=nal)continue;const sd=dx*fz-dz*fx;",
    "let block=0,nb=null,nal=isF?Math.max(look,v*1.6):look,nsd=0,oA=-99,oB=99,ced=Infinity;const wb=isF?CATS[k.ci].car.wb:1.05,an=isF?CATS[k.ci].car.Wd:1.2,cur=Math.max(Math.abs(trk.kl[j]),Math.abs(trk.kl[(k.idx+Math.round(v*.9/trk.ds))%N]))>(isF?.004:.012);for(const o of karts){if(o===k)continue;const dx=o.x-k.x,dz=o.z-k.z,al=dx*fx+dz*fz;if(al>-14&&al<14)LADO(o,al);if(al<=0||al>=nal)continue;const sd=dx*fz-dz*fx;");
  cam("a.off+=(a.tOff-a.off)*.02;", "a.off+=(a.tOff-a.off)*IA.r;");
  cam("o=clamp(trk.lo[j]+clamp(a.off,-lm-trk.lo[j],lm-trk.lo[j]),-lim,lim),tx=", "o=OBJ(clamp(trk.lo[j]+clamp(a.off,-lm-trk.lo[j],lm-trk.lo[j]),-lim,lim)),tx=");
  cam("const vt=Math.min(vt0,cap);", "cap=Math.min(cap,ced);const vt=Math.min(vt0,cap);");
  // funciones internas (van al principio, cierran sobre las variables de cada llamada)
  s = s.replace("let block=0,nb=null", `const LADO=(o,al)=>{if(o.dnf&&Math.abs(o.d)>trk.W/2||o.pitPh>1||Math.abs(o.d-k.d)>7||Math.abs((o.y||0)-(k.y||0))>2)return;const q=o.d-k.d,an2=(an+(isF?CATS[o.ci].car.Wd:1.2))/2,ov=(k.T.len+o.T.len)/2,dv=o.vf-k.vf;
   if(al>ov+.5+Math.max(0,-dv)*.35||al<-ov-.5-Math.max(0,dv)*.35)return;if(Math.abs(q)<an2*.6)return;/* en fila: lo resuelve la distancia */
   const mio=al<-.42*wb&&o!==player;/* va adelante: en la curva la línea es suya */if(mio&&cur)return;
   const vd=o.vx*trk.nx[o.idx]+o.vz*trk.nz[o.idx],e=o.d+clamp(vd,-4,4)*.25,m=an2+(isF?IA.g:IA.gk);if(q>0)oB=Math.min(oB,e-m);else oA=Math.max(oA,e+m);
   if(cur&&al>.42*wb)ced=Math.min(ced,Math.max(3,o.vf-IA.c*(1-clamp((al-.42*wb)/ov,0,1)*.5)))},
   OBJ=o=>{if(oA<-90&&oB>90)return o;const A=Math.max(-lim,oA),B=Math.min(lim,oB);let r;if(A<=B)r=clamp(o,A,B);else{r=oA<-90?-lim:oB>90?lim:(oA+oB)/2;ced=Math.min(ced,Math.max(3,v-IA.y))}a.off=clamp(r-trk.lo[j],-2*lim,2*lim);return r};let block=0,nb=null`);
  s = s.replace("let cap=Infinity;", "let cap=Infinity;"); window.IA = { r: .02, g: .5, gk: .2, c: 1.5, y: 2.5 }; window.aiInput0 = aiInput; (0, eval)('window.aiInput=' + s) })();
