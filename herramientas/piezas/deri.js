// dónde está la chapa vertical de la punta del alerón en cada monoplaza
const { boot } = require('../cuerpo/pit.js');
(async () => { const { b, p } = await boot({ w: 320, h: 180, azar: 1 });
  for (const ci of [3,4,5,6,7]) { await p.evaluate(ci=>{SIM=false;startRace({mode:'race',ci,ti:TRI.monza,laps:2,field:[]})},ci);await p.waitForFunction(ci=>karts.length&&karts[0].ci===ci&&state==='countdown'&&player.m.T.nose&&Object.keys(player.m.T.nose).length>0,ci,{timeout:60000});
    const r=await p.evaluate(()=>{const T=player.m.T,o=[];let xm=0;const Q={};for(const k in T.nose){Q[k]=pzLee(T.nose[k]);for(const v of Q[k].V)xm=Math.max(xm,Math.abs(v[Q[k].o]))}
      for(const k in Q)for(const c of pzGrupos(Q[k])){const x0=Math.min(Math.abs(c.b[0]),Math.abs(c.b[1])),x1=Math.max(Math.abs(c.b[0]),Math.abs(c.b[1]));if(c.b[0]*c.b[1]<0||x1<xm*.5)continue;o.push([k,c.b[0]>0?'I':'D',c.t.length,'x',+(x0/xm).toFixed(2),+(x1/xm).toFixed(2),'y',+c.b[2].toFixed(2),+c.b[3].toFixed(2),'z',+c.b[4].toFixed(2),+c.b[5].toFixed(2)].join(' '))}
      // reparto de la altura por franja de x: dónde se levanta la chapa
      const h=new Array(25).fill(0);for(const k in Q){const q=Q[k];for(const v of q.V){const i=Math.min(24,Math.abs(v[q.o])/xm*25|0);h[i]=Math.max(h[i],v[q.o+1])}}
      return{xm:+xm.toFixed(3),an:T.width,h:h.map(x=>+x.toFixed(2)).join(' '),o:o.filter(s=>s.includes(' I ')).slice(0,14)}});
    console.log('ci',ci,r.xm,'ancho',r.an,'\n alto por franja:',r.h,'\n  '+r.o.join('\n  '))}
  console.log('ERR',p.errs.length,p.errs.slice(0,2).join(' ').slice(0,300));await b.close()})().catch(e=>{console.log('F',e.message.slice(0,700));process.exit(1)});
