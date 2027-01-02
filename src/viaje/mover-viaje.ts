import { toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { PLAN, savePlan } from '../nucleo/plan';
import { IT, renderFav } from '../pantallas/mi-viaje';
import { CAL } from './calendario';
import { OPC } from './comparar-opciones';
import { SAL } from './cuenta-regresiva';
import { HAL } from './encontrar-destino';
import { FER } from './feriados';
import { HER } from './herramientas';
import { HOY } from './hoy';
import { PAG } from './pagos-y-plazos';
import { REV } from './revision';
import { mas1 } from './utiles';
import { VIS } from './vistas';

/* --- mover el viaje: cambia la fecha de partida y, si se quiere, lo anotado con fecha --- */
export const MOF = {
  hoy: () => HER.iso(new Date()),
  /* solo lo que todavía no pasa */
  que() {
    const h0 = MOF.hoy();
    return [
      ['reservas', 'Reservas', HER.lee('reservas').L.filter((x) => x.f >= h0).length],
      ['pagos', 'Pagos y plazos', PAG.lee().L.filter((x) => PAG.vivo(x) && x.f >= h0).length],
      ['opciones', 'Opciones', OPC.lee().L.filter((x) => x.f && x.f >= h0).length],
    ].filter((x) => x[2]);
  },
  mueve(ini, S_) {
    const n = SAL.dif(PLAN.ini, ini),
      h0 = MOF.hoy(),
      K = ['plan', 'reservas', 'pagos', 'opciones'],
      A = K.map((k) => [k, localStorage.getItem('atlas-' + k)]),
      va = PLAN.ini,
      m = (f) => (f ? mas1(f, n) : f);
    const M = { reservas: (x) => x.f >= h0, pagos: (x) => PAG.vivo(x) && x.f >= h0, opciones: (x) => x.f && x.f >= h0 };
    for (const k of S_) {
      const V = HER.lee(k);
      V.L.forEach((x) => {
        if (M[k](x)) {
          x.f = m(x.f);
          if (x.f2) x.f2 = m(x.f2);
        }
      });
      if (!HER.graba(k, V)) {
        A.forEach(([y, v]) =>
          v == null ? localStorage.removeItem('atlas-' + y) : localStorage.setItem('atlas-' + y, v),
        );
        return;
      }
    }
    const re = () => {
      CAL.sel = -1;
      HOY.k = null;
      const c = $('calIni');
      if (c) c.value = PLAN.ini || '';
      IT.pinta();
      if (VIS.v === 'plan') renderFav();
      else VIS.pinta();
    };
    PLAN.ini = ini;
    savePlan();
    re();
    HER.deshacer('Viaje movido', () => {
      A.forEach(([y, v]) => {
        if (y !== 'plan') v == null ? localStorage.removeItem('atlas-' + y) : localStorage.setItem('atlas-' + y, v);
      });
      PLAN.ini = va;
      savePlan();
      re();
    });
  },
  async abre() {
    if (!PLAN.order.length) {
      toast('Primero agrega un país a tu plan');
      return;
    }
    if (!HER.esF(PLAN.ini)) {
      VIS.ver('calendario');
      toast('Primero pon la fecha de partida');
      return;
    }
    let q;
    try {
      q = await HER.datos();
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    try {
      await FER.lee();
    } catch (e) {}
    const Q = MOF.que(),
      S_ = new Set(),
      T = HER.dias(q).length,
      i = h('input', { type: 'date', value: PLAN.ini }),
      out = h('div', { 'aria-live': 'polite' }),
      ok = HER.btn('Mover el viaje', () => {
        const v = i.value;
        d.close();
        MOF.mueve(v, [...S_]);
      }),
      pin = () => {
        const v = i.value,
          b = HER.esF(v),
          n = b ? SAL.dif(PLAN.ini, v) : 0;
        ok.disabled = !n;
        if (!b) {
          out.replaceChildren();
          return;
        }
        const F = [];
        if (FER.J) {
          let k = 0;
          q.C.forEach((c) => {
            for (let j = 0; j < IT.n(c, q.D[c]); j++, k++) {
              const f = mas1(v, k),
                e = FER.dia(c, f);
              if (e) F.push(REV.fecha(f) + ': ' + e.n);
            }
          });
        }
        out.replaceChildren(
          h(
            'div',
            { class: 'mvf' },
            h(
              'div',
              null,
              h('small', null, 'Sales'),
              HER.nt('b', HER.largo(v, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })),
            ),
            h(
              'div',
              null,
              h('small', null, 'Vuelves'),
              HER.nt(
                'b',
                HER.largo(mas1(v, Math.max(0, T - 1)), {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                }),
              ),
            ),
            n
              ? h(
                  'div',
                  null,
                  h('small', null, 'Cambio'),
                  h(
                    'b',
                    null,
                    Math.abs(n) === 1
                      ? n > 0
                        ? '1 día después'
                        : '1 día antes'
                      : n > 0
                        ? n + ' días después'
                        : -n + ' días antes',
                  ),
                )
              : null,
          ),
          F.length
            ? h(
                'p',
                { class: 'avi1 mal' },
                h('span', null, 'Feriados en esas fechas:'),
                HER.nt('span', ' ' + F.slice(0, 5).join(' · ') + (F.length > 5 ? '…' : '')),
              )
            : '',
        );
      },
      sal = (n, t) =>
        h(
          'button',
          {
            class: 'chip',
            type: 'button',
            on: {
              click: () => {
                i.value = mas1(HER.esF(i.value) ? i.value : PLAN.ini, n);
                pin();
              },
            },
          },
          t,
        ),
      d = HAL.dia(
        'Mover el viaje',
        h('p', { class: 'm' }, 'Cambia la fecha de partida y todos los días se corren juntos.'),
        h(
          'div',
          { class: 'ruf' },
          h('label', { class: 'field' }, 'Nueva fecha de partida', i),
          h(
            'div',
            { class: 'chips' },
            sal(-7, '− 1 semana'),
            sal(-1, '− 1 día'),
            sal(1, '+ 1 día'),
            sal(7, '+ 1 semana'),
          ),
        ),
        out,
        Q.length
          ? h(
              'div',
              { class: 'mvq' },
              h('p', { class: 'nota2' }, 'Mover también las fechas de:'),
              ...Q.map(([k, t, n]) =>
                h(
                  'label',
                  { class: 'trc' },
                  h('input', {
                    type: 'checkbox',
                    on: { change: (e) => (e.target.checked ? S_.add(k) : S_.delete(k)) },
                  }),
                  h('span', null, h('span', null, t), HER.nt('span', ' (' + n + ')')),
                ),
              ),
              h(
                'p',
                { class: 'nota2' },
                'Esto solo cambia tus notas. Los cambios con la aerolínea o el hotel tienes que hacerlos tú.',
              ),
            )
          : null,
        h(
          'div',
          { class: 'links' },
          ok,
          HER.btn('Cancelar', () => d.close(), 'ghost'),
        ),
      );
    i.addEventListener('input', pin);
    pin();
  },
};
