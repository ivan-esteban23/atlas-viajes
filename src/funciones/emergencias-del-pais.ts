import { h } from '../nucleo/dom';
import { MNO } from '../viaje/a-mano';
import { PSD } from '../viaje/datos-dia-a-dia';
import { SOS } from '../viaje/ficha-emergencia';
import { HER } from '../viaje/herramientas';
import { AUX } from '../viaje/senal-de-ayuda';
import { MAL } from '../viaje/si-algo-sale-mal';

/* --- emergencias: los números, para llamar con un toque, y la embajada --- */
export const EMG = {
  abre: (c0?) =>
    PSD.ficha(
      'Emergencias del país',
      'Toca un número para llamar. Los números funcionan sin internet si guardaste el país.',
      async (c) => {
        const o = MNO.J[c];
        let e = null;
        try {
          e = (await SOS.datos(c)).e;
        } catch (x) {}
        return [
          MNO.sos(o, c),
          e
            ? h(
                'div',
                { class: 'box', style: 'margin-top:14px' },
                h('h3', null, 'Tu embajada'),
                h('b', null, e.t),
                ...e.l.filter(Boolean).map((t) => HER.nt('p', t)),
                e.n ? h('p', { class: 'nota2' }, e.n) : null,
              )
            : null,
          h(
            'div',
            { class: 'links' },
            HER.btn('Guardar como imagen', () => SOS.abre(c)),
            HER.btn('Si algo sale mal', () => MAL.abre(), 'ghost'),
            HER.btn('Señal de ayuda', () => AUX.abre(), 'ghost'),
          ),
        ];
      },
      null,
      c0,
    ),
};
