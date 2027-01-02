import { MOV } from './movimiento';
import { ICO } from '../datos/iconos';
import { h, sv } from '../nucleo/dom';

/* ===== Ronda 10, fase 1: rankings de ciudades, playas y desiertos, «Viajar por tipo de lugar» y cinco animaciones ===== */
export const ACM9: any = {
  m: new Set(),
  /* cada animación corre una sola vez por pantalla */
  una(k) {
    if (ACM9.m.has(k)) return false;
    ACM9.m.add(k);
    return true;
  },
  an(e, K, o, id) {
    return e.animate(
      K,
      Object.assign({ duration: 500, easing: MOV.curva, fill: 'backwards' }, o, { id: 'acm9-' + id }),
    );
  },
  /* 1. las tarjetas por tipo se despliegan desde su borde de arriba */
  despliega(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM9.an(
        e,
        [
          { transform: 'perspective(600px) rotateX(-80deg)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 340, delay: Math.round((260 * i) / Math.max(1, L.length - 1)) },
        'despliega',
      ),
    );
  },
  /* 2. el horizonte de la ciudad se dibuja de izquierda a derecha */
  horizonte(p) {
    if (MOV.quieto() || !p) return;
    ACM9.an(
      p,
      [
        { strokeDasharray: '1 1', strokeDashoffset: 1 },
        { strokeDasharray: '1 1', strokeDashoffset: 0 },
      ],
      { duration: 600, easing: 'ease-in-out' },
      'horizonte',
    );
  },
  /* 3. una ola sube, cubre la foto de playa y baja para descubrirla */
  ola(f) {
    if (MOV.quieto() || !f) return;
    const g = sv(
        'svg',
        { viewBox: '0 0 200 120', preserveAspectRatio: 'none' },
        sv('path', { d: 'M0 18C25 2 50 2 75 16s50 16 75 2 35-12 50-4V120H0z', class: 'o1' }),
        sv('path', { d: 'M0 30C30 16 55 34 90 28s60-16 110 0V120H0z', class: 'o2' }),
      ),
      w = h('div', { class: 'r10ola', 'aria-hidden': 'true' }, g);
    f.append(w);
    const a = ACM9.an(
      g,
      [
        { transform: 'translateY(100%)' },
        { transform: 'translateY(-12%)', offset: 0.45 },
        { transform: 'translateY(100%)' },
      ],
      { duration: 600, easing: 'ease-in-out', fill: 'both' },
      'ola',
    );
    const z = () => w.remove();
    a.onfinish = a.oncancel = z;
    setTimeout(z, 900);
  },
  /* 4. las dunas llegan en capas, cada una a su ritmo */
  dunas(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM9.an(
        e,
        [
          { transform: `translateX(${[-8, 12, -18][i % 3]}%) translateY(${[10, 22, 36][i % 3]}%)`, opacity: 0.2 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 600 - i * 60, delay: i * 60 },
        'dunas',
      ),
    );
  },
  /* 5. los puestos del ranking suben en orden */
  puestos(L) {
    if (MOV.quieto()) return;
    const V = L.filter(Boolean).slice(0, 9);
    V.forEach((e, i) =>
      ACM9.an(
        e,
        [
          { transform: 'translateY(34px)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 300, delay: Math.round((300 * i) / Math.max(1, V.length - 1)) },
        'puestos',
      ),
    );
  },
  /* franja dibujada de cada tema; sin animación se ve completa */
  franja(t, anima) {
    if (t === 'ciudades') {
      const p = sv('path', {
        d: 'M-600 78H-560V52H-530V78H-516V34H-496V22H-488V34H-468V78H-450V46L-424 38V78H-404V58H-368V78H-354V28L-338 14L-322 28V78H-304V50H-270V78H-256V40H-248V8H-244V40H-234V78H-208V60H-170V78H-156V30H-120V78H-100V48H-80V36H-64V78H-40V56H0V78H40V52H70V78H84V34H104V22H112V34H132V78H150V46L176 38V78H196V58H232V78H246V28L262 14L278 28V78H296V50H330V78H344V40H352V8H356V40H366V78H392V60H430V78H444V30H480V78H500V48H520V36H536V78H560V56H600V78H640V52H670V78H684V34H704V22H712V34H732V78H750V46L776 38V78H796V58H832V78H846V28L862 14L878 28V78H896V50H930V78H944V40H952V8H956V40H966V78H992V60H1030V78H1044V30H1080V78H1100V48H1120V36H1136V78H1160V56H1200V78',
        pathLength: 1,
      });
      const b = h(
        'div',
        { class: 'r10fr r10ci', 'aria-hidden': 'true' },
        sv('svg', { viewBox: '-300 0 1200 84', preserveAspectRatio: 'xMidYMax meet' }, p),
      );
      if (anima) ACM9.horizonte(p);
      return b;
    }
    if (t === 'desiertos') {
      const L = [
        'M-150 80V44C-60 14 20 20 110 40S260 10 360 34 520 50 600 30 720 24 750 40V80z',
        'M-150 80V58C-40 36 60 66 170 50S330 30 430 52 600 62 750 44V80z',
        'M-150 80V68C-20 52 90 76 230 62S420 50 520 66 680 60 750 64V80z',
      ].map((d, i) => sv('path', { d, class: 'd' + i }));
      const b = h(
        'div',
        { class: 'r10fr r10du', 'aria-hidden': 'true' },
        sv('svg', { viewBox: '0 0 600 80', preserveAspectRatio: 'none' }, ...L),
      );
      if (anima) ACM9.dunas(L);
      return b;
    }
    return null;
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarACM9() {
  Object.assign(ICO, {
    t_isla:
      '<path d="M3 19c3-3 6-4 9-4s6 1 9 4M12 15c0-4 .5-7 2-9.5M14 5.5c-2.5-2-5.5-1.5-7 1M14 5.5c2.5-1.5 5-1 6.5 1.5M14 5.5c-1 2-1 4-.5 5.5M14 5.5c2 .5 3.5 2 4 4"/>',
    t_des:
      '<path d="M2.5 18c4-6 8-6 12-1.5M10 15c3.5-4 7.5-4 11.5 1M2.5 20.5h19"/><circle cx="16.5" cy="6.5" r="2.5"/>',
    t_playa: '<path d="M4 11a8.5 8.5 0 0 1 16-2zM12 10l-1.5 10M4 20.5c2.5-1.5 5-1.5 8 0s5.5 1.5 8 0"/>',
    t_lago: '<path d="M3 12l5-7 4 5 3-3 6 5zM5 16h14M8 19.5h8"/>',
    t_cat: '<path d="M3 5h8c2 0 3 1 3 3v10M10 5v13M18 9v9M3 20.5c3-1.5 6 1.5 9 0s6-1.5 9 0"/>',
    t_vol: '<path d="M2.5 20.5 9 9h6l6.5 11.5zM9 9l1.5 3 1.5-2 1.5 2L15 9M12 6V3M9 6 7.5 4M15 6l1.5-2"/>',
    t_pue: '<path d="M3 20.5V11l5-4.5 5 4.5v9.5M13 20.5V13l4-3.5 4 3.5v7.5M2 20.5h20M7 20.5V16h2v4.5"/>',
    t_cue: '<path d="M2.5 20.5C3 11 7 4.5 12 4.5S21 11 21.5 20.5zM8.5 20.5c0-5 1.5-8 3.5-8s3.5 3 3.5 8"/>',
  });
}
