import { ANI } from '../animaciones/nuevas';
import { h } from '../nucleo/dom';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- ¿llevo todo?: se revisa al salir y empieza de cero cada día --- */
export const LLV = {
  C: [
    ['tel', '📱', 'Teléfono cargado'],
    ['pas', '🛂', 'Pasaporte o copia'],
    ['pla', '💳', 'Tarjeta y efectivo'],
    ['lla', '🗝️', 'Llave de la pieza'],
    ['bat', '🔋', 'Batería y cable'],
    ['agu', '💧', 'Agua'],
    ['tra', '🚇', 'Tarjeta de transporte'],
    ['abr', '🧥', 'Abrigo o paraguas'],
  ],
  lee() {
    const v = FZ.obj('llevo'),
      A = (x) => (Array.isArray(x) ? x : []);
    return {
      own: A(v.own)
        .filter((x) => x && typeof x.id === 'string' && typeof x.t === 'string')
        .slice(0, 12)
        .map((x) => ({ id: x.id, t: x.t.slice(0, 40) })),
      off: A(v.off)
        .filter((x) => typeof x === 'string')
        .slice(0, 8),
      f: v.f === FZ.hoy() ? v.f : FZ.hoy(),
      ch: v.f === FZ.hoy() && v.ch && typeof v.ch === 'object' ? v.ch : {},
      no: v.no === FZ.hoy() ? v.no : '',
    };
  },
  todo: (V) => [
    ...LLV.C.filter((x) => !V.off.includes(x[0])).map((x) => [...x, 1]),
    ...V.own.map((x) => [x.id, '🎒', x.t, 0]),
  ],
  aviso(X) {
    const V = LLV.lee(),
      L = LLV.todo(V),
      H = new Date().getHours();
    if (!X.x || V.no || H < 6 || H >= 14 || !L.length || L.every((y) => V.ch[y[0]])) return [];
    return [
      {
        k: 'll',
        i: '🎒',
        n: [h('span', null, 'Antes de salir, revisa que llevas todo')],
        b: [
          'Hoy no',
          () => {
            const W = LLV.lee();
            W.no = FZ.hoy();
            FZ.gr('llevo', W);
          },
        ],
        go: () => LLV.abre(),
      },
    ];
  },
  abre() {
    let ed = false;
    const g = h('div', { class: 'fzg' }),
      an = ANI.anillo(),
      ms = h('b', { role: 'status' }),
      t = FZ.txt(40),
      pie = h('div'),
      pin = () => {
        const V = LLV.lee(),
          L = LLV.todo(V),
          n = L.filter((y) => V.ch[y[0]]).length;
        an.pon(L.length ? n / L.length : 0);
        ms.textContent = L.length && n === L.length ? 'Listo, puedes salir' : 'Toca lo que ya tienes';
        g.replaceChildren(
          ...L.map(([id, i, x, p]) => {
            const b = h(
              'button',
              {
                type: 'button',
                'aria-pressed': !!V.ch[id],
                on: {
                  click: () => {
                    const W = LLV.lee();
                    if (ed) {
                      const a = JSON.parse(JSON.stringify(W));
                      if (p) W.off.push(id);
                      else W.own = W.own.filter((y) => y.id !== id);
                      FZ.gr('llevo', W);
                      pin();
                      HER.deshacer('Quitado de tu lista', () => {
                        FZ.gr('llevo', a);
                        pin();
                      });
                      return;
                    }
                    if (W.ch[id]) delete W.ch[id];
                    else W.ch[id] = 1;
                    FZ.gr('llevo', W);
                    pin();
                    const M = LLV.todo(W);
                    if (W.ch[id] && M.every((y) => W.ch[y[0]])) {
                      ANI.fiesta(an.e);
                      try {
                        navigator.vibrate && navigator.vibrate(60);
                      } catch (e) {}
                    } else if (W.ch[id]) FZ.vuela([...g.children][M.findIndex((y) => y[0] === id)]);
                  },
                },
              },
              HER.nt('i', ed ? '✕' : i),
              p ? h('span', null, x) : HER.nt('span', x),
            );
            return b;
          }),
        );
        pie.replaceChildren(
          ed
            ? FZ.form(
                () => {
                  const n = t.value.trim(),
                    W = LLV.lee();
                  if (!n || W.own.length >= 12) {
                    t.focus();
                    return;
                  }
                  W.own.push({ id: HER.id(), t: n });
                  FZ.gr('llevo', W);
                  t.value = '';
                  pin();
                },
                FZ.campo('Agregar algo tuyo', t),
                h('button', { class: 'btn', type: 'submit' }, 'Agregar'),
              )
            : '',
          h(
            'div',
            { class: 'links' },
            HER.btn(
              ed ? 'Listo' : 'Cambiar la lista',
              () => {
                ed = !ed;
                pin();
              },
              'ghost sm',
            ),
            !ed && n
              ? HER.btn(
                  'Empezar de nuevo',
                  () => {
                    const W = LLV.lee();
                    W.ch = {};
                    FZ.gr('llevo', W);
                    pin();
                  },
                  'ghost sm',
                )
              : null,
          ),
        );
      };
    DZ.dia(
      '¿Llevo todo?',
      h('div', { class: 'tra0' }, an.e, ms),
      g,
      pie,
      FZ.nota('Se borra sola cada día. En tus días de viaje te la recuerdo por la mañana.'),
    );
    pin();
  },
};
