import { MVI } from '../animaciones/ventanas';
import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { getG, openCountry } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { S } from '../nucleo/estado';
import { MNO } from './a-mano';
import { AGE } from './agenda';
import { HAL } from './encontrar-destino';
import { GUI } from './guia-visas';
import { HER } from './herramientas';
import { HRR } from './horario-del-dia';
import { paises } from './utiles';

/* --- escala larga: si alcanza el tiempo para salir del aeropuerto --- */
export const ESC = {
  f: { a: '08:00', b: '18:00', m: 45, i: 1, e: 0 },
  c: '',
  /* minutos: salir del avión y migración, volver con margen, y el camino de ida y vuelta */
  calc(o) {
    let t = HRR.min(o.b) - HRR.min(o.a);
    if (t <= 0) t += 1440;
    const sal = (o.i ? 60 : 25) + (o.e ? 20 : 0),
      vol = o.i ? 150 : 100,
      lib = t - sal - vol - 2 * o.m;
    return { t, sal, vol, lib, A: HRR.min(o.a) };
  },
  async abre() {
    let q;
    try {
      [q] = await Promise.all([HER.datos(), MNO.lee()]);
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const G = await getG().catch(() => ({}));
    if (!byCode[ESC.c]) ESC.c = q.C[0] || S.c;
    const o = ESC.f,
      out = h('div', { 'aria-live': 'polite' }),
      dur = (x) => (x >= 60 ? Math.floor(x / 60) + ' h ' : '') + (x % 60 ? (x % 60) + ' min' : ''),
      hm = (x) => MNO.hm(x % 1440),
      pin = () => {
        const r = ESC.calc(o),
          k = r.lib < 60 ? 0 : r.lib < 150 ? 1 : 2,
          [v, vt] = GUI.visa(ESC.c, G[ESC.c]),
          A = r.A,
          L = [
            [A, '🛬', 'Aterrizas'],
            [A + r.sal, '🚕', 'Sales del aeropuerto'],
            [A + r.sal + o.m, '🏙️', 'Llegas al centro'],
            [A + r.sal + o.m + r.lib, '🚆', 'Vuelve al aeropuerto'],
            [A + r.sal + 2 * o.m + r.lib, '🛂', 'Pasa por seguridad'],
            [A + r.t, '🛫', 'Despega tu próximo vuelo'],
          ];
        out.replaceChildren(
          h(
            'div',
            { class: 'esv v' + k },
            h(
              'b',
              null,
              ['Mejor quédate en el aeropuerto', 'Alcanza para una vuelta corta', 'Sí, alcanza para pasear'][k],
            ),
            r.lib > 0
              ? h(
                  'span',
                  null,
                  h('span', null, 'Tiempo libre en la ciudad:'),
                  HER.nt('strong', ' ' + dur(Math.round(r.lib / 5) * 5).trim()),
                )
              : h('span', null, 'No queda tiempo libre con un margen seguro.'),
          ),
          k
            ? h(
                'ol',
                { class: 'eslt' + (MVI.nuevo('escala', [A, r.t, o.m, r.sal].join()) ? ' mve' : '') },
                ...L.map(([m, i, t]) =>
                  h('li', null, HER.nt('b', hm(m)), h('i', { 'aria-hidden': 'true' }, i), h('span', null, t)),
                ),
              )
            : h('p', { class: 'm' }, 'Busca una sala con ducha, come con calma y camina un poco.'),
          k
            ? h(
                'p',
                { class: v === 2 || v === 3 ? 'avi1 mal' : 'avi1' },
                h('span', null, 'Para salir tienes que poder entrar al país.'),
                ' ',
                h('span', null, vt),
              )
            : '',
          h(
            'div',
            { class: 'links' },
            k
              ? HER.btn(
                  'Ver qué hay cerca',
                  () => {
                    d.close();
                    openCountry(ESC.c, 'explorar');
                  },
                  'sm',
                )
              : null,
            h(
              'a',
              {
                class: 'btn ghost sm',
                href: maps('luggage storage airport ' + (byCode[ESC.c].name || '')),
                target: '_blank',
                rel: 'noopener',
              },
              'Dónde dejar la maleta',
            ),
          ),
        );
      },
      ti = (k, t) =>
        h(
          'label',
          { class: 'field' },
          t,
          h('input', {
            type: 'time',
            value: o[k],
            on: {
              input: (e) => {
                if (AGE.RE.test(e.target.value)) {
                  o[k] = e.target.value;
                  pin();
                }
              },
            },
          }),
        ),
      ch = (k, t) =>
        h(
          'label',
          { class: 'trc' },
          h('input', {
            type: 'checkbox',
            checked: o[k] ? '' : null,
            on: {
              change: (e) => {
                o[k] = e.target.checked ? 1 : 0;
                pin();
              },
            },
          }),
          h('span', null, t),
        ),
      m = h(
        'select',
        {
          on: {
            change: (e) => {
              o.m = +e.target.value;
              pin();
            },
          },
        },
        ...[15, 30, 45, 60, 75, 90].map((x) => h('option', { value: x, 'data-nt': true }, dur(x).trim())),
      );
    m.value = o.m;
    const d = HAL.dia(
      'Escala larga',
      h('p', { class: 'm' }, 'Pon tus horarios y te decimos si alcanza para conocer la ciudad entre dos vuelos.'),
      h(
        'label',
        { class: 'field' },
        'País de la escala',
        paises(q, ESC.c, 'País', (z) => {
          ESC.c = z;
          pin();
        }),
      ),
      h(
        'div',
        { class: 'form' },
        ti('a', 'Aterrizas a las'),
        ti('b', 'Tu próximo vuelo sale a las'),
        h('label', { class: 'field' }, 'Del aeropuerto al centro', m),
      ),
      ch('i', 'El próximo vuelo es internacional'),
      ch('e', 'Tengo que retirar mi maleta'),
      out,
      h(
        'p',
        { class: 'nota2' },
        'Es una estimación con margen para filas. Confirma con tu aerolínea y revisa el tráfico antes de salir.',
      ),
    );
    d.classList.add('esl');
    pin();
  },
};
