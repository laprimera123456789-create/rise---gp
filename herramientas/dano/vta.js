// vta.js "pista:ci ..." SALIDA : cuánto pierde por vuelta un auto solo con cada daño (piloto automático). Pistas por id
const { boot } = require('../cuerpo/pit.js');const fs=require('fs');
const D={sano:{},deriva:{a:1},puntaIzq:{a:2},puntaDer:{a:6},sinAla:{a:9},sinTrompa:{a:10},flapTras:{rw:.4},sinFlap:{rw:.8},ruedaDI:{fl:.35},ruedaTI:{rl:.35},ruedaDI2:{fl:.7}};
(async () => { const { b, p } = await boot({ w: 480, h: 270, azar: 1 });let out='';
  for (const q of process.argv[2].split(' ')) { const [id,ci]=q.split(':');
    const r = await p.evaluate(([id,ci,D]) => { window.__draw=0;S.tut=1;const ti=TRI[id],o=[];
      for(const n in D){const dd=D[n];SIM=true;try{__seed&&__seed(7);startRace({mode:'race',ci:+ci,ti,laps:4,field:[]});state='race';raceT=0;player.ai={off:0,tOff:0,skill:.97};let t=0,af=0,vm=0,tr=0,mx=0,ch=0;const L=[];let bl=player.best,lp=player.lap;
        const t0=troVa;troVa=function(k){const y=k.tro;t0(k);if(k.tro&&!y)tr++};
        const pon=()=>{const d=dmOf(player);for(const x in d)d[x]=0;for(const x in dd)if(x!=='a')d[x]=dd[x];player.ala=dd.a||0;dmFx(player)};pon();
        const h0=dmHit;dmHit=function(){ch++};
        while(!player.fin&&t<700){pon();raceTick(1/60);t+=1/60;if(player.off&&!player.asf)af+=1/60;vm=Math.max(vm,player.vf);mx=Math.max(mx,Math.abs(player.d));if(state==='done')state='race'}
        troVa=t0;dmHit=h0;o.push([n,+player.best.toFixed(2),+(player.ft||t).toFixed(1),+(vm*3.6).toFixed(0),+af.toFixed(1),tr,ch,+dmPier(player).toFixed(2)])}finally{SIM=false;state='menu'}}
      return o},[id,ci,D]);
    const s=r[0][1];out+=`${id} ci${ci}\n`+r.map(x=>`  ${x[0].padEnd(10)} vuelta ${x[1].toFixed(2)} (${x[1]>=s?'+':''}${(x[1]-s).toFixed(2)})  4 vueltas ${x[2]}  punta ${x[3]}  afuera ${x[4]} s  trompos ${x[5]}  golpes ${x[6]}  calculado +${x[7]}`).join('\n')+'\n';fs.writeFileSync('st/'+process.argv[3]+'.txt',out)}
  console.log(out+'ERR', p.errs.length, p.errs.slice(0, 2).join(' ').slice(0, 400)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 700)); process.exit(1) });
