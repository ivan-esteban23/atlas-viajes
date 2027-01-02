import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- apaga sonido/vibración de las funciones del Atlas que lo usan, con un toque --- */
export const SIL: any = {
  G: new Set(),
  v: () => store.get('silencio', false) === true,
  aplica() {
    const s = SIL.v();
    for (const r of [...SIL.G]) {
      const g = (r as any).deref();
      if (g) g.gain.value = s ? 0 : 1;
      else SIL.G.delete(r);
    }
    if (s && 'speechSynthesis' in window) speechSynthesis.cancel();
  },
  avisa() {
    if (Date.now() - (SIL.t || 0) > 8e3) {
      SIL.t = Date.now();
      toast('Silencio total está activado');
    }
  },
  arma() {
    if (navigator.vibrate) {
      const o = navigator.vibrate.bind(navigator);
      try {
        navigator.vibrate = (x) => (SIL.v() ? false : o(x));
      } catch (e) {}
    }
    /* todo lo que va a los parlantes pasa antes por un volumen común de cada contexto */
    if (window.AudioNode && window.AudioDestinationNode && window.WeakRef) {
      const o = AudioNode.prototype.connect,
        W = new WeakMap();
      AudioNode.prototype.connect = function (d, ...r) {
        if (
          !(d instanceof AudioDestinationNode) ||
          (d.context as any)._sos ||
          (window.OfflineAudioContext && d.context instanceof OfflineAudioContext)
        )
          return o.call(this, d, ...r);
        const c = d.context;
        let g = W.get(c);
        if (!g) {
          g = c.createGain();
          g.gain.value = SIL.v() ? 0 : 1;
          o.call(g, d);
          W.set(c, g);
          SIL.G.add(new WeakRef(g));
        }
        if (SIL.v()) SIL.avisa();
        o.call(this, g, ...r);
        return d;
      };
    }
    if ('speechSynthesis' in window) {
      const o = speechSynthesis.speak.bind(speechSynthesis);
      try {
        speechSynthesis.speak = (u) => {
          if (SIL.v()) {
            u.volume = 0;
            SIL.avisa();
          }
          o(u);
        };
      } catch (e) {}
    }
    const pl = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (SIL.v()) {
        this.muted = true;
        this._sil = 1;
        if (this.tagName === 'AUDIO') SIL.avisa();
      } else if (this._sil) {
        this.muted = false;
        this._sil = 0;
      }
      return pl.call(this);
    };
  },
  abre() {
    const sw = h('input', { type: 'checkbox' }),
      es = h('p', { class: 'm', role: 'status' }),
      pin = () =>
        (es.textContent = sw.checked
          ? 'Sonidos y vibración del Atlas apagados.'
          : 'Sonidos y vibración activados cuando cada función los use.');
    sw.checked = SIL.v();
    sw.addEventListener('change', () => {
      HER.graba('silencio', sw.checked);
      SIL.aplica();
      pin();
    });
    DZ.dia(
      'Silencio total',
      h(
        'p',
        { class: 'm' },
        'Apaga de una vez los sonidos y la vibración de las funciones del Atlas que los usan (no afecta el volumen del teléfono).',
      ),
      h('label', { class: 'trc' }, sw, h('span', null, 'Silenciar todo')),
      es,
      h('p', { class: 'nota2' }, 'La Señal de ayuda suena siempre, por seguridad.'),
    );
    pin();
  },
};
