#!/usr/bin/env node
/* Fase 2, etapa 1: visas, inglés y tablet. Uso: node pruebas/etapa1-navegador.cjs (con el Atlas servido en ATLAS_URL; ver pruebas/LEEME.md) */
const {chromium} = require('playwright');
const URL0 = process.env.ATLAS_URL || 'http://127.0.0.1:8000';
let mal = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'MAL ') + m); if (!c) mal++; };
const TABS = ['mundo', 'explorar', 'ruta', 'comer', 'dormir', 'cuando', 'costos', 'confirmar', 'rankings', 'viaje'];
(async () => {
  const b = await chromium.launch();
  const abre = async (w, h, l, claro = 'light') => {
    const p = await (await b.newContext({viewport: {width: w, height: h}, reducedMotion: 'reduce', colorScheme: claro})).newPage();
    p.err = []; p.on('pageerror', e => p.err.push(e.message));
    await p.goto(`${URL0}/?l=${l}`); await p.waitForFunction(() => typeof FUN !== 'undefined' && typeof D !== 'undefined' && !!D && document.querySelector('.idb select')); await p.waitForTimeout(900); return p;
  };
  const L = [[390, 844], [768, 1024], [820, 1180], [900, 1200], [1024, 768], [1180, 820], [1366, 768]].flatMap(([w, h]) => ['es', 'en'].map(l => async () => {
    const p = await abre(w, h, l, w === 768 || w === 390 ? 'dark' : 'light');
    const r = await p.evaluate(async T => { const o = []; for (const t of T) { go(t); await new Promise(r => setTimeout(r, 200)); if (document.documentElement.scrollWidth > innerWidth + 1) o.push(t); } const n = document.getElementById('nav'); return {o, menu: n && n.offsetWidth ? n.scrollWidth - n.clientWidth : 0, meses: [...document.querySelectorAll('#anio span')].filter(e => e.scrollWidth > e.clientWidth + 1).length}; }, TABS);
    ok(!r.o.length, `${w} ${l}: ninguna pestaña se desborda ${r.o}`); ok(r.menu <= 1, `${w} ${l}: menú completo (${r.menu})`); ok(!p.err.length, `${w} ${l}: sin errores ${p.err}`);
    await p.close();
  }));
  /* de a cuatro, para no saturar el equipo */
  await Promise.all([0, 1, 2, 3].map(async () => { while (L.length) await L.shift()(); }));
  /* rankings en inglés sin los textos de ningún continente */
  const p = await (await b.newContext()).newPage(); await p.route(/D-(asia|europa|america|resto)-en/, r => r.abort());
  await p.goto(URL0 + '/?l=en'); await p.waitForTimeout(1200);
  const malos = await p.evaluate(async () => { go('rankings'); const o = []; for (const [t] of RKT) { await rkOpen(t); const n = RK.d[t].secs.length; for (let i = 0; i < n; i++) { document.querySelectorAll('#rkS button')[i].click(); await new Promise(r => setTimeout(r, 90)); const w = document.createTreeWalker(document.getElementById('rkOut'), 4); let x; while (x = w.nextNode()) if ((x.data.match(/(^|\s)(el|los|las|del|con|para|por|una|que|está|más|sin|según)(?=\s)/g) || []).length > 2) o.push(t + ': ' + x.data.trim().slice(0, 80)); } } return o; });
  ok(!malos.length, 'rankings en inglés sin frases en español ' + malos.slice(0, 5).join(' / '));
  await b.close(); console.log('fallos:', mal); process.exit(mal ? 1 : 0);
})();
