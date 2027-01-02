import { setLv } from '../nucleo/apariencia';
import { ph } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { D, LVN, PL, S } from '../nucleo/estado';
import { MES, mejorEpoca } from '../nucleo/meses';
import { MON, clp, usd } from '../nucleo/moneda';
import { go, ponerGo } from '../nucleo/navegacion';
import { card } from '../nucleo/piezas';
import { GRUPOS_ALL, ponerRenderExplore, renderExplore } from '../pantallas/explorar';
import { ciudades } from '../pantallas/ruta';

/* ===== portada de país: una idea por pantalla, galerías y filtros aparte (S.todo = lista completa con filtros) ===== */
export const POR: any = {
  c: null,
  val: null,
  quieto: () => matchMedia('(prefers-reduced-motion:reduce)').matches,
  NG: { Lugares: 'Más lugares' },
  ver(y) {
    S.todo = y;
    if (!y) {
      S.q = S.grupo = S.est = '';
      $('q').value = '';
    }
    renderExplore();
    const e = y ? $('s-explorar') : $('gal');
    scrollTo({ top: e.getBoundingClientRect().top + scrollY - (y ? 70 : 90), behavior: 'instant' });
    if (y) $('q').focus({ preventScroll: true });
  },
  enlace: (t, k) => h('button', { class: 'irm', on: { click: () => go(k) } }, t + ' ›'),
  cuenta(e, a, b) {
    if (a == null || a === b || POR.quieto() || document.hidden) {
      e._n = (e._n || 0) + 1;
      e.textContent = clp(b);
      return;
    }
    const t0 = performance.now(),
      nv = (e._n = (e._n || 0) + 1),
      f = (t) => {
        if (e._n !== nv) return;
        const k = Math.min(1, (t - t0) / 450),
          v = a + (b - a) * (1 - (1 - k) ** 3);
        e.textContent = clp(k < 1 ? MON.mil(v) : b);
        if (k < 1 && e.isConnected) requestAnimationFrame(f);
      };
    requestAnimationFrame(f);
  },
  meses(s) {
    if (!/ a /.test(s)) return Array(12).fill(s === 'Todo el año');
    const o = Array(12).fill(false),
      ix = (x) => MES.findIndex((m) => m.startsWith(x.trim().toLowerCase()));
    s.split(' y ').forEach((r) => {
      const [a, b] = r.split(' a ').map(ix);
      if (a < 0 || b < 0) return;
      for (let i = a, n = 0; n < 12; i = (i + 1) % 12, n++) {
        o[i] = true;
        if (i === b) break;
      }
    });
    return o;
  },
  fila(t, L) {
    const tr = h('div', { class: 'carr', tabindex: '0', role: 'group', 'aria-label': t }, ...L.map(card)),
      fl = (s, l) =>
        h(
          'button',
          {
            'aria-label': l,
            on: {
              click: () => tr.scrollBy({ left: s * tr.clientWidth * 0.75, behavior: POR.quieto() ? 'auto' : 'smooth' }),
            },
          },
          s < 0 ? '‹' : '›',
        ),
      a = fl(-1, 'Anteriores en ' + t),
      b = fl(1, 'Siguientes en ' + t),
      ve = () => {
        a.disabled = tr.scrollLeft < 8;
        b.disabled = tr.scrollLeft + tr.clientWidth > tr.scrollWidth - 8;
        a.parentNode.hidden = a.disabled && b.disabled;
      };
    const s = h(
      'section',
      { class: 'fila' },
      h('div', { class: 'ft' }, h('h3', null, t), h('div', { class: 'fl' }, a, b)),
      tr,
    );
    tr.addEventListener('scroll', ve, { passive: true });
    new ResizeObserver(ve).observe(tr);
    return s;
  },
  top() {
    return PL.filter((p) => ph(p) && p.g === 'Lugares')
      .concat(PL.filter((p) => ph(p) && p.g !== 'Lugares'))
      .slice(0, 3);
  },
  pinta() {
    const antes = POR.c === S.c ? [...document.querySelectorAll('.carr,.tres')].map((e) => e.scrollLeft) : [];
    if (POR.c !== S.c) {
      POR.c = S.c;
      S.todo = !!(S.q || S.grupo || S.est);
      POR.val = null;
    }
    const T = POR.top(),
      R = PL.filter((p) => !T.includes(p)),
      G = GRUPOS_ALL.map((g) => [g, R.filter((p) => p.g === g)]).filter((x) => x[1].length),
      otros = G.filter((x) => x[1].length < 3).flatMap((x) => x[1]),
      F = G.filter((x) => x[1].length > 2).map(([g, L]) => [POR.NG[g] || g, L]);
    if (otros.length) F.push([F.length ? 'Y además' : 'Más lugares', otros]);
    const C = ciudades(),
      n = D.itin.length,
      per = D.dia[S.lv],
      mil = MON.mil(per),
      [e1, e2] = mejorEpoca(),
      M = POR.meses(e1),
      num = h('p', { class: 'enorme' }),
      a = C[0] && C[0].c.split(' / ')[0],
      z = C.length && C[C.length - 1].c.split(' / ')[0];
    const esc = (cl, ...x) => h('section', { class: 'esc ' + cl }, h('div', { class: 'wrap' }, ...x));
    $('historia').replaceChildren(
      T.length ? esc('impd', h('h2', null, 'Imperdibles'), h('div', { class: 'tres' }, ...T.map(card))) : '',
      n
        ? esc(
            'gris',
            h('h2', { class: 'rot' }, 'Días sugeridos'),
            h('p', { class: 'enorme' }, n + (n === 1 ? ' día' : ' días')),
            h(
              'p',
              { class: 'fr' },
              a !== z ? 'De ' + a + ' a ' + z + '.' : C.length > 1 ? 'Ida y vuelta desde ' + a + '.' : 'En ' + a + '.',
            ),
            C.length > 1
              ? h(
                  'ol',
                  { class: 'par2' },
                  ...C.map((g) =>
                    h(
                      'li',
                      { style: 'flex-grow:' + g.d.length },
                      h('b', null, g.c.split(' / ')[0]),
                      h('small', null, g.d.length + (g.d.length === 1 ? ' día' : ' días')),
                    ),
                  ),
                )
              : null,
            POR.enlace('Ver el itinerario', 'ruta'),
          )
        : '',
      esc(
        'gasto',
        h('h2', { class: 'rot' }, 'Gasto por día'),
        num,
        h('p', { class: 'fr' }, 'Por persona, sin vuelos. Estimado: ' + usd(per) + '.'),
        h(
          'div',
          { class: 'seg3', role: 'group', 'aria-label': 'Nivel de presupuesto' },
          ...LVN.map((l, i) =>
            h(
              'button',
              {
                'aria-pressed': i === S.lv,
                'data-lv': i,
                on: {
                  click: () => {
                    const y = scrollY;
                    setLv(i);
                    scrollTo({ top: y, behavior: 'instant' });
                    const b: any = document.querySelector('#historia [data-lv="' + i + '"]');
                    b && b.focus({ preventScroll: true });
                  },
                },
              },
              l,
            ),
          ),
        ),
        POR.enlace('Calcular mi presupuesto', 'costos'),
      ),
      esc(
        'gris',
        h('h2', { class: 'rot' }, 'Mejor época'),
        h('p', { class: 'enorme med' }, e1),
        h('p', { class: 'fr' }, e2 + '.'),
        h(
          'ol',
          { class: 'mes2', 'aria-hidden': 'true' },
          ...MES.map((m, i) => h('li', { class: M[i] ? 'si' : null }, m)),
        ),
        POR.enlace('Ver mes a mes', 'cuando'),
      ),
    );
    POR.cuenta(num, POR.val, mil);
    POR.val = mil;
    $('gal').replaceChildren(
      ...F.map(([t, L]) => POR.fila(t, L)),
      h(
        'div',
        { class: 'mpt' },
        h('h3', null, 'Todo en el mapa'),
        h(
          'button',
          { class: 'btn', on: { click: () => POR.ver(true) } },
          'Buscar y filtrar los ' + PL.length + ' lugares',
        ),
      ),
    );
    POR.modo();
    if (antes.length)
      document.querySelectorAll('.carr,.tres').forEach((e, i) => {
        e.scrollTo({ left: antes[i] || 0, behavior: 'instant' });
      });
  },
  modo() {
    const p = S.tab === 'explorar' && !S.todo;
    $('historia').hidden = !p;
    $('s-explorar').classList.toggle('port', !S.todo);
    $('hero').style.display = p ? '' : 'none';
    $('volver').textContent = '‹ Portada de ' + D.meta.name;
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarPOR() {
  {
    const re = renderExplore,
      ir = go;
    $('s-explorar').prepend(
      h('button', { class: 'irm', id: 'volver', on: { click: () => POR.ver(false) } }),
      h('div', { id: 'gal' }),
    );
    ponerRenderExplore(function () {
      if (S.q || S.grupo || S.est) S.todo = true;
      re();
      POR.c !== S.c || POR.lv !== S.lv || POR.fx !== MON.k() || POR.fv !== [...S.favs].join()
        ? ((POR.lv = S.lv), (POR.fx = MON.k()), (POR.fv = [...S.favs].join()), POR.pinta())
        : POR.modo();
    });
    ponerGo(function (k, n) {
      ir(k, n);
      POR.modo();
    });
    $('hExp').addEventListener(
      'click',
      (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        $('historia').scrollIntoView({ behavior: POR.quieto() ? 'auto' : 'smooth' });
      },
      true,
    );
  }
}
