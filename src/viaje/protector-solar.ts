import { MOV } from '../animaciones/movimiento';
import { store } from '../nucleo/almacen';
import { h, sv } from '../nucleo/dom';
import { HER } from './herramientas';
import { DZ } from './ventana';
import { VIS } from './vistas';

/* --- protector solar: cada dos horas, y después de nadar o transpirar (Academia Estadounidense de Dermatología) --- */
export const SPF: any = {
  D: 72e5,
  t() {
    const v = store.get('solar', null),
      t = v && v.t;
    return typeof t === 'number' && t <= Date.now() + 6e4 && Date.now() - t < 432e5 ? t : 0;
  },
  anillo() {
    const c = sv('circle', { class: 'va', cx: '60', cy: '60', r: '50', pathLength: '100' }),
      R = h(
        'div',
        { class: 'dyr' },
        sv(
          'svg',
          { viewBox: '0 0 120 120', 'aria-hidden': 'true' },
          sv(
            'g',
            { class: 'ra' },
            ...Array.from({ length: 12 }, (_, i) => sv('path', { d: 'M60 1v7', transform: `rotate(${i * 30} 60 60)` })),
          ),
          sv('circle', { class: 'fo', cx: '60', cy: '60', r: '50' }),
          c,
        ),
        h('b', { 'data-nt': true }),
      );
    R.pon = () => {
      const t = SPF.t(),
        x = t ? Math.max(0, t + SPF.D - Date.now()) : 0;
      c.style.strokeDashoffset = 100 - (x / SPF.D) * 100;
      R.lastChild.textContent = !t
        ? '☀️'
        : x
          ? Math.floor(x / 36e5) + ':' + String(Math.floor(x / 6e4) % 60).padStart(2, '0')
          : '⏰';
      R.classList.toggle('ya', !!t && !x);
      return x;
    };
    return R;
  },
  pone() {
    HER.graba('solar', { t: Date.now() });
    SPF.av = 0;
  },
  caja() {
    if (!SPF.t()) return null;
    const R = SPF.anillo(),
      p = h('p', { class: 'm' }, R.pon() ? 'Falta esto para volver a ponértelo.' : 'Ya toca ponerse otra vez.');
    const iv = setInterval(() => {
      if (!R.isConnected) {
        clearInterval(iv);
        return;
      }
      p.textContent = R.pon() ? 'Falta esto para volver a ponértelo.' : 'Ya toca ponerse otra vez.';
    }, 15e3);
    return h(
      'div',
      { class: 'box' },
      h('h3', null, 'Protector solar'),
      h(
        'div',
        { class: 'dyf' },
        R,
        h(
          'div',
          null,
          p,
          h(
            'div',
            { class: 'links' },
            HER.btn(
              'Me lo puse',
              () => {
                SPF.pone();
                VIS.pinta();
              },
              'sm',
            ),
            HER.btn(
              'Quitar',
              () => {
                const a = store.get('solar', null);
                HER.graba('solar', { t: 0 });
                VIS.pinta();
                HER.deshacer('Recordatorio quitado', () => {
                  HER.graba('solar', a);
                  VIS.pinta();
                });
              },
              'ghost sm',
            ),
          ),
        ),
      ),
    );
  },
  abre() {
    const R = SPF.anillo(),
      es = h('p', { class: 'm', role: 'status' }),
      pin = () => {
        const x = R.pon();
        es.textContent = !SPF.t()
          ? 'Toca el botón cuando te lo pongas.'
          : x
            ? 'Falta esto para volver a ponértelo.'
            : 'Ya toca ponerse otra vez.';
        b2.hidden = !SPF.t();
        if (SPF.t() && !x && !SPF.av) {
          SPF.av = 1;
          if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
        }
      },
      b2 = HER.btn(
        'Quitar',
        () => {
          HER.graba('solar', { t: 0 });
          pin();
        },
        'ghost',
      ),
      d = DZ.dia(
        'Protector solar',
        h('p', { class: 'm' }, 'Te mostramos cuándo toca ponérselo de nuevo.'),
        h(
          'div',
          { class: 'dzc' },
          R,
          es,
          h(
            'div',
            { class: 'links', style: 'justify-content:center' },
            HER.btn('Me lo puse', () => {
              SPF.pone();
              pin();
              if (!MOV.quieto())
                R.animate([{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], { duration: 460, easing: MOV.curva });
            }),
            b2,
          ),
        ),
        h(
          'p',
          { class: 'nota2' },
          'Al aire libre, cada dos horas, y apenas sales del agua o si transpiras mucho.',
          ' ',
          h(
            'a',
            {
              class: 'lnk',
              href: 'https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/how-to-apply-sunscreen',
              target: '_blank',
              rel: 'noopener',
            },
            'Academia Estadounidense de Dermatología',
          ),
        ),
        h('p', { class: 'nota2' }, 'También lo verás en Hoy. El aviso aparece solo con el Atlas abierto.'),
      ),
      iv = setInterval(pin, 5000);
    d.addEventListener('close', () => {
      clearInterval(iv);
      if (VIS.v === 'hoy') VIS.pinta();
    });
    pin();
  },
};
