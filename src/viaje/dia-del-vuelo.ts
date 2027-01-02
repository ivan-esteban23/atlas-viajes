import { ANI } from '../animaciones/nuevas';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { PLAN } from '../nucleo/plan';
import { AGE } from './agenda';
import { CAB } from './cabina';
import { ESC } from './escala-larga';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { RSV } from './reservas';
import { REV } from './revision';

/* --- día del vuelo: desde la hora de salida hacia atrás, a qué hora hacer cada cosa --- */
export const VLO: any = {
  id: '',
  iv: 0,
  C: [
    ['pas', 'Pasaporte o carnet'],
    ['tar', 'Tarjeta de embarque'],
    ['tel', 'Teléfono y cargador'],
    ['pla', 'Tarjetas y algo de efectivo'],
    ['rem', 'Remedios en el equipaje de mano'],
    ['liq', 'Líquidos de 100 ml en una bolsa'],
    ['lla', 'Llaves de la casa'],
  ],
  lee() {
    const v = store.get('salida', {});
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  },
  /* datos de un vuelo, con los valores de partida si la persona no los cambió */
  dato(id) {
    const o = VLO.lee()[id] || {},
      n = (x, d, m) => (typeof x === 'number' && isFinite(x) && x >= 0 && x <= m ? x : d);
    return {
      f: HER.esF(o.f) ? o.f : '',
      h: AGE.RE.test(o.h) ? o.h : '',
      n: o.n === 1,
      g: n(o.g, 60, 600),
      x: n(o.x, null, 480),
      b: o.b !== 0,
      a: typeof o.a === 'string' ? o.a.slice(0, 80) : '',
      k: o.k && typeof o.k === 'object' ? o.k : {},
    };
  },
  pon(id, y) {
    const v = VLO.lee();
    v[id] = { ...v[id], ...y };
    const K = Object.keys(v);
    if (K.length > 40) delete v[K.find((k) => k !== id)];
    HER.graba('salida', v);
  },
  /* antelación habitual: 3 horas en vuelos internacionales y 2 en nacionales */
  ant: (o) => (o.x != null ? o.x : o.n ? 120 : 180),
  hm: (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'),
  pasos(f, hr, o) {
    const [H, M] = hr.split(':').map(Number),
      d = HER.fecha(f),
      t = (n) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), H, M - n),
      a = VLO.ant(o),
      L = [];
    L.push(
      [t(a + o.g + 75), '⏰', 'Levántate y prepárate', 'Con algo más de una hora para comer y cerrar la maleta.'],
      [t(a + o.g), '🚕', 'Sal hacia el aeropuerto', null, 1],
      [
        t(a),
        '🛄',
        'Llega al aeropuerto',
        o.b ? 'Ve directo a entregar la maleta.' : 'Con equipaje de mano, pasa directo a seguridad.',
      ],
    );
    const c = o.n ? 45 : 60;
    if (o.b && a > c)
      L.push([
        t(c),
        '🧳',
        'Límite para entregar la maleta',
        'Suele cerrar cerca de esta hora. Cada aerolínea fija la suya.',
      ]);
    const p = o.n ? 30 : 45;
    if (a > p) L.push([t(p), '🚪', 'Estar en la puerta', 'El embarque suele empezar cerca de esta hora.']);
    L.push([t(0), '🛫', 'Despega', null]);
    return L.sort((x, y) => x[0] - y[0]);
  },
  falta(d) {
    const m = Math.round((d - (new Date() as any)) / 6e4);
    if (m < 0 || m > 2880) return '';
    const H = Math.floor(m / 60),
      r = m % 60;
    return (H ? H + ' h ' : '') + r + ' min';
  },
  ics(L, t) {
    const p = (x) => String(x).padStart(2, '0'),
      z = (d) =>
        d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + 'T' + p(d.getHours()) + p(d.getMinutes()) + '00',
      e = (s) =>
        String(s)
          .replace(/[\\;,]/g, '\\$&')
          .replace(/\n/g, '\\n'),
      u = new Date(),
      sello = u.toISOString().replace(/[-:]|\.\d+/g, '');
    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Atlas de Viajes//ES',
      'CALSCALE:GREGORIAN',
      ...L.flatMap(([d, i, n], k) => [
        'BEGIN:VEVENT',
        'UID:' + z(d) + '-' + k + '-vuelo@atlas-de-viajes',
        'DTSTAMP:' + sello,
        'DTSTART:' + z(d),
        'DURATION:PT5M',
        'SUMMARY:' + e(i + ' ' + IDM.t(n)),
        'DESCRIPTION:' + e(t),
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'TRIGGER:-PT15M',
        'DESCRIPTION:' + e(IDM.t(n)),
        'END:VALARM',
        'END:VEVENT',
      ]),
      'END:VCALENDAR',
      '',
    ].join('\r\n');
  },
  async pinta(b, q) {
    clearInterval(VLO.iv);
    const hoy = HER.iso(new Date()),
      F = HER.lee('reservas')
        .L.filter((r) => r.k === 'vuelo' && r.f >= hoy)
        .sort(RSV.ord),
      ids = [...F.map((r) => r.id), 'otro'];
    if (!ids.includes(VLO.id)) VLO.id = ids[0];
    const id = VLO.id,
      r = F.find((x) => x.id === id),
      o = VLO.dato(id),
      f = r ? r.f : o.f || (HER.esF(PLAN.ini) && PLAN.ini >= hoy ? PLAN.ini : hoy),
      hr = (r && r.h) || o.h,
      re = () => VLO.pinta(b, q),
      pon = (y) => {
        VLO.pon(id, y);
        re();
      },
      num = (v, k, m) =>
        h('input', {
          type: 'text',
          inputmode: 'numeric',
          autocomplete: 'off',
          value: String(v),
          on: {
            focus: (e) => e.target.select(),
            change: (e) => {
              const n = parseInt(e.target.value, 10);
              if (n >= 0 && n <= m) pon({ [k]: n });
              else {
                e.target.value = v;
                toast('Escribe los minutos en números');
              }
            },
          },
        }),
      L = hr ? VLO.pasos(f, hr, o) : [],
      S_ = L.find((x) => x[4]),
      tit = r ? r.t : IDM.t('Vuelo'),
      tx = () =>
        [
          tit + ' · ' + HER.largo(f, { weekday: 'long', day: 'numeric', month: 'long' }),
          ...L.map(
            ([d, i, t]) =>
              VLO.hm(d) + (HER.iso(d) !== f ? ' (' + REV.fecha(HER.iso(d)) + ')' : '') + ' ' + i + ' ' + IDM.t(t),
          ),
        ].join('\n');
    const fa = HER.nt('b'),
      cu = h('div', { class: 'vlf', hidden: true }, fa, h('span', null, 'para salir')),
      tic = () => {
        const x = S_ && VLO.falta(S_[0]);
        cu.hidden = !x;
        fa.textContent = x || '';
        if (!cu.isConnected && VLO.on) clearInterval(VLO.iv);
      };
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Día del vuelo'),
          h('p', { class: 'm' }, 'Pon la hora de tu vuelo y verás a qué hora hacer cada cosa.'),
        ),
        h(
          'div',
          { class: 'links' },
          HER.btn('Escala larga', () => ESC.abre(), 'ghost'),
          HER.btn('¿Va contigo o en la maleta?', () => CAB.abre(), 'ghost'),
        ),
      ),
      F.length
        ? h(
            'div',
            { class: 'chips', role: 'group', 'aria-label': 'Vuelos' },
            ...F.slice(0, 8).map((x) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  'aria-pressed': x.id === id,
                  on: {
                    click: () => {
                      VLO.id = x.id;
                      re();
                    },
                  },
                },
                HER.nt('span', x.t + ' · ' + REV.fecha(x.f)),
              ),
            ),
            h(
              'button',
              {
                class: 'chip',
                type: 'button',
                'aria-pressed': id === 'otro',
                on: {
                  click: () => {
                    VLO.id = 'otro';
                    re();
                  },
                },
              },
              'Otro vuelo',
            ),
          )
        : '',
      h(
        'div',
        { class: 'dosc' },
        h(
          'div',
          { class: 'box vlo' },
          L.length
            ? h(
                'div',
                null,
                h(
                  'div',
                  { class: 'vlh' },
                  h(
                    'div',
                    null,
                    h('small', null, 'Sal hacia el aeropuerto a las'),
                    HER.nt('strong', VLO.hm(S_[0])),
                    HER.nt('span', HER.largo(HER.iso(S_[0]), { weekday: 'long', day: 'numeric', month: 'long' })),
                  ),
                  cu,
                ),
                h(
                  'ol',
                  { class: 'vll' },
                  ...L.map(([d, i, t, p, m]) =>
                    h(
                      'li',
                      { class: (m ? 'mk' : '') + (d < new Date() ? ' ya' : '') },
                      HER.nt('b', VLO.hm(d)),
                      h('i', { 'aria-hidden': 'true' }, i),
                      h(
                        'div',
                        null,
                        h('strong', null, t),
                        HER.iso(d) !== f
                          ? HER.nt('em', HER.largo(HER.iso(d), { weekday: 'short', day: 'numeric', month: 'short' }))
                          : null,
                        p ? h('small', null, p) : null,
                      ),
                    ),
                  ),
                ),
                h(
                  'div',
                  { class: 'links' },
                  HER.btn(
                    'Agregar al calendario',
                    () =>
                      VJ.bajar('atlas-vuelo-' + f + '.ics', VLO.ics(L, tit), 'text/calendar').catch(() =>
                        toast('No se pudo guardar'),
                      ),
                    'sm',
                  ),
                  h(
                    'a',
                    {
                      class: 'btn ghost sm',
                      href:
                        'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=' +
                        encodeURIComponent(o.a || IDM.t('Aeropuerto')),
                      target: '_blank',
                      rel: 'noopener',
                    },
                    'Ver el tráfico',
                  ),
                  HER.btn(
                    'Copiar horario',
                    () =>
                      navigator.clipboard
                        ? navigator.clipboard.writeText(tx()).then(
                            () => toast('Copiado'),
                            () => toast('No se pudo copiar'),
                          )
                        : toast('No se pudo copiar'),
                    'ghost sm',
                  ),
                ),
              )
            : h(
                'div',
                null,
                h('h3', null, '¿A qué hora sale tu vuelo?'),
                h('p', { class: 'm' }, 'Escríbela y se arma el horario del día.'),
              ),
        ),
        h(
          'div',
          null,
          h(
            'div',
            { class: 'box' },
            h('h3', null, 'Tu vuelo'),
            h(
              'div',
              { class: 'form' },
              r
                ? null
                : h(
                    'label',
                    { class: 'field' },
                    'Fecha',
                    h('input', {
                      type: 'date',
                      value: f,
                      on: {
                        change: (e) => {
                          if (HER.esF(e.target.value)) pon({ f: e.target.value });
                        },
                      },
                    }),
                  ),
              h(
                'label',
                { class: 'field' },
                'Hora de salida',
                h('input', {
                  type: 'time',
                  value: hr || null,
                  on: {
                    change: (e) => {
                      const v = e.target.value;
                      if (!AGE.RE.test(v)) return;
                      if (r) {
                        const V = HER.lee('reservas'),
                          x = V.L.find((y) => y.id === id);
                        if (x) {
                          x.h = v;
                          if (HER.graba('reservas', V)) re();
                        }
                      } else pon({ h: v });
                    },
                  },
                }),
              ),
              h('label', { class: 'field' }, 'Minutos hasta el aeropuerto', num(o.g, 'g', 600)),
              h('label', { class: 'field' }, 'Minutos antes del vuelo', num(VLO.ant(o), 'x', 480)),
              h(
                'label',
                { class: 'field' },
                'Aeropuerto (opcional)',
                h('input', {
                  type: 'text',
                  maxlength: '80',
                  autocomplete: 'off',
                  value: o.a || null,
                  placeholder: 'Ej.: Aeropuerto de Santiago',
                  on: { change: (e) => pon({ a: e.target.value.trim() }) },
                }),
              ),
            ),
            h(
              'label',
              { class: 'trc' },
              h('input', {
                type: 'checkbox',
                checked: o.n ? '' : null,
                on: { change: (e) => pon({ n: e.target.checked ? 1 : 0, x: null }) },
              }),
              h('span', null, 'Es un vuelo dentro del país'),
            ),
            h(
              'label',
              { class: 'trc' },
              h('input', {
                type: 'checkbox',
                checked: o.b ? '' : null,
                on: { change: (e) => pon({ b: e.target.checked ? 1 : 0 }) },
              }),
              h('span', null, 'Llevo maleta para despachar'),
            ),
          ),
          h(
            'div',
            { class: 'box', style: 'margin-top:20px' },
            h('h3', null, 'Antes de cerrar la puerta'),
            ...VLO.C.map(([k, t]) =>
              h(
                'div',
                { class: 'eit' },
                h(
                  'label',
                  null,
                  h('input', {
                    type: 'checkbox',
                    checked: o.k[k] ? '' : null,
                    on: {
                      change: (e) => {
                        const y = { ...VLO.dato(id).k };
                        e.target.checked ? (y[k] = 1) : delete y[k];
                        VLO.pon(id, { k: y });
                        if (VLO.C.every((c) => y[c[0]])) ANI.fiesta(e.target);
                      },
                    },
                  }),
                  h('span', null, h('b', null, t)),
                ),
              ),
            ),
          ),
        ),
      ),
      h(
        'p',
        { class: 'nota2' },
        'Se calcula con 3 horas de antelación en vuelos internacionales y 2 en nacionales. Tu aerolínea y el aeropuerto pueden pedir otra cosa: confírmalo en tu pasaje. Las horas son las de la ciudad de donde sales.',
      ),
    );
    tic();
    VLO.on = 1;
    VLO.iv = setInterval(tic, 20000);
  },
};
