import { BVU } from './buscar-un-vuelo';
import { TLB } from './tiempo-libre';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MNO } from '../viaje/a-mano';
import { AGE } from '../viaje/agenda';
import { R4 } from '../viaje/ayudas-ronda-4';
import { R5 } from '../viaje/ayudas-ronda-5';
import { LOK } from '../viaje/consigna';
import { VLO } from '../viaje/dia-del-vuelo';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { HRR } from '../viaje/horario-del-dia';
import { RSV } from '../viaje/reservas';
import { mas1 } from '../viaje/utiles';

/* 6. Espera con maletas: entre dejar la pieza y partir */
export const HUE = {
  k: 'r5-espera',
  lista(V = R5.lee(HUE.k)) {
    const R = HER.lee('reservas').L,
      hoy = FZ.hoy();
    return R.filter((r) => r.k === 'hotel')
      .map((r) => {
        const f = r.f2 || mas1(r.f, 1);
        if (f < hoy || R.some((o) => o !== r && o.k === 'hotel' && o.f <= f && f < (o.f2 || mas1(o.f, 1)))) return null;
        const t = R.filter((o) => (o.k === 'vuelo' || o.k === 'tren') && o.f === f && o.h).sort(RSV.ord)[0];
        if (!t) return null;
        const d = t.k === 'vuelo' ? VLO.dato(t.id) : null,
          s = HRR.min(t.h) - (d ? VLO.ant(d) + d.g : 30),
          c = AGE.RE.test(V.op[r.id]) ? V.op[r.id] : '';
        return { r, t, f, s, c, g: c ? s - HRR.min(c) : null };
      })
      .filter(Boolean)
      .sort((a, b) => (a.f < b.f ? -1 : 1));
  },
  aviso() {
    const V = R5.lee(HUE.k),
      n = R5.ahora(),
      hoy = FZ.hoy();
    for (const e of HUE.lista(V)) {
      if (V.ok[e.r.id]) continue;
      const d = FZ.entre(hoy, e.f);
      if (!((d === 0 && n < e.s) || (d === 1 && n >= 18 * 60))) continue;
      if (e.g != null && e.g >= 120)
        return R5.av(
          'h',
          '🧳',
          d ? 'Mañana esperas con las maletas:' : 'Hoy esperas con las maletas:',
          R5.du(e.g),
          () => HUE.abre(),
        );
      if (e.g == null && e.s >= 15 * 60)
        return R5.av(
          'h',
          '🧳',
          d
            ? 'Mañana dejas la pieza y partes tarde. ¿Dónde dejas las maletas?'
            : 'Hoy dejas la pieza y partes tarde. ¿Dónde dejas las maletas?',
          '',
          () => HUE.abre(),
        );
    }
    return [];
  },
  abre: () =>
    R5.abre(
      'Espera con maletas',
      'Junta el día en que dejas el alojamiento con el vuelo, tren o bus de ese mismo día.',
      HUE.k,
      (P, pin) => {
        const V = R5.lee(HUE.k),
          L = HUE.lista(V);
        if (!L.length)
          return [
            R5.vacio(
              '🧳',
              'No hay salidas para revisar',
              'Aparece cuando dejas un alojamiento y ese día tienes un vuelo, tren o bus con hora, sin otro alojamiento esa noche.',
              HER.btn('Abrir reservas', () => R5.ir('reservas'), 'sm'),
              HER.btn('Buscar un vuelo', () => BVU.abre(), 'ghost sm'),
            ),
          ];
        return L.map((e) => {
          const ok = !!V.ok[e.r.id],
            i = FZ.hora(e.c),
            x = P.Q.find((y) => y.f === e.f),
            c = e.r.c || (x && x.c) || e.t.c;
          i.addEventListener('change', () => {
            if (AGE.RE.test(i.value) || !i.value) {
              R5.op(HUE.k, e.r.id, i.value || null);
              pin();
            }
          });
          return h(
            'div',
            { class: 'r5c' + (ok ? ' apagada' : '') },
            h('div', { class: 'r5h' }, HER.nt('b', e.r.t), HER.nt('span', FZ.corta(e.f))),
            R5.lin('Partes en', HER.nt('b', e.t.t + ' · ' + e.t.h)),
            R5.lin(
              e.t.k === 'vuelo' ? 'Salida hacia el aeropuerto:' : 'Conviene salir a las',
              e.s < 0 ? h('b', null, 'Es la noche anterior') : MNO.hm(e.s),
            ),
            FZ.campo('Hora límite para dejar la pieza', i),
            e.g == null
              ? R5.lin('Pon la hora que dice tu reserva para calcular la espera.')
              : e.g <= 0
                ? R5.lin('No hay espera: sales antes de la hora límite.')
                : h(
                    'div',
                    { class: 'r5l' },
                    h('span', null, 'Espera con maletas:'),
                    h('strong', { class: 'r5t', 'data-nt': true }, R5.du(e.g)),
                  ),
            e.g >= 120
              ? h(
                  'p',
                  { class: 'm' },
                  'Busca dónde dejar las maletas o pregunta si puedes salir más tarde. Salir más tarde depende del alojamiento y puede tener costo.',
                )
              : null,
            h(
              'div',
              { class: 'links' },
              e.g >= 120 ? HER.btn('Equipaje en consigna', () => LOK.abre(), 'sm') : null,
              e.g >= 120 ? HER.btn('Ideas', () => TLB.ideas(e.g - 30), 'ghost sm') : null,
              R4.mapa(e.r.t + (c ? ', ' + IDM.nom(c) : '')),
              e.t.k === 'vuelo'
                ? HER.btn(
                    'Día del vuelo',
                    () =>
                      R5.ir('vuelo', () => {
                        VLO.id = e.t.id;
                      }),
                    'ghost sm',
                  )
                : null,
              R5.calla(HUE.k, e.r.id, ok, pin, 'Ya lo resolví', 'Reabrir'),
            ),
          );
        });
      },
      {
        libre: 1,
        n: [
          FZ.nota(
            'Avisa desde las 18:00 del día anterior y el mismo día, si la espera es de 2 horas o más. Sin hora límite, avisa solo cuando tienes que salir a las 15:00 o después. Para trenes y buses se cuentan 30 minutos antes.',
          ),
          R5.fuente(
            'Hilton Help Center',
            'https://www.hilton.com/en/help-center/check-in-and-check-out/early-check-in-and-late-check-out/',
          ),
        ],
      },
    ),
};
