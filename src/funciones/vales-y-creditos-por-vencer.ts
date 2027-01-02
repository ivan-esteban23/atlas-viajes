import { ACM8 } from '../animaciones/copiloto-9';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R9 } from '../viaje/ayudas-ronda-9';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { PAG } from '../viaje/pagos-y-plazos';
import { RSV } from '../viaje/reservas';

/* 6. Vales y créditos por vencer */
export const VCR = {
  k: 'r9-vales',
  T: {
    aer: ['Crédito de aerolínea', '✈️'],
    mil: ['Millas o puntos', '⭐'],
    reg: ['Tarjeta de regalo', '🎁'],
    cup: ['Cupón', '🏷️'],
  },
  R: { c: 'Hay que comprar antes', v: 'Hay que viajar antes' },
  A: [60, 30, 7],
  sano: (x) => {
    const t = R9.tx(x.t, 80),
      f = R9.fe(x.f);
    return t && f
      ? {
          t,
          k: R9.de(x.k, VCR.T, 'cup'),
          f,
          p: R9.mo(x.p),
          mi: R9.en(x.mi, 1, 1e9, 0),
          o: R9.tx(x.o, 40),
          d: R9.tx(x.d, 80),
          r: R9.de(x.r, VCR.R, 'c'),
          cod: R9.tx(x.cod, 60),
          us: R9.fe(x.us),
        }
      : null;
  },
  val: (x) => (x.p ? R9.$(x.p) : x.mi ? FZ.n(x.mi, 0) + ' ' + IDM.t('millas') : x.o),
  /* escalón de aviso vigente */
  esc: (n) => (n < 0 ? -1 : n <= 7 ? 7 : n <= 30 ? 30 : n <= 60 ? 60 : 0),
  /* vence antes del viaje: por fecha de viaje, si vence antes de partir; por compra, se avisa que hay que usarlo antes */
  antes: (x, T) => !!T && T.a > FZ.hoy() && x.f < T.a,
  uno: (x, o?) => ({
    g: 'val',
    id: x.id,
    f: x.f,
    t: x.t,
    p: x.p,
    v: x.mi || x.o,
    i: VCR.T[x.k][1],
    sub: 'Vence un vale o crédito',
    go: () => VCR.abre(),
    ...o,
  }),
  ev(a, b) {
    return R9.lee(VCR.k)
      .L.filter((x) => !x.us && x.f >= a && x.f <= b)
      .map((x) => VCR.uno(x));
  },
  abre: () =>
    R9.abre(
      'Vales y créditos por vencer',
      'Créditos de aerolínea, millas, tarjetas de regalo y cupones, para usarlos antes de que venzan.',
      (P, pin, st) => {
        const hoy = FZ.hoy(),
          T = P.T,
          A = R9.lee(VCR.k).L.sort((a, b) => (a.f < b.f ? -1 : 1)),
          L = A.filter((x) => !x.us || x.id === st.mov),
          Z = A.filter((x) => x.us && x.id !== st.mov),
          viv = L.filter((x) => !x.us && x.f >= hoy);
        const F = (x) =>
          R9.form(
            x.id ? 'Editar vale' : 'Nuevo vale o crédito',
            [
              ['k', 'Tipo', 's', { O: VCR.T }],
              ['t', 'Nombre', 't', { r: 1, p: 'Ej.: crédito por vuelo cancelado' }],
              ['p', 'Valor (opcional)', 'm'],
              ['mi', 'Millas o puntos (opcional)', 'n', { a: 0, b: 1e9, d: 0 }],
              ['o', 'Otro valor (opcional)', 't', { m: 40, p: 'Ej.: 20 % de descuento' }],
              ['f', 'Fecha en que vence', 'f', { r: 1 }],
              ['r', 'Qué vence', 's', { O: VCR.R }],
              ['d', 'Dónde se usa (opcional)', 't', { w: 1 }],
              ['cod', 'Código (opcional)', 't', { m: 60, w: 1 }],
            ],
            { k: 'aer', r: 'c', ...x, mi: x.mi || null },
            (r) => {
              R9.hecho(VCR.k, { ...r, id: x.id || HER.id(), us: x.us || '' }, st, pin);
            },
            st.cierra,
          );
        const carta = (x) => {
          const n = FZ.entre(hoy, x.f),
            e = VCR.esc(n),
            ver = st.ver === x.id,
            ant = !x.us && n >= 0 && VCR.antes(x, T),
            a = h(
              'div',
              null,
              h('div', { class: 'r5h' }, R9.nt('b', x.t)),
              h(
                'div',
                { class: 'r5l' },
                h('span', null, VCR.T[x.k][0]),
                R9.nt('span', '·'),
                h('span', null, VCR.R[x.r]),
              ),
              x.us ? R9.lin('Usado el:', R9.f(x.us)) : R9.lin('Vence:', R9.f(x.f)),
              x.d ? R9.lin('Dónde se usa:', x.d) : null,
              x.cod
                ? h(
                    'div',
                    { class: 'r5l' },
                    h('span', null, 'Código:'),
                    h('b', { class: 'r9cod', 'data-nt': true }, document.createTextNode(ver ? x.cod : '••••••')),
                  )
                : null,
              x.us
                ? null
                : R9.tags(
                    R5.et(PAG.cuando(x.f), e && e <= 30 ? 'ojo' : ''),
                    ant ? R5.et(x.r === 'v' ? 'Vence antes de tu viaje' : 'Úsalo antes de tu viaje', 'ojo') : null,
                  ),
              R9.acc(
                x.us
                  ? R9.b('Volver a disponible', () => R9.guarda(VCR.k, { ...x, us: '' }, pin))
                  : R9.b(
                      'Marcar usado',
                      () => {
                        st.mov = x.id;
                        R9.guarda(VCR.k, { ...x, us: hoy }, pin, 'Vale marcado como usado');
                      },
                      'sm',
                    ),
                x.cod
                  ? R9.b(ver ? 'Ocultar código' : 'Mostrar código', () => {
                      st.ver = ver ? '' : x.id;
                      pin();
                    })
                  : null,
                x.cod ? R9.b('Copiar código', () => RSV.copia(x.cod)) : null,
                !x.us && x.k === 'aer' ? R9.b('Buscar un vuelo', () => R6.vuelo(P.c, T ? T.a : '')) : null,
                ...R9.ed(VCR.k, x, st, pin),
              ),
            ),
            b = h('div', null, R9.nt('i', VCR.T[x.k][1]), VCR.val(x) ? R9.nt('b', VCR.val(x)) : null);
          if (x.us && st.mov === x.id) ACM8.corta(a, b);
          return h('div', { class: 'r9vale' + (x.us ? ' us' : ''), 'data-id': x.id }, a, b);
        };
        const tot = R9.suma(viv.map((x) => x.p)),
          mi = viv.reduce((a, x) => a + x.mi, 0),
          det = Z.length ? R9.det('Usados', Z.length, ...Z.map(carta)) : null;
        const r = [
          viv.length
            ? h(
                'div',
                { class: 'r6cif' },
                tot ? R7.cif('Valor disponible', R9.tot(tot), 'bien') : null,
                mi ? R7.cif('Millas o puntos', FZ.n(mi, 0)) : null,
                R7.cif('Vigentes', viv.length),
              )
            : null,
          R9.alta(st, 'Agregar un vale', F),
          L.map(carta),
          !L.length && !st.ed ? R5.vacio('🎟️', 'No hay vales por usar', 'Anota tus créditos y su vencimiento.') : null,
          det,
        ];
        st.mov = '';
        return r;
      },
      {
        libre: 1,
        n: [
          R9.nota(
            'Avisa 60, 30 y 7 días antes, y cuando un vale vence antes de tu viaje. Los códigos quedan en este equipo y van en el archivo de «Llevar a otro equipo»: guárdalo en un lugar seguro.',
          ),
        ],
      },
    ),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarVCR() {
  R9.S[VCR.k] = VCR.sano;
}
