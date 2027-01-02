import { ACM5 } from '../animaciones/copiloto-6';
import { byCode } from '../datos/paises';
import { CDO } from './comparar-dos-destinos';
import { wLoad } from '../mapas/mapa-mundo';
import { openCountry } from '../nucleo/datos-pais';
import { h, sv } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { ORI, SCL } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { MNO } from '../viaje/a-mano';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { BAN } from '../viaje/banderas';
import { HAL } from '../viaje/encontrar-destino';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { TRS } from '../viaje/traslados';
import { DZ } from '../viaje/ventana';

/* 2. ¿Para dónde me alcanza?: amplía «Encuentra tu destino» (HAL) con un monto total en pesos, días y mapa */
export const ALC = {
  k: 'r6-alcanza',
  lee() {
    const o = R5.lee(ALC.k).op,
      m = (v, d) => (FZ.nu(v, 1e9) != null ? v : d);
    return {
      m: m(o.m, 1500000) || 1500000,
      d: R6.ent(o.d, 1, 90, 7),
      mes: R6.mes(o.mes),
      lv: R6.nv(o.lv),
      solo: o.solo === 0 ? 0 : o.solo === 1 ? 1 : PLAN.pers === 1 ? 1 : 0,
      v: R6.ent(o.v, 0, 2, 0),
      vp: m(o.vp, 0),
      todo: o.todo === 1 ? 1 : 0,
      ord: o.ord === 1 ? 1 : 0,
    };
  },
  graba(f) {
    const V = R5.lee(ALC.k);
    V.op = { ...f };
    return HER.graba(ALC.k, V);
  },
  /* ida y vuelta desde Santiago con la misma estimación por distancia de Traslados */
  pasaje(c) {
    const o = MNO.J[c],
      O = ORI.es;
    if (c === O[0] || !TRS.J) return 0;
    const r = TRS.op({ c: O[0], lat: O[1], lng: O[2] }, { c, lat: o.la, lng: o.lo }),
      a = r.O.find((x) => x.k === 'avion') || r.O.find((x) => x.k === r.de);
    return a ? R6.mil(a.us * 2) : 0;
  },
  busca(f) {
    return Object.entries(MNO.J)
      .filter(([c, o]) => byCode[c] && (o as any).d && (o as any).d[f.lv] > 0)
      .map(([c, o]) => {
        const dia = R6.mil((o as any).d[f.lv] + (f.solo && (o as any).u ? (o as any).u[f.lv] || 0 : 0)),
          est = dia * f.d,
          vu = f.v === 1 ? ALC.pasaje(c) : f.v === 2 ? f.vp : 0;
        return { c, dia, est, vu, t: est + vu, s: (o as any).s[HAL.est(o, f.mes)] };
      });
  },
  async abre(mes?) {
    if (!(await DZ.mapa())) return;
    let W = null;
    try {
      [W] = await Promise.all([wLoad(), TRS.lee().catch(() => null)]);
    } catch (e) {}
    const f = ALC.lee();
    if (Number.isInteger(mes)) f.mes = mes;
    if (f.v === 1 && !TRS.J) f.v = 0;
    let n = 8,
      antes = new Set(),
      sel = '';
    const fm = (v) => (v ? v.toLocaleString(IDM.loc) : ''),
      im = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '13', value: fm(f.m) }),
      id = h('input', { type: 'number', min: '1', max: '90', step: '1', inputmode: 'numeric', value: f.d }),
      sm = R6.meses(f.mes),
      sl = R6.niveles(f.lv),
      ss = h(
        'select',
        null,
        h('option', { value: 1 }, 'Viajo sin compartir pieza'),
        h('option', { value: 0 }, 'Comparto pieza'),
      ),
      sv_ = h(
        'select',
        null,
        h('option', { value: 0 }, 'No incluir vuelo'),
        TRS.J ? h('option', { value: 1 }, 'Sumar un vuelo estimado') : null,
        h('option', { value: 2 }, 'Sumar un monto que yo pongo'),
      ),
      iv = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '13', value: fm(f.vp) }),
      cv = FZ.campo('Vuelo por persona (CLP)', iv),
      ct = h('input', { type: 'checkbox', checked: f.todo ? '' : null }),
      err = h('div', { class: 'err', role: 'alert' }),
      avi = h('div', { class: 'r6avi', role: 'status' }),
      res = h('div'),
      capa = sv('g');
    ss.value = f.solo;
    sv_.value = f.v;
    cv.hidden = f.v !== 2;
    const mapa = W
      ? h(
          'div',
          { class: 'r6map' },
          sv(
            'svg',
            { viewBox: '-170 -80 360 140', role: 'img', 'aria-label': 'Mapa de los destinos que calzan' },
            sv('path', { d: W.land + Object.values(W.c).join(''), class: 'r6tie' }),
            capa,
          ),
        )
      : null;
    const pinta = () => {
      const T = ALC.busca(f),
        E = T.filter((x) => f.todo || x.s >= 2.1),
        L = E.filter((x) => x.t <= f.m).sort((a, b) => (f.ord ? a.t - b.t || b.s - a.s : b.s - a.s || a.t - b.t));
      avi.replaceChildren(
        h('p', null, h('b', null, 'Son estimaciones por persona.')),
        h(
          'p',
          null,
          [
            'No incluyen el vuelo: solo el gasto en destino.',
            'Incluyen un vuelo de ida y vuelta desde Santiago, estimado por distancia. En Chile no se suma vuelo.',
            'Incluyen el monto de vuelo que escribiste.',
          ][f.v],
        ),
        h('p', null, 'El mes filtra según la época de cada destino. Los precios del Atlas no cambian por mes.'),
      );
      if (W) {
        const N = [];
        capa.replaceChildren(
          ...L.slice()
            .sort((a, b) => W.p[a.c][1] - W.p[b.c][1])
            .map((x) => {
              const p = W.p[x.c],
                a = { class: 'r6on' + (x.c === sel ? ' sel' : ''), 'data-c': x.c },
                e =
                  W.c[x.c] && x.c !== 'SG' && x.c !== 'MV'
                    ? sv('path', { d: W.c[x.c], ...a })
                    : sv('circle', { cx: p[1], cy: -p[0], r: 2.6, ...a });
              e.append(R6.txt('title', IDM.nom(x.c), {}));
              e.addEventListener('click', () => {
                sel = x.c;
                n = Math.max(n, L.indexOf(x) + 1);
                pinta();
                const z = res.querySelector('.r5c.sel');
                if (z) HER.borde(z);
              });
              if (!antes.has(x.c)) N.push(e);
              return e;
            }),
        );
        ACM5.enciende(N);
        antes = new Set(L.map((x) => x.c));
      }
      const so = h(
        'select',
        {
          'aria-label': 'Orden de los resultados',
          on: {
            change: (e) => {
              f.ord = +e.target.value;
              ALC.graba(f);
              pinta();
            },
          },
        },
        h('option', { value: 0 }, 'Mejor época primero'),
        h('option', { value: 1 }, 'Más barato primero'),
      );
      so.value = f.ord;
      if (!L.length) {
        const b = E.slice().sort((a, z) => a.t - z.t)[0];
        res.replaceChildren(
          R5.vacio(
            '💸',
            'Ningún destino calza con ese monto',
            b
              ? 'Prueba con más presupuesto, menos días u otro nivel.'
              : 'Prueba con otro mes o incluye todas las épocas.',
            b
              ? h('div', { class: 'r5l' }, h('span', null, 'El más barato cuesta cerca de'), HER.nt('b', R6.clp(b.t)))
              : null,
          ),
        );
        return;
      }
      res.replaceChildren(
        h(
          'div',
          { class: 'r6cab' },
          h('h4', { role: 'status' }, L.length === 1 ? '1 destino calza' : L.length + ' destinos calzan'),
          h('div', { class: 'field' }, so),
        ),
        h(
          'div',
          { class: 'r6res' },
          ...L.slice(0, n).map((x) =>
            h(
              'div',
              { class: 'r5c' + (x.c === sel ? ' sel' : ''), 'data-c': x.c },
              h(
                'div',
                { class: 'r5h' },
                h('b', null, BAN.n(x.c)),
                R5.et(HAL.epo(x.s), x.s >= 2.6 ? 'bien' : x.s < 2.1 ? 'ojo' : ''),
              ),
              h('div', null, h('strong', { class: 'r5t', 'data-nt': true }, document.createTextNode(R6.clp(x.t)))),
              h('div', { class: 'r6bar', 'aria-hidden': 'true' }, h('i', { style: `width:${(x.t / f.m) * 100}%` })),
              R5.lin('Gasto por día:', R6.clp(x.dia)),
              f.v ? R5.lin('Vuelo incluido:', R6.clp(x.vu)) : R5.lin('Sin vuelo'),
              R5.lin('Te sobran:', R6.clp(f.m - x.t)),
              h(
                'div',
                { class: 'links' },
                HER.btn(
                  'Abrir destino',
                  () => {
                    dl.close();
                    openCountry(x.c, 'costos');
                  },
                  'sm',
                ),
                HER.btn('Comparar', () => CDO.abre(x.c, null, f.mes), 'ghost sm'),
                x.c !== SCL.c ? HER.btn('Buscar un vuelo', () => R6.vuelo(x.c), 'ghost sm') : null,
                R6.mapa(IDM.nom(x.c), 'Google Maps'),
              ),
            ),
          ),
        ),
        L.length > n
          ? h(
              'div',
              { class: 'links', style: 'justify-content:center' },
              HER.btn(
                'Ver más destinos',
                () => {
                  n += 12;
                  pinta();
                },
                'ghost',
              ),
            )
          : '',
      );
    };
    const lee = () => {
      const m = R6.lee1(im.value),
        d = +id.value,
        v = +sv_.value,
        vp = R6.lee1(iv.value);
      cv.hidden = v !== 2;
      const mal = !(m > 0 && m <= 1e9)
        ? 'Escribe un monto en pesos, por ejemplo 1500000.'
        : !(Number.isInteger(d) && d >= 1 && d <= 90)
          ? 'Escribe entre 1 y 90 días.'
          : v === 2 && !(vp > 0 && vp <= 1e9)
            ? 'Escribe cuánto cuesta el vuelo en pesos.'
            : '';
      err.textContent = mal;
      if (mal) return false;
      Object.assign(f, {
        m,
        d,
        mes: +sm.value,
        lv: +sl.value,
        solo: +ss.value,
        v,
        vp: vp > 0 ? vp : 0,
        todo: ct.checked ? 1 : 0,
      });
      im.value = fm(m);
      if (vp > 0) iv.value = fm(vp);
      n = 8;
      sel = '';
      ALC.graba(f);
      pinta();
      return true;
    };
    [sm, sl, ss, sv_, ct].forEach((e) =>
      e.addEventListener('change', () => {
        if (+sv_.value === 2 && !iv.value) {
          cv.hidden = false;
          iv.focus();
          return;
        }
        lee();
      }),
    );
    const fo = h(
      'form',
      {
        on: {
          submit: (e) => {
            e.preventDefault();
            lee();
          },
        },
      },
      h(
        'div',
        { class: 'r6g' },
        FZ.campo('Presupuesto por persona (CLP)', im),
        FZ.campo('Días', id),
        FZ.campo('Mes del viaje', sm),
        FZ.campo('Nivel de gasto', sl),
        FZ.campo('Alojamiento', ss),
        FZ.campo('Vuelo', sv_),
        cv,
      ),
      h('label', { class: 'trc' }, ct, h('span', null, 'Incluir destinos aunque no sea su mejor época')),
      err,
      h('button', { class: 'btn', type: 'submit' }, 'Buscar destinos'),
    );
    const dl = R6.dia(
      '¿Para dónde me alcanza?',
      '',
      h(
        'p',
        { class: 'm' },
        'Escribe cuánto tienes, por cuántos días y en qué mes. El Atlas busca los destinos que caben.',
      ),
      fo,
      avi,
      mapa,
      res,
      R6.fuente(
        'presupuestos estimados del Atlas (sección Costos de cada país), revisados el 29 de diciembre de 2026. No incluyen imprevistos.',
      ),
      h(
        'p',
        { class: 'nota2' },
        h('span', null, 'Cambio usado, pesos por 1 USD:'),
        HER.nt('span', ' ' + FZ.n(S.rates.USD)),
      ),
      R6.pie(() => sel),
    );
    pinta();
    return dl;
  },
};
