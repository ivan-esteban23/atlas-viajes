import { VHT } from './volver-al-hotel';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { AGE } from '../viaje/agenda';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { NTF } from '../viaje/notificaciones';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* --- último metro o bus: la hora la anota la persona --- */
export const UMB = {
  lee: () =>
    FZ.lis('ultimo')
      .filter((x) => typeof x.t === 'string' && x.t && AGE.RE.test(x.h) && HER.esF(x.f))
      .slice(0, 12)
      .map((x) => ({
        id: x.id,
        t: x.t.slice(0, 80),
        h: x.h,
        f: x.f,
        m: Math.min(120, FZ.nu(x.m) || 0),
        r: x.r ? 1 : 0,
      })),
  /* salidas entre a y b. Antes de las 4 de la mañana cuenta como la noche del día anotado */
  sal(x, a, b) {
    const nx = x.h < '04:00' ? 1 : 0,
      D = x.r
        ? Array.from({ length: Math.min(40, FZ.entre(HER.iso(new Date(a)), HER.iso(new Date(b))) + 3) }, (_, i) =>
            mas1(HER.iso(new Date(a)), i - 1),
          ).filter((f) => f >= x.f)
        : [x.f];
    return D.map((f) => FZ.mom(mas1(f, nx), x.h)).filter((t) => t >= a && t <= b);
  },
  aviso(X) {
    const n = Date.now();
    return UMB.lee()
      .filter((x) => !x.r || !X.fin || FZ.hoy() <= mas1(X.fin, 1))
      .flatMap((x) =>
        UMB.sal(x, n, n + 54e5 + x.m * 6e4)
          .slice(0, 1)
          .map((t) => {
            const s = t - x.m * 6e4,
              q = Math.max(0, Math.round((s - n) / 6e4));
            return {
              k: 'u' + x.id,
              i: '🚇',
              u: q <= 30,
              h: s,
              n: [
                HER.nt('b', x.t + ' · ' + x.h + '. '),
                q
                  ? h('span', null, h('span', null, 'Sal en'), HER.nt('b', ' ' + q + ' min'))
                  : h('span', null, 'Sal ahora'),
              ],
              b: ['Cómo volver', () => VHT.abre()],
              go: () => UMB.abre(),
            };
          }),
      );
  },
  abre() {
    const li = h('div', { class: 'fzl' }),
      t = FZ.txt(80, 'Ej.: metro línea 2, hacia el hotel'),
      H = FZ.hora(),
      m = h('input', { type: 'number', inputmode: 'numeric', min: '0', max: '120', value: 15 }),
      r = h('select', null, h('option', { value: '' }, 'Solo hoy'), h('option', { value: '1' }, 'Todas las noches')),
      pin = () => {
        const L = UMB.lee();
        li.replaceChildren(
          ...(L.length
            ? L.map((x) =>
                h(
                  'div',
                  { class: 'fzi' },
                  HER.nt('i', '🚇'),
                  h(
                    'div',
                    null,
                    HER.nt('b', x.h + ' · ' + x.t),
                    h(
                      'small',
                      null,
                      h('span', null, x.r ? 'Todas las noches' : 'Solo una noche'),
                      x.r ? null : HER.nt('span', ' · ' + FZ.corta(x.f)),
                      HER.nt('span', ' · 🚶 ' + x.m + ' min'),
                    ),
                  ),
                  FZ.quita(() => {
                    const a = UMB.lee();
                    FZ.gr(
                      'ultimo',
                      a.filter((y) => y.id !== x.id),
                    );
                    pin();
                    HER.deshacer('Horario borrado', () => {
                      FZ.gr('ultimo', a);
                      pin();
                    });
                  }),
                ),
              )
            : [h('p', { class: 'm' }, 'Todavía no anotas ninguno.')]),
        );
      },
      d = DZ.dia(
        'Último metro o bus',
        h('p', { class: 'm' }, 'Anota a qué hora pasa el último y te aviso con tiempo para llegar.'),
        li,
        FZ.form(
          () => {
            const n = t.value.trim();
            if (!n) {
              t.focus();
              toast('Escribe qué línea es');
              return;
            }
            if (!AGE.RE.test(H.value)) {
              H.focus();
              toast('Pon la hora');
              return;
            }
            const L = UMB.lee();
            if (L.length >= 12) {
              toast('Borra alguno antes de agregar otro');
              return;
            }
            const ho = new Date().getHours();
            if (
              FZ.gr('ultimo', [
                ...L,
                {
                  id: HER.id(),
                  t: n,
                  h: H.value,
                  m: Math.max(0, Math.min(120, Math.round(+m.value) || 0)),
                  r: r.value ? 1 : 0,
                  f: H.value < '04:00' && ho < 4 ? mas1(FZ.hoy(), -1) : FZ.hoy(),
                },
              ])
            ) {
              t.value = '';
              pin();
              FZ.vuela(li);
            }
          },
          FZ.ancho('Línea y dirección', t),
          FZ.campo('Hora del último', H),
          FZ.campo('Minutos hasta la parada', m),
          FZ.campo('Se repite', r),
          h('button', { class: 'btn', type: 'submit' }, 'Guardar'),
        ),
        h(
          'div',
          { class: 'links' },
          HER.btn(
            'Buscar horarios en Google Maps',
            () => window.open('https://www.google.com/maps/dir/?api=1&travelmode=transit', '_blank', 'noopener'),
            'ghost',
          ),
          HER.btn('Notificaciones', () => NTF.abre(), 'ghost'),
        ),
        FZ.nota(
          'Los horarios cambian según la ciudad y el día, y no hay una fuente única confiable: míralo en Google Maps o en la estación. Las horas son las de este equipo.',
        ),
      );
    pin();
  },
};
