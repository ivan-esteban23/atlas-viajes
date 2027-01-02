import { toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { HAL } from './encontrar-destino';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { RSV } from './reservas';
import { REV } from './revision';
import { mas1 } from './utiles';
import { VIS } from './vistas';

/* ===== cinco funciones más: pagos y plazos, horario del día, peso de la maleta, remedios y códigos QR ===== */

/* --- pagos y plazos: qué falta pagar y hasta cuándo se puede cancelar gratis --- */
export const PAG = {
  K: { pago: ['Pago pendiente', '💳'], cancela: ['Cancelar gratis', '↩️'], otro: ['Otro plazo', '📌'] },
  CAT: {
    vuelo: 'Vuelos',
    hotel: 'Alojamiento',
    tren: 'Transporte',
    auto: 'Transporte',
    tour: 'Entradas y tours',
    comida: 'Comida',
  },
  f: null,
  lee: () => HER.lee('pagos'),
  ord: (a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : 0),
  faltan: (f) => Math.round(((HER.fecha(f) as any) - (HER.fecha(HER.iso(new Date())) as any)) / 864e5),
  cuando(f) {
    const n = PAG.faltan(f);
    return n === 0
      ? 'Vence hoy'
      : n === 1
        ? 'Vence mañana'
        : n > 1
          ? 'Vence en ' + n + ' días'
          : n === -1
            ? 'Venció ayer'
            : 'Venció hace ' + -n + ' días';
  },
  /* un pago sigue pendiente aunque haya vencido; los demás plazos ya no sirven */
  vivo: (x) => !x.ok && (x.k === 'pago' || PAG.faltan(x.f) >= 0),
  cerca: (n) =>
    PAG.lee()
      .L.filter((x) => PAG.vivo(x) && PAG.faltan(x.f) <= n)
      .sort(PAG.ord),
  cambia(f, m?) {
    const V = PAG.lee(),
      A = JSON.stringify(V);
    f(V);
    if (!HER.graba('pagos', V)) return false;
    VIS.pinta();
    if (m)
      HER.deshacer(m, () => {
        HER.graba('pagos', JSON.parse(A));
        VIS.pinta();
      });
    return true;
  },
  hecho(x) {
    if (
      !PAG.cambia(
        (V) => {
          const y = V.L.find((y) => y.id === x.id);
          if (y) y.ok = 1;
        },
        x.p ? '' : 'Marcado como listo',
      ) ||
      !x.p
    )
      return;
    const r = HER.lee('reservas').L.find((r) => r.id === x.r),
      c = (r && r.c) || PLAN.order[0] || S.c,
      d = HAL.dia(
        'Pago hecho',
        HER.nt('p', x.t + ' · ' + GAS.plata(x.p.m, x.p.cur)),
        h('p', { class: 'm' }, '¿Lo sumamos a tus gastos? Si ya lo anotaste, elige que no.'),
        h(
          'div',
          { class: 'links' },
          HER.btn('Sumar a Gastos', () => {
            const g = GAS.arma(x.p.m, x.p.cur) || x.p,
              Y = HER.lee('gastos');
            Y.L.push({
              id: HER.id(),
              f: HER.iso(new Date()),
              c,
              cat: (r && PAG.CAT[r.k]) || 'Otros gastos',
              t: x.t,
              ...g,
            });
            d.close();
            if (HER.graba('gastos', Y)) toast('Gasto agregado');
          }),
          HER.btn('No, ya está', () => d.close(), 'ghost'),
        ),
      );
  },
  fila(x, pin) {
    const n = PAG.faltan(x.f),
      r = HER.lee('reservas').L.find((r) => r.id === x.r);
    return h(
      'li',
      { class: 'pzl' + (PAG.vivo(x) ? (n < 0 || n <= 2 ? ' mal' : n <= 7 ? ' ojo' : '') : ' ya'), 'data-id': x.id },
      h('i', { 'aria-hidden': 'true' }, PAG.K[x.k][1]),
      h(
        'div',
        null,
        HER.nt('b', x.t),
        h(
          'small',
          null,
          h('span', null, PAG.K[x.k][0]),
          HER.nt(
            'span',
            ' · ' + HER.largo(x.f, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''),
          ),
        ),
        r && r.t !== x.t ? HER.nt('small', RSV.K[r.k][1] + ' ' + r.t) : null,
        x.n ? HER.nt('small', x.n) : null,
      ),
      h(
        'div',
        { class: 'pzm' },
        x.p ? HER.nt('strong', GAS.plata(x.p.m, x.p.cur)) : null,
        h('em', null, x.ok ? (x.k === 'pago' ? 'Pagado' : 'Listo') : PAG.cuando(x.f)),
      ),
      h(
        'div',
        { class: 'links' },
        x.ok
          ? HER.btn(
              'Volver a pendiente',
              () =>
                PAG.cambia((V) => {
                  V.L.find((y) => y.id === x.id).ok = 0;
                }),
              'ghost sm',
            )
          : PAG.vivo(x)
            ? HER.btn(x.k === 'pago' ? 'Ya pagué' : 'Listo', () => PAG.hecho(x), n <= 7 ? 'sm' : 'ghost sm')
            : null,
        h(
          'button',
          {
            class: 'qx',
            type: 'button',
            'aria-label': 'Editar',
            title: 'Editar',
            on: {
              click: () => {
                PAG.f = { ...x, m: x.p ? String(x.p.m) : '', cur: x.p ? x.p.cur : '' };
                pin();
                const e = $('pgF');
                if (e) HER.borde(e);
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
              click: () =>
                PAG.cambia((V) => {
                  V.L = V.L.filter((y) => y.id !== x.id);
                }, 'Plazo borrado'),
            },
          },
          '✕',
        ),
      ),
    );
  },
  forma(q, pin) {
    const F = (PAG.f = PAG.f || { k: 'pago', t: '', f: '', m: '', cur: '', r: '', n: '' }),
      R = HER.lee('reservas').L.slice().sort(RSV.ord),
      re = R.find((r) => r.id === F.r),
      I = (k, a) =>
        h('input', {
          type: 'text',
          autocomplete: 'off',
          value: F[k] || null,
          ...a,
          on: { input: (e) => (F[k] = e.target.value) },
        }),
      er = h('div', { class: 'err', role: 'alert' }),
      lo = q.C[0] && q.D[q.C[0]].meta.cur[0],
      M = [...new Set([MON.c, lo, 'USD', 'EUR', F.cur].filter(Boolean))],
      cu = h(
        'select',
        { on: { change: (e) => (F.cur = e.target.value) } },
        ...M.map((x) => h('option', { value: x }, x)),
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
        ...Object.entries(PAG.K).map(([v, x]) => h('option', { value: v }, x[0])),
      ),
      s = h(
        'select',
        {
          on: {
            change: (e) => {
              const o = re;
              F.r = e.target.value;
              const y = R.find((r) => r.id === F.r);
              if (y && (!F.t.trim() || (o && F.t === o.t))) F.t = y.t;
              pin();
            },
          },
        },
        h('option', { value: '' }, 'Sin reserva'),
        ...R.map((r) => h('option', { value: r.id, 'data-nt': true }, r.t + ' · ' + REV.fecha(r.f))),
      );
    cu.value = F.cur = F.cur || MON.c;
    k.value = F.k;
    s.value = re ? F.r : '';
    return h(
      'form',
      {
        class: 'box',
        id: 'pgF',
        style: 'scroll-margin-top:90px',
        on: {
          submit: (e) => {
            e.preventDefault();
            if (!F.t.trim()) {
              er.textContent = 'Escribe a qué corresponde.';
              return;
            }
            if (!HER.esF(F.f)) {
              er.textContent = 'Elige una fecha.';
              return;
            }
            let p = null;
            if (F.k !== 'cancela' && String(F.m).trim()) {
              const n = GAS.num(F.m);
              p = n > 0 ? GAS.arma(n, cu.value) : null;
              if (!p) {
                er.textContent = 'Ese monto no se entiende. Escribe solo el número.';
                return;
              }
            }
            const o = { k: F.k, t: F.t.trim().slice(0, 80), f: F.f, p, r: re ? F.r : '', n: F.n.trim().slice(0, 200) },
              id = F.id;
            PAG.f = null;
            if (
              PAG.cambia((V) => {
                const y = V.L.find((y) => y.id === id);
                y ? Object.assign(y, o) : V.L.push({ id: 'g' + HER.id(), ok: 0, ...o });
              })
            )
              toast('Plazo guardado');
          },
        },
      },
      h('h3', null, F.id ? 'Editar plazo' : 'Agregar un plazo'),
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'field' }, 'Tipo', k),
        R.length ? h('label', { class: 'field' }, 'De qué reserva (opcional)', s) : null,
        h(
          'label',
          { class: 'field anc' },
          'Nombre',
          I('t', { maxlength: '80', placeholder: 'Ej.: saldo del hotel, segunda cuota' }),
        ),
        h(
          'label',
          { class: 'field' },
          F.k === 'cancela' ? 'Último día para cancelar' : 'Fecha límite',
          I('f', { type: 'date' }),
        ),
        F.k === 'cancela'
          ? null
          : h('label', { class: 'field' }, 'Monto (opcional)', I('m', { inputmode: 'decimal', placeholder: '0' })),
        F.k === 'cancela' ? null : h('label', { class: 'field' }, 'Moneda', cu),
        h('label', { class: 'field anc' }, 'Nota (opcional)', I('n', { maxlength: '200' })),
      ),
      re
        ? h(
            'div',
            { class: 'chips', role: 'group', 'aria-label': 'Días antes de la reserva' },
            ...[1, 2, 3, 7, 14, 30].map((n) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  'aria-pressed': F.f === mas1(re.f, -n),
                  on: {
                    click: () => {
                      F.f = mas1(re.f, -n);
                      pin();
                    },
                  },
                },
                n === 1 ? '1 día antes' : n + ' días antes',
              ),
            ),
          )
        : null,
      F.k === 'cancela'
        ? h('p', { class: 'nota2' }, 'La hora límite suele ser la del hotel, no la de tu casa. Deja un día de margen.')
        : null,
      er,
      h(
        'div',
        { class: 'links' },
        h('button', { class: 'btn', type: 'submit' }, F.id ? 'Guardar cambios' : 'Agregar'),
        F.id
          ? HER.btn(
              'Cancelar',
              () => {
                PAG.f = null;
                pin();
              },
              'ghost',
            )
          : null,
      ),
    );
  },
  pinta(b, q) {
    const pin = () => PAG.pinta(b, q),
      L = PAG.lee().L.slice().sort(PAG.ord),
      A = L.filter(PAG.vivo),
      Z = L.filter((x) => !PAG.vivo(x)).reverse(),
      P = A.filter((x) => x.p),
      tot = P.reduce((s, x) => s + GAS.val(x.p), 0),
      mes = P.filter((x) => PAG.faltan(x.f) <= 30).reduce((s, x) => s + GAS.val(x.p), 0);
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Pagos y plazos'),
          h(
            'p',
            { class: 'm' },
            'Lo que falta pagar y hasta cuándo puedes cancelar gratis. Te avisa en Hoy y en Revisión.',
          ),
        ),
        A.length
          ? HER.btn(
              'Agregar al calendario',
              () => {
                const R = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Atlas de Viajes//ES', 'CALSCALE:GREGORIAN'],
                  esc = (s) =>
                    String(s)
                      .replace(/[\\;,]/g, '\\$&')
                      .replace(/\n/g, '\\n');
                PAG.ics(R, esc, new Date().toISOString().replace(/[-:]|\.\d+/g, ''));
                R.push('END:VCALENDAR', '');
                VJ.bajar('atlas-pagos.ics', R.join('\r\n'), 'text/calendar').catch(() => toast('No se pudo guardar'));
              },
              'ghost',
            )
          : null,
      ),
      tot
        ? h(
            'div',
            { class: 'efs' },
            h(
              'div',
              { class: 'gto efc' },
              h('div', { class: 'm' }, 'Te falta pagar'),
              HER.nt('div', GAS.fmt(tot)),
              mes && mes !== tot
                ? h('small', null, h('span', null, 'En los próximos 30 días:'), HER.nt('span', ' ' + GAS.fmt(mes)))
                : null,
            ),
          )
        : '',
      h(
        'div',
        { class: 'dosc' },
        h(
          'div',
          { class: 'box' },
          h('h3', null, 'Pendientes'),
          A.length
            ? h('ul', { class: 'pzs' }, ...A.map((x) => PAG.fila(x, pin)))
            : h(
                'p',
                { class: 'm', style: 'margin:0' },
                Z.length
                  ? 'No te queda nada pendiente.'
                  : 'Anota el saldo de un hotel, la segunda cuota del vuelo o el último día para cancelar sin costo.',
              ),
          Z.length
            ? h(
                'details',
                { class: 'pasd' },
                h('summary', null, 'Listos y vencidos'),
                h('ul', { class: 'pzs' }, ...Z.slice(0, 60).map((x) => PAG.fila(x, pin))),
              )
            : null,
        ),
        PAG.forma(q, pin),
      ),
    );
  },
  /* todo el día, con aviso a las 10 de la mañana del día anterior */
  ics(R, esc, sello) {
    PAG.lee()
      .L.filter(PAG.vivo)
      .filter((x) => PAG.faltan(x.f) >= 0)
      .forEach((x) => {
        const t = PAG.K[x.k][1] + ' ' + IDM.t(PAG.K[x.k][0]) + ': ' + x.t;
        R.push(
          'BEGIN:VEVENT',
          'UID:' + esc(x.id) + '-plazo@atlas-de-viajes',
          'DTSTAMP:' + sello,
          'SEQUENCE:' + Math.floor(Date.now() / 6e4 - 29e6),
          'DTSTART;VALUE=DATE:' + x.f.replace(/-/g, ''),
          'DTEND;VALUE=DATE:' + mas1(x.f, 1).replace(/-/g, ''),
          'SUMMARY:' + esc(t),
          'DESCRIPTION:' + esc([x.p && GAS.plata(x.p.m, x.p.cur), x.n].filter(Boolean).join('\n')),
          'TRANSP:TRANSPARENT',
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          'TRIGGER:-PT14H',
          'DESCRIPTION:' + esc(t),
          'END:VALARM',
          'END:VEVENT',
        );
      });
  },
  rev(D_, ok, ir, nt) {
    const L = PAG.cerca(7),
      P = L.filter((x) => x.k === 'pago'),
      C = L.filter((x) => x.k !== 'pago'),
      tx = (X) =>
        nt(
          X.slice(0, 4)
            .map((x) => x.t + ' (' + REV.fecha(x.f) + ')')
            .join(' · ') + (X.length > 4 ? '…' : ''),
        ),
      id = (X) => X.map((x) => x.id + x.f).join();
    if (P.length) D_('pago:' + id(P), 'mal', '💳', 'Pagos que vencen pronto', tx(P), ir('pagos', 'Ver pagos'));
    else if (PAG.lee().L.length) ok('💳', 'Sin pagos urgentes');
    if (C.length)
      D_('plazo:' + id(C), 'ojo', '⏳', 'Plazos que terminan esta semana', tx(C), ir('pagos', 'Ver plazos'));
  },
  hoy() {
    const L = PAG.cerca(7);
    return L.length
      ? h(
          'div',
          { class: 'box pzh' },
          h('h3', null, 'Plazos cercanos'),
          h(
            'ul',
            { class: 'fel' },
            ...L.slice(0, 4).map((x) =>
              h(
                'li',
                null,
                h('span', { 'aria-hidden': 'true', 'data-nt': true }, PAG.K[x.k][1]),
                h('span', null, HER.nt('b', x.t), h('small', null, PAG.cuando(x.f))),
              ),
            ),
          ),
          h(
            'div',
            { class: 'links' },
            HER.btn('Ver pagos y plazos', () => VIS.ver('pagos'), 'ghost sm'),
          ),
        )
      : null;
  },
  deReserva(x) {
    PAG.f = { k: 'cancela', t: x.t, f: '', m: '', cur: '', r: x.id, n: '' };
    VIS.ver('pagos');
    setTimeout(() => {
      const e = $('pgF');
      if (e) HER.borde(e);
    }, 400);
  },
};
