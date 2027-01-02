import estilosViajar from '../estilos/viajar.css?raw';
import { MOV } from '../animaciones/movimiento';
import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { NEAR, getData, getG, kmd, nLoad } from '../nucleo/datos-pais';
import { $, h, sv } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { LVN, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { clp, usd } from '../nucleo/moneda';
import { PLAN, favsOf, planCodes } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { IT } from '../pantallas/mi-viaje';
import { SIN_H } from '../pantallas/portada';
import { RKT } from '../pantallas/rankings';
import { PEXT, VAGO } from '../pantallas/ruta';
import { AGE } from './agenda';
import { EQU } from './equipaje';
import { FOT } from './fotos';
import { HER } from './herramientas';
import { RSV } from './reservas';

/* ===== Preparar el Atlas para viajar: respaldo, uso sin internet, itinerario en PDF ===== */
export const VJ: any = {
  web: 'https://atlas-viajes.ivanestebang46.workers.dev/',
  claude: !!(window.claude && window.claude.use) || /claude/.test(location.hostname),
  propias: [
    'atlas-offline',
    'atlas-pronostico',
    'atlas-clima-hist',
    'atlas-ultimo-respaldo',
    'atlas-mov',
    'atlas-mov-aviso',
    'atlas-idioma',
    'atlas-idioma-auto',
    'atlas-idioma-aviso2',
    'atlas-idioma-aviso3',
    'atlas-idioma-aviso4',
    'atlas-moneda',
  ],
  claves() {
    const a = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('atlas-') && !VJ.propias.includes(k)) a.push(k);
      }
    } catch (e) {}
    return a;
  },
  leer(k, d) {
    try {
      const v = JSON.parse(localStorage.getItem(k));
      return v == null ? d : v;
    } catch (e) {
      return d;
    }
  },
  cuenta(datos) {
    let n = 0;
    for (const k in datos)
      if (k.startsWith('atlas-favs-') || k === 'atlas-rk-favs')
        try {
          n += JSON.parse(datos[k]).length;
        } catch (e) {}
    return n;
  },
  nLug: (n) => n + (n === 1 ? ' lugar guardado' : ' lugares guardados'),
  dia: (t) => new Date(t).toLocaleDateString('es-CL', { day: 'numeric', month: 'long' }),
  hoyF() {
    const d = new Date(),
      p = (x) => String(x).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  },
  async bajar(nombre, txt, tipo) {
    if (VJ.claude) {
      const dl = window.claude && claude.use ? await claude.use('downloads') : null;
      if (!dl) throw new Error('sin descargas');
      await dl.save({ filename: nombre, data: new Blob([txt], { type: tipo }) });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: tipo }));
    a.download = nombre;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  },
  /* respaldo */
  async exportar() {
    const datos = {};
    VJ.claves().forEach((k) => {
      datos[k] = localStorage.getItem(k);
    });
    if (!VJ.cuenta(datos) && !PLAN.order.length && !HER.hay()) {
      toast('Todavía no hay nada que respaldar');
      return;
    }
    try {
      await VJ.bajar(
        'atlas-respaldo-' + VJ.hoyF() + '.json',
        JSON.stringify({ atlas: 1, fecha: new Date().toISOString(), datos, fotos: await FOT.todas() }, null, 1),
        'application/json',
      );
    } catch (e) {
      toast('No se guardó el respaldo');
      return;
    }
    store.set('ultimo-respaldo', Date.now());
    VJ.estado();
    toast('Respaldo creado');
  },
  valido(j) {
    if (!j || j.atlas !== 1 || !j.datos || typeof j.datos !== 'object') return null;
    const o = {};
    for (const k of Object.keys(j.datos)) {
      if (!k.startsWith('atlas-') || k === 'atlas-tema' || VJ.propias.includes(k) || typeof j.datos[k] !== 'string')
        continue;
      let v;
      try {
        v = JSON.parse(j.datos[k]);
      } catch (e) {
        continue;
      }
      if (k.startsWith('atlas-favs-') && !(Array.isArray(v) && v.every((x) => typeof x === 'string'))) continue;
      if (
        k === 'atlas-rk-favs' &&
        !(Array.isArray(v) && v.every((x) => x && typeof x === 'object' && RKT.some((r) => r[0] === x.t) && x.n))
      )
        continue;
      if (k === 'atlas-plan' && !(v && Array.isArray(v.order) && v.days && typeof v.days === 'object')) continue;
      o[k] = HER.sano[k.slice(6)] ? JSON.stringify(HER.sano[k.slice(6)](v)) : j.datos[k];
    }
    return Object.keys(o).length ? o : null;
  },
  async importar(file) {
    let j = null;
    try {
      j = JSON.parse(await file.text());
    } catch (e) {}
    const datos = VJ.valido(j),
      box = $('vjConf');
    VJ.fot = FOT.deRespaldo(j);
    if (!datos) {
      box.replaceChildren(h('p', null, 'Ese archivo no es un respaldo del Atlas. No se cambió nada.'));
      return;
    }
    const f = Date.parse(j.fecha) ? ' del ' + VJ.dia(j.fecha) : '',
      b = (t, fn, c?) => h('button', { class: 'btn sm' + (c || ' ghost'), type: 'button', on: { click: fn } }, t);
    box.replaceChildren(
      h(
        'p',
        null,
        'Respaldo' +
          f +
          ' con ' +
          VJ.nLug(VJ.cuenta(datos)) +
          '. «Sumar» conserva lo que ya tienes aquí. «Reemplazar» deja solo lo del archivo.',
      ),
      h(
        'div',
        { class: 'links' },
        b('Sumar', () => VJ.aplicar(datos, true), ' '),
        b('Reemplazar', () => VJ.aplicar(datos, false)),
        b('Cancelar', () => box.replaceChildren()),
      ),
    );
    box.scrollIntoView({ block: 'center' });
  },
  /* al sumar un respaldo se conservan las notas de los dos, sin repetir */
  notas(a, b) {
    a = typeof a === 'string' ? a.trim() : '';
    b = typeof b === 'string' ? b.trim() : '';
    return a.includes(b) ? a : b.includes(a) ? b : (a + '\n' + b).slice(0, 801);
  },
  aplicar(datos, sumar) {
    const antes = {};
    VJ.claves().forEach((k) => (antes[k] = localStorage.getItem(k)));
    try {
      if (sumar) {
        for (const k in datos) {
          const v = JSON.parse(datos[k]);
          let r = null;
          if (k.startsWith('atlas-favs-')) r = [...new Set([...VJ.leer(k, []), ...v])];
          else if (k === 'atlas-rk-favs') {
            r = VJ.leer(k, []);
            v.forEach((x) => {
              if (!r.some((y) => y.t === x.t && y.id === x.id)) r.push(x);
            });
          } else if (HER.une[k]) r = HER.une[k](VJ.leer(k, null), v);
          else if (k === 'atlas-plan') {
            const p = VJ.leer(k, null);
            r =
              p && p.order && p.order.length
                ? Object.assign({}, p, {
                    order: [...new Set([...p.order, ...v.order])],
                    days: Object.assign({}, v.days, p.days),
                    it: Object.assign({}, v.it, p.it),
                    ini: p.ini || v.ini,
                    notas: VJ.notas(p.notas, v.notas),
                  })
                : Object.assign({}, v, { notas: VJ.notas(p && p.notas, v.notas) }, p && p.ini ? { ini: p.ini } : {});
          }
          if (r) localStorage.setItem(k, JSON.stringify(r));
        }
      } else {
        Object.keys(antes)
          .filter((k) => /^atlas-(favs-|rk-favs$|plan$)/.test(k))
          .forEach((k) => localStorage.removeItem(k));
        for (const k in datos) localStorage.setItem(k, datos[k]);
      }
    } catch (e) {
      VJ.claves().forEach((k) => localStorage.removeItem(k));
      for (const k in antes) localStorage.setItem(k, antes[k]);
      $('vjConf').replaceChildren(h('p', null, 'No se pudo cargar. Tus datos quedaron como estaban.'));
      return;
    }
    location.hash = 'viaje';
    location.reload();
  },
  estado() {
    const e = $('vjResp');
    if (!e) return;
    const t = store.get('ultimo-respaldo', 0),
      d = {};
    VJ.claves().forEach((k) => (d[k] = localStorage.getItem(k)));
    e.textContent =
      VJ.nLug(VJ.cuenta(d)) +
      ' en este navegador. ' +
      (t ? 'Último respaldo: ' + VJ.dia(t) + '.' : 'Aún no has hecho un respaldo.');
  },
  /* uso sin internet */
  archivos() {
    const R = ['africa', 'asia', 'caribe', 'centroamerica', 'europa', 'norteamerica', 'oceania', 'sudamerica'];
    return [
      'W',
      'N',
      'V',
      'G',
      'I',
      'S',
      'C',
      'COORDS',
      'FRASES',
      'EMB',
      ...R.map((r) => 'R-' + r),
      ...R.map((r) => 'T-' + r),
      ...['antartida', 'castillos', 'islas', 'montanas', 'musica', 'termas'].map((r) => 'K-' + r),
    ];
  },
  async guardar() {
    const codes = [...planCodes()],
      msg = $('vjOff'),
      bar = $('vjBar'),
      bt = $('vjGo');
    if (!codes.length) {
      msg.textContent = 'Primero marca lugares con la estrella o agrega un país al plan.';
      return;
    }
    if (!('caches' in window) || !('serviceWorker' in navigator)) {
      msg.textContent =
        'Este navegador no permite usar el Atlas sin internet. Prueba con Chrome o Safari, fuera del modo privado.';
      return;
    }
    bt.disabled = true;
    let fail = 0;
    const mal = new Set(),
      base = new URL('./', location.href).href;
    try {
      if (!(await navigator.serviceWorker.getRegistration())) await navigator.serviceWorker.register('sw.js');
      await navigator.serviceWorker.ready;
      try {
        await navigator.storage.persist();
      } catch (e) {}
      const ca = await caches.open('atlas-datos'),
        ls = [
          ['./'],
          ['icono.png'],
          ['data/banderas.webp'],
          ...VJ.archivos()
            .concat(IDM.archivos())
            .map((x) => ['data/' + x + '.json']),
        ];
      codes.forEach((c) => {
        ls.push(['data/' + c + '.json', c]);
        if (!SIN_H.includes(c)) ls.push(['data/H-' + c + '.json', c]);
      });
      for (let i = 0; i < ls.length; i++) {
        const [u, c] = ls[i],
          url = new URL(u, base).href;
        try {
          const r = await fetch(url, { cache: 'reload' });
          if (!r.ok) throw 0;
          await ca.put(url, r);
        } catch (e) {
          fail++;
          if (c) mal.add(c);
        }
        bar.style.width = Math.round(((i + 1) / ls.length) * 100) + '%';
        msg.textContent = 'Guardando ' + (i + 1) + ' de ' + ls.length + '…';
      }
      const fu = [...document.querySelectorAll('link[href*="fonts.googleapis"][rel=stylesheet]')]
        .map((l) => (l as any).href)
        .concat(
          performance
            .getEntriesByType('resource')
            .map((r) => r.name)
            .filter((n) => n.startsWith('https://fonts.gstatic.com/')),
        );
      await Promise.all(
        [...new Set(fu)].map((u) =>
          fetch(u)
            .then((r) => r.ok && ca.put(u, r))
            .catch(() => {}),
        ),
      );
    } catch (e) {
      fail++;
      codes.forEach((c) => mal.add(c));
    }
    bt.disabled = false;
    if (fail) {
      msg.textContent =
        'No se completó: ' +
        fail +
        (fail === 1 ? ' archivo no se guardó.' : ' archivos no se guardaron.') +
        ' Revisa tu conexión y el espacio libre, y vuelve a intentarlo.';
      return;
    }
    store.set('offline', { t: Date.now(), codes, v: 7 });
    VJ.estadoOff();
  },
  async estadoOff() {
    const e = $('vjOff');
    if (!e) return;
    let o = store.get('offline', null);
    if (o && 'caches' in window && !(await caches.has('atlas-datos').catch(() => false))) o = null;
    if (!o) {
      e.textContent = 'Aún no has guardado nada para usar sin internet.';
      return;
    }
    const f = planCodes()
      .filter((c) => !o.codes.includes(c))
      .map((c) => byCode[c].name);
    $('vjBar').style.width = '100%';
    e.textContent =
      'Listo sin internet: ' +
      o.codes.map((c) => (byCode[c] ? byCode[c].name : c)).join(', ') +
      '. Guardado el ' +
      VJ.dia(o.t) +
      '.' +
      (f.length ? ' Falta guardar: ' + f.join(', ') + '.' : '');
    e.append(
      h(
        'span',
        null,
        ' El itinerario, las reservas y el equipaje de este viaje quedan en este equipo. Los documentos no se suben ni van en el enlace compartido.',
      ),
    );
    if (o.v !== 7) e.append(h('span', null, ' Hay partes nuevas: guarda otra vez para tenerlas todas.'));
  },
  async borrarOff() {
    try {
      await caches.delete('atlas-datos');
    } catch (e) {}
    store.set('offline', null);
    $('vjBar').style.width = '0';
    VJ.estadoOff();
  },
  /* itinerario en PDF */
  paradas(c, d, n) {
    const N = Object.values((NEAR || {})[c] || {}),
      o = [],
      g = [];
    d.itin.slice(0, n).forEach((x, i) => {
      const u = g[g.length - 1];
      u && u.c === x.c ? u.d.push(i) : g.push({ c: x.c, d: [i] });
    });
    g.forEach((s) => {
      const q = norm(s.c)
        .split(/\s*[\/,(]\s*|\s+y\s+/)[0]
        .trim();
      if (q.length < 3 || VAGO.test(q)) return;
      const e = (PEXT[c] || {})[q],
        m = N.find((x) => norm(x[0]) === q) || (e && [s.c, ...e]),
        L = d.places.filter((p) => p.lat != null),
        p = m ? null : L.find((p) => norm(p.n).includes(q)) || L.find((p) => norm(p.city).includes(q));
      if (m || p) o.push({ c: s.c, d: s.d, lat: m ? m[1] : p.lat, lng: m ? m[2] : p.lng });
    });
    return o;
  },
  mapa(c, d, P, anc?) {
    if (!P.length) return null;
    const gi = c === 'FJ' || c === 'KI',
      ln = (x) => (x < 0 && gi ? x + 360 : x),
      la = P.map((p) => p.lat),
      k = Math.cos((((Math.min(...la) + Math.max(...la)) / 2) * Math.PI) / 180);
    const X = P.map((p) => ln(p.lng) * k),
      Y = P.map((p) => -p.lat),
      cx = (Math.min(...X) + Math.max(...X)) / 2,
      cy = (Math.min(...Y) + Math.max(...Y)) / 2;
    let w = Math.max((Math.max(...X) - Math.min(...X)) * 1.35, 0.6),
      t = Math.max((Math.max(...Y) - Math.min(...Y)) * 1.45, 0.3);
    if (P.length === 1) {
      const v = (d.meta.path.match(/-?[\d.]+(?=,)/g) || []).map((x) => ln(+x) * k);
      let a = 1e9,
        b = -1e9;
      v.forEach((x) => {
        a = Math.min(a, x);
        b = Math.max(b, x);
      });
      w = Math.max(w, Math.min(5, (b - a) * 1.2));
    }
    if (w / t < 2) w = t * 2;
    else t = w / 2;
    const u = w / (anc || 640),
      tr = sv('g', { transform: `scale(${k},-1)` }, sv('path', { d: d.meta.path }));
    if (gi) tr.append(sv('path', { d: d.meta.path, transform: 'translate(360,0)' }));
    tr.setAttribute('fill', '#efe8dc');
    tr.setAttribute('stroke', '#8a7a5c');
    tr.setAttribute('stroke-width', String(u));
    const pl = sv('polyline', {
      points: X.map((x, i) => x + ',' + Y[i]).join(' '),
      fill: 'none',
      stroke: '#b3342d',
      'stroke-width': String(1.8 * u),
      'stroke-dasharray': `${5 * u} ${4 * u}`,
    });
    const s = sv(
      'svg',
      { viewBox: `${cx - w / 2} ${cy - t / 2} ${w} ${t}`, class: 'mapa', role: 'img', 'aria-label': 'Mapa de la ruta' },
      tr,
      pl,
    );
    if (P.length > 1 && !MOV.quieto()) {
      pl.setAttribute('pathLength', '1');
      const a = pl.animate(
        [
          { strokeDasharray: '1 1', strokeDashoffset: 1 },
          { strokeDasharray: '1 1', strokeDashoffset: 0 },
        ],
        { duration: 700, easing: MOV.curva },
      );
      a.onfinish = a.oncancel = () => pl.removeAttribute('pathLength');
    }
    const pt = [];
    X.forEach((x, i) => {
      const z = pt.find((z) => Math.hypot(z.x - x, z.y - Y[i]) < 20 * u);
      const l = P[i].n || i + 1;
      z ? z.n.includes(l) || z.n.push(l) : pt.push({ x, y: Y[i], n: [l] });
    });
    pt.forEach((z) => {
      const l = z.n.join('·'),
        r = (l.length > 2 ? 9 + l.length * 2.2 : 10) * u,
        tx = sv('text', {
          x: String(z.x),
          y: String(z.y + 3.8 * u),
          'text-anchor': 'middle',
          'font-size': String(11 * u),
          'font-family': 'Arial,sans-serif',
          'font-weight': '700',
          fill: '#fff',
        });
      tx.textContent = l;
      s.append(
        sv('ellipse', {
          cx: String(z.x),
          cy: String(z.y),
          rx: String(r),
          ry: String(10 * u),
          fill: '#b3342d',
          stroke: '#fff',
          'stroke-width': String(1.5 * u),
        }),
        tx,
      );
    });
    return s;
  },
  hoteles(c, d, P) {
    const N = (NEAR || {})[c] || {},
      ya = new Set(),
      o = [];
    P.forEach((s) => {
      const A = d.aloj
        .filter((a) => a.lv === S.lv && N[a.z] && !ya.has(a.n))
        .map((a) => ({ a, km: kmd([s.lat, s.lng], [N[a.z][1], N[a.z][2]]) }))
        .filter((x) => x.km < 40)
        .sort((x, y) => x.a.p - y.a.p)
        .slice(0, 2);
      A.forEach((x) => {
        ya.add(x.a.n);
        o.push(x.a);
      });
    });
    return o;
  },
  async armar() {
    const codes = [...planCodes()];
    let ds;
    ds = await Promise.all(codes.map(getData));
    IT.data = Object.fromEntries(codes.map((c, i) => [c, ds[i]]));
    await nLoad();
    const p = Math.max(1, PLAN.pers),
      per = (d) => d.dia[S.lv] + (p === 1 ? d.solo[S.lv] : 0),
      dys = (c, d) => (PLAN.days[c] != null ? PLAN.days[c] : d.itin.length),
      D_ = (n) => n + (n === 1 ? ' día' : ' días');
    let sum = 0,
      dd = 0;
    const rows = codes.map((c, i) => {
      const n = dys(c, ds[i]),
        v = per(ds[i]) * n * p;
      sum += v;
      dd += n;
      return [byCode[c].name + ' · ' + D_(n) + ' × ' + usd(per(ds[i])) + (p > 1 ? ' × ' + p + ' pers.' : ''), v];
    });
    const fl = PLAN.fly * p,
      imp = ((sum + fl) * PLAN.imp) / 100,
      tot = sum + fl + imp;
    if (fl) rows.push(['Vuelos y traslados entre países', fl]);
    rows.push(['Imprevistos ' + PLAN.imp + '%', imp]);
    const fila = (a, b) => h('tr', null, h('td', null, a), h('td', null, b)),
      K = [
        h('h1', null, 'Mi viaje'),
        h(
          'p',
          null,
          D_(dd) +
            ' en ' +
            codes.map((c) => byCode[c].name).join(', ') +
            ' · ' +
            p +
            (p === 1 ? ' persona' : ' personas') +
            ' · nivel ' +
            LVN[S.lv] +
            ' · creado el ' +
            new Date().toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' }),
        ),
        h('h2', null, 'Costo estimado'),
        h(
          'table',
          null,
          ...rows.map((r) => fila(r[0], clp(r[1]))),
          h('tr', { class: 'tot' }, h('td', null, 'Total'), h('td', null, clp(tot) + ' (' + usd(tot) + ')')),
        ),
        h(
          'p',
          { class: 'nota' },
          fl
            ? 'Los vuelos son el monto que escribiste en Mi viaje.'
            : 'No incluye vuelos: puedes sumarlos en Mi viaje.',
        ),
      ];
    codes.forEach((c, i) => {
      const d = ds[i],
        n = dys(c, d),
        mio = IT.propio(c, d) || AGE.hay(c, d),
        A = mio ? IT.dias(c, d) : [],
        Q = mio ? IT.puntos(c, d, -1) : [],
        P = Q.length ? Q : VJ.paradas(c, d, n),
        m = VJ.mapa(c, d, P),
        H = VJ.hoteles(c, d, P),
        L = favsOf(c)
          .map((id) => d.places.find((x) => x.id === id))
          .filter(Boolean),
        s = h('section', { class: 'pais' }, h('h2', null, i + 1 + '. ' + byCode[c].name + ' · ' + D_(n)));
      if (m)
        s.append(
          m,
          h(
            'p',
            { class: 'nota' },
            mio && Q.length ? 'Los números del mapa son los días.' : P.map((x, j) => j + 1 + ' ' + x.c).join('  ·  '),
          ),
        );
      s.append(h('h3', null, 'Día por día'));
      const fe = (j) => {
        const f = IT.fecha(c, j);
        return f ? ' (' + f + ')' : '';
      };
      if (mio)
        A.forEach((x, j) => {
          const e = h('p', { class: 'dia' }, h('b', null, 'Día ' + (j + 1) + fe(j) + '. '));
          if (AGE.lista(c, d, j).length) AGE.pdf(e, c, d, j);
          else e.append(d.itin[j] ? 'Sin lugares propios. Idea: ' + d.itin[j].c + '. ' + d.itin[j].t : 'Libre.');
          s.append(e);
        });
      else
        d.itin.slice(0, n).forEach((x, j) => {
          const e = h('p', { class: 'dia' }, h('b', null, 'Día ' + (j + 1) + fe(j) + ' · ' + x.c + '. '), x.t);
          if (x.q && x.q.length) {
            e.append(h('br'), h('span', { class: 'nota' }, 'Google Maps: '));
            x.q.forEach((q, z) => {
              if (z) e.lastChild.after(' · ');
              e.append(h('a', { href: maps(q) }, q));
            });
          }
          s.append(e);
        });
      if (!mio && n > d.itin.length)
        s.append(
          h(
            'p',
            { class: 'dia' },
            h('b', null, (n - d.itin.length === 1 ? 'Día ' + n : 'Días ' + (d.itin.length + 1) + ' a ' + n) + '. '),
            'Libre: el recorrido sugerido tiene ' + D_(d.itin.length) + '.',
          ),
        );
      if (L.length)
        s.append(
          h('h3', null, 'Lugares que guardaste'),
          h(
            'table',
            null,
            ...L.map((x) =>
              fila(
                h('span', null, h('b', null, x.n), ' · ' + x.city + (x.approx ? ' (ubicación aproximada)' : '')),
                h('a', { href: maps(x.q) }, 'Google Maps'),
              ),
            ),
          ),
        );
      s.append(h('h3', null, 'Hoteles cerca de la ruta, nivel ' + LVN[S.lv]));
      s.append(
        H.length
          ? h(
              'table',
              null,
              ...H.map((a) =>
                fila(
                  h(
                    'span',
                    null,
                    h('a', { href: a.u || maps(a.n + ' ' + a.z) }, a.n),
                    ' · ' + a.z,
                    h('br'),
                    h('span', { class: 'nota' }, a.s || ''),
                  ),
                  clp(a.p) + ' por noche',
                ),
              ),
            )
          : h(
              'p',
              { class: 'nota' },
              'No hay hoteles de este nivel guardados cerca de estas ciudades. Revisa la pestaña Dormir.',
            ),
      );
      K.push(s);
    });
    if (PLAN.notas)
      K.splice(2, 0, h('h2', null, 'Notas del viaje'), h('p', { style: 'white-space:pre-line' }, PLAN.notas));
    const RV = HER.lee('reservas').L.slice().sort(RSV.ord),
      fc = (f) => HER.fecha(f).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' });
    if (RV.length)
      K.push(
        h('h2', null, 'Reservas'),
        h('p', { class: 'nota' }, 'Sin códigos de confirmación: quedan solo en este equipo.'),
        h(
          'table',
          null,
          ...RV.map((x) =>
            h(
              'tr',
              null,
              h(
                'td',
                null,
                h('b', null, RSV.K[x.k][0] + ': ' + x.t),
                x.dir ? h('span', null, ' · ' + x.dir) : null,
                x.c ? h('span', { class: 'nota' }, ' · ' + byCode[x.c].name) : null,
              ),
              h('td', null, (x.f2 ? fc(x.f) + ' – ' + fc(x.f2) : fc(x.f)) + (x.h ? ' ' + x.h : '')),
            ),
          ),
        ),
      );
    try {
      const G = await getG(),
        Veq = HER.lee('valija'),
        q = { C: codes, D: Object.fromEntries(codes.map((c, i) => [c, ds[i]])) },
        T = EQU.arma(q, Veq, G)
          .o.filter((x) => !Veq.off[x.id])
          .concat(Veq.own || []);
      if (T.length) {
        K.push(h('h2', null, 'Equipaje'));
        EQU.G.forEach((g) => {
          const L = T.filter((x) => x.g === g);
          if (L.length)
            K.push(h('h3', null, g), h('p', null, L.map((x) => x.t + (x.ca > 1 ? ' ×' + x.ca : '')).join(' · ')));
        });
      }
    } catch (e) {}
    K.push(
      h(
        'p',
        { class: 'nota' },
        'En los países donde repartiste lugares, los días son los tuyos; en los demás, es la ruta sugerida recortada a los días que elegiste. Precios estimados; los hoteles son sugerencias para 2 adultos en las fechas consultadas, no reservas. Confirma visas, precios y horarios antes de viajar.',
      ),
    );
    return K;
  },
  async pdf() {
    const msg = $('vjPdf');
    if (!planCodes().length) {
      msg.textContent = 'Primero marca lugares con la estrella o agrega un país al plan.';
      return;
    }
    msg.textContent = 'Preparando…';
    const r = $('printDoc');
    try {
      r.replaceChildren(...(await VJ.armar()));
    } catch (e) {
      msg.textContent = 'No se pudo cargar algún país. Revisa tu conexión.';
      return;
    }
    if (VJ.claude) {
      try {
        await VJ.bajar(
          'mi-viaje-' + VJ.hoyF() + '.html',
          '<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Mi viaje</title><style>body{max-width:760px;margin:24px auto;padding:0 16px}' +
            VJ.css() +
            '</style><body id="printDoc">' +
            r.innerHTML +
            '</body></html>',
          'text/html',
        );
        msg.textContent = 'Abre el archivo descargado e imprímelo como PDF.';
      } catch (e) {
        msg.textContent = 'No se descargó. Desde la dirección web del Atlas el PDF sale directo.';
      }
      return;
    }
    document.body.classList.add('vjp');
    const t = document.title;
    document.title = 'Mi viaje ' + VJ.hoyF();
    msg.textContent = 'En la ventana de impresión elige «Guardar como PDF».';
    addEventListener(
      'afterprint',
      () => {
        document.title = t;
      },
      { once: true },
    );
    setTimeout(() => print(), 100);
  },
  css: () =>
    estilosViajar
      .replace(/@media print\{([\s\S]*)\}\s*$/, '$1')
      .replace(/^.*body\.vjp>.*$/gm, '')
      .replace(/body\.vjp /g, ''),
};

