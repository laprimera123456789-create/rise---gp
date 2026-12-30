// cuánto tarda cortar los modelos y cuánto pesa: node costo.js
const { boot, race } = require('../cuerpo/pit.js');
(async () => { const { b, p } = await boot({ w: 640, h: 300, azar: 1 });
 for(const ci of [7,5,3,2,0]){await race(p,{q:2,ti:0,ci,cfg:{tod:1,laps:5}});
 console.log(ci,JSON.stringify(await p.evaluate(()=>{__draw=0;const o={n:karts.length};for(const [q,T] of [['jug',player.m.T],['riv',karts.find(k=>k!==player).m.T]]){delete T._pz;const t=performance.now();const Z=pzaArma(T);o[q]=+(performance.now()-t).toFixed(1);let b=0;const V=new Set();const w=x=>{if(!x||typeof x!=='object')return;if(x.isBufferGeometry){for(const a of [...Object.values(x.attributes),x.index])if(a&&!V.has(a.array)){V.add(a.array);b+=a.array.byteLength}return}for(const y of Object.values(x))w(y)};w(Z);o[q+'kB']=Math.round(b/1024)}return o})))}
 console.log('ERR',p.errs.length,p.errs.slice(0,2).join(' ').slice(0,400));await b.close()})().catch(e=>{console.log('F',e.message.slice(0,500));process.exit(1)});
