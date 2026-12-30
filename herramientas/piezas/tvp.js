// parada completa en tiempo virtual: node tv.js prefijo ci q t1,t2,... [dmg] ["a,b,h;la,lb,lh;fov"]   tiempos en s desde que frena (negativo: llegando)
const { boot, race, toPit, lock, shot } = require('../cuerpo/pit.js');
(async () => { const [,, pre, ci = '7', q = '0', ts = '-.5,.2,.6,1,1.5,2.2', dmg = '0', cam = '', W = '960', nap = ''] = process.argv, { b, p } = await boot({ w: +W, h: Math.round(W * 9 / 16) });
  await race(p, { ci: +ci, q: +q }); await p.waitForFunction(() => !window.CUE || CUE.ok, null, { timeout: 60000 }).catch(() => {});
  await p.evaluate(v => { __hide(true); if (v) { const [P, L, f] = v.split(';'), A = P.split(',').map(Number), B = L.split(',').map(Number); __cam = () => { const c = CREW.list.find(c => c.k === player), V = (a, b, h) => [c.B.x + c.L.x * a + c.F.x * b, h, c.B.y + c.L.y * a + c.F.y * b]; cam.position.set(...V(...A)); cam.up.set(0, 1, 0); cam.lookAt(...V(...B)); cam.fov = +f; cam.clearViewOffset(); cam.updateProjectionMatrix() } } }, cam);
  await lock(p); console.log(JSON.stringify(await toPit(p, { d: 120, dmg: +dmg })));
  const T = ts.split(',').map(Number).sort((x, y) => x - y); let n = 0, st = 0, t0 = null;
  for (let i = 0; i < 900 && n < T.length; i++) { const s = await p.evaluate(() => { __vstep(); const c = CREW.list.find(c => c.k === player), d = boxD(player); return { ph: player.pitPh, pt: player.pitT, d, st: c.st, T: c.T, T0: c.T0, rel: c.rel } });
    let t = s.ph === 3 ? s.T : s.st === 3 ? s.T0 + s.rel : s.ph === 2 && s.d < 20 ? -s.d / 9 : -99; st = s;
    if (t >= T[n]) { const f = pre + '_' + n + '.jpg'; await shot(p, f); console.log(f, 't', t.toFixed(2), JSON.stringify(s)); n++; if (process.env.EV) console.log(await p.evaluate(process.env.EV)) } }
  console.log('ERR', p.errs.length, p.errs.slice(0, 4).join('\n').slice(0, 1800)); await b.close() })().catch(e => { console.log('F', e.message); process.exit(1) });
