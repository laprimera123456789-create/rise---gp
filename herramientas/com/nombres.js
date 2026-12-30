// ¿entran los nombres en la tabla de resultados? node nombres.js es|en "780x360 …"   (carrera rápida e historia, con marcas y nombres largos)
const { chromium } = require('playwright');
const N = [['Freya', 'Hargreaves'], ['Sebastián', 'Restrepo'], ['Oliwia', 'Wiśniewski'], ['Duarte', 'Figueiredo'], ['Benjamín', 'Contreras'], ['Emiliano', 'Cárdenas'], ['Federico', 'Marchetti'], ['Santiago', 'Villalba'], ['Madison', 'Whitaker'], ['Hamish', 'McAllister'], ['Unai', 'Zubiaurre'], ['Gabriela', 'Nogueira']];
(async () => {
  const [LG, T] = process.argv.slice(2), b = await chromium.launch();
  for (const t of T.split(' ')) {
    const [w, h] = t.split('x').map(Number);
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    const p = await c.newPage(), er = [];
    p.on('pageerror', e => er.push(e.message));
    await p.addInitScript(l => { localStorage.setItem('risegp.v4', JSON.stringify({ vl: 2, pilot: { fn: 'Maximiliano', ln: 'Etchegaray', num: 27, cc: 'ar', made: true }, set: { q: 3, qv: 1, sv: 3, lang: l, tut: 1 }, tut: { done: 1 } })); }, LG);
    await p.goto('http://localhost:8772/index.html?dev');
    await p.waitForFunction(() => typeof state !== 'undefined' && state === 'menu', null, { timeout: 60000 });
    await p.evaluate(() => { fpsLow = 9; startRace({ mode: 'race', ci: 3, ti: S.qs.tr = typeTracks(CATS[3].type)[0], laps: 3, field: quickField(3) }); });
    await p.waitForFunction(() => state === 'countdown' || state === 'race', null, { timeout: 60000 });
    const r = await p.evaluate(async NN => {
      __apex.ff(6, false);
      const R = ranking().filter(k => k !== player);
      R.forEach((k, i) => { const n = NN[i % NN.length]; k.name = n.join(' '); k.short = n[1]; });
      COM.on = true; COM.L = [];
      [10, 5, 20, 10, 5, 10].forEach((s, i) => { const q = { t: 'co', s, lap: 2 }; if (i % 2) q.sv = 1; penPon(R[i], q); });
      penPon(player, { t: 'co', s: 10, lap: 2 });
      finishRace({});
      await new Promise(f => setTimeout(f, 1300));
      const M = () => {
        const t = $('#rTbl');
        return { modo: t.classList.contains('cor') ? 'apellido' : t.classList.contains('ap') ? 'junto' : 'completo', ancho: t.clientWidth, cortados: [...t.querySelectorAll('tbody tr')].filter(q => { const d = q.children[1]; return d.scrollWidth > d.clientWidth + 1; }).map(q => q.children[1].innerText.trim() + ' ' + q.children[1].scrollWidth + '>' + q.children[1].clientWidth) };
      };
      const a = M();
      $('#rPh').style.display = '';
      $$('#rBody tr').forEach((q, i) => q.insertAdjacentHTML('beforeend', '<td class="r">' + (i ? 18 : 25) + '</td>'));
      if (typeof rCabe === 'function') rCabe();
      rShowMe();
      return [a, M()];
    }, N);
    console.log(LG, t, 'carrera', JSON.stringify(r[0]), '| historia', JSON.stringify(r[1]), 'ERR', er.length, er[0] || '');
    if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO + '_' + LG + '_' + t + '.png' });
    await c.close();
  }
  await b.close();
})().catch(e => { console.log('F', e.message); process.exit(1); });
