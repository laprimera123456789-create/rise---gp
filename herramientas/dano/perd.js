// perd.js : segundos por vuelta que se pierden según qué parte de la carga aerodinámica se va (perfil de velocidad, sin simular)
const { boot } = require('../cuerpo/pit.js');
(async () => { const { b, p } = await boot({ w: 320, h: 180, azar: 1 });
  const r = await p.evaluate(() => { window.__draw=0;const o=[];const vta=(st)=>{trk.vtc={};const v=Float32Array.from(vtFor(st,.8)),N=trk.N,ds=trk.ds;for(let q=0;q<2;q++)for(let i=0;i<N;i++){const j=(i+1)%N,a=accOf(st,v[i],st.vmax);v[j]=Math.min(v[j],Math.sqrt(v[i]*v[i]+2*a*ds))}let t=0;for(let i=0;i<N;i++)t+=ds/v[i];trk.vtc={};return t};
    for(const [id,ci] of [['monza',7],['silverstone',7],['spa',7],['monaco',7],['silverstone',5],['silverstone',3],['monaco',5]]){SIM=true;startRace({mode:'race',ci,ti:TRI[id],laps:2,field:[]});SIM=false;const q=rqDe(trk.ti,ci),s=stQ(player.st,q),t0=vta(s),L=[];
      for(const [n,a,br,vm] of [['deriva',.05,.02,1],['media',.35,.14,1],['entera',.70,.28,1],['flap',.30,.10,1.035],['susp',0,0,1]]){const m=n==='susp'?.9:1,x=Object.assign({},s,{lat:s.lat*m,df:s.df*(1-a)*m,brk:s.brk*m,vmax:s.vmax*vm});L.push(n+' +'+(vta(x)-t0).toFixed(2))}
      o.push(`${id} ci${ci} ${t0.toFixed(1)}: `+L.join('  '))}state='menu';return o});
  console.log(r.join('\n'));console.log('ERR',p.errs.length,p.errs.slice(0,2).join(' ').slice(0,300));await b.close()})().catch(e=>{console.log('F',e.message.slice(0,700));process.exit(1)});
