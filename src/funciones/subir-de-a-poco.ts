import { ACM9 } from '../animaciones/copiloto-10';
import { toast } from '../nucleo/aviso';
import { h, sv } from '../nucleo/dom';
import { R10A } from '../viaje/aviso-altura';
import { AVI } from '../viaje/avisos';
import { R10 } from '../viaje/ayudas-ronda-10';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* 6. Subir de a poco */
export const SDP = {
  k: 'r10-altura',
  BAJA: 1500,
  /* reglas de la guía: 2.750 m en un solo día desde baja altura; 500 m por noche sobre los 3.000; una noche extra cada 1.000 m ganados */
  avisos(L) {
    const A = [],
      N = L.filter((x) => x.a != null);
    let sube = 0;
    N.forEach((x, i) => {
      const p = N[i - 1];
      if (!p) {
        if (x.a >= 2750)
          A.push({
            t: 'La primera noche anotada ya está a 2.750 m o más. La guía pide no llegar a dormir tan alto en un solo día desde baja altura.',
            n: x.n,
          });
        return;
      }
      if (x.a <= p.a) {
        sube = 0;
        return;
      }
      const g = x.a - Math.max(p.a, 3000);
      if (x.a >= 2750 && p.a < SDP.BAJA) {
        A.push({
          t: 'De baja altura a dormir a 2.750 m o más en un solo día. La guía pide una parada intermedia.',
          n: p.n + ' → ' + x.n,
        });
        sube = 0;
        return;
      }
      if (x.a > 3000 && x.a - p.a > 500) {
        A.push({ t: 'La altura de dormir sube más de 500 m en una noche, sobre los 3.000 m.', n: p.n + ' → ' + x.n });
        sube = 0;
        return;
      }
      if (g > 0) sube += g;
      if (sube > 1000) {
        A.push({ t: 'Subes más de 1.000 m sin una noche extra para aclimatarte.', n: p.n + ' → ' + x.n });
        sube = 0;
      }
    });
    return A;
  },
  abre() {
    const V = R10.lee(SDP.k);
    const lista = h('div', { class: 'r5l' }),
      svg = h('div'),
      avi = h('div', { role: 'status' }),
      bien = h(
        'div',
        { class: 'links' },
        HER.btn(
          'Está bien así',
          () => {
            R10A.calla();
            AVI.re();
            toast('Aviso callado hasta que cambien las alturas');
          },
          'ghost sm',
        ),
      ),
      pin = () => {
        R10.gr(SDP.k, V);
        const L = V.L.filter((x) => x.a != null);
        lista.replaceChildren(
          ...V.L.map((x) =>
            h(
              'div',
              { class: 'r5e' },
              HER.nt('b', x.n),
              HER.nt('small', x.a == null ? '—' : FZ.n(x.a) + ' m'),
              h(
                'div',
                { class: 'links' },
                ...R10.mueve(V.L, x, pin),
                HER.btn(
                  'Quitar',
                  () => {
                    const A = JSON.stringify(V);
                    V.L = V.L.filter((y) => y.id !== x.id);
                    pin();
                    HER.deshacer('Noche quitada', () => {
                      Object.assign(V, JSON.parse(A));
                      pin();
                    });
                  },
                  'ghost sm',
                ),
              ),
            ),
          ),
        );
        const W = 280,
          H = 120,
          mx = Math.max(1000, ...L.map((x) => x.a)),
          pts = L.map((x, i) => [20 + (i * (W - 40)) / Math.max(1, L.length - 1), H - 16 - (x.a / mx) * (H - 32)]);
        const path = sv('path', {
          d: pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(''),
          pathLength: 1,
        });
        svg.replaceChildren(
          L.length
            ? sv(
                'svg',
                { class: 'r5svg', viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' },
                path,
                ...pts.map((p) => sv('circle', { cx: p[0], cy: p[1], r: 3.5 })),
              )
            : h('p', { class: 'm' }, 'Anota la altura de cada noche.'),
        );
        if (L.length > 1) ACM9.montana(path);
        const A = SDP.avisos(V.L);
        avi.replaceChildren(
          ...(A.length
            ? A.map((a) => h('p', { class: 'r5no' }, HER.nt('b', a.n + '. '), h('span', null, a.t)))
            : L.length
              ? [h('p', { class: 'r5ok' }, 'Con estas noches no aparece un salto mayor que el de la guía.')]
              : []),
        );
        bien.hidden = !A.length;
        AVI.re();
      },
      nom = h('input', {
        type: 'text',
        maxlength: '40',
        'aria-label': 'Lugar de la noche',
        placeholder: 'Ej.: Namche',
      }),
      alt = h('input', {
        type: 'number',
        min: '0',
        max: '9000',
        'aria-label': 'Altura en metros',
        placeholder: '3440',
      });
    DZ.dia(
      'Subir de a poco',
      R10.caja(
        h(
          'p',
          { class: 'm' },
          'Anota la altura de cada noche. Te aviso si el ascenso es más rápido que la guía médica. No receto remedios y esto no reemplaza al médico.',
        ),
        h(
          'form',
          {
            class: 'form',
            on: {
              submit: (e) => {
                e.preventDefault();
                const n = nom.value.trim(),
                  a = +alt.value;
                if (!n) {
                  nom.focus();
                  return;
                }
                if (alt.value.trim() === '' || !isFinite(a) || a < 0 || a > 9000) {
                  alt.focus();
                  return;
                }
                if (V.L.length >= 30) {
                  toast('Puedes anotar hasta 30 noches');
                  return;
                }
                V.L.push({ id: HER.id(), n, a: Math.round(a) });
                nom.value = alt.value = '';
                pin();
                nom.focus();
              },
            },
          },
          h('label', { class: 'field' }, 'Dónde duermes', nom),
          h('label', { class: 'field' }, 'Altura, en metros', alt),
          h('button', { class: 'btn', type: 'submit' }, 'Agregar noche'),
        ),
        svg,
        lista,
        avi,
        bien,
        h(
          'p',
          { class: 'nota2' },
          'Guía usada: no dormir a 2.750 m o más el mismo día en que se sale de baja altura; sobre 3.000 m, subir la altura de dormir como máximo 500 m por noche y sumar una noche extra cada 1.000 m. Aquí, baja altura es menos de 1.500 m. Con síntomas, no subas a dormir más alto; si empeoran, baja.',
        ),
        R10.fuente(
          'CDC Yellow Book 2026, viajes a gran altura',
          'https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/high-altitude-travel-and-altitude-illness.html',
        ),
      ),
    ).classList.add('r5f5');
    pin();
  },
};
