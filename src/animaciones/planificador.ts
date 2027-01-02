import { MOV } from './movimiento';
import { $ } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { HB } from '../pantallas/portada';
import { VIS } from '../viaje/vistas';

/* ===== Fase 1: huecos del planificador, sin cambiar el diseño ni las monedas ===== */
export const ACMF: any = {
  on: 0,
  parallax() {
    const hero = $('hero');
    if (!hero) return;
    if (MOV.quieto() || innerWidth < 700) {
      if (hero.classList.contains('px')) hero.style.backgroundPosition = HB.v && HB[S.c] ? '50% 6%' : '';
      hero.classList.remove('px');
      ['hName', 'hP', 'stats'].forEach((id) => {
        const e = $(id);
        if (e) e.style.transform = '';
      });
      return;
    }
    hero.classList.add('px');
    if (!ACMF.on) {
      ACMF.on = 1;
      addEventListener('scroll', ACMF.mueve, { passive: true });
      addEventListener('resize', () => ACMF.parallax());
    }
    ACMF.mueve();
  },
  mueve() {
    const hero = $('hero');
    if (!hero || hero.style.display === 'none' || !hero.classList.contains('px')) return;
    const y = Math.max(0, Math.min(scrollY, hero.offsetHeight)),
      b = HB.v && HB[S.c] ? 6 : 30;
    hero.style.backgroundPosition = y
      ? '50% calc(' + b + '% + ' + (y * 0.12).toFixed(1) + 'px)'
      : HB.v && HB[S.c]
        ? '50% 6%'
        : '';
    const t = $('hName'),
      p = $('hP');
    if (t) t.style.transform = 'translateY(' + y * 0.06 + 'px)';
    if (p) p.style.transform = 'translateY(' + y * 0.03 + 'px)';
  },
  barras(b) {
    /* solo al entrar a la vista: no se repite cada vez que se anota algo */
    if (!b || ACMF.vi === VIS.v) return;
    ACMF.vi = VIS.v;
    if (MOV.quieto()) return;
    b.querySelectorAll('.prog i,.prb i').forEach((i) =>
      i.animate([{ width: '0%' }, { width: i.style.width || '0%' }], { duration: 520, easing: MOV.curva }),
    );
    const n = b.querySelector('.gto .big,.prt .big');
    if (n) n.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
  },
};
