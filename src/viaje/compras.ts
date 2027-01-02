import { MOV } from '../animaciones/movimiento';
import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON, SCL } from '../nucleo/moneda';
import { norm } from '../nucleo/texto';
import { HAL } from './encontrar-destino';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { paises } from './utiles';
import { VIS } from './vistas';

/* --- compras y recuerdos del viaje: qué, para quién, dónde y hasta cuánto --- */
export const CPR: any = {
  c: null,
  f: null,
  lee: () => HER.lee('compras'),
  IX: { es: 1, en: 2 },
  tipicos: () =>
    CPR.p ||
    (CPR.p = fetch('data/REC.json')
      .then((r) => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .catch((e) => {
        CPR.p = null;
        throw e;
      })),
  monedas: (c, l) => [...new Set([l, MON.c, 'USD', 'EUR'].filter(Boolean))],
  graba(V, m?, A?) {
    if (!HER.graba('compras', V)) return false;
    VIS.pinta();
    if (A)
      HER.deshacer(m, () => {
        HER.graba('compras', JSON.parse(A));
        VIS.pinta();
      });
    return true;
  },
  /* al comprar: se anota lo pagado y, si se quiere, pasa a Gastos */
  paga(x, l) {
    const m = h('input', {
        type: 'text',
        inputmode: 'decimal',
        autocomplete: 'off',
        placeholder: '0',
        value: x.p ? String(x.p.m) : null,
      }),
      s = h(
        'select',
        null,
        ...CPR.monedas(x.c, x.p ? x.p.cur : l)
          .concat(l && x.p && x.p.cur !== l ? [l] : [])
          .filter((y, i, a) => a.indexOf(y) === i)
          .map((y) => h('option', { value: y }, y)),
      ),
      g = h('input', { type: 'checkbox', checked: '' }),
      er = h('div', { class: 'err', role: 'alert' });
    const fin = (r, ga) => {
      const V = CPR.lee(),
        y = V.L.find((y) => y.id === x.id);
      if (!y) return;
      y.ok = 1;
      y.r = r;
      if (r && ga) {
        const W = HER.lee('gastos'),
          id = HER.id();
        W.L.push({ id, f: HER.iso(new Date()), c: x.c, cat: 'Compras', t: x.t.slice(0, 80), ...r });
        if (HER.graba('gastos', W)) y.g = id;
      }
      if (HER.graba('compras', V)) {
        dl.close();
        CPR.nue = x.id;
        VIS.pinta();
        toast(y.g ? 'Comprado y anotado en Gastos' : 'Marcado como comprado');
      }
    };
    const dl = HAL.dia(
      '¿Cuánto pagaste?',
      HER.nt('p', x.t),
      h(
        'form',
        {
          class: 'plf',
          on: {
            submit: (e) => {
              e.preventDefault();
              const n = GAS.num(m.value),
                r = n > 0 ? GAS.arma(n, s.value) : null;
              if (!r) {
                er.textContent = 'Escribe un monto mayor que cero.';
                m.focus();
                return;
              }
              fin(r, g.checked);
            },
          },
        },
        h(
          'div',
          { class: 'fila2' },
          h('label', { class: 'field' }, 'Monto', m),
          h('label', { class: 'field' }, 'Moneda', s),
        ),
        h('label', { class: 'trc' }, g, h('span', null, 'Anotarlo también en Gastos')),
        er,
        h(
          'div',
          { class: 'links' },
          h('button', { class: 'btn', type: 'submit' }, 'Guardar'),
          HER.btn('Marcar sin precio', () => fin(null, 0), 'ghost'),
        ),
      ),
    );
    m.focus();
    return dl;
  },
  quita(x) {
    const V = CPR.lee(),
      y = V.L.find((y) => y.id === x.id),
      A = JSON.stringify(V),
      W = HER.lee('gastos'),
      G = JSON.stringify(W),
      g = y.g;
    y.ok = 0;
    y.r = null;
    y.g = '';
    if (g && W.L.some((e) => e.id === g)) {
      W.L = W.L.filter((e) => e.id !== g);
      HER.graba('gastos', W);
    }
    HER.graba('compras', V);
    VIS.pinta();
    HER.deshacer(g ? 'Vuelve a la lista y sale de Gastos' : 'Vuelve a la lista', () => {
      HER.graba('compras', JSON.parse(A));
      if (g) HER.graba('gastos', JSON.parse(G));
      VIS.pinta();
    });
  },
  fila(x, l, J) {
    const an = J && (J[x.c] || []).some((r) => r[0] && r.slice(1).includes(x.t)),
      p = x.ok ? x.r : x.p;
    return h(
      'li',
      { class: x.ok ? 'ok' : '', 'data-id': x.id },
      h('input', {
        type: 'checkbox',
        'aria-label': 'Comprado',
        checked: x.ok ? '' : null,
        on: { change: () => (x.ok ? CPR.quita(x) : CPR.paga(x, l).addEventListener('close', () => VIS.pinta())) },
      }),
      h(
        'div',
        null,
        HER.nt('b', x.t),
        h(
          'small',
          null,
          ...[
            x.q && [h('span', null, 'Para'), HER.nt('span', ' ' + x.q)],
            x.d && [
              h(
                'a',
                {
                  class: 'lnk',
                  'data-nt': true,
                  href: maps(x.d + ' ' + IDM.nom(x.c)),
                  target: '_blank',
                  rel: 'noopener',
                },
                x.d,
              ),
            ],
            an && [h('span', null, '🌿 Se declara al volver')],
          ]
            .filter(Boolean)
            .flatMap((y, i) => (i ? [HER.nt('span', ' · '), ...y] : y)),
        ),
      ),
      p
        ? HER.nt('span', GAS.fmt(GAS.val(p)), p.cur !== MON.c ? h('small', null, GAS.plata(p.m, p.cur)) : null)
        : h('span'),
      h(
        'span',
        { class: 'cpb' },
        h(
          'button',
          {
            class: 'qx',
            type: 'button',
            'aria-label': 'Editar',
            title: 'Editar',
            on: {
              click: () => {
                CPR.f = { id: x.id, t: x.t, q: x.q, d: x.d, m: x.p ? String(x.p.m) : '', cur: x.p ? x.p.cur : '' };
                CPR.c = x.c;
                VIS.pinta().then(() => {
                  const e = $('cpF');
                  if (e) HER.borde(e);
                });
              },
            },
          },
          '✎',
        ),
        h(
          'button',
          {
            class: 'qx',
            type: 'button',
            'aria-label': 'Borrar',
            title: 'Borrar',
            on: {
              click: () => {
                const V = CPR.lee(),
                  A = JSON.stringify(V);
                V.L = V.L.filter((y) => y.id !== x.id);
                CPR.graba(V, 'Borrado de la lista', A);
              },
            },
          },
          '✕',
        ),
      ),
    );
  },
  aduana() {
    const cl = SCL.c === 'CL';
    return h(
      'div',
      { class: 'box cpa' },
      h('h3', null, 'Antes de volver con recuerdos'),
      h(
        'ul',
        null,
        cl
          ? h(
              'li',
              null,
              'En Chile se declara al SAG todo producto de origen animal o vegetal: comida, semillas, madera, cuero, lana o plumas.',
            )
          : h(
              'li',
              null,
              'Muchos países controlan comida, semillas, madera y productos de origen animal. Revisa la aduana de tu país y declara lo que tengas en duda.',
            ),
        h('li', null, 'No compres marfil, carey, coral ni antigüedades sin permiso: suelen estar prohibidos.'),
        cl
          ? h(
              'li',
              null,
              'También se declara el efectivo si llevas más de US$10.000. En el duty free de llegada puedes comprar hasta US$675.',
            )
          : null,
      ),
      cl
        ? h(
            'div',
            { class: 'links' },
            h(
              'a',
              {
                class: 'btn ghost sm',
                href: 'https://www.aduana.cl/aduana/site/edic/base/port/viajero_turista.html',
                target: '_blank',
                rel: 'noopener',
              },
              'Ver reglas en Aduanas de Chile',
            ),
          )
        : null,
    );
  },
  async pinta(b, q) {
    let J = null;
    try {
      J = await CPR.tipicos();
    } catch (e) {}
    const V = CPR.lee();
    if (!CPR.c || !byCode[CPR.c]) CPR.c = q.C[0] || S.c;
    const c = CPR.c;
    let d = q.D[c];
    if (!d) d = await getData(c).catch(() => null);
    const lo = {};
    for (const k of new Set(V.L.map((x) => x.c)))
      lo[k as any] = ((q.D[k as any] || (await getData(k).catch(() => ({ meta: {} })))).meta.cur || [])[0];
    if (VIS.v !== 'compras' || CPR.c !== c) return;
    const l = d && d.meta.cur[0],
      F = CPR.f || { t: '', q: '', d: '', m: '', cur: '' },
      I = (k, a) =>
        h('input', {
          type: 'text',
          autocomplete: 'off',
          value: F[k] || null,
          ...a,
          on: {
            input: (e) => {
              F[k] = e.target.value;
              CPR.f = F;
            },
          },
        }),
      er = h('div', { class: 'err', role: 'alert' }),
      dl = h(
        'datalist',
        { id: 'cpD' },
        ...(d
          ? [...d.food[4].map((x) => x[0]), ...d.places.filter((p) => /Mercado|Compras/.test(p.cat)).map((p) => p.n)]
          : []
        ).map((x) => h('option', { value: IDM.t(x) })),
      ),
      cu = h(
        'select',
        {
          on: {
            change: (e) => {
              F.cur = e.target.value;
              CPR.f = F;
            },
          },
        },
        ...[...new Set([...CPR.monedas(c, l), F.cur].filter(Boolean))].map((x) => h('option', { value: x }, x)),
      );
    if (F.cur) cu.value = F.cur;
    const form = h(
      'form',
      {
        class: 'box',
        id: 'cpF',
        style: 'scroll-margin-top:90px',
        on: {
          submit: (e) => {
            e.preventDefault();
            if (!(F.t || '').trim()) {
              er.textContent = 'Escribe qué quieres comprar.';
              return;
            }
            let p = null;
            if (String(F.m || '').trim()) {
              const n = GAS.num(F.m);
              p = n > 0 ? GAS.arma(n, cu.value) : null;
              if (!p) {
                er.textContent = 'Ese precio no se entiende. Escribe solo el número.';
                return;
              }
            }
            const W = CPR.lee(),
              y = W.L.find((y) => y.id === F.id),
              o = {
                c,
                t: F.t.trim().slice(0, 100),
                q: (F.q || '').trim().slice(0, 60),
                d: (F.d || '').trim().slice(0, 80),
                p,
              };
            if (y) Object.assign(y, o);
            else W.L.push({ id: 'c' + HER.id(), ok: 0, r: null, g: '', ...o });
            CPR.f = null;
            if (CPR.graba(W)) toast(y ? 'Cambios guardados' : 'Agregado a tu lista');
          },
        },
      },
      h('h3', null, F.id ? 'Editar compra' : 'Agregar a la lista'),
      h(
        'div',
        { class: 'form' },
        h(
          'label',
          { class: 'field anc' },
          'Qué comprar',
          I('t', { maxlength: '100', placeholder: 'Ej.: té, imán, juguete' }),
        ),
        h('label', { class: 'field' }, 'Para quién (opcional)', I('q', { maxlength: '60' })),
        h(
          'label',
          { class: 'field' },
          'País',
          paises(q, c, 'País', (v) => {
            CPR.c = v;
            F.cur = '';
            VIS.pinta();
          }),
        ),
        h('label', { class: 'field anc' }, 'Dónde (opcional)', I('d', { maxlength: '80', list: 'cpD' })),
        h('label', { class: 'field' }, 'Gastar hasta (opcional)', I('m', { inputmode: 'decimal', placeholder: '0' })),
        h('label', { class: 'field' }, 'Moneda', cu),
      ),
      dl,
      er,
      h(
        'div',
        { class: 'links' },
        h('button', { class: 'btn', type: 'submit' }, F.id ? 'Guardar cambios' : 'Agregar'),
        F.id
          ? HER.btn(
              'Cancelar',
              () => {
                CPR.f = null;
                VIS.pinta();
              },
              'ghost',
            )
          : null,
      ),
    );
    const T = (J && J[c]) || [],
      ix = CPR.IX[IDM.l] || 1,
      ya = new Set(V.L.filter((x) => x.c === c).map((x) => norm(x.t))),
      sug = T.length
        ? h(
            'div',
            { class: 'box', style: 'margin-top:20px' },
            h('h3', null, h('span', null, 'Recuerdos típicos'), HER.nt('span', ' · ' + IDM.nom(c))),
            h('p', { class: 'm' }, 'Toca uno para sumarlo. Es una lista orientativa, para tener ideas.'),
            h(
              'div',
              { class: 'chips' },
              ...T.map((r) => {
                const t = r[ix],
                  y = r.slice(1).some((z) => ya.has(norm(z)));
                return h(
                  'button',
                  {
                    class: 'chip',
                    type: 'button',
                    'data-nt': true,
                    'aria-pressed': y,
                    disabled: y ? '' : null,
                    on: {
                      click: () => {
                        const W = CPR.lee(),
                          A = JSON.stringify(W);
                        W.L.push({ id: 'c' + HER.id(), c, t, q: '', d: '', p: null, ok: 0, r: null, g: '' });
                        CPR.graba(W, 'Agregado a tu lista', A);
                      },
                    },
                  },
                  (y ? '✓ ' : '+ ') + t + (r[0] ? ' 🌿' : ''),
                );
              }),
            ),
            T.some((r) => r[0])
              ? h('p', { class: 'nota2' }, '🌿 De origen animal o vegetal: puede que tengas que declararlo al volver.')
              : null,
          )
        : null;
    const gas = V.L.reduce((a, x) => a + (x.ok && x.r ? GAS.val(x.r) : 0), 0),
      pen = V.L.reduce((a, x) => a + (!x.ok && x.p ? GAS.val(x.p) : 0), 0),
      to = V.tope ? GAS.val(V.tope) : 0,
      nf = V.L.filter((x) => !x.ok).length,
      CC = [...q.C, ...V.L.map((x) => x.c)].filter((x, i, a) => a.indexOf(x) === i && V.L.some((y) => y.c === x)),
      bar = h(
        'div',
        { class: 'prog' + (gas + pen > to ? ' pas' : ''), 'aria-hidden': 'true' },
        h('i', { style: 'width:' + Math.min(100, to ? (gas / to) * 100 : 0) + '%' }),
      );
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Compras y recuerdos'),
          h('p', { class: 'm' }, 'Qué traer de cada país, para quién y hasta cuánto gastar.'),
        ),
        h(
          'label',
          { class: 'field' },
          'Tope para compras (' + MON.c + ')',
          h('input', {
            type: 'text',
            inputmode: 'numeric',
            autocomplete: 'off',
            placeholder: '0',
            value: V.tope ? String(Math.round(to)) : null,
            on: {
              change: (e) => {
                const n = GAS.num(e.target.value),
                  W = CPR.lee();
                W.tope = n > 0 ? GAS.arma(n, MON.c) : null;
                CPR.graba(W);
              },
            },
          }),
        ),
      ),
      V.L.length || to
        ? h(
            'div',
            { class: 'gto' },
            h('div', { class: 'm' }, 'Llevas gastado en compras'),
            h('div', { class: 'big' }, GAS.fmt(gas)),
            to ? bar : null,
            h(
              'div',
              { class: 'm' },
              h('span', null, nf === 1 ? 'Falta 1 compra' : 'Faltan ' + nf + ' compras'),
              pen ? HER.nt('span', ' · ') : null,
              pen ? h('span', null, 'hasta ' + GAS.fmt(pen)) : null,
            ),
            to
              ? h(
                  'div',
                  { class: 'm' },
                  gas + pen > to
                    ? 'Con todo lo de la lista te pasarías por ' + GAS.fmt(gas + pen - to)
                    : 'Si compras todo, te sobran ' + GAS.fmt(to - gas - pen),
                )
              : null,
          )
        : '',
      h(
        'div',
        { class: 'dosc' },
        h(
          'div',
          null,
          ...(CC.length
            ? CC.map((k, i) =>
                h(
                  'section',
                  { class: 'box', style: i ? 'margin-top:20px' : null },
                  h('h3', null, byCode[k].name),
                  h(
                    'ul',
                    { class: 'cpl' },
                    ...V.L.filter((x) => x.c === k)
                      .sort((a, z) => a.ok - z.ok)
                      .map((x) => CPR.fila(x, lo[k], J)),
                  ),
                ),
              )
            : [
                h(
                  'div',
                  { class: 'box' },
                  h(
                    'p',
                    { class: 'm', style: 'margin:0' },
                    'Tu lista está vacía. Suma un recuerdo típico o escribe el tuyo.',
                  ),
                ),
              ]),
          CPR.aduana(),
        ),
        h('div', null, form, sug),
      ),
    );
    if (CPR.nue) {
      const e = [...b.querySelectorAll('.cpl li')].find((e) => e.dataset.id === CPR.nue);
      CPR.nue = null;
      if (e && !MOV.quieto()) e.animate([{ scale: 0.97 }, { scale: 1 }], { duration: 320, easing: MOV.res });
    }
  },
};
