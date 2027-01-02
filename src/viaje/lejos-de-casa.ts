import { MOV } from '../animaciones/movimiento';
import { kmd } from '../nucleo/datos-pais';
import { h, sv } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MNO } from './a-mano';
import { CER } from './cerca';
import { HER } from './herramientas';
import { DZ } from './ventana';
import { VOL } from './volver-aqui';

/* --- qué tan lejos de casa --- */
export const LEJ = {
  async abre() {
    if (!(await DZ.mapa())) return;
    let c = await DZ.primero(),
      yo = null;
    const ca = DZ.casa();
    let desde = ca;
    if (c === desde) c = desde === 'JP' ? 'CL' : 'JP';
    const out = h('div', { 'aria-live': 'polite' }),
      li = sv('path', { class: 'li' }),
      av = sv('path', { class: 'av', d: 'M-9-7L13 0-9 7-5 0z' }),
      ar = sv(
        'svg',
        { viewBox: '0 0 320 120', 'aria-hidden': 'true', class: 'dzj' },
        sv('path', { class: 'ho', d: 'M10 104Q160 74 310 104' }),
        li,
        sv('circle', { cx: '30', cy: '100', r: '5' }),
        sv('circle', { cx: '290', cy: '100', r: '5' }),
        av,
      ),
      es = h('p', { class: 'nota2', role: 'status' });
    const pin: any = () => {
      const A = MNO.J[desde],
        B = MNO.J[c],
        b = yo || [B.la, B.lo],
        km = kmd([A.la, A.lo], b),
        al = 100 - 20 - Math.min(1, km / 2e4) * 150,
        P = `M30 100Q160 ${al} 290 100`,
        g = Math.round(CER.rumbo(b, [A.la, A.lo])),
        n = (x) => Math.round(x).toLocaleString(IDM.loc);
      li.setAttribute('d', P);
      const L = li.getTotalLength(),
        pon = (f) => {
          const p = li.getPointAtLength(L * f),
            q = li.getPointAtLength(Math.min(L, L * f + 1)),
            r = f < 1 ? (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI : 35;
          av.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${r})`);
        };
      out.replaceChildren(
        h(
          'div',
          { class: 'dzr' },
          h('h4', { 'data-nt': true }, n(km) + ' km'),
          DZ.fila('Vueltas a la Tierra', (km / 40030).toLocaleString(IDM.loc, { maximumFractionDigits: 2 })),
          DZ.fila('En avión, sin escalas', Math.max(1, Math.round(km / 850 + 0.5)) + ' h'),
          h(
            'div',
            null,
            h('span', null, 'Hacia tu casa'),
            h(
              'b',
              null,
              h('i', { class: 'dzb', 'aria-hidden': 'true', style: 'rotate:' + g + 'deg' }, '↑'),
              HER.nt('span', ' ' + g + '°'),
            ),
          ),
          yo || c === desde
            ? null
            : h(
                'div',
                null,
                h('span', null, 'Hora allá y en casa'),
                HER.nt('b', MNO.hora(B.z, new Date()) + ' · ' + MNO.hora(A.z, new Date())),
              ),
        ),
      );
      if (MOV.quieto()) {
        pon(0.5);
        return;
      }
      const T = (pin.t = (pin.t || 0) + 1),
        i0 = performance.now(),
        va = (x) => {
          if (T !== pin.t || !ar.isConnected) return;
          const k = Math.max(0, Math.min(1, (x - i0) / 1900)),
            f = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
          pon(f);
          if (k < 1) requestAnimationFrame(va);
        };
      li.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 0 });
      requestAnimationFrame(va);
    };
    const s2 = DZ.paises(c, (v) => {
      c = v;
      yo = null;
      es.textContent = '';
      pin();
    });
    DZ.dia(
      '¿Qué tan lejos estoy de casa?',
      h('p', { class: 'm' }, 'La distancia en línea recta, hacia dónde queda tu casa y qué hora es allá.'),
      h(
        'div',
        { class: 'form' },
        h(
          'label',
          { class: 'field' },
          'Mi casa está en',
          DZ.paises(desde, (v) => {
            desde = v;
            pin();
          }),
        ),
        h('label', { class: 'field' }, 'Estoy en', s2),
      ),
      ar,
      out,
      h(
        'div',
        { class: 'links' },
        HER.btn(
          'Usar mi ubicación',
          async () => {
            es.textContent = 'Buscando dónde estás…';
            try {
              const p: any = await VOL.donde();
              yo = [p.latitude, p.longitude];
              es.textContent = 'Medido desde donde estás ahora.';
              pin();
            } catch (e) {
              es.textContent = e.t || 'No se pudo saber dónde estás. Inténtalo otra vez.';
            }
          },
          'ghost',
        ),
      ),
      es,
      h('p', { class: 'nota2' }, 'Sin tu ubicación, mide entre las ciudades principales. Tu ubicación no se guarda.'),
    );
    pin();
  },
};
