import { FIC } from './ficha-plegable';
import { MOV } from './movimiento';
import { byCode } from '../datos/paises';
import { refreshPins } from '../mapas/mapa-pais';
import { VUE } from '../mapas/vuelo';
import { store } from '../nucleo/almacen';
import { avisoAqui, toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { S, selId } from '../nucleo/estado';
import {
  PLAN,
  dropCountry,
  favsOf,
  ponerDropCountry,
  ponerToggleFav,
  ponerUnfav,
  savePlan,
  toggleFav,
  unfav,
} from '../nucleo/plan';
import { renderExplore } from '../pantallas/explorar';
import { openSheet, ponerOpenSheet } from '../pantallas/ficha';
import { IT, renderFav } from '../pantallas/mi-viaje';
import { renderMundo } from '../pantallas/mundo';
import { RK } from '../pantallas/rankings';

export const DES = {
  foto: (c) => ({ c, favs: c ? [...favsOf(c)] : null, plan: JSON.stringify(PLAN), rk: [...RK.f] }),
  oculta() {
    const t = $('toast');
    if (t.classList.contains('acc')) {
      t.classList.remove('on', 'acc');
      clearTimeout(toast.t);
    }
  },
  ofrece(m, f) {
    const t = avisoAqui();
    t.replaceChildren(
      h('span', null, m),
      h(
        'button',
        {
          on: {
            click: () => {
              DES.oculta();
              DES.vuelve(f);
            },
          },
        },
        'Deshacer',
      ),
    );
    t.classList.add('on', 'acc');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove('on', 'acc'), 7000);
  },
  vuelve(f) {
    if (f.c) {
      store.set('favs-' + f.c, f.favs);
      if (f.c === S.c) S.favs = new Set(f.favs);
    }
    Object.keys(PLAN).forEach((k) => delete PLAN[k]);
    Object.assign(PLAN, JSON.parse(f.plan));
    savePlan();
    RK.f = f.rk;
    store.set('rk-favs', RK.f);
    refreshPins();
    renderExplore();
    if (S.tab === 'viaje') renderFav();
    if (S.tab === 'mundo') renderMundo();
    const sh = $('sheet'),
      b = sh.classList.contains('fx') && sh.querySelector('.ctl button');
    if (b && selId) {
      const y = S.favs.has(selId);
      b.textContent = y ? '★ Guardado' : '☆ Guardar';
      b.setAttribute('aria-pressed', y);
    }
    toast('Listo, quedó como estaba');
  },
  brilla(b) {
    if (!b || MOV.quieto()) return;
    b.animate([{ scale: 1 }, { scale: 0.72, offset: 0.25 }, { scale: 1.32, offset: 0.6 }, { scale: 1 }], {
      duration: 460,
      easing: 'cubic-bezier(.3,.7,.3,1)',
    });
    const r = b.getBoundingClientRect(),
      o = h('div', { class: 'onda', 'aria-hidden': 'true' });
    o.style.left = r.left + r.width / 2 + 'px';
    o.style.top = r.top + r.height / 2 + 'px';
    document.body.append(o);
    const a = o.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.5)', opacity: 0.9 },
        { transform: 'translate(-50%,-50%) scale(1.9)', opacity: 0 },
      ],
      { duration: 560, easing: 'ease-out' },
    );
    a.onfinish = a.oncancel = () => o.remove();
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarDES() {
  {
    let boton = null;
    document.addEventListener(
      'click',
      (e) => {
        const b = (e.target as any).closest && (e.target as any).closest('button');
        if (!b || !b.closest('#toast')) boton = b;
      },
      true,
    );
    document.addEventListener('input', DES.oculta, true);
    const abre = openSheet,
      tf = toggleFav,
      uf = unfav,
      dc = dropCountry,
      ig = IT.guarda,
      iv = IT.vaciar;
    ponerOpenSheet(function (id, keep) {
      const sh = $('sheet'),
        x = sh.querySelector('.ftx'),
        ya = sh.classList.contains('fx'),
        ab = new Set(keep && ya ? [...sh.querySelectorAll('.pleg[open]')].map((d) => d.dataset.c) : []),
        p = keep && x ? [sh.scrollTop, x.scrollTop] : [0, 0];
      abre(id, keep);
      if (!sh.classList.contains('fx')) return;
      FIC.arma(sh, ab);
      sh.scrollTop = p[0];
      const y = sh.querySelector('.ftx');
      if (y) y.scrollTop = p[1];
    });
    ponerToggleFav(function (id) {
      const f = DES.foto(S.c),
        q = S.favs.has(id),
        b = boton && boton.isConnected ? boton : null;
      tf(id);
      if (q) DES.ofrece('Quitado de Mi viaje', f);
      else {
        $('toast').classList.remove('acc');
        DES.brilla(b);
      }
    });
    ponerUnfav(function (c, id) {
      const f = DES.foto(c);
      uf(c, id);
      DES.ofrece('Quitado de Mi viaje', f);
    });
    ponerDropCountry(function (c) {
      const f = DES.foto(c);
      dc(c);
      DES.ofrece(byCode[c].name + ' ya no está en tu plan', f);
    });
    IT.guarda = function (c, a) {
      DES.oculta();
      const f = DES.foto(null),
        v = !a.length && IT.propio(c, IT.data[c]);
      ig(c, a);
      if (v) DES.ofrece('Días de ' + byCode[c].name + ' vacíos', f);
    };
  }
  /* el nombre del país siempre cabe: se achica solo si la palabra más larga no entra */
  {
    const cabe = () => {
      const e = $('hName');
      if (!e || !e.offsetParent) return;
      e.style.fontSize = '';
      const c = e.clientWidth,
        s = e.scrollWidth;
      if (c && s > c) e.style.fontSize = Math.floor(((parseFloat(getComputedStyle(e).fontSize) * c) / s) * 0.98) + 'px';
      /* en teléfonos, el nombre empieza debajo de la píldora de distancia */
      if (innerWidth <= 480)
        for (let i = 0; i < 20 && VUE.alto() < VUE.pie; i++) {
          const f = parseFloat(getComputedStyle(e).fontSize);
          if (f <= 26) break;
          e.style.fontSize = Math.floor(f * 0.95) + 'px';
        }
    };
    new MutationObserver(cabe).observe($('hName'), { childList: true, characterData: true, subtree: true });
    let an = 0;
    new ResizeObserver(() => {
      const w = innerWidth + '-' + $('hName').clientWidth;
      if ((w as any) !== (an as any)) {
        an = w as any;
        cabe();
      }
    }).observe($('hName').parentNode);
    let ah = 0;
    new ResizeObserver(() => {
      const k = innerWidth + '-' + innerHeight + '-' + $('hName').closest('.wrap').offsetHeight;
      if ((k as any) !== (ah as any)) {
        cabe();
        ah = (innerWidth + '-' + innerHeight + '-' + $('hName').closest('.wrap').offsetHeight) as any;
      }
    }).observe($('hName').closest('.wrap'));
    addEventListener('resize', cabe);
    if (document.fonts) document.fonts.ready.then(cabe);
  }
}
