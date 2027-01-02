import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { AGE } from './agenda';
import { VLO } from './dia-del-vuelo';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { RET } from './hora-de-volver';
import { DZ } from './ventana';

/* --- equipaje en consigna: dónde quedó, con qué código y hasta qué hora --- */
export const LOK: any = {
  lee: () =>
    FZ.lis('consigna')
      .filter((x) => typeof x.t === 'string' && x.t && FZ.nu(x.h, 1e14))
      .slice(0, 6)
      .map((x) => ({ id: x.id, t: x.t.slice(0, 80), c: FZ.tx(x.c, 40), h: x.h, so: x.so ? 1 : 0 })),
  saca(id) {
    const a = LOK.lee();
    FZ.gr(
      'consigna',
      a.filter((x) => x.id !== id),
    );
    HER.deshacer('Equipaje retirado', () => {
      FZ.gr('consigna', a);
      if (LOK.pin) LOK.pin();
    });
  },
  cuando: (x) => {
    const d = new Date(x.h),
      f = HER.iso(d);
    return (f === FZ.hoy() ? '' : FZ.corta(f) + ' · ') + VLO.hm(d);
  },
  aviso: () =>
    LOK.lee().map((x) => ({
      k: 'k' + x.id,
      i: '🧳',
      u: x.h - Date.now() < 36e5,
      h: x.h,
      n: [
        h('span', null, x.h < Date.now() ? 'Pasó la hora de retirar tu equipaje:' : 'Retira tu equipaje antes de:'),
        HER.nt('b', ' ' + LOK.cuando(x) + ' · ' + x.t),
      ],
      b: ['Ya lo tengo', () => LOK.saca(x.id)],
      go: () => LOK.abre(),
    })),
  late() {
    const L = LOK.lee(),
      N = L.filter((x) => !x.so && x.h - Date.now() < 36e5 && x.h > Date.now());
    if (!N.length) return;
    N.forEach((x) => (x.so = 1));
    FZ.gr('consigna', L);
    RET.suena();
    toast('Retira tu equipaje en menos de una hora');
  },
  abre() {
    const li = h('div'),
      t = FZ.txt(80, 'Ej.: estación Shinjuku, salida sur'),
      c = FZ.txt(40),
      f = FZ.fecha(FZ.hoy()),
      H = FZ.hora('20:00'),
      pin = (LOK.pin = () =>
        li.replaceChildren(
          ...LOK.lee()
            .sort((a, b) => a.h - b.h)
            .map((x) =>
              h(
                'div',
                { class: 'fzt' + (x.h - Date.now() < 36e5 ? ' ojo' : '') },
                HER.nt('b', x.t),
                x.c ? h('small', null, 'Código o casillero') : null,
                x.c ? HER.nt('strong', x.c) : null,
                h('span', null, h('span', null, 'Retirar antes de:'), HER.nt('b', ' ' + LOK.cuando(x))),
                h(
                  'div',
                  { class: 'links', style: 'justify-content:center' },
                  HER.btn('Ya lo tengo', () => {
                    LOK.saca(x.id);
                    pin();
                  }),
                  h(
                    'a',
                    { class: 'btn ghost', href: maps(x.t), target: '_blank', rel: 'noopener' },
                    'Ver en Google Maps',
                  ),
                  HER.btn(
                    'Agregar al calendario con alarma',
                    () =>
                      FZ.ics(
                        'atlas-equipaje.ics',
                        [[new Date(x.h - 36e5), '🧳', 'Retira tu equipaje']],
                        x.t + ' · ' + LOK.cuando(x),
                      ),
                    'ghost',
                  ),
                ),
              ),
            ),
        ));
    DZ.dia(
      'Equipaje en consigna',
      h('p', { class: 'm' }, 'Dónde quedó tu maleta, con qué código y hasta qué hora.'),
      li,
      FZ.form(
        () => {
          const n = t.value.trim();
          if (!n) {
            t.focus();
            toast('Escribe dónde quedó');
            return;
          }
          if (!AGE.RE.test(H.value) || !HER.esF(f.value)) {
            H.focus();
            toast('Pon la hora');
            return;
          }
          const x = FZ.mom(f.value, H.value),
            L = LOK.lee();
          if (x <= Date.now()) {
            H.focus();
            toast('Esa hora ya pasó');
            return;
          }
          if (L.length >= 6) {
            toast('Borra alguno antes de agregar otro');
            return;
          }
          FZ.audio();
          if (FZ.gr('consigna', [...L, { id: HER.id(), t: n, c: c.value.trim(), h: x, so: 0 }])) {
            t.value = c.value = '';
            pin();
            FZ.vuela(li);
          }
        },
        FZ.ancho('Dónde quedó', t),
        FZ.campo('Código o casillero (opcional)', c),
        FZ.campo('Día', f),
        FZ.campo('Hora límite', H),
        h('button', { class: 'btn', type: 'submit' }, 'Guardar'),
      ),
      FZ.nota(
        'Te aviso todo el día y suena una hora antes si el Atlas está abierto. El código queda solo en este equipo.',
      ),
    );
    pin();
  },
};
