import { h, sv } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MNO } from './a-mano';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* ===== diez funciones más: llamar a casa, cuenta por plato, chuleta de precios, lupa, temporizadores, turnos, qué ponerse y lo mejor del viaje ===== */
/* --- buena hora para llamar a casa: las dos horas a la vez --- */
export const LLM = {
  D: 8,
  H: 22,
  /* tramos del día, en minutos de allá, en que nadie está durmiendo */
  tramos(df) {
    const o = [];
    for (let t = LLM.D * 60; t < LLM.H * 60; t += 15) {
      const c = (((t - df) % 1440) + 1440) % 1440;
      if (c < LLM.D * 60 || c >= LLM.H * 60) continue;
      const u = o[o.length - 1];
      if (u && u[1] === t) u[1] = t + 15;
      else o.push([t, t + 15]);
    }
    return o;
  },
  reloj() {
    const a = sv('path', { d: 'M50 50V27' }),
      b = sv('path', { class: 'mi', d: 'M50 50V16' }),
      g = h(
        'div',
        { class: 'ezr' },
        sv(
          'svg',
          { viewBox: '0 0 100 100', 'aria-hidden': 'true' },
          sv('circle', { cx: '50', cy: '50', r: '45' }),
          ...Array.from({ length: 12 }, (_, i) =>
            sv('path', { class: 'ma', d: 'M50 9v5', transform: `rotate(${i * 30} 50 50)` }),
          ),
          a,
          b,
        ),
        h('small'),
        h('b', { 'data-nt': true }),
        h('span', { 'data-nt': true, 'aria-hidden': 'true' }),
      );
    g.pon = (n, m) => {
      m = ((m % 1440) + 1440) % 1440;
      a.setAttribute('transform', `rotate(${m / 2} 50 50)`);
      b.setAttribute('transform', `rotate(${(m % 60) * 6} 50 50)`);
      g.children[1].textContent = n;
      g.children[2].textContent = MNO.hm(m);
      const H = m / 60;
      g.children[3].textContent = H < 7 || H >= 23 ? '😴' : H < 9 ? '☕' : H < 20 ? '🙂' : '🌙';
      g.classList.toggle('no', H < LLM.D || H >= LLM.H);
    };
    return g;
  },
  async abre() {
    if (!(await DZ.mapa())) return;
    const c0 = await DZ.primero(),
      A = LLM.reloj(),
      B = LLM.reloj(),
      out = h('div', { class: 'dzr' }),
      r = h('input', { type: 'range', min: '0', max: '1425', step: '15' }),
      sel = DZ.paises(MNO.J[c0] ? c0 : 'JP', () => ini());
    let df = 0;
    const pin = () => {
        A.pon(IDM.nom(sel.value), +r.value);
        B.pon('Tu casa', +r.value - df);
      },
      ini = () => {
        const z = MNO.J[sel.value].z,
          d = new Date();
        df = MNO.des(z, d) - MNO.des(MNO.J[DZ.casa()].z, d);
        r.value = Math.round(MNO.min(z, d) / 15) * 15;
        const T = LLM.tramos(df);
        out.replaceChildren(
          h('h4', null, 'Llama entre'),
          ...T.map(([a, b]) =>
            h(
              'div',
              null,
              HER.nt('b', MNO.hm(a) + ' – ' + MNO.hm(b)),
              h(
                'span',
                null,
                h('span', null, 'en tu casa'),
                HER.nt('span', ' ' + MNO.hm(a - df) + ' – ' + MNO.hm(b - df)),
              ),
            ),
          ),
        );
        pin();
      };
    r.addEventListener('input', pin);
    DZ.dia(
      'Buena hora para llamar a casa',
      h('p', { class: 'm' }, 'Mira cuándo están despiertos allá y en tu casa.'),
      h('label', { class: 'field' }, 'Dónde estás', sel),
      h('div', { class: 'ezp' }, A, B),
      h('label', { class: 'field' }, 'Mueve la hora', r),
      out,
      h('p', { class: 'nota2' }, 'Cuenta de 8:00 a 22:00 en los dos lugares, con el horario de hoy.'),
    );
    ini();
  },
};
