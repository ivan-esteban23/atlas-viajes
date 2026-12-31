#!/usr/bin/env node
/* Pruebas de navegador de la Fase 1. No forman parte del sitio público. */
import {spawn} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';

const BASE = process.env.ATLAS_URL || 'http://127.0.0.1:8000';
const ART = process.env.ATLAS_ART || '/tmp/atlas-fase1';
mkdirSync(ART, {recursive: true});
const PORT = 9333;
const chrome = spawn('google-chrome', [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage',
  `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/atlas-fase1-chrome-' + Date.now(),
  'about:blank'
], {stdio: 'ignore'});

const fail = [];
const ok = (cond, msg) => { console.log((cond ? 'ok  ' : 'MAL ') + msg); if (!cond) fail.push(msg); };

async function json(url) {
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch(url); if (r.ok) return r.json(); } catch {}
    await wait(150);
  }
  throw new Error('Chrome no respondió en ' + url);
}

class Cdp {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); this.events = [];
    ws.addEventListener('message', ev => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) { const {res, rej} = this.pending.get(m.id); this.pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
      else this.events.push(m);
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({id, method, params}));
    return new Promise((res, rej) => this.pending.set(id, {res, rej}));
  }
}

async function connect() {
  const tabs = await json(`http://127.0.0.1:${PORT}/json/list`);
  const page = tabs.find(t => t.type === 'page') || tabs[0];
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  const c = new Cdp(ws);
  await c.send('Page.enable');
  await c.send('Runtime.enable');
  await c.send('Console.enable');
  return c;
}

async function evalJs(c, expr) {
  const r = await c.send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true});
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception?.description || ''));
  return r.result.value;
}

async function goto(c, url) {
  await c.send('Page.navigate', {url});
  for (let i = 0; i < 50; i++) {
    await wait(200);
    const ready = await evalJs(c, `document.readyState==='complete' && typeof FUN!=='undefined' && typeof D!=='undefined' && !!D`);
    if (ready) return;
  }
  throw new Error('La página no terminó de cargar: ' + url);
}

async function shot(c, name) {
  const r = await c.send('Page.captureScreenshot', {format: 'png'});
  writeFileSync(`${ART}/${name}.png`, Buffer.from(r.data, 'base64'));
}

async function viewport(c, w, h) {
  await c.send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 1, mobile: w < 500});
}

