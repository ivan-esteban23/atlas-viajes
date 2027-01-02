#!/usr/bin/env node
/* Clima histórico, minutos de la ruta, presupuesto y PDF, con Open-Meteo simulado: no necesita internet.
   Uso: node pruebas/clima-historico.cjs (con el Atlas servido en ATLAS_URL; ver pruebas/LEEME.md) */
const {chromium} = require('playwright');
const URL0 = process.env.ATLAS_URL || 'http://127.0.0.1:8000';
let mal = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'MAL ') + m); if (!c) mal++; };
const mas = n => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
(async () => {
  const b = await chromium.launch();
  const abre = async (ini, l = 'es', est = {arch: 200, fore: 200}) => {
    const c = await b.newContext({viewport: {width: 390, height: 844}, reducedMotion: 'reduce'}), P = [];
    await c.route(/open-meteo\.com\/v1/, r => {
      const u = new URL(r.request().url()), A = u.host.startsWith('archive'), n = u.searchParams.get('latitude').split(',').length, st = est[A ? 'arch' : 'fore'], H = {'access-control-allow-origin': '*'};
      P.push(A ? 'arch' : 'fore'); if (st !== 200) return r.fulfill({status: st, body: '{}', headers: H});
      const T = A ? Array.from({length: 3653}, (_, i) => new Date(Date.UTC(2016, 0, 1 + i)).toISOString().slice(0, 10)) : Array.from({length: 16}, (_, i) => mas(i));
      const j = {daily: {time: T, temperature_2m_max: T.map(() => 12), temperature_2m_min: T.map(() => 4), precipitation_sum: T.map((t, i) => i % 4 ? 0 : 5), wind_speed_10m_max: T.map(() => 14), weather_code: T.map(() => 2), precipitation_probability_max: T.map(() => 20)}};
      return r.fulfill({status: 200, contentType: 'application/json', headers: H, body: JSON.stringify(n > 1 ? Array(n).fill(j) : j)});
    });
    const p = await c.newPage(); p.err = []; p.P = P; p.est = est; p.on('pageerror', e => p.err.push(e.message));
    const lista = () => p.waitForFunction(() => typeof FUN !== 'undefined' && typeof D !== 'undefined' && !!D && document.querySelector('#vTabs'));
    await p.goto(`${URL0}/?l=${l}#viaje`); await lista();
    await p.evaluate(ini => { PLAN.order = ['JP', 'CN']; PLAN.days = {JP: 4, CN: 3}; PLAN.ini = ini; PLAN.pers = 2; PLAN.notas = 'Línea uno\nLínea dos'; savePlan();
      HER.graba('reservas', {L: [{id: 'r1', k: 'vuelo', t: 'Vuelo de prueba', f: ini, h: '08:30', c: 'JP', cod: 'SECRETO99'}]}); }, ini);
    await p.reload(); await lista(); await p.waitForTimeout(500); P.length = 0; return p;
  };
  const ver = async (p, v) => { await p.evaluate(v => { VIS.ver(v); }, v); await p.waitForTimeout(900); return p.evaluate(v => document.querySelector('#vw-' + v).innerText, v); };
  const arch = p => p.P.filter(x => x === 'arch').length;

  let p = await abre(mas(90)), t = await ver(p, 'clima');
  ok(t.includes('Promedio histórico') && !t.includes('Consultando'), 'fechas lejanas: promedio histórico');
  ok(arch(p) === 1, 'una sola consulta histórica: ' + arch(p));
  await p.evaluate(() => [...document.querySelectorAll('#vw-clima button')].find(x => x.textContent === 'Actualizar clima').click()); await p.waitForTimeout(700);
  ok(arch(p) === 1, '«Actualizar clima» no repite la consulta histórica: ' + arch(p));
  t = await ver(p, 'calendario'); ok(t.includes('No es un pronóstico del día.'), 'el calendario lo muestra y lo aclara');
  const m = await p.evaluate(() => [RUD.min(2, 'walking'), RUD.min(400, 'walking'), RUD.min(400, 'driving'), RUD.min(40, 'driving'), RUD.min(null, 'driving'), RUD.min(2, 'transit')]);
  ok(m[0] === ' · ~33 min' && !m[1] && !m[2] && m[3] === ' · ~1 h 38 min' && !m[4] && !m[5], 'minutos: ' + JSON.stringify(m));
  t = await ver(p, 'presupuesto'); ok(t.includes('Presupuesto por día') && t.includes('Los vuelos se suman cuando pongas su precio'), 'presupuesto por día y por viajero, con lo que incluye');
  t = await p.evaluate(async () => { const x = document.getElementById('printDoc'); x.replaceChildren(...await VJ.armar()); const o = x.textContent; x.replaceChildren(); return o; });
  ok(t.includes('Línea uno') && t.includes('Vuelo de prueba') && t.includes('Equipaje') && !t.includes('SECRETO99') && !/\d{4}-\d\d-\d\d/.test(t), 'PDF: notas, reservas con fecha legible y equipaje, sin códigos');
  ok(!p.err.length, 'sin errores ' + p.err);

  p = await abre(mas(90)); await p.evaluate(async () => { const G = [{lat: 1, lng: 1}, {lat: 2, lng: 2}]; await Promise.all([CLI.hist(G), CLI.hist(G), CLI.hist(G)]); }); ok(arch(p) === 1, 'tres pedidos a la vez hacen una consulta: ' + arch(p));
  ok(await p.evaluate(async () => { const G = Array.from({length: 30}, (_, i) => ({lat: i, lng: 9})); const V = await CLI.hist(G); return G.every(g => V.P[CLI.k(g)]); }), 'un viaje de 30 lugares conserva todos');

  p = await abre(mas(13)); t = await ver(p, 'clima'); ok(t.includes('Pronóstico') && t.includes('Promedio histórico') && !t.includes('Consultando'), 'viaje a medio camino: pronóstico y promedio');
  p = await abre(mas(-40)); t = await ver(p, 'clima'); ok(!t.includes('Consultando') && !arch(p), 'viaje pasado: no consulta el histórico');
  p = await abre(mas(90), 'es', {arch: 429, fore: 200}); t = await ver(p, 'clima'); ok(t.includes('llegó a su límite') && t.includes('Clima habitual') && !t.includes('Consultando'), 'límite del servicio: queda el clima habitual');
  p.est.arch = 200; await p.evaluate(() => [...document.querySelectorAll('#vw-clima button')].find(x => x.textContent === 'Actualizar clima').click()); await p.waitForTimeout(900);
  ok((await p.evaluate(() => document.querySelector('#vw-clima').innerText)).includes('Es el promedio de esos días'), 'después del límite, «Actualizar clima» lo recupera');
  p = await abre(mas(5), 'es', {arch: 200, fore: 500}); t = await ver(p, 'clima'); ok(!t.includes('Consultando') && t.includes('Clima habitual'), 'pronóstico caído: no queda «Consultando»');

  p = await abre(mas(90), 'en'); t = await ver(p, 'clima') + await ver(p, 'presupuesto');
  ok(t.includes('Historical average') && t.includes('Both amounts include') && !/Promedio|Presupuesto|Lluvia|incluyen/.test(t), 'inglés completo');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desborde a 390 px'); ok(!p.err.length, 'sin errores ' + p.err);
  await b.close(); console.log('fallos:', mal); process.exit(mal ? 1 : 0);
})();
