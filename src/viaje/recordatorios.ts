import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { AGE } from './agenda';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { RET } from './hora-de-volver';
import { DZ } from './ventana';

/* --- recordatorios, una vez o todos los días --- */
export const RCD: any = {
  lee: () =>
    FZ.lis('recordatorios')
      .filter((x) => typeof x.t === 'string' && x.t && HER.esF(x.f) && AGE.RE.test(x.h))
      .slice(0, 60)
      .map((x) => ({
        id: x.id,
        t: x.t.slice(0, 100),
        f: x.f,
        h: x.h,
        r: x.r ? 1 : 0,
        ya: HER.esF(x.ya) ? x.ya : '',
        so: HER.esF(x.so) ? x.so : '',
      })),
  /* el día que toca: los diarios, hoy; los de una vez, el suyo */
  dia: (x) => (x.r && x.f < FZ.hoy() ? FZ.hoy() : x.f),
  hecho: (x) => (x.r ? x.ya === FZ.hoy() : !!x.ya),
  marca(id) {
    const L = RCD.lee(),
      x = L.find((y) => y.id === id);
    if (!x) return;
    const a = x.ya;
    x.ya = RCD.hecho(x) ? '' : FZ.hoy();
    FZ.gr('recordatorios', L);
    if (x.ya)
      HER.deshacer('Listo, anotado', () => {
        const M = RCD.lee(),
          z = M.find((y) => y.id === id);
        if (z) {
          z.ya = a;
          FZ.gr('recordatorios', M);
          if (RCD.pin) RCD.pin();
        }
      });
  },
  aviso: () =>
    RCD.lee()
      .filter((x) => !RCD.hecho(x) && RCD.dia(x) <= FZ.hoy())
      .map((x) => {
        const t = FZ.mom(RCD.dia(x), x.h);
        return {
          k: 'r' + x.id,
          i: '⏰',
          u: t <= Date.now(),
          h: t,
          n: [HER.nt('b', x.h + (RCD.dia(x) < FZ.hoy() ? ' · ' + FZ.corta(x.f) : '') + ' '), HER.nt('span', x.t)],
          b: ['Hecho', () => RCD.marca(x.id)],
          go: () => RCD.abre(),
        };
      }),
  /* suena una vez, con la página abierta */
  late() {
    const L = RCD.lee(),
      hoy = FZ.hoy(),
      N = L.filter(
        (x) =>
          !RCD.hecho(x) &&
          RCD.dia(x) === hoy &&
          x.so !== hoy &&
          FZ.mom(hoy, x.h) <= Date.now() &&
          Date.now() - FZ.mom(hoy, x.h) < 6e5,
      );
    if (!N.length) return;
    N.forEach((x) => (x.so = hoy));
    FZ.gr('recordatorios', L);
    RET.suena();
    toast('⏰ ' + N[0].t);
  },
  abre() {
    const li = h('div', { class: 'fzl' }),
      t = FZ.txt(100, 'Ej.: comprar los pasajes a Kioto'),
      f = FZ.fecha(FZ.hoy()),
      H = FZ.hora(),
      r = h('select', null, h('option', { value: '' }, 'Una vez'), h('option', { value: '1' }, 'Todos los días'));
    const pin = (RCD.pin = () => {
      if (!li.isConnected && li.children.length) {
        RCD.pin = null;
        return;
      }
      const L = RCD.lee().sort(
        (a, b) => (RCD.hecho(a) as any) - (RCD.hecho(b) as any) || (RCD.dia(a) + a.h < RCD.dia(b) + b.h ? -1 : 1),
      );
      li.replaceChildren(
        ...(L.length
          ? L.map((x) =>
              h(
                'div',
                { class: 'fzi' + (RCD.hecho(x) ? ' he' : '') },
                h('input', {
                  type: 'checkbox',
                  'aria-label': 'Hecho',
                  checked: RCD.hecho(x) ? '' : null,
                  on: {
                    change: () => {
                      RCD.marca(x.id);
                      pin();
                    },
                  },
                }),
                h(
                  'div',
                  null,
                  HER.nt('b', x.t),
                  h(
                    'small',
                    null,
                    x.r ? h('span', null, 'Todos los días') : HER.nt('span', FZ.corta(x.f)),
                    HER.nt('span', ' · ' + x.h),
                  ),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'qx',
                    'aria-label': 'Agregar al calendario con alarma',
                    title: 'Agregar al calendario con alarma',
                    on: {
                      click: () =>
                        FZ.ics('atlas-recordatorio.ics', [[new Date(FZ.mom(RCD.dia(x), x.h)), '⏰', x.t]], x.t, x.r),
                    },
                  },
                  '🗓️',
                ),
                FZ.quita(() => {
                  const a = RCD.lee();
                  FZ.gr(
                    'recordatorios',
                    a.filter((y) => y.id !== x.id),
                  );
                  pin();
                  HER.deshacer('Recordatorio borrado', () => {
                    FZ.gr('recordatorios', a);
                    pin();
                  });
                }),
              ),
            )
          : [h('p', { class: 'm' }, 'Nada pendiente.')]),
      );
    });
    DZ.dia(
      'Recordatorios',
      h('p', { class: 'm' }, 'Lo que no quieres olvidar, a la hora que toca.'),
      FZ.form(
        () => {
          const n = t.value.trim();
          if (!n) {
            t.focus();
            toast('Escribe qué recordar');
            return;
          }
          if (!AGE.RE.test(H.value)) {
            H.focus();
            toast('Pon la hora');
            return;
          }
          if (!HER.esF(f.value)) {
            f.focus();
            return;
          }
          const L = RCD.lee();
          if (L.length >= 60) {
            toast('Borra alguno antes de agregar otro');
            return;
          }
          FZ.audio();
          const o = { id: HER.id(), t: n, f: f.value, h: H.value, r: r.value ? 1 : 0, ya: '', so: '' };
          if (FZ.gr('recordatorios', [...L, o])) {
            t.value = '';
            pin();
            FZ.vuela(li);
          }
        },
        FZ.ancho('Qué', t),
        FZ.campo('Día', f),
        FZ.campo('Hora', H),
        FZ.campo('Se repite', r),
        h('button', { class: 'btn', type: 'submit' }, 'Agregar'),
      ),
      li,
      FZ.nota('Suena solo con el Atlas abierto. Para una alarma segura, toca el calendario y guárdalo en tu teléfono.'),
    );
    pin();
  },
};
