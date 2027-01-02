import { ACM3 } from '../animaciones/copiloto-3';
import { BVU } from '../funciones/buscar-un-vuelo';
import { TBK } from '../funciones/tarjetas-bancarias-y-aviso-de-viaje';
import { TND } from '../funciones/tiendas-de-conveniencia';
import { BNK } from '../funciones/tus-bancos';
import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { AGE } from './agenda';
import { ARM } from './armar-viaje';
import { BUS } from './buscar-reservar';
import { OPC } from './comparar-opciones';
import { CPR } from './compras';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { HOY } from './hoy';
import { REV } from './revision';
import { TRA } from './tramites';
import { TRS } from './traslados';
import { VIS } from './vistas';

/* --- Mejora 6.8 (Recuerdos dentro de Compras usando data/REC-F.json) --- */
export const RCF = {
  J: null,
  lee: () =>
    RCF.J
      ? Promise.resolve(RCF.J)
      : fetch('data/REC-F.json')
          .then((r) => {
            if (!r.ok) throw 0;
            return r.json();
          })
          .then((j) => (RCF.J = j)),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarRCF() {
  (() => {
    const cprOrig = CPR.pinta.bind(CPR);
    CPR.pinta = async function (b, q) {
      await cprOrig(b, q);
      let rf = null;
      try {
        rf = await RCF.lee();
      } catch (e) {}
      const c = CPR.c || q.C[0] || S.c;
      const d = rf && rf[c];
      if (!d) return;
      const box = h(
        'div',
        { class: 'box', style: 'margin-top:16px' },
        h('h3', null, 'Dónde comprar recuerdos'),
        h(
          'div',
          { class: 'r3-chips' },
          ...d.p.map(([nm, qr]) =>
            h(
              'a',
              { class: 'r3-chip', href: maps(qr), target: '_blank', rel: 'noopener' },
              HER.nt('span', IDM.l === 'en' ? qr : nm),
              HER.nt('span', '📍'),
            ),
          ),
        ),
        h(
          'div',
          { class: 'links', style: 'margin-top:8px' },
          HER.btn('Ver tiendas de conveniencia', () => TND.abre(c), 'ghost sm'),
        ),
        h(
          'p',
          { class: 'r3-src' },
          h('span', null, 'Fuente:'),
          HER.nt('span', ' '),
          h('a', { href: d.l, target: '_blank', rel: 'noopener', 'data-nt': true }, d.f),
          HER.nt('span', ' · ' + FZ.corta(d.d) + ' ' + d.d.slice(0, 4)),
        ),
      );
      b.append(box);
      requestAnimationFrame(() =>
        box.querySelectorAll('.r3-chip').forEach((el, i) => ACM3.mapa(el, 'rcf-' + c + '-' + i)),
      );
    };
  })();
  /* --- Regla permanente 6.9 (Vuelos y bancos en todo el flujo) + acceso Tiendas en Hoy --- */
  (() => {
    const hoyOrig = HOY.pinta.bind(HOY);
    HOY.pinta = async function (b, q) {
      await hoyOrig(b, q);
      if (VIS.v !== 'hoy') return;
      const Q = HER.dias(q),
        x = Q[HOY.k] || Q[0],
        l1 = x && AGE.lista(x.c, q.D[x.c], x.j).find((y) => y.p);
      const links = b.querySelector('.hol .links');
      if (links && x && !links.querySelector('[data-tnd]')) {
        const e = HER.btn(
          '🏪 Tiendas de conveniencia',
          () => TND.abre(x.c, l1 && x.f !== FZ.hoy() ? IDM.t(l1.p.city) : ''),
          'ghost sm',
        );
        e.dataset.tnd = 1;
        links.append(e);
      }
    };
    const busOrig = BUS.pinta.bind(BUS);
    BUS.pinta = async function (b, q) {
      await busOrig(b, q);
      const cab = b.querySelector('.cab');
      if (cab)
        cab.after(
          h(
            'div',
            { class: 'links', style: 'margin-bottom:14px' },
            HER.btn('🛫 Buscar un vuelo (Skyscanner / LATAM)', () => BVU.abre(), 'sm'),
            HER.btn('🏛️ Tus bancos', () => BNK.abre(), 'ghost sm'),
          ),
        );
    };
    const trsOrig = TRS.pinta.bind(TRS);
    TRS.pinta = async function (b, q) {
      await trsOrig(b, q);
      const cab = b.querySelector('.cab');
      if (cab)
        cab.after(
          h(
            'div',
            { class: 'links', style: 'margin-bottom:12px' },
            HER.btn('🛫 Buscar un vuelo (Skyscanner / LATAM)', () => BVU.abre(), 'ghost sm'),
          ),
        );
    };
    const opcOrig = OPC.pinta.bind(OPC);
    OPC.pinta = function (b, q) {
      opcOrig(b, q);
      const cab = b.querySelector('.cab');
      if (cab)
        cab.after(
          h(
            'div',
            { class: 'links', style: 'margin-bottom:12px' },
            HER.btn('🛫 Buscar un vuelo', () => BVU.abre(), 'ghost sm'),
          ),
        );
    };
    const revOrig = REV.pinta.bind(REV);
    REV.pinta = async function (b, q) {
      await revOrig(b, q);
      const cab = b.querySelector('.cab');
      if (cab)
        cab.after(
          h(
            'div',
            { class: 'links', style: 'margin-bottom:12px' },
            HER.btn('🛫 Buscar un vuelo', () => BVU.abre(), 'ghost sm'),
            HER.btn('🏛️ Tus bancos', () => BNK.abre(), 'ghost sm'),
          ),
        );
    };
    const traOrig = TRA.pinta.bind(TRA);
    TRA.pinta = function (b, q) {
      traOrig(b, q);
      const cab = b.querySelector('.cab');
      if (cab)
        cab.after(
          h(
            'div',
            { class: 'links', style: 'margin-bottom:12px' },
            HER.btn('🏛️ Tus bancos (Falabella / Chile)', () => BNK.abre(), 'ghost sm'),
          ),
        );
    };
    const tbkOrig = TBK.abre.bind(TBK);
    TBK.abre = function () {
      tbkOrig();
      const dlg = [...document.querySelectorAll('dialog[open]')].pop();
      if (dlg) {
        const d = h(
          'div',
          { class: 'links', style: 'margin:8px 0' },
          HER.btn('🏛️ Abrir Tus bancos (accesos oficiales)', () => BNK.abre(), 'ghost sm'),
        );
        const p = dlg.querySelector('p');
        if (p) p.after(d);
      }
    };
    const armOrig = ARM.abre.bind(ARM);
    ARM.abre = async function (...a) {
      await armOrig(...a);
      const d = [...document.querySelectorAll('dialog[open]')].pop();
      if (d) {
        const bar = h(
          'div',
          { class: 'links', style: 'margin-top:10px' },
          HER.btn('🛫 Buscar un vuelo', () => BVU.abre(), 'ghost sm'),
          HER.btn('🏛️ Tus bancos', () => BNK.abre(), 'ghost sm'),
        );
        d.append(bar);
      }
      return d;
    };
  })();
}
