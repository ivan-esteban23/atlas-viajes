import { ACM3 } from '../animaciones/copiloto-3';
import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { IDM } from '../nucleo/idiomas';
import { MNO } from '../viaje/a-mano';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* --- 7. Tiendas de conveniencia (data/TIENDAS.json + acceso directo en Hoy) --- */
export const TND = {
  J: null,
  c: null,
  lee: () =>
    TND.J
      ? Promise.resolve(TND.J)
      : fetch('data/TIENDAS.json')
          .then((r) => {
            if (!r.ok) throw 0;
            return r.json();
          })
          .then((j) => (TND.J = j)),
  async abre(paisPre?, ciuPre?) {
    try {
      await Promise.all([TND.lee(), MNO.lee()]);
    } catch (e) {
      toast('No se pudo cargar Tiendas de conveniencia');
      return;
    }
    let c = paisPre || TND.c || (await DZ.primero()),
      ciu = ciuPre || '',
      aca = '';
    /* si hoy la persona está en ese país, Google Maps busca cerca de ella; si no, en la ciudad */
    try {
      const x = HER.dias(await HER.datos()).find((x) => x.f === FZ.hoy());
      aca = x ? x.c : '';
    } catch (e) {}
    if (!byCode[c]) c = 'JP';
    const cont = h('div');
    const pinta = () => {
      TND.c = c;
      const d = TND.J[c],
        cap = ciu || (aca === c ? '' : (MNO.J[c] || {}).n || IDM.nom(c));
      const sel = DZ.paises(c, (v) => {
        c = v;
        ciu = '';
        pinta();
      });
      const out = h('div', null, h('label', { class: 'field' }, 'País', sel));
      if (!d) {
        out.append(
          h(
            'div',
            { class: 'r3-item' },
            h('b', null, 'Sin dato verificado para este país'),
            h(
              'p',
              { class: 'm', style: 'margin:0' },
              'Solo mostramos cadenas con fuente comprobada para evitar nombres inventados.',
            ),
          ),
        );
      } else {
        const chips = h(
          'div',
          { class: 'r3-chips' },
          ...d.c.map(([nm, loc]) =>
            h(
              'a',
              { class: 'r3-chip', href: maps(nm + (cap ? ' ' + cap : '')), target: '_blank', rel: 'noopener' },
              HER.nt('b', nm),
              loc && loc !== nm ? HER.nt('small', loc) : null,
              HER.nt('span', '📍'),
            ),
          ),
        );
        out.append(
          h(
            'div',
            { class: 'r3-item' },
            h('h4', { style: 'margin:0' }, 'Cadenas principales (abrir en Google Maps)'),
            chips,
            h(
              'p',
              { style: 'margin:4px 0 0' },
              h('b', null, 'Qué sirve al viajar:'),
              HER.nt('span', ' ' + ((IDM.l === 'en' && d.ue) || d.u)),
            ),
            d.s
              ? h(
                  'p',
                  { style: 'margin:4px 0 0' },
                  h('b', null, 'Dulces y recuerdos típicos:'),
                  HER.nt('span', ' ' + ((IDM.l === 'en' && d.se) || d.s)),
                )
              : null,
            h('p', { class: 'r3-note' }, 'Lo que venden cambia según el local.'),
            h(
              'p',
              { class: 'r3-src' },
              h('span', null, 'Fuente de las cadenas:'),
              HER.nt('span', ' '),
              h('a', { href: d.l, target: '_blank', rel: 'noopener', 'data-nt': true }, d.f),
              HER.nt('span', ' · ' + FZ.corta(d.d) + ' ' + d.d.slice(0, 4)),
            ),
          ),
        );
        requestAnimationFrame(() => chips.querySelectorAll('.r3-chip').forEach((el, i) => ACM3.mapa(el, c + '-' + i)));
      }
      cont.replaceChildren(out);
    };
    pinta();
    DZ.dia('Tiendas de conveniencia', cont);
  },
};
