import { BTR } from './ahorro-de-bateria';
import { CDH } from './cambios-de-hora';
import { CLN } from './clima-de-manana';
import { FPR } from './feriados-del-pais';
import { GDI } from './gasto-del-dia';
import { JLG } from './plan-contra-el-jet-lag';
import { UMB } from './ultimo-metro-o-bus';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { PLAN } from '../nucleo/plan';
import { MNO } from '../viaje/a-mano';
import { AVI } from '../viaje/avisos';
import { QRU } from '../viaje/codigos-qr';
import { FER } from '../viaje/feriados';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { NTF } from '../viaje/notificaciones';
import { VJ } from '../viaje/preparar';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* --- wifi guardado --- */
export const WFG = {
  abre() {
    const li = h('div', { class: 'fzl' }),
      r = FZ.txt(64),
      k = h('input', {
        type: 'text',
        maxlength: '64',
        autocomplete: 'off',
        autocapitalize: 'off',
        spellcheck: 'false',
      }),
      pin = () => {
        const W = QRU.lee().w;
        li.replaceChildren(
          ...(W.length
            ? W.map((x, i) =>
                h(
                  'div',
                  { class: 'fzi wfi' },
                  HER.nt('i', '📶'),
                  h('div', null, HER.nt('b', x.r), x.c ? HER.nt('small', x.c) : h('small', null, 'Sin clave')),
                  x.c
                    ? HER.btn(
                        'Copiar',
                        () =>
                          navigator.clipboard
                            ? navigator.clipboard.writeText(x.c).then(
                                () => toast('Copiado'),
                                () => toast('No se pudo copiar'),
                              )
                            : toast('No se pudo copiar'),
                        'ghost sm',
                      )
                    : null,
                  HER.btn(
                    'QR',
                    () => {
                      QRU.v = 'w';
                      QRU.k = i;
                      QRU.abre();
                    },
                    'ghost sm',
                  ),
                  FZ.quita(() => {
                    const a = store.get('qr', null),
                      V = QRU.lee();
                    V.w.splice(i, 1);
                    HER.graba('qr', V);
                    pin();
                    HER.deshacer('Red borrada', () => {
                      HER.graba('qr', a);
                      pin();
                    });
                  }),
                ),
              )
            : [h('p', { class: 'm' }, 'Todavía no guardas ninguna red.')]),
        );
      };
    DZ.dia(
      'Wifi guardado',
      h('p', { class: 'm' }, 'Las claves de tus hoteles y cafés, para copiarlas o compartirlas con un código.'),
      li,
      FZ.form(
        () => {
          const n = r.value.trim();
          if (!n) {
            r.focus();
            toast('Escribe el nombre de la red');
            return;
          }
          const V = QRU.lee();
          V.w = [{ r: n, c: k.value, t: k.value ? 'WPA' : 'nopass' }, ...V.w.filter((x) => x.r !== n)].slice(0, 20);
          if (HER.graba('qr', V)) {
            r.value = k.value = '';
            pin();
            FZ.vuela(li);
          }
        },
        FZ.campo('Nombre de la red', r),
        FZ.campo('Clave', k),
        h('button', { class: 'btn', type: 'submit' }, 'Guardar'),
      ),
      FZ.nota('Quedan solo en este equipo, sin cifrar. No van en la copia ni en los enlaces para compartir.'),
    );
    pin();
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarWFG() {
  /* --- enganches: avisos de Inicio, notificaciones y datos que no salen del equipo --- */
  AVI.M.push(UMB, GDI, CDH, CLN, FPR, JLG, BTR);
  /* además del día de hoy, los avisos nuevos necesitan el plan completo */
  AVI.viaje = async () => {
    if (!HER.esF(PLAN.ini)) return {};
    try {
      const q = await HER.datos(),
        Q = HER.dias(q),
        hoy = FZ.hoy();
      return { q, Q, x: Q.find((y) => y.f === hoy), fin: Q.length ? Q[Q.length - 1].f : '' };
    } catch (e) {
      return {};
    }
  };
  (NTF.A as any).umb = () => UMB.abre();
  {
    const ag = NTF.agenda;
    NTF.agenda = async (a, b) => {
      const o = await ag(a, b),
        X = await AVI.viaje();
      UMB.lee().forEach((x) =>
        UMB.sal(
          x,
          a + x.m * 6e4 + 6e5,
          Math.min(b + x.m * 6e4 + 6e5, x.r && X.fin ? FZ.mom(mas1(X.fin, 2), '00:00') : Infinity),
        ).forEach((t) => {
          const s = t - x.m * 6e4 - 6e5;
          o.push({
            g: 'tmp',
            k: 'u' + x.id + '|' + s,
            t: s,
            i: '🚇',
            n: 'Sal en 10 minutos para el último',
            x: x.t + ' · ' + x.h,
            f: 'umb',
            s: 0,
          });
        }),
      );
      return o.sort((x, y) => x.t - y.t);
    };
  }
  VJ.propias.push('atlas-jetlag', 'atlas-clima-manana', 'atlas-ultimo', 'atlas-zona');
  {
    const re = () =>
      CLN.trae()
        .then(() => AVI.re())
        .catch(() => {});
    Promise.allSettled([MNO.lee(), FER.lee(), BTR.lee()]).then(() => AVI.re());
    setTimeout(re, 2500);
    setInterval(() => {
      if (!document.hidden) re();
    }, 36e5);
  }
}
