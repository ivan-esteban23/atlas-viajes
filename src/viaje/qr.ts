import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { $, h, sv } from '../nucleo/dom';
import { D, S, ponFavs } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { ponerRenderAll, renderAll } from '../nucleo/navegacion';
import { mini, ponerMini } from '../nucleo/piezas';
import { PLAN, favsOf, planCodes, savePlan } from '../nucleo/plan';
import { ponerRenderLlegada, renderLlegada } from '../pantallas/cuando';
import { IT } from '../pantallas/mi-viaje';
import { ponerRenderMundo, renderMundo } from '../pantallas/mundo';
import { MNO } from './a-mano';
import { BAN } from './banderas';
import { COM } from './compartir';
import { CTO } from './contactos';
import { EMB } from './embajadas';
import { HAL } from './encontrar-destino';
import { SOS } from './ficha-emergencia';
import { FOT } from './fotos';
import { GUI } from './guia-visas';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { MAL } from './si-algo-sale-mal';
import { PTE } from './tu-pasaporte';
import { TRI } from './varios-viajes';
import { VIS } from './vistas';

/* ===== código QR propio (modo byte, corrección baja), para no depender de ningún servicio ===== */
export const QR = {
  E: [
    0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30,
    30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  B: [
    0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19,
    19, 20, 21, 22, 24, 25,
  ],
  crudos(v) {
    let r = (16 * v + 128) * v + 64;
    if (v > 1) {
      const n = Math.floor(v / 7) + 2;
      r -= (25 * n - 10) * n - 55;
      if (v > 6) r -= 36;
    }
    return r;
  },
  mul(a, b) {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      z ^= ((b >>> i) & 1) * a;
    }
    return z;
  },
  hace(txt) {
    const D = [...new TextEncoder().encode(txt)];
    let v = 1;
    const cap = (v) => Math.floor(QR.crudos(v) / 8) - QR.E[v] * QR.B[v];
    while (v < 41 && 4 + (v < 10 ? 8 : 16) + D.length * 8 > cap(v) * 8) v++;
    if (v > 40) return null;
    const b = [],
      p = (x, n) => {
        for (let i = n - 1; i >= 0; i--) b.push((x >>> i) & 1);
      };
    p(4, 4);
    p(D.length, v < 10 ? 8 : 16);
    D.forEach((x) => p(x, 8));
    const T = cap(v) * 8;
    p(0, Math.min(4, T - b.length));
    p(0, (8 - (b.length % 8)) % 8);
    for (let k = 0xec; b.length < T; k ^= 0xfd) p(k, 8);
    const C = [];
    for (let i = 0; i < b.length; i += 8) C.push(parseInt(b.slice(i, i + 8).join(''), 2));
    /* bloques con su corrección, intercalados */
    const nb = QR.B[v],
      el = QR.E[v],
      tot = Math.floor(QR.crudos(v) / 8),
      cor = nb - (tot % nb),
      sl = Math.floor(tot / nb),
      g = Array(el).fill(0);
    g[el - 1] = 1;
    let r = 1;
    for (let i = 0; i < el; i++) {
      for (let j = 0; j < el; j++) {
        g[j] = QR.mul(g[j], r);
        if (j + 1 < el) g[j] ^= g[j + 1];
      }
      r = QR.mul(r, 2);
    }
    const Q = [];
    for (let i = 0, k = 0; i < nb; i++) {
      const d = C.slice(k, (k += sl - el + (i < cor ? 0 : 1))),
        e = Array(el).fill(0);
      d.forEach((x) => {
        const f = x ^ e.shift();
        e.push(0);
        g.forEach((c, j) => (e[j] ^= QR.mul(c, f)));
      });
      if (i < cor) d.push(-1);
      Q.push(d.concat(e));
    }
    const R = [];
    for (let i = 0; i < Q[0].length; i++) Q.forEach((q) => q[i] >= 0 && R.push(q[i]));
    const n = v * 4 + 17,
      m = Array.from({ length: n }, () => Array(n).fill(0)),
      F = m.map((x) => x.slice()),
      pon = (x, y, d) => {
        m[y][x] = d ? 1 : 0;
        F[y][x] = 1;
      };
    for (let i = 0; i < n; i++) {
      pon(6, i, i % 2 === 0);
      pon(i, 6, i % 2 === 0);
    }
    [
      [3, 3],
      [n - 4, 3],
      [3, n - 4],
    ].forEach(([x, y]) => {
      for (let a = -4; a < 5; a++)
        for (let c = -4; c < 5; c++) {
          const k = Math.max(Math.abs(a), Math.abs(c)),
            X = x + c,
            Y = y + a;
          if (X >= 0 && X < n && Y >= 0 && Y < n) pon(X, Y, k !== 2 && k !== 4);
        }
    });
    if (v > 1) {
      const q = Math.floor(v / 7) + 2,
        st = v === 32 ? 26 : Math.ceil((n - 13) / (q * 2 - 2)) * 2,
        P = [6];
      for (let x = n - 7; P.length < q; x -= st) P.splice(1, 0, x);
      P.forEach((x, i) =>
        P.forEach((y, j) => {
          if (!((i === 0 && j === 0) || (i === 0 && j === q - 1) || (i === q - 1 && j === 0)))
            for (let a = -2; a < 3; a++)
              for (let c = -2; c < 3; c++) pon(x + c, y + a, Math.max(Math.abs(a), Math.abs(c)) !== 1);
        }),
      );
    }
    const fmt = (k) => {
      const d = (1 << 3) | k;
      let r = d;
      for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const z = ((d << 10) | r) ^ 0x5412,
        t = (i) => (z >>> i) & 1;
      for (let i = 0; i < 6; i++) pon(8, i, t(i));
      pon(8, 7, t(6));
      pon(8, 8, t(7));
      pon(7, 8, t(8));
      for (let i = 9; i < 15; i++) pon(14 - i, 8, t(i));
      for (let i = 0; i < 8; i++) pon(n - 1 - i, 8, t(i));
      for (let i = 8; i < 15; i++) pon(8, n - 15 + i, t(i));
      pon(8, n - 8, 1);
    };
    fmt(0);
    if (v > 6) {
      let r = v;
      for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
      const z = (v << 12) | r;
      for (let i = 0; i < 18; i++) {
        const a = n - 11 + (i % 3),
          c = Math.floor(i / 3);
        pon(a, c, (z >>> i) & 1);
        pon(c, a, (z >>> i) & 1);
      }
    }
    let i = 0;
    for (let x = n - 1; x > 0; x -= 2) {
      if (x === 6) x = 5;
      for (let w = 0; w < n; w++)
        for (let j = 0; j < 2; j++) {
          const X = x - j,
            Y = ((x + 1) & 2) === 0 ? n - 1 - w : w;
          if (!F[Y][X] && i < R.length * 8) {
            m[Y][X] = (R[i >>> 3] >>> (7 - (i & 7))) & 1;
            i++;
          }
        }
    }
    /* la máscara con menos manchas y rachas */
    const K = [
        (x, y) => (x + y) % 2,
        (x, y) => y % 2,
        (x) => x % 3,
        (x, y) => (x + y) % 3,
        (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
        (x, y) => ((x * y) % 2) + ((x * y) % 3),
        (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2,
        (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2,
      ],
      cam = (k) => {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!F[y][x] && K[k](x, y) === 0) m[y][x] ^= 1;
      },
      nota = () => {
        let s = 0,
          o = 0;
        for (let y = 0; y < n; y++) {
          let a = 1,
            c = 1;
          for (let x = 0; x < n; x++) {
            o += m[y][x];
            if (x) {
              m[y][x] === m[y][x - 1] ? (++a === 5 ? (s += 3) : a > 5 && s++) : (a = 1);
              m[x][y] === m[x - 1][y] ? (++c === 5 ? (s += 3) : c > 5 && s++) : (c = 1);
            }
            if (x && y && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x] && m[y][x] === m[y - 1][x - 1]) s += 3;
          }
        }
        return s + Math.floor(Math.abs(o * 20 - n * n * 10) / (n * n)) * 10;
      };
    let be = 0,
      mi = 1e9;
    for (let k = 0; k < 8; k++) {
      cam(k);
      fmt(k);
      const s = nota();
      if (s < mi) {
        mi = s;
        be = k;
      }
      cam(k);
    }
    cam(be);
    fmt(be);
    return m;
  },
  svg(txt) {
    const m = QR.hace(txt);
    if (!m) return null;
    const n = m.length;
    let d = '';
    m.forEach((f, y) =>
      f.forEach((x, i) => {
        if (x) d += `M${i + 4} ${y + 4}h1v1h-1z`;
      }),
    );
    return sv(
      'svg',
      {
        viewBox: `0 0 ${n + 8} ${n + 8}`,
        role: 'img',
        'aria-label': 'Código QR del enlace',
        'shape-rendering': 'crispEdges',
      },
      sv('rect', { width: String(n + 8), height: String(n + 8), fill: '#fff' }),
      sv('path', { d, fill: '#000' }),
    );
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarQR() {
  /* ===== compartir: el enlace puede llevar también los lugares de cada día y tu nombre ===== */
  COM.cla = (s) => {
    let a = 7;
    for (const c of s) a = (a * 31 + c.charCodeAt(0)) >>> 0;
    return (a % 1679616).toString(36).padStart(4, '0');
  };
  {
    const en = COM.enlace;
    COM.enlace = function (q, o) {
      const u = new URL(en(q));
      if (o && o.lug) {
        const L = q.C.map((c) =>
          IT.dias(c, q.D[c])
            .map((d) => d.map(COM.cla).join(''))
            .join('-')
            .replace(/-+$/, ''),
        );
        if (L.some(Boolean)) u.searchParams.set('dd', L.join('.'));
      }
      if (o && o.de) u.searchParams.set('de', o.de);
      return u.href;
    } as any;
  }
  COM.abre = async function () {
    if (!planCodes().length) {
      toast('Primero agrega un país a tu plan');
      return;
    }
    let X;
    try {
      X = await COM.datos();
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const hay = X.q.C.some((c) => IT.dias(c, X.q.D[c]).some((d) => d.length)),
      t = COM.texto(X),
      a = h('textarea', { readonly: '', 'data-nt': true, rows: '6', 'aria-label': IDM.t('Texto para compartir') }),
      de = h('input', { type: 'text', maxlength: '30', autocomplete: 'off', value: store.get('nombre', '') }),
      lu = h('input', { type: 'checkbox' }),
      qr = h('div', { class: 'qr' }),
      wa = h('a', { class: 'btn', target: '_blank', rel: 'noopener' }, 'WhatsApp'),
      ma = h('a', { class: 'btn ghost' }, 'Correo');
    lu.checked = hay;
    let u = '';
    const cp = (x, m) =>
        navigator.clipboard
          ? navigator.clipboard.writeText(x).then(
              () => toast(m),
              () => {
                a.select();
                toast('No se pudo copiar');
              },
            )
          : a.select(),
      ho = () => {
        const n = de.value.trim();
        store.set('nombre', n);
        u = (COM.enlace as any)(X.q, { lug: lu.checked, de: n });
        a.value = t + '\n\n' + u;
        const s = QR.svg(u);
        qr.replaceChildren(s || '');
        wa.href = 'https://wa.me/?text=' + encodeURIComponent(a.value);
        ma.href = 'mailto:?subject=' + encodeURIComponent(IDM.t('Mi viaje')) + '&body=' + encodeURIComponent(a.value);
      };
    de.addEventListener('input', ho);
    lu.addEventListener('change', ho);
    ho();
    HAL.dia(
      'Compartir tu viaje',
      h(
        'div',
        { class: 'cog' },
        h(
          'div',
          null,
          h(
            'p',
            { class: 'm' },
            'Quien abra el enlace verá tu ruta y podrá sumarla a su plan o guardarla aparte. No incluye tus notas, gastos, reservas, documentos ni los lugares que agregaste tú.',
          ),
          h(
            'p',
            { class: 'nota2' },
            'Es una copia de este momento: no se actualiza sola si después cambias el viaje. No hay cuentas ni sincronización en vivo.',
          ),
          h('label', { class: 'field' }, 'De parte de (opcional)', de),
          hay
            ? h('label', { class: 'trc' }, lu, h('span', null, 'Incluir los lugares que elegiste para cada día'))
            : null,
          a,
        ),
        h(
          'figure',
          { class: 'coq' },
          qr,
          h('figcaption', { class: 'm' }, 'Pídele que apunte la cámara de su teléfono aquí.'),
        ),
      ),
      h(
        'div',
        { class: 'links' },
        wa,
        ma,
        navigator.share && !VJ.claude
          ? HER.btn(
              'Más opciones',
              () => navigator.share({ title: IDM.t('Mi viaje'), text: t, url: u }).catch(() => {}),
              'ghost',
            )
          : null,
        HER.btn('Copiar todo', () => cp(a.value, 'Copiado'), 'ghost'),
        HER.btn('Copiar solo el enlace', () => cp(u, 'Enlace copiado'), 'ghost'),
      ),
    );
  };
  /* al abrir un enlace: se muestra completo y la persona decide; nada se guarda antes */
  COM.llega = function () {
    const p = new URLSearchParams(location.search),
      s = p.get('plan');
    if (!s) return;
    const dd = (p.get('dd') || '').slice(0, 6000).split('.'),
      de = (p.get('de') || '').replace(/\s+/g, ' ').trim().slice(0, 30),
      ini = HER.esF(p.get('ini')) ? p.get('ini') : '',
      ya = new Set(),
      L = s
        .split('.')
        .slice(0, 40)
        .map((x, i) => {
          const m = /^([A-Z]{2})(\d{1,3})$/.exec(x);
          return m && byCode[m[1]] && +m[2] <= 120 && !ya.has(m[1]) && ya.add(m[1])
            ? {
                c: m[1],
                k: +m[2],
                d: (dd[i] || '')
                  .split('-')
                  .slice(0, +m[2])
                  .map((y) => y.match(/[0-9a-z]{4}/g) || []),
                it: [],
              }
            : null;
        })
        .filter(Boolean);
    ['plan', 'dd', 'de', 'ini'].forEach((k) => p.delete(k));
    history.replaceState(history.state, '', location.pathname + (p.size ? '?' + p : '') + location.hash);
    if (!L.length) return;
    const n = L.reduce((a, x) => a + x.k, 0),
      con = L.filter((x) => x.d.some((y) => y.length)),
      favs = (x) => [...new Set(x.it.flat())],
      B = [],
      d = HAL.dia(
        'Te compartieron un viaje',
        de ? h('p', { class: 'lde' }, 'De parte de ', HER.nt('b', de)) : null,
        h(
          'ul',
          { class: 'llg' },
          ...L.map((x, i) =>
            h(
              'li',
              { style: '--i:' + i, 'data-c': x.c },
              mini(x.c, h('div', { class: 'mfo' })),
              h('div', { class: 'lln' }, h('b', null, byCode[x.c].name), ((x as any).b = h('div'))),
              h('span', null, x.k + (x.k === 1 ? ' día' : ' días')),
            ),
          ),
        ),
        h(
          'p',
          { class: 'm' },
          h('span', null, 'En total ' + n + (n === 1 ? ' día' : ' días')),
          ini ? HER.nt('span', ' · ' + HER.largo(ini)) : null,
        ),
        h(
          'div',
          { class: 'links' },
          ...(B.push(
            HER.btn('Sumar a mi plan', () => {
              L.forEach((x) => {
                const f = favs(x);
                if (!PLAN.order.includes(x.c)) {
                  PLAN.order.push(x.c);
                  PLAN.days[x.c] = x.k;
                  if (f.length) {
                    PLAN.it = PLAN.it || {};
                    PLAN.it[x.c] = x.it;
                  }
                }
                if (f.length) ponFavs(x.c, [...new Set([...favsOf(x.c), ...f])]);
              });
              if (ini && !HER.esF(PLAN.ini)) PLAN.ini = ini;
              savePlan();
              d.close();
              VIS.abre('plan');
              toast('Agregado a Mi viaje');
            }),
            HER.btn(
              'Guardar como viaje aparte',
              () => {
                const v = TRI.lee(),
                  id = 'v' + HER.id(),
                  D_ = {
                    'atlas-plan': JSON.stringify({
                      order: L.map((x) => x.c),
                      days: Object.fromEntries(L.map((x) => [x.c, x.k])),
                      pers: 1,
                      imp: PLAN.imp,
                      fly: PLAN.fly,
                      it: Object.fromEntries(L.filter((x) => favs(x).length).map((x) => [x.c, x.it])),
                      ini,
                    }),
                  };
                L.forEach((x) => {
                  const f = favs(x);
                  if (f.length) D_['atlas-favs-' + x.c] = JSON.stringify(f);
                });
                v.L.push({ id, n: de ? IDM.t('Viaje de') + ' ' + de : IDM.t('Viaje compartido'), d: D_ });
                TRI.pasa(v, id);
              },
              'ghost',
            ),
          ),
          B),
          HER.btn('Ahora no', () => d.close(), 'ghost'),
        ),
        con.length
          ? h('p', { class: 'nota2' }, '«Guardar como viaje aparte» no toca tu plan: lo encuentras en Mis viajes.')
          : null,
      );
    /* los lugares llegan en claves cortas: se buscan en los datos de cada país */
    if (con.length) {
      B.forEach((b) => (b.disabled = true));
      Promise.all(
        con.map(async (x) => {
          try {
            const D_ = await getData(x.c),
              M = Object.fromEntries(D_.places.map((q) => [COM.cla(q.id), q]));
            x.it = x.d.map((y) =>
              y
                .map((k) => M[k])
                .filter(Boolean)
                .map((q) => q.id),
            );
            const N = x.it
                .map((y, i) => [i, y.map((id) => D_.places.find((q) => q.id === id).n)])
                .filter((y) => y[1].length),
              t = favs(x).length;
            if (t)
              (x as any).b.append(
                h(
                  'details',
                  null,
                  h('summary', null, t === 1 ? '1 lugar' : t + ' lugares'),
                  h(
                    'ol',
                    { class: 'lld' },
                    ...N.map(([i, y]) =>
                      h(
                        'li',
                        null,
                        h('b', null, 'Día ' + (i + 1)),
                        h('span', null, ...y.flatMap((z, j) => [j ? ', ' : null, h('span', null, z)])),
                      ),
                    ),
                  ),
                ),
              );
          } catch (e) {
            (x as any).b.append(h('small', { class: 'm' }, 'No se pudieron cargar sus lugares'));
          }
        }),
      ).then(() => B.forEach((b) => (b.disabled = false)));
    }
  };
  /* ===== enganches ===== */
  {
    (HER.sano as any).sos = (v) => {
      v = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
      return Object.fromEntries(
        SOS.K.filter(([k]) => typeof v[k] === 'string' && v[k]).map(([k]) => [k, v[k].slice(0, 120)]),
      );
    };
    HER.une['atlas-sos'] = (a, b) => ({ ...(HER.sano as any).sos(b), ...(HER.sano as any).sos(a) });
    (HER.sano as any).pasaporte = (v) => (PTE.L[v] ? v : '');
    HER.une['atlas-pasaporte'] = (a, b) => (HER.sano as any).pasaporte(a) || (HER.sano as any).pasaporte(b);
    const m0 = mini;
    ponerMini(function (c, el) {
      el = m0(c, el);
      const b = BAN.e(c, 'bfm');
      if (b) {
        el.classList.add('cbf');
        el.append(b);
      }
      return el;
    });
    const mu = renderMundo;
    ponerRenderMundo(function () {
      mu();
      document.querySelectorAll('#wList [data-c]').forEach((b) => {
        const x = BAN.e((b as any).dataset.c, 'bfw');
        if (x) b.prepend(x);
      });
    });
    /* portada y botón del país */
    const ra = renderAll,
      pon = () => {
        let a = $('cBf'),
          b = $('hBf');
        if (a) a.remove();
        if (b) b.remove();
        a = BAN.e(S.c);
        b = BAN.e(S.c, 'hbf');
        if (a) {
          a.id = 'cBf';
          $('cBtn').prepend(a);
        }
        if (b) {
          b.id = 'hBf';
          $('hName').before(b);
        }
      };
    ponerRenderAll(function () {
      ra();
      pon();
    });
    if (typeof D !== 'undefined' && D) pon();
    const so = MNO.sos;
    MNO.sos = function (o, c) {
      const b = so(o, c);
      b.append(
        h(
          'div',
          { class: 'links' },
          HER.btn('🆘 Ficha de emergencia', () => SOS.abre(c)),
          HER.btn('Si algo sale mal', () => MAL.abre(), 'ghost'),
          HER.btn('Contactos del viaje', () => CTO.abre(), 'ghost'),
        ),
      );
      return h('div', null, b, EMB.caja(c));
    };
    /* en «Al llegar», acceso a la ficha y a la guía del viaje */
    const ll = renderLlegada;
    ponerRenderLlegada(async function () {
      const c = S.c;
      await ll();
      const o = $('llegOut');
      if (S.c !== c || !o.children.length) return;
      const x = o.querySelector('.lgx');
      if (x) x.remove();
      o.append(
        h(
          'article',
          { class: 'box lleg lgx' },
          h(
            'div',
            { class: 'lh' },
            h('span', { 'aria-hidden': 'true' }, '🆘'),
            h('h3', null, 'Emergencias y embajada'),
          ),
          h(
            'div',
            { class: 'lt' },
            h('p', null, 'Números locales, tu embajada y tus datos en una imagen para llevar en el teléfono.'),
          ),
          h(
            'div',
            { class: 'links' },
            HER.btn('Abrir la ficha', () => SOS.abre(c)),
            HER.btn(
              'Visas y enchufes',
              () => {
                GUI.x = c;
                VIS.abre('guia');
              },
              'ghost',
            ),
          ),
        ),
      );
    });
    const ha = HAL.arma;
    HAL.arma = async function () {
      await ha();
      const z = $('jueB');
      if (z && !$('banB')) {
        const b = HER.btn('🚩 Banderas', () => BAN.juego(), 'ghost');
        b.id = 'banB';
        z.parentNode.append(b);
      }
    };
    const ac = document.querySelector('footer .wrap>p:last-child');
    if (ac)
      ac.append(
        ' ',
        h('span', null, 'Banderas:'),
        ' ',
        h(
          'a',
          { class: 'lnk', href: 'data/BANDERAS.txt', target: '_blank', rel: 'noopener' },
          'flag-icons, circle-flags',
        ),
        ' (MIT).',
      );
  }
  /* la clave de colores por país ya no se usa */
  try {
    localStorage.removeItem('atlas-tema');
  } catch (e) {}
  /* ===== tus propios lugares: se suman a los del país y sirven en Explorar, el mapa, el buscador y el plan ===== */
  FOT.usadas = () =>
    new Set([
      ...HER.lee('diario').flatMap((e) => e.ph),
      ...HER.lee('lugares')
        .map((x) => x.ph)
        .filter(Boolean),
    ]);
  FOT.limpia = async function () {
    try {
      if (!store.get('diario', null) && !store.get('lugares', null)) return;
      const u = FOT.usadas(),
        K: any = await FOT.usa('readonly', (s) => s.getAllKeys()),
        v = K.filter((k) => !u.has(k) && Date.now() - parseInt(String(k).slice(0, 8), 36) > 864e5);
      if (v.length) await FOT.usa('readwrite', (s) => v.forEach((k) => s.delete(k)));
    } catch (e) {}
  };
  FOT.todas = async function () {
    const o = {};
    for (const id of FOT.usadas()) {
      const v = await FOT.lee(id);
      if (v) o[id] = v;
    }
    return o;
  };
}
