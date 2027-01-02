import { UMB } from './ultimo-metro-o-bus';
import { kmd } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { HTA } from '../viaje/menu-herramientas';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';
import { VIS } from '../viaje/vistas';
import { VOL } from '../viaje/volver-aqui';

/* --- volver al hotel --- */
export const VHT: any = {
  noche: (f) => HER.lee('reservas').L.find((r) => r.k === 'hotel' && r.f <= f && f < (r.f2 || mas1(r.f, 1))),
  dir: (d, m) => 'https://www.google.com/maps/dir/?api=1&travelmode=' + m + '&destination=' + encodeURIComponent(d),
  async abre() {
    const P = await PSD.hoy().catch(() => ({ c: S.c })),
      r = VHT.noche(FZ.hoy()),
      c = h('div'),
      pin = () => {
        const p = VOL.lee().find((x) => x.k === 'hotel'),
          de = p ? p.la + ',' + p.lo : r ? r.t + (r.nota ? ', ' + r.nota : '') + ', ' + IDM.nom(r.c || P.c) : '',
          m = h('p', { class: 'nota2', role: 'status' });
        c.replaceChildren(
          de
            ? h(
                'div',
                { class: 'fzt' },
                HER.nt('i', '🏨'),
                r ? HER.nt('b', r.t) : h('b', null, 'Mi hotel'),
                r && r.nota ? HER.nt('span', r.nota) : null,
                VHT.km && p ? HER.nt('strong', VHT.km) : null,
                VHT.km && p ? h('small', null, 'En línea recta') : null,
              )
            : h(
                'p',
                { class: 'm' },
                'Marca el punto cuando estés en tu hotel, o anota la reserva, y desde aquí vuelves con un toque.',
              ),
          de
            ? h(
                'div',
                { class: 'links' },
                ...[
                  ['transit', '🚇', 'En transporte'],
                  ['walking', '🚶', 'A pie'],
                  ['driving', '🚕', 'En auto'],
                ].map(([k, i, t], n) =>
                  h(
                    'a',
                    { class: 'btn' + (n ? ' ghost' : ''), href: VHT.dir(de, k), target: '_blank', rel: 'noopener' },
                    HER.nt('span', i + ' '),
                    h('span', null, t),
                  ),
                ),
              )
            : '',
          h(
            'div',
            { class: 'links' },
            p
              ? HER.btn(
                  '¿A cuánto estoy?',
                  async () => {
                    m.textContent = IDM.t('Buscando dónde estás…');
                    try {
                      const g: any = await VOL.donde();
                      VHT.km = VOL.km(kmd([g.latitude, g.longitude], [p.la, p.lo]));
                      pin();
                    } catch (e) {
                      m.textContent = IDM.t(e.t || 'No se pudo saber dónde estás. Inténtalo otra vez.');
                    }
                  },
                  'ghost sm',
                )
              : HER.btn('Marcar mi hotel aquí', () => VOL.marca(pin), 'ghost sm'),
            r
              ? HER.btn(
                  'Mostrar al taxista',
                  () => HTA.muestra(r.c || P.c, r.t + (r.nota ? '\n' + r.nota : '')),
                  'ghost sm',
                )
              : HER.btn(
                  'Agregar reserva',
                  () => {
                    d.close();
                    VIS.ver('reservas');
                  },
                  'ghost sm',
                ),
          ),
          m,
        );
      },
      d = DZ.dia(
        'Volver al hotel',
        c,
        h(
          'div',
          { class: 'links' },
          HER.btn('Último metro o bus', () => UMB.abre(), 'ghost'),
        ),
        FZ.nota('El punto y la distancia quedan en este equipo. Al tocar una ruta se abre Google Maps.'),
      );
    VHT.km = '';
    pin();
  },
};
