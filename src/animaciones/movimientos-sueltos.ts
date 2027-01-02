import { MVO } from './cuarta-tanda';
import { VID } from './escenas';
import { MOV } from './movimiento';
import { MAN } from '../datos/paises';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { gpq } from '../pantallas/buscador';
import { AHO } from '../viaje/ahorro';
import { DIA } from '../viaje/diario';
import { HAL } from '../viaje/encontrar-destino';
import { JUE } from '../viaje/juegos';
import { PAS } from '../viaje/pasaporte';
import { VJ } from '../viaje/preparar';
import { VIS } from '../viaje/vistas';

/* --- movimientos sueltos de esta tanda --- */
export const FJA: any = {
  /* el ahorro es un frasco que se llena desde donde estaba, con monedas si se acaba de sumar */
  frasco(p) {
    const a = h('i'),
      t = h('b', { 'data-nt': true }, Math.floor(Math.min(1, p) * 100) + '%'),
      f = h('div', { class: 'fja', 'aria-hidden': 'true' }, a, t),
      de = FJA.p,
      y = (v) => (a.style.height = Math.min(100, v * 100) + '%');
    FJA.p = p;
    y(MOV.quieto() ? p : de || 0);
    if (!MOV.quieto())
      VID.alVer(f, () => {
        requestAnimationFrame(() => requestAnimationFrame(() => y(p)));
        if (de != null && p > de) FJA.cae(f);
      });
    return f;
  },
  /* lleva al ahorro, que está dentro de Gastos */
  ahorra(n?) {
    if (n == null) {
      AHO.ab = 1;
      VIS.ver('gastos');
    }
    const e: any = document.querySelector('#vw-gastos .aho');
    if (e) {
      e.open = true;
      e.scrollIntoView({ behavior: MOV.quieto() ? 'auto' : 'smooth', block: 'center' });
    } else if ((n || 0) < 20) setTimeout(() => FJA.ahorra((n || 0) + 1), 150);
  },
  /* una moneda cae dentro del frasco */
  cae(f) {
    if (MOV.quieto()) return;
    [0, 1, 2].forEach((i) => {
      const m = h('em', { style: `left:${34 + i * 14}%` });
      f.append(m);
      m.animate(
        [
          { transform: 'translateY(-70px) rotateY(0)', opacity: 0 },
          { opacity: 1, offset: 0.25 },
          { transform: `translateY(${f.clientHeight - 40}px) rotateY(720deg)`, opacity: 1, offset: 0.85 },
          { transform: `translateY(${f.clientHeight - 30}px) rotateY(760deg)`, opacity: 0 },
        ],
        { duration: 900, delay: i * 130, easing: 'cubic-bezier(.5,0,.9,.7)', fill: 'both' },
      ).onfinish = () => m.remove();
    });
  },
  /* la carta se dobla y se va al sobre */
  sella(t) {
    if (MOV.quieto() || !t) return;
    const r = t.getBoundingClientRect(),
      s = h(
        'div',
        {
          class: 'fjz',
          'aria-hidden': 'true',
          'data-nt': true,
          style: `left:${r.left + r.width / 2 - 34}px;top:${r.top + r.height / 2 - 34}px`,
        },
        '💌',
      );
    MVO.capa().append(s);
    t.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: 'perspective(700px) rotateX(-70deg) scale(.4)', opacity: 0, offset: 0.5 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 900, easing: MOV.curva },
    );
    s.animate(
      [
        { transform: 'scale(0)' },
        { transform: 'scale(1.2)', offset: 0.4 },
        { transform: 'scale(1)', offset: 0.6 },
        { transform: 'translateY(-170px) scale(.7)', opacity: 0 },
      ],
      { duration: 1250, delay: 180, easing: 'ease-in-out', fill: 'both' },
    ).onfinish = () => s.remove();
  },
  /* al marcar un país como visitado, su timbre golpea la pantalla */
  timbra(c) {
    if (MOV.quieto() || document.hidden) return;
    let t;
    try {
      t = PAS.timbre(c, '');
    } catch (e) {
      return;
    }
    const w = h('div', { class: 'fjk', 'aria-hidden': 'true' }, t);
    MVO.capa().append(w);
    w.animate(
      [
        { opacity: 0, transform: 'scale(2.8) rotate(14deg)' },
        { opacity: 1, transform: 'scale(.94) rotate(-6deg)', offset: 0.16, easing: 'ease-out' },
        { opacity: 1, transform: 'scale(1) rotate(-5deg)', offset: 0.24 },
        { opacity: 1, transform: 'scale(1) rotate(-5deg)', offset: 0.78 },
        { opacity: 0, transform: 'scale(1.04) rotate(-5deg)' },
      ],
      { duration: 1700, easing: 'cubic-bezier(.6,0,.9,.5)' },
    ).onfinish = () => w.remove();
  },
  /* en el buscador, el ejemplo se escribe solo mientras está vacío */
  escribe(i) {
    if (MOV.quieto() || i._mv) return;
    const p0 = i.placeholder,
      N = JUE.baraja(MAN)
        .slice(0, 8)
        .map((m) => IDM.nom(m.code));
    let k = 0,
      n = 0,
      e = 12,
      b = 0;
    i._mv = setInterval(() => {
      if (i.value || document.activeElement !== i || !i.offsetParent) {
        clearInterval(i._mv);
        i._mv = 0;
        i.placeholder = p0;
        return;
      }
      if (e > 0) {
        e--;
        return;
      }
      const t = [...N[k % N.length]];
      n += b ? -1 : 1;
      i.placeholder = t.slice(0, n).join('') + (n ? '|' : '') || ' ';
      if (!b && n >= t.length) {
        b = 1;
        e = 14;
      } else if (b && n <= 0) {
        b = 0;
        k++;
        e = 3;
      }
    }, 85);
  },
  arma() {
    const dc = DIA.cambia;
    DIA.cambia = function (c) {
      const a = DIA.vis().has(c),
        r = dc.call(DIA, c);
      if (!a && DIA.vis().has(c)) FJA.timbra(c);
      return r;
    };
    gpq.addEventListener('focus', () => FJA.escribe(gpq));
    /* el índice de funciones: los iconos saltan en orden */
    const hd = HAL.dia;
    HAL.dia = function () {
      const d = hd.apply(HAL, arguments);
      if (!MOV.quieto())
        requestAnimationFrame(() => {
          if (d.matches('.fud'))
            [...d.querySelectorAll('.fun>i')]
              .slice(0, 18)
              .forEach((e, i) =>
                e.animate(
                  [
                    { transform: 'scale(0) rotate(-40deg)' },
                    { transform: 'scale(1.2) rotate(6deg)', offset: 0.65 },
                    { transform: 'none' },
                  ],
                  { duration: 460, delay: 90 + i * 32, easing: MOV.curva, fill: 'backwards' },
                ),
              );
        });
      return d;
    };
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarFJA() {
  VJ.propias.push('atlas-letrero', 'atlas-ruleta', 'atlas-cartas', 'atlas-bingo');
  FJA.arma();
}
