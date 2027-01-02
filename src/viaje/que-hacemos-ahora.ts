import { MVI } from '../animaciones/ventanas';
import { toast } from '../nucleo/aviso';
import { kmd, openPlace } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { IDM } from '../nucleo/idiomas';
import { favsOf } from '../nucleo/plan';
import { MNO } from './a-mano';
import { CLI } from './clima';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { HRR } from './horario-del-dia';
import { HOY } from './hoy';
import { LLU } from './plan-lluvia';

/* --- qué hacemos ahora: tres ideas que caben en el tiempo libre, primero lo guardado --- */
export const QHA = {
  t: 120,
  te: 0,
  s: 0,
  async abre() {
    let q;
    try {
      q = await HER.datos();
      await MNO.lee();
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const Q = HER.dias(q);
    if (!Q.length) {
      toast('Primero agrega un país a tu plan');
      return;
    }
    let J = null,
      G = [];
    try {
      J = await LLU.lee();
    } catch (e) {}
    try {
      G = await CLI.grupos(q);
    } catch (e) {}
    if (!G.length) {
      toast('No se pudo cargar. Inténtalo de nuevo.');
      return;
    }
    const hoy = HER.iso(new Date()),
      x0 = Q.find((x) => x.f === hoy) || Q[HOY.k || 0] || Q[0];
    let gi = Math.max(
      0,
      G.findIndex((g) => g.X.some((y) => y.c === x0.c && y.j === x0.j)),
    );
    const out = h('div', { class: 'qhg', 'aria-live': 'polite' }),
      lista = (lej?) => {
        const g = G[gi],
          d = q.D[g.c],
          Hh = HER.lee('hechos'),
          fa = new Set(favsOf(g.c)),
          bajo = new Set((J && J.t[g.c]) || []),
          o = [];
        d.places.forEach((p) => {
          if (p.lat == null || Hh[g.c + '|' + p.id]) return;
          const k = kmd([g.lat, g.lng], [p.lat, p.lng]);
          if (k > 60 && !lej) return;
          const du = Math.max(
              30,
              Math.round(((HRR.T.find((t) => (t[0] as any).test(p.cat || '')) || [0, 90])[1] as any) / 15) * 15,
            ),
            vi = HRR.via(g, p);
          if (
            (!lej && du * 0.75 + 2 * vi > QHA.t) ||
            (QHA.te && !bajo.has(p.id) && !/museo|gastronom|termas|onsen|tienda|mercado/i.test(p.cat || ''))
          )
            return;
          o.push({
            p,
            n: p.n,
            z: p.city,
            du: lej ? du : Math.min(du, QHA.t - 2 * vi),
            vi,
            k,
            fa: fa.has(p.id),
            a: k * 1.3 < 1.6,
            c: g.c,
          });
        });
        if (lej) return o.sort((a, b) => a.k - b.k);
        if (J)
          (J.x[g.c] || []).forEach((r) => {
            if (r[6]) return;
            const k = kmd([g.lat, g.lng], [r[3], r[4]]),
              vi = HRR.via(g, { lat: r[3], lng: r[4] }),
              wd = new Date().getDay();
            if (k > 60 || r[5] === wd || 90 * 0.75 + 2 * vi > QHA.t) return;
            o.push({
              n: r[1],
              z: r[2],
              du: Math.min(90, QHA.t - 2 * vi),
              vi,
              a: k * 1.3 < 1.6,
              c: g.c,
              q: r[1] + ' ' + r[2],
              i: (LLU.I[r[0]] || ['📍'])[0],
            });
          });
        /* guardados primero; dentro de cada grupo, orden cambiante */
        const az = o.map((y, i) => ({ y, r: Math.abs(Math.sin((i + 1) * 12.9898 + QHA.s * 78.233) * 43758.5453) % 1 }));
        return az
          .sort((a, b) => ((!!b.y.fa && !QHA.s) as any) - ((!!a.y.fa && !QHA.s) as any) || a.r - b.r)
          .map((z) => z.y);
      },
      pin = () => {
        const L = lista(),
          lj = !L.length,
          M = lj ? lista(1).slice(0, 3) : L,
          g = G[gi],
          d_ = q.D[g.c],
          no = h(
            'p',
            { class: 'm' },
            QHA.te
              ? 'No hay lugares bajo techo que quepan en ese tiempo. Prueba con más horas.'
              : 'No hay lugares que quepan en ese tiempo. Prueba con más horas.',
          );
        out.replaceChildren(
          ...(lj ? [no, M.length ? h('b', null, 'Los más cercanos son estos:') : ''] : []),
          ...(M.length
            ? M.slice(0, 3).map((y) => {
                const f = y.p && y.p.photo && d_.photos[y.p.photo];
                return h(
                  'article',
                  { class: 'qhc' },
                  h(
                    'div',
                    { class: 'qhf', 'aria-hidden': 'true', style: f && f.f ? `background-image:url("${f.f}")` : null },
                    f && f.f ? null : y.i || '📍',
                  ),
                  h(
                    'div',
                    null,
                    y.fa ? h('em', null, 'Lo tienes guardado') : null,
                    h('b', null, y.n),
                    h(
                      'small',
                      null,
                      h('span', null, y.z),
                      HER.nt(
                        'span',
                        ' · ' +
                          (y.a ? '🚶' : '🚇') +
                          ' ' +
                          y.vi +
                          ' min · ⏱ ' +
                          (y.du >= 60
                            ? Math.floor(y.du / 60) + ' h' + (y.du % 60 ? ' ' + (y.du % 60) : '')
                            : y.du + ' min'),
                      ),
                    ),
                    h(
                      'div',
                      { class: 'links' },
                      y.p
                        ? HER.btn(
                            'Ver lugar',
                            () => {
                              d.close();
                              openPlace(y.c, y.p.id);
                            },
                            'sm',
                          )
                        : null,
                      h(
                        'a',
                        { class: 'btn ghost sm', href: maps(y.p ? y.p.q : y.q), target: '_blank', rel: 'noopener' },
                        'Cómo llegar',
                      ),
                    ),
                  ),
                );
              })
            : []),
        );
        mas.hidden = L.length < 4;
        MVI.baraja(out);
      },
      mas = HER.btn('🎲 Otras ideas', () => {
        QHA.s++;
        pin();
      }),
      seg = h(
        'div',
        { class: 'gseg', role: 'group', 'aria-label': 'Cuánto tiempo tienes' },
        ...[
          [60, '1 hora'],
          [120, '2 horas'],
          [240, 'Media jornada'],
          [540, 'Todo el día'],
        ].map(([v, t]) =>
          h(
            'button',
            {
              type: 'button',
              'aria-pressed': QHA.t === v,
              on: {
                click: (e) => {
                  QHA.t = v as any;
                  [...seg.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget));
                  pin();
                },
              },
            },
            t,
          ),
        ),
      ),
      s = h(
        'select',
        {
          on: {
            change: (e) => {
              gi = +e.target.value;
              pin();
            },
          },
        },
        ...G.map((g, i) => h('option', { value: i, 'data-nt': true }, IDM.t(g.n) + ' · ' + IDM.nom(g.c))),
      );
    s.value = gi;
    const d = HAL.dia(
      '¿Qué hacemos ahora?',
      h('label', { class: 'field' }, 'Dónde estás', s),
      h('p', { class: 'nota2', style: 'margin:14px 0 6px' }, 'Cuánto tiempo tienes'),
      seg,
      h(
        'label',
        { class: 'trc' },
        h('input', {
          type: 'checkbox',
          checked: QHA.te ? '' : null,
          on: {
            change: (e) => {
              QHA.te = e.target.checked ? 1 : 0;
              pin();
            },
          },
        }),
        h('span', null, 'Solo bajo techo'),
      ),
      out,
      h('div', { class: 'links' }, mas),
      h(
        'p',
        { class: 'nota2' },
        'Los tiempos son aproximados y se cuentan desde el centro de la ciudad. Revisa si está abierto antes de ir.',
      ),
    );
    d.classList.add('qhl');
    pin();
  },
};
