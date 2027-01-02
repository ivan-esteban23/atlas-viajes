import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { HAL } from './encontrar-destino';
import { FOT } from './fotos';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { NUB } from './nube';
import { VJ } from './preparar';
import { TRI } from './varios-viajes';
import { VIS } from './vistas';

/* ===== foto de la boleta en cada gasto ===== */
export const BOL = {
  RE: /^[a-z0-9]+$/,
  elige(fn) {
    const i = h('input', {
      type: 'file',
      accept: 'image/*',
      style: 'display:none',
      on: {
        change: async (e) => {
          const f = e.target.files[0];
          i.remove();
          if (!f) return;
          let v;
          try {
            v = await FOT.achica(f);
          } catch (_) {
            toast('Esa foto no se pudo abrir. Prueba con JPG o PNG.');
            return;
          }
          fn([HER.id(), v]);
        },
      },
    });
    document.body.append(i);
    i.click();
  },
  async guarda(x) {
    try {
      await FOT.guarda({ [x[0]]: x[1] });
      return true;
    } catch (e) {
      toast('La foto no se pudo guardar en este navegador. Puede faltar espacio, o estar en modo privado.');
      return false;
    }
  },
  /* en el formulario de un gasto nuevo */
  campo(f) {
    const e = h('div', { class: 'bof' }),
      p = () =>
        e.replaceChildren(
          ...(f.bo
            ? [
                h('img', { src: f.bo[1], alt: 'Boleta' }),
                h('span', null, 'Boleta lista'),
                h(
                  'button',
                  {
                    class: 'qx',
                    type: 'button',
                    'aria-label': 'Quitar foto',
                    title: 'Quitar foto',
                    on: {
                      click: () => {
                        f.bo = null;
                        p();
                      },
                    },
                  },
                  '✕',
                ),
              ]
            : [
                HER.btn(
                  '📷 Foto de la boleta',
                  () =>
                    BOL.elige((x) => {
                      f.bo = x;
                      p();
                    }),
                  'ghost sm',
                ),
              ]),
        );
    p();
    return e;
  },
  /* cambia la boleta de un gasto ya anotado, leyendo antes lo último guardado */
  pon(id, bo, m?) {
    const V = HER.lee('gastos'),
      e = V.L.find((x) => x.id === id);
    if (!e) return;
    const a = e.bo;
    if (bo) e.bo = bo;
    else delete e.bo;
    if (!HER.graba('gastos', V)) return;
    VIS.pinta();
    if (a && !bo) HER.deshacer(m, () => BOL.pon(id, a));
    else if (m) toast(m);
  },
  suma: (e) =>
    BOL.elige(async (x) => {
      if (await BOL.guarda(x)) BOL.pon(e.id, x[0], 'Boleta guardada');
    }),
  boton(e) {
    return e.bo
      ? h(
          'button',
          {
            class: 'bot',
            type: 'button',
            'aria-label': 'Ver la boleta',
            title: 'Ver la boleta',
            on: { click: () => BOL.ver(e) },
          },
          (() => {
            const i = h('img', { alt: '' });
            FOT.lee(e.bo).then((v) => {
              if (v) i.src = v;
              else i.replaceWith('🧾');
            });
            return i;
          })(),
        )
      : h(
          'button',
          {
            class: 'qx bo0',
            type: 'button',
            'aria-label': 'Agregar foto de la boleta',
            title: 'Agregar foto de la boleta',
            on: { click: () => BOL.suma(e) },
          },
          '📷',
        );
  },
  async ver(e) {
    const v = await FOT.lee(e.bo),
      d = HAL.dia(
        'Boleta',
        h(
          'p',
          { class: 'm' },
          e.t ? HER.nt('span', e.t) : h('span', null, e.cat),
          HER.nt(
            'span',
            ' · ' + GAS.plata(e.m, e.cur) + ' · ' + HER.largo(e.f, { day: 'numeric', month: 'long', year: 'numeric' }),
          ),
        ),
        v
          ? h(
              'a',
              {
                class: 'bov',
                href: '#',
                on: {
                  click: (x) => {
                    x.preventDefault();
                    x.currentTarget.classList.toggle('amp');
                  },
                },
              },
              h('img', { src: v, alt: 'Foto de la boleta' }),
            )
          : h('p', { class: 'nota2' }, 'La foto todavía no llega a este equipo.'),
        h(
          'div',
          { class: 'links' },
          v ? HER.btn('Descargar', () => BOL.baja(e, v), 'ghost') : null,
          HER.btn(
            'Cambiar foto',
            () => {
              d.close();
              BOL.suma(e);
            },
            'ghost',
          ),
          HER.btn(
            'Quitar foto',
            () => {
              d.close();
              BOL.pon(e.id, null, 'Boleta quitada');
            },
            'ghost',
          ),
        ),
      );
  },
  async baja(e, v) {
    try {
      const b = NUB.de64(v.slice(v.indexOf(',') + 1)),
        x = /^data:image\/(\w+)/.exec(v)[1];
      await VJ.bajar('boleta-' + e.f + '.' + (x === 'jpeg' ? 'jpg' : x), b, 'image/' + x);
    } catch (_) {
      toast('No se descargó. Inténtalo de nuevo o ábrelo desde la dirección web del Atlas.');
    }
  },
  todas() {
    const L = HER.lee('gastos')
      .L.filter((e) => e.bo)
      .sort((a, b) => (a.f < b.f ? 1 : -1));
    HAL.dia(
      'Tus boletas',
      h(
        'div',
        { class: 'bog' },
        ...L.map((e) => {
          const b = h(
            'button',
            { type: 'button', on: { click: () => BOL.ver(e) } },
            h('i'),
            e.t ? HER.nt('b', e.t) : h('b', null, e.cat),
            HER.nt(
              'small',
              GAS.plata(e.m, e.cur) + ' · ' + HER.largo(e.f, { day: 'numeric', month: 'short' }).replace(/\./g, ''),
            ),
          );
          FOT.lee(e.bo).then((v) => {
            if (v) b.firstChild.style.backgroundImage = `url("${v}")`;
          });
          return b;
        }),
      ),
    );
  },
  /* las boletas de todos los viajes, también los cerrados */
  ids() {
    const G = HER.lee('gastos'),
      o = G.L.concat(G.E).map((e) => e.bo);
    TRI.lee().L.forEach((x) => {
      try {
        const g = x.d && x.d['atlas-gastos'];
        if (g) {
          const y: any = HER.sano.gastos(JSON.parse(g));
          y.L.concat(y.E).forEach((e) => o.push(e.bo));
        }
      } catch (e) {}
    });
    return o.filter(Boolean);
  },
};
