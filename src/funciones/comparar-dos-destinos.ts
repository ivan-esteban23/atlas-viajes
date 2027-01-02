import { ACM5 } from '../animaciones/copiloto-6';
import { byCode } from '../datos/paises';
import { CPA } from './que-cambia-en-el-proximo-pais';
import { getData, getG, kmd, openCountry } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MCH, mejorEpoca, mesesDe } from '../nucleo/meses';
import { MON, SCL, clp } from '../nucleo/moneda';
import { mini } from '../nucleo/piezas';
import { planCodes } from '../nucleo/plan';
import { clean } from '../nucleo/texto';
import { MNO } from '../viaje/a-mano';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { DIP } from '../viaje/dias-permitidos';
import { HAL } from '../viaje/encontrar-destino';
import { FZ } from '../viaje/formularios';
import { GUI } from '../viaje/guia-visas';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* 3. Comparar dos destinos: amplía la comparación de «Encuentra tu destino» (HAL.compara) */
export const CDO = {
  k: 'r6-compara',
  /* rango de temperatura escrito en el clima habitual; sin rango, no hay barra */
  temp(t) {
    const o = [];
    for (const m of String(t || '')
      .replace(/−/g, '-')
      .matchAll(/(-?\d+)\s*(?:–|-|a)\s*(-?\d+)\s*°C/g))
      o.push(+m[1], +m[2]);
    return o.length ? [Math.min(...o), Math.max(...o)] : null;
  },
  visa(c, G) {
    if (c === 'CL') return { k: -1, t: 'No necesitas visa', d: 0, F: [] };
    const v = (G[c] || {}).visa;
    if (!v || !v.t) return { k: 3, t: 'Sin datos', d: 0, F: [] };
    const F = (v.f || []).filter((f) => f.u && /^https:/.test(f.u) && f.c !== false),
      k = v.k == null ? 3 : v.k,
      dud = k < 2 && v.ok === false,
      d = k < 3 && !dud && c !== 'XI' ? (DIP.S.includes(c) ? 90 : DIP.max(c)) : 0;
    return { k, t: k < 3 ? GUI.V[k] : c === 'XI' ? 'Depende de la isla' : 'Sin confirmar', dud, d, x: v.t, F };
  },
  async abre(a0?, b0?, m0?, l0?) {
    if (!(await DZ.mapa())) return;
    const o = R5.lee(CDO.k).op,
      ok = (c) => (typeof c === 'string' && byCode[c] && MNO.J[c] ? c : ''),
      C = planCodes().filter(ok);
    let a = ok(a0) || ok(o.a) || C[0] || ok(S.c) || 'JP',
      b = [ok(b0), ok(o.b), ok(o.a), ...C, 'KR', 'JP', 'PE'].find((c) => c && c !== a),
      mes = R6.mes(Number.isInteger(m0) ? m0 : o.mes),
      lv = R6.nv(Number.isInteger(l0) ? l0 : o.lv),
      tk = 0;
    const sa = DZ.paises(a, (v) => {
        if (v === b) {
          b = a;
          sb.value = b;
        }
        a = v;
        va();
      }),
      sb = DZ.paises(b, (v) => {
        if (v === a) {
          a = b;
          sa.value = a;
        }
        b = v;
        va();
      }),
      out = h('div');
    const va = async () => {
      const n = ++tk,
        P = [a, b];
      HER.graba(CDO.k, { ok: {}, op: { a, b, mes, lv } });
      let D_, G;
      out.replaceChildren(h('p', { class: 'nota2' }, 'Cargando…'));
      try {
        [D_, G] = await Promise.all([Promise.all(P.map(getData)), getG().catch(() => ({}))]);
      } catch (e) {
        if (n === tk)
          out.replaceChildren(h('p', { class: 'nota2' }, 'No se pudo cargar algún país. Revisa tu conexión.'));
        return;
      }
      if (n !== tk) return;
      const fila = (t, V, max, f) => {
          const mx = max || Math.max(...V.map((v) => v || 0)) || 1;
          return h(
            'div',
            { class: 'r6fila' },
            h('h4', null, t),
            h(
              'div',
              { class: 'r6esp' },
              ...V.map((v, i) =>
                h(
                  'div',
                  { 'data-c': P[i] },
                  v == null
                    ? null
                    : h(
                        'div',
                        { class: 'r6b', 'aria-hidden': 'true' },
                        h('i', { style: `width:${Math.max(2, Math.min(100, (v / mx) * 100))}%` }),
                      ),
                  ...f(i),
                ),
              ),
            ),
          );
        },
        gr = (s) => HER.nt('strong', s),
        dia = D_.map((d) => d.dia[lv]),
        O = P.map((c) => MNO.J[c]),
        E = D_.map((d) => d.est.find((e) => mesesDe(e.m).includes(mes))),
        T = E.map((e) => (e ? CDO.temp(e.j[1]) : null)),
        V = P.map((c) => CDO.visa(c, G)),
        B = D_.map((d) => mejorEpoca(d)),
        S_ = O.map((x) => x.s[HAL.est(x, mes)]),
        es = IDM.l === 'es',
        /* de −20 a 40 °C, según el punto medio */
        tv = T.map((t) => (t ? Math.max(1, (t[0] + t[1]) / 2 + 20) : null)),
        km = O.map((x) => Math.round(kmd(SCL, [x.la, x.lo]) / 100) * 100),
        sug = D_.map((d) => d.itin.length),
        txt = (s) => (es || IDM.t(s) !== s ? h('p', null, s) : null),
        par = (t, v) => h('small', null, h('span', null, t), HER.nt('b', ' ' + v));
      out.replaceChildren(
        h(
          'div',
          { class: 'r6lado' },
          ...P.map((c) =>
            h(
              'div',
              { 'data-c': c },
              mini(c, h('div', { class: 'r6fo' })),
              h('b', null, byCode[c].name),
              R6.mapa(IDM.nom(c), 'Google Maps'),
            ),
          ),
        ),
        fila('Costo por día y por persona', dia, 0, (i) => [
          gr(clp(MON.mil(dia[i]))),
          h('small', null, 'Estimación sin vuelo'),
        ]),
        fila(
          'Costo de la ruta sugerida',
          D_.map((d, i) => dia[i] * sug[i]),
          0,
          (i) => [gr(clp(MON.mil(dia[i] * sug[i]))), h('small', null, sug[i] + (sug[i] === 1 ? ' día' : ' días'))],
        ),
        fila('Clima habitual del mes', tv, 60, (i) => {
          const z = E[i] ? txt(E[i].j[1]) : null;
          return [
            T[i] ? gr(T[i][0] + (IDM.l === 'es' ? ' a ' : ' to ') + T[i][1] + ' °C') : null,
            z || (T[i] ? null : h('p', null, 'Sin datos')),
          ];
        }),
        fila(
          'Visa para chilenos',
          V.map((v) => v.d || null),
          0,
          (i) => {
            const v = V[i];
            let x = null;
            if (es && v.x) {
              x = h('div', { class: 'lt' });
              x.innerHTML = MCH(clean(v.x));
            }
            return [
              h('span', { class: 'gub v' + Math.max(0, v.k) }, v.t),
              v.dud ? h('span', { class: 'gub v3' }, 'Sin confirmar') : null,
              v.d
                ? h(
                    'small',
                    null,
                    h('span', null, 'Estadía de referencia:'),
                    HER.nt('b', ' ' + v.d + ' '),
                    h('span', null, 'días'),
                  )
                : null,
              x,
              v.F.length
                ? h(
                    'details',
                    null,
                    h('summary', null, 'Fuentes'),
                    h(
                      'ul',
                      null,
                      ...v.F.map((f) =>
                        h(
                          'li',
                          null,
                          h(
                            'a',
                            { class: 'lnk', href: f.u, target: '_blank', rel: 'noopener', 'data-nt': true },
                            document.createTextNode(es ? f.n : CPA.dom(f.u)),
                          ),
                          HER.esF(f.d)
                            ? HER.nt(
                                'span',
                                ' · ' + HER.largo(f.d, { day: 'numeric', month: 'short', year: 'numeric' }),
                              )
                            : null,
                        ),
                      ),
                    ),
                  )
                : null,
            ];
          },
        ),
        fila(
          'Mejor época',
          B.map((x) => x[2].filter(Boolean).length),
          12,
          (i) => [
            h('strong', null, B[i][0]),
            B[i][0] === 'Todo el año'
              ? h('small', null, B[i][1])
              : par('Meses favorables:', B[i][2].filter(Boolean).length),
            h(
              'div',
              { class: 'r6mes', 'aria-hidden': 'true' },
              ...B[i][2].map((y, m) => h('i', { class: (y ? 'on' : '') + (m === mes ? ' ya' : '') })),
            ),
          ],
        ),
        fila('Época en el mes elegido', S_, 3, (i) => [h('strong', null, HAL.epo(S_[i]))]),
        fila('Distancia desde tu ciudad', km, 0, (i) => [gr(km[i].toLocaleString(IDM.loc) + ' km')]),
        h(
          'div',
          { class: 'r6esp r6fila' },
          ...P.map((c) =>
            h(
              'div',
              null,
              HER.btn(
                'Abrir destino',
                () => {
                  document.querySelectorAll('dialog[open]').forEach((z) => (z as any).close());
                  openCountry(c, 'explorar');
                },
                'ghost sm',
              ),
              c !== SCL.c ? HER.btn('Buscar un vuelo', () => R6.vuelo(c), 'ghost sm') : null,
            ),
          ),
        ),
      );
      ACM5.barras([...out.querySelectorAll('.r6b i')]);
    };
    const dl = R6.dia(
      'Comparar dos destinos',
      '',
      h('p', { class: 'm' }, 'Elige dos destinos y míralos lado a lado.'),
      h(
        'div',
        { class: 'r6par' },
        FZ.campo('Primer destino', sa),
        FZ.campo('Segundo destino', sb),
        FZ.campo(
          'Mes del viaje',
          R6.meses(mes, (v) => {
            mes = v;
            va();
          }),
        ),
        FZ.campo(
          'Nivel de gasto',
          R6.niveles(lv, (v) => {
            lv = v;
            va();
          }),
        ),
      ),
      out,
      FZ.nota('Es un resumen para pasaporte chileno: confírmalo en el sitio oficial antes de comprar pasajes.'),
      R6.fuente(
        'fichas del Atlas de cada país, revisadas el 29 de diciembre de 2026. Los costos son estimaciones compartiendo pieza y el clima es una referencia general. La barra del clima crece con la temperatura.',
      ),
      R6.pie(() => a),
    );
    await va();
    return dl;
  },
};
