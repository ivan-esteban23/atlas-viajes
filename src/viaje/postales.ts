import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { PLAN } from '../nucleo/plan';
import { IT, ponerRenderFav, renderFav } from '../pantallas/mi-viaje';
import { ponerRenderHero, renderHero } from '../pantallas/portada';
import { MNO } from './a-mano';
import { AHO } from './ahorro';
import { ARM } from './armar-viaje';
import { CAL } from './calendario';
import { DIA } from './diario';
import { HAL } from './encontrar-destino';
import { FER } from './feriados';
import { FOT } from './fotos';
import { FRA } from './frases';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { JUE } from './juegos';
import { VJ } from './preparar';
import { TRA } from './tramites';
import { mas1 } from './utiles';
import { TRI } from './varios-viajes';
import { VIS } from './vistas';

/* ===== postales con las fotos del diario: se dibujan en el equipo ===== */
export const POS = {
  async dibuja(e, id, mo) {
    const v = await FOT.lee(id),
      i = new Image();
    i.src = v;
    await i.decode();
    const W = 1080,
      H = 1350,
      c = h('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d'),
      P = mo ? [0, 0, W, H] : [54, 54, W - 108, 900],
      k = Math.max(P[2] / i.naturalWidth, P[3] / i.naturalHeight),
      w = P[2] / k,
      z = P[3] / k,
      co = '#1d1d1f',
      ff = getComputedStyle(document.body).fontFamily;
    x.fillStyle = '#fbf7ef';
    x.fillRect(0, 0, W, H);
    x.drawImage(i, (i.naturalWidth - w) / 2, (i.naturalHeight - z) / 2, w, z, ...P);
    if (mo) {
      const g = x.createLinearGradient(0, H * 0.45, 0, H);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,.78)');
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
    }
    const N = IDM.nom(e.c),
      tx = mo ? '#fff' : co,
      an = mo ? W - 140 : 690;
    x.fillStyle = tx;
    x.textBaseline = 'alphabetic';
    let s = mo ? 104 : 76;
    do {
      x.font = `700 ${s}px ${ff}`;
      s -= 4;
    } while (x.measureText(N).width > an && s > 30);
    /* el texto se corta por palabras o, en los idiomas sin espacios, por letra */
    x.font = `400 36px ${ff}`;
    const L = [],
      U =
        e.t
          .replace(/\s+/g, ' ')
          .trim()
          .match(/[\u3040-\u30ff\u3400-\u9fff]\s?|[^\s\u3040-\u30ff\u3400-\u9fff]+\s?/g) || [];
    let l = '';
    for (const u of U) {
      if (x.measureText(l + u).width > an && l) {
        L.push(l.trim());
        l = u;
      } else l += u;
    }
    if (l) L.push(l.trim());
    const M = L.slice(0, mo ? 4 : 3);
    if (L.length > M.length) M[M.length - 1] = M[M.length - 1].replace(/.{2}$/, '') + '…';
    const y0 = mo ? H - 90 - M.length * 48 : 1050;
    x.font = `700 ${s + 4}px ${ff}`;
    x.fillText(N, mo ? 70 : 54, y0);
    x.font = `400 36px ${ff}`;
    x.globalAlpha = 0.86;
    M.forEach((t, j) => x.fillText(t, mo ? 70 : 54, y0 + 62 + j * 48));
    x.globalAlpha = 1;
    x.font = `600 30px ${ff}`;
    x.fillText(
      HER.largo(e.f, { day: 'numeric', month: 'long', year: 'numeric' }),
      mo ? 70 : 54,
      mo ? y0 - s - 22 : 1290,
    );
    if (!mo) {
      x.save();
      x.translate(905, 1130);
      x.rotate(-0.14);
      x.strokeStyle = x.fillStyle = '#c2410c';
      x.lineWidth = 6;
      x.beginPath();
      x.arc(0, 0, 116, 0, 7);
      x.stroke();
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(0, 0, 100, 0, 7);
      x.stroke();
      x.textAlign = 'center';
      x.font = `700 60px ${ff}`;
      x.fillText(e.c, 0, 12);
      x.font = `600 27px ${ff}`;
      x.fillText(e.f.slice(0, 7).replace('-', ' · '), 0, 54);
      x.fillText('✈', 0, -48);
      x.restore();
    }
    return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9));
  },
  async abre(e) {
    let mo = 0,
      id = e.ph[0],
      B = null,
      u = '',
      tk = 0;
    const im = h('img', { alt: 'Tu postal', class: 'pos' }),
      ho = async () => {
        const t = ++tk;
        try {
          const b = await POS.dibuja(e, id, mo);
          if (t !== tk) return;
          B = b;
          if (u) URL.revokeObjectURL(u);
          im.src = u = URL.createObjectURL(B);
          MOV.funde(im, 200);
          const f = new File([B], 'postal.jpg', { type: 'image/jpeg' });
          co.hidden = !(navigator.canShare && navigator.canShare({ files: [f] }));
        } catch (x) {
          toast('No se pudo crear la postal');
        }
      },
      ch = h(
        'div',
        { class: 'chips', style: 'justify-content:center' },
        ...['Clásica', 'Foto completa'].map((t, k) =>
          h(
            'button',
            {
              class: 'chip',
              type: 'button',
              'aria-pressed': k === mo,
              on: {
                click: (x) => {
                  mo = k;
                  [...ch.children].forEach((b) => b.setAttribute('aria-pressed', b === x.currentTarget));
                  ho();
                },
              },
            },
            t,
          ),
        ),
      ),
      co = HER.btn(
        'Compartir',
        () => B && navigator.share({ files: [new File([B], 'postal.jpg', { type: 'image/jpeg' })] }).catch(() => {}),
        'ghost',
      );
    co.hidden = true;
    const d = HAL.dia(
      'Crear postal',
      ch,
      e.ph.length > 1
        ? h(
            'div',
            { class: 'dfo pof' },
            ...e.ph.map((p, i) => {
              const b = h('button', {
                type: 'button',
                'aria-label': 'Foto ' + (i + 1),
                on: {
                  click: () => {
                    id = p;
                    ho();
                  },
                },
              });
              FOT.lee(p).then((v) => {
                if (v) b.style.backgroundImage = `url("${v}")`;
              });
              return b;
            }),
          )
        : null,
      im,
      h(
        'p',
        { class: 'nota2', style: 'text-align:center' },
        'Se crea en tu equipo: la foto no se sube a ninguna parte.',
      ),
      h(
        'div',
        { class: 'links', style: 'justify-content:center' },
        HER.btn('Descargar postal', async () => {
          if (!B) return;
          try {
            await VJ.bajar('postal-' + e.c + '.jpg', B, 'image/jpeg');
            toast('Postal descargada');
          } catch (x) {
            toast('No se descargó. Inténtalo de nuevo o ábrelo desde la dirección web del Atlas.');
          }
        }),
        co,
      ),
    );
    d.addEventListener('close', () => u && URL.revokeObjectURL(u));
    ho();
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarPOS() {
  /* ===== plazos de los trámites al calendario, con aviso la mañana de ese día ===== */
  TRA.ics = () => {
    const V = HER.lee('tramites'),
      esc = (t) =>
        String(t)
          .replace(/\\/g, '\\\\')
          .replace(/\r?\n/g, '\\n')
          .replace(/([,;])/g, '\\$1'),
      n = (f) => f.replace(/-/g, ''),
      se = new Date().toISOString().replace(/[-:]|\.\d+/g, ''),
      en = new TextEncoder(),
      dobla = (l) => {
        const o = [];
        let a = '',
          k = 0;
        for (const x of l) {
          const m = en.encode(x).length;
          if (k + m > 74) {
            o.push(a);
            a = ' ';
            k = 1;
          }
          a += x;
          k += m;
        }
        o.push(a);
        return o.join('\r\n');
      },
      hoy = HER.iso(new Date()),
      R = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Atlas de Viajes//Antes de salir//ES',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
      ];
    TRA.lista(V)
      .filter((x) => !V.chk[x.id])
      .forEach((x) => {
        const f = [TRA.fe(x.n), hoy].sort()[1];
        R.push(
          'BEGIN:VEVENT',
          'UID:' + esc(x.id) + '-tramite@atlas-de-viajes',
          'DTSTAMP:' + se,
          'SEQUENCE:' + Math.floor(Date.now() / 6e4 - 29e6),
          'DTSTART;VALUE=DATE:' + n(f),
          'DTEND;VALUE=DATE:' + n(mas1(f, 1)),
          'SUMMARY:' + esc((x as any).mio ? x.t : IDM.t(x.t)),
          'DESCRIPTION:' + esc(x.d ? IDM.t(x.d) : ''),
          'TRANSP:TRANSPARENT',
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          'DESCRIPTION:' + esc((x as any).mio ? x.t : IDM.t(x.t)),
          'TRIGGER:PT9H',
          'END:VALARM',
          'END:VEVENT',
        );
      });
    R.push('END:VCALENDAR');
    return R.map(dobla).join('\r\n') + '\r\n';
  };
  /* ===== enganches ===== */
  {
    const S_: any = HER.sano,
      o = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}),
      lista = (a, b) => {
        const y = new Set(a.map((x) => x.id));
        return a.concat(b.filter((x) => !y.has(x.id)));
      },
      nu = (x) => typeof x === 'number' && isFinite(x) && x >= 0,
      pl = (x) => x && nu(x.m) && nu(x.u) && nu(x.k) && /^[A-Z]{3}$/.test(x.cur);
    S_.hechos = (v) =>
      Object.fromEntries(
        Object.entries(o(v))
          .filter(([k, x]) => x && k.length < 80)
          .slice(0, 3000)
          .map(([k]) => [k, 1]),
      );
    HER.une['atlas-hechos'] = (a, b) => ({ ...S_.hechos(b), ...S_.hechos(a) });
    S_.ahorro = (v) => {
      v = o(v);
      return {
        meta: pl(v.meta) ? v.meta : null,
        L: (Array.isArray(v.L) ? v.L : []).filter((x) => pl(x) && typeof x.id === 'string' && HER.esF(x.f)),
      };
    };
    HER.une['atlas-ahorro'] = (a, b) => {
      a = S_.ahorro(a);
      b = S_.ahorro(b);
      return { meta: a.meta || b.meta, L: lista(a.L, b.L) };
    };
    S_.viajes = (v) => {
      v = o(v);
      return {
        act: typeof v.act === 'string' ? v.act : '',
        L: (Array.isArray(v.L) ? v.L : [])
          .filter((x) => x && typeof x.id === 'string' && /^\w+$/.test(x.id))
          .slice(0, 60)
          .map((x) => {
            let d = null;
            if (x.d && typeof x.d === 'object') {
              d =
                VJ.valido({ atlas: 1, datos: Object.fromEntries(Object.entries(x.d).filter(([k]) => TRI.es(k))) }) ||
                {};
            }
            return { id: x.id, n: typeof x.n === 'string' ? x.n.slice(0, 40) : '', d };
          }),
      };
    };
    /* al sumar un respaldo, su viaje abierto ya entra en el de aquí: solo se agregan los otros */
    HER.une['atlas-viajes'] = (a, b) => {
      a = S_.viajes(a);
      b = S_.viajes(b);
      if (!a.L.length) a = { act: 'v1', L: [{ id: 'v1', n: '', d: null }] };
      return {
        act: a.act,
        L: lista(
          a.L,
          b.L.filter((x) => x.d && x.id !== b.act),
        ),
      };
    };
    const hy = HER.hay;
    HER.hay = () => hy() || HER.lee('viajes').L.length > 1 || HER.lee('ahorro').L.length || HER.lee('ahorro').meta;
    const cp = CAL.pinta;
    CAL.pinta = function (b, q) {
      cp(b, q);
      FER.enCal(b, q);
    };
    const mp = MNO.pinta;
    MNO.pinta = async function (b, q) {
      await mp(b, q);
      await FER.enMano(b);
    };
    const ip = IT.pinta;
    IT.pinta = function () {
      ip();
      ARM.dias();
    };
    const gp = GAS.pinta;
    GAS.pinta = function (b, q) {
      gp(b, q);
      const g = b.querySelector('.gto'),
        r = AHO.ritmo(q);
      if (g && r) g.append(r);
      const c = b.querySelector('.con');
      if (c) c.after(AHO.caja(q));
      if (AHO.fi) {
        AHO.fi = 0;
        ANI.fiesta(b.querySelector('.aho .fja'));
      }
      const l = b.querySelector('.gli:not(.aho .gli)');
      if (l) l.append(h('div', { class: 'links' }, HER.btn('Descargar para Excel', AHO.csv, 'ghost sm')));
    };
    const tp = TRA.pinta;
    TRA.pinta = function (b, q) {
      tp(b, q);
      const x = b.querySelector('.egr');
      if (x && HER.esF(PLAN.ini))
        x.after(
          h(
            'div',
            { class: 'links', style: 'margin-top:16px' },
            HER.btn(
              'Llevar los plazos a mi calendario',
              async () => {
                try {
                  await VJ.bajar('antes-de-salir.ics', TRA.ics(), 'text/calendar');
                  toast('Listo. Abre el archivo para agregarlos');
                } catch (e) {
                  toast('No se descargó. Inténtalo de nuevo o ábrelo desde la dirección web del Atlas.');
                }
              },
              'ghost sm',
            ),
          ),
        );
    };
    const fp = FRA.pinta;
    FRA.pinta = async function (b, q) {
      await fp(b, q);
      const J = FRA.J1 || (FRA.J1 = await FRA.lee().catch(() => null)),
        v = b.querySelector('.fgg');
      if (!J || !v || VIS.v !== 'frases' || b.querySelector('.pra')) return;
      const t = J.P[FRA.c][FRA.i],
        e = h(
          'button',
          { class: 'btn ghost sm pra', type: 'button', on: { click: () => JUE.frases(t) } },
          '🎯 Practicar',
        ),
        r = b.querySelector('.vob');
      r ? r.append(e) : v.before(h('div', { class: 'links', style: 'margin-bottom:16px' }, e));
    };
    const de = DIA.entrada;
    DIA.entrada = function (e) {
      const x = de(e);
      if (e.ph.length)
        x.append(
          h(
            'div',
            { class: 'links' },
            HER.btn('Crear postal', () => POS.abre(e), 'ghost sm'),
          ),
        );
      return x;
    };
    const ha = HAL.arma;
    HAL.arma = async function () {
      await ha();
      const m = document.querySelector('#hal .mh>.btn');
      if (m && !$('jueB'))
        m.replaceWith(
          h(
            'div',
            { class: 'links', style: 'margin:0' },
            m.cloneNode(false),
            HER.btn('📷 ¿Dónde es?', () => JUE.donde(), 'ghost'),
          ),
        );
      const z = document.querySelector('#hal .mh .btn');
      if (z && !z.id) {
        z.id = 'jueB';
        z.textContent = '🎲 Sorpréndeme';
        z.addEventListener('click', () => HAL.azar());
      }
    };
    const rf = renderFav;
    ponerRenderFav(async function () {
      TRI.barra();
      await rf();
    });
    const lt = VJ.archivos;
    VJ.archivos = () => [...lt(), 'FER'];
    const he = renderHero;
    ponerRenderHero(function () {
      he();
      if (!$('hArm'))
        $('hRuta').after(
          h(
            'button',
            { class: 'btn ghost', type: 'button', id: 'hArm', on: { click: () => ARM.abre(S.c) } },
            'Arma mi viaje',
          ),
        );
    });
    const ac = document.querySelector('footer .wrap>p:last-child');
    if (ac)
      ac.append(
        ' ',
        h('span', null, 'Feriados:'),
        ' ',
        h(
          'a',
          { class: 'lnk', href: 'https://github.com/vacanza/holidays', target: '_blank', rel: 'noopener' },
          'python-holidays',
        ),
        ' (MIT).',
      );
    addEventListener('storage', (e) => {
      if (e.key === 'atlas-viajes' && S.tab === 'viaje') TRI.barra();
    });
  }
}
