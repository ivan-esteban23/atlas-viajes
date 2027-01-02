import { ACM4 } from '../animaciones/copiloto-5';
import { AGS } from './agua-y-comida-segura';
import { BVU } from './buscar-un-vuelo';
import { CDH } from './cambios-de-hora';
import { EMG } from './emergencias-del-pais';
import { ENV } from './enchufes-y-voltaje';
import { TIP } from './propinas';
import { BNK } from './tus-bancos';
import { getG } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MNO } from '../viaje/a-mano';
import { R5 } from '../viaje/ayudas-ronda-5';
import { CHU } from '../viaje/chuleta-precios';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { FRA } from '../viaje/frases';
import { GUI } from '../viaje/guia-visas';
import { HER } from '../viaje/herramientas';
import { TRS } from '../viaje/traslados';
import { mas1 } from '../viaje/utiles';

/* 7. Qué cambia en el próximo país */
export const CPA = {
  k: 'r5-cruce',
  lista(Q) {
    const o = [];
    Q.forEach((x, i) => {
      if (i && Q[i - 1].c !== x.c) o.push({ a: Q[i - 1].c, b: x.c, x, key: Q[i - 1].c + x.c + (x.f || i) });
    });
    return o;
  },
  aviso(X) {
    if (!X.q || !X.Q) return [];
    const V = R5.lee(CPA.k),
      hoy = FZ.hoy(),
      n = R5.ahora(),
      e = CPA.lista(X.Q).find(
        (e) => !V.ok[e.key] && ((e.x.f === hoy && n < 14 * 60) || (e.x.f === mas1(hoy, 1) && n >= 12 * 60)),
      );
    return e
      ? R5.av(
          'x',
          '🛂',
          e.x.f === hoy
            ? 'Hoy cambias de país. Mira qué es distinto en'
            : 'Mañana cambias de país. Mira qué es distinto en',
          IDM.nom(e.b),
          () => CPA.abre(),
        )
      : [];
  },
  async vuelo(q, e) {
    try {
      await TRS.lee();
      const t = (await TRS.tramos(q)).find((t) => t.a.c === e.a && t.b.c === e.b);
      BVU.abre(t ? { a: t.a, b: t.b, f: t.f } : undefined);
    } catch (err) {
      BVU.abre();
    }
  },
  async abre() {
    let G = {},
      F = null,
      i = null;
    try {
      [G, F] = await Promise.all([getG().catch(() => ({})), FRA.lee().catch(() => null)]);
    } catch (e) {}
    return R5.abre(
      'Qué cambia en el próximo país',
      'Lo que es distinto entre un país de tu ruta y el siguiente, en una sola vista.',
      CPA.k,
      (P, pin) => {
        const T = CPA.lista(P.Q);
        if (!T.length)
          return [
            R5.vacio(
              '🛂',
              'Tu viaje no cambia de país',
              'Cuando tu ruta tenga dos países o más, aquí verás las diferencias.',
              HER.btn('Ir al plan', () => R5.ir('plan'), 'ghost'),
            ),
          ];
        if (i == null)
          i = Math.max(
            0,
            T.findIndex((e) => !e.x.f || e.x.f >= FZ.hoy()),
          );
        const e = T[i],
          V = R5.lee(CPA.k),
          ok = !!V.ok[e.key],
          fl = h('i', { 'aria-hidden': 'true', 'data-nt': true }, '→');
        ACM4.cruza(fl, e.key);
        const val = (v) => (v == null ? h('span', null, 'Sin dato confirmado') : v.nodeType ? v : h('span', null, v)),
          nt = (v) => (v ? HER.nt('span', v) : null),
          fila = (t, a, b, ig, btn?) =>
            h(
              'div',
              { class: 'r5c' },
              h(
                'div',
                { class: 'r5h' },
                h('b', null, t),
                a != null && b != null ? R5.et(ig ? 'Igual' : 'Cambia', ig ? 'bien' : 'ojo') : null,
              ),
              h('div', { class: 'r5cmp' }, val(a), HER.nt('span', '→'), val(b)),
              btn ? h('div', { class: 'links' }, btn) : null,
            );
        const cu = (c) => ((P.q.D[c].meta || {}).cur || [])[0] || '',
          en = (c) => GUI.tomas(c, ((G[c] || {}).enchufe || {}).t).join('/'),
          vo = (c) =>
            c === 'XI'
              ? '230 V'
              : ((/· (\d+) V/.exec(((G[c] || {}).enchufe || {}).t || '') || [])[1] || '').replace(/^(\d+)$/, '$1 V'),
          id = (c) => (F && F.P && F.P[c] ? F.P[c][0] : ''),
          ag = (c) => AGS.de(c),
          tp = (c) => PSD.de(PSD.T, c),
          em = (c) => (MNO.J[c] ? [...new Set((MNO.J[c].e || []).filter(Boolean))].join(' · ') : ''),
          za = MNO.J[e.a],
          zb = MNO.J[e.b],
          d = HER.fecha(e.x.f || FZ.hoy());
        d.setHours(12);
        const dm = za && zb ? MNO.des(zb.z, d) - MNO.des(za.z, d) : null,
          src = (((G[e.b] || {}).enchufe || {}).f || []).find((s) => s && /^https?:/.test(s.u || '') && HER.esF(s.d)),
          B = (t, f) => HER.btn(t, f, 'ghost sm'),
          A = (k) => (k == null ? null : AGS.K[k][1]),
          W = (k) => (k && TIP.K[k] ? TIP.K[k][1] : null);
        return [
          T.length > 1
            ? FZ.campo(
                'Cambio de país',
                R5.sel(
                  T.map((t, j) => [j, IDM.nom(t.a) + ' → ' + IDM.nom(t.b) + (t.x.f ? ' · ' + FZ.corta(t.x.f) : '')]),
                  i,
                  (v) => {
                    i = v;
                    pin();
                  },
                ),
              )
            : null,
          h('div', { class: 'r5x' }, HER.nt('span', IDM.nom(e.a)), fl, HER.nt('span', IDM.nom(e.b))),
          e.x.f ? h('p', { class: 'm', style: 'text-align:center' }, HER.nt('span', HER.largo(e.x.f))) : null,
          fila(
            'Moneda',
            nt(cu(e.a)),
            nt(cu(e.b)),
            cu(e.a) === cu(e.b),
            B('Chuleta de precios', () => CPA.chuleta(e.b)),
          ),
          fila(
            'Diferencia de hora',
            dm == null ? null : nt('12:00'),
            dm == null ? null : nt(MNO.hm(720 + dm) + (dm ? ' (' + CDH.tr(dm) + ')' : '')),
            dm === 0,
            B('Cambios de hora', () => CDH.abre()),
          ),
          fila(
            'Enchufes',
            nt(en(e.a)),
            nt(en(e.b)),
            en(e.a) === en(e.b),
            B('Enchufes y voltaje', () => ENV.abre(e.b)),
          ),
          fila('Voltaje', nt(vo(e.a)), nt(vo(e.b)), vo(e.a) === vo(e.b)),
          fila(
            'Idioma de las frases',
            nt(id(e.a) && FRA.nom(id(e.a))),
            nt(id(e.b) && FRA.nom(id(e.b))),
            id(e.a) === id(e.b),
            B('Frases', () =>
              R5.ir('frases', () => {
                FRA.c = e.b;
              }),
            ),
          ),
          fila(
            'Agua de la llave',
            A(ag(e.a)),
            A(ag(e.b)),
            ag(e.a) === ag(e.b),
            B('Agua y comida segura', () => AGS.abre(e.b)),
          ),
          fila(
            'Propinas',
            W(tp(e.a)),
            W(tp(e.b)),
            tp(e.a) === tp(e.b),
            B('Propinas', () => TIP.abre(e.b)),
          ),
          fila(
            'Números de emergencia',
            nt(em(e.a)),
            nt(em(e.b)),
            em(e.a) === em(e.b),
            B('Emergencias del país', () => EMG.abre(e.b)),
          ),
          h(
            'div',
            { class: 'links' },
            R5.calla(CPA.k, e.key, ok, pin, 'Ya estoy listo', 'Reabrir'),
            B('Buscar un vuelo', () => CPA.vuelo(P.q, e)),
            B('Tus bancos', () => BNK.abre()),
          ),
          src
            ? h(
                'p',
                { class: 'nota2' },
                h('span', null, 'Enchufes y voltaje:'),
                HER.nt('span', ' '),
                h(
                  'a',
                  { class: 'lnk', href: src.u, target: '_blank', rel: 'noopener', 'data-nt': true },
                  CPA.dom(src.u),
                ),
                HER.nt('span', ' · ' + src.d),
              )
            : null,
        ];
      },
      {
        m: 1,
        n: [
          FZ.nota(
            'Avisa en la página desde las 12:00 del día anterior y hasta las 14:00 del día del cambio. La notificación llega a las 12:00 del día anterior. Son los mismos datos que ya usa el Atlas. En países con varias horas se usa la principal.',
          ),
          R5.fuente(
            'Wikipedia: List of circulating currencies',
            'https://en.wikipedia.org/wiki/List_of_circulating_currencies',
          ),
          R5.fuente('IANA Time Zone Database', 'https://www.iana.org/time-zones'),
          R5.fuente(
            'Wikipedia: List of official languages by country and territory',
            'https://en.wikipedia.org/wiki/List_of_official_languages_by_country_and_territory',
          ),
          PSD.fuente('Wikivoyage: Water', 'https://en.wikivoyage.org/wiki/Water', 'CC BY-SA'),
          PSD.fuente('Wikivoyage: Tipping', 'https://en.wikivoyage.org/wiki/Tipping', 'CC BY-SA'),
          h(
            'p',
            { class: 'nota2' },
            h(
              'a',
              {
                class: 'lnk',
                href: 'https://en.wikipedia.org/wiki/List_of_emergency_telephone_numbers',
                target: '_blank',
                rel: 'noopener',
              },
              'Fuente: Wikipedia, diciembre de 2026',
            ),
          ),
        ],
      },
    );
  },
  async chuleta(c) {
    await CHU.abre();
    const D = document.querySelectorAll('dialog[open]'),
      s = D.length && D[D.length - 1].querySelector('select');
    if (s && [...s.options].some((o) => o.value === c) && s.value !== c) {
      s.value = c;
      s.dispatchEvent(new Event('change'));
    }
  },
  dom(u) {
    try {
      return new URL(u).hostname.replace(/^www\./, '');
    } catch (e) {
      return u;
    }
  },
};
