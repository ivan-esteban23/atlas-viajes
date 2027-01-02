import { ACM8 } from '../animaciones/copiloto-9';
import { MAN } from '../datos/paises';
import { NOT } from './llevar-a-notion';
import { RCB } from './recibos-y-garantias-de-compras';
import { TXF } from './tax-free-y-devolucion-de-iva';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { CACHE } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { norm } from '../nucleo/texto';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R9 } from '../viaje/ayudas-ronda-9';
import { BOL } from '../viaje/boletas';
import { CPR } from '../viaje/compras';
import { FZ } from '../viaje/formularios';
import { FOT } from '../viaje/fotos';
import { GAS } from '../viaje/gastos';
import { HER } from '../viaje/herramientas';
import { NUB } from '../viaje/nube';
import { VJ } from '../viaje/preparar';
import { DZ } from '../viaje/ventana';

/* 7. Archivador de boletas. Los archivos van en su propia base: FOT.limpia no la toca */
export const ABO: any = {
  k: 'r9-boletas',
  PDF: 10 * 1048576,
  TY: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' },
  E: { g: 'Gasto', c: 'Compra', r: 'Garantía de compra', x: 'Tax-free' },
  sano: (x) => {
    const t = R9.tx(x.t, 80),
      f = R9.fe(x.f),
      ty = R9.de(x.ty, ABO.TY, '');
    return t && f && ty
      ? {
          t,
          f,
          ty,
          sz: R9.en(x.sz, 0, 5e7, 0),
          p: R9.mo(x.p),
          c: R9.pa(x.c),
          cat: GAS.C.includes(x.cat) ? x.cat : 'Otros gastos',
          et: R9.tx(x.et, 40),
          g: R9.enlOk(x.g),
          co: R9.enlOk(x.co),
          ga: R9.ref(x.ga),
          tf: R9.ref(x.tf),
        }
      : null;
  },
  db() {
    return (
      ABO.p ||
      (ABO.p = new Promise((ok, no) => {
        const r = indexedDB.open('atlas-r9-boletas', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('archivos');
        r.onsuccess = () => ok(r.result);
        r.onerror = r.onblocked = () => no(r.error || new Error('sin base'));
      }).catch((e) => {
        ABO.p = null;
        throw e;
      }))
    );
  },
  async usa(m, f) {
    const d = await ABO.db();
    return new Promise((ok, no) => {
      const t = d.transaction('archivos', m),
        r = f(t.objectStore('archivos'));
      t.oncomplete = () => ok(r && r.result);
      t.onerror = t.onabort = () => no(t.error || new Error('sin espacio'));
    });
  },
  async lee(id) {
    try {
      const v = await ABO.usa('readonly', (s) => s.get(id));
      return v instanceof Blob ? v : null;
    } catch (e) {
      return null;
    }
  },
  pon: (id, b) => ABO.usa('readwrite', (s) => s.put(b, id)),
  quita: (id) => ABO.usa('readwrite', (s) => s.delete(id)).catch(() => {}),
  de64(u) {
    const [c, d] = u.split(',');
    return new Blob([NUB.de64(d)], { type: c.slice(5, c.indexOf(';')) });
  },
  a64: (b) =>
    new Promise((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = () => no(r.error);
      r.readAsDataURL(b);
    }),
  async esPdf(b) {
    return new TextDecoder().decode(await b.slice(0, 5).arrayBuffer()) === '%PDF-';
  },
  peso: (n) => (n < 1048576 ? Math.max(n ? 1 : 0, Math.round(n / 1024)) + ' KB' : FZ.n(n / 1048576, 1) + ' MB'),
  /* devuelve un Blob listo o un texto de error */
  async prepara(f) {
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
      if (f.size > ABO.PDF) return 'El PDF pesa más de 10 MB.';
      return (await ABO.esPdf(f)) ? new Blob([f], { type: 'application/pdf' }) : 'Ese PDF no se pudo abrir.';
    }
    if (!/^image\//.test(f.type) || /svg/.test(f.type)) return 'Ese archivo no sirve. Elige una foto o un PDF.';
    try {
      return ABO.de64(await FOT.achica(f));
    } catch (e) {
      return 'Esa foto no se pudo abrir. Prueba con JPG o PNG.';
    }
  },
  /* lo propio y las fotos de Gastos, en una sola lista */
  todas() {
    const L = R9.lee(ABO.k).L.map((x) => ({ ...x }));
    HER.lee('gastos')
      .L.filter((e) => e.bo)
      .forEach((e) =>
        L.push({
          id: 'g~' + e.id,
          e,
          t: e.t || IDM.t(e.cat),
          f: e.f,
          p: e,
          c: e.c || '',
          cat: e.cat,
          et: '',
          g: R9.enl(e.id),
        }),
      );
    return L.sort((a, b) => (a.f < b.f ? 1 : a.f > b.f ? -1 : 0));
  },
  async blob(x) {
    if (!x.e) return ABO.lee(x.id);
    const v = await FOT.lee(x.e.bo);
    return v && /^data:image\//.test(v) ? ABO.de64(v) : null;
  },
  sin() {
    const u = new Set(R9.lee(ABO.k).L.map((x) => R9.suelto(x.g)));
    return R9.gastos().filter((e) => !e.bo && !u.has(e.id));
  },
  /* a qué está enlazada cada boleta */
  fuentes: () => ({
    g: R9.gastos().map((e) => [e.id, R9.gnom(e), e]),
    c: CPR.lee().L.map((e) => [e.id, e.t + ' · ' + IDM.nom(e.c), e]),
    r: RCB.lee().map((e) => [e.id, e.t + ' · ' + R9.f(e.fl), e]),
    x: TXF.lee().map((e) => [e.id, e.t + ' · ' + GAS.plata(e.m, e.cur), e]),
  }),
  C: { g: 'g', c: 'co', r: 'ga', x: 'tf' },
  val: (x, k) => (k === 'g' || k === 'c' ? R9.suelto(x[ABO.C[k]]) : x[ABO.C[k]] || ''),
  enlaces(x, F) {
    return Object.keys(ABO.E)
      .map((k) => {
        const raw = x[ABO.C[k]];
        if (!raw) return null;
        const e = F[k].find((e) => e[0] === ABO.val(x, k));
        return { k, e, otro: !e && (k === 'g' || k === 'c') && !ABO.val(x, k) };
      })
      .filter(Boolean);
  },
  /* una boleta enlazada a una garantía que vence en 3 a 7 días; los últimos 2 ya los avisa Recibos y garantías */
  ev(a, b) {
    const G = RCB.lee();
    return R9.lee(ABO.k)
      .L.map((x) => [x, G.find((g) => g.id === x.ga)])
      .filter(([, g], i, L) => g && !g.ok && g.fl >= a && g.fl <= b && L.findIndex((z) => z[1] === g) === i)
      .map(([x, g]) => ({
        g: 'bol',
        id: x.id,
        f: g.fl,
        t: x.t,
        p: x.p,
        i: '🗂️',
        sub: 'Boleta con plazo por vencer',
        go: () => ABO.abre(),
      }));
  },
  celda(v) {
    let s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  },
  async zip() {
    const L = ABO.todas();
    if (!L.length) {
      toast('No hay boletas para descargar');
      return;
    }
    const F = ABO.fuentes(),
      Z = [],
      R = [
        ['Fecha', 'Tienda', 'Monto', 'Moneda', 'País', 'Categoría', 'Etiqueta', 'Enlaces', 'Archivo']
          .map((t) => ABO.celda(IDM.t(t)))
          .join(','),
      ];
    for (const [i, x] of L.entries()) {
      const b = await ABO.blob(x),
        n = b
          ? 'boletas/' +
            x.f +
            '_' +
            (i + 1) +
            '_' +
            (norm(x.t)
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '')
              .slice(0, 40) || 'boleta') +
            '.' +
            (ABO.TY[b.type] || 'jpg')
          : '';
      if (b) Z.push({ name: n, data: new Uint8Array(await b.arrayBuffer()) });
      R.push(
        [
          x.f,
          x.t,
          x.p ? x.p.m : '',
          x.p ? x.p.cur : '',
          x.c ? IDM.nom(x.c) : '',
          IDM.t(x.cat),
          x.et,
          ABO.enlaces(x, F)
            .filter((e) => e.e)
            .map((e) => IDM.t(ABO.E[e.k]) + ': ' + e.e[1])
            .join(' | '),
          n,
        ]
          .map(ABO.celda)
          .join(','),
      );
    }
    try {
      await VJ.bajar(
        'atlas-boletas-' + FZ.hoy() + '.zip',
        NOT.zip([{ name: 'boletas.csv', data: '\ufeff' + R.join('\r\n') }, ...Z]),
        'application/zip',
      );
    } catch (e) {
      toast('No se pudo guardar');
    }
  },
  async baja(x, b) {
    try {
      await VJ.bajar('boleta-' + x.f + '.' + ABO.TY[b.type], b, b.type);
    } catch (e) {
      toast('No se pudo guardar');
    }
  },
  async ver(x) {
    if (x.e) return BOL.ver(x.e);
    const b = await ABO.lee(x.id),
      u = b ? URL.createObjectURL(b) : '',
      pdf = x.ty === 'application/pdf';
    const d = DZ.dia(
      'Boleta',
      h('p', { class: 'm' }, R9.nt('span', x.t + ' · ' + R9.f(x.f) + (x.p ? ' · ' + R9.$(x.p) : ''))),
      !b
        ? R9.nota('El archivo de esta boleta no está en este equipo.')
        : pdf
          ? R9.nota('Esta boleta es un PDF. Ábrelo o descárgalo.')
          : h('div', { class: 'bov' }, h('img', { src: u, alt: IDM.t('Foto de la boleta') })),
      b
        ? R9.acc(
            pdf ? h('a', { class: 'btn', href: u, target: '_blank', rel: 'noopener' }, 'Abrir PDF') : null,
            HER.btn('Descargar', () => ABO.baja(x, b), 'ghost'),
          )
        : null,
    );
    d.addEventListener('close', () => {
      if (u) setTimeout(() => URL.revokeObjectURL(u), pdf ? 6e5 : 500);
    });
  },
  async borra(x, pin) {
    const b = await ABO.lee(x.id);
    if (
      !R9.cambia(
        ABO.k,
        (V) => {
          V.L = V.L.filter((y) => y.id !== x.id);
        },
        '',
        pin,
      )
    )
      return;
    await ABO.quita(x.id);
    HER.deshacer('Borrado', async () => {
      try {
        if (b) await ABO.pon(x.id, b);
        R9.guarda(ABO.k, x, pin, '');
      } catch (e) {
        toast('No se pudo guardar: falta espacio en este navegador');
      }
    });
  },
  abre() {
    const U = [];
    const limpia = () => {
        while (U.length) URL.revokeObjectURL(U.pop());
      },
      url = (b) => {
        const u = URL.createObjectURL(b);
        U.push(u);
        return u;
      };
    return R9.abre(
      'Archivador de boletas',
      'Guarda fotos y PDF de tus boletas, aunque no tengan un gasto anotado.',
      (P, pin, st) => {
        limpia();
        const A = ABO.todas(),
          F = ABO.fuentes(),
          S_ = ABO.sin(),
          q = (st.q = st.q || { t: '', c: '', cat: '', et: '' }),
          sz = A.reduce((a, x) => a + (x.sz || 0), 0);
        const hoja = h('b'),
          cnt = R9.nt('strong', A.length);
        if (st.mov) {
          st.mov = 0;
          ACM8.entra(hoja, cnt);
        }
        const esp = R9.nt('span', ABO.peso(sz));
        Promise.all(A.filter((x) => x.e).map(ABO.blob)).then((B) => {
          const n = B.reduce((a, b) => a + (b ? b.size : 0), 0);
          if (n) esp.textContent = ABO.peso(sz + n);
        });
        const form = (x) => {
          let nuevo = null;
          const prev = h('div', { class: 'r5l' }),
            fi = h('input', {
              type: 'file',
              accept: 'image/*,application/pdf,.pdf',
              'aria-label': 'Foto o PDF de la boleta',
              style: 'display:none',
              on: {
                change: async () => {
                  const f = fi.files[0];
                  fi.value = '';
                  if (!f) return;
                  const r = await ABO.prepara(f);
                  if (typeof r === 'string') {
                    prev.replaceChildren(h('span', { class: 'err', role: 'alert' }, r));
                    return;
                  }
                  nuevo = r;
                  prev.replaceChildren(
                    r.type === 'application/pdf'
                      ? R9.nt('b', 'PDF')
                      : h('img', {
                          src: url(r),
                          alt: IDM.t('Foto de la boleta'),
                          style: 'height:72px;border-radius:8px',
                        }),
                    R9.nt('span', ABO.peso(r.size)),
                  );
                },
              },
            });
          const pa = [
            ...P.q.C,
            ...MAN.map((m) => m.code)
              .filter((c) => !P.q.C.includes(c))
              .sort((a, b) => IDM.nom(a).localeCompare(IDM.nom(b), IDM.loc)),
          ].map((c) => [c, IDM.nom(c)]);
          const o = { f: FZ.hoy(), cat: 'Compras', c: P.x ? P.x.c : P.q.C[0] || '', ...x },
            E = Object.keys(ABO.E).map((k) => {
              const raw = x[ABO.C[k]],
                v = ABO.val(x, k),
                ot = raw && !F[k].some((e) => e[0] === v);
              o['e' + k] = ot ? '~' : v;
              return [
                'e' + k,
                {
                  g: 'Enlazar con un gasto',
                  c: 'Enlazar con una compra',
                  r: 'Enlazar con una garantía',
                  x: 'Enlazar con un tax-free',
                }[k],
                'S',
                {
                  w: 1,
                  z: 'Sin enlazar',
                  O: [
                    ...(ot ? [['~', IDM.t('Enlace de otro viaje o borrado')]] : []),
                    ...F[k].map((e) => [e[0], e[1]]),
                  ],
                },
              ];
            });
          return R9.form(
            x.id ? 'Editar boleta' : 'Nueva boleta',
            [
              [
                '',
                '',
                'x',
                {
                  e: h(
                    'div',
                    { class: 'r9w' },
                    fi,
                    R9.acc(R9.b(x.id ? 'Cambiar archivo' : 'Elegir foto o PDF', () => fi.click())),
                    prev,
                  ),
                },
              ],
              ['t', 'Tienda', 't', { r: 1, w: 1, p: 'Ej.: farmacia del centro' }],
              ['f', 'Fecha', 'f', { r: 1 }],
              ['cat', 'Categoría', 's', { O: GAS.C.map((c) => [c, c]) }],
              ['p', 'Monto (opcional)', 'm', { pa: o.c, c: P.x && CACHE[o.c] ? (CACHE[o.c].meta.cur || [])[0] : '' }],
              ['c', 'País', 'S', { O: pa, z: 'Sin país' }],
              ['et', 'Etiqueta (opcional)', 't', { m: 40, p: 'Ej.: trabajo' }],
              ...E,
            ],
            o,
            async (r, mal) => {
              if (!x.id && !nuevo) return mal('', 'Elige una foto o un PDF.');
              const y = { ...r, id: x.id || HER.id(), ty: nuevo ? nuevo.type : x.ty, sz: nuevo ? nuevo.size : x.sz };
              Object.keys(ABO.E).forEach((k) => {
                const v = r['e' + k],
                  c = ABO.C[k];
                delete y['e' + k];
                y[c] = v === '~' ? x[c] : k === 'g' || k === 'c' ? R9.enl(v) : v;
              });
              const viejo = nuevo && x.id ? await ABO.lee(x.id) : null,
                sinEsp = 'No hay espacio para guardar la boleta. Lo que escribiste sigue aquí.';
              if (nuevo)
                try {
                  await ABO.pon(y.id, nuevo);
                } catch (e) {
                  return mal('', sinEsp);
                }
              if (!x.id) {
                st.mov = 1;
                st.foco = '.r9arch';
              }
              if (!R9.hecho(ABO.k, y, st, pin, '')) {
                st.mov = 0;
                st.foco = '';
                if (nuevo) {
                  if (viejo) await ABO.pon(y.id, viejo).catch(() => {});
                  else await ABO.quita(y.id);
                }
                return mal('', sinEsp);
              }
              HER.deshacer('Guardado', async () => {
                if (x.id) {
                  if (viejo) await ABO.pon(x.id, viejo).catch(() => {});
                  R9.guarda(ABO.k, x, pin, '');
                } else if (
                  R9.cambia(
                    ABO.k,
                    (V) => {
                      V.L = V.L.filter((z) => z.id !== y.id);
                    },
                    '',
                    pin,
                  )
                )
                  ABO.quita(y.id);
              });
              try {
                navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {});
              } catch (e) {}
            },
            st.cierra,
          );
        };
        const carta = (x) => {
          const pdf = x.ty === 'application/pdf',
            m = h(
              'button',
              { type: 'button', class: 'r9min', 'aria-label': 'Ver esta boleta', on: { click: () => ABO.ver(x) } },
              R9.nt('span', pdf ? 'PDF' : '🧾'),
            );
          if (!pdf)
            ABO.blob(x).then((b) => {
              if (b && m.isConnected) {
                m.style.backgroundImage = `url("${url(b)}")`;
                m.replaceChildren();
              }
            });
          return h(
            'div',
            { class: 'r5c' },
            h(
              'div',
              { class: 'r9lado' },
              m,
              h(
                'div',
                null,
                h('div', { class: 'r5h' }, R9.nt('b', x.t), x.p ? R9.nt('b', R9.$(x.p)) : null),
                h(
                  'div',
                  { class: 'r5l' },
                  R9.nt('span', R9.f(x.f) + (x.c ? ' · ' + IDM.nom(x.c) : '') + ' ·'),
                  h('span', null, x.cat),
                ),
                x.et || x.e
                  ? R9.tags(
                      x.et ? h('span', { class: 'r5e', 'data-nt': true }, document.createTextNode(x.et)) : null,
                      x.e ? R5.et('Foto guardada en Gastos') : null,
                    )
                  : null,
                x.e
                  ? null
                  : ABO.enlaces(x, F).map((e) =>
                      h(
                        'div',
                        { class: 'r5l' },
                        h('span', null, ABO.E[e.k]),
                        R9.nt('span', '·'),
                        e.e ? R9.nt('b', e.e[1]) : h('span', null, e.otro ? 'En otro viaje' : 'Ya no existe'),
                      ),
                    ),
              ),
            ),
            R9.acc(
              R9.b('Abrir', () => ABO.ver(x)),
              x.e ? null : R9.b('Editar', () => st.edita(x)),
              x.e
                ? null
                : R9.b('Borrar', () => {
                    if (st.ed && st.ed.id === x.id) st.ed = null;
                    ABO.borra(x, pin);
                  }),
            ),
          );
        };
        const res = h('div'),
          filtra = () => {
            const t = norm(q.t.trim()),
              L = A.filter(
                (x) =>
                  (!q.c || x.c === q.c) &&
                  (!q.cat || x.cat === q.cat) &&
                  (!q.et || x.et === q.et) &&
                  (!t ||
                    norm([x.t, x.et, x.f, IDM.t(x.cat), x.c ? IDM.nom(x.c) : '', x.p ? x.p.m : ''].join(' ')).includes(
                      t,
                    )),
              );
            res.replaceChildren(
              ...(L.length
                ? [
                    R9.lin(
                      'Boletas encontradas:',
                      L.length + (L.some((x) => x.p) ? ' · ' + R9.tot(R9.suma(L.map((x) => x.p))) : ''),
                    ),
                    ...L.map(carta),
                  ]
                : [h('p', { class: 'm' }, 'Ninguna boleta coincide.')]),
            );
          };
        const u = (k) => [...new Set(A.map((x) => x[k]).filter(Boolean))],
          bus = h('input', {
            type: 'search',
            placeholder: 'Tienda, etiqueta o país',
            value: q.t || null,
            on: {
              input: (e) => {
                q.t = e.target.value;
                filtra();
              },
            },
          }),
          cam = (k) => (v) => {
            q[k] = v;
            filtra();
          };
        if (A.length) filtra();
        const det = S_.length
          ? R9.det(
              'Gastos sin boleta',
              S_.length,
              h(
                'div',
                { class: 'fzl' },
                ...S_.slice(0, 100).map((e) =>
                  h(
                    'div',
                    { class: 'fzi' },
                    h('div', null, R9.nt('b', e.t || IDM.t(e.cat)), R9.nt('small', R9.f(e.f) + ' · ' + R9.$(e))),
                    R9.b('Agregar boleta', () =>
                      st.edita({ t: e.t || '', f: e.f, p: R9.mo(e), c: e.c || '', cat: e.cat, g: R9.enl(e.id) }),
                    ),
                  ),
                ),
              ),
            )
          : null;
        return [
          h(
            'div',
            { class: 'r9arch' },
            h('div', { class: 'r9caj', 'aria-hidden': 'true' }, hoja, h('i')),
            h(
              'div',
              null,
              h('span', { class: 'r9cnt' }, cnt),
              h('small', null, h('span', null, 'Espacio usado:'), R9.nt('span', ' '), esp),
            ),
            A.length ? R9.b('Descargar todo en ZIP', () => ABO.zip()) : null,
          ),
          R9.alta(st, 'Agregar una boleta', form),
          A.length
            ? [
                h(
                  'div',
                  { class: 'form' },
                  FZ.ancho('Buscar', bus),
                  FZ.campo(
                    'País',
                    R9.selN(
                      u('c').map((c) => [c, IDM.nom(c)]),
                      q.c,
                      'Todos',
                      cam('c'),
                    ),
                  ),
                  FZ.campo('Categoría', R9.sel([['', 'Todas'], ...u('cat').map((c) => [c, c])], q.cat, cam('cat'))),
                  u('et').length
                    ? FZ.campo(
                        'Etiqueta',
                        R9.selN(
                          u('et').map((c) => [c, c]),
                          q.et,
                          'Todas',
                          cam('et'),
                        ),
                      )
                    : null,
                ),
                res,
              ]
            : st.ed
              ? null
              : R5.vacio('🗂️', 'Tu archivador está vacío', 'Agrega la foto o el PDF de una boleta.'),
          det,
        ];
      },
      {
        libre: 1,
        fin: () => setTimeout(limpia, 600),
        n: [
          R9.nota(
            'Las fotos se achican y pierden sus datos de ubicación. Los PDF pueden pesar hasta 10 MB. Los datos los escribes tú: el Atlas no lee el texto de la boleta. Guardar una boleta no crea un gasto.',
          ),
        ],
      },
    );
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarABO() {
  R9.S[ABO.k] = ABO.sano;
}
