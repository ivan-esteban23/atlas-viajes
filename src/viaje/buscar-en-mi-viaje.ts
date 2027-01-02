import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { openPlace } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { favsOf } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { IT } from '../pantallas/mi-viaje';
import { AGE } from './agenda';
import { OPC } from './comparar-opciones';
import { CPR } from './compras';
import { HAL } from './encontrar-destino';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { PAG } from './pagos-y-plazos';
import { PLT } from './platos';
import { RSV } from './reservas';
import { REV } from './revision';
import { VIS } from './vistas';

/* --- buscar en mi viaje: todo lo que la persona escribió, en un solo lugar --- */
export const BMV = {
  s: '',
  junta(q) {
    const o = [],
      p = (k, i, t, x, f, n, ir?) => t && o.push({ k, i, t: String(t), x: x || '', f: f || '', n, ir }),
      nom = (c) => (byCode[c] ? IDM.nom(c) : '');
    HER.lee('reservas').L.forEach((r) =>
      p('reservas', RSV.K[r.k][1], r.t, [r.cod, r.nota, nom(r.c)].filter(Boolean).join(' · '), r.f, 'Reserva'),
    );
    PAG.lee().L.forEach((x) =>
      p(
        'pagos',
        PAG.K[x.k][1],
        x.t,
        [x.p && GAS.plata(x.p.m, x.p.cur), x.n].filter(Boolean).join(' · '),
        x.f,
        'Pago o plazo',
      ),
    );
    OPC.lee().L.forEach((x) =>
      p('opciones', '⚖️', x.t, [x.g, x.n, x.p && GAS.plata(x.p.m, x.p.cur)].filter(Boolean).join(' · '), x.f, 'Opción'),
    );
    HER.lee('gastos').L.forEach((x) =>
      p(
        'gastos',
        '💸',
        x.t || IDM.t(x.cat),
        [GAS.plata(x.m, x.cur), x.t ? IDM.t(x.cat) : '', nom(x.c)].filter(Boolean).join(' · '),
        x.f,
        'Gasto',
      ),
    );
    CPR.lee().L.forEach((x) => p('compras', '🛍️', x.t, [x.q, x.d, nom(x.c)].filter(Boolean).join(' · '), '', 'Compra'));
    PLT.lee().L.forEach((x) =>
      p('platos', '🍜', IDM.t(x.n), [x.t, nom(x.c)].filter(Boolean).join(' · '), x.f, 'Plato'),
    );
    HER.lee('tramites').own.forEach((x) => p('tramites', '✅', x.t, '', '', 'Trámite'));
    HER.lee('valija').own.forEach((x) => p('equipaje', '🧳', x.t, '', '', 'Equipaje'));
    HER.lee('diario').forEach((x) =>
      p(
        'diario',
        '📔',
        x.t.split('\n')[0].slice(0, 90) || nom(x.c),
        [x.t.split('\n').slice(1).join(' '), nom(x.c)].filter(Boolean).join(' · '),
        x.f,
        'Nota del diario',
      ),
    );
    HER.lee('lugares').forEach((x) =>
      p('lugares', '📍', x.n, [x.z, x.t, nom(x.c)].filter(Boolean).join(' · '), '', 'Tu lugar', () =>
        openPlace(x.c, x.id),
      ),
    );
    q.C.forEach((c) => {
      const d = q.D[c],
        D_ = IT.dias(c, d);
      AGE.lee()
        .act.filter((a) => a.c === c)
        .forEach((a) =>
          p(
            'plan',
            '🕘',
            a.t,
            [a.h, IDM.t('Día ' + (a.j + 1)), nom(c)].filter(Boolean).join(' · '),
            '',
            'Actividad',
            () => {
              VIS.ver('plan');
              IT.abre(c);
            },
          ),
        );
      favsOf(c)
        .filter((id) => !/^mio-/.test(id))
        .forEach((id) => {
          const x = d.places.find((y) => y.id === id);
          if (!x) return;
          const j = D_.findIndex((y) => y.includes(id));
          p(
            'plan',
            '⭐',
            IDM.t(x.n),
            [IDM.t(x.city), j >= 0 ? IDM.t('Día ' + (j + 1)) : '', nom(c)].filter(Boolean).join(' · '),
            '',
            'Lugar guardado',
            () => openPlace(c, id),
          );
        });
    });
    return o;
  },
  halla(L, s) {
    const P = norm(s).split(/\s+/).filter(Boolean);
    return L.map((x) => {
      const a = norm(x.t),
        b = norm(x.t + ' ' + x.x + ' ' + IDM.t(x.n) + ' ' + (x.f ? x.f + ' ' + HER.largo(x.f) : ''));
      return {
        x,
        s: P.every((w) => b.includes(w)) ? P.reduce((n, w) => n + (a.startsWith(w) ? 3 : a.includes(w) ? 2 : 1), 0) : 0,
      };
    })
      .filter((y) => y.s)
      .sort((a, b) => b.s - a.s || (b.x.f > a.x.f ? 1 : -1))
      .map((y) => y.x);
  },
  async abre() {
    let q;
    try {
      q = await HER.datos();
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const L = BMV.junta(q),
      c = h('div', { class: 'fug', 'aria-live': 'polite' }),
      i = h('input', {
        type: 'search',
        autocomplete: 'off',
        maxlength: '80',
        value: BMV.s || null,
        placeholder: 'Ej.: hotel, código, nombre, fecha',
        'aria-label': 'Buscar en mi viaje',
      }),
      fila = (x) =>
        h(
          'div',
          { class: 'fuf' },
          h(
            'button',
            {
              type: 'button',
              class: 'fun',
              on: {
                click: () => {
                  d.close();
                  x.ir ? x.ir() : VIS.ver(x.k);
                },
              },
            },
            h('i', { 'aria-hidden': 'true' }, x.i),
            h(
              'span',
              null,
              HER.nt('b', x.t),
              h(
                'small',
                null,
                h('span', null, x.n),
                HER.nt('span', [x.f ? ' · ' + REV.fecha(x.f) : '', x.x ? ' · ' + x.x.slice(0, 120) : ''].join('')),
              ),
            ),
          ),
        ),
      pin = () => {
        const s = (BMV.s = i.value.trim());
        if (!s) {
          c.replaceChildren(
            h(
              'p',
              { class: 'm' },
              L.length
                ? 'Busca en tus reservas, pagos, gastos, notas, lugares y listas del viaje abierto.'
                : 'Todavía no hay nada anotado en este viaje.',
            ),
          );
          return;
        }
        const R = BMV.halla(L, s);
        c.replaceChildren(
          R.length
            ? h('p', { class: 'nota2' }, R.length === 1 ? '1 resultado' : R.length + ' resultados')
            : h('p', { class: 'm' }, 'No hay nada con esas palabras en tu viaje.'),
          h('div', { class: 'fus' }, ...R.slice(0, 60).map(fila)),
        );
      },
      d = HAL.dia('Buscar en mi viaje', i, c);
    d.classList.add('fud');
    i.addEventListener('input', pin);
    pin();
    i.focus();
  },
};
