// ensayo en vivo (no toca el juego): se inyecta en la página justo antes del cuadro que se dibuja
window.ENS = {
  una(f) { if (window.__ens) return; window.__ens = 1; const n = new Set(scene.children); f(); this.obj = scene.children.filter(o => !n.has(o)) },
  // pista con historia: huellas de frenada de a pares, línea engomada y juntas del asfalto, todo en una sola malla transparente
  huellas(o = {}) {
    const P = [], C = [], I = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, N = trk.N, ds = trk.ds;
    const tira = (i0, largo, l0, l1, an, op, col = .02, punta = .18) => { const n = Math.max(2, Math.ceil(largo / ds)), b = P.length / 3; for (let j = 0; j <= n; j++) { const u = j / n, i = ((i0 + j) % N + N) % N, l = l0(i, u), a = Math.min(1, u / punta, (1 - u) / punta) * op; for (const z of [-1, 1]) { const q = l + z * an / 2, x = trk.px[i] + trk.nx[i] * q, y = trk.pz[i] + trk.nz[i] * q; P.push(x, trk.E(x, y) + .018 + l1, y); C.push(col, col, col, a) } if (j) { const k = b + j * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k) } } };
    const L = i => trk.lo[i];
    for (const w of [-.8, .8]) for (let i = 0; i < N; i += 60) tira(i, 60 * ds, k => L(k) + w, .001, .62, o.linea ?? .2, .02, .001);                       // línea engomada
    for (let n = 0; n < (o.n ?? 90); n++) { const i = r() * N | 0, la = 18 + r() * 75, d = (r() - .5) * 3.4, de = (r() - .5) * 1.6, op = .22 + r() * .42; for (const w of [-.82, .82]) tira(i, la, (k, u) => L(k) + d + de * u * u + w, .004, .3 + r() * .1, op * (.7 + r() * .3)) }
    for (const w of o.juntas ?? [-1.9, 2.1]) for (let i = 0; i < N; i += 200) tira(i, 200 * ds, () => w, .006, .06, .55, .015, .0005);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide, toneMapped: false })); m.frustumCulled = false; m.renderOrder = -3; scene.add(m); this.tri = I.length / 3; return m },
  pasto(k = .45, l = .92) { scene.traverse(o => { const m = o.material; if (!m || !m.userData || m.userData.pk !== 'grass' || m.userData.ens) return; m.userData.ens = 1; const c = m.color, y = (c.r * .2126 + c.g * .7152 + c.b * .0722) * l; c.lerp(new THREE.Color(y * 1.16, y * 1.0, y * .56), k).multiplyScalar(l) }) },
  arboles(r = .86, g = .84, b = .9) { for (const q in ARBM) { const c = ARBM[q].m.color; c.setRGB(c.r * r, c.g * g, c.b * b) } },
  bruma(near, far, hex) { const f = scene.fog; const d0 = drawScene; drawScene = function () { if (f.c0) { f.n0 = near; f.f0 = far; if (hex) f.c0.setHex(hex) } f.near = near; f.far = far; if (hex) f.color.setHex(hex); d0() } }
};
Object.assign(window.ENS, {
  // asfalto gastado por el sol: más claro, para que se lean las huellas y la sombra
  piso(a) { for (const m of cinePisos) { m.defines.ALB = `vec3(${a},${(a * .985).toFixed(4)},${(a * .955).toFixed(4)})`; m.customProgramCacheKey = () => 'ens' + a + Math.round(m.id); m.needsUpdate = true } },
  niebla(near, far, esc) { const c0 = cliCuadro; cliCuadro = function () { c0(); const f = scene.fog; f.near = near; f.far = far; if (esc) f.color.multiplyScalar(esc) } },
  // carteles de luz a lo largo de los muros, una sola malla
  leds(alto = .95) {
    const cv = document.createElement('canvas'); cv.width = 4096; cv.height = 64; const x = cv.getContext('2d'), B = [['#0b1e8f', '#fff', 'RISE GP'], ['#d8122c', '#fff', 'CÓNDOR'], ['#f2f4f7', '#0c0d12', 'RISE GP'], ['#00a3a8', '#041318', 'CÓNDOR'], ['#ff8a00', '#160a00', 'RISE GP'], ['#6a1fd0', '#fff', 'CÓNDOR'], ['#0a0b10', '#ff2b3c', 'RISE GP'], ['#19a34a', '#fff', 'CÓNDOR']];
    B.forEach((b, i) => { x.fillStyle = b[0]; x.fillRect(i * 512, 0, 512, 64); x.fillStyle = b[1]; x.font = 'italic 800 46px "Rise Display",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const q of [128, 384]) x.fillText(b[2], i * 512 + q, 35) });
    const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    const P = [], U = [], I = [], H = [], HC = [], HI = [], N = trk.N; for (const s of [0, 1]) for (let i = 0; i <= N; i++) { const k = i % N, sg = s ? -1 : 1, w = Math.abs(trk.wr[s][k]) - .28, X = trk.px[k] + trk.nx[k] * w * sg, Z = trk.pz[k] + trk.nz[k] * w * sg, y = trk.E(X, Z), u = -i * trk.ds / 64 * sg, b = P.length / 3; P.push(X, y + .12, Z, X, y + .12 + alto, Z); U.push(u, 0, u, 1); if (i) I.push(b - 2, b, b - 1, b - 1, b, b + 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, toneMapped: false, fog: false })); m.frustumCulled = false; scene.add(m); return m },
  // halo de cada torre y su haz en el aire húmedo: dos mallas aditivas
  haces(op = .1, r = 15) {
    const F = trk.focos, n = F.length / 3, c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), G = x.createRadialGradient(64, 64, 0, 64, 64, 64); G.addColorStop(0, 'rgba(255,250,240,1)'); G.addColorStop(.12, 'rgba(240,240,255,.55)'); G.addColorStop(.4, 'rgba(190,205,255,.16)'); G.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = G; x.fillRect(0, 0, 128, 128);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from(F), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: r * 2, sizeAttenuation: true, transparent: true, opacity: op * 6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false })); p.frustumCulled = false; scene.add(p) },
  cieloN(r, g, b) { skyMatV.color.setRGB(r, g, b) }
});

// nubes de noche iluminadas desde abajo (el mismo dibujo que ya usa la lluvia)
ENS.nubesN = (n, hex) => { const a = skyMatV.onBeforeCompile; skyMatV.onBeforeCompile = s => { a(s); s.uniforms.uNu = { value: n }; s.uniforms.uFc = { value: new THREE.Color(hex).convertSRGBToLinear() } }; skyMatV.customProgramCacheKey = () => 'ensnub'; skyMatV.needsUpdate = true };

// trabajo extra de lo agregado: el mismo cuadro con y sin, alternados, esperando a que la placa termine
ENS.costo = () => { const g = R.getContext(), px = new Uint8Array(4), t = v => { for (const o of ENS.obj) o.visible = v; const a = Date.now(); for (let i = 0; i < 3; i++) { drawScene(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px) } return (Date.now() - a) / 3 }; __draw = 1; t(true); const A = [], B = []; for (let i = 0; i < 7; i++) { A.push(t(false)); B.push(t(true)) } const m = x => x.sort((a, b) => a - b)[x.length >> 1]; return JSON.stringify({ objetos: ENS.obj.length, sin: +m(A).toFixed(1), con: +m(B).toFixed(1), mas: ((m(B) / m(A) - 1) * 100).toFixed(1) + ' %' }) };
