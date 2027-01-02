import { AMB } from './ambiente';
import { VID } from './escenas';
import { VIA } from './mi-viaje';
import { MOV } from './movimiento';
import { POR } from './portada-pais';
import { GLO } from '../mapas/globo';
import { VUE } from '../mapas/vuelo';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { TABS, go, ponerGo } from '../nucleo/navegacion';
import { ponerRenderCuando, renderCuando } from '../pantallas/cuando';
import { ponerRenderFav, renderFav } from '../pantallas/mi-viaje';
import { ponerRenderMundo, renderMundo } from '../pantallas/mundo';
import { RK, ponerRkRender, rkDet, rkNom, rkPhoto, rkRender } from '../pantallas/rankings';

/* ===== rankings: el podio aparece del 3 al 1 y después el resto ===== */
export const POD: any = {
  arma(d) {
    const g = document.querySelector('#rkOut .podio');
    if (!g || RK.s !== d.secs[0][0]) return;
    const T = [...g.children].filter((c) => c.matches('.card')).slice(0, 3);
    if (T.length < 3 || T.some((c) => !c.querySelector('.num'))) return;
    const M = T.map((c, i) => {
      const n = rkNom(c),
        id = (c as any).dataset.id || n,
        f = rkPhoto(d, d.photos[id] ? id : n, n),
        b = h(
          'button',
          {
            class: 'p' + (i + 1),
            'aria-label': 'Puesto ' + (i + 1) + ': ' + n,
            on: {
              click: () =>
                d.det[id]
                  ? rkDet(RK.t, id)
                  : c.scrollIntoView({ behavior: VID.quieto() ? 'auto' : 'smooth', block: 'center' }),
            },
          },
          f,
          h('i', null, String(i + 1)),
          h('b', null, n),
        );
      if (f && f.firstChild) f.firstChild.alt = '';
      return b;
    });
    const e = (POD.e = h('div', { class: 'pod', role: 'group', 'aria-label': 'Los tres primeros' }, M[1], M[0], M[2]));
    g.before(e);
    POD.ve();
    if (VID.quieto()) return;
    const o = [M[2], M[1], M[0]];
    o.forEach((b) => b.classList.add('esp3'));
    VID.alVer(
      e,
      () =>
        o.forEach((b, i) => {
          b.classList.remove('esp3');
          const w = { delay: i * 420, fill: 'backwards' };
          b.animate(
            [
              { translate: '0 70%', opacity: 0 },
              { opacity: 1, offset: 0.4 },
              { translate: '0 0', opacity: 1 },
            ],
            { ...w, duration: 900, easing: MOV.curva },
          );
          b.querySelector('i').animate(
            [
              { scale: 0.2, opacity: 0 },
              { scale: 1, opacity: 1 },
            ],
            { ...w, delay: i * 420 + (i === 2 ? 420 : 300), duration: 520, easing: MOV.res },
          );
        }),
      '0px 0px -18% 0px',
    );
    [...g.children]
      .slice(3)
      .forEach((c, i) =>
        VID.alVer(
          c,
          () => (c as any).offsetHeight && VID.entra([c], { y: 36, d: 680, t: (i % 3) * 70 }),
          '0px 0px -6% 0px',
        ),
      );
  },
  ve() {
    if (POD.e) POD.e.hidden = !!(RK.q || RK.r || RK.e || RK.m || RK.g);
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarPOD() {
  /* ===== enganches ===== */
  {
    const rk = rkRender,
      pi = POR.pinta,
      ir = go,
      fa = renderFav,
      rc = renderCuando,
      mu = renderMundo,
      vm = VID.pestana;
    let pais = null;
    ponerRkRender(function (d) {
      const k = RK.t + '/' + RK.s,
        nu = k !== POD.k;
      POD.k = k;
      rk(d);
      POD.e = null;
      POD.arma(d);
      /* al cambiar de tema o de parte: fundido, menos el podio, que ya entra solo; si la sección se está fundiendo, basta con eso */
      if (
        !nu ||
        MOV.quieto() ||
        $('s-rankings')
          .getAnimations()
          .some((a) => a.id === 'funde')
      )
        return;
      const e = POD.e;
      [...$('rkOut').children]
        .flatMap((x) => (e && x.contains(e) ? [...e.parentNode.children].filter((y) => y !== e) : [x]))
        .forEach((x) => MOV.funde(x, 180));
    });
    ['input', 'change', 'click'].forEach((t) => $('rkF').addEventListener(t, () => setTimeout(POD.ve)));
    /* portada con dos planos: la foto se mueve más lento que el texto */
    $('hero').prepend(h('div', { class: 'hf', 'aria-hidden': 'true' }));
    POR.pinta = function () {
      pi.call(POR);
      if (pais !== S.c) {
        pais = S.c;
        VUE.entra();
      }
    };
    ponerRenderCuando(function () {
      rc();
      AMB.arma();
    });
    ponerRenderMundo(function () {
      mu();
      GLO.mundo();
    });
    ponerRenderFav(async function () {
      await fa();
      if (S.tab === 'viaje' && $('planWm')) VIA.arma();
    });
    $('favOut').addEventListener('input', () => {
      if (VIA.q && VIA.caja && VIA.caja.isConnected && !VIA.corre) {
        VIA.lee();
        VIA.final();
      }
    });
    VID.pestana = (k) => {
      if (k === 'cuando' && AMB.cv) AMB.cae(AMB.cv, AMB.k);
      vm(k);
    };
    /* el contenido entra desde el lado de la pestaña que se toca */
    ponerGo(function (k, n) {
      const a = S.tab;
      ir(k, n);
      if (S.tab === a) return;
      if (a === 'viaje' && VIA.corre) VIA.para();
      if (a === 'mundo') GLO.tok++;
      if (S.tab === 'explorar') VUE.quiza();
      if (VID.quieto() || GLO.abre) return;
      const I = TABS.map((t) => t[0]),
        d = (I.indexOf(S.tab) > I.indexOf(a) ? 1 : -1) * Math.min(120, innerWidth * 0.22);
      [$('s-' + S.tab), $('banda'), $('hero')].forEach(
        (e) =>
          e &&
          e.offsetHeight &&
          e.animate([{ translate: d + 'px 0' }, { translate: '0 0' }], { duration: 460, easing: MOV.curva }),
      );
    });
    /* las tarjetas con foto se inclinan hacia el mouse */
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      let u = null;
      const Q = '.tres .card,.carr .card,.mosa>button,.cont .cg button,.pod button',
        ya = () => {
          if (u) {
            u.style.rotate = '';
            u = null;
          }
        };
      document.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType !== 'mouse' || VID.quieto()) return;
          const c = (e.target as any).closest && (e.target as any).closest(Q);
          if (c !== u) ya();
          if (!c) return;
          u = c;
          c.classList.add('incl');
          const b = c.getBoundingClientRect(),
            x = (e.clientX - b.left) / b.width - 0.5,
            y = (e.clientY - b.top) / b.height - 0.5;
          c.style.rotate = (-y).toFixed(2) + ' ' + x.toFixed(2) + ' 0 ' + (Math.hypot(x, y) * 9).toFixed(1) + 'deg';
        },
        { passive: true },
      );
      document.addEventListener('pointerleave', ya);
    }
  }
}
