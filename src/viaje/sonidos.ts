import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- sonidos para dormir, hechos en el equipo: no descarga nada --- */
export const RUI = {
  L: [
    ['lluvia', '🌧️', 'Lluvia'],
    ['olas', '🌊', 'Olas'],
    ['viento', '🍃', 'Viento'],
    ['cabina', '✈️', 'Avión'],
  ],
  arma(k, a, sal) {
    const n = a.sampleRate * 6,
      m = Math.floor(a.sampleRate * 0.25),
      b = a.createBuffer(2, n, a.sampleRate);
    /* el comienzo se funde con lo que seguiría al final, para que la repetición no suene como un clic */
    for (let c = 0; c < 2; c++) {
      const D = b.getChannelData(c),
        X = new Float32Array(n + m);
      let u = 0;
      for (let i = 0; i < n + m; i++) {
        const w = Math.random() * 2 - 1;
        if (k === 'lluvia') X[i] = w * 0.5;
        else {
          u = (u + 0.02 * w) / 1.02;
          X[i] = u * 3.4;
        }
      }
      for (let i = 0; i < n; i++) D[i] = i < m ? (X[i] * i) / m + X[n + i] * (1 - i / m) : X[i];
    }
    const s = a.createBufferSource(),
      f = a.createBiquadFilter(),
      g = a.createGain(),
      X = [s];
    s.buffer = b;
    s.loop = true;
    const lfo = (p, h0, o) => {
      const l = a.createOscillator(),
        q = a.createGain();
      l.frequency.value = h0;
      q.gain.value = o;
      l.connect(q).connect(p);
      l.start();
      X.push(l);
    };
    if (k === 'lluvia') {
      f.type = 'bandpass';
      f.frequency.value = 2600;
      f.Q.value = 0.35;
      g.gain.value = 0.55;
      lfo(g.gain, 0.09, 0.08);
    } else if (k === 'olas') {
      f.type = 'lowpass';
      f.frequency.value = 900;
      g.gain.value = 0.5;
      lfo(g.gain, 0.1, 0.42);
      lfo(f.frequency, 0.1, 500);
    } else if (k === 'viento') {
      f.type = 'bandpass';
      f.frequency.value = 480;
      f.Q.value = 0.8;
      g.gain.value = 0.9;
      lfo(f.frequency, 0.07, 230);
      lfo(g.gain, 0.05, 0.35);
    } else {
      f.type = 'lowpass';
      f.frequency.value = 420;
      g.gain.value = 0.8;
    }
    s.connect(f).connect(g).connect(sal);
    s.start();
    return () =>
      X.forEach((y) => {
        try {
          y.stop();
        } catch (e) {}
      });
  },
  abre() {
    let a = null,
      sal = null,
      k = '',
      off = null,
      fin = 0,
      iv = 0,
      mi = 30,
      vo = 0.5;
    const on = h(
        'div',
        { class: 'dyo', 'aria-hidden': 'true' },
        ...Array.from({ length: 14 }, (_, i) =>
          h('i', { style: `--d:${((i * 37) % 14) / -7}s;--a:${0.35 + ((i * 29) % 13) / 20}` }),
        ),
      ),
      es = h('p', { class: 'm', role: 'status' }, 'Elige un sonido.'),
      para = () => {
        clearInterval(iv);
        if (off) off();
        off = null;
        k = '';
        on.classList.remove('va');
        [...bs.children].forEach((b) => b.setAttribute('aria-pressed', false));
        es.textContent = 'Elige un sonido.';
      },
      reloj = () => {
        const x = fin ? fin - Date.now() : 0;
        if (fin && x <= 0) {
          para();
          return;
        }
        if (fin && x < 2e4 && sal) sal.gain.setTargetAtTime(0, a.currentTime, 6);
        es.replaceChildren(
          ...(fin
            ? [h('span', null, 'Se apaga en'), HER.nt('span', ' ' + Math.ceil(x / 6e4) + ' min')]
            : [h('span', null, 'Suena hasta que lo pares.')]),
        );
      },
      pone = (x) => {
        if (k === x) {
          para();
          return;
        }
        try {
          if (!a) {
            a = new (window.AudioContext || (window as any).webkitAudioContext)();
            sal = a.createGain();
            sal.connect(a.destination);
          }
          a.resume();
        } catch (e) {
          toast('Este navegador no puede hacer el sonido');
          return;
        }
        if (off) off();
        clearInterval(iv);
        k = x;
        sal.gain.cancelScheduledValues(a.currentTime);
        sal.gain.setValueAtTime(0, a.currentTime);
        sal.gain.linearRampToValueAtTime(vo, a.currentTime + 1.2);
        off = RUI.arma(x, a, sal);
        on.classList.add('va');
        [...bs.children].forEach((b, i) => b.setAttribute('aria-pressed', RUI.L[i][0] === x));
        fin = mi ? Date.now() + mi * 6e4 : 0;
        reloj();
        iv = setInterval(reloj, 1000);
      },
      bs = h(
        'div',
        { class: 'dys', role: 'group', 'aria-label': 'Sonido' },
        ...RUI.L.map(([x, i, t]) =>
          h(
            'button',
            { type: 'button', 'aria-pressed': false, on: { click: () => pone(x) } },
            HER.nt('i', i),
            h('span', null, t),
          ),
        ),
      ),
      d = DZ.dia(
        'Sonidos para dormir',
        h('p', { class: 'm' }, 'Tapa el ruido del hotel, del bus o del avión.'),
        bs,
        on,
        es,
        h(
          'div',
          { style: 'margin:14px 0' },
          DZ.gr(
            'Apagar solo',
            [
              [15, '15 min'],
              [30, '30 min'],
              [60, '60 min'],
              [0, 'Sin límite'],
            ],
            mi,
            (v) => {
              mi = v;
              fin = v ? Date.now() + v * 6e4 : 0;
              if (k) {
                sal.gain.cancelScheduledValues(a.currentTime);
                sal.gain.setTargetAtTime(vo, a.currentTime, 0.2);
                reloj();
              }
            },
          ),
        ),
        h(
          'label',
          { class: 'field' },
          'Volumen',
          h('input', {
            type: 'range',
            min: '5',
            max: '100',
            value: '50',
            on: {
              input: (e) => {
                vo = e.target.value / 100;
                if (k) sal.gain.setTargetAtTime(vo, a.currentTime, 0.05);
              },
            },
          }),
        ),
        h(
          'p',
          { class: 'nota2' },
          'Con audífonos, usa un volumen bajo. En algunos teléfonos el sonido se corta al bloquear la pantalla.',
        ),
      );
    d.addEventListener('close', () => {
      para();
      if (a) a.close().catch(() => {});
    });
  },
};
