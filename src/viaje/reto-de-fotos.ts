import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { HER } from './herramientas';
import { JUE } from './juegos';
import { DZ } from './ventana';

/* --- reto de fotos: una idea por día --- */
export const FRT = {
  L: [
    'Algo rojo',
    'Una puerta linda',
    'Tu sombra',
    'Un reflejo',
    'Las manos de alguien trabajando',
    'El desayuno',
    'Una escalera',
    'Algo muy pequeño',
    'Una ventana con vida',
    'Tres cosas del mismo color',
    'Un cartel que no entiendes',
    'El cielo entre edificios',
    'Tus zapatos en un lugar nuevo',
    'Una textura',
    'Alguien riendo, con su permiso',
    'Un animal',
    'La luz de la mañana',
    'Una calle vacía',
    'Algo redondo',
    'Un mercado',
    'El mismo lugar de día y de noche',
    'Lluvia o agua',
    'Una sombra larga',
    'Tu comida favorita del viaje',
    'Un medio de transporte',
    'Algo muy antiguo',
    'Un detalle que nadie mira',
    'La vista desde tu habitación',
    'Una foto desde el suelo',
    'Un atardecer',
  ],
  lee() {
    const v = store.get('retofotos', null) || {},
      n = FRT.L.length,
      k = (x) => Number.isInteger(x) && x >= 0 && x < n,
      o =
        Array.isArray(v.o) && v.o.length === n && new Set(v.o).size === n && v.o.every(k)
          ? v.o
          : JUE.baraja(FRT.L.map((_, i) => i));
    return {
      o,
      h: (Array.isArray(v.h) ? v.h : []).filter(k).filter((x, i, a) => a.indexOf(x) === i),
      i: k(v.i) ? v.i : 0,
    };
  },
  abre() {
    const V = FRT.lee(),
      n = FRT.L.length,
      ta = h('div', { class: 'dyh' }, h('small', null, 'Hoy fotografía'), h('b'), h('span', { 'data-nt': true })),
      pu = h('div', { class: 'dyd', 'aria-hidden': 'true' }),
      sig = (s) => {
        for (let j = 1; j <= n; j++) {
          const i = (V.i + j * s + n) % n;
          if (!V.h.includes(V.o[i])) {
            V.i = i;
            return true;
          }
        }
        return false;
      },
      pin = (a?) => {
        const k = V.o[V.i],
          ya = V.h.includes(k);
        HER.graba('retofotos', V);
        ta.children[1].textContent = FRT.L[k];
        ta.children[2].textContent = V.h.length + ' / ' + n;
        ta.classList.toggle('ya', ya);
        b.disabled = ya;
        pu.replaceChildren(
          ...V.o.map((x, i) => h('i', { class: (V.h.includes(x) ? 'si' : '') + (i === V.i ? ' yo' : '') })),
        );
        if (a && !MOV.quieto())
          ta.animate(
            [
              { transform: 'perspective(700px) rotateY(80deg)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 420, easing: MOV.curva },
          );
      },
      b = HER.btn('Ya la tomé', () => {
        V.h.push(V.o[V.i]);
        if (!MOV.quieto()) {
          const f = h('i', { class: 'fl' });
          ta.append(f);
          f.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.12 }, { opacity: 0 }], { duration: 620 }).onfinish =
            () => f.remove();
        }
        pin();
        if (V.h.length === n) {
          ANI.fiesta(ta, 60);
          toast('¡Completaste los 30 retos!');
          return;
        }
        setTimeout(
          () => {
            if (ta.isConnected && V.h.includes(V.o[V.i])) {
              sig(1);
              pin(1);
            }
          },
          MOV.quieto() ? 500 : 900,
        );
      });
    DZ.dia(
      'Reto de fotos',
      h('p', { class: 'm' }, 'Treinta ideas para mirar el viaje con otros ojos.'),
      ta,
      pu,
      h(
        'div',
        { class: 'links' },
        b,
        HER.btn(
          'Otra idea',
          () => {
            if (sig(1)) pin(1);
          },
          'ghost',
        ),
        HER.btn(
          'Empezar de nuevo',
          () => {
            const A = { o: V.o, h: V.h, i: V.i };
            Object.assign(V, { o: JUE.baraja(V.o), h: [], i: 0 });
            pin(1);
            HER.deshacer('Reto reiniciado', () => {
              Object.assign(V, A);
              HER.graba('retofotos', V);
              if (ta.isConnected) pin();
            });
          },
          'ghost',
        ),
      ),
      h('p', { class: 'nota2' }, 'Toma las fotos con la cámara de tu teléfono. Aquí solo se marca lo que ya hiciste.'),
    );
    pin();
  },
};