try {
  const c = await connect();
  const errors = [];
  c.ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push((m.params.args || []).map(a => a.value || a.description).join(' '));
  });

  await viewport(c, 1366, 900);
  await goto(c, BASE + '/?l=es#explorar');
  await wait(800);
  const nFun = await evalJs(c, 'FUN.todas().length');
  ok(nFun === 226, 'siguen 226 funciones (' + nFun + ')');
  ok(await evalJs(c, `typeof ACMF==='object' && typeof ANAD==='object'`), 'ACMF y ANAD cargan');
  ok(await evalJs(c, `!!document.getElementById('hero')`), 'portada visible');
  await shot(c, 'fase1-explorar-1366-claro-es');

  const place = await evalJs(c, `D.places.find(p=>p.photo)||D.places[0]`);
  ok(!!place?.id, 'hay un lugar para probar');
  await evalJs(c, `openSheet(${JSON.stringify(place.id)})`);
  await wait(400);
  ok(await evalJs(c, `[...document.querySelectorAll('#sheet button')].some(b=>b.getAttribute('aria-label')==='Añadir a un día')`), 'la ficha tiene Añadir a un día');
  await evalJs(c, `ANAD.abre(${JSON.stringify(place.id)})`);
  await wait(300);
  ok(await evalJs(c, `[...document.querySelectorAll('dialog[open] h3, dialog[open] .dh, dialog[open]')].some(e=>e.textContent.includes('Añadir a un día'))`), 'se abre el diálogo de añadir a un día');
  await evalJs(c, `ANAD.pon(${JSON.stringify(place.id)}, S.c, D, TRI.lee().act, 0, document.querySelector('dialog[open]'))`);
  await wait(300);
  const saved = await evalJs(c, `JSON.parse(localStorage.getItem('atlas-favs-'+S.c)||'[]').includes(${JSON.stringify(place.id)})`);
  ok(saved, 'el lugar queda guardado');
  const inDay = await evalJs(c, `!!(PLAN.it && PLAN.it[S.c] && PLAN.it[S.c][0] && PLAN.it[S.c][0].includes(${JSON.stringify(place.id)}))`);
  ok(inDay, 'el lugar queda en el día 1');

  await evalJs(c, `PLAN.notas='Ritmo tranquilo'; PLAN.ini='2027-03-10'; PLAN.pers=3; savePlan()`);
  await goto(c, BASE + '/?l=es#viaje');
  await wait(800);
  ok(await evalJs(c, `PLAN.notas==='Ritmo tranquilo' && PLAN.ini==='2027-03-10' && PLAN.pers===3`), 'notas, fecha y viajeros persisten al recargar');

  await evalJs(c, `VIS.ver('plan')`);
  await wait(1200);
  ok(await evalJs(c, `document.body.innerText.includes('Notas del viaje')`), 'el plan muestra Notas del viaje');
  ok(await evalJs(c, `(()=>{const t=document.querySelector('.triN');if(!t)return false;const f=t.closest('.form');return t.getBoundingClientRect().width>f.getBoundingClientRect().width*0.8})()`), 'las notas del viaje ocupan el ancho del formulario');
  await shot(c, 'fase1-viaje-plan-1366-es');
  await evalJs(c, `(()=>{window.__ordBak=PLAN.order.slice();window.__favBak={};MAN.forEach(m=>{window.__favBak[m.code]=favsOf(m.code).slice()});[...new Set([...PLAN.order,...MAN.map(m=>m.code)])].forEach(c=>{if(favsOf(c).length||PLAN.order.includes(c))dropCountry(c)});return renderFav()})()`);
  await wait(400);
  ok(await evalJs(c, `(()=>{const t=document.querySelector('.triN'),v=document.querySelector('.vv');return document.body.innerText.includes('Tu viaje empieza con una estrella') && document.body.innerText.includes('Notas del viaje') && t && t.value==='Ritmo tranquilo' && v && t.getBoundingClientRect().top<v.getBoundingClientRect().top})()`), 'un viaje sin países también muestra y deja editar las notas');
  await shot(c, 'fase1-plan-vacio-notas-1366-es');
  await evalJs(c, `(()=>{Object.entries(window.__favBak||{}).forEach(([c,a])=>{store.set('favs-'+c,a);if(c===S.c)S.favs=new Set(a)});PLAN.order=(window.__ordBak||[]).slice();savePlan();return renderFav()})()`);
  await wait(800);

  await evalJs(c, `VIS.ver('gastos')`);
  await wait(500);
  const gasto = await evalJs(c, `(()=>{
    const V=HER.lee('gastos');
    const g=GAS.arma(12500,'CLP');
    V.L.push({id:'g-fase1',f:'2026-12-30',c:S.c,cat:'Comida',t:'Cena estimada', ...g, est:1, fx:'2026-12-30'});
    HER.graba('gastos', V);
    VIS.pinta();
    const G=HER.lee('gastos'),W=G.E.find(e=>e.id==='g-fase1');
    return W && !G.L.some(e=>e.id==='g-fase1') && W.fx==='2026-12-30' && W.m===12500;
  })()`);
  ok(gasto, 'el gasto estimado queda aparte y no suma como gastado');
  await wait(300);
  ok(await evalJs(c, `document.body.innerText.includes('Por pagar, estimado') && document.body.innerText.includes('Ya lo pagué')`), 'el gasto se muestra por pagar');
  await shot(c, 'fase1-gastos-1366-es');

  await evalJs(c, `VIS.ver('reservas')`);
  await wait(400);
  const reserva = await evalJs(c, `(()=>{
    const V=HER.lee('reservas');
    V.L=V.L.filter(x=>x.id!=='r-fase1').concat([{id:'r-fase1',k:'hotel',t:'Hotel Sol',f:'2027-03-10',f2:'2027-03-12',h:'',cod:'ABC',nota:'',c:S.c,dir:'Calle Mayor 12',u:'https://ejemplo.cl/reserva',m:80,cur:'EUR'}]);
    HER.graba('reservas', V);
    const W=HER.lee('reservas').L.find(x=>x.id==='r-fase1');
    return W && W.dir==='Calle Mayor 12' && W.u==='https://ejemplo.cl/reserva' && W.m===80 && W.cur==='EUR';
  })()`);
  ok(reserva, 'la reserva guarda dirección, enlace https, monto y moneda');
  const badUrl = await evalJs(c, `(()=>{
    const V=HER.lee('reservas');
    V.L=V.L.concat([{id:'r-mala',k:'hotel',t:'Mala',f:'2027-03-10',u:'javascript:alert(1)'}]);
    HER.graba('reservas', V);
    return !HER.lee('reservas').L.find(x=>x.id==='r-mala')?.u;
  })()`);
  ok(badUrl, 'un enlace que no es https no se guarda');
  await evalJs(c, `VIS.pinta()`);
  await wait(300);
  ok(await evalJs(c, `document.body.innerText.includes('Calle Mayor 12') && document.body.innerText.includes('Abrir el enlace')`), 'la tarjeta de reserva muestra dirección y enlace');
  await shot(c, 'fase1-reservas-1366-es');

  await evalJs(c, `VIS.ver('presupuesto')`);
  await wait(700);
  ok(await evalJs(c, `document.body.innerText.includes('Presupuesto por día') && document.body.innerText.includes('Presupuesto por viajero')`), 'el presupuesto muestra el monto por día y por viajero');
  await shot(c, 'fase1-presupuesto-1366-es');

  await evalJs(c, `VIS.ver('clima')`);
  for (let i = 0; i < 20; i++) {
    await wait(500);
    if (await evalJs(c, `document.body.innerText.includes('Promedio histórico') && !document.body.innerText.includes('Consultando el promedio histórico')`)) break;
  }
  const clima = await evalJs(c, `document.body.innerText`);
  ok(/pronóstico|clima habitual|límite de hoy|no es un pronóstico/i.test(clima), 'el clima distingue pronóstico y clima habitual');
  ok(!/como pronóstico del día/.test(clima) || /no es un pronóstico/.test(clima), 'el clima habitual no se presenta como pronóstico');
  ok(clima.includes('Promedio histórico'), 'las fechas lejanas muestran el promedio histórico');
  ok(clima.includes('no un pronóstico del día'), 'el promedio histórico dice que no es un pronóstico');
  const hist = await evalJs(c, `(()=>{const V=JSON.parse(localStorage.getItem('atlas-clima-hist')||'null');if(!V||!V.P)return null;const k=Object.keys(V.P)[0];const D=V.P[k]&&V.P[k].D;return D&&D['03-10']||null})()`);
  ok(Array.isArray(hist) && hist.length===5 && hist[4]>=8, 'el promedio histórico queda guardado por día del calendario');
  await evalJs(c, `[...document.querySelectorAll('.ccl')].find(e=>e.textContent.includes('Promedio histórico'))?.scrollIntoView({block:'center'})`);
  await wait(200);
  await shot(c, 'fase1-clima-1366-es');

  await evalJs(c, `VIS.ver('calendario')`);
  for (let i = 0; i < 20; i++) {
    await wait(400);
    if (await evalJs(c, `document.body.innerText.includes('Promedio histórico') && document.body.innerText.includes('No es un pronóstico del día')`)) break;
  }
  ok(await evalJs(c, `document.body.innerText.includes('Promedio histórico') && document.body.innerText.includes('No es un pronóstico del día')`), 'el calendario muestra el promedio histórico y dice que no es un pronóstico');
  await shot(c, 'fase1-calendario-1366-es');

  const ruta = await evalJs(c, `(async()=>{
    const ctry=PLAN.order[0]||S.c, d=await getData(ctry);
    IT.data[ctry]=d;
    const ids=(d.places||[]).filter(p=>p.lat!=null).slice(0,2).map(p=>p.id);
    if(ids.length<2)return {ok:false,why:'pocos lugares'};
    store.set('favs-'+ctry, ids);
    if(S.c===ctry)S.favs=new Set(ids);
    IT.guarda(ctry,[ids]);
    RUD.dia(ctry,d,0,PLAN.ini);
    await new Promise(r=>setTimeout(r,300));
    const t=document.querySelector('dialog[open]')?.innerText||'';
    document.querySelector('dialog[open]')?.close();
    return {ok:/~\\d+ (min|h)/.test(t) && t.includes('no el tiempo de Google Maps') && t.includes('no es una ruta óptima'), t:t.slice(0,500)};
  })()`);
  ok(ruta && ruta.ok, 'la ruta del día muestra minutos aproximados y no se llama óptima');
  if (!(ruta && ruta.ok)) console.log('ruta:', ruta);
  await evalJs(c, `document.querySelector('dialog[open]')?.close()`);
  await shot(c, 'fase1-ruta-1366-es');

  const pdf = await evalJs(c, `(async()=>{
    PLAN.notas='Ritmo tranquilo'; savePlan();
    const V=HER.lee('reservas');
    const r=V.L.find(x=>x.id==='r-fase1'); if(r) r.cod='SECRETO99';
    HER.graba('reservas', V);
    const K=await VJ.armar();
    const box=document.getElementById('printDoc');
    box.replaceChildren(...K);
    const t=box.innerText;
    return {notas:t.includes('Ritmo tranquilo'), hotel:t.includes('Hotel Sol'), codigo:t.includes('SECRETO99'), equipaje:/Equipaje/.test(t), aviso:t.includes('Sin códigos de confirmación')};
  })()`);
  ok(pdf && pdf.notas && pdf.hotel && !pdf.codigo && pdf.equipaje && pdf.aviso, 'el PDF lleva notas, reserva y equipaje, sin el código');

  await evalJs(c, `VIS.ver('equipaje')`);
  await wait(700);
  ok(await evalJs(c, `[...document.querySelectorAll('button')].some(b=>b.textContent==='Copiar esta lista a otro viaje')`), 'equipaje se puede copiar a otro viaje');

  await evalJs(c, `VIS.ver('guia')`);
  await wait(700);
  ok(await evalJs(c, `document.body.innerText.includes('Centro práctico para salir desde Chile')`), 'aparece el centro práctico para salir desde Chile');

  await evalJs(c, `VIS.ver('plan'); TRI.abre()`);
  await wait(400);
  ok(await evalJs(c, `document.body.innerText.includes('Duplicar') && document.body.innerText.includes('Fecha de partida') && document.body.innerText.includes('Viajeros')`), 'Mis viajes permite duplicar y crear con fecha y viajeros');
  ok(await evalJs(c, `(()=>{const f=document.querySelector('dialog[open] .triF');if(!f)return false;const n=f.querySelector('.triN2');return n && n.getBoundingClientRect().width>f.getBoundingClientRect().width*0.8})()`), 'el formulario de crear viaje deja las notas a lo ancho');
  ok(await evalJs(c, `(()=>{const f=document.querySelector('dialog[open] .triF');if(!f)return false;const n=f.querySelector('.field');return n && n.getBoundingClientRect().width>f.getBoundingClientRect().width*0.8})()`), 'el nombre del viaje nuevo ocupa el ancho del formulario');
  ok(await evalJs(c, `(()=>{const ins=[...document.querySelectorAll('dialog[open] .triF input')];for(let i=0;i<ins.length;i++)for(let j=i+1;j<ins.length;j++){const a=ins[i].getBoundingClientRect(),b=ins[j].getBoundingClientRect();if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)return false}return ins.length>=4})()`), 'los campos de crear viaje no se pisan');
  await shot(c, 'fase1-crear-viaje-1366-es');
  await evalJs(c, `document.querySelector('dialog[open]')?.close()`);
  await evalJs(c, `COM.abre()`);
  await wait(500);
  ok(await evalJs(c, `document.body.innerText.includes('Es una copia de este momento') && document.body.innerText.includes('No hay cuentas ni sincronización en vivo')`), 'compartir aclara que es una copia sin sincronización');
  await shot(c, 'fase1-compartir-1366-es');
  await evalJs(c, `document.querySelector('dialog[open]')?.close()`);

  await c.send('Network.enable');
  await c.send('Network.emulateNetworkConditions', {offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0});
  await wait(200);
  ok(await evalJs(c, `navigator.onLine===false && !document.getElementById('offB').hidden && document.getElementById('offB').textContent.includes('Sin internet')`), 'el aviso de sin internet aparece');
  ok(await evalJs(c, `(()=>{const b=document.getElementById('offB').getBoundingClientRect(),h=document.querySelector('header.top').getBoundingClientRect();return b.top>=h.bottom-1 && b.width>200 && b.height>16})()`), 'el aviso de sin internet queda debajo de la cabecera y se lee entero');
  await shot(c, 'fase1-offline-1366-es');
  await c.send('Network.emulateNetworkConditions', {offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1});
  await wait(150);
  ok(await evalJs(c, `document.getElementById('offB').hidden`), 'el aviso de sin internet se oculta al volver la conexión');

  await viewport(c, 390, 844);
  await goto(c, BASE + '/?l=es#viaje');
  await wait(600);
  await evalJs(c, `VIS.ver('plan'); TRI.abre()`);
  await wait(400);
  ok(await evalJs(c, `(()=>{const ins=[...document.querySelectorAll('dialog[open] .triF input')];for(let i=0;i<ins.length;i++)for(let j=i+1;j<ins.length;j++){const a=ins[i].getBoundingClientRect(),b=ins[j].getBoundingClientRect();if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)return false}return ins.length>=4})()`), 'a 390 px los campos de crear viaje no se pisan');
  await shot(c, 'fase1-crear-viaje-390-es');
  await evalJs(c, `document.querySelector('dialog[open]')?.close()`);
  await goto(c, BASE + '/?l=es#explorar');
  await wait(600);
  const overflow = await evalJs(c, `document.documentElement.scrollWidth - innerWidth`);
  ok(overflow <= 2, 'sin desborde horizontal en 390 px (' + overflow + ')');
  await shot(c, 'fase1-explorar-390-claro-es');

  await evalJs(c, `setModo('claro')`);
  await wait(200);
  ok(await evalJs(c, `document.documentElement.dataset.modo==='claro'`), 'el modo claro se activa');
  await shot(c, 'fase1-explorar-390-claro-es');
  await evalJs(c, `setModo('oscuro')`);
  await wait(200);
  ok(await evalJs(c, `!document.documentElement.dataset.modo`), 'el modo oscuro se activa');
  await shot(c, 'fase1-explorar-390-oscuro-es');

  await goto(c, BASE + '/?l=en#viaje');
  await wait(1200);
  await evalJs(c, `VIS.ver('plan')`);
  await wait(1200);
  const en = await evalJs(c, `document.body.innerText`);
  ok(en.includes('Trip notes'), 'en inglés aparecen las notas del viaje');
  ok(!en.includes('Notas del viaje'), 'no queda «Notas del viaje» en inglés');
  ok(!en.includes('Añadir a un día'), 'no queda «Añadir a un día» en la vista del plan en inglés');
  await evalJs(c, `VIS.ver('presupuesto')`);
  await wait(700);
  const enPre = await evalJs(c, `document.body.innerText`);
  ok(enPre.includes('Budget per day') && enPre.includes('Budget per traveler'), 'en inglés el presupuesto dice Budget per day y Budget per traveler');
  ok(!enPre.includes('Presupuesto por día'), 'no queda «Presupuesto por día» en inglés');
  await evalJs(c, `VIS.ver('clima')`);
  for (let i = 0; i < 20; i++) {
    await wait(500);
    if (await evalJs(c, `/Historical average|historical average/i.test(document.body.innerText)`)) break;
  }
  const enCli = await evalJs(c, `document.body.innerText`);
  ok(/Historical average/i.test(enCli), 'en inglés aparece Historical average');
  ok(!enCli.includes('Promedio histórico'), 'no queda «Promedio histórico» en inglés');
  ok(/not a daily forecast|not a forecast/i.test(enCli), 'en inglés el promedio histórico no se presenta como pronóstico');
  await shot(c, 'fase1-viaje-390-en');

  await viewport(c, 1366, 900);
  await goto(c, BASE + '/?l=en#explorar');
  await wait(800);
  await evalJs(c, `openSheet(${JSON.stringify(place.id)})`);
  await wait(400);
  ok(await evalJs(c, `[...document.querySelectorAll('#sheet button')].some(b=>b.getAttribute('aria-label')==='Add to a day')`), 'en inglés la ficha dice Add to a day');
  await shot(c, 'fase1-ficha-1366-en');

  const serious = errors.filter(e => e && !/open-meteo|429|Failed to fetch|net::ERR/i.test(e));
  ok(serious.length === 0, 'sin errores de consola ajenos al clima' + (serious.length ? ': ' + serious.slice(0, 4).join(' | ') : ''));
  writeFileSync(`${ART}/fase1-navegador.log`, fail.length ? fail.join('\n') : 'todas las pruebas de navegador pasaron\n');
} catch (e) {
  console.error(e);
  fail.push(String(e));
} finally {
  chrome.kill('SIGTERM');
}
console.log('fallos:', fail.length);
process.exit(fail.length ? 1 : 0);
