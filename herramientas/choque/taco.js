// embotellamientos: cada 10 s, cuántos autos van a menos de 3 m/s y dónde. node taco.js PISTA CI VUELTAS DIF SEMILLA
const { boot } = require('../cuerpo/pit.js');const a=process.argv.slice(2);
(async () => { const { b, p } = await boot({ w: 480, h: 270, azar: 1 });
  const r = await p.evaluate(([pi,ci,lp,df,se]) => { window.__draw=0;S.tut=1;if(window.__seed)__seed(+se||1);const out=[],pare=[];let nx=0,trs=[];
    const t0=troVa;troVa=function(k){const y=k.tro;t0(k);if(k.tro&&!y)trs.push(`t${raceT.toFixed(0)} ${k.short} i${k.idx}`)};
    const r0=raceTick;raceTick=function(dt){r0(dt);if(raceT>=nx){nx+=10;const q=karts.filter(k=>!k.fin&&!k.dnf&&!k.pitPh&&Math.abs(k.vf)<3);if(q.length>1&&raceT>8&&out.length<40)out.push(`t${raceT.toFixed(0)}: ${q.length} parados: `+q.slice(0,7).map(k=>`${k.short} i${k.idx} d${k.d.toFixed(1)} v${k.vf.toFixed(1)} ${k.tro?'T':k.tv?'V'+k.tv.t.toFixed(0):''} giro${Math.round(comYaw(k)*57)}${k.off?' off':''}${k.pitReq?' pit':''} dm${dmTotal(k).toFixed(1)} g${(k.ghost||0).toFixed(1)}`).join(' | '))}};
    const o=__apex.sim(typeTracks(CATS[+ci].type)[+pi],+ci,+df,.95,+lp);return{o,out,trs,ag:CLI.ag} },a);
  console.log(JSON.stringify(r.o).slice(0,200));console.log(r.trs.join(', '));console.log(r.out.join('\n'));
  console.log('ERR', p.errs.length, p.errs.slice(0, 2).join(' ').slice(0, 400)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 700)); process.exit(1) });