export function buildViajar() {
  const sec = $('s-viaje');
  if (!sec || $('vjBox')) return;
  const btn = (t, f, p?, id?) =>
    h('button', { class: 'btn sm' + (p ? '' : ' ghost'), type: 'button', id: id || null, on: { click: f } }, t);
  const file = h('input', {
    type: 'file',
    accept: '.json,application/json',
    style: 'display:none',
    'aria-label': 'Archivo de respaldo',
    on: {
      change: (e) => {
        const f = e.target.files[0];
        if (f)
          VJ.importar(f).finally(() => {
            e.target.value = '';
          });
      },
    },
  });
  const off = VJ.claude
    ? [
        h(
          'p',
          { class: 'm' },
          'Disponible en la dirección web del Atlas. Para llevar tus lugares, guarda un respaldo aquí y cárgalo allá.',
        ),
        h(
          'div',
          { class: 'links' },
          h('a', { class: 'btn sm ghost', href: VJ.web, target: '_blank', rel: 'noopener' }, 'Abrir el Atlas web'),
        ),
      ]
    : [
        h(
          'p',
          { class: 'm' },
          'Descarga los países de Mi viaje: unos 10 MB más 2 MB por país. Google Maps, los enlaces y las fotos de los rankings necesitan internet.',
        ),
        h('div', { class: 'm', id: 'vjOff', role: 'status' }),
        h('div', { class: 'barra' }, h('i', { id: 'vjBar' })),
        h(
          'div',
          { class: 'links' },
          btn('Guardar países', () => VJ.guardar(), 1, 'vjGo'),
          btn('Borrar descarga', VJ.borrarOff),
        ),
        h(
          'p',
          { class: 'm' },
          'Para tenerlo como app: en Android, menú de Chrome e «Instalar app». En iPhone, Compartir y «Agregar a inicio»; ábrelo desde ese ícono y guarda los países ahí.',
        ),
      ];
  sec.append(
    h(
      'div',
      { class: 'vj', id: 'vjBox' },
      h('h3', { class: 'sub' }, 'Preparar el viaje'),
      h(
        'div',
        { class: 'vjg' },
        h(
          'div',
          { class: 'box' },
          h('h3', null, 'Respaldo'),
          h(
            'p',
            { class: 'm' },
            'Guarda en un archivo tus estrellas, tu plan, tus gastos y tu diario con fotos. Sirve para recuperarlos o abrirlos en otro equipo.',
          ),
          h('div', { class: 'm', id: 'vjResp' }),
          h(
            'div',
            { class: 'links' },
            btn('Guardar respaldo', VJ.exportar, 1),
            btn('Cargar respaldo', () => file.click()),
            file,
          ),
          h('div', { id: 'vjConf', role: 'status' }),
        ),
        h('div', { class: 'box' }, h('h3', null, 'Usar sin internet'), ...off),
        h(
          'div',
          { class: 'box' },
          h('h3', null, 'Itinerario en PDF'),
          h(
            'p',
            { class: 'm' },
            'Días, mapa de la ruta, lugares guardados, hoteles, reservas, equipaje y costos de Mi viaje. Los códigos de las reservas no van en el PDF.',
          ),
          h('div', { class: 'links' }, btn('Crear itinerario', VJ.pdf, 1)),
          h('div', { class: 'm', id: 'vjPdf', role: 'status' }),
        ),
      ),
    ),
  );
  VJ.estado();
  if (!VJ.claude) VJ.estadoOff();
}

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarBuildViajar() {
  buildViajar();
  if (!VJ.claude && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
