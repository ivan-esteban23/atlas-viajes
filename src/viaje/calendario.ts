import { byCode } from '../datos/paises';
import { $, h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { IDM } from '../nucleo/idiomas';
import { PLAN, savePlan } from '../nucleo/plan';
import { nCorto } from '../nucleo/texto';
import { IT } from '../pantallas/mi-viaje';
import { AGE } from './agenda';
import { CLI } from './clima';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { MOF } from './mover-viaje';
import { PAG } from './pagos-y-plazos';
import { LLU } from './plan-lluvia';
import { VJ } from './preparar';
import { RSV } from './reservas';
import { RUD } from './ruta-del-dia';
import { VIS } from './vistas';

/* ===== calendario: los días de la ruta en vista de mes ===== */
export const CAL: any = {
  sel: -1,
  campo: () =>
    h(
      'label',
      { class: 'field' },
      'Primer día del viaje',
      h('input', {
        type: 'date',
        id: 'calIni',
        value: PLAN.ini || null,
        on: {
          change: (e) => {
            PLAN.ini = e.target.value;
            savePlan();
            CAL.sel = -1;
            IT.pinta();
            VIS.pinta();
          },
        },
      }),
    ),
  lugares: (x, q) => IT.dias(x.c, q.D[x.c])[x.j].map((id) => q.D[x.c].places.find((p) => p.id === id)),
  pinta(b, q) {
    const Q = HER.dias(q);
    if (!Q.length) {
      b.replaceChildren(
        HER.vacio(
          'Tu calendario está vacío',
          'Agrega un país a tu plan y sus días aparecerán aquí.',
          HER.btn('Ir al plan', () => VIS.ver('plan')),
        ),
      );
      return;
    }
    if (!Q[0].f) {
      b.replaceChildren(
        HER.vacio(
          '¿Cuándo empieza tu viaje?',
          'Con la fecha de partida, cada día de tu ruta toma su lugar en el calendario.',
          CAL.campo(),
        ),
      );
      return;
    }
    const hoy = HER.iso(new Date()),
      por = Object.fromEntries(Q.map((x, k) => [x.f, k]));
    if (CAL.sel < 0 || CAL.sel >= Q.length) CAL.sel = por[hoy] != null ? por[hoy] : 0;
    const lun = 1,
      sem = Array.from({ length: 7 }, (_, i) =>
        new Date(2024, 0, 7 + lun + i).toLocaleDateString(IDM.loc, { weekday: 'short' }).replace('.', ''),
      );
    const meses = [],
      a = HER.fecha(Q[0].f),
      z = HER.fecha(Q[Q.length - 1].f);
    for (let m = new Date(a.getFullYear(), a.getMonth(), 1); m <= z; m = new Date(m.getFullYear(), m.getMonth() + 1, 1))
      meses.push(m);
    const grid = h(
      'div',
      null,
      ...meses.map((m) => {
        const n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(),
          v = (m.getDay() - lun + 7) % 7;
        return h(
          'section',
          { class: 'cme' },
          h('h3', { 'data-nt': true }, m.toLocaleDateString(IDM.loc, { month: 'long', year: 'numeric' })),
          h(
            'div',
            { class: 'cgr', 'data-nt': true },
            ...sem.map((s) => HER.nt('small', s)),
            ...Array.from({ length: v }, () => h('i')),
            ...Array.from({ length: n }, (_, i) => {
              const f = HER.iso(new Date(m.getFullYear(), m.getMonth(), i + 1)),
                k = por[f],
                hy = f === hoy ? ' hoy2' : '';
              if (k == null)
                return h('span', { class: hy.trim() || null }, h('b', { style: 'font-weight:500' }, String(i + 1)));
              const x = Q[k],
                d = q.D[x.c],
                L = AGE.lista(x.c, d, x.j),
                s = d.itin[x.j],
                t = !x.j
                  ? IDM.nom(x.c)
                  : L.length
                    ? nCorto(L[0].p ? IDM.t(L[0].p.n) : (L[0] as any).a.t, 22) +
                      (L.length > 1 ? ' +' + (L.length - 1) : '')
                    : s
                      ? nCorto(s.c, 22)
                      : '';
              return h(
                'button',
                {
                  type: 'button',
                  class: 'p' + (x.i % 8) + (x.j ? '' : ' ini3') + hy,
                  'data-d': k,
                  'aria-pressed': k === CAL.sel,
                  'aria-label': HER.largo(f) + ', ' + IDM.nom(x.c) + (t && x.j ? ', ' + t : ''),
                  on: {
                    click: () => {
                      CAL.sel = k;
                      grid
                        .querySelectorAll('[data-d]')
                        .forEach((e) => e.setAttribute('aria-pressed', +e.dataset.d === k));
                      det();
                      if (innerWidth < 900) HER.borde(caja);
                    },
                  },
                },
                h('b', null, String(i + 1)),
                x.j ? (L.length ? HER.nt('small', t) : h('small', null, t)) : h('small', null, t),
                L.length ? h('i', { class: 'n' }) : null,
              );
            }),
          ),
        );
      }),
    );
    const caja = h('div', { class: 'box cde fijo', 'aria-live': 'polite' }),
      det = () => {
        const x = Q[CAL.sel],
          d = q.D[x.c],
          L = AGE.lista(x.c, d, x.j),
          s = d.itin[x.j],
          g = GAS.suma(HER.lee('gastos').L.filter((e) => e.f === x.f));
        caja.replaceChildren(
          HER.nt('div', HER.largo(x.f)),
          h('h3', { style: 'margin:4px 0 0' }, byCode[x.c].name + ' · Día ' + (x.j + 1)),
          CLI.linea(x, q),
          LLU.aviso(x, q),
          RSV.enDia(x.f),
          ...(L.length
            ? [h('ul', null, ...L.map((y) => AGE.li(x.c, y)))]
            : s
              ? [
                  h('p', null, h('b', null, s.c)),
                  h('p', null, s.t),
                  h('p', { class: 'nota2' }, 'Es la ruta sugerida. Pon tus propios lugares en Organizar por días.'),
                ]
              : [h('p', null, 'Día libre.')]),
          g ? h('p', { class: 'nota2' }, 'Gastos de este día: ' + GAS.fmt(g)) : '',
          h(
            'div',
            { class: 'links' },
            IT.dias(x.c, d)[x.j].length ? HER.btn('Ruta del día', () => RUD.dia(x.c, d, x.j, x.f), 'sm') : null,
            HER.btn(
              'Organizar por días',
              () => {
                VIS.ver('plan');
                if (IT.data[x.c]) IT.abre(x.c);
              },
              'ghost sm',
            ),
            HER.btn('¿Y si llueve?', () => LLU.abre(x, q), 'ghost sm'),
          ),
        );
      };
    det();
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Calendario del viaje'),
          HER.nt(
            'p',
            HER.largo(Q[0].f, { day: 'numeric', month: 'long' }) +
              ' – ' +
              HER.largo(Q[Q.length - 1].f, { day: 'numeric', month: 'long', year: 'numeric' }),
          ),
        ),
        CAL.campo(),
      ),
      h(
        'div',
        { class: 'ley' },
        ...q.C.filter((c) => IT.n(c, q.D[c])).map((c) =>
          h('span', { class: 'p' + (q.C.indexOf(c) % 8) }, h('i', { 'aria-hidden': 'true' }), byCode[c].name),
        ),
      ),
      h('div', { class: 'dosc' }, grid, caja),
      h(
        'div',
        { class: 'box', style: 'margin-top:20px' },
        h('h3', null, 'Llévalo a tu teléfono'),
        h(
          'p',
          { class: 'm' },
          'Descarga un archivo con todos los días y ábrelo: el iPhone y la mayoría de los Android ofrecen agregarlos a su calendario. En Google Calendar para computadora se carga en Configuración, Importar.',
        ),
        h(
          'p',
          { class: 'm' },
          'Si cambias la ruta, descárgalo de nuevo: los calendarios que lo permiten actualizan los mismos días.',
        ),
        h('p', { class: 'm' }, 'Lo que tiene hora se agrega como una cita de una hora, en la hora local del destino.'),
        h(
          'div',
          { class: 'links' },
          HER.btn('Descargar calendario', () => CAL.baja(Q, q)),
          HER.btn('Mover el viaje', () => MOF.abre(), 'ghost'),
        ),
        h('div', { class: 'm', id: 'calMsg', role: 'status' }),
      ),
    );
  },
  /* formato iCalendar (RFC 5545): eventos de día completo, líneas de 75 bytes como máximo */
  ics(Q, q) {
    const esc = (t) =>
        String(t)
          .replace(/\\/g, '\\\\')
          .replace(/\r?\n/g, '\\n')
          .replace(/([,;])/g, '\\$1'),
      en = new TextEncoder(),
      dobla = (l) => {
        const o = [];
        let a = '',
          n = 0;
        for (const x of l) {
          const k = en.encode(x).length;
          if (n + k > 74) {
            o.push(a);
            a = ' ';
            n = 1;
          }
          a += x;
          n += k;
        }
        o.push(a);
        return o.join('\r\n');
      },
      sello = new Date().toISOString().replace(/[-:]|\.\d+/g, ''),
      R = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Atlas de Viajes//Mi viaje//ES',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'X-WR-CALNAME:' + esc(IDM.t('Mi viaje')),
      ];
    Q.forEach((x) => {
      const d = q.D[x.c],
        L = AGE.lista(x.c, d, x.j),
        s = d.itin[x.j],
        f = HER.fecha(x.f),
        fin = HER.iso(new Date(f.getFullYear(), f.getMonth(), f.getDate() + 1)),
        N = (y) => (y.p ? IDM.t(y.p.n) : y.a.t),
        tit =
          IDM.nom(x.c) +
          ' · ' +
          IDM.t('Día ' + (x.j + 1)) +
          (L.length ? ': ' + L.slice(0, 3).map(N).join(', ') : s ? ': ' + IDM.t(s.c) : ''),
        tx = L.length
          ? L.map(
              (y) => (y.h ? y.h + ' ' : '') + N(y) + (y.p ? ' (' + IDM.t(y.p.city) + ')\n' + maps(y.p.q) : ''),
            ).join('\n')
          : s
            ? IDM.t(s.t) + (s.q && s.q.length ? '\n' + s.q.map(maps).join('\n') : '')
            : IDM.t('Día libre.');
      R.push(
        'BEGIN:VEVENT',
        'UID:' + x.c + '-' + (x.j + 1) + '@atlas-de-viajes',
        'DTSTAMP:' + sello,
        'SEQUENCE:' + Math.floor(Date.now() / 6e4 - 29e6),
        'DTSTART;VALUE=DATE:' + x.f.replace(/-/g, ''),
        'DTEND;VALUE=DATE:' + fin.replace(/-/g, ''),
        'SUMMARY:' + esc(tit),
        'DESCRIPTION:' + esc(tx),
        'TRANSP:TRANSPARENT',
        'END:VEVENT',
        ...AGE.citas(x, d, esc, sello),
      );
    });
    RSV.ics(R, esc, sello);
    PAG.ics(R, esc, sello);
    R.push('END:VCALENDAR');
    return R.map(dobla).join('\r\n') + '\r\n';
  },
  async baja(Q, q) {
    const m = $('calMsg');
    try {
      await VJ.bajar('mi-viaje.ics', CAL.ics(Q, q), 'text/calendar');
      m.textContent = 'Listo. Abre el archivo descargado para agregar los días.';
    } catch (e) {
      m.textContent = 'No se descargó. Inténtalo de nuevo o ábrelo desde la dirección web del Atlas.';
    }
  },
};
