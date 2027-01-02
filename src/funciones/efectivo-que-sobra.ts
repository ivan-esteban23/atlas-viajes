import { BNK } from './tus-bancos';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { R4 } from '../viaje/ayudas-ronda-4';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* 3. Efectivo que sobra (atlas-efectivo-sobra): el último día, gastar monedas */
export const EFS = {
  lee() {
    const v = FZ.obj('efectivo-sobra');
    return { f: HER.esF(v.f) ? v.f : '', ok: HER.esF(v.ok) ? v.ok : '' };
  },
  gr: (v) => FZ.gr('efectivo-sobra', v),
  aviso(X) {
    const V = EFS.lee(),
      hoy = FZ.hoy(),
      f = V.f || (X && X.fin) || '';
    if (!HER.esF(f) || V.ok === hoy) return [];
    if (hoy === f && new Date().getHours() >= 9)
      return [
        {
          k: 'efs',
          i: '🪙',
          u: 1,
          n: [h('span', null, 'Hoy conviene gastar las monedas que te sobran: casi nadie las cambia de vuelta.')],
          b: ['Abrir', () => EFS.abre()],
          go: () => EFS.abre(),
        },
      ];
    if (hoy === mas1(f, -1) && new Date().getHours() >= 18)
      return [
        {
          k: 'efsM',
          i: '🪙',
          n: [h('span', null, 'Mañana dejas el país o el viaje: deja pocas monedas.')],
          b: ['Abrir', () => EFS.abre()],
          go: () => EFS.abre(),
        },
      ];
    return [];
  },
  abre() {
    const V = EFS.lee(),
      inF = h('input', { type: 'date', value: V.f || '' }),
      out = h('div', { class: 'fzs', 'aria-live': 'polite' }),
      err = h('div', { class: 'err', role: 'alert' });
    const pin = () => {
      const W = EFS.lee(),
        hoy = FZ.hoy();
      out.replaceChildren(
        W.ok === hoy
          ? h('p', null, 'Listo: ya resolviste el efectivo de hoy.')
          : h(
              'p',
              null,
              'Gasta primero las monedas y los billetes chicos. Las casas de cambio suelen tomar solo billetes en buen estado.',
            ),
        h(
          'ul',
          { class: 'r3-steps' },
          h(
            'li',
            null,
            'Paga en una tienda de conveniencia o recarga la tarjeta de transporte, si la máquina acepta monedas.',
          ),
          h('li', null, 'Cambia de vuelta solo billetes grandes, y solo si el banco o el mesón lo confirma ese día.'),
          h(
            'li',
            null,
            'Si te sobran monedas, guárdalas para otro viaje o déjalas en un buzón de donación que hayas visto tú.',
          ),
        ),
        W.f
          ? h('p', { class: 'm' }, h('span', null, 'Día marcado:'), HER.nt('b', ' ' + FZ.corta(W.f)))
          : h('p', { class: 'm' }, 'Si no marcas un día, uso el último día de tu viaje.'),
      );
    };
    DZ.dia(
      'Efectivo que sobra',
      h(
        'div',
        null,
        h(
          'p',
          { class: 'm' },
          'No inventamos un tipo de cambio. Pregunta en tu banco o en el mesón del aeropuerto ese mismo día.',
        ),
        out,
        h(
          'form',
          {
            class: 'form',
            on: {
              submit: (e) => {
                e.preventDefault();
                err.textContent = '';
                const f = inF.value;
                if (f && !HER.esF(f)) {
                  err.textContent = 'Elige una fecha válida.';
                  return;
                }
                if (EFS.gr({ f: HER.esF(f) ? f : '', ok: EFS.lee().ok })) {
                  pin();
                  toast('Día guardado');
                }
              },
            },
          },
          h('label', { class: 'field' }, 'Último día en el país o del viaje', inF),
          err,
          h(
            'div',
            { class: 'links r3-acc' },
            h('button', { class: 'btn', type: 'submit' }, 'Guardar día'),
            HER.btn(
              'Ya lo resolví',
              () => {
                const W = EFS.lee();
                EFS.gr({ f: W.f, ok: FZ.hoy() });
                pin();
                toast('Quedó marcado');
              },
              'ghost',
            ),
            HER.btn('🏛️ Tus bancos', () => BNK.abre(), 'ghost sm'),
          ),
        ),
        R4.src(
          'consultado 28-12-2026',
          'https://www.travelex.com.au/sell-foreign-currency',
          'Travelex Australia: no cambia monedas',
        ),
        R4.src(
          '19-06-2026',
          'https://www.wayfaremoney.com/en/guides/leftover-foreign-currency.html',
          'Wayfare, efectivo que sobra',
        ),
      ),
    );
    pin();
  },
};
