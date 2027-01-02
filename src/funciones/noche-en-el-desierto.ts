import { ACM9 } from '../animaciones/copiloto-10';
import { toast } from '../nucleo/aviso';
import { getG } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { PLAN } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { R10 } from '../viaje/ayudas-ronda-10';
import { EQU } from '../viaje/equipaje';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';
import { VIS } from '../viaje/vistas';

/* 8. Noche en el desierto */
export const NDE = {
  k: 'r10-desierto',
  /* lo que ya trae la lista del equipaje, con otras palabras */
  IG: { capa: /chaqueta|abrigo grueso/, luz: /linterna/, zap: /zapatos/ },
  I: [
    ['agua', 'Agua de sobra, también para la noche'],
    ['sol', 'Gorro, lentes y protector'],
    ['capa', 'Ropa en capas: el día quema y la noche enfría'],
    ['luz', 'Linterna o luz frontal'],
    ['bolsa', 'Bolsa para que la arena no entre a la cámara y al teléfono'],
    ['mapa', 'Mapa o punto guardado, por si no hay señal'],
    ['donde', 'Dónde vas a dormir, dicho a alguien'],
    ['zap', 'Zapatos cerrados para la arena caliente'],
  ],
  abre() {
    const V = R10.lee(NDE.k);
    const cielo = h('div', { class: 'r5cielo', 'aria-hidden': 'true' }),
      lista = h('div', { class: 'r5l' }),
      pin = () => {
        R10.gr(NDE.k, V);
        lista.replaceChildren(
          ...NDE.I.map(([id, t]) =>
            h(
              'label',
              { class: 'r5e' },
              h(
                'span',
                null,
                h('input', {
                  type: 'checkbox',
                  checked: V.ok[id] ? '' : null,
                  on: {
                    change: (e) => {
                      e.target.checked ? (V.ok[id] = 1) : delete V.ok[id];
                      R10.gr(NDE.k, V);
                    },
                  },
                }),
                ' ',
                h('span', null, t),
              ),
            ),
          ),
        );
      },
      suma = async () => {
        if (!PLAN.order.length) {
          toast('Primero agrega un país a tu plan');
          return;
        }
        let I = [];
        try {
          const q = await HER.datos();
          I = EQU.arma(q, HER.lee('valija'), await getG()).o;
        } catch (e) {
          toast('No se pudo cargar. Revisa tu conexión.');
          return;
        }
        const E = HER.lee('valija'),
          T = I.filter((x) => !E.off[x.id])
            .concat(E.own)
            .map((x) => norm(x.t)),
          falta = NDE.I.filter(
            ([id, t]) =>
              id !== 'donde' && !V.ok[id] && !T.some((x) => x === norm(t) || (NDE.IG[id] && NDE.IG[id].test(x))),
          );
        if (!falta.length) {
          toast('No falta nada nuevo en el equipaje');
          return;
        }
        const N = falta.map(([, t]) => ({ id: 'x' + HER.id(), g: 'Otros', t: IDM.t(t) }));
        E.own.push(...N);
        if (!HER.graba('valija', E)) return;
        VIS.pinta();
        HER.deshacer('Cosas del desierto agregadas', () => {
          const W = HER.lee('valija'),
            S_ = new Set(N.map((x) => x.id));
          W.own = W.own.filter((x) => !S_.has(x.id));
          HER.graba('valija', W);
          VIS.pinta();
        });
      };
    DZ.dia(
      'Noche en el desierto',
      R10.caja(
        h(
          'p',
          { class: 'm' },
          'Marca lo que ya tienes. Lo que falte se puede sumar al equipaje, sin repetir lo que ya está.',
        ),
        cielo,
        lista,
        h('div', { class: 'links' }, HER.btn('Sumar lo que falta al equipaje', suma)),
        h(
          'p',
          { class: 'nota2' },
          'En el desierto el día y la noche piden cosas distintas, y la señal suele fallar. Avisa dónde vas a dormir.',
        ),
      ),
    ).classList.add('r5f5');
    pin();
    ACM9.noche(cielo);
  },
};
