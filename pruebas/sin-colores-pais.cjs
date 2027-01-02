#!/usr/bin/env node
/* Sin colores por país: claro y oscuro de siempre, sin franja ni TEM.
   Uso: node pruebas/sin-colores-pais.cjs (con el Atlas servido en ATLAS_URL; ver pruebas/LEEME.md) */
const {chromium} = require('playwright');
const URL0 = process.env.ATLAS_URL || 'http://127.0.0.1:8000';
let mal = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'MAL ') + m); if (!c) mal++; };
const PAISES = ['JP', 'CL', 'FR', 'MA', 'NZ'];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({viewport: {width: 1366, height: 768}, reducedMotion: 'reduce'});
  await ctx.addInitScript(() => { try { localStorage.setItem('atlas-tema', '"JP"'); } catch (e) {} });
  const p = await ctx.newPage();
  p.err = []; p.on('pageerror', e => p.err.push(e.message));
  await p.goto(URL0 + '/?l=es'); await p.waitForFunction(() => typeof FUN !== 'undefined' && typeof D !== 'undefined' && !!D); await p.waitForTimeout(600);
  ok(await p.evaluate(() => typeof TEM === 'undefined'), 'TEM ya no existe');
  for (const c of PAISES) {
    await p.evaluate(c => openCountry(c, 'explorar'), c); await p.waitForTimeout(350);
    const r = await p.evaluate(() => {
      const a = getComputedStyle(document.body, '::after'), b = getComputedStyle(document.body, '::before');
      return {tema: document.documentElement.dataset.tema || '', after: a.content, ah: a.height, before: b.content, tem: !!document.getElementById('temM') || !!document.querySelector('.tem,.tfr'), bg: getComputedStyle(document.body).backgroundColor};
    });
    ok(!r.tema, c + ': sin data-tema');
    ok(r.after === 'none' && r.before === 'none', c + ': sin franja ni velo (' + r.after + '/' + r.before + ')');
    ok(!r.tem, c + ': sin panel de colores');
  }
  await p.evaluate(() => { go('mundo'); }); await p.waitForTimeout(250);
  ok(!(await p.evaluate(() => document.documentElement.dataset.tema)), 'Mundo: sin data-tema');
  await p.evaluate(() => { go('rankings'); }); await p.waitForTimeout(250);
  ok(!(await p.evaluate(() => document.documentElement.dataset.tema)), 'Rankings: sin data-tema');
  await p.evaluate(() => { go('confirmar'); }); await p.waitForTimeout(250);
  ok(!(await p.evaluate(() => document.documentElement.dataset.tema)), 'Por confirmar: sin data-tema');
  await p.evaluate(() => { go('viaje'); }); await p.waitForTimeout(400);
  ok(!(await p.evaluate(() => document.documentElement.dataset.tema)), 'Mi viaje: sin data-tema');
  ok(await p.evaluate(() => localStorage.getItem('atlas-tema') == null), 'se borró atlas-tema');
  ok(!p.err.length, 'sin errores ' + p.err);
  await b.close(); console.log('fallos:', mal); process.exit(mal ? 1 : 0);
})();
