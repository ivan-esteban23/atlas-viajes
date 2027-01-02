import { MOV } from '../animaciones/movimiento';
import { h, sv } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- prueba de internet: baja un archivo del propio Atlas y dice para qué alcanza --- */
export const NET = {
  N: [
    [0.2, '💬', 'Mensajes de texto'],
    [1.5, '🗺️', 'Mapas y redes sociales'],
    [4, '📹', 'Videollamadas'],
    [6, '🎬', 'Video en alta definición'],
    [25, '📺', 'Video en 4K'],
  ],
  async mide(fn, se) {
    const P = [];
    for (let i = 0; i < 4; i++) {
      const t = performance.now();
      const r = await fetch('manifest.webmanifest?m=' + Date.now() + i, { cache: 'no-store', signal: se });
      await r.text();
      if (!r.ok) throw 0;
      if (i) P.push(performance.now() - t);
    }
    P.sort((a, b) => a - b);
    const u = 'data/JP.json?m=' + Date.now(),
      t = performance.now(),
      r = await fetch(u, { cache: 'no-store', signal: se });
    if (!r.ok) throw 0;
    let n = 0;
    const R = r.body && r.body.getReader();
    if (R)
      for (;;) {
        const { done, value } = await R.read();
        if (done) break;
        n += value.length;
        const s = (performance.now() - t) / 1000;
        fn((n * 0.75 * 8) / 1e6 / s, P[1]);
        if (s > 9) {
          R.cancel().catch(() => {});
          break;
        }
      }
    else n = (await r.arrayBuffer()).byteLength;
    const s = (performance.now() - t) / 1000;
    /* el servidor lo manda comprimido: se cuenta lo que viajó de verdad cuando el navegador lo dice */
    const e: any = performance.getEntriesByType('resource').find((x) => x.name.endsWith(u)),
      b = e && e.encodedBodySize > 1e5 && e.decodedBodySize === n ? e.encodedBodySize : n * 0.75;
    return { v: (b * 8) / 1e6 / s, p: P[1] };
  },
  abre() {
    const ag = sv('path', { class: 'ag', d: 'M100 100L97 96 100 26 103 96z' }),
      re = sv(
        'svg',
        { viewBox: '0 0 200 116', 'aria-hidden': 'true', class: 'dzn' },
        sv('path', { class: 'fo', d: 'M20 100A80 80 0 0 1 180 100' }),
        sv('path', { class: 'ba', d: 'M20 100A80 80 0 0 1 180 100', pathLength: '100' }),
        ag,
        sv('circle', { cx: '100', cy: '100', r: '7' }),
      ),
      v = h('b', { class: 'dzt', 'data-nt': true }, '—'),
      es = h('p', { class: 'm', role: 'status' }, 'Usa cerca de 2 MB de tus datos.'),
      li = h('ul', { class: 'dzu' }),
      ac = new AbortController(),
      pon = (x) => {
        const f = Math.min(1, Math.log10(1 + x) / 2);
        ag.style.transform = `rotate(${-90 + 180 * f}deg)`;
        re.querySelector('.ba').style.strokeDashoffset = 100 - 100 * f;
        v.textContent = x.toLocaleString(IDM.loc, { maximumFractionDigits: x < 10 ? 1 : 0 }) + ' Mbps';
      },
      b = HER.btn('Probar mi internet', async () => {
        if (!navigator.onLine) {
          es.textContent = 'No tienes conexión ahora.';
          return;
        }
        b.disabled = true;
        li.replaceChildren();
        pon(0);
        es.textContent = 'Midiendo…';
        try {
          const r = await NET.mide(pon, ac.signal);
          if (!li.isConnected) return;
          pon(r.v);
          es.replaceChildren(h('span', null, 'Respuesta:'), HER.nt('span', ' ' + Math.round(r.p) + ' ms'));
          li.replaceChildren(
            ...NET.N.map(([m, i, t]) => {
              const si = (r.v as any) >= (m as any);
              return h(
                'li',
                { class: si ? 'si' : 'no' },
                HER.nt('i', i),
                h('span', null, t),
                h('b', null, si ? 'Alcanza' : 'No alcanza'),
              );
            }),
          );
          if (!MOV.quieto())
            [...li.children].forEach((e, i) =>
              e.animate(
                [
                  { opacity: 0, transform: 'translateX(-18px)' },
                  { opacity: 1, transform: 'none' },
                ],
                { duration: 340, delay: i * 80, easing: MOV.curva, fill: 'backwards' },
              ),
            );
        } catch (e) {
          if (li.isConnected) es.textContent = 'No se pudo medir. Inténtalo otra vez.';
        }
        b.disabled = false;
      });
    const d = DZ.dia(
      '¿Alcanza el internet?',
      h('p', { class: 'm' }, 'Prueba el wifi del hotel o tu chip antes de una videollamada.'),
      h('div', { class: 'dzc' }, re, v, es),
      h('div', { class: 'links', style: 'justify-content:center' }, b),
      li,
      h(
        'p',
        { class: 'nota2' },
        'Mide la bajada desde el Atlas. Es una estimación: una videollamada también necesita buena subida, que aquí no se mide.',
      ),
    );
    d.addEventListener('close', () => ac.abort());
    ag.style.transform = 'rotate(-90deg)';
  },
};
