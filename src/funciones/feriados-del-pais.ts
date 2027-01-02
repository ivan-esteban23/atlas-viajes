import { h } from '../nucleo/dom';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FER } from '../viaje/feriados';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { mas1 } from '../viaje/utiles';

/* --- feriados: los próximos de cada país y los que caen en el viaje --- */
export const FPR = {
  aviso(X) {
    if (!FER.J || !X.q) return [];
    const m = mas1(FZ.hoy(), 1),
      z = X.Q.find((y) => y.f === m),
      A = X.x && FER.dia(X.x.c, X.x.f),
      B = z && FER.dia(z.c, z.f),
      o = [],
      p = (k, t, n) =>
        o.push({
          k: 'f' + k,
          i: '🎌',
          n: [
            h('span', null, t),
            HER.nt('b', ' ' + n + '. '),
            h('span', null, 'Pueden cerrar tiendas, bancos y museos.'),
          ],
          b: ['Abrir', () => FPR.abre()],
          go: () => FPR.abre(),
        });
    if (A) p(1, 'Hoy es feriado:', A.n);
    if (B) p(2, 'Mañana es feriado:', B.n);
    return o;
  },
  abre: (c0?) =>
    PSD.ficha(
      'Feriados del país',
      'Los próximos feriados nacionales, con los que caen en tu viaje marcados.',
      async (c) => {
        await FER.lee();
        const Q = HER.dias(await HER.datos().catch(() => ({ C: [], D: {} }))),
          D_ = new Set(Q.filter((x) => x.c === c && x.f).map((x) => x.f)),
          T = FER.de(c),
          L = T.filter((x) => x.f >= FZ.hoy()),
          V = L.filter((x) => D_.has(x.f)),
          de = (t, A) =>
            A.length ? [h('h4', { class: 'fzq' }, t), h('ul', { class: 'fel' }, ...A.map((x) => FER.fila(x)))] : [];
        return [
          !T.length
            ? h('p', { class: 'm' }, 'No tenemos feriados para este destino.')
            : D_.size
              ? V.length
                ? h(
                    'p',
                    { class: 'avi1 mal' },
                    HER.nt('b', V.length + ' '),
                    h('span', null, V.length === 1 ? 'día de tu viaje es feriado.' : 'días de tu viaje son feriado.'),
                  )
                : h('p', { class: 'avi1' }, 'Ningún feriado nacional cae en los días de tu viaje.')
              : null,
          ...de('En tu viaje', V),
          ...de('Próximos', L.filter((x) => !D_.has(x.f)).slice(0, 8)),
          h(
            'p',
            { class: 'm' },
            'Ese día confirma el horario de cada lugar en Google Maps: suele mostrar el horario especial.',
          ),
        ];
      },
      [FZ.nota('No hay una lista confiable de horarios de tiendas por país, así que no los inventamos.'), FER.nota()],
      c0,
    ),
};
