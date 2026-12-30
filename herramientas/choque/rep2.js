// exactitud de la repetición contra lo que pasó de verdad, y que al salir todo vuelva a su lugar. node rep2.js TI CI
const { boot, race } = require('../cuerpo/pit.js');const [ti='4',ci='7']=process.argv.slice(2);
(async () => { const { b, p } = await boot({ w: 640, h: 360, azar: 1 });
  await race(p,{q:3,ti:+ti,ci:+ci,cfg:{tod:1,clima:0,laps:2}});
  const r=await p.evaluate(()=>{state='race';AUTOP=true;window.__draw=0;const V=new Map(),n=karts.length;
    // verdad: posición de todos a 60 Hz desde el comienzo, con tres choques forzados
    let g=0;const cor=s=>{for(let i=0;i<s*60;i++){raceTick(1/60);V.set(Math.round(raceT*60),karts.map(k=>[k.x,k.z,k.h+(k.yO||0),k.vf,k.tro?1:0,k.pitPh?1:0]))}};
    cor(15);const riv=karts.filter(k=>k!==player&&!k.dnf);for(let j=0;j<4;j++){const A=riv[j*3+1],B=riv.find(k=>k!==A&&!k.dnf&&Math.hypot(k.x-A.x,k.z-A.z)>40);if(A&&!A.dnf){const s=j%2?1:-1;A.wz=s*4.5;A.vx+=trk.nx[A.idx]*s*5;A.vz+=trk.nz[A.idx]*s*5}cor(6)}cor(10);
    const S0=karts.map(k=>({x:k.x,z:k.z,h:k.h,vx:k.vx,vz:k.vz,vf:k.vf,prog:k.prog,idx:k.idx,lap:k.lap,slT:k.slT,yO:k.yO,tro:k.tro,dm:k.dm,wy:k.wy,aX:k.aX,qY:k.qY,sY:k.sY}));
    const st=state;state='results';repStart();const E=[],T=[];let ang=[];const t0=REP.ts[0],t1=repEnd();
    for(let t=t0+1;t<t1-1;t+=1/60){REP.t=t;repApply(1/60,false);const v=V.get(Math.round(t*60));if(!v)continue;const tv=Math.round(t*60)/60;karts.forEach((k,i)=>{const w=v[i];if(w[5])return;const e=Math.hypot(k.x-k.vx*(t-tv)-w[0],k.z-k.vz*(t-tv)-w[1]);E.push(e);if(w[4])T.push(e);let a=Math.abs(k.h-w[2])%(2*Math.PI);if(a>Math.PI)a=2*Math.PI-a;if(w[4])ang.push(a*57.3)})}
    const q=(a,x)=>{a=a.slice().sort((m,n)=>m-n);return a.length?+a[Math.min(a.length-1,Math.floor(a.length*x))].toFixed(3):null};
    repExit();const dif=[];karts.forEach((k,i)=>{for(const c in S0[i])if(k[c]!==S0[i][c]&&!(c==='dm'))dif.push(i+c);if(k.dm!==S0[i].dm)dif.push(i+'dm')});
    return{n:E.length,med:q(E,.5),p95:q(E,.95),p999:q(E,.999),max:q(E,1),trompo:[T.length,q(T,.5),q(T,.95),q(T,1)],angT:[q(ang,.5),q(ang,.95),q(ang,1)],dif:dif.slice(0,8),state,mem:(REP.n||REP.ts.length)}});
  console.log(ti,ci,JSON.stringify(r));console.log('ERR', p.errs.length, p.errs.slice(0, 3).join(' | ').slice(0, 700)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 900)); process.exit(1) });
