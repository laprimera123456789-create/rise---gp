// de qué piezas sueltas está hecha cada trompa (o carenado) y dónde están: node partes.js CI [grupo]
const { boot, race } = require('../cuerpo/pit.js');
(async () => { const { b, p } = await boot({ w: 480, h: 270 });
  for (const ci of process.argv[2].split(',').map(Number)) { await race(p, { q: 1, ti: 0, ci, cfg: { laps: 3 } });
  const r = await p.evaluate(g => { const T = player.T, o = [`${CATS[player.ci].id} claves: ${Object.keys(T).join(' ')}`];
    const sum = s => Object.entries(s || {}).map(([k, a]) => `${k}:${((a.index ? a.index.count : a.attributes.position.count) / 3) | 0}`).join(' ');
    for (const k of ['stat', 'nose', 'flap']) if (T[k]) o.push(`  ${k} -> ${sum(T[k])}`);
    const src = T[g] || T.nose; if (!src) return o;
    for (const k in src) { const a = src[k], P = a.attributes.position, n = P.count, I = a.index ? a.index.array : null, m = I ? I.length : n, par = new Int32Array(n), mp = new Map(), rt = new Int32Array(n);
      for (let i = 0; i < n; i++) { const q = `${Math.round(P.getX(i) * 2000)},${Math.round(P.getY(i) * 2000)},${Math.round(P.getZ(i) * 2000)}`; if (!mp.has(q)) mp.set(q, i); rt[i] = mp.get(q); par[i] = i }
      const f = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x };
      for (let i = 0; i < m; i += 3) { const A = f(rt[I ? I[i] : i]), B = f(rt[I ? I[i + 1] : i + 1]), C = f(rt[I ? I[i + 2] : i + 2]); par[B] = A; par[f(C)] = f(A) }
      const H = new Map(); for (let i = 0; i < m; i += 3) { const id = f(rt[I ? I[i] : i]); let h = H.get(id); if (!h) H.set(id, h = { n: 0, a: [9, 9, 9], b: [-9, -9, -9] }); h.n++; for (let j = 0; j < 3; j++) { const v = I ? I[i + j] : i + j, q = [P.getX(v), P.getY(v), P.getZ(v)]; for (let c = 0; c < 3; c++) { h.a[c] = Math.min(h.a[c], q[c]); h.b[c] = Math.max(h.b[c], q[c]) } } }
      const L = [...H.values()].sort((x, y) => y.n - x.n); o.push(`  [${k}] ${L.length} piezas`); for (const h of L.slice(0, 14)) o.push(`    ${h.n} tri x ${h.a[0].toFixed(2)}..${h.b[0].toFixed(2)} y ${h.a[1].toFixed(2)}..${h.b[1].toFixed(2)} z ${h.a[2].toFixed(2)}..${h.b[2].toFixed(2)}`) }
    return o }, process.argv[3] || 'nose'); console.log(r.join('\n')) }
  console.log('ERR', p.errs.length, p.errs.slice(0, 2).join(' ').slice(0, 300)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 500)); process.exit(1) });
