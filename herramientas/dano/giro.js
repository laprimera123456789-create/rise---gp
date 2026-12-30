// giro.js CI : qué siente el que maneja. Volante fijo a tres velocidades: radio de giro, ángulo de la cola y si se cruza; y cuántos metros para frenar
const { boot } = require('../cuerpo/pit.js');const ci=+(process.argv[2]||7);
(async () => { const { b, p } = await boot({ w: 320, h: 180, azar: 1 });
  const r=await p.evaluate(async ci=>{window.__draw=0;SIM=true;startRace({mode:'race',ci,ti:TRI[CATS[ci].type==='kart'?'lonato':'monza'],laps:5,field:[]});SIM=false;state='race';const k=player,o=[],D=CATS[ci].type==='kart'?{sano:{},'rueda DI .35':{fl:.35},'rueda DI .7':{fl:.7},'rueda TI .7':{rl:.7},'sin trompa':{fl:.5}}:{sano:{},deriva:{a:1},'media izq':{a:2},'sin ala':{a:9},'flap torcido':{rw:.4},'sin flap':{rw:.8},'rueda DI .5':{fl:.5},'rueda TI .5':{rl:.5}};
    const V=CATS[ci].type==='kart'?[40,70,100]:[100,180,260].filter(v=>v/3.6<CATS[ci].st.vmax*.96);
    const cero=(v)=>{const i=300;k.idx=i;k.x=k.x0=trk.px[i];k.z=k.z0=trk.pz[i];k.h=k.h0=Math.atan2(trk.tx[i],trk.tz[i]);k.vf=v;k.vx=Math.sin(k.h)*v;k.vz=Math.cos(k.h)*v;k.steer=0;golpeCero(k);k.wy=0;k.off=k.gv=k.asf=false;k.tro=k.tv=null;k.d=0};
    const sa=S.set.assist;S.set.assist=false;
    for(const n in D){const e=D[n],q=[];k.dm={fw:0,rw:0,fl:0,fr:0,rl:0,rr:0};for(const x in e)if(x!=='a')k.dm[x]=e[x];k.ala=e.a||0;dmFx(k);
      for(const kmh of V){const v=kmh/3.6;for(const[st,br]of[[-.7,0],[-1,0],[-1,.6]]){cero(v);let w=0,m=0,mxo=0,tr=0;for(let t=0;t<1.6;t+=1/120){k.off=k.gv=k.asf=false;const h0=Math.atan2(k.vx,k.vz);stepKart(k,1/120,{steer:st,thr:br?0:.6,brk:br});if(k.tro){tr=t;break}let d=Math.atan2(k.vx,k.vz)-h0;d=chqW(d);if(t>.6&&t<1.1){w+=d;m+=1/120}mxo=Math.max(mxo,Math.abs(k.yO||0))}
        q.push((br?'f':st===-1?'T':'7')+(tr?'TROMPO '+tr.toFixed(1)+'s':(k.vf*3.6).toFixed(0)+'k R'+(Math.abs(Math.hypot(k.vx,k.vz)/(w/m))).toFixed(0)+' cola'+(mxo*57.3).toFixed(0)+'°'))}}
      // frenada a fondo desde la más alta y corrimiento en recta con el volante suelto
      cero(V[V.length-1]/3.6);let s=0,x0=k.x,z0=k.z;while(k.vf>V[0]/3.6*.8&&s<600){k.off=k.gv=k.asf=false;stepKart(k,1/120,{steer:0,thr:0,brk:1});s+=k.vf/120}
      cero(V[1]/3.6);const h=k.h;for(let t=0;t<1;t+=1/120){k.off=k.gv=k.asf=false;stepKart(k,1/120,{steer:0,thr:.6,brk:0})}
      o.push(n.padEnd(13)+q.join(' | ')+' || freno '+s.toFixed(0)+' m, en 1 s se corre '+(chqW(k.h-h)*57.3).toFixed(1)+'°')}
    S.set.assist=sa;state='menu';return['velocidades '+V.join('/')+' km/h; 7 = volante al 70 %, T = a fondo, f = a fondo frenando'].concat(o)},ci);
  console.log(r.join('\n'));console.log('ERR',p.errs.length,p.errs.slice(0,2).join(' ').slice(0,300));await b.close()})().catch(e=>{console.log('F',e.message.slice(0,700));process.exit(1)});
