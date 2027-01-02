import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { CON } from './conversor';
import { HAL } from './encontrar-destino';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { DCC } from './moneda-local';
import { VIS } from './vistas';

/* --- efectivo: lo que se saca o se lleva, menos los gastos pagados en efectivo --- */
export const EFE = {
  f: null,
  u: null,
  lee: () => HER.lee('efectivo'),
  /* por moneda: entradas, pagado y lo que queda */
  saldos(V, G) {
    const o = new Map(),
      d = (c) => o.get(c) || o.set(c, { c, en: 0, ga: 0, D: new Set() }).get(c);
    V.L.forEach((x) => (d(x.cur).en += x.m));
    G.forEach((x) => {
      if (!x.ef) return;
      const y = d(x.cur);
      y.ga += x.m;
      y.D.add(x.f);
    });
    return [...o.values()].map((x) => ({ ...x, q: Math.round((x.en - x.ga) * 100) / 100 }));
  },
  casilla(o) {
    const i = h('input', {
      type: 'checkbox',
      checked: o.ef ? '' : null,
      on: { change: (e) => (o.ef = e.target.checked ? 1 : 0) },
    });
    return h('label', { class: 'trc' }, i, h('span', null, 'Pagado en efectivo'));
  },
  avisa(cur) {
    const x = EFE.saldos(EFE.lee(), HER.lee('gastos').L).find((y) => y.c === cur);
    if (x && x.en)
      setTimeout(
        () =>
          toast(
            IDM.t(x.q >= 0 ? 'Te queda en efectivo:' : 'Falta anotar efectivo:') + ' ' + GAS.plata(Math.abs(x.q), cur),
          ),
        60,
      );
  },
  cuenta(x) {
    const i = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '0' }),
      er = h('div', { class: 'err', role: 'alert' }),
      d = HAL.dia(
        '¿Cuánto tienes en la mano?',
        h('p', { class: 'm' }, 'Cuenta tus billetes y escribe el total. La diferencia queda anotada como ajuste.'),
        h(
          'form',
          {
            class: 'plf',
            on: {
              submit: (e) => {
                e.preventDefault();
                const n = /^0+([.,]0+)?$/.test(i.value.trim()) ? 0 : GAS.num(i.value);
                if (!(n >= 0)) {
                  er.textContent = 'Escribe solo el número.';
                  i.focus();
                  return;
                }
                const V = EFE.lee(),
                  A = JSON.stringify(V),
                  m = Math.round((n - x.q) * 100) / 100;
                d.close();
                if (!m) {
                  toast('Calza justo');
                  return;
                }
                V.L.push({ id: 'e' + HER.id(), f: HER.iso(new Date()), cur: x.c, m, k: 'aj', t: '' });
                if (HER.graba('efectivo', V)) {
                  VIS.pinta();
                  HER.deshacer('Ajuste anotado', () => {
                    HER.graba('efectivo', JSON.parse(A));
                    VIS.pinta();
                  });
                }
              },
            },
          },
          h('label', { class: 'field' }, HER.nt('span', x.c), i),
          er,
          h('div', { class: 'links' }, h('button', { class: 'btn', type: 'submit' }, 'Guardar')),
        ),
      );
    i.focus();
  },
  K: {
    ca: ['Saqué de un cajero', '🏧'],
    cb: ['Cambié dinero', '💱'],
    ll: ['Lo llevaba conmigo', '👛'],
    aj: ['Ajuste al contar', '🧮'],
  },
  pinta(b, q) {
    const V = EFE.lee(),
      G = HER.lee('gastos').L,
      Z = EFE.saldos(V, G).filter((x) => x.en || x.ga),
      hoy = HER.iso(new Date()),
      x0 = HER.dias(q).find((x) => x.f === hoy),
      c0 = x0 ? x0.c : q.C[0],
      lo = c0 && q.D[c0].meta.cur[0],
      F = (EFE.f = EFE.f || { k: 'ca', m: '', cur: lo || 'USD', co: '', f: hoy }),
      pin = () => EFE.pinta(b, q),
      I = (k, a) =>
        h('input', {
          type: 'text',
          autocomplete: 'off',
          value: F[k] || null,
          ...a,
          on: { input: (e) => (F[k] = e.target.value) },
        }),
      er = h('div', { class: 'err', role: 'alert' }),
      M = [...new Set([...q.C.map((c) => q.D[c].meta.cur[0]), MON.c, 'USD', 'EUR', F.cur].filter(Boolean))],
      cu = h(
        'select',
        { on: { change: (e) => (F.cur = e.target.value) } },
        ...M.map((x) => h('option', { value: x }, x)),
        h(
          'optgroup',
          { label: 'Otras monedas' },
          ...[...new Set([...Object.keys(S.rates), ...Object.keys(MON.B)])]
            .filter((x) => !M.includes(x))
            .sort()
            .map((x) => h('option', { value: x }, x)),
        ),
      ),
      k = h(
        'select',
        {
          on: {
            change: (e) => {
              F.k = e.target.value;
              pin();
            },
          },
        },
        ...['ca', 'cb', 'll'].map((v) => h('option', { value: v }, EFE.K[v][0])),
      );
    cu.value = F.cur;
    k.value = F.k;
    const form = h(
      'form',
      {
        class: 'box',
        on: {
          submit: (e) => {
            e.preventDefault();
            const n = GAS.num(F.m),
              co = String(F.co).trim() && F.k === 'ca' ? GAS.num(F.co) : 0;
            if (!(n > 0)) {
              er.textContent = 'Escribe un monto mayor que cero.';
              return;
            }
            if (!(co >= 0)) {
              er.textContent = 'La comisión no se entiende. Escribe solo el número.';
              return;
            }
            if (!HER.esF(F.f)) {
              er.textContent = 'Elige una fecha.';
              return;
            }
            const W = EFE.lee();
            W.L.push({ id: 'e' + HER.id(), f: F.f, cur: F.cur, m: n, k: F.k, t: '' });
            if (!HER.graba('efectivo', W)) return;
            if (co) {
              const g = GAS.arma(co, F.cur),
                Y = HER.lee('gastos');
              if (g) {
                Y.L.push({
                  id: HER.id(),
                  f: F.f,
                  c: c0 || S.c,
                  cat: 'Otros gastos',
                  t: IDM.t('Comisión del cajero'),
                  ...g,
                });
                HER.graba('gastos', Y);
              }
            }
            F.m = F.co = '';
            pin();
            toast(co ? 'Efectivo anotado, y la comisión en Gastos' : 'Efectivo anotado');
          },
        },
      },
      h('h3', null, 'Sumar efectivo'),
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'field anc' }, 'De dónde salió', k),
        h('label', { class: 'field' }, 'Monto', I('m', { inputmode: 'decimal', placeholder: '0' })),
        h('label', { class: 'field' }, 'Moneda', cu),
        F.k === 'ca'
          ? h('label', { class: 'field' }, 'Comisión (opcional)', I('co', { inputmode: 'decimal', placeholder: '0' }))
          : null,
        h('label', { class: 'field' }, 'Fecha', I('f', { type: 'date' })),
      ),
      er,
      h('div', { class: 'links' }, h('button', { class: 'btn', type: 'submit' }, 'Agregar')),
      h('p', { class: 'nota2' }, 'Sacar dinero no cuenta como gasto: solo cuenta lo que pagas y la comisión.'),
    );
    const T = [
      ...V.L.map((x) => ({ f: x.f, i: EFE.K[x.k][1], n: h('b', null, EFE.K[x.k][0]), m: x.m, cur: x.cur, id: x.id })),
      ...G.filter((x) => x.ef).map((x) => ({
        f: x.f,
        i: '💸',
        n: x.t ? HER.nt('b', x.t) : h('b', null, x.cat),
        m: -x.m,
        cur: x.cur,
      })),
    ].sort((a, z) => (a.f < z.f ? 1 : a.f > z.f ? -1 : 0));
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Efectivo'),
          h('p', { class: 'm' }, 'Cuánto dinero en mano te queda en cada moneda.'),
        ),
        HER.btn(
          'Anotar un gasto',
          () => {
            GAS.f = Object.assign(GAS.f || {}, { ef: 1 });
            GAS.foco = 1;
            VIS.ver('gastos');
          },
          'ghost',
        ),
        HER.btn('¿En qué moneda pago?', () => DCC.abre(), 'ghost'),
      ),
      Z.length
        ? h(
            'div',
            { class: 'efs' },
            ...Z.map((x) => {
              const pd = x.D.size > 1 ? x.ga / x.D.size : 0,
                al = pd && x.q > 0 ? Math.floor(x.q / pd) : 0,
                cl = CON.clp(x.c);
              return h(
                'div',
                { class: 'gto efc' + (x.q < 0 ? ' mal' : '') },
                h('div', { class: 'm' }, x.q < 0 ? 'Falta anotar efectivo' : 'Te queda en la mano'),
                HER.nt('div', GAS.plata(Math.abs(x.q), x.c)),
                x.c !== MON.c && cl ? HER.nt('small', '≈ ' + GAS.fmt(CON.pasa(Math.abs(x.q), x.c, MON.c))) : null,
                x.en > 0
                  ? h(
                      'div',
                      { class: 'prog', 'aria-hidden': 'true' },
                      h('i', { style: 'width:' + Math.max(0, Math.min(100, (x.q / x.en) * 100)) + '%' }),
                    )
                  : null,
                x.q < 0
                  ? h('p', { class: 'm' }, 'Pagaste más de lo que anotaste. Suma lo que sacaste o cuenta tus billetes.')
                  : al
                    ? h(
                        'p',
                        { class: 'm' },
                        al === 1
                          ? 'A tu ritmo, alcanza para 1 día más.'
                          : 'A tu ritmo, alcanza para ' + al + ' días más.',
                      )
                    : null,
                h(
                  'div',
                  { class: 'links' },
                  HER.btn('Contar mis billetes', () => EFE.cuenta(x), 'ghost sm'),
                ),
              );
            }),
          )
        : '',
      h(
        'div',
        { class: 'dosc' },
        h(
          'div',
          { class: 'box' },
          h('h3', null, 'Movimientos'),
          T.length
            ? h(
                'ul',
                { class: 'efl' },
                ...T.slice(0, 80).map((x) =>
                  h(
                    'li',
                    null,
                    h('i', { 'aria-hidden': 'true' }, x.i),
                    h(
                      'div',
                      null,
                      x.n,
                      HER.nt('small', HER.largo(x.f, { day: 'numeric', month: 'short' }).replace(/\./g, '')),
                    ),
                    HER.nt('span', (x.m > 0 ? '+ ' : '− ') + GAS.plata(Math.abs(x.m), x.cur)),
                    x.id
                      ? h(
                          'button',
                          {
                            class: 'qx',
                            type: 'button',
                            'aria-label': 'Borrar',
                            title: 'Borrar',
                            on: {
                              click: () => {
                                const W = EFE.lee(),
                                  A = JSON.stringify(W);
                                W.L = W.L.filter((y) => y.id !== x.id);
                                if (HER.graba('efectivo', W)) {
                                  pin();
                                  HER.deshacer('Movimiento borrado', () => {
                                    HER.graba('efectivo', JSON.parse(A));
                                    VIS.pinta();
                                  });
                                }
                              },
                            },
                          },
                          '✕',
                        )
                      : h('span'),
                  ),
                ),
              )
            : h(
                'p',
                { class: 'm', style: 'margin:0' },
                'Anota lo que saques del cajero. Al agregar un gasto, marca «Pagado en efectivo» y se irá descontando.',
              ),
        ),
        form,
      ),
    );
  },
};
