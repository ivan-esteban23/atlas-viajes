import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { SCL } from '../nucleo/moneda';
import { MNO } from './a-mano';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';

/* ===== diez funciones más (lado del avión, fila, señal de ayuda, deletrear, etiqueta, distancia, repartir, internet, precio por medida y votación) y cinco animaciones ===== */
export const DZ = {
  gr(al, L, v, fn) {
    const g = h(
      'div',
      { class: 'gseg', role: 'group', 'aria-label': al },
      ...L.map(([k, t]) =>
        h(
          'button',
          {
            type: 'button',
            'aria-pressed': k === v,
            on: {
              click: (e) => {
                [...g.children].forEach((x) => x.setAttribute('aria-pressed', x === e.currentTarget));
                fn(k);
              },
            },
          },
          t,
        ),
      ),
    );
    return g;
  },
  dia(...a) {
    const d = HAL.dia(...(a as any));
    d.classList.add('dzf');
    return d;
  },
  /* todos los países del Atlas, por nombre */
  paises(v, fn) {
    const s = h(
      'select',
      { on: { change: () => fn && fn(s.value) } },
      ...Object.keys(MNO.J)
        .filter((c) => byCode[c])
        .map((c) => [c, IDM.nom(c)])
        .sort((a, b) => a[1].localeCompare(b[1], IDM.loc))
        .map(([c, n]) => h('option', { value: c, 'data-nt': true }, n)),
    );
    s.value = v;
    return s;
  },
  casa: () => (MNO.J[SCL.c] ? SCL.c : 'CL'),
  async mapa() {
    try {
      await MNO.lee();
      return true;
    } catch (e) {
      toast('No se pudo cargar. Revisa tu conexión.');
      return false;
    }
  },
  async primero() {
    try {
      const q = await HER.datos(),
        x = HER.dias(q).find((x) => x.f === HER.iso(new Date()));
      return x ? x.c : q.C[0] || S.c;
    } catch (e) {
      return S.c;
    }
  },
  lineas: (t, n) =>
    [
      ...new Set(
        t.value
          .split('\n')
          .map((s) => s.trim().slice(0, 40))
          .filter(Boolean),
      ),
    ].slice(0, n),
  fila: (t, v) => h('div', null, h('span', null, t), HER.nt('b', v)),
};
