import { MOV } from './movimiento';
import { MVY } from './pagina-dos';
import { byCode } from '../datos/paises';
import { h, sv } from '../nucleo/dom';
import { VJ } from '../viaje/preparar';
import { SIL } from '../viaje/silencio';

/* --- animaciones nuevas, sutiles y que respetan ATMOV/prefers-reduced-motion vía MOV.quieto() --- */
export const MVZ = {
  /* 1. una brújula gira suavemente al entrar a la portada */
  brujula() {
    const h0 = document.querySelector('.hero h1');
    if (!h0 || MOV.quieto() || h0.parentElement.querySelector('.dybru')) return;
    const b = sv(
      'svg',
      { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: 'dybru' },
      sv('circle', { cx: '12', cy: '12', r: '9', fill: 'none' }),
      sv('path', { d: 'M12 4l3 7-3 1.5L9 11z' }),
    );
    h0.parentElement.style.position = h0.parentElement.style.position || 'relative';
    h0.parentElement.append(b);
    b.animate(
      [
        { transform: 'rotate(0deg)', opacity: 0 },
        { opacity: 1, offset: 0.15 },
        { transform: 'rotate(360deg)', opacity: 1 },
      ],
      { duration: 1400, easing: 'cubic-bezier(.3,.7,.2,1)' },
    ).onfinish = () => b.remove();
  },
  /* 2. un avión cruza la pantalla al cambiar de país */
  avionCruza() {
    if (MOV.quieto() || document.hidden) return;
    const av = h('i', { 'aria-hidden': 'true', 'data-nt': true, class: 'dyav' }, '✈️');
    document.body.append(av);
    av.animate(
      [
        { left: '-8%', top: '18%', transform: 'rotate(8deg)', opacity: 0 },
        { opacity: 1, offset: 0.12 },
        { opacity: 1, offset: 0.85 },
        { left: '108%', top: '10%', transform: 'rotate(8deg)', opacity: 0 },
      ],
      { duration: 1500, easing: 'ease-in-out' },
    ).onfinish = () => av.remove();
  },
  /* 3. ondas de agua sutiles tras el encabezado cuando el destino tiene costa o es una isla */
  ondas(c) {
    if (MOV.quieto()) return;
    const m = byCode[c];
    if (!m || !/isla|caribe|pac[ií]fico|ocean[ií]a/i.test(m.reg || '')) return;
    const cab = document.querySelector('.fichaCab, header.top');
    if (!cab || cab.querySelector('.dyond')) return;
    const o = h('div', { class: 'dyond', 'aria-hidden': 'true' });
    cab.appendChild(o);
    o.animate(
      [
        { opacity: 0, transform: 'translateY(6px)' },
        { opacity: 0.5, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-4px)' },
      ],
      { duration: 2600, iterations: 2 },
    ).onfinish = () => o.remove();
  },
  /* 4. un sello de pasaporte marca el país al quedar visitado */
  sello(e) {
    if (MOV.quieto() || !e) return;
    const s = h('div', { class: 'dysel', 'aria-hidden': 'true' }, '✔');
    ((e.closest && e.closest('.card,.ficha')) || document.body).append(s);
    s.animate(
      [
        { transform: 'scale(2.4) rotate(-18deg)', opacity: 0 },
        { transform: 'scale(1) rotate(-18deg)', opacity: 0.9, offset: 0.4 },
        { transform: 'scale(1) rotate(-18deg)', opacity: 0.9, offset: 0.75 },
        { opacity: 0 },
      ],
      { duration: 900, easing: 'cubic-bezier(.2,.9,.3,1)' },
    ).onfinish = () => s.remove();
  },
  arma() {
    MVZ.brujula();
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarMVZ() {
  VJ.propias.push(
    'atlas-solar',
    'atlas-agua',
    'atlas-cabina',
    'atlas-cargas',
    'atlas-retofotos',
    'atlas-precios-record',
    'atlas-tarjeta',
    'atlas-taxi',
    'atlas-silencio',
  );
  SIL.arma();
  MVY.arma();
  MVZ.arma();
}
