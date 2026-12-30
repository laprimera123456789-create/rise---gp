// rompe.js CI "kmh,kmh" horm|riel|goma [angulos] ['[["nombre","js que cambia constantes"],…]'] : el choque del juego contra un muro recto, medido igual que la referencia (refe.js)
const { boot } = require('../cuerpo/pit.js');const { choque, F1, K1 } = require('./refe.js');const ci=+(process.argv[2]||7),Vs=(process.argv[3]||'120,250').split(',').map(Number),br=process.argv[4]||'horm',An=(process.argv[5]||'8,15,25,45,70').split(',').map(Number),Pr=JSON.parse(process.argv[6]||'[["juego",""]]');
(async () => { const { b, p } = await boot({ w: 320, h: 180, azar: 1 });
  const r=await p.evaluate(([ci,Vs,br,An,Pr])=>{window.__draw=0;SIM=true;startRace({mode:'race',ci,ti:TRI[CATS[ci].type==='kart'?'lonato':'monza'],laps:5,field:[]});state='race';const k=player,N=trk.N,R={};
    for(let i=0;i<N;i++){trk.px[i]=i*trk.ds;trk.pz[i]=0;trk.tx[i]=1;trk.tz[i]=0;trk.nx[i]=0;trk.nz[i]=1;trk.kl[i]=0;trk.k[i]=0;if(trk.lx){trk.lx[i]=i*trk.ds;trk.lz[i]=0}trk.lo[i]=0;trk.wr[0][i]=trk.wr[1][i]=12;if(trk.H)trk.H[i]=0;if(trk.HB)trk.HB[i]=0;if(trk.SL)trk.SL[i]=0;if(trk.tcu){trk.tcu[0][i]=trk.tcu[1][i]=br==='goma'?1:0}}
    trk.pit=null;trk.posts=[];RC.pit=null;trk.T=Object.assign({},trk.T,{urb:br==='horm',riel:br==='riel'});let fr=0;aiInput=()=>({steer:0,thr:0,brk:fr});k.ai={off:0,tOff:0,skill:1};trk.W=60;
    const hl=k.T.len/2,hw=k.T.width/2;
    for(const[nm,js]of Pr){if(js)(0,eval)(js);const o=R[nm]={};for(const V of Vs)for(const A of An){const th=A*Math.PI/180,v=V/3.6;dmReset(k);k.fin=k.dnf=false;k.tro=k.tv=null;k.ghost=0;k.stk=0;k.idx=300;k.lap=1;k.h=k.h0=Math.PI/2-th;
      const ex=hl*Math.sin(th)+hw*Math.cos(th);k.x=k.x0=trk.px[300];k.z=k.z0=12-ex-.02;k.d=k.z;k.vf=v;k.vx=Math.sin(k.h)*v;k.vz=Math.cos(k.h)*v;k.steer=0;k.wy=0;golpeCero(k);k.slT=0;k.off=k.gv=k.asf=false;fr=0;
      const mk=[.15,.3,.6,1,2],q={};let n=0,wm=0,fin=null;RC.dmg=true;const x0=k.x;
      for(let t=0;t<5;t+=1/120){fr=t>.3?1:0;physicsStep(1/120);k.off=k.gv=k.asf=false;const s=Math.hypot(k.vx,k.vz),hb=k.h+(k.yO||0),psi=(Math.PI/2-hb)*-57.3;wm=Math.max(wm,Math.abs((k.wz||0)+(k.tro?0:k.wy||0)));
        if(n<mk.length&&t>=mk[n]-1e-6){q[mk[n]]={v:s/v,a:Math.atan2(-k.vz,k.vx)*57.3,w:(k.wz||0)+(k.tro?0:k.wy||0),psi,n:12-k.z,tr:!!k.tro};n++}
        if(s<.5&&t>.4){fin={psi,s:k.x-x0,n:12-k.z,t};break}}
      q.dm=Object.assign({},k.dm);q.ala=k.ala||0;q.dnf=!!k.dnf;q.V=k.dmV;o[V+','+A]=q}}
    SIM=false;state='menu';return R},[ci,Vs,br,An,Pr]);
  const C=ci<3?K1:F1,AL=['nada','punta izq','medio izq','punta der','2 puntas','1/2 izq+punta der','medio der','punta izq+1/2 der','2 medios','SIN ALERÓN','SIN TROMPA'],PZ=['punta','medio','cono','ruedaD','ruedaD','piso','pontón','ruedaT','ruedaT','flap','flap'];
  for(const V of Vs)for(const A of An){const Rf=choque(C,V,A,br);for(const n in r){const q=r[n][V+','+A],d=q.dm,g=x=>(x||0).toFixed(2);console.log(`${V}/${A}`.padEnd(7),(ci<3?`trompa ${g(d.fw)}`:AL[q.ala]).padEnd(18),'cola',g(d.rw),'| ruedas DI',g(d.fl),'DD',g(d.fr),'TI',g(d.rl),'TD',g(d.rr),q.dnf?'ABANDONA':'        ','| referencia:',[...new Set(Rf.rot.map(i=>ci<3?i:PZ[i]))].join('+')||'nada','· golpe',Rf.pk.toFixed(0)+' g')}}
  console.log('ERR',p.errs.length,p.errs.slice(0,2).join(' ').slice(0,300));await b.close()})().catch(e=>{console.log('F',e.message.slice(0,700));process.exit(1)});
