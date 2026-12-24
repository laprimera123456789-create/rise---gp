// paso 1: node plantas.js [DESDE HASTA]  ->  o/ID.png (blanco = ocupado por la pista, los boxes o una tribuna) y o/ID.json (eje, anchos, centro, luz)
// Necesita el juego servido en http://localhost:8000 (otro puerto: PUERTO=…) y Playwright con Chromium.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), SAL = path.join(__dirname, 'o');
(async () => {
  const [, , a = 0, b = 999] = process.argv; fs.mkdirSync(SAL, { recursive: true });
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await (await br.newContext({ viewport: { width: 640, height: 360 } })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => localStorage.setItem('risegp.v4', JSON.stringify({ tut: 1, set: { onb: 1, intro: 1 } })));
  await p.goto('http://localhost:' + (process.env.PUERTO || 8000) + '/index.html'); await p.waitForFunction(() => window.__apex && __apex.state === 'menu', null, { timeout: 180000 });
  const n = await p.evaluate(() => { S.set.q = 2; applyQuality(); window.requestAnimationFrame = () => 0; return TRACKS.length });
  for (let i = +a; i < Math.min(+b, n); i++) {
    const r = await p.evaluate(ti => {
      const T = TRACKS[ti]; HOR.d = {}; buildTrack(ti, 1); const g = trk.group, hid = []; // sin el entorno: se mide solo lo que es del circuito
      for (const o of g.children) if (o.visible && (o.userData.nl === 1 || o.isPoints || o.isSprite || o.userData.sky || o.material && o.material.isMeshPhongMaterial)) { o.visible = false; hid.push(o) }
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < trk.N; k++) { x0 = Math.min(x0, trk.px[k]); x1 = Math.max(x1, trk.px[k]); z0 = Math.min(z0, trk.pz[k]); z1 = Math.max(z1, trk.pz[k]) }
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rad = Math.max(x1 - x0, z1 - z0) / 2, h = rad + 260, M = 2048;
      const rt = new THREE.WebGLRenderTarget(M, M), c = new THREE.OrthographicCamera(-h, h, h, -h, 1, 900); c.position.set(cx, 600, cz); c.up.set(0, 0, -1); c.lookAt(cx, 0, cz); c.updateMatrixWorld();
      const s = new THREE.Scene(); s.background = new THREE.Color(0, 0, 0); s.overrideMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
      const pa = g.parent, sm = R.shadowMap.enabled; s.add(g); R.shadowMap.enabled = false; R.setRenderTarget(rt); R.render(s, c); const px = new Uint8Array(M * M * 4); R.readRenderTargetPixels(rt, 0, 0, M, M, px); R.setRenderTarget(null); R.shadowMap.enabled = sm; pa.add(g); rt.dispose(); hid.forEach(o => o.visible = true);
      const cv = document.createElement('canvas'); cv.width = cv.height = M; const cg = cv.getContext('2d'), im = cg.createImageData(M, M); let n = 0;
      for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const v = px[((M - 1 - y) * M + x) * 4] > 40 ? 255 : 0, j = (y * M + x) * 4; if (v) n++; im.data[j] = im.data[j + 1] = im.data[j + 2] = v; im.data[j + 3] = 255 } cg.putImageData(im, 0, 0);
      const pts = []; for (let k = 0; k < trk.N; k += 4) pts.push([+trk.px[k].toFixed(1), +trk.pz[k].toFixed(1)]);
      return { u: cv.toDataURL('image/png'), j: { id: T.id, n: T.n, type: T.type, env: T.env, urb: T.urb ? 1 : 0, lm: T.lm || null, W: T.w, run: T.run, cx, cz, rad, h, tod: todOf(T), sun: [0, 1, 2, 3].map(t => envFor(T, t).sun), pts }, n }
    }, i);
    fs.writeFileSync(path.join(SAL, r.j.id + '.png'), Buffer.from(r.u.split(',')[1], 'base64')); fs.writeFileSync(path.join(SAL, r.j.id + '.json'), JSON.stringify(r.j));
    console.log(i, r.j.id, r.j.type, 'ocupado', (r.n / 2048 / 2048 * 100).toFixed(1) + ' %')
  }
  if (errs.length) console.log('ERRORES', errs.slice(0, 3)); await br.close()
})().catch(e => { console.error(e.message); process.exit(1) });
