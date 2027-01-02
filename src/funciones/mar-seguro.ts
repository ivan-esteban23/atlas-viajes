import { ACM9 } from '../animaciones/copiloto-10';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { PLAN } from '../nucleo/plan';
import { MNO } from '../viaje/a-mano';
import { R10 } from '../viaje/ayudas-ronda-10';
import { DZ } from '../viaje/ventana';

/* 4. Mar seguro */
export const MRS = {
  k: 'r10-mar',
  /* los colores de cada bandera: dos partidas a la mitad o en cuatro cuadros */
  C: {
    ve: '#1f8a3a',
    ro: '#c62828',
    am: '#e8b400',
    mo: '#6a1b9a',
    az: '#1565c0',
    ra: 'linear-gradient(#c62828 50%,#f2c200 50%)',
    nb: 'conic-gradient(#fff 25%,#111 0 50%,#fff 0 75%,#111 0)',
    rb: 'conic-gradient(#fff 25%,#c62828 0 50%,#fff 0 75%,#c62828 0)',
    ac: 'radial-gradient(circle,#111 32%,#e8b400 35%)',
    rr: 'linear-gradient(90deg,#c62828 44%,#fff 44% 56%,#c62828 56%)',
    na: '#ef6c00',
  },
  B: {
    CL: {
      n: 'DIRECTEMAR',
      u: 'https://www.directemar.cl/directemar/autoridad-maritima-inicio-temporada-estival-2022-2023',
      f: [
        ['ve', 'Verde: playa apta para el baño, dentro del área de seguridad.'],
        ['ro', 'Roja: playa no apta para el baño.'],
      ],
    },
    GB: {
      n: 'RNLI',
      u: 'https://rnli.org/safety/beach-safety/flags-and-signs',
      f: [
        ['ra', 'Roja y amarilla: zona vigilada, la más segura para nadar.'],
        ['ro', 'Roja: peligro. No entrar al agua.'],
        ['nb', 'Negra y blanca a cuadros: zona de tablas y kayaks. Ahí no se nada.'],
        ['na', 'Manga de viento naranja: viento fuerte o hacia el mar. No usar inflables.'],
      ],
    },
    US: {
      n: 'USLA',
      u: 'https://www.usla.org/page/beach-warning-flags',
      f: [
        ['rr', 'Dos rojas: agua cerrada al público.'],
        ['ro', 'Roja: peligro alto. Oleaje o corrientes fuertes.'],
        ['am', 'Amarilla: peligro medio. Oleaje o corrientes moderadas.'],
        ['ra', 'Roja y amarilla: zona con salvavidas, se permite nadar.'],
        ['mo', 'Morada: animales marinos que pueden causar heridas leves. No avisa de tiburones.'],
        ['rb', 'Roja y blanca a cuadros: evacuación. Salir del agua.'],
        ['nb', 'Negra y blanca a cuadros: zona de tablas y otras embarcaciones sin motor.'],
        ['ac', 'Amarilla con círculo negro: prohibidas las tablas.'],
      ],
    },
    AU: {
      n: 'Gobierno de Queensland',
      u: 'https://www.qld.gov.au/emergency/safety/recreation/beach-safety',
      f: [
        ['ra', 'Roja y amarilla: zona vigilada, la más segura para nadar.'],
        ['ro', 'Roja: playa cerrada. No entrar al agua.'],
        ['am', 'Amarilla: peligros posibles en el agua. Lee el cartel que está al lado.'],
        ['rb', 'Roja y blanca a cuadros: evacuación. Salir del agua.'],
        ['az', 'Azul: zona reservada para surf.'],
      ],
    },
    ES: {
      n: 'Decreto 116/2018 de Canarias',
      u: 'https://www.iberley.es/legislacion/articulo-9-medidas-aplicacion-normas-instrucciones-seguridad-humana-coordinacion-emergencias-ordinarias-proteccion-civil-playas-zonas-bano-maritimas',
      f: [
        ['ve', 'Verde: baño libre.'],
        ['am', 'Amarilla: playa peligrosa, el baño tiene restricciones.'],
        ['ro', 'Roja: prohibido bañarse.'],
      ],
    },
  },
  /* referencia cuando no hay sistema confirmado; el verde quedó fuera del estándar internacional */
  R: [
    ['ro', 'Roja: peligro alto o baño prohibido. No entres.'],
    ['am', 'Amarilla: peligro medio. Precaución.'],
    ['ra', 'Roja y amarilla: zona con salvavidas.'],
    ['mo', 'Morada: animales marinos que pueden causar heridas.'],
    ['ve', 'Verde: no es parte del estándar internacional. En algunos lugares indica mar calmo.'],
  ],
  cual: (c) => (c === 'SC' || c === 'WA' ? 'GB' : MRS.B[c] ? c : ''),
  abre() {
    const V = R10.lee(MRS.k);
    let c = V.c || PLAN.order.find((x) => MNO.J[x]) || DZ.casa();
    const out = h('div'),
      ban = h('div', { class: 'r5ban' }),
      pin = () => {
        R10.gr(MRS.k, { c });
        const k = MRS.cual(c),
          B = MRS.B[k];
        ban.replaceChildren(
          ...(B ? B.f : MRS.R).map(([col, t]) =>
            h('span', null, h('i', { style: 'background:' + MRS.C[col] }), h('span', null, t)),
          ),
        );
        ACM9.bandera(ban.querySelector('i'));
        out.replaceChildren(
          h(
            'p',
            { class: 'm' },
            !B
              ? 'No confirmé el sistema de banderas de este país. Lo de arriba es una referencia internacional: puede cambiar de un lugar a otro.'
              : c === 'ES'
                ? 'Este es el sistema de Canarias. Otras comunidades de España pueden usar otras banderas.'
                : c === 'AU'
                  ? 'Este es el sistema de Queensland. Otros estados pueden usar otras banderas.'
                  : c === 'US'
                    ? 'Es el sistema que recomienda la asociación de salvavidas. Cada playa puede usar solo una parte.'
                    : [h('span', null, 'Sistema confirmado para '), h('span', null, IDM.nom(c)), h('span', null, '.')],
          ),
          R10.fuente((B || MRS.B.US).n, (B || MRS.B.US).u),
          h(
            'p',
            { class: 'm' },
            'Manda el salvavidas del lugar. Si no hay bandera o no estás seguro, no entres al agua.',
          ),
          h('h4', null, 'Si te agarra una corriente de resaca'),
          h(
            'ul',
            null,
            h('li', null, 'No luches contra la corriente: gasta energía.'),
            h('li', null, 'Mantén la calma y flota.'),
            h('li', null, 'Nada en paralelo a la costa hasta salir de la corriente.'),
            h('li', null, 'Luego nada hacia la orilla. Si no puedes, pide ayuda.'),
            h('li', null, 'No entres al agua a rescatar a otra persona: pide ayuda a un salvavidas.'),
          ),
          R10.fuente('NOAA, corrientes de resaca', 'https://www.nhc.noaa.gov/rip-currents/survive.html'),
        );
      },
      pais = DZ.paises(c, (v) => {
        c = v;
        pin();
      });
    DZ.dia(
      'Mar seguro',
      R10.caja(
        h('p', { class: 'm' }, 'Qué significa cada bandera y qué hacer si una corriente te aleja de la orilla.'),
        h('label', { class: 'field' }, 'País', pais),
        ban,
        out,
      ),
    ).classList.add('r5f5');
    pin();
  },
};
