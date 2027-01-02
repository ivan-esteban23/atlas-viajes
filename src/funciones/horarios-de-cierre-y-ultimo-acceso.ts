import { ACM3 } from '../animaciones/copiloto-3';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { AGE } from '../viaje/agenda';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* --- 8. Horarios de cierre y último acceso (atlas-cierres) --- */
export const HRC = {
  lee: () =>
    FZ.lis('cierres')
      .map((x) => ({
        id: x.id,
        n: FZ.tx(x.n, 80),
        f: HER.esF(x.f) ? x.f : '',
        u: AGE.RE.test(x.u) ? x.u : '',
        c: AGE.RE.test(x.c) ? x.c : '',
        ok: x.ok ? 1 : 0,
      }))
      .filter((x) => x.n && x.f && x.u),
  gr: (L) => FZ.gr('cierres', L),
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const hoy = FZ.hoy(),
      now = Date.now(),
      out = [];
    HRC.lee()
      .filter((x) => !x.ok && x.f === hoy)
      .forEach((x) => {
        const m = FZ.mom(x.f, x.u) - now;
        if (m > 0 && m <= 90 * 6e4) {
          out.push({
            k: 'hrc-' + x.id,
            i: '⏳',
            u: m <= 45 * 6e4,
            h: now,
            n: [h('span', null, 'Último acceso pronto:'), HER.nt('b', ' ' + x.n + ' (' + x.u + ')')],
            b: ['Abrir', () => HRC.abre()],
            go: () => HRC.abre(),
          });
        }
      });
    return out;
  },
  abre() {
    const li = h('div'),
      err = h('div', { class: 'err', role: 'alert' });
    const inN = h('input', { type: 'text', maxlength: '80', placeholder: 'Ej.: Museo Nacional / Templo Senso-ji' }),
      inF = h('input', { type: 'date', value: FZ.hoy() }),
      inU = h('input', { type: 'time', value: '16:30' }),
      inC = h('input', { type: 'time', value: '17:00' });
    const pinta = () => {
      const L = HRC.lee().sort((a, b) => a.ok - b.ok || (a.f + a.u).localeCompare(b.f + b.u)),
        hoy = FZ.hoy(),
        now = Date.now();
      if (!L.length) {
        li.replaceChildren(
          h(
            'p',
            { class: 'm' },
            'Anota la hora de último acceso y cierre de tus visitas para no llegar con la puerta cerrada.',
          ),
        );
        return;
      }
      li.replaceChildren(
        ...L.map((x) => {
          const m = x.f === hoy ? FZ.mom(x.f, x.u) - now : 9e9;
          const urg = !x.ok && m > 0 && m <= 90 * 6e4;
          const bdg = h(
            'span',
            { class: 'r3-badge ' + (x.ok ? 'ok' : urg ? 'ur' : 'av') },
            x.ok ? 'Visitado' : x.c ? 'Último acceso ' + x.u + ', cierre ' + x.c : 'Último acceso ' + x.u,
          );
          const row = h(
            'article',
            { class: 'r3-item' },
            h('div', { class: 'r3-row' }, h('div', null, HER.nt('b', x.n), ' ', HER.nt('small', FZ.corta(x.f))), bdg),
            h(
              'div',
              { class: 'links' },
              HER.btn(
                x.ok ? 'Reabrir' : 'Marcar listo',
                () => {
                  const A = HRC.lee();
                  const y = A.find((z) => z.id === x.id);
                  if (y) {
                    y.ok = y.ok ? 0 : 1;
                    HRC.gr(A);
                    pinta();
                  }
                },
                'ghost sm',
              ),
              HER.btn(
                'Borrar',
                () => {
                  HRC.gr(HRC.lee().filter((z) => z.id !== x.id));
                  pinta();
                },
                'ghost sm',
              ),
            ),
          );
          if (urg) requestAnimationFrame(() => ACM3.plazo(bdg, x.id + '-' + x.u));
          return row;
        }),
      );
    };
    const form = h(
      'form',
      {
        class: 'form',
        on: {
          submit: (e) => {
            e.preventDefault();
            err.textContent = '';
            const n = inN.value.trim(),
              f = inF.value,
              u = inU.value,
              c = inC.value;
            if (!n || !HER.esF(f) || !AGE.RE.test(u)) {
              err.textContent = 'Escribe el lugar, la fecha y la hora del último acceso.';
              return;
            }
            if (AGE.RE.test(c) && c < u) {
              err.textContent = 'El cierre no puede ser antes del último acceso.';
              return;
            }
            const A = HRC.lee();
            A.push({ id: 'hc' + HER.id(), n, f, u, c: AGE.RE.test(c) ? c : '', ok: 0 });
            if (HRC.gr(A)) {
              inN.value = '';
              pinta();
              toast('Horario guardado');
            }
          },
        },
      },
      h('label', { class: 'field' }, 'Lugar', inN),
      h('label', { class: 'field' }, 'Fecha', inF),
      h('label', { class: 'field' }, 'Último acceso', inU),
      h('label', { class: 'field' }, 'Hora de cierre (opcional)', inC),
      err,
      h('div', { class: 'links r3-acc' }, h('button', { class: 'btn', type: 'submit' }, 'Guardar horario')),
    );
    pinta();
    DZ.dia('Horarios de cierre y último acceso', h('div', null, form, li));
  },
};
