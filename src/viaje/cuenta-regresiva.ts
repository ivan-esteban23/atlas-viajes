import { FIN } from '../animaciones/finales';
import { MVY } from '../animaciones/pagina-dos';
import { byCode } from '../datos/paises';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { planCodes } from '../nucleo/plan';
import { ponerRenderFav, renderFav } from '../pantallas/mi-viaje';
import { AGE } from './agenda';
import { HER } from './herramientas';
import { HOY } from './hoy';
import { VIS } from './vistas';

/* ===== cuenta regresiva y aviso de conexión, arriba de Mi viaje ===== */
export const SAL = {
  tok: 0,
  /* días de calendario entre dos fechas, sin que afecte el cambio de hora */
  dif(a, b) {
    const u = (s) => {
      const [y, m, d] = s.split('-').map(Number);
      return Date.UTC(y, m - 1, d);
    };
    return Math.round((u(b) - u(a)) / 864e5);
  },
  async pinta() {
    const e = $('vCta');
    if (!e) return;
    const t = ++SAL.tok,
      off =
        navigator.onLine === false
          ? h('p', { class: 'sof', role: 'status' }, 'Sin internet: ves lo que guardaste en este equipo.')
          : null;
    if (!planCodes().length) {
      e.replaceChildren(off || '');
      return;
    }
    let q;
    try {
      q = await HER.datos();
    } catch (x) {
      if (t === SAL.tok) e.replaceChildren(off || '');
      return;
    }
    if (t !== SAL.tok) return;
    const Q = HER.dias(q),
      hoy = HER.iso(new Date());
    let c;
    if (!Q.length) c = '';
    else if (!Q[0].f)
      c = h(
        'div',
        { class: 'sal' },
        h('p', null, '¿Cuándo empieza tu viaje?'),
        HER.btn('Poner la fecha', () => VIS.ver('calendario'), 'sm'),
      );
    else {
      const f = SAL.dif(hoy, Q[0].f),
        k = -f,
        u = Q[Q.length - 1];
      c =
        f > 0
          ? h(
              'div',
              { class: 'sal' },
              f <= 365 ? MVY.maleta(f) : null,
              HER.nt('b', f.toLocaleString(IDM.loc)),
              h(
                'div',
                null,
                h('p', null, f === 1 ? 'día para tu viaje' : 'días para tu viaje'),
                h('small', null, h('span', null, byCode[Q[0].c].name), HER.nt('span', ' · ' + HER.largo(Q[0].f))),
              ),
            )
          : k < Q.length
            ? h(
                'div',
                { class: 'sal' },
                HER.nt('b', String(k + 1)),
                h(
                  'div',
                  null,
                  h('p', null, 'Día ' + (k + 1) + ' de ' + Q.length),
                  h('small', null, h('span', null, byCode[Q[k].c].name), HER.nt('span', ' · ' + HER.largo(hoy))),
                ),
                HER.btn(
                  'Ver hoy',
                  () => {
                    HOY.k = k;
                    VIS.ver('hoy');
                  },
                  'sm',
                ),
              )
            : h(
                'div',
                { class: 'sal' },
                h('div', null, h('p', null, 'Tu viaje terminó'), h('small', { 'data-nt': true }, HER.largo(u.f))),
                HER.btn('Escribir en el diario', () => VIS.ver('diario'), 'ghost sm'),
              );
    }
    const fi = [IDM.loc, c && c.textContent, off && 1].join('|');
    if (e._fi === fi && e.firstChild) return;
    e._fi = fi;
    e.replaceChildren(c || '', off || '');
    const nu = e.querySelector('.sal>b');
    if (nu && Q[0].f) {
      const f = SAL.dif(hoy, Q[0].f);
      FIN.rueda(nu, f > 0 ? f : 1 - f);
    } else FIN.n = null;
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarSAL() {
  /* ===== enganches ===== */
  {
    $('vTabs').before(h('div', { id: 'vCta' }));
    const rf = renderFav,
      vp = VIS.pinta;
    ponerRenderFav(async function () {
      SAL.pinta();
      await rf();
    });
    VIS.pinta = async function () {
      SAL.pinta();
      await vp();
    };
    ['online', 'offline'].forEach((k) =>
      addEventListener(k, () => {
        if (S.tab === 'viaje') SAL.pinta();
      }),
    );
    /* al volver a la página otro día, la cuenta se pone al día */
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && S.tab === 'viaje') SAL.pinta();
    });
    addEventListener('storage', (e) => {
      if (
        e.key === 'atlas-agenda' &&
        S.tab === 'viaje' &&
        !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)
      )
        renderFav();
    });
    const hy = HER.hay;
    HER.hay = () => hy() || AGE.lee().act.length;
    const cr = document.querySelector('footer .wrap>p:last-child');
    cr.append(
      h('br'),
      h('span', null, 'Pronóstico del tiempo:'),
      ' ',
      h('a', { class: 'lnk', href: 'https://open-meteo.com/', target: '_blank', rel: 'noopener' }, 'Open-Meteo'),
      ' (CC BY 4.0). ',
      h('span', null, 'Cambio del día:'),
      ' ',
      h(
        'a',
        { class: 'lnk', href: 'https://www.exchangerate-api.com', target: '_blank', rel: 'noopener' },
        'Rates By Exchange Rate API',
      ),
    );
  }
}
