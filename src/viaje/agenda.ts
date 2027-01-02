import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { openPlace } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { IT } from '../pantallas/mi-viaje';
import { SAL } from './cuenta-regresiva';
import { HAL } from './encontrar-destino';
import { GAS } from './gastos';
import { HER } from './herramientas';

/* ===== seis mejoras de Mi viaje: agenda con horas, clima, conversor, frases, cuenta regresiva y uso sin internet =====
   Lo que se escribe queda en este navegador (localStorage atlas-agenda). A Open-Meteo solo va la ubicación de las ciudades. */
export const AGE: any = {
  RE: /^([01]\d|2[0-3]):[0-5]\d$/,
  nue: -1,
  tm: 0,
  lee: () => HER.lee('agenda'),
  graba: (V) => HER.graba('agenda', V),
  hora: (c, id) => (AGE.lee().hr[c] || {})[id] || '',
  /* lo del día en orden: los lugares como están y cada actividad según su hora; si el país quedó con menos días, sus actividades pasan al último */
  lista(c, d, j) {
    const V = AGE.lee(),
      hr = V.hr[c] || {},
      n = IT.n(c, d),
      o = IT.dias(c, d)[j].map((id) => ({ p: d.places.find((p) => p.id === id), h: hr[id] || '' })),
      A = V.act.filter((a) => a.c === c && Math.min(a.j, n - 1) === j);
    A.filter((a) => a.h)
      .sort((a, b) => (a.h < b.h ? -1 : a.h > b.h ? 1 : 0))
      .forEach((a) => {
        let k = -1;
        o.forEach((x, i) => {
          if (x.h && x.h <= a.h) k = i;
        });
        if (k < 0) {
          const f = o.findIndex((x) => x.h);
          k = f < 0 ? o.length - 1 : f - 1;
        }
        o.splice(k + 1, 0, { a, h: a.h });
      });
    A.filter((a) => !a.h).forEach((a) => o.push({ a, h: '' }));
    return o;
  },
  hay(c, d) {
    for (let j = 0; j < IT.n(c, d); j++) if (AGE.lista(c, d, j).some((x) => (x as any).a)) return true;
    return false;
  },
  fuera(c, d, j) {
    const L = IT.dias(c, d)
      [j].map((id) => AGE.hora(c, id))
      .filter(Boolean);
    return L.some((x, i) => i && x < L[i - 1]);
  },
  /* los lugares con hora se ordenan entre ellos; los demás no se mueven */
  ordena(c, d, j) {
    const a = IT.dias(c, d),
      x = a[j],
      k = x.map((id, i) => (AGE.hora(c, id) ? i : -1)).filter((i) => i >= 0),
      s = k
        .map((i) => x[i])
        .sort((p, q) => (AGE.hora(c, p) < AGE.hora(c, q) ? -1 : AGE.hora(c, p) > AGE.hora(c, q) ? 1 : 0));
    k.forEach((i, z) => (x[i] = s[z]));
    IT.guarda(c, a);
  },
  /* vuelve a dibujar sin perder el campo que se estaba usando */
  pinta() {
    const e = document.activeElement,
      r: any = e && e.closest && e.closest('#itBox [data-id]'),
      S_ = 'select,input,button',
      k = r ? [...r.querySelectorAll(S_)].indexOf(e) : -1,
      id = r && r.dataset.id;
    IT.pinta();
    if (k >= 0) {
      const n = [...document.querySelectorAll('#itBox [data-id]')].find((x) => (x as any).dataset.id === id),
        f: any = n && n.querySelectorAll(S_)[k];
      if (f) f.focus({ preventScroll: true });
    }
  },
  /* se guarda al escribir y se ordena al salir del campo */
  campo(v, l, pon, fin?) {
    let s = 0;
    return h('input', {
      type: 'time',
      class: 'hra',
      value: v || null,
      'aria-label': l,
      title: 'Hora',
      on: {
        input: (e) => {
          s = 1;
          pon(AGE.RE.test(e.target.value) ? e.target.value : '');
        },
        blur: () => {
          if (!s) return;
          s = 0;
          clearTimeout(AGE.tm);
          AGE.tm = setTimeout(() => {
            fin && fin();
            AGE.pinta();
          }, 260);
        },
      },
    });
  },
  deLugar(c, d, j, p) {
    return AGE.campo(
      AGE.hora(c, p.id),
      'Hora de ' + p.n,
      (v) => {
        const V = AGE.lee(),
          o = (V.hr[c] = V.hr[c] || {});
        v ? (o[p.id] = v) : delete o[p.id];
        AGE.graba(V);
      },
      () => AGE.ordena(c, d, j),
    );
  },
  cambia(id, f) {
    const V = AGE.lee(),
      a = V.act.find((x) => x.id === id);
    if (a) {
      f(a);
      AGE.graba(V);
    }
  },
  fila(a, n) {
    const s = h(
      'select',
      {
        'aria-label': 'Día de la actividad',
        on: {
          change: (e) => {
            AGE.cambia(a.id, (x) => {
              x.j = +e.target.value;
            });
            AGE.pinta();
          },
        },
      },
      ...Array.from({ length: n }, (_, i) => h('option', { value: i }, 'Día ' + (i + 1))),
    );
    s.value = Math.min(a.j, n - 1);
    return h(
      'div',
      { class: 'iac', 'data-id': a.id },
      h('i', { class: 'pto', 'aria-hidden': 'true' }),
      h('input', {
        type: 'text',
        class: 'itxt',
        maxlength: '100',
        value: a.t,
        'aria-label': 'Actividad',
        on: {
          change: (e) => {
            const t = e.target.value.trim();
            if (t)
              AGE.cambia(a.id, (x) => {
                x.t = t;
              });
            else e.target.value = a.t;
          },
        },
      }),
      h(
        'button',
        {
          class: 'lnk iad',
          type: 'button',
          'aria-label': 'Duración y costo de ' + a.t,
          on: { click: () => AGE.det(a.id) },
        },
        a.dur || a.cost
          ? HER.nt(
              'span',
              [a.dur ? AGE.min(a.dur) : '', a.cost ? GAS.plata(a.cost, a.cur || MON.c) : '']
                .filter(Boolean)
                .join(' · '),
            )
          : h('span', null, 'Duración y costo'),
      ),
      h(
        'div',
        { class: 'ita' },
        AGE.campo(a.h, 'Hora de la actividad', (v) =>
          AGE.cambia(a.id, (x) => {
            x.h = v;
          }),
        ),
        s,
        h(
          'button',
          {
            type: 'button',
            'aria-label': 'Quitar actividad',
            title: 'Quitar actividad',
            on: {
              click: () => {
                const V = AGE.lee(),
                  y = V.act.find((x) => x.id === a.id);
                V.act = V.act.filter((x) => x.id !== a.id);
                AGE.graba(V);
                IT.pinta();
                HER.deshacer('Actividad quitada', () => {
                  const W = AGE.lee();
                  W.act.push(y || a);
                  AGE.graba(W);
                  IT.pinta();
                  SAL.pinta();
                });
              },
            },
          },
          '✕',
        ),
      ),
    );
  },
  min: (n) => (n < 60 ? n + ' min' : Math.floor(n / 60) + ' h' + (n % 60 ? ' ' + (n % 60) + ' min' : '')),
  /* lee duración y costo; si el costo no se entiende, avisa y no guarda */
  lee2(du, co, cur) {
    const n = Math.max(0, Math.min(720, Math.round(+du.value) || 0)),
      x = co.value.trim(),
      m = x ? GAS.num(x) : 0;
    if (!(m >= 0)) {
      co.focus();
      toast('Ese costo no se entiende. Escribe solo el número.');
      return null;
    }
    return { dur: n || undefined, cost: m || undefined, cur: m ? cur : undefined };
  },
  det(id) {
    const a = AGE.lee().act.find((x) => x.id === id);
    if (!a) return;
    const cur = a.cost ? a.cur || MON.c : MON.c,
      du = h('input', {
        type: 'number',
        min: '0',
        max: '720',
        inputmode: 'numeric',
        placeholder: '60',
        value: a.dur || null,
      }),
      co = h('input', {
        type: 'text',
        inputmode: 'decimal',
        autocomplete: 'off',
        placeholder: '0',
        value: a.cost ? String(a.cost).replace('.', ',') : null,
      });
    const d = HAL.dia(
      'Duración y costo',
      HER.nt('p', a.t),
      h(
        'form',
        {
          on: {
            submit: (e) => {
              e.preventDefault();
              const o = AGE.lee2(du, co, cur);
              if (!o) return;
              if (a.cost && co.value === String(a.cost).replace('.', ',')) o.cost = a.cost;
              AGE.cambia(id, (x) => Object.assign(x, o));
              d.close();
              AGE.pinta();
            },
          },
        },
        h(
          'div',
          { class: 'form' },
          h('label', { class: 'field' }, 'Duración (min)', du),
          h(
            'label',
            { class: 'field' },
            h('span', null, h('span', null, 'Costo estimado'), HER.nt('span', ' (' + cur + ')')),
            co,
          ),
        ),
        h('div', { class: 'links' }, h('button', { class: 'btn', type: 'submit' }, 'Guardar cambios')),
      ),
    );
  },
  /* lo que suman las actividades de un día */
  suma(c, j, n) {
    const A = AGE.lee().act.filter((a) => a.c === c && Math.min(a.j, n - 1) === j),
      m = A.reduce((s, a) => s + (a.dur || 0), 0),
      g = A.reduce((s, a) => {
        const x = a.cost ? GAS.arma(a.cost, a.cur || MON.c) : null;
        return s + (x ? GAS.val(x) : 0);
      }, 0);
    return A.length > 1 && (m || g)
      ? h(
          'div',
          { class: 'itk ita2' },
          h(
            'span',
            null,
            h('span', null, 'Actividades del día'),
            HER.nt('span', ': ' + [m ? AGE.min(m) : '', g ? GAS.fmt(g) : ''].filter(Boolean).join(' · ')),
          ),
        )
      : null;
  },
  forma(c, j) {
    const t = h('input', {
        type: 'text',
        maxlength: '100',
        placeholder: 'Ej.: vuelo, cena, tour',
        autocomplete: 'off',
      }),
      u = h('input', { type: 'time' }),
      du = h('input', { type: 'number', min: '0', max: '720', inputmode: 'numeric', placeholder: '60' }),
      co = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '0' });
    return h(
      'form',
      {
        class: 'ianu',
        on: {
          submit: (e) => {
            e.preventDefault();
            const v = t.value.trim();
            if (!v) {
              t.focus();
              return;
            }
            const V = AGE.lee(),
              o = AGE.lee2(du, co, MON.c);
            if (!o) return;
            V.act.push({ id: 'a' + HER.id(), c, j, h: AGE.RE.test(u.value) ? u.value : '', t: v, ...o });
            if (AGE.graba(V)) {
              AGE.foco = 1;
              IT.pinta();
            }
          },
        },
      },
      h('label', { class: 'field' }, 'Hora', u),
      h('label', { class: 'field ancho' }, 'Actividad', t),
      h('label', { class: 'field' }, 'Duración (min)', du),
      h(
        'label',
        { class: 'field' },
        h('span', null, h('span', null, 'Costo estimado'), HER.nt('span', ' (' + MON.c + ')')),
        co,
      ),
      h(
        'div',
        { class: 'links' },
        h('button', { class: 'btn sm', type: 'submit' }, 'Agregar'),
        h(
          'button',
          {
            class: 'btn ghost sm',
            type: 'button',
            on: {
              click: () => {
                AGE.nue = -1;
                IT.pinta();
              },
            },
          },
          'Listo',
        ),
      ),
    );
  },
  /* completa el itinerario ya dibujado: horas, actividades y botones de cada día */
  pon() {
    const B = $('itD'),
      c = IT.c,
      d = IT.data[c];
    if (!B || !d) return;
    const n = IT.n(c, d),
      k = c + '·';
    if (AGE.pc !== c) {
      AGE.pc = c;
      AGE.nue = -1;
    }
    [...B.children].forEach((z) => {
      const j = z.dataset.j == null ? -1 : +z.dataset.j;
      if (j < 0) return;
      let u = z.querySelector('.itt');
      const F = new Map([...z.querySelectorAll('.itr')].map((r) => [r.dataset.id, r]));
      AGE.lista(c, d, j).forEach((x) => {
        const e = x.p ? F.get(x.p.id) : AGE.fila((x as any).a, n);
        if (!e) return;
        if (x.p) e.querySelector('.ita').prepend(AGE.deLugar(c, d, j, x.p));
        u.after(e);
        u = e;
      });
      const f = AGE.nue === j ? AGE.forma(c, j) : null,
        su = AGE.suma(c, j, n);
      if (su) z.append(su);
      z.append(
        f ||
          h(
            'div',
            { class: 'links iap' },
            h(
              'button',
              {
                class: 'itv',
                type: 'button',
                on: {
                  click: () => {
                    AGE.nue = j;
                    AGE.foco = 1;
                    IT.pinta();
                  },
                },
              },
              '+ Actividad',
            ),
            AGE.fuera(c, d, j)
              ? h(
                  'button',
                  {
                    class: 'itv',
                    type: 'button',
                    on: {
                      click: () => {
                        AGE.ordena(c, d, j);
                        IT.pinta();
                      },
                    },
                  },
                  'Ordenar por hora',
                )
              : null,
          ),
      );
      if (f && AGE.foco) {
        AGE.foco = 0;
        f.querySelector('input[type=text]').focus({ preventScroll: true });
      }
    });
    SAL.pinta();
  },
  /* calendario y PDF */
  nom: (x) => (x.p ? x.p.n : x.a.t),
  li: (c, x) =>
    h(
      'li',
      null,
      h(
        'span',
        { class: 'lh2' },
        x.h ? HER.nt('b', x.h) : null,
        x.p ? h('button', { type: 'button', on: { click: () => openPlace(c, x.p.id) } }, x.p.n) : HER.nt('span', x.a.t),
      ),
      x.p ? h('a', { class: 'lnk', href: maps(x.p.q), target: '_blank', rel: 'noopener' }, 'Maps') : null,
    ),
  pdf(e, c, d, j) {
    AGE.lista(c, d, j).forEach((x, k) => {
      if (k) e.append(' · ');
      if (x.h) e.append(h('b', null, x.h + ' '));
      if (x.p) e.append(h('a', { href: maps(x.p.q) }, x.p.n), ' (' + x.p.city + ')');
      else e.append(document.createTextNode((x as any).a.t));
    });
  },
  /* lo que tiene hora va también como cita, de una hora o de lo que dure, en la hora local del lugar */
  citas(x, d, esc, sello) {
    return AGE.lista(x.c, d, x.j)
      .filter((y) => y.h)
      .flatMap((y) => {
        const a = HER.fecha(x.f),
          [H, M] = y.h.split(':').map(Number),
          f = (k) =>
            new Date(Date.UTC(a.getFullYear(), a.getMonth(), a.getDate(), H, M + k))
              .toISOString()
              .slice(0, 19)
              .replace(/[-:]/g, '');
        return [
          'BEGIN:VEVENT',
          'UID:' + esc(x.c + '-' + (y.p ? y.p.id : (y as any).a.id)) + '-hora@atlas-de-viajes',
          'DTSTAMP:' + sello,
          'SEQUENCE:' + Math.floor(Date.now() / 6e4 - 29e6),
          'DTSTART:' + f(0),
          'DTEND:' + f(((y as any).a && (y as any).a.dur) || 60),
          'SUMMARY:' + esc(y.p ? IDM.t(y.p.n) : (y as any).a.t),
          ...(y.p ? ['LOCATION:' + esc(IDM.t(y.p.city)), 'DESCRIPTION:' + esc(maps(y.p.q))] : []),
          'END:VEVENT',
        ];
      });
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarAGE() {
  (HER.sano as any).agenda = (v) => {
    v = v && typeof v === 'object' ? v : {};
    const hr = {};
    Object.entries(v.hr && typeof v.hr === 'object' ? v.hr : {}).forEach(([c, o]) => {
      if (byCode[c] && o && typeof o === 'object')
        hr[c] = Object.fromEntries(Object.entries(o).filter(([, x]) => typeof x === 'string' && AGE.RE.test(x)));
    });
    return {
      hr,
      act: (Array.isArray(v.act) ? v.act : [])
        .filter(
          (a) =>
            a &&
            typeof a.id === 'string' &&
            byCode[a.c] &&
            Number.isInteger(a.j) &&
            a.j >= 0 &&
            typeof a.t === 'string' &&
            a.t,
        )
        .map((a) => {
          const o: any = { id: a.id, c: a.c, j: a.j, t: a.t.slice(0, 100), h: AGE.RE.test(a.h) ? a.h : '' };
          if (Number.isInteger(a.dur) && a.dur > 0 && a.dur <= 720) o.dur = a.dur;
          if (typeof a.cost === 'number' && isFinite(a.cost) && a.cost > 0) {
            o.cost = a.cost;
            if (/^[A-Z]{3}$/.test(a.cur)) o.cur = a.cur;
          }
          return o;
        }),
    };
  };
  HER.une['atlas-agenda'] = (a, b) => {
    a = (HER.sano as any).agenda(a);
    b = (HER.sano as any).agenda(b);
    const y = new Set(a.act.map((x) => x.id)),
      hr = {};
    [...Object.keys(a.hr), ...Object.keys(b.hr)].forEach((c) => (hr[c] = { ...b.hr[c], ...a.hr[c] }));
    return { hr, act: a.act.concat(b.act.filter((x) => !y.has(x.id))) };
  };
}
