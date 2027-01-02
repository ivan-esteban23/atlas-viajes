import { ANI } from '../animaciones/nuevas';
import { byCode } from '../datos/paises';
import { openCountry } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { PLAN } from '../nucleo/plan';
import { CAL } from './calendario';
import { HER } from './herramientas';
import { VIS } from './vistas';

/* ===== antes de salir: trámites con plazo, contados desde el día de partida ===== */
export const TRA: any = {
  T: [
    [
      90,
      'pas',
      'Revisa tu pasaporte',
      'Muchos países piden que siga vigente 6 meses después de entrar. Renovarlo puede tomar semanas.',
    ],
    [
      90,
      'visa',
      'Visas y permisos de entrada',
      'Mira la parte «Visas y salud» y confirma en la web oficial de cada país.',
    ],
    [90, 'vuelo', 'Compra los pasajes', 'Compara con fechas cercanas y revisa si incluyen maleta.'],
    [
      60,
      'vac',
      'Pregunta por las vacunas',
      'Algunas se ponen varias semanas antes del viaje. Consulta a un centro de salud.',
    ],
    [60, 'aloj', 'Reserva dónde dormir', 'Al menos las primeras noches y las fechas de más demanda.'],
    [60, 'ent', 'Entradas con cupo', 'Museos, trenes, parques y tours populares se agotan.'],
    [30, 'seg', 'Contrata un seguro de viaje', 'Revisa el monto médico: algunos países exigen un mínimo.'],
    [30, 'lic', 'Permiso para conducir', 'Si vas a arrendar auto, averigua si piden licencia internacional.'],
    [30, 'men', 'Si viajan menores', 'Revisa qué autorización necesitan para salir del país.'],
    [30, 'tar', 'Tus tarjetas', 'Avisa a tu banco, revisa las comisiones y los límites en el extranjero.'],
    [14, 'sim', 'Internet para el viaje', 'Compra una eSIM o consulta el roaming de tu compañía.'],
    [14, 'rem', 'Remedios y recetas', 'Lleva para todo el viaje, con la receta y en su envase.'],
    [14, 'map', 'Mapas y Atlas sin internet', 'Descarga los mapas en Google Maps y guarda tus países en Plan.'],
    [7, 'cop', 'Copias de tus documentos', 'Guarda una en la nube y deja otra con alguien de confianza.'],
    [7, 'efe', 'Algo de efectivo', 'Para el primer transporte y una comida.'],
    [7, 'cas', 'Tu casa', 'Plantas, mascotas, correo y cuentas por pagar.'],
    [1, 'chk', 'Haz el check-in', 'Y guarda la tarjeta de embarque en el teléfono.'],
    [1, 'car', 'Carga todo', 'Teléfono, batería externa y audífonos.'],
    [1, 'cer', 'Cierra la casa', 'Gas, agua, ventanas y basura.'],
  ],
  G: {
    90: 'Tres meses antes',
    60: 'Dos meses antes',
    30: 'Un mes antes',
    14: 'Dos semanas antes',
    7: 'Una semana antes',
    1: 'El día antes',
  },
  fe: (n) => {
    if (!HER.esF(PLAN.ini)) return '';
    const f = HER.fecha(PLAN.ini);
    return HER.iso(new Date(f.getFullYear(), f.getMonth(), f.getDate() - n));
  },
  lista(V) {
    return TRA.T.filter((x) => !V.off[x[1]])
      .map(([n, id, t, d]) => ({ n, id, t, d }))
      .concat(V.own.map((x) => ({ ...x, mio: 1 })));
  },
  pinta(b, q) {
    const V = HER.lee('tramites'),
      L = TRA.lista(V),
      hoy = HER.iso(new Date()),
      con = HER.esF(PLAN.ini),
      gr = (m?) => {
        if (!HER.graba('tramites', V)) return false;
        if (m) TRA.pinta(b, q);
        return true;
      };
    const an = ANI.anillo(),
      num = h('b'),
      av = h('p', { class: 'm', role: 'status' }),
      falta = () => {
        const n = L.filter((x) => V.chk[x.id]).length,
          at = con ? L.filter((x) => !V.chk[x.id] && TRA.fe(x.n) < hoy).length : 0;
        an.pon(n / (L.length || 1));
        num.textContent = n === L.length ? 'Todo listo para salir' : n + ' de ' + L.length + ' cosas listas';
        av.textContent =
          n === L.length
            ? 'Buen viaje.'
            : at
              ? at === 1
                ? '1 cosa ya debería estar hecha.'
                : at + ' cosas ya deberían estar hechas.'
              : con
                ? 'Vas a tiempo.'
                : 'Pon la fecha de partida y cada cosa tendrá su plazo.';
        return n === L.length;
      };
    const fila = (x) =>
      h(
        'div',
        { class: 'eit' },
        h(
          'label',
          null,
          h('input', {
            type: 'checkbox',
            checked: V.chk[x.id] ? '' : null,
            on: {
              change: (e) => {
                const y = e.target.checked;
                y ? (V.chk[x.id] = 1) : delete V.chk[x.id];
                if (!gr()) {
                  e.target.checked = !y;
                  y ? delete V.chk[x.id] : (V.chk[x.id] = 1);
                }
                if (falta() && y) ANI.fiesta(an.e);
              },
            },
          }),
          h(
            'span',
            null,
            x.mio ? HER.nt('b', x.t) : h('b', null, h('span', null, x.t)),
            x.d ? h('small', null, x.d) : null,
          ),
        ),
        h(
          'button',
          {
            class: 'qx',
            type: 'button',
            'aria-label': 'Quitar de la lista',
            title: 'Quitar de la lista',
            on: {
              click: () => {
                const a = JSON.stringify(V);
                if (x.mio) V.own = V.own.filter((y) => y.id !== x.id);
                else V.off[x.id] = 1;
                delete V.chk[x.id];
                gr(1);
                HER.deshacer('Quitado de la lista', () => {
                  HER.graba('tramites', JSON.parse(a));
                  VIS.pinta();
                });
              },
            },
          },
          '✕',
        ),
      );
    const tx = h('input', {
        type: 'text',
        maxlength: '80',
        autocomplete: 'off',
        placeholder: 'Ej.: pagar el arriendo, cortar el pelo',
      }),
      gs = h(
        'select',
        null,
        ...Object.keys(TRA.G)
          .sort((x, y) => (y as any) - (x as any))
          .map((n) => h('option', { value: n }, TRA.G[n])),
      );
    gs.value = '7';
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Antes de salir'),
          h('p', { class: 'm' }, 'Lo que conviene resolver, con su plazo según tu fecha de partida.'),
        ),
        CAL.campo(),
      ),
      h('div', { class: 'box tra0' }, an.e, h('div', null, num, av)),
      q.C.length
        ? h(
            'div',
            { class: 'box', style: 'margin-bottom:20px' },
            h('h3', null, 'Requisitos de tus países'),
            h('p', { class: 'm' }, 'Visa, vacunas, enchufe e internet de cada uno, con sus fuentes.'),
            h(
              'div',
              { class: 'links' },
              ...q.C.map((c) => HER.btn(byCode[c].name, () => openCountry(c, 'cuando'), 'ghost sm')),
            ),
          )
        : '',
      h(
        'div',
        { class: 'egr' },
        ...Object.keys(TRA.G)
          .sort((x, y) => (y as any) - (x as any))
          .map((n) => [+n, L.filter((x) => x.n === +n)])
          .filter((x) => (x[1] as any).length)
          .map(([n, X]) => {
            const f = TRA.fe(n),
              tar = con && f < hoy && (X as any).some((x) => !V.chk[x.id]);
            return h(
              'div',
              { class: 'box' + (tar ? ' tar' : '') },
              h(
                'h3',
                null,
                h('span', null, TRA.G[n as any]),
                f ? HER.nt('small', HER.largo(f, { day: 'numeric', month: 'long' })) : null,
              ),
              ...(X as any).map(fila),
            );
          }),
      ),
      h(
        'form',
        {
          class: 'box',
          style: 'margin-top:20px',
          on: {
            submit: (e) => {
              e.preventDefault();
              const t = tx.value.trim();
              if (!t) {
                tx.focus();
                return;
              }
              V.own.push({ id: 't' + HER.id(), n: +gs.value, t });
              gr(1);
              const i = b.querySelector('form input[type=text]');
              if (i) i.focus({ preventScroll: true });
            },
          },
        },
        h('h3', null, 'Agregar algo tuyo'),
        h(
          'div',
          { class: 'fila2' },
          h('label', { class: 'field' }, 'Qué falta hacer', tx),
          h('label', { class: 'field' }, 'Cuándo', gs),
          h('button', { class: 'btn', type: 'submit' }, 'Agregar'),
        ),
      ),
      Object.keys(V.off).length
        ? h(
            'div',
            { class: 'links' },
            HER.btn(
              'Recuperar lo que quitaste',
              () => {
                V.off = {};
                gr(1);
              },
              'ghost sm',
            ),
          )
        : '',
    );
    falta();
  },
};
