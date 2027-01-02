import { ACM3 } from '../animaciones/copiloto-3';
import { GCL } from '../funciones/pasar-a-google-calendar';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { PLAN, savePlan } from '../nucleo/plan';
import { nCorto } from '../nucleo/texto';
import { IT } from '../pantallas/mi-viaje';
import { MNO } from './a-mano';
import { AGE } from './agenda';
import { CAL } from './calendario';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { RSV } from './reservas';
import { DZ } from './ventana';

/* --- 1. Semana y cronograma (amplía CAL con Mes / Semana / Cronograma) --- */
export const SEM = {
  modo: 'mes',
  semIdx: null,
  movedId: '',
  drag: null,
  mueveLugar(c, d, id, fromJ, toJ, repinta) {
    if (fromJ === toJ) return;
    const prev = JSON.stringify(PLAN.it || {});
    const a = IT.dias(c, d).map((x) => x.filter((y) => y !== id));
    if (!a[toJ]) return;
    a[toJ].push(id);
    IT.guarda(c, a);
    SEM.movedId = c + '|' + toJ + '|' + id;
    IT.pinta();
    repinta();
    HER.deshacer('Lugar movido de día', () => {
      PLAN.it = JSON.parse(prev);
      savePlan();
      SEM.movedId = '';
      IT.pinta();
      repinta();
    });
  },
  pintaSemana(wrap, Q, q, repinta) {
    const hoy = FZ.hoy(),
      totSem = Math.max(1, Math.ceil(Q.length / 7));
    if (SEM.semIdx == null)
      SEM.semIdx = Math.floor(
        Math.max(
          0,
          Q.findIndex((x) => x.f === hoy),
        ) / 7,
      ); /* parte en la semana de hoy */
    if (SEM.semIdx >= totSem) SEM.semIdx = totSem - 1;
    if (SEM.semIdx < 0) SEM.semIdx = 0;
    const ini = SEM.semIdx * 7,
      slice = Q.slice(ini, ini + 7);
    const nav =
      totSem > 1
        ? h(
            'div',
            { class: 'r3-row semn', style: 'margin-bottom:8px' },
            HER.btn(
              '← Semana anterior',
              () => {
                SEM.semIdx = Math.max(0, SEM.semIdx - 1);
                repinta();
              },
              'ghost sm',
            ),
            HER.nt('b', IDM.t('Semana') + ' ' + (SEM.semIdx + 1) + ' / ' + totSem),
            HER.btn(
              'Semana siguiente →',
              () => {
                SEM.semIdx = Math.min(totSem - 1, SEM.semIdx + 1);
                repinta();
              },
              'ghost sm',
            ),
          )
        : null;
    const grid = h('div', { class: 'cal-sem' });
    const diasPorPais = {};
    Q.forEach((x, idx) => {
      (diasPorPais[x.c] = diasPorPais[x.c] || []).push({ j: x.j, idx, f: x.f });
    });
    slice.forEach((x) => {
      const d = q.D[x.c],
        L = AGE.lista(x.c, d, x.j),
        R = x.f ? RSV.dia(x.f) : [];
      const col = h('section', { class: 'cal-sd' + (x.f === hoy ? ' hoy2' : ''), 'data-c': x.c, 'data-j': x.j });
      col.addEventListener('dragover', (e) => {
        if (!SEM.drag || SEM.drag.c !== x.c) return;
        e.preventDefault();
        if (!col.classList.contains('r3-over')) {
          col.classList.add('r3-over');
          ACM3.columna(col, SEM.drag.id + '-' + x.j);
        }
      });
      col.addEventListener('dragleave', () => col.classList.remove('r3-over'));
      col.addEventListener('drop', (e) => {
        e.preventDefault();
        col.classList.remove('r3-over');
        if (!SEM.drag || SEM.drag.c !== x.c) return;
        const dr = SEM.drag;
        SEM.drag = null;
        SEM.mueveLugar(x.c, d, dr.id, dr.j, x.j, repinta);
      });
      col.append(
        h(
          'div',
          { class: 'cal-sdh' },
          HER.nt(
            'b',
            x.f
              ? HER.largo(x.f, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '')
              : IDM.t('Día ' + (x.j + 1)),
          ),
          HER.nt('small', IDM.nom(x.c) + (x.f ? ' · ' + IDM.t('Día ' + (x.j + 1)) : '')),
        ),
      );
      R.forEach((r) => {
        const ic = RSV.K[r.k] ? RSV.K[r.k][1] : '🎫';
        col.append(h('div', { class: 'r3-badge' }, HER.nt('span', ic + ' '), HER.nt('span', nCorto(r.t, 24))));
      });
      if (!L.length) {
        const sug = d.itin[x.j];
        col.append(h('p', { class: 'r3-note' }, sug ? IDM.t(sug.c) : 'Día libre.'));
      }
      const mismos = diasPorPais[x.c] || [];
      L.forEach((y) => {
        const esLug = !!y.p;
        const card = h('article', {
          class: 'cal-sc',
          draggable: esLug ? 'true' : null,
          'data-key': esLug ? x.c + '|' + x.j + '|' + y.p.id : '',
        });
        if (esLug) {
          card.addEventListener('dragstart', () => {
            SEM.drag = { c: x.c, j: x.j, id: y.p.id };
            ACM3.alzar(card, true);
          });
          card.addEventListener('dragend', () => {
            ACM3.alzar(card, false);
            SEM.drag = null;
            grid.querySelectorAll('.r3-over').forEach((z) => z.classList.remove('r3-over'));
          });
        }
        const tit = h(
          'div',
          null,
          y.h ? HER.nt('small', y.h + ' ') : null,
          HER.nt('b', esLug ? IDM.t(y.p.n) : (y as any).a.t),
        );
        card.append(tit);
        const acc = h('div', { class: 'r3-row' });
        if (esLug && mismos.length > 1) {
          const sel = h(
            'select',
            {
              'aria-label': 'Mover a…',
              on: {
                change: (e) => {
                  const nj = +e.target.value;
                  if (!isNaN(nj) && nj !== x.j) SEM.mueveLugar(x.c, d, y.p.id, x.j, nj, repinta);
                },
              },
            },
            h('option', { value: x.j }, 'Mover a…'),
            ...mismos
              .filter((m) => m.j !== x.j)
              .map((m) =>
                h(
                  'option',
                  { value: m.j, 'data-nt': true },
                  IDM.t('Día ' + (m.j + 1)) + (m.f ? ' (' + FZ.corta(m.f) + ')' : ''),
                ),
              ),
          );
          acc.append(sel);
        }
        if (x.f && y.h) {
          const gb = GCL.btn(() => GCL.deActividad(x, y, q));
          if (gb) acc.append(gb);
        }
        if (acc.childNodes.length) card.append(acc);
        col.append(card);
      });
      if (x.f) {
        const gb = GCL.btn(() => GCL.deDia(x, q));
        if (gb) col.append(h('div', { style: 'margin-top:auto' }, gb));
      }
      grid.append(col);
    });
    if (nav) wrap.append(nav);
    wrap.append(grid);
    if (SEM.movedId) {
      const id = SEM.movedId;
      SEM.movedId = '';
      requestAnimationFrame(() => {
        const nd = grid.querySelector('[data-key="' + CSS.escape(id) + '"]');
        if (nd) ACM3.posar(nd, id);
      });
    }
  },
  pintaCrono(wrap, Q, q) {
    const n = Q.length,
      hoy = FZ.hoy(),
      colW = Math.max(46, Math.min(72, Math.floor(760 / Math.max(1, n))));
    const totW = Math.max(560, n * colW);
    const box = h('div', { class: 'cal-cro-wrap' }),
      inner = h('div', { class: 'cal-cro-in', style: 'width:' + totW + 'px' });
    const head = h(
      'div',
      { class: 'cal-cro-head', style: 'grid-template-columns:repeat(' + n + ',1fr)' },
      ...Q.map((x, i) =>
        HER.nt('span', x.f ? HER.largo(x.f, { day: 'numeric', month: 'short' }).replace(/\./g, '') : String(i + 1)),
      ),
    );
    inner.append(head);
    const hoyIdx = Q.findIndex((x) => x.f === hoy);
    if (hoyIdx >= 0) {
      const hl = h(
        'div',
        { class: 'cal-cro-hoy', title: IDM.t('Hoy'), style: 'left:' + ((hoyIdx + 0.5) / n) * 100 + '%' },
        '',
      );
      inner.append(hl);
      requestAnimationFrame(() => ACM3.hoy(hl, hoy));
    }
    /* Barras por país */
    inner.append(h('div', { class: 'cal-cro-lbl' }, 'Países'));
    const rP = h('div', { class: 'cal-cro-row' });
    const segs = [];
    Q.forEach((x, i) => {
      const u = segs[segs.length - 1];
      if (u && u.c === x.c) u.e = i;
      else segs.push({ c: x.c, s: i, e: i, ci: x.i });
    });
    segs.forEach((sg, idx) => {
      const bar = h(
        'div',
        {
          class: 'cal-cro-bar p' + (sg.ci % 8),
          title: IDM.nom(sg.c),
          'data-nt': true,
          style: 'left:' + (sg.s / n) * 100 + '%;width:' + ((sg.e - sg.s + 1) / n) * 100 + '%',
        },
        HER.nt('span', IDM.nom(sg.c) + ' · ' + (sg.e - sg.s + 1) + ' d'),
      );
      rP.append(bar);
      requestAnimationFrame(() => ACM3.barraCrono(bar, 'p' + idx + '-' + sg.c));
    });
    inner.append(rP);
    /* Barras por hotel */
    const R = HER.lee('reservas').L,
      H = R.filter((r) => r.k === 'hotel' && HER.esF(r.f));
    const idxDe = (f) => Q.findIndex((x) => x.f === f);
    if (H.length && Q[0].f) {
      inner.append(h('div', { class: 'cal-cro-lbl' }, 'Alojamiento'));
      const rH = h('div', { class: 'cal-cro-row' });
      H.forEach((ht, idx) => {
        const s = idxDe(ht.f);
        if (s < 0) return;
        const e0 = ht.f2 ? idxDe(ht.f2) : s + 1,
          e = e0 > s ? e0 : s + 1;
        const bar = h(
          'div',
          {
            class: 'cal-cro-bar htl',
            style: 'left:' + (s / n) * 100 + '%;width:' + (Math.max(1, Math.min(n - s, e - s)) / n) * 100 + '%',
          },
          HER.nt('span', '🏨 ' + ht.t),
        );
        rH.append(bar);
        requestAnimationFrame(() => ACM3.barraCrono(bar, 'h' + idx + '-' + ht.id));
      });
      inner.append(rH);
    }
    /* Marcas para vuelos y pagos con plazo */
    const V = R.filter((r) => r.k === 'vuelo' && HER.esF(r.f));
    const PG = (HER.lee('pagos').L || []).filter((p) => !p.ok && HER.esF(p.f));
    if ((V.length || PG.length) && Q[0].f) {
      inner.append(h('div', { class: 'cal-cro-lbl' }, 'Vuelos y pagos con plazo'));
      /* cada marca baja un renglón si taparía a la anterior */
      const rM = h('div', { class: 'cal-cro-row' }),
        fin = [];
      let alto = 0;
      [
        ...V.map((v) => [idxDe(v.f), '✈️ ' + nCorto(v.t, 16), v.t]),
        ...PG.map((p) => [idxDe(p.f), '⏳ ' + nCorto(p.t, 16), p.t]),
      ]
        .filter((x) => x[0] >= 0)
        .sort((a, b) => a[0] - b[0])
        .forEach(([i, tx, ti]) => {
          const w = tx.length * 8 + 18,
            x0 = Math.max(0, Math.min((i / n) * totW, totW - w));
          let k = fin.findIndex((z) => z <= x0);
          if (k < 0) k = fin.length;
          fin[k] = x0 + w + 6;
          alto = Math.max(alto, k + 1);
          rM.append(
            h(
              'span',
              { class: 'cal-cro-mk', title: ti, 'data-nt': true, style: 'left:' + x0 + 'px;top:' + k * 30 + 'px' },
              tx,
            ),
          );
        });
      rM.style.height = Math.max(30, alto * 30) + 'px';
      inner.append(rM);
    }
    box.append(inner);
    wrap.append(box);
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarSEM() {
  /* Envolver CAL.pinta, RSV.carta y AGE.li para Semana/Cronograma + Google Calendar + aviso .ics */
  (() => {
    const calOrig = CAL.pinta.bind(CAL);
    CAL.pinta = function (b, q) {
      const Q = HER.dias(q);
      if (!Q.length) {
        calOrig(b, q);
        return;
      }
      const modo = CAL.modo || SEM.modo || 'mes';
      SEM.modo = modo;
      CAL.modo = modo;
      const sw = DZ.gr(
        'Vista del calendario',
        [
          ['mes', 'Mes'],
          ['semana', 'Semana'],
          ['crono', 'Cronograma'],
        ],
        modo,
        (v) => {
          CAL.modo = v;
          SEM.modo = v;
          CAL.pinta(b, q);
        },
      );
      if (modo === 'mes') {
        calOrig(b, q);
        const cab = b.querySelector('.cab');
        if (cab) cab.after(h('div', { class: 'r3-top' }, sw));
        else b.prepend(h('div', { class: 'r3-top' }, sw));
        /* Agregar botón Google Calendar al detalle del día y aviso .ics solo en computador */
        if (Q[0].f) {
          const ponGcl = () => {
            const links = b.querySelector('.cde .links');
            if (!links) return;
            const old = links.querySelector('[data-gcl-dia]');
            if (old) old.remove();
            const x = Q[CAL.sel];
            if (!x) return;
            const gb = GCL.btn(() => GCL.deDia(x, q));
            if (gb) {
              gb.dataset.gclDia = '1';
              links.append(gb);
            }
          };
          ponGcl();
          b.querySelectorAll('.cgr [data-d]').forEach((btn) =>
            btn.addEventListener('click', () => requestAnimationFrame(ponGcl)),
          );
          const calMsg = b.querySelector('#calMsg');
          if (calMsg && calMsg.parentElement) {
            calMsg.parentElement.append(
              h(
                'p',
                { class: 'r3-note' },
                'Nota: Google Calendar solo permite importar archivos .ics desde un computador.',
              ),
            );
          }
        }
        const dosc = b.querySelector('.dosc');
        if (dosc) requestAnimationFrame(() => ACM3.vistaCal(dosc, 'mes'));
        return;
      }
      const wrap = h('div');
      const sub = Q[0].f
        ? HER.nt(
            'p',
            HER.largo(Q[0].f, { day: 'numeric', month: 'long' }) +
              ' – ' +
              HER.largo(Q[Q.length - 1].f, { day: 'numeric', month: 'long', year: 'numeric' }),
          )
        : h(
            'p',
            { class: 'm' },
            'Sin fecha de partida: se muestran Día 1, Día 2… Pon una fecha para ver las fechas exactas.',
          );
      const rep = () => CAL.pinta(b, q);
      if (modo === 'semana') SEM.pintaSemana(wrap, Q, q, rep);
      else SEM.pintaCrono(wrap, Q, q);
      b.replaceChildren(
        h('div', { class: 'cab' }, h('div', null, h('h3', { class: 'sub' }, 'Calendario del viaje'), sub), CAL.campo()),
        h(
          'div',
          { class: 'r3-top' },
          sw,
          HER.btn('Pasar a Google Calendar', () => GCL.abre(), 'ghost sm'),
        ),
        wrap,
      );
      requestAnimationFrame(() => ACM3.vistaCal(wrap, modo));
    };

    const rsvCartaOrig = RSV.carta.bind(RSV);
    RSV.carta = function (x, V, pin) {
      const e = rsvCartaOrig(x, V, pin);
      if (HER.esF(x.f)) {
        const u = GCL.deReserva(x),
          pa2 = e.querySelector('.pa2');
        if (u && pa2) {
          pa2.append(GCL.btn(() => GCL.deReserva(x)));
        }
      }
      return e;
    };

    const ageLiOrig = AGE.li.bind(AGE);
    AGE.li = function (c, x) {
      const li = ageLiOrig(c, x);
      if (x && x.h && HER.esF(PLAN.ini)) {
        Promise.all([HER.datos(), MNO.lee().catch(() => {})])
          .then(([q]) => {
            const d = HER.dias(q).find(
                (y) =>
                  y.c === c &&
                  AGE.lista(c, q.D[c], y.j).some(
                    (z) => (z.p && x.p && z.p.id === x.p.id) || ((z as any).a && x.a && (z as any).a.id === x.a.id),
                  ),
              ),
              g = d && GCL.btn(() => GCL.deActividad(d, x, q), 'lnk');
            if (g) li.append(' ', g);
          })
          .catch(() => {});
      }
      return li;
    };
  })();
}
