import { ACM8 } from '../animaciones/copiloto-9';
import { CRU } from './compras-en-tu-ruta';
import { CSA } from './cuentas-de-la-casa';
import { CUO } from './cuotas-del-viaje';
import { FIM } from './fechas-importantes';
import { RCB } from './recibos-y-garantias-de-compras';
import { VNT } from './reservas-que-abren-con-fecha';
import { SUS } from './suscripciones-y-pruebas-gratis';
import { VCR } from './vales-y-creditos-por-vencer';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { R9A } from '../viaje/avisos-ronda-9';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R9 } from '../viaje/ayudas-ronda-9';
import { FZ } from '../viaje/formularios';
import { GAS } from '../viaje/gastos';
import { HER } from '../viaje/herramientas';
import { PAG } from '../viaje/pagos-y-plazos';
import { RCP } from '../viaje/plata-por-devolver';
import { RCD } from '../viaje/recordatorios';
import { RSV } from '../viaje/reservas';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* 1. Lo que viene: solo lee */
export const LQV = {
  D: [7, 30, 90],
  G: {
    res: 'Reservas',
    pag: 'Pagos',
    pla: 'Plazos',
    rec: 'Recordatorios',
    abr: 'Reservas que abren',
    gar: 'Garantías',
    fec: 'Fechas importantes',
    sus: 'Suscripciones',
    cas: 'Cuentas de la casa',
    cuo: 'Cuotas',
    val: 'Vales y créditos',
    ent: 'Entregas de compras',
  },
  todo(a, b, T) {
    const o = [],
      d = (f) => f >= a && f <= b,
      pr = (f) => {
        try {
          f();
        } catch (e) {
          console.error(e);
        }
      };
    pr(() =>
      HER.lee('reservas').L.forEach((r) => {
        if (d(r.f))
          o.push({
            g: 'res',
            f: r.f,
            h: r.h,
            t: r.t,
            i: RSV.K[r.k][1],
            sub: RSV.K[r.k][0],
            go: () => R5.ir('reservas'),
          });
      }),
    );
    pr(() =>
      PAG.lee().L.forEach((p) => {
        if (PAG.vivo(p) && d(p.f))
          o.push({
            g: p.k === 'pago' ? 'pag' : 'pla',
            f: p.f,
            t: p.t,
            p: p.p,
            i: PAG.K[p.k][1],
            sub: PAG.K[p.k][0],
            go: () => R5.ir('pagos'),
          });
      }),
    );
    pr(() =>
      RCP.lee().forEach((x) => {
        if (!x.ya && d(x.f))
          o.push({
            g: 'pla',
            f: x.f,
            t: x.p ? IDM.t(x.t) : x.t,
            p: GAS.arma(x.m, x.cur),
            i: '💰',
            sub: 'Plata por recuperar',
            go: () => RCP.abre(),
          });
      }),
    );
    pr(() =>
      RCD.lee().forEach((x) => {
        const f = RCD.dia(x);
        if (!RCD.hecho(x) && d(f))
          o.push({
            g: 'rec',
            f,
            h: x.h,
            t: x.t,
            i: '⏰',
            sub: x.r ? 'Todos los días' : 'Recordatorio',
            go: () => RCD.abre(),
          });
      }),
    );
    pr(() =>
      VNT.lee().forEach((x) => {
        if (!x.ok && d(x.f))
          o.push({ g: 'abr', f: x.f, h: x.h, t: x.t, i: '🎟️', sub: 'Abre la reserva', go: () => VNT.abre() });
      }),
    );
    pr(() =>
      RCB.lee().forEach((x) => {
        if (!x.ok && d(x.fl))
          o.push({ g: 'gar', f: x.fl, t: x.t, i: '🏷️', sub: 'Plazo de cambio o garantía', go: () => RCB.abre() });
      }),
    );
    [FIM, SUS, CSA, CUO, VCR, CRU].forEach((M) => pr(() => o.push(...M.ev(a, b, T))));
    return o.sort((x, y) =>
      x.f < y.f ? -1 : x.f > y.f ? 1 : (x.h || '99') < (y.h || '99') ? -1 : (x.h || '99') > (y.h || '99') ? 1 : 0,
    );
  },
  abre: () =>
    R9.abre(
      'Lo que viene',
      'Todo lo que tiene fecha en los próximos días, en una sola línea de tiempo.',
      (P, pin, st) => {
        const hoy = FZ.hoy(),
          n = st.n || 30,
          A = LQV.todo(hoy, mas1(hoy, n), P.T),
          K = R9A.casos(P.T),
          sil = R9.lee('r9-avisos').ok,
          /* lo vencido y lo que el aviso agrupado adelanta */
          V = [
            ...PAG.lee()
              .L.filter((p) => PAG.vivo(p) && p.f < hoy)
              .map((p) => ({
                g: 'pag',
                f: p.f,
                t: p.t,
                p: p.p,
                i: '💳',
                sub: 'Pago vencido',
                go: () => R5.ir('pagos'),
              })),
            ...CSA.ev(mas1(hoy, -60), mas1(hoy, -1))
              .filter((e) => !e.calla)
              .map((e) => ({ ...e, sub: 'Cuenta vencida' })),
          ],
          X = K.filter((e) => e.g !== 'bol' && e.f > mas1(hoy, n)),
          hay = Object.keys(LQV.G).filter((g) => [...V, ...A, ...X].some((e) => e.g === g));
        if (st.g && !hay.includes(st.g)) st.g = '';
        const fi = (L) => L.filter((e) => !st.g || e.g === st.g),
          fila = (e) =>
            h(
              'button',
              {
                type: 'button',
                class: 'r9tr',
                on: {
                  click: () => {
                    const d = e.go;
                    document.querySelectorAll('dialog.r9d[open]').forEach((z) => (z as any).close());
                    d();
                  },
                },
              },
              R9.nt('i', e.i),
              h(
                'span',
                null,
                R9.nt('b', e.t),
                h('small', null, e.h ? R9.nt('span', e.h + ' · ') : null, h('span', null, e.sub)),
              ),
              e.p ? R9.nt('b', R9.$(e.p)) : null,
            );
        const grupos = (L, cl?) =>
          [...new Set(L.map((e) => e.f))].sort().map((f) => {
            const c = R5.cuando(f);
            return h(
              'div',
              { class: 'r9tg' + (cl ? ' ' + cl : '') },
              h(
                'h4',
                null,
                c ? [h('span', null, c), R9.nt('span', ' · ')] : null,
                R9.nt('span', R9.f(f)),
                R9.dentro(P.T, f) ? [R9.nt('span', ' · '), h('span', null, 'En viaje')] : null,
              ),
              ...L.filter((e) => e.f === f).map(fila),
            );
          });
        const G = [...grupos(fi(V), 'ven'), ...grupos(fi(A)), ...grupos(fi(X))],
          l = h('i', { 'aria-hidden': 'true' });
        if (G.length && ACM8.nuevo('l', n + (st.g || ''))) ACM8.linea(l, G);
        const ids = K.map((e) => e.key);
        if (st.sl)
          requestAnimationFrame(() => {
            const z = document.querySelector('.r9fil');
            if (z) z.scrollLeft = st.sl;
          });
        return [
          DZ.gr(
            'Plazo',
            LQV.D.map((d) => [d, d + ' días']),
            n,
            (d) => {
              st.n = d;
              pin();
            },
          ),
          hay.length > 1
            ? h(
                'div',
                { class: 'r5chips r9fil', role: 'group', 'aria-label': 'Filtrar por tipo' },
                ...['', ...hay].map((g) =>
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'chip',
                      'aria-pressed': (st.g || '') === g,
                      on: {
                        click: (e) => {
                          st.sl = e.currentTarget.parentNode.scrollLeft;
                          st.g = g;
                          pin();
                        },
                      },
                    },
                    g ? LQV.G[g] : 'Todo',
                  ),
                ),
              )
            : null,
          G.length
            ? h('div', { class: 'r9tl' }, l, ...G)
            : R5.vacio(
                '🗓️',
                'Nada con fecha en estos días',
                'Aquí aparecerán tus reservas, pagos, recordatorios y vencimientos.',
              ),
          ids.length
            ? R9.acc(
                R9.calla(
                  ids,
                  ids.every((i) => sil[i]),
                  pin,
                  'Callar el aviso de esta semana',
                ),
              )
            : null,
        ];
      },
      {
        libre: 1,
        sin: 1,
        n: [
          R9.nota(
            'Esta lista solo lee lo que ya anotaste. Toca una fila para abrir su función. Los recordatorios diarios aparecen una vez.',
          ),
        ],
      },
    ),
};
