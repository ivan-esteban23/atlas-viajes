import { MVI } from '../animaciones/ventanas';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { kmd } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { AGE } from './agenda';
import { VLO } from './dia-del-vuelo';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { VIS } from './vistas';
import { VOL } from './volver-aqui';

/* --- hora de volver: cuenta regresiva para no perder el bus, el barco o el punto de encuentro --- */
export const RET = {
  iv: 0,
  au: null,
  pan: null,
  lee() {
    const v = store.get('regreso', null),
      n = (x, m) => typeof x === 'number' && isFinite(x) && x >= 0 && x <= m;
    return v && n(v.h, 1e14) && n(v.m, 600) && Date.now() < v.h + 36e5
      ? {
          h: v.h,
          m: v.m,
          t: typeof v.t === 'string' ? v.t.slice(0, 80) : '',
          av: v.av ? 1 : 0,
          i: n(v.i, 1e14) ? v.i : 0,
        }
      : null;
  },
  sale: (v) => v.h - v.m * 6e4,
  cta(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000)),
      p = (x) => String(x).padStart(2, '0'),
      H = Math.floor(s / 3600);
    return (H ? H + ':' + p(Math.floor((s % 3600) / 60)) : Math.floor(s / 60)) + ':' + p(s % 60);
  },
  dib(v) {
    const f = RET.sale(v) - Date.now(),
      ya = f <= 0,
      s = RET.sale(v),
      i = v.i && v.i < s ? v.i : s - 72e5;
    return h(
      'div',
      { class: 'rgc' + (ya ? ' ya' : f < 6e5 ? ' ojo' : '') },
      h(
        'small',
        null,
        ya ? (Date.now() < v.h ? 'Ya tendrías que ir en camino. Quedan:' : 'Ya pasó la hora') : 'Empieza a volver en',
      ),
      MVI.cifras(ya ? v.h - Date.now() : f),
      HER.nt('span', (v.t ? v.t + ' · ' : '') + VLO.hm(new Date(v.h))),
      MVI.corre(ya ? 1 - (v.h - Date.now()) / (v.m * 6e4 || 1) : (Date.now() - i) / (s - i)),
    );
  },
  suena() {
    try {
      const A = RET.au;
      if (A && A.state !== 'closed')
        [0, 0.35, 0.7].forEach((t) => {
          const o = A.createOscillator(),
            g = A.createGain();
          o.frequency.value = 880;
          g.gain.setValueAtTime(0.0001, A.currentTime + t);
          g.gain.exponentialRampToValueAtTime(0.4, A.currentTime + t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, A.currentTime + t + 0.28);
          o.connect(g).connect(A.destination);
          o.start(A.currentTime + t);
          o.stop(A.currentTime + t + 0.3);
        });
    } catch (e) {}
    try {
      navigator.vibrate && navigator.vibrate([300, 150, 300, 150, 300]);
    } catch (e) {}
  },
  /* avisa una sola vez, con la página abierta */
  late() {
    const v = RET.lee();
    document.querySelectorAll('.rgv').forEach((e) => (v ? e.replaceChildren(RET.dib(v)) : e.replaceChildren()));
    if (!v) {
      clearInterval(RET.iv);
      RET.iv = 0;
      return;
    }
    if (!v.av && RET.sale(v) <= Date.now()) {
      v.av = 1;
      HER.graba('regreso', v);
      RET.suena();
      toast('Es hora de volver');
    }
  },
  anda() {
    if (!RET.iv && RET.lee()) RET.iv = setInterval(RET.late, 1000);
  },
  caja() {
    if (!RET.lee()) return null;
    RET.anda();
    return h(
      'div',
      { class: 'box' },
      h('h3', null, 'Hora de volver'),
      h('div', { class: 'rgv' }, RET.dib(RET.lee())),
      h(
        'div',
        { class: 'links' },
        HER.btn('Cambiar', () => RET.abre(), 'ghost sm'),
      ),
    );
  },
  abre() {
    const v0 = RET.lee(),
      t = h('input', {
        type: 'text',
        maxlength: '80',
        autocomplete: 'off',
        placeholder: 'Ej.: sale el bus al hotel',
        value: v0 ? v0.t : null,
      }),
      H_ = h('input', { type: 'time', value: v0 ? VLO.hm(new Date(v0.h)) : null }),
      m = h('input', { type: 'number', min: '0', max: '600', value: v0 ? v0.m : 20 }),
      vi = h('div', { class: 'rgv' }),
      ms = h('p', { class: 'nota2', role: 'status' }),
      ac = h('div', { class: 'links' }),
      P = VOL.lee(),
      pin = () => {
        const v = RET.lee();
        vi.replaceChildren(...(v ? [RET.dib(v)] : []));
        ac.replaceChildren(
          ...(v
            ? [
                HER.btn(
                  'Agregar al calendario con alarma',
                  () =>
                    VJ.bajar(
                      'atlas-hora-de-volver.ics',
                      VLO.ics([[new Date(RET.sale(v)), '🏃', 'Hora de volver']], v.t || IDM.t('Hora de volver')),
                      'text/calendar',
                    ).catch(() => toast('No se pudo guardar')),
                  'ghost sm',
                ),
                HER.btn(
                  'Ya volví',
                  () => {
                    localStorage.removeItem('atlas-regreso');
                    pin();
                    if (VIS.v === 'hoy') VIS.pinta();
                  },
                  'ghost sm',
                ),
              ]
            : []),
        );
      },
      d = HAL.dia(
        'Hora de volver',
        h(
          'p',
          { class: 'm' },
          'Para no perder el bus, el barco o a tu grupo: di a qué hora tienes que estar y cuánto tardas en volver.',
        ),
        vi,
        ac,
        h(
          'form',
          {
            class: 'form',
            on: {
              submit: (e) => {
                e.preventDefault();
                if (!AGE.RE.test(H_.value)) {
                  H_.focus();
                  toast('Pon la hora en que tienes que estar');
                  return;
                }
                const n = new Date(),
                  [a, b] = H_.value.split(':').map(Number),
                  x = new Date(n.getFullYear(), n.getMonth(), n.getDate(), a, b);
                if (x <= n) x.setDate(x.getDate() + 1);
                const mi = Math.min(600, Math.max(0, Math.round(+m.value) || 0));
                try {
                  RET.au = RET.au || new (window.AudioContext || (window as any).webkitAudioContext)();
                  RET.au.resume();
                } catch (e) {}
                if (HER.graba('regreso', { h: +x, m: mi, t: t.value.trim(), av: 0, i: Date.now() })) {
                  RET.anda();
                  pin();
                  if (VIS.v === 'hoy') VIS.pinta();
                  toast('Cuenta regresiva en marcha');
                  pan();
                }
              },
            },
          },
          h('label', { class: 'field' }, 'Tengo que estar a las', H_),
          h('label', { class: 'field' }, 'Minutos para volver', m),
          h('label', { class: 'field' }, 'Para qué (opcional)', t),
          h('button', { class: 'btn', type: 'submit' }, 'Empezar'),
        ),
        P.length
          ? h(
              'div',
              { class: 'links' },
              ...P.slice(0, 4).map((x) => {
                const [, i, n] = VOL.K.find((k) => k[0] === x.k);
                return h(
                  'button',
                  {
                    class: 'btn ghost sm',
                    type: 'button',
                    on: {
                      click: async () => {
                        ms.textContent = 'Buscando dónde estás…';
                        try {
                          const g: any = await VOL.donde(),
                            km = kmd([g.latitude, g.longitude], [x.la, x.lo]);
                          m.value = Math.min(600, Math.max(1, Math.ceil(((km * 1.3) / 4.5) * 60)));
                          ms.replaceChildren(
                            h('span', null, 'A pie, estimado en línea recta con un margen:'),
                            HER.nt('span', ' ' + VOL.km(km)),
                          );
                        } catch (e) {
                          ms.textContent = e.t || 'No se pudo saber dónde estás. Inténtalo otra vez.';
                        }
                      },
                    },
                  },
                  h('span', { 'data-nt': true }, i + ' '),
                  h('span', null, 'Calcular a pie hasta:'),
                  ' ',
                  h('span', null, n),
                );
              }),
            )
          : '',
        ms,
        h(
          'p',
          { class: 'nota2' },
          'El sonido solo funciona con esta página abierta y la pantalla encendida. Para una alarma segura, agrégala al calendario o usa el reloj del teléfono.',
        ),
      ),
      /* mientras el diálogo está abierto, la pantalla no se apaga */
      pan = async () => {
        try {
          if (!RET.pan && navigator.wakeLock && RET.lee() && d.isConnected)
            RET.pan = await navigator.wakeLock.request('screen');
        } catch (e) {}
      };
    d.classList.add('rgd');
    d.addEventListener('close', () => {
      if (RET.pan) {
        RET.pan.release().catch(() => {});
        RET.pan = null;
      }
    });
    pin();
    RET.anda();
    pan();
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarRET() {
  VJ.propias.push('atlas-dcc', 'atlas-manana', 'atlas-contactos', 'atlas-regreso');
  RET.anda();
}
