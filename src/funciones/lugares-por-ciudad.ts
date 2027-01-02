import { byCode } from '../datos/paises';
import { getData, openPlace } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { maps, mapsRoute } from '../nucleo/enlaces';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { favsOf, planCodes } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { PSD } from '../viaje/datos-dia-a-dia';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';
import { VIS } from '../viaje/vistas';

/* --- lugares guardados, por ciudad --- */
export const LPC = {
  async abre() {
    const C = [
        ...new Set([
          ...planCodes(),
          ...Object.keys(localStorage)
            .filter((k) => k.startsWith('atlas-favs-'))
            .map((k) => k.slice(11)),
          S.c,
        ]),
      ].filter((c) => byCode[c] && favsOf(c).length),
      R = await Promise.allSettled(C.map(getData)),
      A = C.flatMap((c, i) =>
        R[i].status === 'fulfilled'
          ? favsOf(c)
              .map((id) => (R[i] as any).value.places.find((p) => p.id === id))
              .filter(Boolean)
              .map((p) => ({ c, p, d: (R[i] as any).value }))
          : [],
      ),
      bu = h('input', {
        type: 'search',
        autocomplete: 'off',
        placeholder: 'Buscar por ciudad o lugar',
        'aria-label': 'Buscar por ciudad o lugar',
      }),
      out = h('div'),
      pin = () => {
        const s = norm(bu.value.trim()),
          L = A.filter(
            (y) => !s || norm([y.p.n, IDM.t(y.p.n), y.p.city, IDM.t(y.p.city), IDM.nom(y.c)].join(' ')).includes(s),
          ),
          G = new Map();
        L.forEach((y) => {
          const k = y.c + '|' + y.p.city;
          if (!G.has(k)) G.set(k, []);
          G.get(k).push(y);
        });
        out.replaceChildren(
          ...(L.length
            ? [...G.values()].map((V) => {
                const pt = V.filter((y) => y.p.lat != null).slice(0, 10);
                return h(
                  'section',
                  { class: 'lpc' },
                  h(
                    'h4',
                    null,
                    h('span', null, V[0].p.city),
                    HER.nt('small', ' · ' + IDM.nom(V[0].c) + ' · ' + V.length),
                  ),
                  h(
                    'ul',
                    { class: 'cml' },
                    ...V.map((y) => {
                      const f = y.p.photo && y.d.photos[y.p.photo];
                      return h(
                        'li',
                        null,
                        h('i', {
                          class: 'mfo',
                          'aria-hidden': 'true',
                          style: f && f.f ? `background-image:url("${f.f}")` : null,
                        }),
                        h('div', null, h('b', null, y.p.n), h('small', null, y.p.cat)),
                        h(
                          'button',
                          {
                            class: 'btn ghost sm',
                            type: 'button',
                            on: {
                              click: () => {
                                d.close();
                                openPlace(y.c, y.p.id);
                              },
                            },
                          },
                          'Abrir',
                        ),
                        h(
                          'a',
                          {
                            class: 'btn ghost sm',
                            href: maps(y.p.q),
                            target: '_blank',
                            rel: 'noopener',
                            'data-nt': true,
                          },
                          'Maps',
                        ),
                      );
                    }),
                  ),
                  pt.length > 1
                    ? h(
                        'div',
                        { class: 'links' },
                        h(
                          'a',
                          {
                            class: 'btn ghost sm',
                            href: mapsRoute(pt.map((y) => y.p))[0],
                            target: '_blank',
                            rel: 'noopener',
                          },
                          'Todos en un mapa',
                        ),
                      )
                    : null,
                );
              })
            : [
                A.length
                  ? h('p', { class: 'm' }, 'No encontré nada con ese texto.')
                  : PSD.tarj(
                      '⭐',
                      'Todavía no guardas lugares',
                      'Toca la estrella de un lugar en cualquier país y aparecerá aquí, ordenado por ciudad.',
                    ),
              ]),
        );
      },
      d = DZ.dia(
        'Lugares por ciudad',
        h('p', { class: 'm' }, 'Todo lo que guardaste con la estrella, junto por ciudad.'),
        A.length > 3 ? bu : null,
        out,
        h(
          'div',
          { class: 'links' },
          HER.btn(
            'Agregar un lugar mío',
            () => {
              d.close();
              VIS.ver('lugares');
            },
            'ghost',
          ),
        ),
      );
    bu.addEventListener('input', pin);
    pin();
  },
};
