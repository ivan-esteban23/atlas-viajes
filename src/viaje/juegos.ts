import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { MAN, byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { contOf } from '../nucleo/apariencia';
import { toast } from '../nucleo/aviso';
import { openCountry } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { miniL } from '../nucleo/piezas';
import { HAL } from './encontrar-destino';
import { FRA } from './frases';
import { HER } from './herramientas';
import { VOZ } from './voz';

/* ===== juegos: practicar frases y adivinar el país ===== */
export const JUE = {
  baraja(a) {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  /* P: preguntas {ver(caja), op:[[nodo, correcta]]}; al final, puntaje */
  corre(t, P, otra, al?, fin?) {
    let i = 0,
      ok = 0;
    const pr = h('div', { class: 'prog', 'aria-hidden': 'true' }, h('i', { style: 'width:0%' })),
      c = h('div', { class: 'jue' }),
      d = HAL.dia(t, pr, c);
    d.addEventListener('close', () => VOZ.para());
    const sig = () => {
      VOZ.para();
      pr.firstChild.style.width = (i / P.length) * 100 + '%';
      if (i >= P.length) {
        const R = fin ? fin(ok, P.length) : null;
        c.replaceChildren(
          h(
            'div',
            { class: 'juf' },
            HER.nt('b', ok + ' / ' + P.length),
            h('h3', null, ok === P.length ? '¡Perfecto!' : ok >= P.length * 0.6 ? '¡Muy bien!' : 'Buen comienzo'),
            R,
            h(
              'div',
              { class: 'links' },
              HER.btn('Jugar otra vez', () => {
                d.close();
                otra();
              }),
              HER.btn('Cerrar', () => d.close(), 'ghost'),
            ),
          ),
        );
        if (ok >= P.length * 0.6) ANI.fiesta(c.querySelector('b'));
        return;
      }
      const p = P[i],
        ca = h('div', { class: 'juv' }),
        nx = HER.btn(i < P.length - 1 ? 'Siguiente' : 'Ver resultado', () => {
          i++;
          sig();
        });
      nx.hidden = true;
      const st = h('p', { class: 'jus', role: 'status' }),
        B = p.op.map(([n, b]) =>
          h(
            'button',
            {
              type: 'button',
              class: 'juo',
              on: {
                click: (e) => {
                  if (!nx.hidden) return;
                  B.forEach((x, k) => {
                    x.disabled = true;
                    if (p.op[k][1]) x.classList.add('si');
                  });
                  if (b) {
                    ok++;
                    st.textContent = '¡Correcto!';
                  } else {
                    e.currentTarget.classList.add('no');
                    st.textContent = 'No era esa: mira la marcada.';
                  }
                  if (!MOV.quieto())
                    e.currentTarget.animate(
                      b
                        ? [{ scale: 1 }, { scale: 1.05 }, { scale: 1 }]
                        : [{ translate: 0 }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: 0 }],
                      { duration: 300 },
                    );
                  nx.hidden = false;
                  nx.focus({ preventScroll: true });
                  if (al) al(p, b);
                },
              },
            },
            n,
          ),
        );
      p.ver(ca);
      c.replaceChildren(
        ca,
        h('div', { class: 'jub' }, ...B),
        st,
        h('div', { class: 'links', style: 'justify-content:center' }, nx),
      );
      if (!MOV.quieto())
        c.animate(
          [
            { opacity: 0, transform: 'translateX(36px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 340, easing: MOV.curva },
        );
    };
    sig();
  },
  async frases(t) {
    const J = await FRA.lee(),
      F = J.L[t],
      v = VOZ.hay(t),
      I = JUE.baraja([...F.keys()]).slice(0, 8);
    JUE.corre(
      'Practicar frases',
      I.map((i) => {
        const otras = JUE.baraja([...F.keys()].filter((k) => k !== i && F[k][0] !== F[i][0])).slice(0, 3);
        return {
          ver(e) {
            const b = h(
              'button',
              { class: 'urb', type: 'button', on: { click: () => v && VOZ.di(t, i, b, F[i][0]) } },
              v ? VOZ.onda() : null,
              h(
                'span',
                null,
                h('b', { lang: t, dir: 'auto', 'data-nt': true }, h('span', { class: 'kar' }, F[i][0])),
                F[i][1] ? h('span', { 'data-nt': true }, F[i][1]) : null,
              ),
            );
            e.append(h('p', { class: 'm' }, '¿Qué significa?'), b);
            if (v)
              setTimeout(() => {
                if (b.isConnected) VOZ.di(t, i, b, F[i][0]);
              }, 380);
          },
          op: JUE.baraja([i, ...otras]).map((k) => [h('span', null, J.F[k]), k === i]),
        };
      }),
      () => JUE.frases(t),
    );
  },
  async donde() {
    const R = ['asia', 'europa', 'africa', 'norteamerica', 'centroamerica', 'caribe', 'sudamerica', 'oceania'],
      T = await Promise.all(R.map(miniL)),
      X = MAN.filter((m) => T.some((j) => j[m.code])).map((m) => ({
        c: m.code,
        r: contOf(m.reg),
        f: T.find((j) => j[m.code])[m.code].f,
      }));
    if (X.length < 8) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const L = JUE.baraja(X).slice(0, 8),
      rec = +store.get('juego', 0) || 0;
    JUE.corre(
      '¿Dónde es?',
      L.map((x) => {
        const ce = JUE.baraja(X.filter((y) => y.c !== x.c && y.r === x.r)),
          le = JUE.baraja(X.filter((y) => y.c !== x.c && y.r !== x.r));
        return {
          ver(e) {
            e.append(
              h('div', {
                class: 'juh',
                role: 'img',
                'aria-label': 'Foto de un destino',
                style: `background-image:url("${x.f}")`,
              }),
            );
          },
          op: JUE.baraja([x, ...ce.slice(0, 2), ...le, ...ce.slice(2)].slice(0, 4)).map((y) => [
            h('span', null, byCode[y.c].name),
            y.c === x.c,
          ]),
        };
      }),
      () => JUE.donde(),
      null,
      (ok, n) => {
        if (ok > rec) store.set('juego', ok);
        return h(
          'div',
          null,
          h('p', { class: 'm' }, ok > rec ? '¡Nuevo récord!' : 'Tu récord: ' + rec + ' de ' + n),
          h(
            'div',
            { class: 'chips', style: 'justify-content:center' },
            ...L.map((x) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  on: {
                    click: () => {
                      (document.querySelector('.dlg[open]') as any).close();
                      openCountry(x.c, 'explorar');
                    },
                  },
                },
                byCode[x.c].name,
              ),
            ),
          ),
        );
      },
    );
  },
};
