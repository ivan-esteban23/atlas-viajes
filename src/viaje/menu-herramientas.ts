import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { MNO } from './a-mano';
import { AGE } from './agenda';
import { ALG } from './alergias';
import { QRU } from './codigos-qr';
import { CON } from './conversor';
import { FRA } from './frases';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { REM } from './remedios';
import { paises } from './utiles';
import { VIS } from './vistas';
import { VOZ } from './voz';

/* ===== herramientas ===== */
export const HTA: any = {
  c: null,
  t: 0,
  ca: '',
  /* cartel a pantalla completa: la frase en el idioma local y la dirección */
  muestra(c, x) {
    FRA.lee()
      .then((J) => {
        const t = J.P[c][0],
          F = J.L[t][13],
          v = VOZ.hay(t);
        if (v) VOZ.lee(t).catch(() => {});
        const d = h(
          'dialog',
          { class: 'fgr', 'aria-label': 'Cartel' },
          h('p', { class: 'car1', lang: t, dir: 'auto', 'data-nt': true }, h('span', { class: 'kar' }, F[0])),
          h('p', { dir: 'auto', 'data-nt': true, style: 'white-space:pre-line' }, x),
          v
            ? h(
                'button',
                {
                  class: 'esc1',
                  type: 'button',
                  'aria-label': 'Escuchar',
                  title: 'Escuchar',
                  on: { click: () => VOZ.di(t, 13, d, F[0]) },
                },
                VOZ.onda(),
              )
            : null,
          h(
            'div',
            { class: 'links' },
            HER.btn('Cerrar', () => d.close()),
          ),
        );
        d.addEventListener('close', () => {
          VOZ.para();
          d.remove();
        });
        document.body.append(d);
        d.showModal();
      })
      .catch(() => toast('No se pudo cargar esta parte'));
  },
  cartel(q) {
    const H = HER.lee('reservas').L.filter((x) => x.k === 'hotel'),
      a = h('textarea', {
        rows: '3',
        maxlength: '240',
        placeholder: 'Ej.: Hotel Sol, calle Mayor 12',
        on: { input: (e) => (HTA.ca = e.target.value) },
      });
    a.value = HTA.ca;
    return h(
      'div',
      { class: 'box' },
      h('h3', null, 'Cartel para el taxista'),
      h(
        'p',
        { class: 'm' },
        'Escribe la dirección, mejor en el idioma local, y muéstrala en grande con «A esta dirección, por favor» en el idioma del país.',
      ),
      H.length
        ? h(
            'div',
            { class: 'chips' },
            ...H.slice(0, 6).map((x) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  'data-nt': true,
                  on: {
                    click: () => {
                      a.value = HTA.ca = x.t + (x.nota ? '\n' + x.nota : '');
                    },
                  },
                },
                x.t,
              ),
            ),
          )
        : null,
      h('label', { class: 'field' }, 'Dirección', a),
      h(
        'div',
        { class: 'links' },
        HER.btn('Mostrar en grande', () => {
          if (!a.value.trim()) {
            a.focus();
            return;
          }
          HTA.muestra(HTA.c, a.value.trim());
        }),
      ),
    );
  },
  /* jet lag: correr el sueño una hora por día antes de partir. Si son más de 8 horas hacia el este, conviene atrasar */
  jet() {
    const o = MNO.J[HTA.c],
      f = HER.esF(PLAN.ini) ? HER.fecha(PLAN.ini) : new Date();
    f.setHours(12);
    let d = (MNO.des(o.z, f) + f.getTimezoneOffset()) / 60;
    d = ((((d + 12) % 24) + 24) % 24) - 12;
    const ab = Math.abs(d),
      out = h('div'),
      hi = h('input', {
        type: 'time',
        value: store.get('dormir', '23:00'),
        on: {
          input: (e) => {
            if (AGE.RE.test(e.target.value)) {
              store.set('dormir', e.target.value);
              p();
            }
          },
        },
      }),
      p = () => {
        if (ab < 3) {
          out.replaceChildren(h('p', null, 'Con tan poca diferencia casi no lo vas a notar.'));
          return;
        }
        const ad = d > 0 && d <= 8,
          x = ad ? d : d > 0 ? 24 - d : -d,
          [H, M] = store.get('dormir', '23:00').split(':').map(Number),
          t = (k) => MNO.hm(H * 60 + M + (ad ? -60 : 60) * k),
          N = Math.min(3, Math.floor(x)),
          di = Math.max(1, Math.round(ad ? x : x / 1.5));
        out.replaceChildren(
          h(
            'p',
            null,
            ad
              ? 'Te conviene acostarte más temprano los días antes de partir.'
              : 'Te conviene acostarte más tarde los días antes de partir.',
          ),
          h(
            'ol',
            { class: 'jet' },
            ...Array.from({ length: N }, (_, i) =>
              h(
                'li',
                null,
                h('span', null, N - i === 1 ? 'La noche antes' : N - i + ' noches antes'),
                HER.nt('b', t(i + 1)),
              ),
            ),
          ),
          h(
            'ul',
            { class: 'jeu' },
            h('li', null, 'En el avión pon el reloj con la hora de destino.'),
            h(
              'li',
              null,
              ad
                ? 'Al llegar, busca luz de día por la mañana y evita pantallas de noche.'
                : 'Al llegar, busca luz de día por la tarde y aguanta hasta la noche local.',
            ),
            h(
              'li',
              null,
              di === 1 ? 'Cuenta con 1 día para adaptarte.' : 'Cuenta con unos ' + di + ' días para adaptarte.',
            ),
          ),
        );
      };
    p();
    return h(
      'div',
      { class: 'box' },
      h('h3', null, 'Cambio de hora'),
      h(
        'p',
        { class: 'm' },
        h('span', null, byCode[HTA.c].name),
        HER.nt('span', ': '),
        h(
          'span',
          null,
          ((z) => {
            const m = Math.round(z * 60);
            if (!m) return 'La misma hora que tú';
            const A = Math.abs(m),
              h1 = Math.floor(A / 60),
              r = A % 60;
            return (
              (h1 ? (h1 === 1 ? '1 hora' : h1 + ' horas') : '') +
              (r ? (h1 ? ' y ' : '') + r + ' minutos' : '') +
              (m > 0 ? ' más que tú' : ' menos que tú')
            );
          })(d),
        ),
      ),
      h('label', { class: 'field', style: 'max-width:200px' }, 'Sueles acostarte a las', hi),
      out,
      h('p', { class: 'nota2' }, 'Es una guía general, no un consejo médico.'),
    );
  },
  propina(q, cu) {
    const s = (HTA.p = HTA.p || { m: '', p: 10, n: Math.max(1, PLAN.pers) }),
      r = h('div', { class: 'luz prr' }),
      m = h('input', {
        type: 'text',
        inputmode: 'decimal',
        autocomplete: 'off',
        placeholder: '0',
        value: s.m || null,
        on: {
          input: (e) => {
            s.m = e.target.value;
            p();
          },
        },
      }),
      n = h('input', {
        type: 'number',
        min: '1',
        max: '50',
        inputmode: 'numeric',
        value: s.n,
        on: {
          input: (e) => {
            s.n = Math.max(1, Math.round(+e.target.value) || 1);
            p();
          },
        },
      }),
      p = () => {
        const v = GAS.num(s.m) || 0,
          t = v * (1 + s.p / 100),
          c = (l, x) =>
            h(
              'div',
              null,
              h('span', null, l),
              HER.nt('b', CON.fmt(x, cu)),
              cu !== MON.c && x && CON.clp(cu) ? HER.nt('small', '≈ ' + GAS.fmt(CON.pasa(x, cu, MON.c))) : null,
            );
        r.replaceChildren(c('Propina', (v * s.p) / 100), c('Total', t), c('Cada persona', t / s.n));
      },
      ch = h(
        'div',
        { class: 'chips' },
        ...[0, 5, 10, 15, 20].map((k) =>
          h(
            'button',
            {
              class: 'chip',
              type: 'button',
              'data-nt': true,
              'aria-pressed': k === s.p,
              on: {
                click: (e) => {
                  s.p = k;
                  [...ch.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget));
                  p();
                },
              },
            },
            k + '%',
          ),
        ),
      );
    p();
    return h(
      'div',
      { class: 'box' },
      h('h3', null, 'Propina y cuenta'),
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'field' }, h('span', null, h('span', null, 'Monto'), HER.nt('span', ' (' + cu + ')')), m),
        h('label', { class: 'field' }, 'Personas', n),
      ),
      ch,
      r,
      h(
        'p',
        { class: 'nota2' },
        'La costumbre cambia en cada país y a veces el servicio ya viene incluido: revisa la boleta.',
      ),
    );
  },
  M: [
    ['Grados', '°C', '°F', (x) => (x * 9) / 5 + 32, (x) => ((x - 32) * 5) / 9, 20],
    ['Distancia', 'km', 'mi', (x) => x / 1.609344, (x) => x * 1.609344, 10],
    ['Peso', 'kg', 'lb', (x) => x / 0.45359237, (x) => x * 0.45359237, 23],
    ['Volumen', 'L', 'gal (US)', (x) => x / 3.785411784, (x) => x * 3.785411784, 40],
    ['Largo', 'cm', 'in', (x) => x / 2.54, (x) => x * 2.54, 55],
  ],
  medidas() {
    const u = (x) => x.toLocaleString(IDM.loc, { maximumFractionDigits: 1, useGrouping: false }),
      n = (s) => parseFloat(String(s).replace(',', '.')),
      k = h(
        'select',
        {
          on: {
            change: (e) => {
              HTA.k = +e.target.value;
              arma();
            },
          },
        },
        ...HTA.M.map((x, i) => h('option', { value: i }, x[0])),
      ),
      g = h('div', { class: 'form med' }),
      arma = () => {
        const [, A, B, f, r, x0] = HTA.M[HTA.k || 0],
          a = h('input', {
            type: 'text',
            inputmode: 'text',
            autocomplete: 'off',
            value: u(x0),
            on: {
              input: () => {
                const x = n(a.value);
                b.value = isNaN(x) ? '' : u((f as any)(x));
              },
            },
          }),
          b = h('input', {
            type: 'text',
            inputmode: 'text',
            autocomplete: 'off',
            value: u((f as any)(x0)),
            on: {
              input: () => {
                const x = n(b.value);
                a.value = isNaN(x) ? '' : u((r as any)(x));
              },
            },
          });
        g.replaceChildren(
          h('label', { class: 'field' }, HER.nt('span', A), a),
          h('label', { class: 'field' }, HER.nt('span', B), b),
        );
      };
    k.value = HTA.k || 0;
    arma();
    return h(
      'div',
      { class: 'box' },
      h('h3', null, 'Medidas'),
      h('p', { class: 'm' }, 'Escribe en cualquiera de los dos lados.'),
      h('label', { class: 'field' }, 'Qué convertir', k),
      g,
    );
  },
  Z: [
    [
      'Zapatos de mujer',
      ['EU', 'US', 'UK', 'cm'],
      ['35,5', '5', '2,5', '22'],
      ['36', '5,5', '3', '22,5'],
      ['37,5', '6,5', '4', '23,5'],
      ['38', '7', '4,5', '24'],
      ['39', '8', '5,5', '25'],
      ['40,5', '9', '6,5', '26'],
      ['41', '9,5', '7', '26,5'],
    ],
    [
      'Zapatos de hombre',
      ['EU', 'US', 'UK', 'cm'],
      ['39', '6,5', '6', '24,5'],
      ['40', '7', '6', '25'],
      ['41', '8', '7', '26'],
      ['42', '8,5', '7,5', '26,5'],
      ['43', '9,5', '8,5', '27,5'],
      ['44', '10', '9', '28'],
      ['45', '11', '10', '29'],
      ['46', '12', '11', '30'],
    ],
    [
      'Ropa de mujer',
      ['EU', 'US', 'UK', 'JP'],
      ['34', '2', '6', '5'],
      ['36', '4', '8', '7'],
      ['38', '6', '10', '9'],
      ['40', '8', '12', '11'],
      ['42', '10', '14', '13'],
      ['44', '12', '16', '15'],
    ],
    [
      'Chaquetas de hombre',
      ['EU', 'US', 'UK'],
      ['46', '36', '36'],
      ['48', '38', '38'],
      ['50', '40', '40'],
      ['52', '42', '42'],
      ['54', '44', '44'],
      ['56', '46', '46'],
    ],
  ],
  tallas() {
    const t = h('div', { class: 'cmw', tabindex: '0' }),
      p = () => {
        const [, H, ...R] = HTA.Z[HTA.t],
          k = (x) => (/^(es)$/.test(IDM.l) ? x : x.replace(',', '.'));
        t.replaceChildren(
          h(
            'table',
            { class: 'tal', 'data-nt': true },
            h('thead', null, h('tr', null, ...(H as any).map((x) => h('th', { scope: 'col' }, x)))),
            h('tbody', null, ...R.map((r) => h('tr', null, ...(r as any).map((x) => h('td', null, k(x)))))),
          ),
        );
      },
      ch = h(
        'div',
        { class: 'chips' },
        ...HTA.Z.map((z, i) =>
          h(
            'button',
            {
              class: 'chip',
              type: 'button',
              'aria-pressed': i === HTA.t,
              on: {
                click: (e) => {
                  HTA.t = i;
                  [...ch.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget));
                  p();
                },
              },
            },
            z[0],
          ),
        ),
      );
    p();
    return h(
      'div',
      { class: 'box' },
      h('h3', null, 'Tallas'),
      ch,
      t,
      h('p', { class: 'nota2' }, 'Son equivalencias aproximadas y cada marca cambia un poco: pruébate siempre.'),
    );
  },
  async pinta(b, q) {
    try {
      await MNO.lee();
    } catch (e) {
      b.replaceChildren(HER.vacio('No se pudo cargar esta parte', 'Revisa tu conexión y vuelve a abrirla.'));
      return;
    }
    if (!byCode[HTA.c]) HTA.c = q.C[0] || S.c;
    const c = HTA.c;
    let cu = 'USD';
    try {
      cu = (await getData(c)).meta.cur[0];
    } catch (e) {}
    if (VIS.v !== 'herr' || c !== HTA.c) return;
    if (!CON.clp(cu)) cu = 'USD';
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Herramientas'),
          h(
            'p',
            { class: 'm' },
            'Lo que se necesita a cada rato cuando estás de viaje. Funcionan sin internet si guardaste tus países.',
          ),
        ),
        h(
          'label',
          { class: 'field' },
          'País',
          paises(q, c, 'País', (v) => {
            HTA.c = v;
            HTA.pinta(b, q);
          }),
        ),
      ),
      h(
        'div',
        { class: 'hta' },
        h(
          'div',
          null,
          HTA.cartel(q),
          HTA.propina(q, cu),
          HTA.medidas(),
          h(
            'div',
            { class: 'box' },
            h('h3', null, 'Códigos QR'),
            h('p', { class: 'm' }, 'El wifi del hotel para todo el grupo, o tu contacto para alguien que conociste.'),
            h(
              'div',
              { class: 'links' },
              HER.btn('Abrir códigos', () => QRU.abre(), 'ghost sm'),
            ),
          ),
        ),
        h(
          'div',
          null,
          ALG.caja(c),
          HTA.jet(),
          h(
            'div',
            { class: 'box' },
            h('h3', null, 'Remedios con cambio de hora'),
            h('p', { class: 'm' }, 'Pasa la hora de casa a la hora del destino y te la recuerda.'),
            h(
              'div',
              { class: 'links' },
              HER.btn('Abrir remedios', () => REM.abre(), 'ghost sm'),
            ),
          ),
          HTA.tallas(),
        ),
      ),
    );
  },
};
