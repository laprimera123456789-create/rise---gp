const { boot, race, lock } = require('../cuerpo/pit.js');
(async () => { const { b, p } = await boot({ w: 640, h: 360, azar: 1 }); await race(p,{q:3,ti:0,ci:2,cfg:{tod:1,clima:0,laps:5}});
 console.log(await p.evaluate(()=>{state='race';const A=player,N=trk.N;let ic=0,r=[];for(let i=0;i<N;i++){const a=Math.abs(trk.kl[i]);if(a>.02&&a<.05&&Math.abs(trk.kl[(i+20)%N])>.015){ic=i;break}}
  return JSON.stringify({ic,vt:typeof A.vt,vtl:A.vt&&A.vt.length,vi:A.vt&&A.vt[ic],kl:trk.kl[ic],lo:trk.lo[ic],W:A.T.width,L:A.T.len,anc:A.anc,vf:A.vf,x:A.x})}));
 console.log('ERR',p.errs.length,p.errs.slice(0,2).join(' ').slice(0,300));await b.close()})().catch(e=>{console.log('F',e.message.slice(0,500));process.exit(1)});
