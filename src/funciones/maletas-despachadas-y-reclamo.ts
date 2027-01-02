import { ACM3 } from '../animaciones/copiloto-3';
import { BVU } from './buscar-un-vuelo';
import { HRC } from './horarios-de-cierre-y-ultimo-acceso';
import { RCB } from './recibos-y-garantias-de-compras';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { AVI } from '../viaje/avisos';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { NTF } from '../viaje/notificaciones';
import { DZ } from '../viaje/ventana';

/* --- 10. Maletas despachadas y reclamo (atlas-equipaje-pir, Convenio de Montreal) --- */
export const MDP = {
  lee: () =>
    FZ.lis('equipaje-pir')
      .map((x) => ({
        id: x.id,
        d: FZ.tx(x.d, 80),
        et: FZ.tx(x.et, 30),
        f: HER.esF(x.f) ? x.f : '',
        st: ['bodega', 'conmigo', 'dano', 'retraso'].includes(x.st) ? x.st : 'bodega',
        pir: FZ.tx(x.pir, 30),
      }))
      .filter((x) => x.d),
  gr: (L) => FZ.gr('equipaje-pir', L),
  aviso(X) {
    const hoy = FZ.hoy(),
      out = [];
    MDP.lee()
      .filter((x) => x.st !== 'conmigo')
      .forEach((x) => {
        if (x.st === 'bodega' && x.f === hoy) {
          if (X && X.fin && X.fin < hoy) return;
          out.push({
            k: 'mdp-b-' + x.id,
            i: '🛄',
            u: false,
            h: Date.now(),
            n: [h('span', null, 'Maleta despachada hoy:'), HER.nt('b', ' ' + x.d)],
            b: ['Abrir', () => MDP.abre()],
            go: () => MDP.abre(),
          });
        }
        if ((x.st === 'dano' || x.st === 'retraso') && HER.esF(x.f)) {
          const lim = x.st === 'dano' ? 7 : 21,
            rest = lim - FZ.entre(x.f, hoy);
          if (rest >= 0) {
            out.push({
              k: 'mdp-p-' + x.id,
              i: '🛄',
              u: rest <= 3,
              h: Date.now(),
              n: [
                h(
                  'span',
                  null,
                  rest === 0
                    ? 'Hoy vence el plazo para reclamar por tu maleta:'
                    : rest === 1
                      ? 'Queda 1 día para reclamar por tu maleta:'
                      : 'Quedan ' + rest + ' días para reclamar por tu maleta:',
                ),
                HER.nt('b', ' ' + x.d),
              ],
              b: ['Abrir', () => MDP.abre()],
              go: () => MDP.abre(),
            });
          }
        }
      });
    return out;
  },
  abre() {
    const li = h('div'),
      err = h('div', { class: 'err', role: 'alert' });
    const inD = h('input', { type: 'text', maxlength: '80', placeholder: 'Ej.: Maleta azul 23 kg con cinta roja' }),
      inEt = h('input', { type: 'text', maxlength: '30', placeholder: 'Ej.: LA 123456 (opcional)' }),
      inF = h('input', { type: 'date', value: FZ.hoy() }),
      selSt = h(
        'select',
        null,
        h('option', { value: 'bodega' }, 'En bodega'),
        h('option', { value: 'conmigo' }, 'Conmigo'),
        h('option', { value: 'dano' }, 'Dañada (plazo 7 días)'),
        h('option', { value: 'retraso' }, 'Retrasada (plazo 21 días)'),
      ),
      inPir = h('input', { type: 'text', maxlength: '30', placeholder: 'Código PIR (si hubo reclamo)' });
    const pinta = () => {
      const L = MDP.lee(),
        hoy = FZ.hoy();
      if (!L.length) {
        li.replaceChildren(
          h('p', { class: 'm' }, 'Anota señas y etiqueta de cada maleta facturada. Se guarda solo en tu equipo.'),
        );
        return;
      }
      li.replaceChildren(
        ...L.map((x) => {
          const esInc = x.st === 'dano' || x.st === 'retraso';
          const lim = x.st === 'dano' ? 7 : 21,
            rest = esInc && x.f ? lim - FZ.entre(x.f, hoy) : null;
          const txtSt =
            x.st === 'conmigo'
              ? 'Conmigo'
              : x.st === 'bodega'
                ? 'En bodega'
                : rest == null
                  ? x.st === 'dano'
                    ? 'Dañada'
                    : 'Retrasada'
                  : rest < 0
                    ? 'Plazo vencido'
                    : x.st === 'dano'
                      ? 'Dañada: ' + rest + ' días para reclamar'
                      : 'Retrasada: ' + rest + ' días para reclamar';
          const bdg = h('span', { class: 'r3-badge ' + (x.st === 'conmigo' ? 'ok' : esInc ? 'ur' : 'av') }, txtSt);
          const row = h(
            'article',
            { class: 'r3-item' },
            h(
              'div',
              { class: 'r3-row' },
              h(
                'div',
                null,
                HER.nt('b', x.d),
                x.f ? HER.nt('small', ' · ' + FZ.corta(x.f)) : null,
                x.et ? HER.nt('small', ' · ' + x.et) : null,
                x.pir ? HER.nt('small', ' · PIR ' + x.pir) : null,
              ),
              bdg,
            ),
            h(
              'div',
              { class: 'links' },
              ...(x.st === 'bodega'
                ? [
                    ['Llegó dañada', 'dano'],
                    ['Llegó con retraso', 'retraso'],
                  ]
                : []
              )
                .concat(x.st !== 'conmigo' ? [['Ya la tengo', 'conmigo']] : [])
                .map(([tx, s]) =>
                  HER.btn(
                    tx,
                    () => {
                      const A = MDP.lee(),
                        y = A.find((z) => z.id === x.id);
                      if (y) {
                        y.st = s;
                        if (s !== 'conmigo') y.f = hoy;
                        MDP.gr(A);
                        pinta();
                      }
                    },
                    'ghost sm',
                  ),
                ),
              HER.btn(
                'Borrar',
                () => {
                  MDP.gr(MDP.lee().filter((z) => z.id !== x.id));
                  pinta();
                },
                'ghost sm',
              ),
            ),
          );
          if (esInc) requestAnimationFrame(() => ACM3.plazo(bdg, x.id + '-' + rest));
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
            const d = inD.value.trim();
            if (!d) {
              err.textContent = 'Describe tu maleta.';
              return;
            }
            const A = MDP.lee();
            A.push({
              id: 'mp' + HER.id(),
              d,
              et: inEt.value.trim(),
              f: HER.esF(inF.value) ? inF.value : FZ.hoy(),
              st: selSt.value,
              pir: inPir.value.trim(),
            });
            if (MDP.gr(A)) {
              inD.value = '';
              inEt.value = '';
              inPir.value = '';
              pinta();
              toast('Maleta guardada');
            }
          },
        },
      },
      h('label', { class: 'field' }, 'Señas de la maleta', inD),
      h('label', { class: 'field' }, 'Número de etiqueta (local)', inEt),
      h('label', { class: 'field' }, 'Fecha del vuelo o de entrega', inF),
      h('label', { class: 'field' }, 'Estado', selSt),
      h('label', { class: 'field' }, 'Código PIR (opcional)', inPir),
      err,
      h(
        'div',
        { class: 'links r3-acc' },
        h('button', { class: 'btn', type: 'submit' }, 'Guardar maleta'),
        HER.btn('🛫 Buscar un vuelo', () => BVU.abre(), 'ghost sm'),
      ),
    );
    pinta();
    DZ.dia(
      'Maletas despachadas y reclamo',
      h(
        'div',
        null,
        h(
          'p',
          { class: 'm' },
          'Reclama por escrito a la aerolínea: hasta 7 días desde que recibes la maleta si llegó dañada, y hasta 21 días desde que te la entregan si llegó con retraso (Convenio de Montreal, artículo 31). Si no aparece, avisa de inmediato y pide el informe PIR antes de salir del aeropuerto.',
        ),
        form,
        li,
        h(
          'p',
          { class: 'r3-src' },
          h('span', null, 'Fuente:'),
          HER.nt('span', ' '),
          h(
            'a',
            {
              href: 'https://treaties.fcdo.gov.uk/data/Library2/pdf/2004-TS0044.pdf',
              target: '_blank',
              rel: 'noopener',
            },
            'texto oficial del Convenio de Montreal',
          ),
        ),
      ),
    );
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarMDP() {
  /* --- Conexión de avisos de las 3 funciones nuevas con AVI.M, AVI.abre y NTF.agenda --- */
  (() => {
    AVI.M.push(HRC, RCB, MDP);
    Object.assign(NTF.A, { hrc: () => HRC.abre(), rcb: () => RCB.abre(), mdp: () => MDP.abre() });
    const ag2 = NTF.agenda;
    NTF.agenda = async (a, b) => {
      const o = await ag2(a, b),
        p = (g, k, t, i, n, x, f) => {
          if (t >= a && t <= b) o.push({ g, k: k + '|' + t, t, i, n, x: x || '', f, s: 0 });
        };
      try {
        HRC.lee()
          .filter((x) => !x.ok)
          .forEach((x) => {
            const t = FZ.mom(x.f, x.u) - 45 * 6e4;
            p('tmp', 'hrc' + x.id, t, '⏳', 'Último acceso en 45 min', x.n + ' (' + x.u + ')', 'hrc');
          });
      } catch (e) {}
      return o.sort((x, y) => x.t - y.t);
    };
  })();
}
