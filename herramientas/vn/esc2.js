const F = [[13, 1.3], [27, -1.1], [41, .6]], K = [[0, .25, 1.62, -5.6, .05, 1.15, 9, 62], [57, .25, 1.62, -5.6, .05, 1.15, 9, 62]];
const o = require('./escenas.js');
Object.assign(o, {
  z_dia: { t: 'montreal', tod: 1, f: .74, v: 270, n: 1, pre: 24, form: F, K }, z_llu: { sinLente: 1, t: 'spa', tod: 1, ag: 1, ll: .9, f: .15, v: 250, n: 1, pre: 60, form: F, K },
  z_noc: { sinLente: 1, t: 'singapur', tod: 3, ag: 1, ll: .5, f: .155, v: 205, n: 1, pre: 60, form: F, K }, z_atar: { t: 'monza', tod: 2, f: .6, v: 280, n: 1, pre: 24, form: F, K },
  z_bos: { t: 'monza', tod: 0, f: .35, v: 260, n: 1, pre: 24, form: F, K }, z_juego: { t: 'montmelo', tod: 1, f: .02, v: 270, n: 1, pre: 24, gcam: 1, form: F } });
module.exports = o;
const v = (a, extra) => Object.assign({}, o[a], extra);
o.y_llu = v('z_llu', { cada: "ENS.una(()=>{CLI.cla=[1.2,1.25,1.1,1];CLI.br=520;ENS.huellas({n:60,linea:.12})})" });
o.y_dia = v('z_dia', { cada: "ENS.una(()=>{ENS.huellas();ENS.pasto()})" });
o.z_yas = { t: 'abudhabi', tod: 3, f: .70, v: 240, n: 1, pre: 24, form: F, K, log: "Object.keys(trk).map(k=>{const v=trk[k];return k+(v&&v.length!==undefined&&typeof v!=='string'?'['+v.length+(typeof v[0]==='number'?':'+(+v[0]).toFixed(2):'')+']':typeof v==='number'?'='+(+v).toFixed(2):'')}).join(' ')" };
o.x_llu = v('z_llu', { cada: "ENS.una(()=>{CLI.cla=[1.45,1.5,1.2,1];ENS.niebla(4,190)})" });
o.x_dia = v('z_dia', { cada: "ENS.una(()=>{ENS.piso(.095);ENS.huellas({n:190,linea:.34});ENS.pasto(.5,.95);ENS.bruma(60,1500,0xc9d6e2)})" });
o.x_yas = v('z_yas', { log: "JSON.stringify([trk.wr[0].slice(0,4),trk.wr[1].slice(0,4),R.info.render.calls,R.info.render.triangles,ENS.tri])", cada: "ENS.una(()=>{ENS.leds();ENS.haces();ENS.cieloN(1.2,1.3,2.1);ENS.huellas({n:150,linea:.3})})" });
o.w_llu = v('z_llu', { curva: [.22, 1.05, [.94, .98, 1.06], [1.02, 1, .98]], cada: "ENS.una(()=>{CLI.cla=[1.45,1.6,1.2,1];ENS.niebla(6,230,.84)})" });
o.w_yas = v('z_yas', { curva: [.55, 1.14, [.86, .95, 1.16], [1.07, 1, .92]], cada: "ENS.una(()=>{ENS.leds();ENS.haces(.12,17);ENS.nubesN(.8,0x2a2f52);ENS.huellas({n:150,linea:.34})})" });
o.w_atar = v('z_atar', { curva: [.25, 1.06, [.93, .98, 1.08], [1.06, 1, .93]], cada: "ENS.una(()=>{ENS.piso(.08);ENS.huellas({n:190,linea:.34});ENS.pasto(.45,.95);ENS.bruma(70,1300,0xe8cfa8)})" });
o.c_dia = Object.assign({}, o.x_dia, { log: 'ENS.costo()' }); o.c_yas = Object.assign({}, o.w_yas, { log: 'ENS.costo()' });
