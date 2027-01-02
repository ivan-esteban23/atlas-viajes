import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { planCodes } from '../nucleo/plan';
import { HAL } from './encontrar-destino';
import { FRA } from './frases';
import { HER } from './herramientas';
import { paises } from './utiles';
import { VIS } from './vistas';

/* ===== tarjeta de alergias y dieta en el idioma local. Es dato de salud: queda solo en este equipo ===== */
export const ALG: any = {
  A: [
    ['Maní', '🥜'],
    ['Frutos secos', '🌰'],
    ['Leche y lácteos', '🥛'],
    ['Huevo', '🥚'],
    ['Pescado', '🐟'],
    ['Crustáceos', '🦐'],
    ['Moluscos', '🦪'],
    ['Trigo y gluten', '🌾'],
    ['Soya', '🫘'],
    ['Sésamo', ''],
    ['Mostaza', ''],
    ['Apio', ''],
  ],
  D: [
    ['Vegetariano', '🥗'],
    ['Vegano', '🌱'],
    ['Sin cerdo', '🐖'],
    ['Sin alcohol', '🍷'],
    ['Halal', ''],
  ],
  POCO: ['lo', 'km', 'mn', 'fil', 'ne'],
  lee: () =>
    ALG.p ||
    (ALG.p = fetch('data/ALER.json')
      .then((r) => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .catch((e) => {
        ALG.p = null;
        throw e;
      })),
  mi: () => IDM.l,
  hay: (V) => V.a.length || V.d.length || V.o,
  cartel(J, t, V, urg?) {
    const F = J[t],
      mi = ALG.mi(),
      X = [...new Set(['en', mi])].filter((x) => x !== t),
      nt = (e, k, s, l?) => h(e, { lang: l || t, dir: 'auto', 'data-nt': true, class: k || null }, s),
      al = V.a.length || V.o;
    const otro = (l) => {
      const G = J[l];
      return h(
        'div',
        { class: 'alo', lang: l, 'data-nt': true },
        urg
          ? h('p', null, G[3])
          : h(
              'p',
              null,
              [
                al ? G[0] + ' ' + [...V.a.map((i) => G[4 + i]), ...(V.o ? [V.o] : [])].join('; ') + '. ' + G[1] : '',
                V.d.map((i) => G[16 + i]).join(' '),
                G[2],
              ]
                .filter(Boolean)
                .join(' '),
            ),
      );
    };
    const d = h(
      'dialog',
      { class: 'fgr alt' + (urg ? ' alu' : ''), 'aria-label': 'Tarjeta de alergias y dieta' },
      ...(urg
        ? [
            nt('p', 'alA', F[3]),
            al
              ? h(
                  'ul',
                  { class: 'all' },
                  ...V.a.map((i) =>
                    h(
                      'li',
                      null,
                      ALG.A[i][1] ? h('i', { 'aria-hidden': 'true' }, ALG.A[i][1]) : null,
                      nt('span', '', F[4 + i]),
                    ),
                  ),
                  V.o ? h('li', null, HER.nt('span', V.o)) : null,
                )
              : null,
          ]
        : [
            al ? nt('p', 'alA', F[0]) : null,
            al
              ? h(
                  'ul',
                  { class: 'all' },
                  ...V.a.map((i) =>
                    h(
                      'li',
                      null,
                      ALG.A[i][1] ? h('i', { 'aria-hidden': 'true' }, ALG.A[i][1]) : null,
                      nt('span', '', F[4 + i]),
                    ),
                  ),
                  V.o ? h('li', null, HER.nt('span', V.o)) : null,
                )
              : null,
            al ? nt('p', 'alB', F[1]) : null,
            ...V.d.map((i) => nt('p', 'alB', F[16 + i])),
            nt('p', 'alC', F[2]),
          ]),
      ...X.map(otro),
      h(
        'small',
        null,
        t === mi
          ? 'Pregunta siempre y lleva tu medicamento contigo.'
          : 'Traducción sin revisar por un hablante nativo. Pregunta siempre y lleva tu medicamento contigo.',
      ),
      h(
        'div',
        { class: 'links' },
        HER.btn('Cerrar', () => d.close()),
        al
          ? HER.btn(
              urg ? 'Volver a la tarjeta' : '🚑 Tengo una reacción',
              () => {
                d.close();
                ALG.cartel(J, t, V, !urg);
              },
              urg ? 'ghost' : 'alr',
            )
          : null,
      ),
    );
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
    d.scrollTop = 0;
    return d;
  },
  async abre(c, t) {
    let J, P;
    try {
      [J, P] = await Promise.all([ALG.lee(), FRA.lee()]);
    } catch (e) {
      toast('No se pudo cargar esta parte');
      return;
    }
    let q = { C: [...planCodes()] };
    const V = HER.lee('alergias'),
      gr = () => HER.graba('alergias', V),
      le = h('div', { class: 'chips', role: 'group', 'aria-label': 'Idioma' }),
      av = h('div'),
      pv = h('div', { class: 'alv', 'aria-live': 'polite' }),
      bt = HER.btn('Mostrar en grande', () => {
        if (!ALG.hay(V)) {
          toast('Elige al menos una alergia o una dieta.');
          return;
        }
        ALG.cartel(J, t, V);
      }),
      ur = HER.btn('🚑 Tengo una reacción', () => ALG.cartel(J, t, V, 1), 'alr'),
      idi = () => {
        const L = P.P[c];
        if (!L.includes(t)) t = L[0];
        le.replaceChildren(
          ...L.map((x) =>
            h(
              'button',
              {
                class: 'chip',
                type: 'button',
                'data-nt': true,
                'aria-pressed': x === t,
                on: {
                  click: () => {
                    t = x;
                    idi();
                  },
                },
              },
              FRA.nom(x),
            ),
          ),
        );
        le.hidden = L.length < 2;
        ve();
      },
      ve = () => {
        const F = J[t],
          al = V.a.length || V.o;
        av.replaceChildren(
          t === ALG.mi()
            ? ''
            : h(
                'p',
                { class: 'avi1 mal' },
                ALG.POCO.includes(t)
                  ? 'Ningún hablante nativo revisó esta traducción y en este idioma hubo menos fuentes para compararla. Muéstrala junto con el inglés y confirma con alguien del lugar.'
                  : 'Ningún hablante nativo revisó esta traducción. Comparamos los nombres de los alimentos con otra fuente, pero puede tener errores: si tu alergia es grave, pídele a alguien del lugar que la confirme.',
              ),
        );
        pv.replaceChildren(
          ALG.hay(V)
            ? h(
                'div',
                { lang: t, dir: 'auto', 'data-nt': true },
                ...[
                  al ? F[0] + ' ' + [...V.a.map((i) => F[4 + i]), ...(V.o ? [V.o] : [])].join(' · ') : '',
                  al ? F[1] : '',
                  ...V.d.map((i) => F[16 + i]),
                  F[2],
                ]
                  .filter(Boolean)
                  .map((x) => h('p', null, x)),
              )
            : h('p', { class: 'm' }, 'Elige tus alergias o tu dieta y aquí verás el texto.'),
        );
      },
      ch = (L, k) =>
        h(
          'div',
          { class: 'chips' },
          ...L.map(([n, e], i) =>
            h(
              'button',
              {
                class: 'chip',
                type: 'button',
                'aria-pressed': V[k].includes(i),
                on: {
                  click: (x) => {
                    const y = V[k].includes(i);
                    V[k] = y ? V[k].filter((z) => z !== i) : [...V[k], i].sort((m, n_) => m - n_);
                    x.currentTarget.setAttribute('aria-pressed', !y);
                    gr();
                    ve();
                  },
                },
              },
              e ? h('i', { 'aria-hidden': 'true' }, e + ' ') : null,
              h('span', null, n),
            ),
          ),
        ),
      ot = h('input', {
        type: 'text',
        maxlength: '80',
        autocomplete: 'off',
        value: V.o || null,
        placeholder: 'Ej.: kiwi',
        on: {
          input: (e) => {
            V.o = e.target.value.trim();
            gr();
            ve();
          },
        },
      });
    const d = HAL.dia(
      'Tarjeta de alergias y dieta',
      h(
        'p',
        { class: 'm' },
        'Muéstrala en el restaurante: dice en el idioma local lo que no puedes comer. Queda solo en este equipo.',
      ),
      h(
        'div',
        { class: 'form' },
        h(
          'label',
          { class: 'field' },
          'País',
          paises(q, c, 'País', (v) => {
            c = v;
            t = null;
            idi();
          }),
        ),
      ),
      le,
      h('h4', null, 'Alergias'),
      ch(ALG.A, 'a'),
      h('h4', null, 'Dieta'),
      ch(ALG.D, 'd'),
      h('label', { class: 'field alq' }, 'Otra alergia (no se traduce: escríbela en el idioma local o en inglés)', ot),
      h('h4', null, 'Así dice'),
      pv,
      av,
      h('div', { class: 'links' }, bt, ur),
      h(
        'p',
        { class: 'nota2' },
        'La tarjeta ayuda a preguntar, no garantiza el plato. En una emergencia usa tu medicamento y llama al número local, que está en A mano.',
      ),
    );
    d.addEventListener('close', () => {
      if (S.tab === 'viaje' && /^(frases|herr)$/.test(VIS.v)) VIS.pinta();
    });
    idi();
    return d;
  },
  caja(c, t?) {
    const V = HER.lee('alergias'),
      n = ALG.hay(V),
      L = [...V.a.map((i) => ALG.A[i][0]), ...V.d.map((i) => ALG.D[i][0])];
    return h(
      'div',
      { class: 'box alb' },
      h(
        'div',
        null,
        h('h3', null, 'Tarjeta de alergias y dieta'),
        h(
          'p',
          { class: 'm' },
          ...(n
            ? L.flatMap((x, i) => [i ? ', ' : '', h('span', null, x)]).concat(
                V.o ? [HER.nt('span', (L.length ? ', ' : '') + V.o)] : [],
              )
            : ['Lo que no puedes comer, escrito en el idioma local para mostrarlo en el restaurante.']),
        ),
      ),
      h(
        'div',
        { class: 'links' },
        n
          ? HER.btn('Mostrar en grande', async () => {
              try {
                const [J, P] = await Promise.all([ALG.lee(), FRA.lee()]);
                ALG.cartel(J, P.P[c].includes(t) ? t : P.P[c][0], V);
              } catch (e) {
                toast('No se pudo cargar esta parte');
              }
            })
          : null,
        HER.btn(n ? 'Cambiar' : 'Preparar mi tarjeta', () => ALG.abre(c, t), n ? 'ghost' : ''),
      ),
    );
  },
};
