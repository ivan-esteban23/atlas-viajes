import { MOV } from '../animaciones/movimiento';
import { byCode } from '../datos/paises';
import { getData, kmd, openPlace } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { favsOf } from '../nucleo/plan';
import { MNO } from './a-mano';
import { HER } from './herramientas';
import { VJ } from './preparar';

/* ===== lugares cerca de la persona o de un lugar de su plan ===== */
export const CER = {
  L: null,
  rumbo(a, b) {
    const r = Math.PI / 180,
      y = Math.sin((b[1] - a[1]) * r) * Math.cos(b[0] * r),
      x =
        Math.cos(a[0] * r) * Math.sin(b[0] * r) - Math.sin(a[0] * r) * Math.cos(b[0] * r) * Math.cos((b[1] - a[1]) * r);
    return (Math.atan2(y, x) / r + 360) % 360;
  },
  async busca(p, c) {
    await MNO.lee();
    const C = c
        ? [c]
        : Object.entries(MNO.J)
            .filter(([k]) => byCode[k])
            .map(([k, o]) => [k, kmd(p, [(o as any).la, (o as any).lo])])
            .sort((a, b) => (a[1] as any) - (b[1] as any))
            .slice(0, 3)
            .map((x) => x[0]),
      R = await Promise.allSettled(C.map(getData));
    if (R.every((r) => r.status !== 'fulfilled')) throw 0;
    return R.flatMap((r, i) =>
      r.status === 'fulfilled'
        ? r.value.places
            .filter((x) => x.lat != null)
            .map((x) => ({ c: C[i], d: r.value, x, km: kmd(p, [x.lat, x.lng]), g: CER.rumbo(p, [x.lat, x.lng]) }))
        : [],
    )
      .sort((a, b) => a.km - b.km)
      .slice(0, 8);
  },
  fila: (o) => {
    const f = o.x.photo && o.d.photos[o.x.photo];
    return h(
      'div',
      { class: 'cer1' },
      h('button', {
        class: 'fo',
        type: 'button',
        'aria-label': 'Abrir ' + o.x.n,
        style: f && f.f ? `background-image:url("${f.f}")` : null,
        on: { click: () => openPlace(o.c, o.x.id) },
      }),
      h('div', null, h('b', null, o.x.n), h('small', null, o.x.city)),
      h(
        'span',
        { class: 'cek' },
        h('i', { 'aria-hidden': 'true', style: 'rotate:' + Math.round(o.g) + 'deg' }, '↑'),
        HER.nt(
          'b',
          (o.km < 10
            ? o.km.toLocaleString(IDM.loc, { maximumFractionDigits: 1 })
            : Math.round(o.km).toLocaleString(IDM.loc)) + ' km',
        ),
      ),
      h(
        'a',
        {
          class: 'lnk',
          href: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(o.x.q),
          target: '_blank',
          rel: 'noopener',
        },
        'Cómo llegar',
      ),
    );
  },
  caja(x, q) {
    const out = h('div', { class: 'cel', role: 'status' }),
      d = q.D[x.c],
      P = d.places.filter((p) => p.lat != null && favsOf(x.c).includes(p.id)),
      pon = async (p, c?, id?) => {
        out.replaceChildren(h('p', { class: 'nota2' }, 'Buscando…'));
        try {
          const L = (await CER.busca(p, c)).filter((o) => o.x.id !== id);
          out.replaceChildren(
            L[0] && L[0].km > 300
              ? h('p', { class: 'nota2' }, 'No hay lugares del Atlas a menos de 300 km. Estos son los más cercanos.')
              : '',
            ...L.map(CER.fila),
            h(
              'p',
              { class: 'nota2' },
              'Distancias en línea recta. La flecha apunta como en un mapa, con el norte arriba.',
            ),
          );
          if (!MOV.quieto())
            [...out.querySelectorAll('.cer1')].forEach((e, i) =>
              e.animate(
                [
                  { opacity: 0, transform: 'translateY(14px)' },
                  { opacity: 1, transform: 'none' },
                ],
                { duration: 380, delay: i * 50, easing: MOV.curva, fill: 'backwards' },
              ),
            );
        } catch (e) {
          out.replaceChildren(h('p', { class: 'nota2' }, 'No se pudo cargar algún país. Revisa tu conexión.'));
        }
      },
      s = h(
        'select',
        {
          class: 'pillsel',
          'aria-label': 'Buscar cerca de un lugar guardado',
          on: {
            change: (e) => {
              const p = P.find((y) => y.id === e.target.value);
              if (p) pon([p.lat, p.lng], x.c, p.id);
            },
          },
        },
        h('option', { value: '' }, 'O cerca de un lugar guardado…'),
        ...P.map((p) => h('option', { value: p.id }, p.n)),
      );
    return h(
      'div',
      { class: 'box', style: 'margin-top:20px' },
      h('h3', null, 'Cerca de ti'),
      h(
        'p',
        { class: 'm' },
        'Los lugares del Atlas más cercanos a donde estás. Tu ubicación se usa solo aquí: no se guarda ni se envía.',
      ),
      h(
        'div',
        { class: 'links' },
        HER.btn(
          'Buscar cerca de mí',
          () => {
            if (!navigator.geolocation || VJ.claude) {
              out.replaceChildren(
                h('p', { class: 'nota2' }, 'Aquí no se puede usar tu ubicación. Ábrelo en la dirección web del Atlas.'),
              );
              return;
            }
            out.replaceChildren(h('p', { class: 'nota2' }, 'Buscando dónde estás…'));
            navigator.geolocation.getCurrentPosition(
              (g) => pon([g.coords.latitude, g.coords.longitude]),
              (e) =>
                out.replaceChildren(
                  h(
                    'p',
                    { class: 'nota2' },
                    e.code === 1
                      ? 'No diste permiso para usar tu ubicación. Puedes buscar cerca de un lugar guardado.'
                      : 'No se pudo saber dónde estás. Inténtalo otra vez.',
                  ),
                ),
              { timeout: 15000, maximumAge: 120000 },
            );
          },
          'sm',
        ),
        P.length ? s : null,
      ),
      out,
    );
  },
};
