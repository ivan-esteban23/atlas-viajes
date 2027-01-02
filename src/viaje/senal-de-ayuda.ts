import { MOV } from '../animaciones/movimiento';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MNO } from './a-mano';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- señal de ayuda: SOS en morse con sonido y luz lenta --- */
export const AUX = {
  U: 260,
  M: [1, 0, 1, 0, 1, 0, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
  async abre() {
    const ok = await DZ.mapa(),
      c = await DZ.primero(),
      E = ok && MNO.J[c] ? MNO.J[c].e : [],
      [g, ...R] = E,
      L = [
        ...(g ? [['Emergencias', g]] : []),
        ...R.map((x, i) => (x && x !== g ? [MNO.TE[i][0], x] : null)).filter(Boolean),
      ];
    let m = 'todo';
    DZ.dia(
      'Señal de ayuda',
      h(
        'p',
        { class: 'm' },
        'Llama primero si tienes señal. Esto sirve para que te encuentren cuando estás cerca de otras personas.',
      ),
      L.length
        ? h(
            'div',
            null,
            HER.nt('p', IDM.nom(c)),
            h(
              'div',
              { class: 'links' },
              ...L.map(([t, x]) =>
                h('a', { class: 'btn ghost', href: 'tel:' + x }, h('span', null, t), HER.nt('span', ' ' + x)),
              ),
            ),
          )
        : null,
      h(
        'div',
        { style: 'margin:20px 0' },
        DZ.gr(
          'Señal',
          [
            ['todo', 'Sonido y luz'],
            ['son', 'Solo sonido'],
            ['luz', 'Solo luz'],
          ],
          m,
          (v) => (m = v),
        ),
      ),
      h(
        'div',
        { class: 'links' },
        HER.btn('Enviar SOS', () => AUX.va(m)),
      ),
      h(
        'p',
        { class: 'nota2' },
        'La pantalla parpadea despacio, dos veces por segundo. Si las luces te hacen mal, usa solo sonido. Sube el volumen al máximo.',
      ),
    );
  },
  va(m) {
    let i = 0,
      iv = 0,
      au = null,
      os = null,
      ga = null,
      pa = null;
    const q = MOV.quieto(),
      d = h(
        'dialog',
        { class: 'dzs', 'aria-label': 'Señal de ayuda' },
        h('div', { class: 'on', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
        h('b', { 'data-nt': true }, 'SOS'),
        h('button', { type: 'button', class: 'btn', on: { click: () => d.close() } }, 'Detener'),
      );
    if (m !== 'luz')
      try {
        au = new (window.AudioContext || (window as any).webkitAudioContext)();
        os = au.createOscillator();
        ga = au.createGain();
        au._sos = 1;
        os.type = 'square';
        os.frequency.value = 2900;
        ga.gain.value = 0;
        os.connect(ga).connect(au.destination);
        os.start();
        au.resume();
      } catch (e) {
        au = null;
      }
    const pulso = () => {
      const y = AUX.M[i++ % AUX.M.length];
      if (ga) ga.gain.setTargetAtTime(y ? 0.5 : 0, au.currentTime, 0.004);
      if (m !== 'son' && !q) d.classList.toggle('lu', !!y);
    };
    if (m !== 'son' && q) d.classList.add('lu');
    if (m === 'son') d.classList.add('mu');
    d.addEventListener('close', () => {
      clearInterval(iv);
      if (au) au.close().catch(() => {});
      if (pa) pa.release().catch(() => {});
      d.remove();
    });
    document.body.append(d);
    d.showModal();
    pulso();
    iv = setInterval(pulso, AUX.U);
    if (navigator.wakeLock)
      navigator.wakeLock
        .request('screen')
        .then((x) => {
          if (d.isConnected) pa = x;
          else x.release();
        })
        .catch(() => {});
    return d;
  },
};
