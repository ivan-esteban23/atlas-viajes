import { ANI } from '../animaciones/nuevas';
import { MAN, byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { AGE } from './agenda';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { NUB } from './nube';
import { PAG } from './pagos-y-plazos';
import { PEG } from './pegar-reserva';
import { VIS } from './vistas';

/* ===== reservas: vuelos, hoteles y entradas, con su código a mano ===== */
export const RSV = {
  K: {
    vuelo: ['Vuelo', '✈'],
    hotel: ['Alojamiento', '🛏'],
    tren: ['Tren o bus', '🚆'],
    auto: ['Auto', '🚗'],
    tour: ['Tour o entrada', '🎟'],
    comida: ['Restaurante', '🍽'],
    otro: ['Otra reserva', '📌'],
  },
  f: null,
  ed: null,
  nue: null,
  ord: (a, b) => (a.f + (a.h || '99') < b.f + (b.h || '99') ? -1 : 1),
  /* noches del viaje que ninguna reserva de alojamiento cubre */
  noches(V, q) {
    const Q = HER.dias(q);
    if (!Q.length || !Q[0].f) return null;
    const H = V.L.filter((x) => x.k === 'hotel');
    return Q.slice(0, -1).filter(
      (x) => !H.some((y) => y.f <= x.f && x.f < (y.f2 || HER.iso(new Date(+HER.fecha(y.f) + 36 * 36e5)))),
    );
  },
  copia(t) {
    const ok = () => toast('Código copiado');
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, () => toast('No se pudo copiar'));
    else toast('No se pudo copiar');
  },
  carta(x, V, pin) {
    const [t, i] = RSV.K[x.k],
      D_ = (s) => HER.nt('b', HER.largo(s, { day: 'numeric', month: 'short', weekday: 'short' }).replace(/\./g, '')),
      pas = (x.f2 || x.f) < HER.iso(new Date());
    const e = h(
      'article',
      { class: 'pase' + (pas ? ' pasa' : ''), 'data-id': x.id },
      h(
        'div',
        { class: 'pa1' },
        h(
          'div',
          { class: 'pat' },
          h('i', { 'aria-hidden': 'true' }, i),
          h('span', null, t),
          x.c ? h('span', null, byCode[x.c].name) : null,
        ),
        HER.nt('h4', x.t),
        h(
          'div',
          { class: 'paf' },
          h('div', null, h('small', null, x.k === 'hotel' ? 'Ingreso' : 'Fecha'), D_(x.f)),
          x.f2 ? h('div', null, h('small', null, x.k === 'hotel' ? 'Salida' : 'Llegada o vuelta'), D_(x.f2)) : null,
          x.h ? h('div', null, h('small', null, 'Hora'), HER.nt('b', x.h)) : null,
        ),
        x.dir
          ? h(
              'p',
              null,
              HER.nt('span', x.dir + ' · '),
              h(
                'a',
                {
                  class: 'lnk',
                  href: maps(x.dir + (x.c ? ', ' + (IDM.es[x.c] || byCode[x.c].name) : '')),
                  target: '_blank',
                  rel: 'noopener',
                },
                'Google Maps',
              ),
            )
          : null,
        x.m ? HER.nt('p', GAS.plata(x.m, x.cur || MON.c)) : null,
        x.u
          ? h('p', null, h('a', { class: 'lnk', href: x.u, target: '_blank', rel: 'noopener' }, 'Abrir el enlace'))
          : null,
        x.nota ? HER.nt('p', x.nota) : null,
      ),
      h(
        'div',
        { class: 'pa2' },
        x.cod
          ? h(
              'button',
              {
                type: 'button',
                class: 'cod',
                'aria-label': 'Copiar código',
                title: 'Copiar código',
                on: { click: () => RSV.copia(x.cod) },
              },
              h('small', null, 'Código'),
              HER.nt('b', x.cod),
            )
          : h('span', { class: 'm' }, 'Sin código'),
        h(
          'div',
          null,
          h(
            'button',
            {
              class: 'qx',
              type: 'button',
              'aria-label': 'Agregar un plazo',
              title: 'Agregar un plazo',
              on: { click: () => PAG.deReserva(x) },
            },
            '⏳',
          ),
          h(
            'button',
            {
              class: 'qx',
              type: 'button',
              'aria-label': 'Editar reserva',
              title: 'Editar reserva',
              on: {
                click: () => {
                  RSV.f = { ...x };
                  pin();
                  HER.borde($('rForm'));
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
              'aria-label': 'Borrar reserva',
              title: 'Borrar reserva',
              on: {
                click: async () => {
                  await ANI.corta(e);
                  const W = HER.lee('reservas'),
                    a = JSON.stringify(W);
                  W.L = W.L.filter((y) => y.id !== x.id);
                  HER.graba('reservas', W);
                  VIS.pinta();
                  HER.deshacer('Reserva borrada', () => {
                    HER.graba('reservas', JSON.parse(a));
                    VIS.pinta();
                  });
                },
              },
            },
            '✕',
          ),
        ),
      ),
    );
    return e;
  },
  forma(V, q, pin) {
    const F = (RSV.f = RSV.f || {
        k: 'vuelo',
        t: '',
        f: HER.esF(PLAN.ini) ? PLAN.ini : HER.iso(new Date()),
        h: '',
        f2: '',
        cod: '',
        nota: '',
        c: q.C[0] || '',
        dir: '',
        u: '',
        m: '',
        cur: MON.c,
      }),
      err = h('div', { class: 'err', role: 'alert' }),
      I = (k, a) =>
        h('input', {
          type: 'text',
          autocomplete: 'off',
          value: F[k] || null,
          ...a,
          on: { input: (e) => (F[k] = e.target.value) },
        }),
      s2 = h('span', null, F.k === 'hotel' ? 'Salida' : 'Llegada o vuelta (opcional)'),
      k = h(
        'select',
        {
          on: {
            change: (e) => {
              F.k = e.target.value;
              s2.textContent = F.k === 'hotel' ? 'Salida' : 'Llegada o vuelta (opcional)';
            },
          },
        },
        ...Object.entries(RSV.K).map(([v, x]) => h('option', { value: v }, x[0])),
      ),
      c = h(
        'select',
        { on: { change: (e) => (F.c = e.target.value) } },
        h('option', { value: '' }, 'Sin país'),
        ...(q.C.length
          ? [
              h(
                'optgroup',
                { label: 'Tu plan' },
                ...q.C.map((x) => h('option', { value: x, 'data-nt': true }, IDM.nom(x))),
              ),
            ]
          : []),
        h(
          'optgroup',
          { label: 'Todos los países' },
          ...MAN.filter((m) => !q.C.includes(m.code))
            .sort((x, y) => IDM.ord(x, y))
            .map((m) => h('option', { value: m.code, 'data-nt': true }, IDM.nom(m.code))),
        ),
      );
    k.value = F.k;
    c.value = F.c;
    const T = [...new Set([F.cur, MON.c, 'CLP', 'USD', 'EUR'].filter(Boolean))],
      mo = h(
        'select',
        { on: { change: (e) => (F.cur = e.target.value) } },
        ...T.concat(
          [...new Set([...Object.keys(S.rates), ...Object.keys(MON.B)])].filter((x) => !T.includes(x)).sort(),
        ).map((x) => h('option', { value: x, 'data-nt': true }, x)),
      );
    mo.value = F.cur = F.cur || MON.c;
    return h(
      'form',
      {
        class: 'box',
        id: 'rForm',
        style: 'scroll-margin-top:90px',
        on: {
          submit: (e) => {
            e.preventDefault();
            if (!F.t.trim()) {
              err.textContent = 'Escribe un nombre para la reserva.';
              return;
            }
            if (!HER.esF(F.f)) {
              err.textContent = 'Elige una fecha.';
              return;
            }
            if (F.f2 && F.f2 < F.f) {
              err.textContent = 'La segunda fecha no puede ser anterior a la primera.';
              return;
            }
            const u = (F.u || '').trim(),
              m = typeof F.m === 'number' ? F.m : String(F.m || '').trim() ? GAS.num(F.m) : 0;
            if (!(m >= 0)) {
              err.textContent = 'Ese monto no se entiende. Escribe solo el número.';
              return;
            }
            if (u && !/^https:\/\/[^\s]+$/.test(u)) {
              err.textContent = 'El enlace debe empezar con https://';
              return;
            }
            const cur = String(F.cur || MON.c).toUpperCase(),
              x = {
                id: F.id || 'r' + HER.id(),
                k: F.k,
                t: F.t.trim(),
                f: F.f,
                h: AGE.RE.test(F.h) ? F.h : '',
                f2: HER.esF(F.f2) ? F.f2 : '',
                cod: F.cod.trim(),
                nota: F.nota.trim(),
                c: F.c,
                dir: (F.dir || '').trim().slice(0, 120),
                u: u.slice(0, 300),
                m: m > 0 ? m : undefined,
                cur: m > 0 && /^[A-Z]{3}$/.test(cur) ? cur : m > 0 ? MON.c : undefined,
              };
            V.L = V.L.filter((y) => y.id !== x.id).concat(x);
            if (!HER.graba('reservas', V)) return;
            RSV.nue = x.id;
            RSV.f = null;
            pin();
            toast('Reserva guardada');
          },
        },
      },
      h('h3', null, F.id ? 'Editar reserva' : 'Agregar una reserva'),
      F.id
        ? null
        : h(
            'div',
            { class: 'links', style: 'margin:0 0 14px' },
            HER.btn('📋 Pegar desde un correo', () => PEG.abre(), 'ghost sm'),
          ),
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'field' }, 'Tipo', k),
        h(
          'label',
          { class: 'field' },
          'Nombre',
          I('t', { maxlength: '80', placeholder: 'Ej.: LA 706 a Madrid, Hotel Sol' }),
        ),
        h('label', { class: 'field' }, 'Fecha', I('f', { type: 'date' })),
        h('label', { class: 'field' }, 'Hora', I('h', { type: 'time' })),
        h('label', { class: 'field' }, s2, I('f2', { type: 'date' })),
        h('label', { class: 'field' }, 'Código', I('cod', { maxlength: '40' })),
        h('label', { class: 'field' }, 'País', c),
        h(
          'label',
          { class: 'field' },
          'Dirección (opcional)',
          I('dir', { maxlength: '120', placeholder: 'Ej.: calle Mayor 12' }),
        ),
        h('label', { class: 'field' }, 'Enlace (opcional)', I('u', { maxlength: '300', placeholder: 'https://' })),
        h('label', { class: 'field' }, 'Monto (opcional)', I('m', { inputmode: 'decimal' })),
        h('label', { class: 'field' }, 'Moneda', mo),
        h(
          'label',
          { class: 'field' },
          'Nota (opcional)',
          I('nota', { maxlength: '200', placeholder: 'Ej.: terminal 4, desayuno incluido' }),
        ),
      ),
      err,
      h(
        'div',
        { class: 'links' },
        h('button', { class: 'btn', type: 'submit' }, F.id ? 'Guardar cambios' : 'Guardar reserva'),
        F.id
          ? HER.btn(
              'Cancelar',
              () => {
                RSV.f = null;
                pin();
              },
              'ghost',
            )
          : null,
      ),
    );
  },
  pinta(b, q) {
    const V = HER.lee('reservas'),
      pin = () => RSV.pinta(b, q),
      hoy = HER.iso(new Date()),
      L = [...V.L].sort(RSV.ord),
      A = L.filter((x) => (x.f2 || x.f) >= hoy),
      Z = L.filter((x) => (x.f2 || x.f) < hoy).reverse(),
      N = RSV.noches(V, q),
      Q = HER.dias(q),
      fin = (Q.length && Q[Q.length - 1].f) || (L.length ? L[L.length - 1].f2 || L[L.length - 1].f : hoy),
      lim = (() => {
        const f = HER.fecha(fin);
        return HER.iso(new Date(f.getFullYear(), f.getMonth() + 6, f.getDate()));
      })();
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Reservas'),
          h(
            'p',
            { class: 'm' },
            NUB.on()
              ? 'Tus vuelos, hoteles y entradas con su código. Se guardan cifrados entre tus equipos y también aparecen en tu calendario.'
              : 'Tus vuelos, hoteles y entradas con su código. Se guardan solo en este navegador y también aparecen en tu calendario.',
          ),
        ),
        h(
          'label',
          { class: 'field' },
          'Tu pasaporte vence el',
          h('input', {
            type: 'date',
            value: V.pas || null,
            on: {
              change: (e) => {
                V.pas = HER.esF(e.target.value) ? e.target.value : '';
                if (HER.graba('reservas', V)) pin();
              },
            },
          }),
        ),
      ),
      V.pas
        ? h(
            'p',
            { class: 'avi1 ' + (V.pas < lim ? 'mal' : 'bien'), role: 'status' },
            V.pas < fin
              ? 'Tu pasaporte vence antes de que termine el viaje: renuévalo.'
              : V.pas < lim
                ? 'Tu pasaporte vence menos de 6 meses después del viaje. Varios países no dejan entrar así: revísalo.'
                : 'Tu pasaporte sirve: vence más de 6 meses después del viaje.',
          )
        : '',
      N && V.L.some((x) => x.k === 'hotel')
        ? h(
            'p',
            { class: 'avi1 ' + (N.length ? 'mal' : 'bien') },
            N.length
              ? h(
                  'span',
                  null,
                  N.length === 1
                    ? 'Falta alojamiento para 1 noche:'
                    : 'Falta alojamiento para ' + N.length + ' noches:',
                )
              : h('span', null, 'Todas las noches del viaje tienen alojamiento.'),
            N.length
              ? HER.nt(
                  'b',
                  ' ' +
                    N.slice(0, 4)
                      .map((x) => HER.largo(x.f, { day: 'numeric', month: 'long' }))
                      .join(', ') +
                    (N.length > 4 ? '…' : ''),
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
          L.length
            ? ''
            : h(
                'div',
                { class: 'box' },
                h(
                  'p',
                  { class: 'm', style: 'margin:0' },
                  'Aquí verás cada reserva como una tarjeta de embarque, en orden de fecha.',
                ),
              ),
          h('div', { class: 'pases' }, ...A.map((x) => RSV.carta(x, V, pin))),
          Z.length
            ? h(
                'details',
                { class: 'pasd' },
                h('summary', null, 'Ya pasaron'),
                h('div', { class: 'pases' }, ...Z.map((x) => RSV.carta(x, V, pin))),
              )
            : '',
        ),
        RSV.forma(V, q, pin),
      ),
    );
    ANI.pases(b, RSV.nue);
    RSV.nue = null;
  },
  dia: (f) =>
    HER.lee('reservas')
      .L.filter((x) => x.f === f || x.f2 === f)
      .sort(RSV.ord),
  enDia(f) {
    const L = RSV.dia(f);
    return L.length
      ? h(
          'ul',
          { class: 'rdi' },
          ...L.map((x) =>
            h(
              'li',
              null,
              h(
                'span',
                { class: 'lh2' },
                h('i', { 'aria-hidden': 'true' }, RSV.K[x.k][1]),
                x.h && x.f === f ? HER.nt('b', x.h) : null,
                HER.nt('span', x.t),
                x.k === 'hotel' ? h('small', null, x.f2 === f ? 'Salida' : 'Ingreso') : null,
              ),
            ),
          ),
        )
      : '';
  },
  ics(R, esc, sello) {
    const mas = (f) => {
        const d = HER.fecha(f);
        return HER.iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
      },
      n = (s) => s.replace(/-/g, '');
    HER.lee('reservas').L.forEach((x) => {
      const h1 = x.h && x.h.replace(':', '') + '00',
        fin = x.k === 'hotel' && x.f2 ? x.f2 : mas(x.f);
      R.push(
        'BEGIN:VEVENT',
        'UID:' + esc(x.id) + '-reserva@atlas-de-viajes',
        'DTSTAMP:' + sello,
        'SEQUENCE:' + Math.floor(Date.now() / 6e4 - 29e6),
        ...(h1 && x.k !== 'hotel'
          ? ['DTSTART:' + n(x.f) + 'T' + h1, 'DURATION:PT1H']
          : ['DTSTART;VALUE=DATE:' + n(x.f), 'DTEND;VALUE=DATE:' + n(fin)]),
        'SUMMARY:' + esc(IDM.t(RSV.K[x.k][0]) + ': ' + x.t),
        'DESCRIPTION:' + esc([x.cod && IDM.t('Código') + ': ' + x.cod, x.nota].filter(Boolean).join('\n')),
        'TRANSP:TRANSPARENT',
        'END:VEVENT',
      );
    });
  },
};
