import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { DEJ } from './dejar-hotel';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- ¿dónde lo guardé?: se recuerda al dejar el hotel --- */
export const DND = {
  C: ['Pasaporte', 'Efectivo', 'Tarjeta de repuesto', 'Joyas', 'Llaves de la casa', 'Remedios'],
  lee: () =>
    FZ.lis('guardado')
      .filter((x) => typeof x.o === 'string' && x.o && typeof x.l === 'string' && x.l)
      .slice(0, 40)
      .map((x) => ({
        id: x.id,
        o: x.o.slice(0, 60),
        l: x.l.slice(0, 80),
        p: x.p ? 1 : 0,
        f: HER.esF(x.f) ? x.f : FZ.hoy(),
      })),
  nom: (x) => (x.p ? h('span', null, x.o) : HER.nt('span', x.o)),
  aviso() {
    const L = DND.lee();
    if (!L.length || !DEJ.sale(FZ.hoy())) return [];
    return [
      {
        k: 'do',
        i: '🔐',
        u: 1,
        n: [
          h('span', null, 'Hoy dejas el hotel. Recoge lo que guardaste:'),
          h(
            'b',
            null,
            HER.nt('span', ' '),
            ...L.slice(0, 4).flatMap((x, i) => [
              i ? HER.nt('span', ', ') : null,
              DND.nom(x),
              HER.nt('span', ' (' + x.l + ')'),
            ]),
            L.length > 4 ? HER.nt('span', '…') : null,
          ),
        ],
        b: ['Abrir', () => DND.abre()],
        go: () => DND.abre(),
      },
    ];
  },
  abre() {
    const li = h('div', { class: 'fzl' }),
      o = FZ.txt(60),
      l = FZ.txt(80, 'Ej.: bolsillo interior de la mochila'),
      bu = h('input', { type: 'search', autocomplete: 'off', placeholder: 'Buscar', 'aria-label': 'Buscar' }),
      nx = (s) =>
        s
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase();
    let pre = '';
    const ch = h(
      'div',
      { class: 'ezc' },
      ...DND.C.map((n) =>
        h(
          'button',
          {
            type: 'button',
            on: {
              click: () => {
                pre = n;
                o.value = IDM.t(n);
                l.focus();
              },
            },
          },
          n,
        ),
      ),
    );
    const pin = () => {
      const A = DND.lee(),
        s = nx(bu.value.trim()),
        L = A.filter((x) => !s || nx((x.p ? IDM.t(x.o) : x.o) + ' ' + x.l).includes(s)).reverse();
      bu.hidden = A.length < 4;
      li.replaceChildren(
        ...(L.length
          ? L.map((x) =>
              h(
                'div',
                { class: 'fzi' },
                h('div', null, h('small', null, DND.nom(x)), HER.nt('b', x.l), HER.nt('small', FZ.corta(x.f))),
                HER.btn(
                  'Ya lo saqué',
                  () => {
                    const a = DND.lee();
                    FZ.gr(
                      'guardado',
                      a.filter((y) => y.id !== x.id),
                    );
                    pin();
                    HER.deshacer('Quitado de tu lista', () => {
                      FZ.gr('guardado', a);
                      pin();
                    });
                  },
                  'ghost sm',
                ),
              ),
            )
          : [h('p', { class: 'm' }, A.length ? 'No encontré nada con ese texto.' : 'Todavía no anotas nada.')]),
      );
    };
    bu.addEventListener('input', pin);
    DZ.dia(
      '¿Dónde lo guardé?',
      h('p', { class: 'm' }, 'Anota dónde dejaste lo importante y encuéntralo después.'),
      bu,
      li,
      ch,
      FZ.form(
        () => {
          const n = o.value.trim(),
            z = l.value.trim();
          if (!n) {
            o.focus();
            toast('Escribe qué guardaste');
            return;
          }
          if (!z) {
            l.focus();
            toast('Escribe dónde quedó');
            return;
          }
          const p = pre && IDM.t(pre) === n ? 1 : 0,
            k = p ? pre : n,
            A = DND.lee().filter((x) => !(x.o === k && x.p === p));
          if (A.length >= 40) {
            toast('Borra alguno antes de agregar otro');
            return;
          }
          if (FZ.gr('guardado', [...A, { id: HER.id(), o: k, l: z, p, f: FZ.hoy() }])) {
            o.value = l.value = pre = '';
            pin();
            FZ.vuela(li);
          }
        },
        FZ.campo('Qué', o),
        FZ.ancho('Dónde', l),
        h('button', { class: 'btn', type: 'submit' }, 'Guardar'),
      ),
      FZ.nota('Queda solo en este equipo, sin cifrar. El día que dejas el hotel te lo recuerdo.'),
    );
    pin();
  },
};
