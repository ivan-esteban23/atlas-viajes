import { ACM3 } from '../animaciones/copiloto-3';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { AGE } from '../viaje/agenda';
import { R4 } from '../viaje/ayudas-ronda-4';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* 1. Desayuno del hotel (atlas-desayuno): el horario de ESTE alojamiento, no el de la cadena */
export const DSY = {
  lee: () =>
    FZ.lis('desayuno')
      .map((x) => ({
        id: x.id,
        n: FZ.tx(x.n, 80),
        a: AGE.RE.test(x.a) ? x.a : '',
        b: AGE.RE.test(x.b) ? x.b : '',
        lo: AGE.RE.test(x.lo) ? x.lo : '',
        f: HER.esF(x.f) ? x.f : '',
        ok: x.ok ? 1 : 0,
      }))
      .filter((x) => x.n && x.b),
  gr: (L) => FZ.gr('desayuno', L),
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const hoy = FZ.hoy(),
      now = Date.now(),
      out = [],
      H = new Date().getHours();
    if (H < 5 || H >= 12) return [];
    DSY.lee()
      .filter((x) => !x.ok && (!x.f || x.f === hoy))
      .forEach((x) => {
        const fin = x.lo || x.b,
          m = FZ.mom(hoy, fin) - now;
        if (m > 0 && m <= 45 * 6e4)
          out.push({
            k: 'dsy-' + x.id,
            i: '🥐',
            u: m <= 20 * 6e4,
            h: now,
            n: [h('span', null, 'El desayuno cierra pronto:'), HER.nt('b', ' ' + x.n + ' (' + fin + ')')],
            b: ['Abrir', () => DSY.abre()],
            go: () => DSY.abre(),
          });
        else if (m > 45 * 6e4 && H >= 6 && H < 10)
          out.push({
            k: 'dsy0-' + x.id,
            i: '🥐',
            n: [
              h('span', null, 'Hoy el desayuno es hasta las'),
              HER.nt('b', ' ' + fin + '. '),
              h('span', null, 'Anota el horario de este hotel, no el de la cadena.'),
            ],
            b: ['Abrir', () => DSY.abre()],
            go: () => DSY.abre(),
          });
      });
    return out;
  },
  abre() {
    const li = h('div'),
      err = h('div', { class: 'err', role: 'alert' });
    const inN = h('input', { type: 'text', maxlength: '80', placeholder: 'Ej.: Hotel del centro' }),
      inA = h('input', { type: 'time', value: '07:00' }),
      inB = h('input', { type: 'time', value: '10:00' }),
      inL = h('input', { type: 'time', value: '09:30' }),
      inF = h('input', { type: 'date' });
    const pinta = () => {
      const L = DSY.lee().sort((a, b) => a.ok - b.ok || a.b.localeCompare(b.b)),
        hoy = FZ.hoy(),
        now = Date.now();
      if (!L.length) {
        li.replaceChildren(
          h(
            'p',
            { class: 'm' },
            'Anota el horario de desayuno de este hotel. El de la cadena o el de otro día puede ser distinto.',
          ),
        );
        return;
      }
      li.replaceChildren(
        ...L.map((x) => {
          const fin = x.lo || x.b,
            m = !x.f || x.f === hoy ? FZ.mom(hoy, fin) - now : 9e9,
            urg = !x.ok && m > 0 && m <= 45 * 6e4;
          const bdg = h('span', { class: 'r3-badge ' + (x.ok ? 'ok' : urg ? 'ur' : 'av') });
          if (x.ok) bdg.append(h('span', null, 'Ya desayuné'));
          else if (x.lo)
            bdg.append(
              h('span', null, 'Último pedido'),
              HER.nt('span', ' ' + x.lo + ', '),
              h('span', null, 'cierra'),
              HER.nt('span', ' ' + x.b),
            );
          else bdg.append(h('span', null, 'Cierra'), HER.nt('span', ' ' + x.b));
          const row = h(
            'article',
            { class: 'r3-item' },
            h(
              'div',
              { class: 'r3-row' },
              h(
                'div',
                null,
                HER.nt('b', x.n),
                x.a ? HER.nt('small', ' · ' + x.a + '–' + x.b) : null,
                x.f ? HER.nt('small', ' · ' + FZ.corta(x.f)) : null,
              ),
              bdg,
            ),
            h(
              'div',
              { class: 'links' },
              HER.btn(
                x.ok ? 'Reabrir' : 'Ya desayuné',
                () => {
                  const A = DSY.lee();
                  const y = A.find((z) => z.id === x.id);
                  if (y) {
                    y.ok = y.ok ? 0 : 1;
                    DSY.gr(A);
                    pinta();
                  }
                },
                'ghost sm',
              ),
              HER.btn(
                'Borrar',
                () => {
                  DSY.gr(DSY.lee().filter((z) => z.id !== x.id));
                  pinta();
                },
                'ghost sm',
              ),
            ),
          );
          if (urg) requestAnimationFrame(() => ACM3.plazo(bdg, x.id + '-' + fin));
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
              a = inA.value,
              b = inB.value,
              lo = inL.value,
              f = inF.value;
            if (!n || !AGE.RE.test(b)) {
              err.textContent = 'Escribe el hotel y la hora en que cierra el desayuno.';
              return;
            }
            if (AGE.RE.test(a) && a > b) {
              err.textContent = 'La hora de inicio no puede ser después del cierre.';
              return;
            }
            if (AGE.RE.test(lo) && lo > b) {
              err.textContent = 'El último pedido no puede ser después del cierre.';
              return;
            }
            const A = DSY.lee();
            A.push({
              id: 'ds' + HER.id(),
              n,
              a: AGE.RE.test(a) ? a : '',
              b,
              lo: AGE.RE.test(lo) ? lo : '',
              f: HER.esF(f) ? f : '',
              ok: 0,
            });
            if (DSY.gr(A)) {
              inN.value = '';
              pinta();
              toast('Desayuno guardado');
            }
          },
        },
      },
      h('label', { class: 'field' }, 'Hotel', inN),
      h('label', { class: 'field' }, 'Desde', inA),
      h('label', { class: 'field' }, 'Cierra', inB),
      h('label', { class: 'field' }, 'Último pedido (opcional)', inL),
      h('label', { class: 'field' }, 'Solo este día (opcional)', inF),
      err,
      h('div', { class: 'links r3-acc' }, h('button', { class: 'btn', type: 'submit' }, 'Guardar desayuno')),
    );
    pinta();
    DZ.dia(
      'Desayuno del hotel',
      h(
        'div',
        null,
        h('p', { class: 'm' }, 'Pregunta en recepción el horario de este alojamiento y el de la mañana en que te vas.'),
        ...R4.jp(
          h(
            'p',
            { class: 'm' },
            'En los ryokan de Japón las comidas suelen tener un horario fijo: avisa si vas a llegar tarde.',
          ),
        ),
        form,
        li,
        ...R4.jp(
          R4.src(
            'consultado 28-12-2026',
            'https://www.mlit.go.jp/kankocho/ryokan/list_en-2.html',
            'Agencia de Turismo de Japón, preguntas sobre ryokan',
          ),
          R4.src(
            'julio 2026',
            'https://www.japan.travel/en/japan-magazine/breakfast-options-to-fit-your-travel-plans/',
            'JNTO, desayunos en Japón',
          ),
        ),
      ),
    );
  },
};
