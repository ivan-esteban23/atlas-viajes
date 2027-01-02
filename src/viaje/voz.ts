import { MOV } from '../animaciones/movimiento';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { FRA } from './frases';
import { HER } from './herramientas';

/* ===== más funciones (26-12): voz en las frases, antes de salir, reservas, a mano, dividir gastos, encontrar y comparar destinos y compartir el plan =====
   Todo lo que escribe la persona queda solo en su navegador y va en el respaldo: nunca en los archivos del sitio. */

/* ===== voz de las frases: grabaciones propias en data/V-<lengua>.json (16 mp3 en base64). Si faltan, la voz del equipo ===== */
export const VOZ: any = {
  sin: ['km'],
  cer: ['hy', 'mn', 'uz', 'lo'],
  J: {},
  A: null,
  tk: 0,
  lento: false,
  arch: (t) => 'V-' + t,
  hay: (t) => !VOZ.sin.includes(t) || !!FRA.voz(t),
  lee(t) {
    return (
      VOZ.J[t] ||
      (VOZ.J[t] = VOZ.sin.includes(t)
        ? Promise.reject(0)
        : fetch('data/V-' + t + '.json')
            .then((r) => {
              if (!r.ok) throw 0;
              return r.json();
            })
            .then(
              (L) =>
                (VOZ.J[t].L = L.map((b) => {
                  const s = atob(b),
                    a = new Uint8Array(s.length);
                  for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
                  return a;
                })),
            )
            .catch((e) => {
              delete VOZ.J[t];
              throw e;
            }))
    );
  },
  para() {
    VOZ.tk++;
    if (VOZ.A) VOZ.A.pause();
    if (VOZ.S) {
      try {
        VOZ.S.stop();
      } catch (e) {}
      VOZ.S = null;
    }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    VOZ.marca(null);
  },
  /* marca la frase que suena; el texto se va pintando al ritmo de la voz */
  marca(e) {
    if (VOZ.e && VOZ.e !== e) {
      VOZ.e.classList.remove('son');
      VOZ.e.style.removeProperty('--k');
    }
    VOZ.e = e;
    if (e) {
      e.classList.add('son');
      e.style.setProperty('--k', '0');
    }
  },
  avance(e, f, k) {
    const t = () => {
      if (k !== VOZ.tk || VOZ.e !== e) return;
      const v = f();
      e.style.setProperty('--k', Math.min(1, Math.max(0, v)).toFixed(3));
      requestAnimationFrame(t);
    };
    requestAnimationFrame(t);
  },
  /* toca un clip y avisa al terminar: true si sonó entero */
  suena(a, e, k) {
    const v = VOZ.lento ? 0.68 : 1;
    return new Promise((ok, mal) => {
      const A = (VOZ.A = VOZ.A || new Audio());
      if (VOZ.u) URL.revokeObjectURL(VOZ.u);
      VOZ.u = URL.createObjectURL(new Blob([a], { type: 'audio/mpeg' }));
      A.onended = () => ok(k === VOZ.tk);
      A.onpause = () => {
        if (k !== VOZ.tk) ok(false);
      };
      A.onerror = () => mal(new Error('audio'));
      A.src = VOZ.u;
      A.preservesPitch = true;
      A.defaultPlaybackRate = A.playbackRate = v;
      A.play().then(() => {
        if (e) VOZ.avance(e, () => (A.duration ? (A.currentTime + 0.08) / A.duration : 0), k);
      }, mal);
    }).catch(async (x) => {
      if (k !== VOZ.tk) return false;
      if (x && x.name === 'AbortError') return false;
      /* donde no se permite <audio>, por WebAudio */
      const C = window.AudioContext || (window as any).webkitAudioContext;
      if (!C) throw x;
      const c = (VOZ.c = VOZ.c || new C());
      if (c.state === 'suspended') await c.resume();
      const b = await c.decodeAudioData(a.slice().buffer);
      if (k !== VOZ.tk) return false;
      const s = (VOZ.S = c.createBufferSource());
      s.buffer = b;
      s.playbackRate.value = VOZ.lento ? 0.8 : 1;
      s.connect(c.destination);
      const t0 = c.currentTime,
        d = b.duration / s.playbackRate.value;
      return new Promise((ok) => {
        s.onended = () => ok(k === VOZ.tk);
        s.start();
        if (e) VOZ.avance(e, () => (c.currentTime - t0) / d, k);
      });
    });
  },
  async di(t, i, e, x) {
    const ya = e && VOZ.e === e;
    VOZ.para();
    if (ya) return false;
    const k = VOZ.tk;
    VOZ.marca(e || null);
    try {
      let L = VOZ.J[t] && VOZ.J[t].L;
      if (!L) L = await VOZ.lee(t);
      if (k !== VOZ.tk) return false;
      const r = await VOZ.suena(L[i], e, k);
      if (k === VOZ.tk) VOZ.marca(null);
      return r;
    } catch (_) {
      if (k !== VOZ.tk) return false;
      if (FRA.voz(t)) {
        FRA.di(x, t);
        if (e)
          setTimeout(() => {
            if (k === VOZ.tk) VOZ.marca(null);
          }, 2200);
      } else {
        VOZ.marca(null);
        toast(
          VOZ.sin.includes(t)
            ? 'Tu equipo no tiene voz para este idioma'
            : _ && _.name === 'NotAllowedError'
              ? 'Toca otra vez para escuchar'
              : 'No se pudo cargar la voz. Revisa tu conexión.',
        );
      }
      return false;
    }
  },
  /* todas seguidas, para practicar */
  async todas(t, F, B) {
    for (const [i, b] of B) {
      const r = b.getBoundingClientRect();
      if (r.top < 90 || r.bottom > innerHeight - 90)
        b.scrollIntoView({ behavior: MOV.quieto() ? 'auto' : 'smooth', block: 'center' });
      if (!(await VOZ.di(t, i, b, F[i][0]))) return;
      const k = VOZ.tk;
      await new Promise((o) => setTimeout(o, 520));
      if (k !== VOZ.tk) return;
    }
  },
  onda: () => h('i', { class: 'ecu', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i')),
  barra(t, F, b) {
    if (!VOZ.hay(t))
      return h('p', { class: 'nota2' }, 'Todavía no hay una grabación para este idioma, y tu equipo no tiene su voz.');
    const l = h(
        'button',
        {
          class: 'chip',
          type: 'button',
          'aria-pressed': VOZ.lento,
          on: {
            click: () => {
              VOZ.lento = !VOZ.lento;
              l.setAttribute('aria-pressed', VOZ.lento);
            },
          },
        },
        'Más lento',
      ),
      a = h(
        'button',
        {
          class: 'btn sm',
          type: 'button',
          on: {
            click: () =>
              VOZ.todas(
                t,
                F,
                [...b.querySelectorAll('.ffr>[data-i]')].map((e) => [+e.dataset.i, e]),
              ),
          },
        },
        '▶ Escuchar todas',
      );
    const B = h('div', { class: 'links vob' }, a, HER.btn('Detener', VOZ.para, 'ghost sm'), l);
    return VOZ.cer.includes(t)
      ? h(
          'div',
          null,
          B,
          h(
            'p',
            { class: 'nota2', style: 'margin:12px 0 16px' },
            'Pronunciación aproximada: la voz es de otro idioma. Si no te entienden, muestra la frase en grande.',
          ),
        )
      : B;
  },
};
