import { MOV } from '../animaciones/movimiento';
import { kmd } from '../nucleo/datos-pais';
import { h, sv } from '../nucleo/dom';
import { PLAN } from '../nucleo/plan';
import { MNO } from './a-mano';
import { CER } from './cerca';
import { HER } from './herramientas';
import { REM } from './remedios';
import { DZ } from './ventana';

/* --- de qué lado del avión da el sol, siguiendo la ruta más corta --- */
export const LAD = {
  o: null,
  /* punto de la Tierra donde el sol está justo arriba */
  sub(t) {
    const d = new Date(t),
      r = Math.PI / 180,
      g = ((2 * Math.PI) / 365) * ((t - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5 - 0.5),
      eq =
        229.18 *
        (0.000075 +
          0.001868 * Math.cos(g) -
          0.032077 * Math.sin(g) -
          0.014615 * Math.cos(2 * g) -
          0.040849 * Math.sin(2 * g)),
      de =
        (0.006918 -
          0.399912 * Math.cos(g) +
          0.070257 * Math.sin(g) -
          0.006758 * Math.cos(2 * g) +
          0.000907 * Math.sin(2 * g) -
          0.002697 * Math.cos(3 * g) +
          0.00148 * Math.sin(3 * g)) /
        r;
    return [de, (((720 - ((t / 6e4) % 1440) - eq) / 4 + 540) % 360) - 180];
  },
  punto(a, b, f) {
    const r = Math.PI / 180,
      v = ([p, q]) => [Math.cos(p * r) * Math.cos(q * r), Math.cos(p * r) * Math.sin(q * r), Math.sin(p * r)],
      A = v(a),
      B = v(b),
      w = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))) || 1e-9,
      s = Math.sin((1 - f) * w) / Math.sin(w),
      u = Math.sin(f * w) / Math.sin(w),
      P = A.map((x, i) => x * s + B[i] * u);
    return [Math.atan2(P[2], Math.hypot(P[0], P[1])) / r, Math.atan2(P[1], P[0]) / r];
  },
  /* para cada tramo: ángulo del sol respecto de la nariz del avión y altura */
  vuelo(a, b, t0) {
    const km = kmd(a, b),
      hs = km / 850 + 0.5,
      N = 60,
      L = [];
    for (let i = 0; i < N; i++) {
      const f = (i + 0.5) / N,
        p = LAD.punto(a, b, f),
        t = t0 + f * hs * 36e5,
        s = LAD.sub(t);
      L.push({
        g: (CER.rumbo(p, s) - CER.rumbo(p, LAD.punto(a, b, Math.min(1, f + 0.004))) + 720) % 360,
        al: 90 - kmd(p, s) / 111.19,
      });
    }
    let D = 0,
      I = 0,
      n = 0;
    L.forEach((x) => {
      if (x.al < -3) return;
      n++;
      const s = Math.sin((x.g * Math.PI) / 180) * Math.cos((Math.max(0, x.al) * Math.PI) / 180);
      if (s > 0.17) D++;
      else if (s < -0.17) I++;
    });
    return { km, hs, L, D: D / N, I: I / N, luz: n / N };
  },
  async abre() {
    if (!(await DZ.mapa())) return;
    const o = (LAD.o = LAD.o || {
      a: DZ.casa(),
      b: await DZ.primero(),
      f: HER.esF(PLAN.ini) ? PLAN.ini : HER.iso(new Date()),
      h: '10:00',
    });
    if (o.a === o.b) o.b = o.a === 'JP' ? 'CL' : 'JP';
    let tk = 0;
    const f = h('input', { type: 'date', value: o.f }),
      t = h('input', { type: 'time', value: o.h }),
      av = sv(
        'svg',
        { viewBox: '0 0 240 190', 'aria-hidden': 'true', class: 'dza' },
        sv('path', { class: 'iz', d: 'M0 0h112v190H0z' }),
        sv('path', { class: 'de', d: 'M128 0h112v190H128z' }),
        sv('path', {
          class: 'cu',
          d: 'M120 14c7 0 11 11 11 26v28l72 44v13l-72-20v38l21 16v10l-32-9-32 9v-10l21-16v-38l-72 20v-13l72-44V40c0-15 4-26 11-26z',
        }),
        sv(
          'g',
          { class: 'so' },
          sv('circle', { r: '13' }),
          ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => sv('path', { d: 'M0-18V-24', transform: `rotate(${a})` })),
        ),
      ),
      out = h('div', { 'aria-live': 'polite' }),
      so = av.querySelector('.so'),
      pon = (x) => {
        const r = (x.g * Math.PI) / 180;
        so.setAttribute('transform', `translate(${120 + 94 * Math.sin(r)} ${95 - 72 * Math.cos(r)})`);
        so.style.opacity = x.al < -3 ? 0.12 : 1;
      },
      pin = () => {
        const T = ++tk;
        if (!HER.esF(f.value) || !/^\d\d:\d\d$/.test(t.value) || o.a === o.b) {
          out.replaceChildren(
            h('p', { class: 'm' }, o.a === o.b ? 'Elige dos países distintos.' : 'Pon la fecha y la hora de salida.'),
          );
          return;
        }
        o.f = f.value;
        o.h = t.value;
        const A = MNO.J[o.a],
          B = MNO.J[o.b],
          R = LAD.vuelo([A.la, A.lo], [B.la, B.lo], REM.inst(A.z, o.f, o.h).getTime()),
          df = R.D - R.I,
          no = R.luz < 0.05,
          ig = Math.abs(df) < 0.08,
          pc = (x) => Math.round(x * 100) + '%';
        av.querySelector('.de').style.opacity = 0.1 + R.D * 0.75;
        av.querySelector('.iz').style.opacity = 0.1 + R.I * 0.75;
        out.replaceChildren(
          h(
            'div',
            { class: 'dzr' },
            h(
              'h4',
              null,
              no
                ? 'Vuelas de noche: da lo mismo el lado'
                : ig
                  ? 'El sol se reparte: da lo mismo el lado'
                  : df > 0
                    ? 'Siéntate a la izquierda para evitar el sol'
                    : 'Siéntate a la derecha para evitar el sol',
            ),
            no ? null : DZ.fila('Sol por la izquierda', pc(R.I)),
            no ? null : DZ.fila('Sol por la derecha', pc(R.D)),
            DZ.fila('Vuelo de noche', pc(1 - R.luz)),
            DZ.fila(
              'Duración aproximada',
              Math.floor(R.hs) + ' h ' + ((Math.round(((R.hs % 1) * 60) / 5) * 5) % 60) + ' min',
            ),
          ),
          no || ig ? '' : h('p', { class: 'nota2' }, 'Si prefieres mirar el sol, elige el otro lado.'),
        );
        if (MOV.quieto()) {
          pon(R.L.find((x) => x.al >= -3) || R.L[0]);
          return;
        }
        const i0 = performance.now(),
          va = (n) => {
            if (T !== tk || !av.isConnected) return;
            const k = Math.max(0, Math.min(1, (n - i0) / 4200)) * (R.L.length - 1),
              i = Math.floor(k),
              x = R.L[i],
              y = R.L[Math.min(i + 1, R.L.length - 1)];
            let d = y.g - x.g;
            if (d > 180) d -= 360;
            if (d < -180) d += 360;
            pon({ g: x.g + d * (k - i), al: x.al + (y.al - x.al) * (k - i) });
            if (k < R.L.length - 1) requestAnimationFrame(va);
          };
        requestAnimationFrame(va);
      };
    f.addEventListener('change', pin);
    t.addEventListener('change', pin);
    const d = DZ.dia(
      '¿De qué lado me siento?',
      h('p', { class: 'm' }, 'Descubre por qué ventana entrará el sol durante tu vuelo.'),
      h(
        'div',
        { class: 'form' },
        h(
          'label',
          { class: 'field' },
          'Sales desde',
          DZ.paises(o.a, (v) => {
            o.a = v;
            pin();
          }),
        ),
        h(
          'label',
          { class: 'field' },
          'Llegas a',
          DZ.paises(o.b, (v) => {
            o.b = v;
            pin();
          }),
        ),
        h('label', { class: 'field' }, 'Fecha', f),
        h('label', { class: 'field' }, 'Hora de salida', t),
      ),
      av,
      h('div', { class: 'dzl', 'aria-hidden': 'true' }, h('span', null, 'Izquierda'), h('span', null, 'Derecha')),
      out,
      h(
        'p',
        { class: 'nota2' },
        'Calcula un vuelo directo por la ruta más corta entre las ciudades principales. Tu avión puede seguir otra ruta.',
      ),
    );
    d.addEventListener('close', () => tk++);
    pin();
  },
};
