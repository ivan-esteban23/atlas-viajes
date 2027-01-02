import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { PRE } from './presupuesto';
import { REV } from './revision';
import { PTE } from './tu-pasaporte';
import { mas1 } from './utiles';

/* ===== cinco funciones más: días permitidos, viaje en auto, escala larga, qué hacemos ahora y dejar el hotel ===== */

/* --- días permitidos: compara el plan con el máximo por país. Los plazos salen de las fichas de Visas y salud (pasaporte chileno) --- */
export const DIP = {
  S: 'AT BE BG CH CZ DE DK EE ES FI FR GR HR HU IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK XI MC SM'.split(' '),
  /* países que cuentan sus días juntos */
  J: { US: 'US PR', GB: 'GB SC WA', GT: 'GT SV HN NI', AU: 'AU XT' },
  M: {
    14: 'OM',
    21: 'DM',
    30: 'BZ SZ VC EG RW DO AW CW UZ LA IN LK MV MY KH CN PH ID SG JO VU FM NU PW TV ZW MO KZ KG TJ AZ',
    31: 'CK',
    42: 'LC',
    60: 'WS PG',
    90: 'MA KE TZ ZA NA BW ZM TN SY MG RE MU US PR GT HN SV NI PA GD MQ GP JM BS CU AR BO PE CO BR UY PY MN TW JP KR VN TH AE AL BA ME TR IE PF KI MH GL FO RU GE MK RS CY NZ UG HK AD MD TC KN MZ NC',
    120: 'AM FJ',
    180: 'KY MX CR EC CA GB SC WA',
  },
  max(c) {
    for (const k in DIP.M) if (DIP.M[k].split(' ').includes(c)) return +k;
    return 0;
  },
  gr(c) {
    return DIP.S.includes(c) ? 'S' : Object.keys(DIP.J).find((k) => DIP.J[k].split(' ').includes(c)) || c;
  },
  ue: () => ['ES', 'IE'].includes(PTE.c()),
  lee() {
    const v = store.get('estadias', []);
    return (Array.isArray(v) ? v : [])
      .filter((x) => x && typeof x.id === 'string' && HER.esF(x.a) && HER.esF(x.b) && x.a <= x.b)
      .slice(0, 40)
      .map((x) => ({ id: x.id, a: x.a, b: x.b }));
  },
  /* cuántos días del conjunto caen en los 180 que terminan en f */
  cta(X, f) {
    const d = mas1(f, -179);
    let n = 0;
    X.forEach((y) => {
      if (y >= d && y <= f) n++;
    });
    return n;
  },
  /* espacio Schengen: 90 días dentro de 180 seguidos, contando también viajes anteriores */
  sch(Q) {
    const P = Q.filter((x) => DIP.gr(x.c) === 'S'),
      X = new Set(P.map((x) => x.f).filter(Boolean)),
      V = DIP.lee();
    if (!P.length) return null;
    const con = !!P[0].f;
    if (con)
      V.forEach((v) => {
        for (let f = v.a, i = 0; f <= v.b && i < 400; f = mas1(f, 1), i++) X.add(f);
      });
    let mx = 0,
      mal = '';
    if (con)
      P.forEach((x) => {
        const n = DIP.cta(X, x.f);
        if (n > mx) mx = n;
        if (n > 90 && !mal) mal = x.f;
      });
    else mx = P.length;
    let has = '';
    if (con && !mal) {
      const Y = new Set(X);
      let f = P[P.length - 1].f;
      for (let i = 0; i < 200; i++) {
        const g = mas1(f, 1);
        Y.add(g);
        if (DIP.cta(Y, g) > 90) break;
        f = g;
      }
      has = f;
    }
    return {
      n: mx,
      max: 90,
      mal: mal || (!con && mx > 90 ? '1' : ''),
      has,
      C: [...new Set(P.map((x) => x.c))],
      s: 1,
      con,
    };
  },
  arma(q) {
    const Q = HER.dias(q),
      o = [],
      s = DIP.sch(Q),
      ya = new Set();
    if (s && !DIP.ue()) o.push(s);
    if (PTE.c() === 'CL')
      q.C.forEach((c) => {
        const g = DIP.gr(c);
        if (g === 'S' || c === 'CL' || ya.has(g)) return;
        ya.add(g);
        const C = q.C.filter((x) => DIP.gr(x) === g),
          n = Q.filter((x) => C.includes(x.c)).length,
          m = DIP.max(c);
        o.push({ n, max: m, mal: m && n > m ? '1' : '', C });
      });
    return o;
  },
  /* avisos en Revisión */
  rev(q, D_, nt) {
    DIP.arma(q)
      .filter((x) => x.mal)
      .forEach((x) =>
        D_(
          'dias:' + x.C.join() + x.n,
          'mal',
          '🛂',
          'Más días de los permitidos',
          nt((x.s ? 'Schengen' : x.C.map((c) => IDM.nom(c)).join(', ')) + ' · ' + x.n + ' / ' + x.max),
          ['Ver días permitidos', () => DIP.abre()],
        ),
      );
  },
  async abre() {
    let q;
    try {
      q = await HER.datos();
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const out = h('div', { 'aria-live': 'polite' }),
      fila = (x) => {
        const cl = x.mal ? 'mal' : x.max && x.max - x.n <= 2 ? 'ojo' : '';
        return h(
          'div',
          { class: 'dpf ' + cl },
          h(
            'div',
            { class: 'dph' },
            h('b', null, x.s ? 'Espacio Schengen' : byCode[x.C[0]].name),
            HER.nt('strong', x.max ? x.n + ' / ' + x.max : String(x.n)),
          ),
          x.s || x.C.length > 1
            ? h(
                'small',
                null,
                h('span', null, 'Cuentan juntos:'),
                HER.nt('span', ' ' + x.C.map((c) => IDM.nom(c)).join(', ')),
              )
            : null,
          x.max ? PRE.barra(x.n, x.max) : null,
          h(
            'p',
            { class: 'm' },
            !x.max
              ? 'No hay un máximo claro: revísalo en Visas y salud.'
              : x.mal
                ? x.mal.length > 1
                  ? h(
                      'span',
                      null,
                      h('span', null, 'Te pasas del máximo el'),
                      HER.nt('b', ' ' + HER.largo(x.mal, { day: 'numeric', month: 'long', year: 'numeric' })),
                    )
                  : 'Tu plan tiene más días de los permitidos.'
                : cl
                  ? 'Vas muy justo: un atraso te puede dejar fuera de plazo.'
                  : 'Estás dentro del plazo.',
          ),
          x.has && !cl
            ? h(
                'small',
                null,
                h('span', null, 'Si sigues ahí, podrías quedarte hasta el'),
                HER.nt('span', ' ' + HER.largo(x.has, { day: 'numeric', month: 'long', year: 'numeric' })),
              )
            : null,
        );
      },
      a = h('input', { type: 'date' }),
      b = h('input', { type: 'date' }),
      an = h('div'),
      pin = () => {
        const L = DIP.arma(q),
          V = DIP.lee(),
          eu = DIP.ue();
        out.replaceChildren(
          ...(L.length
            ? L.map(fila)
            : [
                h(
                  'p',
                  { class: 'm' },
                  !q.C.length
                    ? 'Agrega un país a tu plan para contar los días.'
                    : eu
                      ? 'Con tu pasaporte no se aplica el límite de 90 días en la Unión Europea.'
                      : PTE.c() === 'CL'
                        ? 'Tu plan no tiene países con límite de días.'
                        : 'Con este pasaporte solo contamos los días del espacio Schengen, y tu plan no lo incluye.',
                ),
              ]),
        );
        an.replaceChildren(
          eu
            ? ''
            : h(
                'details',
                { class: 'dpd', open: V.length ? '' : null },
                h('summary', null, '¿Estuviste en Europa en los últimos 180 días?'),
                h('p', { class: 'm' }, 'Agrega esas fechas: también cuentan para los 90 días.'),
                ...V.map((v) =>
                  h(
                    'div',
                    { class: 'dpv' },
                    HER.nt(
                      'span',
                      REV.fecha(v.a) + ' – ' + HER.largo(v.b, { day: 'numeric', month: 'short', year: 'numeric' }),
                    ),
                    h(
                      'button',
                      {
                        class: 'qx',
                        type: 'button',
                        'aria-label': 'Quitar',
                        on: {
                          click: () => {
                            HER.graba(
                              'estadias',
                              DIP.lee().filter((y) => y.id !== v.id),
                            );
                            pin();
                          },
                        },
                      },
                      '×',
                    ),
                  ),
                ),
                h(
                  'form',
                  {
                    class: 'form',
                    on: {
                      submit: (e) => {
                        e.preventDefault();
                        if (!HER.esF(a.value) || !HER.esF(b.value) || a.value > b.value) {
                          toast('Pon la fecha de entrada y la de salida');
                          return;
                        }
                        HER.graba('estadias', [...DIP.lee(), { id: HER.id(), a: a.value, b: b.value }]);
                        a.value = b.value = '';
                        pin();
                      },
                    },
                  },
                  h('label', { class: 'field' }, 'Día que entraste', a),
                  h('label', { class: 'field' }, 'Día que saliste', b),
                  h('button', { class: 'btn ghost', type: 'submit' }, 'Agregar'),
                ),
              ),
        );
      };
    HAL.dia(
      'Días permitidos',
      h('p', { class: 'm' }, 'Compara los días de tu plan con lo que puedes quedarte como turista en cada país.'),
      PTE.sel(() => pin()),
      out,
      an,
      h(
        'p',
        { class: 'nota2' },
        'Cuentan el día que entras y el que sales. En Schengen son 90 días dentro de cualquier período de 180. Migración decide al llegar: confirma siempre en el sitio oficial.',
      ),
      h(
        'p',
        { class: 'nota2' },
        h(
          'a',
          {
            class: 'lnk',
            href: 'https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/short-stay-calculator_en',
            target: '_blank',
            rel: 'noopener',
          },
          'Calculadora oficial de la Comisión Europea',
        ),
      ),
    ).classList.add('dpl');
    pin();
  },
};
