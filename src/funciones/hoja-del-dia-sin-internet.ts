import { ACM7 } from '../animaciones/copiloto-8';
import { CLL } from './modo-en-la-calle';
import { SGR } from './seguro-de-viaje-y-asistencia';
import { VHT } from './volver-al-hotel';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { IDM } from '../nucleo/idiomas';
import { MNO } from '../viaje/a-mano';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { CTO } from '../viaje/contactos';
import { FZ } from '../viaje/formularios';
import { FRA } from '../viaje/frases';
import { HER } from '../viaje/herramientas';
import { HOY } from '../viaje/hoy';
import { VJ } from '../viaje/preparar';
import { mas1 } from '../viaje/utiles';

/* 5. Hoja del día sin internet */
export const HSR = {
  k: 'r8-hoja',
  /* secciones: [título, [{n texto propio o nombre, t etiqueta traducible, d detalle, m mapa, tel}]] */
  /* los planes con hora salen en orden de hora; los demás conservan su lugar */
  orden(L) {
    const K = L.map((y, i) => (y.h ? i : -1)).filter((i) => i >= 0),
      S_ = K.map((i) => L[i]).sort((a, b) => (a.h < b.h ? -1 : a.h > b.h ? 1 : 0)),
      o = [...L];
    K.forEach((i, n) => (o[i] = S_[n]));
    return o;
  },
  de(x, q, V = R5.lee(HSR.k), F?) {
    const cod = V.op.cod !== 0,
      L = HSR.orden(HOY.lista(x, q).filter((y) => !(y.r && y.r.k === 'hotel'))),
      r = x.f ? VHT.noche(x.f) : null,
      sale = x.f ? HER.lee('reservas').L.find((y) => y.k === 'hotel' && (y.f2 || mas1(y.f, 1)) === x.f) : null,
      dir = (y) => {
        const d = CLL.dir({ ...y, x });
        return d && d.mia ? d.mia : '';
      },
      res = (y) => [cod && y.cod ? '#' + y.cod : '', dir({ r: y }), y.nota].filter(Boolean).join(' · '),
      mq = (y) => (y.k === 'vuelo' ? '' : dir({ r: y }).replace(/\s*\n\s*/g, ', ') || y.t + ', ' + IDM.nom(y.c || x.c)),
      S_ = [
        [
          'Plan del día',
          L.map((y) => ({
            h: y.h,
            n: R5.txt(y),
            d: y.r
              ? res(y.r)
              : y.p
                ? [y.p.city ? R6.ciu(y.p.city, y.p.mio, x.c) : '', dir(y)].filter(Boolean).join(' · ')
                : '',
            m: y.r ? mq(y.r) : y.p ? y.p.q || y.p.n : '',
          })),
        ],
        ['Dónde duermes', r ? [{ n: r.t, d: res(r), m: mq(r) }] : []],
        ['Dejas este alojamiento', sale ? [{ n: sale.t, d: sale.nota, m: mq(sale) }] : []],
        [
          'Contactos del viaje',
          CTO.lee()
            .filter((c) => c.t && (!c.c || c.c === x.c))
            .slice(0, 8)
            .map((c) => ({ n: c.n, tel: c.t })),
        ],
      ];
    const g = SGR.lee(),
      s = HER.lee('sos'),
      seg = g.tel || s.stel,
      E = [];
    if (seg) E.push({ t: 'Seguro de viaje', d: g.emp || s.seg || '', tel: seg });
    if (s.ctel) E.push({ t: 'Contacto de emergencia', d: s.con || '', tel: s.ctel });
    const o = MNO.J && MNO.J[x.c];
    if (o && o.e) {
      const [n, ...R] = o.e;
      if (n) E.push({ t: R.some(Boolean) ? 'Número general' : 'Policía, ambulancia y bomberos', tel: n });
      R.forEach((v, i) => {
        if (v && v !== n) E.push({ t: MNO.TE[i][0], tel: v });
      });
    }
    S_.push(['Emergencias', E]);
    const t = F && F.P && F.P[x.c] && F.P[x.c][0],
      Fr = t && !FRA.mio(t) && F.L[t];
    if (Fr)
      S_.push([
        'Frases útiles',
        [13, 15, 14].filter((i) => Fr[i]).map((i) => ({ t: F.F[i], n: Fr[i][0], d: Fr[i][1] || '', fr: 1 })) as any,
      ]);
    const A = S_.filter((z) => z[1].length);
    /* la huella no depende del idioma ni de lo que se carga después */
    return {
      A,
      r,
      key:
        R8.dk(x) +
        '|' +
        R8.hu([
          L.map((y) => [y.id, y.h, y.r ? [y.r.t, y.r.cod, y.r.nota] : y.a ? y.a.t : '']),
          r ? [r.id, r.t, r.cod, r.nota] : 0,
          CTO.lee()
            .filter((c) => !c.c || c.c === x.c)
            .map((c) => c.t),
        ]),
    };
  },
  texto(x, o) {
    const t = IDM.t;
    return [
      x.f ? HER.largo(x.f) + ' · ' + IDM.nom(x.c) : IDM.nom(x.c) + ' · ' + t('Día') + ' ' + (x.j + 1),
      ...o.A.map(
        ([n, L]) =>
          t(n).toUpperCase() +
          '\n' +
          L.map(
            (y) =>
              '• ' +
              [y.h, y.t ? t(y.t) + ':' : '', y.n, y.tel, y.d ? '(' + y.d + ')' : ''].filter(Boolean).join(' ') +
              (y.m ? '\n  ' + maps(y.m) : ''),
          ).join('\n'),
      ),
    ].join('\n\n');
  },
  movida: (x, Q) => {
    const i = Q.indexOf(x);
    return (
      (i > 0 && Q[i - 1].c !== x.c) ||
      HER.lee('reservas').L.some((r) => r.f === x.f && /^(vuelo|tren|hotel)$/.test(r.k))
    );
  },
  pend(x, q, Q, V) {
    if (!x || !HSR.movida(x, Q)) return null;
    const o = HSR.de(x, q, V);
    return V.ok[o.key] || V.ok['no' + R8.dk(x)] ? null : o;
  },
  aviso(X) {
    if (!X.Q || !X.q || R5.ahora() < 18 * 60) return [];
    const x = X.Q.find((y) => y.f === mas1(FZ.hoy(), 1)),
      o = HSR.pend(x, X.q, X.Q, R5.lee(HSR.k));
    if (!o) return [];
    return R8.av(
      'h',
      '📄',
      'Mañana te mueves. Guarda tu hoja del día',
      '',
      () => HSR.abre(x.c, x.j),
      R8.no(HSR.k, 'no' + R8.dk(x), 'Hoy no'),
    );
  },
  abre(c0?, j0?) {
    let i = null,
      F = null;
    return R8.abre(
      'Hoja del día sin internet',
      'Lo esencial de un día en una sola hoja, para copiarla o guardarla fuera del Atlas.',
      HSR.k,
      (P, pin, pon) => {
        if (i == null) {
          i = R8.idx(P, c0, j0);
          if (i < 0) i = R7.ini(P);
        }
        const x = P.Q[i],
          V = R5.lee(HSR.k),
          o = HSR.de(x, P.q, V, F),
          ok = !!V.ok[o.key],
          vieja = !ok && Object.keys(V.ok).some((k) => k.startsWith(R8.dk(x) + '|')),
          g = () => {
            if (!ok) R7.marca(HSR.k, o.key, 1, pin, 'Hoja guardada');
          };
        pon(x.c, x.f);
        const off = store.get('offline', null),
          tiene = off && Array.isArray(off.codes) && off.codes.includes(x.c);
        if (!o.A.length)
          return [
            R5.dias(P.Q, i, (v) => {
              i = v;
              pin();
            }),
            R5.vacio(
              '📄',
              'Este día no tiene nada que guardar',
              'Agrega lugares o reservas y aparecerán aquí.',
              HER.btn('Ir al plan', () => R5.ir('plan'), 'ghost sm'),
            ),
          ];
        const hoja = h(
          'div',
          { class: 'r8hoja' },
          h(
            'div',
            { class: 'r5h' },
            HER.nt('b', R7.fecha(x) + (x.f ? ' · ' + IDM.nom(x.c) : '')),
            ok ? R5.et('Guardada', 'bien') : vieja ? R5.et('Cambió desde que la guardaste', 'ojo') : null,
          ),
          ...o.A.map(([n, L]) =>
            h(
              'section',
              null,
              h('h4', null, n),
              ...(L as any).map((y) =>
                h(
                  'div',
                  { class: 'r8fi' },
                  y.h ? HER.nt('b', y.h) : null,
                  h(
                    'div',
                    null,
                    y.t ? h(y.fr ? 'small' : 'span', null, y.t) : null,
                    y.n ? HER.nt('b', y.n) : null,
                    y.d ? HER.nt('small', y.d) : null,
                    y.m ? R6.mapa(y.m, 'Abrir en Google Maps') : null,
                  ),
                  y.tel
                    ? h(
                        'a',
                        { class: 'lnk', href: 'tel:' + CTO.tel(String(y.tel)), 'data-nt': true },
                        document.createTextNode(y.tel),
                      )
                    : null,
                ),
              ),
            ),
          ),
        );
        if (ACM7.nuevo('h', i)) ACM7.despliega(hoja);
        return [
          h(
            'div',
            { class: 'form' },
            R5.dias(P.Q, i, (v) => {
              i = v;
              pin();
            }),
            FZ.campo(
              'Códigos de reserva',
              R7.sel(
                [
                  [1, 'Incluirlos'],
                  [0, 'Ocultarlos'],
                ],
                V.op.cod === 0 ? 0 : 1,
                (v) => R7.aj(HSR.k, 'cod', v, pin),
              ),
            ),
          ),
          hoja,
          h(
            'div',
            { class: 'links' },
            HER.btn('Copiar la hoja', () =>
              R8.copia(HSR.texto(x, o)).then((r) => {
                if (r) g();
              }),
            ),
            HER.btn(
              'Descargar como texto',
              () =>
                VJ.bajar(
                  'atlas-dia-' + (x.f || x.c + '-' + (x.j + 1)) + '.txt',
                  HSR.texto(x, o),
                  'text/plain;charset=utf-8',
                ).then(g, () => toast('No se pudo guardar')),
              'ghost',
            ),
            ok ? HER.btn('Quitar marca', () => R7.marca(HSR.k, o.key, 0, pin), 'ghost') : null,
          ),
          VJ.claude || tiene
            ? null
            : h(
                'div',
                { class: 'r6avi' },
                h('p', null, 'Este país no está guardado para abrir el Atlas sin internet.'),
                h(
                  'div',
                  { class: 'links' },
                  HER.btn(
                    'Ir a guardarlos',
                    () =>
                      R5.ir('plan', () =>
                        setTimeout(() => {
                          const e = $('vjOff');
                          if (e) HER.borde(e);
                        }, 500),
                      ),
                    'ghost sm',
                  ),
                ),
              ),
        ];
      },
      {
        pre: async () => {
          const r = await Promise.all([MNO.lee().catch(() => {}), FRA.lee().catch(() => null)]);
          F = r[1];
        },
        n: [
          R5.fuente(
            'Wikipedia: List of emergency telephone numbers',
            'https://en.wikipedia.org/wiki/List_of_emergency_telephone_numbers',
          ),
          R5.fuente(
            'U.S. Department of State: Communicating While Abroad',
            'https://travel.state.gov/en/international-travel/planning/guidance/communication-abroad.html',
          ),
          FZ.nota(
            'La copia no se actualiza sola y los enlaces a Google Maps necesitan conexión. Si la compartes, oculta antes los códigos. Avisa desde las 18:00 cuando al día siguiente cambias de país o tienes un vuelo, tren, bus o alojamiento nuevo.',
          ),
        ],
      },
    );
  },
};
