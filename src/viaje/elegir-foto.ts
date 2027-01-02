import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { BOL } from './boletas';
import { FOT } from './fotos';
import { HER } from './herramientas';

/* --- elección de foto compartida por platos y compras --- */
export const UNA = {
  /* cuadro con la foto elegida: B.v es una foto nueva [id,imagen], B.ph la guardada */
  campo(B, t?) {
    const e = h('div', { class: 'dfo una' }),
      p = async () => {
        const v = B.v ? B.v[1] : B.ph ? await FOT.lee(B.ph) : null;
        e.replaceChildren(
          ...(v || B.ph
            ? [
                h(
                  'div',
                  { style: v ? `background-image:url("${v}")` : null },
                  h(
                    'button',
                    {
                      class: 'qx',
                      type: 'button',
                      'aria-label': 'Quitar foto',
                      on: {
                        click: () => {
                          B.v = null;
                          B.ph = null;
                          p();
                        },
                      },
                    },
                    '✕',
                  ),
                ),
              ]
            : [
                HER.btn(
                  '📷 ' + IDM.t('Agregar foto'),
                  () =>
                    BOL.elige((x) => {
                      B.v = x;
                      p();
                    }),
                  'ghost',
                ),
              ]),
        );
      };
    p();
    return e;
  },
};
