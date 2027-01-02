import { ACM } from '../animaciones/copiloto-1';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* ===== 1. Tax-free y devolución de IVA (atlas-taxfree) ===== */
export const TXF = {
  /* reglas oficiales 2026 por país */
  R: [
    {
      c: 'JP',
      m: 5000,
      cur: 'JPY',
      p: 9,
      t: 'Japón',
      r: 'Desde el 1 de noviembre de 2026 pagas con impuesto y te lo devuelven al salir. Mínimo ¥5.000 sin impuesto por tienda y día. Muestra tu pasaporte en el terminal del aeropuerto antes de 90 días desde la compra; en siete aeropuertos también sirve Visit Japan Web.',
      f: 'Aduanas de Japón',
      u: 'https://www.customs.go.jp/kaigairyoko/taxrefund.htm',
    },
    {
      c: 'CN',
      m: 200,
      cur: 'CNY',
      p: 9,
      t: 'China',
      r: 'Mínimo ¥200 RMB por tienda y día. En comercios adheridos puedes pedir «reembolso instantáneo» con tarjeta de garantía y validar en aduana al salir (devolución neta aprox. 9 %).',
      f: 'Ministerio de Comercio de China',
      u: 'https://taxfree.mofcom.gov.cn/',
    },
    {
      c: 'KR',
      m: 15000,
      cur: 'KRW',
      p: 7,
      t: 'Corea del Sur',
      r: 'Mínimo ₩15.000 por boleta con pasaporte. Reembolso inmediato en caja en tiendas adheridas o en quioscos del aeropuerto antes de embarcar.',
      f: 'VISITKOREA',
      u: 'https://english.visitkorea.or.kr/',
    },
    {
      c: 'EU',
      m: 0,
      cur: 'EUR',
      p: 12,
      t: 'Unión Europea',
      r: 'Si vives fuera de la UE puedes pedir la devolución. El mínimo cambia por país: España no tiene, Alemania pide más de €50, Italia más de €70 y Francia más de €100. Valida tus documentos en la aduana antes de salir de la UE y antes de 3 meses desde la compra.',
      f: 'Unión Europea, Your Europe',
      u: 'https://europa.eu/youreurope/citizens/consumers/shopping/vat/index_en.htm',
    },
  ],
  CUR: ['JPY', 'CNY', 'KRW', 'EUR', 'USD', 'GBP', 'CLP'],
  lee() {
    return FZ.lis('taxfree')
      .filter(
        (x) =>
          typeof x.t === 'string' &&
          x.t.trim() &&
          FZ.nu(x.m, 1e9) != null &&
          x.m > 0 &&
          typeof x.cur === 'string' &&
          /^[A-Z]{3}$/.test(x.cur),
      )
      .slice(0, 80)
      .map((x) => ({
        id: x.id,
        c: typeof x.c === 'string' && x.c.length <= 3 ? x.c : 'JP',
        t: FZ.tx(x.t.trim(), 60),
        m: FZ.nu(x.m, 1e9) || 0,
        cur: x.cur,
        p: FZ.nu(x.p, 30) ?? 10,
        f: HER.esF(x.f) ? x.f : FZ.hoy(),
        ok: x.ok ? 1 : 0,
      }));
  },
  gr(L) {
    return FZ.gr('taxfree', L);
  },
  aviso(X) {
    const P = TXF.lee().filter((x) => !x.ok);
    if (!P.length) return [];
    const hoy = FZ.hoy(),
      fin = X && X.fin ? X.fin : '';
    const d = fin ? FZ.entre(hoy, fin) : 99;
    const vue = HER.lee('reservas').L.some(
      (r) => r.k === 'vuelo' && HER.esF(r.f) && FZ.entre(hoy, r.f) >= 0 && FZ.entre(hoy, r.f) <= 1,
    );
    if (!(vue || (d >= 0 && d <= 1))) return [];
    return [
      {
        k: 'txf',
        i: '🧾',
        u: d === 0 || vue,
        h: Date.now(),
        n: [h('span', null, 'Tienes boletas tax-free por cobrar antes de volar'), HER.nt('b', ' (' + P.length + ')')],
        b: ['Abrir', () => TXF.abre()],
        go: () => TXF.abre(),
      },
    ];
  },
  abre() {
    const li = h('div', { class: 'fzl' }),
      sum = h('div'),
      selC = h('select', null, ...TXF.R.map((r) => h('option', { value: r.c }, r.t))),
      inpT = FZ.txt(60, 'Ej.: Uniqlo, farmacia, electrónica'),
      inpM = h('input', { type: 'number', min: '1', step: 'any', placeholder: '15000' }),
      selCur = h('select', null, ...TXF.CUR.map((c) => h('option', { value: c, 'data-nt': true }, c))),
      inpP = h('input', { type: 'number', min: '1', max: '27', step: '0.5', value: '9' }),
      btnG = h('button', { class: 'btn', type: 'submit' }, 'Guardar boleta');
    selC.addEventListener('change', () => {
      const r = TXF.R.find((x) => x.c === selC.value);
      if (r) {
        selCur.value = r.cur;
        inpP.value = String(r.p);
      }
    });
    const pin = () => {
      const L = TXF.lee(),
        pen = L.filter((x) => !x.ok),
        tot = {};
      pen.forEach((x) => {
        tot[x.cur] = (tot[x.cur] || 0) + x.m * (x.p / 100);
      });
      const entries = Object.entries(tot);
      sum.replaceChildren(
        entries.length
          ? h(
              'div',
              { class: 'ac-grid' },
              ...entries.map(([cur, val]) =>
                h(
                  'div',
                  { class: 'ac-card' },
                  h('small', null, 'Reembolso estimado'),
                  HER.nt('b', FZ.n(val, 2) + ' ' + cur),
                ),
              ),
            )
          : h('p', { class: 'm' }, 'Todavía no registras boletas pendientes de devolución.'),
      );
      li.replaceChildren(
        ...(L.length
          ? L.map((x) => {
              const est = x.m * (x.p / 100),
                row = h('div', { class: 'fzi' + (x.ok ? ' he' : '') });
              const cb = h('input', {
                type: 'checkbox',
                checked: x.ok ? '' : null,
                'aria-label': 'Cobrada',
                on: {
                  change: (e) => {
                    const M = TXF.lee(),
                      it = M.find((y) => y.id === x.id);
                    if (!it) return;
                    it.ok = e.target.checked ? 1 : 0;
                    TXF.gr(M);
                    ACM.hecho(row, it.ok);
                    pin();
                  },
                },
              });
              row.append(
                cb,
                HER.nt('i', '🧾'),
                h(
                  'div',
                  null,
                  HER.nt('b', x.t),
                  HER.nt('small', FZ.n(x.m, 2) + ' ' + x.cur + ' · ' + x.p + ' % ≈ ' + FZ.n(est, 2) + ' ' + x.cur),
                ),
                FZ.quita(() => {
                  ACM.borra(row, () => {
                    const prev = TXF.lee();
                    TXF.gr(prev.filter((y) => y.id !== x.id));
                    pin();
                    HER.deshacer('Boleta borrada', () => {
                      TXF.gr(prev);
                      pin();
                    });
                  });
                }),
              );
              return row;
            })
          : []),
      );
    };
    const reglas = h(
      'div',
      null,
      h('h4', { class: 'fzq' }, 'Reglas 2026 por país'),
      ...TXF.R.map((r) =>
        ACM.det(
          [h('span', null, r.t), HER.nt('span', ' · ' + r.cur)],
          [h('p', { class: 'm' }, r.r), PSD.fuente(r.f, r.u)],
        ),
      ),
    );
    DZ.dia(
      'Tax-free y devolución de IVA',
      h(
        'p',
        { class: 'm' },
        'Anota tus boletas con devolución de impuestos y revisa las reglas vigentes antes de llegar al aeropuerto.',
      ),
      sum,
      FZ.form(
        () => {
          const t = inpT.value.trim(),
            m = parseFloat(inpM.value),
            p = parseFloat(inpP.value);
          if (!t) {
            inpT.focus();
            toast('Escribe la tienda o compra');
            return;
          }
          if (!(m > 0 && isFinite(m))) {
            inpM.focus();
            toast('Escribe un monto válido');
            return;
          }
          const L = TXF.lee();
          L.unshift({
            id: HER.id(),
            c: selC.value,
            t,
            m,
            cur: selCur.value,
            p: isFinite(p) && p > 0 && p <= 30 ? p : 10,
            f: FZ.hoy(),
            ok: 0,
          });
          if (TXF.gr(L)) {
            inpT.value = '';
            inpM.value = '';
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('País o zona', selC),
        FZ.campo('Tienda o compra', inpT),
        FZ.campo('Monto total', inpM),
        FZ.campo('Moneda', selCur),
        FZ.campo('Devolución estimada (%)', inpP),
        h('div', { class: 'fzw' }, btnG),
      ),
      li,
      reglas,
      FZ.nota('Lleva pasaporte físico y los productos sin abrir o sin usar según pida cada aduana.'),
    );
    pin();
  },
};
