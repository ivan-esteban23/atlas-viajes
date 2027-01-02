import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MNO } from './a-mano';
import { AGE } from './agenda';
import { VLO } from './dia-del-vuelo';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { mas1, paises } from './utiles';
import { VIS } from './vistas';

/* --- remedios: la hora de casa pasada a la hora del destino. Es un dato de salud: queda solo en este equipo --- */
export const REM = {
  mia() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Santiago';
    } catch (e) {
      return 'America/Santiago';
    }
  },
  zona(z) {
    try {
      new Intl.DateTimeFormat('es', { timeZone: z });
      return typeof z === 'string' && !!z;
    } catch (e) {
      return false;
    }
  },
  lee() {
    const v = store.get('remedios', null) || {};
    return {
      z: REM.zona(v.z) ? v.z : '',
      L: (Array.isArray(v.L) ? v.L : [])
        .filter((x) => x && typeof x.id === 'string' && typeof x.n === 'string' && Array.isArray(x.h))
        .slice(0, 30)
        .map((x) => ({ id: x.id, n: x.n.slice(0, 60), h: x.h.filter((y) => AGE.RE.test(y)).slice(0, 6) })),
      t: v.t && typeof v.t === 'object' && !Array.isArray(v.t) ? v.t : {},
    };
  },
  graba(V) {
    const lim = mas1(HER.iso(new Date()), -4);
    V.t = Object.fromEntries(Object.entries(V.t).filter(([k]) => k.slice(0, 10) >= lim));
    if (!V.z) V.z = REM.mia();
    return HER.graba('remedios', V);
  },
  nom: (z) => z.split('/').pop().replace(/_/g, ' '),
  /* el instante en que en la zona z son las h del día f */
  inst(z, f, h_) {
    const [a, m, d] = f.split('-').map(Number),
      u = Date.UTC(a, m - 1, d, +h_.slice(0, 2), +h_.slice(3));
    let t = u - MNO.des(z, new Date(u)) * 6e4;
    return new Date(u - MNO.des(z, new Date(t)) * 6e4);
  },
  /* las tomas que caen hoy en el reloj de este equipo */
  hoy(V) {
    const h0 = HER.iso(new Date()),
      o = [];
    [-1, 0, 1].forEach((n) => {
      const f = mas1(h0, n);
      V.L.forEach((x) =>
        x.h.forEach((y) => {
          const t = REM.inst(V.z, f, y);
          if (HER.iso(t) === h0) o.push({ x, t, k: f + '|' + x.id + '|' + y });
        }),
      );
    });
    return o.sort((a, b) => a.t - b.t);
  },
  caja() {
    const V = REM.lee(),
      L = V.L.length ? REM.hoy(V) : [];
    if (!L.length) return null;
    const no = new Date();
    return h(
      'div',
      { class: 'box' },
      h('h3', null, 'Remedios de hoy'),
      h(
        'div',
        null,
        ...L.map((y) =>
          h(
            'div',
            { class: 'eit' },
            h(
              'label',
              null,
              h('input', {
                type: 'checkbox',
                checked: V.t[y.k] ? '' : null,
                on: {
                  change: (e) => {
                    const W = REM.lee();
                    e.target.checked ? (W.t[y.k] = 1) : delete W.t[y.k];
                    REM.graba(W);
                  },
                },
              }),
              h(
                'span',
                null,
                HER.nt('b', VLO.hm(y.t) + ' · ' + y.x.n),
                y.t < no && !V.t[y.k] ? h('small', null, 'Ya pasó la hora') : null,
              ),
            ),
          ),
        ),
      ),
      h(
        'div',
        { class: 'links' },
        HER.btn('Cambiar', () => REM.abre(), 'ghost sm'),
      ),
    );
  },
  /* una cita con alarma por toma, durante el viaje */
  ics(V, Q) {
    const hoy = HER.iso(new Date()),
      D_ =
        Q.length && Q[0].f && Q[Q.length - 1].f >= hoy
          ? Q.map((x) => x.f).filter((f) => f >= hoy)
          : Array.from({ length: 14 }, (_, i) => mas1(hoy, i)),
      z = (t) => t.toISOString().replace(/[-:]|\.\d+/g, ''),
      e = (s) => String(s).replace(/[\\;,]/g, '\\$&'),
      s = z(new Date());
    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Atlas de Viajes//ES',
      'CALSCALE:GREGORIAN',
      ...D_.slice(0, 90).flatMap((f) =>
        V.L.flatMap((x) =>
          x.h
            .map((y) => [
              'BEGIN:VEVENT',
              'UID:' + f + '-' + x.id + '-' + y.replace(':', '') + '-remedio@atlas-de-viajes',
              'DTSTAMP:' + s,
              'DTSTART:' + z(REM.inst(V.z, f, y)),
              'DURATION:PT5M',
              'SUMMARY:' + e('💊 ' + x.n),
              'TRANSP:TRANSPARENT',
              'BEGIN:VALARM',
              'ACTION:DISPLAY',
              'TRIGGER:PT0M',
              'DESCRIPTION:' + e(x.n),
              'END:VALARM',
              'END:VEVENT',
            ])
            .flat(),
        ),
      ),
      'END:VCALENDAR',
      '',
    ].join('\r\n');
  },
  async abre() {
    let q, J;
    try {
      [q, J] = await Promise.all([HER.datos(), MNO.lee()]);
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const Q = HER.dias(q),
      hoy = HER.iso(new Date()),
      x0 = Q.find((x) => x.f === hoy);
    let c = x0 ? x0.c : q.C[0] || S.c,
      H = ['08:00'];
    const out = h('div'),
      n = h('input', {
        type: 'text',
        maxlength: '60',
        autocomplete: 'off',
        placeholder: 'Ej.: el nombre de tu remedio',
      }),
      er = h('div', { class: 'err', role: 'alert' }),
      hs = h('div', { class: 'rmh' }),
      ph = () =>
        hs.replaceChildren(
          ...H.map((v, i) =>
            h(
              'label',
              { class: 'field' },
              'Hora en casa',
              h('input', { type: 'time', value: v, on: { change: (e) => (H[i] = e.target.value) } }),
            ),
          ),
          H.length < 6
            ? HER.btn(
                '+ Otra hora',
                () => {
                  H.push('');
                  ph();
                },
                'ghost sm',
              )
            : '',
        ),
      pin = () => {
        const V = REM.lee(),
          z = V.z || REM.mia(),
          o = J[c],
          p = Q.find((x) => x.c === c && x.f && x.f >= hoy),
          f = p ? p.f : hoy;
        out.replaceChildren(
          h(
            'div',
            { class: 'form' },
            h(
              'label',
              { class: 'field' },
              'País',
              paises(q, c, 'País', (v) => {
                c = v;
                pin();
              }),
            ),
            h(
              'div',
              { class: 'field' },
              h('span', null, 'Hora de casa'),
              HER.nt('b', REM.nom(z)),
              V.z && REM.mia() !== V.z
                ? HER.btn(
                    'Usar la de este equipo',
                    () => {
                      const W = REM.lee();
                      W.z = REM.mia();
                      REM.graba(W);
                      pin();
                    },
                    'ghost sm',
                  )
                : null,
            ),
          ),
          V.L.length
            ? h(
                'ul',
                { class: 'rml' },
                ...V.L.map((x) =>
                  h(
                    'li',
                    null,
                    h(
                      'div',
                      null,
                      HER.nt('b', '💊 ' + x.n),
                      h(
                        'button',
                        {
                          class: 'qx',
                          type: 'button',
                          'aria-label': 'Borrar',
                          title: 'Borrar',
                          on: {
                            click: () => {
                              const W = REM.lee(),
                                A = JSON.stringify(W);
                              W.L = W.L.filter((y) => y.id !== x.id);
                              REM.graba(W);
                              pin();
                              HER.deshacer('Remedio borrado', () => {
                                HER.graba('remedios', JSON.parse(A));
                                if (d.isConnected) pin();
                                VIS.pinta();
                              });
                            },
                          },
                        },
                        '✕',
                      ),
                    ),
                    ...x.h.map((y) => {
                      const t = REM.inst(z, f, y),
                        a = new Date(+t + MNO.des(o.z, t) * 6e4).toISOString().slice(0, 10);
                      return h(
                        'p',
                        null,
                        h('span', null, 'En casa'),
                        HER.nt('b', ' ' + y + '  →  '),
                        HER.nt('span', IDM.nom(c) + ' '),
                        HER.nt('b', MNO.hora(o.z, t)),
                        a > f ? h('em', null, 'del día siguiente') : a < f ? h('em', null, 'del día anterior') : null,
                      );
                    }),
                  ),
                ),
              )
            : h('p', { class: 'm' }, 'Agrega un remedio y verás a qué hora te toca allá para no cambiar el intervalo.'),
          V.L.length
            ? h(
                'div',
                { class: 'links' },
                HER.btn(
                  'Recordarme en el calendario',
                  () =>
                    VJ.bajar('atlas-remedios.ics', REM.ics(V, Q), 'text/calendar').catch(() =>
                      toast('No se pudo guardar'),
                    ),
                  'sm',
                ),
              )
            : '',
        );
      };
    const d = HAL.dia(
      'Remedios con cambio de hora',
      h(
        'p',
        { class: 'avi1 mal' },
        'Esto solo convierte la hora. Antes de viajar, pregunta a tu médico o farmacéutico cómo tomarlos con el cambio de hora.',
      ),
      out,
      h(
        'form',
        {
          class: 'plf rmf',
          on: {
            submit: (e) => {
              e.preventDefault();
              const t = n.value.trim(),
                X = [...new Set(H.filter((y) => AGE.RE.test(y)))].sort();
              if (!t) {
                er.textContent = 'Escribe el nombre del remedio.';
                n.focus();
                return;
              }
              if (!X.length) {
                er.textContent = 'Elige al menos una hora.';
                return;
              }
              const V = REM.lee();
              V.L.push({ id: 'm' + HER.id(), n: t, h: X });
              if (!REM.graba(V)) return;
              er.textContent = '';
              n.value = '';
              H = ['08:00'];
              ph();
              pin();
            },
          },
        },
        h('h4', null, 'Agregar un remedio'),
        h('label', { class: 'field' }, 'Nombre', n),
        hs,
        er,
        h('div', { class: 'links' }, h('button', { class: 'btn', type: 'submit' }, 'Agregar')),
      ),
      h('p', { class: 'nota2' }, 'Tus remedios quedan solo en este equipo: no van en la copia ni en los enlaces.'),
    );
    d.addEventListener('close', () => {
      if (VIS.v === 'hoy') VIS.pinta();
    });
    ph();
    pin();
  },
};
