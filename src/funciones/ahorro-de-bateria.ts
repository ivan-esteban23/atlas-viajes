import { MOV } from '../animaciones/movimiento';
import { CMI } from './cerca-de-mi';
import { h } from '../nucleo/dom';
import { AVI } from '../viaje/avisos';
import { CGA } from '../viaje/bateria-externa';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* --- batería --- */
export const BTR: any = {
  b: null,
  async lee() {
    if (!BTR.b && (navigator as any).getBattery)
      try {
        BTR.b = await (navigator as any).getBattery();
        ['levelchange', 'chargingchange'].forEach((k) =>
          BTR.b.addEventListener(k, () => {
            AVI.re();
            if (BTR.pin) BTR.pin();
          }),
        );
      } catch (e) {}
    return BTR.b;
  },
  aviso() {
    const b = BTR.b;
    return b && !b.charging && b.level <= 0.2
      ? [
          {
            k: 'bt',
            i: '🪫',
            u: b.level <= 0.1,
            n: [h('span', null, 'Te queda poca batería:'), HER.nt('b', ' ' + Math.round(b.level * 100) + ' %')],
            b: ['Ahorrar', () => BTR.abre()],
            go: () => BTR.abre(),
          },
        ]
      : [];
  },
  C: [
    ['🔅', 'Baja el brillo y usa el modo oscuro.'],
    ['🔋', 'Activa el ahorro de batería del teléfono.'],
    ['✈️', 'Pon modo avión cuando no necesites señal: buscar red gasta mucho.'],
    ['🗺️', 'Descarga el mapa de la ciudad antes de salir.'],
    ['📸', 'Cierra la cámara y los videos entre foto y foto.'],
    ['📝', 'Anota en papel la dirección de tu hotel y un teléfono de contacto.'],
  ],
  async abre() {
    await BTR.lee();
    const c = h('div'),
      pin = (BTR.pin = () => {
        if (!c.isConnected && c.children.length) {
          BTR.pin = null;
          return;
        }
        const b = BTR.b,
          n = b ? Math.round(b.level * 100) : 0,
          mo = !MOV.quieto();
        c.replaceChildren(
          b
            ? h(
                'div',
                { class: 'fzt' + (n <= 20 && !b.charging ? ' ojo' : '') },
                HER.nt('i', b.charging ? '⚡' : n <= 20 ? '🪫' : '🔋'),
                HER.nt('strong', n + ' %'),
                h('div', { class: 'fzb', 'aria-hidden': 'true' }, h('i', { style: 'width:' + n + '%' })),
                h('span', null, b.charging ? 'Cargando' : n <= 20 ? 'Conviene ahorrar desde ahora' : 'Vas bien'),
              )
            : h(
                'p',
                { class: 'avi1' },
                'Este navegador no deja ver la batería (pasa en iPhone, Safari y Firefox). Los consejos sirven igual.',
              ),
          h('ul', { class: 'psl' }, ...BTR.C.map(([i, t]) => h('li', null, HER.nt('i', i), h('span', null, t)))),
          h(
            'div',
            { class: 'links' },
            HER.btn('Dónde cargar cerca', () => CMI.abre('carga')),
            HER.btn('¿Cuántas cargas me quedan?', () => CGA.abre(), 'ghost'),
            mo ? HER.btn('Apagar las animaciones del Atlas', () => (ATMOV as any).pone(false), 'ghost') : null,
          ),
        );
      });
    DZ.dia(
      'Ahorro de batería',
      h('p', { class: 'm' }, 'Para que el teléfono te dure hasta volver.'),
      c,
      FZ.nota(
        'Con el Atlas abierto te aviso al bajar del 20 %. Una página web no puede activar el ahorro del teléfono: eso se hace en sus ajustes.',
      ),
    );
    pin();
  },
};
