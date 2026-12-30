// choque múltiple a propósito: cuando pasan por la estación I, N autos hacen un trompo. ¿Cuánto tarda en destaparse? node pila.js "pista:ci:I:N:semilla ..."
const { boot } = require('../cuerpo/pit.js');
(async () => { const { b, p } = await boot({ w: 480, h: 270, azar: 1 });
  for(const q of process.argv[2].split(' ')){const r=await p.evaluate(([pi,ci,I,NN,se])=>{window.__draw=0;S.tut=1;__seed(+se);let hechos=0,t0=0,out=[],nx=0,fin=0,mx=0,res=0,gh=0;const N0=+NN;
    const re=rescue;rescue=function(k){if(!k.fin)res++;re(k)};const r0=raceTick;raceTick=function(dt){r0(dt);
      if(raceT>30)for(const k of karts){if(hechos>=N0||k.__p||k===player)continue;const f=((k.idx-+I)%trk.N+trk.N)%trk.N;if(f<6&&k.vf>7){k.__p=1;hechos++;if(!t0)t0=raceT;k.wz=(hechos%2?1:-1)*3.8;k.yO=(hechos%2?1:-1)*.35;troVa(k)}}
      if(t0&&raceT>=nx){nx=raceT+2;const q=karts.filter(k=>!k.fin&&!k.dnf&&!k.pitPh&&Math.abs(k.vf)<2);mx=Math.max(mx,q.length);if(q.length>1)fin=raceT-t0;gh+=karts.filter(k=>k.ghost>0).length;if(out.length<60)out.push(q.length)}};
    const o=__apex.sim(typeTracks(CATS[+ci].type)[+pi],+ci,1,.95,3);raceTick=r0;rescue=re;return{t:o.track,c:o.cat,hechos,fin:+fin.toFixed(0),mx,res,gh,out:out.slice(0,45).join(' ')}},q.split(':')).catch(e=>({e:e.message.slice(0,200)}));
    console.log(q,JSON.stringify(r))}
  console.log('ERR', p.errs.length, p.errs.slice(0, 2).join(' ').slice(0, 300)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 500)); process.exit(1) });
