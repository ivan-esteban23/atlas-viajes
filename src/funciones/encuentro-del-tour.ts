import { ACM3 } from '../animaciones/copiloto-3';
import { TKY } from './cierra-este-dia';
import { CAC } from './codigo-de-acceso';
import { DSY } from './desayuno-del-hotel';
import { EFS } from './efectivo-que-sobra';
import { LLT } from './llegada-tarde-al-hotel';
import { HCM } from './manana-cambias-de-hotel';
import { MAR } from './me-alcanzan-los-remedios';
import { RLV } from './recoger-la-lavanderia';
import { UPD } from './ultimo-pedido';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { AGE } from '../viaje/agenda';
import { AVI } from '../viaje/avisos';
import { R4 } from '../viaje/ayudas-ronda-4';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { NTF } from '../viaje/notificaciones';
import { VJ } from '../viaje/preparar';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* 10. Encuentro del tour (atlas-encuentro-tour) */
export const ETR = {
  lee: () =>
    FZ.lis('encuentro-tour')
      .map((x) => ({
        id: x.id,
        n: FZ.tx(x.n, 80),
        f: HER.esF(x.f) ? x.f : '',
        h: AGE.RE.test(x.h) ? x.h : '',
        l: FZ.tx(x.l, 80),
        ok: x.ok ? 1 : 0,
      }))
      .filter((x) => x.n && x.f && x.h),
  gr: (L) => FZ.gr('encuentro-tour', L),
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const hoy = FZ.hoy(),
      now = Date.now(),
      out = [];
    ETR.lee()
      .filter((x) => !x.ok && x.f === hoy)
      .forEach((x) => {
        const m = FZ.mom(x.f, x.h) - now;
        if (m > -15 * 6e4 && m <= 60 * 6e4)
          out.push({
            k: 'etr-' + x.id,
            i: '📍',
            u: m <= 20 * 6e4,
            h: now,
            n: [
              h('span', null, m <= 0 ? 'Es la hora del encuentro:' : 'Pronto es el encuentro:'),
              HER.nt('b', ' ' + x.n + ' (' + x.h + ')'),
            ],
            b: ['Cómo llegar', () => ETR.abre()],
            go: () => ETR.abre(),
          });
      });
    return out;
  },
  abre() {
    const li = h('div'),
      err = h('div', { class: 'err', role: 'alert' });
    const inN = h('input', { type: 'text', maxlength: '80', placeholder: 'Ej.: Tour del mercado' }),
      inF = h('input', { type: 'date', value: FZ.hoy() }),
      inH = h('input', { type: 'time', value: '09:00' }),
      inL = h('input', { type: 'text', maxlength: '80', placeholder: 'Punto exacto, para el mapa' });
    const pinta = () => {
      const L = ETR.lee().sort((a, b) => a.ok - b.ok || (a.f + a.h).localeCompare(b.f + b.h)),
        hoy = FZ.hoy(),
        now = Date.now();
      if (!L.length) {
        li.replaceChildren(
          h(
            'p',
            { class: 'm' },
            'Anota el punto y la hora. El aviso sale aquí una hora antes; la notificación, 45 minutos antes.',
          ),
        );
        return;
      }
      li.replaceChildren(
        ...L.map((x) => {
          const m = x.f === hoy ? FZ.mom(x.f, x.h) - now : 9e9,
            urg = !x.ok && m > -15 * 6e4 && m <= 60 * 6e4;
          const bdg = h(
            'span',
            { class: 'r3-badge ' + (x.ok ? 'ok' : urg ? 'ur' : 'av') },
            x.ok ? 'Ya llegué' : FZ.corta(x.f) + ' · ' + x.h,
          );
          const row = h(
            'article',
            { class: 'r3-item' },
            h(
              'div',
              { class: 'r3-row' },
              h('div', null, HER.nt('b', x.n), x.l ? HER.nt('small', ' · ' + x.l) : null),
              bdg,
            ),
            h(
              'div',
              { class: 'links' },
              R4.mapa(x.l || x.n),
              HER.btn(
                x.ok ? 'Reabrir' : 'Ya llegué',
                () => {
                  const A = ETR.lee();
                  const y = A.find((z) => z.id === x.id);
                  if (y) {
                    y.ok = y.ok ? 0 : 1;
                    ETR.gr(A);
                    pinta();
                  }
                },
                'ghost sm',
              ),
              HER.btn(
                'Borrar',
                () => {
                  ETR.gr(ETR.lee().filter((z) => z.id !== x.id));
                  pinta();
                },
                'ghost sm',
              ),
            ),
          );
          if (urg) requestAnimationFrame(() => ACM3.plazo(bdg, x.id + '-' + x.h));
          return row;
        }),
      );
    };
    const form = h(
      'form',
      {
        class: 'form',
        on: {
          submit: (e) => {
            e.preventDefault();
            err.textContent = '';
            const n = inN.value.trim(),
              f = inF.value,
              hr = inH.value,
              l = inL.value.trim();
            if (!n || !HER.esF(f) || !AGE.RE.test(hr)) {
              err.textContent = 'Escribe el tour, la fecha y la hora.';
              return;
            }
            const A = ETR.lee();
            A.push({ id: 'et' + HER.id(), n, f, h: hr, l, ok: 0 });
            if (ETR.gr(A)) {
              inN.value = '';
              inL.value = '';
              pinta();
              toast('Encuentro guardado');
            }
          },
        },
      },
      h('label', { class: 'field' }, 'Tour o actividad', inN),
      h('label', { class: 'field' }, 'Fecha', inF),
      h('label', { class: 'field' }, 'Hora', inH),
      h('label', { class: 'field' }, 'Punto de encuentro', inL),
      err,
      h('div', { class: 'links r3-acc' }, h('button', { class: 'btn', type: 'submit' }, 'Guardar encuentro')),
    );
    pinta();
    DZ.dia('Encuentro del tour', h('div', null, form, li));
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarETR() {
  (() => {
    AVI.M.push(DSY, TKY, EFS, UPD, LLT, RLV, MAR, HCM, CAC, ETR);
    Object.assign(NTF.A, {
      dsy: () => DSY.abre(),
      tky: () => TKY.abre(),
      efs: () => EFS.abre(),
      upd: () => UPD.abre(),
      llt: () => LLT.abre(),
      rlv: () => RLV.abre(),
      mar: () => MAR.abre(),
      mch: () => HCM.abre(),
      cac: () => CAC.abre(),
      etr: () => ETR.abre(),
    });
    const ag3 = NTF.agenda;
    NTF.agenda = async (a, b) => {
      const o = await ag3(a, b),
        p = (g, k, t, i, n, x, f) => {
          if (t >= a && t <= b) o.push({ g, k: k + '|' + t, t, i, n, x: x || '', f, s: 0 });
        };
      try {
        DSY.lee()
          .filter((x) => !x.ok)
          .forEach((x) => {
            const f = x.f || FZ.hoy(),
              fin = x.lo || x.b;
            p(
              'man',
              'dsy' + x.id,
              FZ.mom(f, fin) - 30 * 6e4,
              '🥐',
              'El desayuno cierra en 30 min',
              x.n + ' (' + fin + ')',
              'dsy',
            );
          });
      } catch (e) {}
      try {
        UPD.lee()
          .filter((x) => !x.ok)
          .forEach((x) =>
            p(
              'tmp',
              'upd' + x.id,
              FZ.mom(x.f, x.h) - 30 * 6e4,
              '🍜',
              'Último pedido en 30 min',
              x.n + ' (' + x.h + ')',
              'upd',
            ),
          );
      } catch (e) {}
      try {
        RLV.lee()
          .filter((x) => !x.ok && x.h)
          .forEach((x) =>
            p('tmp', 'rlv' + x.id, FZ.mom(x.f, x.h) - 30 * 6e4, '🧺', 'Lavandería en 30 min', x.n, 'rlv'),
          );
      } catch (e) {}
      try {
        ETR.lee()
          .filter((x) => !x.ok)
          .forEach((x) =>
            p('tmp', 'etr' + x.id, FZ.mom(x.f, x.h) - 45 * 6e4, '📍', 'Encuentro en 45 min', x.n + ' · ' + x.h, 'etr'),
          );
      } catch (e) {}
      try {
        LLT.lee()
          .filter((x) => !x.ok && !x.ll)
          .forEach((x) =>
            p('via', 'llt' + x.id, FZ.mom(x.f, '16:00'), '🌙', 'Si llegas tarde, llama al hotel', x.n, 'llt'),
          );
      } catch (e) {}
      try {
        const V = EFS.lee(),
          f = V.f;
        if (HER.esF(f) && V.ok !== f)
          p('pla', 'efs', FZ.mom(f, '10:00'), '🪙', 'Gasta las monedas que te sobran', '', 'efs');
      } catch (e) {}
      try {
        HCM.lee().L.forEach((x) =>
          p('man', 'mch' + x.id, FZ.mom(mas1(x.f, -1), '19:00'), '🧳', 'Mañana dejas el hotel', x.n, 'mch'),
        );
      } catch (e) {}
      return o.sort((x, y) => x.t - y.t);
    };
  })();
  VJ.propias.push(
    'atlas-desayuno',
    'atlas-cierra-dia',
    'atlas-efectivo-sobra',
    'atlas-ultimo-pedido',
    'atlas-llegada-tarde',
    'atlas-lavanderia',
    'atlas-remedios-dias',
    'atlas-cambio-hotel',
    'atlas-codigo-acceso',
    'atlas-encuentro-tour',
  );
}
