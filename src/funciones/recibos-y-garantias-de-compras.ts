import { ACM3 } from '../animaciones/copiloto-3';
import { BNK } from './tus-bancos';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* --- 9. Recibos y garantías de compras (atlas-boletas) --- */
export const RCB = {
  lee: () =>
    FZ.lis('boletas')
      .map((x) => ({
        id: x.id,
        t: FZ.tx(x.t, 80),
        fc: HER.esF(x.fc) ? x.fc : '',
        fl: HER.esF(x.fl) ? x.fl : '',
        m: FZ.tx(x.m, 30),
        ok: x.ok ? 1 : 0,
      }))
      .filter((x) => x.t && x.fl),
  gr: (L) => FZ.gr('boletas', L),
  aviso() {
    /* también después del viaje: los plazos siguen corriendo */
    const hoy = FZ.hoy(),
      out = [];
    RCB.lee()
      .filter((x) => !x.ok)
      .forEach((x) => {
        const d = FZ.entre(hoy, x.fl);
        if (d >= 0 && d <= 2) {
          out.push({
            k: 'rcb-' + x.id,
            i: '🏷️',
            u: d === 0,
            h: Date.now(),
            n: [h('span', null, 'Plazo de cambio pronto:'), HER.nt('b', ' ' + x.t)],
            b: ['Revisar', () => RCB.abre()],
            go: () => RCB.abre(),
          });
        }
      });
    return out;
  },
  abre() {
    const li = h('div'),
      err = h('div', { class: 'err', role: 'alert' });
    const inT = h('input', { type: 'text', maxlength: '80', placeholder: 'Ej.: Zapatillas Uniqlo Shinjuku' }),
      inFc = h('input', { type: 'date', value: FZ.hoy() }),
      inFl = h('input', { type: 'date' }),
      inM = h('input', { type: 'text', maxlength: '30', placeholder: 'Ej.: ¥9.900 (opcional)' });
    const pinta = () => {
      const L = RCB.lee().sort((a, b) => a.ok - b.ok || a.fl.localeCompare(b.fl)),
        hoy = FZ.hoy();
      if (!L.length) {
        li.replaceChildren(
          h(
            'p',
            { class: 'm' },
            'Registra tus compras importantes y su plazo de cambio o garantía sin anotar datos bancarios.',
          ),
        );
        return;
      }
      li.replaceChildren(
        ...L.map((x) => {
          const d = FZ.entre(hoy, x.fl),
            urg = !x.ok && d <= 2;
          const bdg = h(
            'span',
            { class: 'r3-badge ' + (x.ok ? 'ok' : urg ? 'ur' : 'av') },
            x.ok
              ? 'Cerrado'
              : d < 0
                ? 'Plazo vencido'
                : d === 0
                  ? 'Vence hoy'
                  : d === 1
                    ? 'Vence mañana'
                    : 'Quedan ' + d + ' días',
          );
          const row = h(
            'article',
            { class: 'r3-item' },
            h(
              'div',
              { class: 'r3-row' },
              h(
                'div',
                null,
                HER.nt('b', x.t),
                x.m ? HER.nt('small', ' · ' + x.m) : null,
                HER.nt('small', ' · '),
                h('small', null, 'Límite'),
                HER.nt('small', ' ' + FZ.corta(x.fl)),
              ),
              bdg,
            ),
            h(
              'div',
              { class: 'links' },
              HER.btn(
                x.ok ? 'Reabrir' : 'Marcar cerrado',
                () => {
                  const A = RCB.lee();
                  const y = A.find((z) => z.id === x.id);
                  if (y) {
                    y.ok = y.ok ? 0 : 1;
                    RCB.gr(A);
                    pinta();
                  }
                },
                'ghost sm',
              ),
              HER.btn(
                'Borrar',
                () => {
                  RCB.gr(RCB.lee().filter((z) => z.id !== x.id));
                  pinta();
                },
                'ghost sm',
              ),
            ),
          );
          if (urg) requestAnimationFrame(() => ACM3.plazo(bdg, x.id + '-' + d));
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
            const t = inT.value.trim(),
              fc = inFc.value,
              fl = inFl.value,
              m = inM.value.trim();
            if (!t || !HER.esF(fl)) {
              err.textContent = 'Escribe la compra y la fecha límite de cambio.';
              return;
            }
            if (HER.esF(fc) && fl < fc) {
              err.textContent = 'La fecha límite no puede ser antes de la compra.';
              return;
            }
            const A = RCB.lee();
            A.push({ id: 'rb' + HER.id(), t, fc: HER.esF(fc) ? fc : FZ.hoy(), fl, m, ok: 0 });
            if (RCB.gr(A)) {
              inT.value = '';
              inM.value = '';
              inFl.value = '';
              pinta();
              toast('Recibo guardado');
            }
          },
        },
      },
      h('label', { class: 'field' }, 'Tienda o producto', inT),
      h('label', { class: 'field' }, 'Fecha de compra', inFc),
      h('label', { class: 'field' }, 'Fecha límite de cambio', inFl),
      h('label', { class: 'field' }, 'Monto referencial (opcional)', inM),
      err,
      h(
        'div',
        { class: 'links r3-acc' },
        h('button', { class: 'btn', type: 'submit' }, 'Guardar recibo'),
        HER.btn('🏛️ Tus bancos', () => BNK.abre(), 'ghost sm'),
      ),
    );
    pinta();
    DZ.dia('Recibos y garantías de compras', h('div', null, form, li));
  },
};
