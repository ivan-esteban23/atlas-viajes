import { byCode } from '../datos/paises';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MNO } from './a-mano';
import { SAL } from './cuenta-regresiva';
import { HER } from './herramientas';
import { mas1 } from './utiles';
import { VIS } from './vistas';

/* ===== feriados: data/FER.json, de python-holidays (2026 a 2029) ===== */
export const FER: any = {
  lee: () =>
    FER.p ||
    (FER.p = fetch('data/FER.json')
      .then((r) => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .then((j) => (FER.J = j))
      .catch((e) => {
        FER.p = null;
        throw e;
      })),
  nom(i) {
    const n = FER.J.N[i];
    return n[IDM.l === 'es' ? 1 : 0];
  },
  de: (c) =>
    (FER.J.P[c] || []).map(([f, I, m]) => ({
      f: '20' + f.slice(0, 2) + '-' + f.slice(2, 4) + '-' + f.slice(4),
      n: I.map(FER.nom).join(' · '),
      m,
    })),
  dia: (c, f) => (f ? FER.de(c).find((x) => x.f === f) : null),
  fila: (x, c?) =>
    h(
      'li',
      null,
      HER.nt('b', HER.largo(x.f, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '')),
      h(
        'span',
        null,
        HER.nt('span', x.n),
        c ? h('small', null, byCode[c].name) : null,
        x.m ? h('small', null, x.m === 1 ? 'Trasladado' : 'Fecha estimada') : null,
      ),
    ),
  nota: () =>
    h(
      'p',
      { class: 'nota2' },
      'Son feriados nacionales. Puede haber otros locales, y algunos gobiernos cambian las fechas: confírmalos antes de reservar.',
    ),
  /* tres o más feriados en ocho días: temporada en que todo el país viaja */
  tanda(L) {
    for (let i = 0; i + 2 < L.length; i++) if (SAL.dif(L[i].f, L[i + 2].f) < 8) return L[i];
    return null;
  },
  async enCal(b, q) {
    try {
      await FER.lee();
    } catch (e) {
      return;
    }
    if (VIS.v !== 'calendario') return;
    const Q = HER.dias(q),
      g = b.querySelector('.dosc');
    if (!g || !Q.length || !Q[0].f) return;
    b.querySelectorAll('.fecj').forEach((e) => e.remove());
    const L = Q.map((x, k) => ({ x, k, f: FER.dia(x.c, x.f) })).filter((y) => y.f);
    L.forEach((y) => {
      const e = b.querySelector('.cgr [data-d="' + y.k + '"]');
      if (e) {
        e.classList.add('fer1');
        e.setAttribute('aria-label', e.getAttribute('aria-label') + ', ' + y.f.n);
      }
    });
    const t = q.C.map((c) => {
      const X = Q.filter((x) => x.c === c);
      if (!X.length) return null;
      const a = mas1(X[0].f, -4),
        z = mas1(X[X.length - 1].f, 4);
      return FER.tanda(FER.de(c).filter((x) => x.f >= a && x.f <= z)) ? c : null;
    }).filter(Boolean);
    g.after(
      h(
        'div',
        { class: 'box fecj' },
        h('h3', null, 'Feriados en tus fechas'),
        L.length
          ? h('p', { class: 'm' }, 'Ese día pueden cerrar museos, bancos y tiendas.')
          : h('p', { class: 'm' }, 'Ningún feriado nacional cae en los días de tu viaje.'),
        ...t.map((c) =>
          h(
            'p',
            { class: 'avi1 mal' },
            h('span', null, byCode[c].name),
            h('span', null, ': varios feriados seguidos. Reserva trenes y hoteles con tiempo.'),
          ),
        ),
        L.length ? h('ul', { class: 'fel' }, ...L.map((y) => FER.fila(y.f, y.x.c))) : null,
        q.C.includes('XI')
          ? h('p', { class: 'nota2' }, 'En Islas de Europa depende de la isla: revisa el país.')
          : null,
        FER.nota(),
      ),
    );
  },
  async enMano(b) {
    try {
      await FER.lee();
    } catch (e) {
      return;
    }
    if (VIS.v !== 'mano') return;
    const hoy = HER.iso(new Date()),
      L = FER.de(MNO.c)
        .filter((x) => x.f >= hoy)
        .slice(0, 6);
    b.querySelectorAll('.fecj').forEach((e) => e.remove());
    if (L.length)
      b.append(
        h(
          'div',
          { class: 'box fecj', style: 'margin-top:20px' },
          h('h3', null, 'Próximos feriados'),
          h('ul', { class: 'fel' }, ...L.map((x) => FER.fila(x))),
          FER.nota(),
        ),
      );
  },
};
