import { MOV } from '../animaciones/movimiento';
import { wLoad } from '../mapas/mapa-mundo';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { kmd, nLoad } from '../nucleo/datos-pais';
import { NS, h, sv } from '../nucleo/dom';
import { CACHE } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { favsOf } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { IT } from '../pantallas/mi-viaje';
import { BAN } from './banderas';
import { DIA } from './diario';
import { FOT } from './fotos';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { PRE } from './presupuesto';
import { mas1 } from './utiles';
import { TRI } from './varios-viajes';
import { VIS } from './vistas';

/* ===== resumen del viaje: álbum con ruta, fotos, notas y gastos; se descarga como página o como imagen ===== */
export const ALB: any = {
  o: { fotos: 1, notas: 1, lugares: 1, gastos: 0 },
  p: 0,
  async junta(q) {
    const Q = HER.dias(q),
      f0 = Q[0] && Q[0].f,
      f1 = f0 && Q[Q.length - 1].f,
      H = HER.lee('hechos'),
      V = HER.lee('gastos'),
      E = HER.lee('diario').filter((e) => q.C.includes(e.c) && (e.t || e.ph.length)),
      en = f0 ? E.filter((e) => e.f >= mas1(f0, -1) && e.f <= mas1(f1, 1)) : E,
      N = (en.length ? en : E).sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : 0));
    try {
      await nLoad();
    } catch (e) {}
    const P = q.C.map((c) => {
      const d = q.D[c],
        X = Q.filter((x) => x.c === c),
        I = (IT.propio(c, d) ? IT.dias(c, d).flat() : favsOf(c))
          .map((id) => d.places.find((p) => p.id === id))
          .filter(Boolean),
        he = I.filter((p) => H[c + '|' + p.id]),
        Z = I.filter((p) => p.lat != null),
        S_ = Z.length ? Z : VJ.paradas(c, d, IT.n(c, d)),
        e = N.filter((x) => x.c === c);
      return {
        c,
        n: X.length,
        a: X[0] && X[0].f,
        z: X.length && X[X.length - 1].f,
        L: he.length ? he : I,
        he: he.length > 0,
        pt: S_.map((p) => [p.lat, p.lng]),
        N: e,
      };
    }).filter((x) => x.n || x.N.length);
    const pts = P.flatMap((x) => x.pt),
      km = pts.reduce((s, p, i) => (i ? s + kmd(pts[i - 1], p) : 0), 0),
      cat = GAS.C.map((c) => [c, GAS.suma(V.L.filter((e) => e.cat === c))])
        .filter((x) => x[1])
        .sort((a, b) => b[1] - a[1]),
      v = TRI.lee(),
      t = v.L.find((x) => x.id === v.act);
    return {
      Q,
      f0,
      f1,
      P,
      N,
      F: N.flatMap((e) => e.ph.map((id) => ({ id, e }))),
      km,
      cat,
      g: GAS.suma(V.L),
      t: TRI.nom(t),
      lu: P.reduce((a, x) => a + x.L.length, 0),
      he: P.some((x) => x.he),
      fin: f1 && f1 < HER.iso(new Date()),
    };
  },
  fechas: (R) =>
    R.f0
      ? HER.largo(R.f0, { day: 'numeric', month: 'long', year: 'numeric' }) +
        ' – ' +
        HER.largo(R.f1, { day: 'numeric', month: 'long', year: 'numeric' })
      : '',
  cifras: (R) =>
    [
      [R.Q.length, R.Q.length === 1 ? 'día' : 'días'],
      [R.P.length, R.P.length === 1 ? 'país' : 'países'],
      [
        R.lu,
        R.he
          ? R.lu === 1
            ? 'lugar visitado'
            : 'lugares visitados'
          : R.lu === 1
            ? 'lugar en tu ruta'
            : 'lugares en tu ruta',
      ],
      [Math.round(R.km).toLocaleString(IDM.loc), 'km en línea recta'],
      ALB.o.fotos && [R.F.length, R.F.length === 1 ? 'foto' : 'fotos'],
      ALB.o.gastos && [GAS.fmt(R.g), 'gastado'],
    ].filter((x) => x && x[0] && x[0] !== '0'),
  async mapa(R) {
    let W;
    try {
      W = await wLoad();
    } catch (e) {
      return null;
    }
    const A = R.P.filter((x) => x.pt.length).map((x) => ({ c: x.c, p: x.pt }));
    if (!A.length) return null;
    let X = A.flatMap((a) => a.p.map((p) => p[1]));
    const gi = Math.max(...X) - Math.min(...X) > 180,
      ln = (v) => (gi && v < 0 ? v + 360 : v),
      k = 0.8,
      pt = A.flatMap((a) => a.p.map((p) => [ln(p[1]) * k, -p[0]]));
    const xs = pt.map((p) => p[0]),
      ys = pt.map((p) => p[1]),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys);
    let w = Math.max((x1 - x0) * 1.4, 9),
      t = Math.max((y1 - y0) * 1.5, 4.5);
    if (w / t < 2) w = t * 2;
    else t = w / 2;
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      u = w / 900,
      V = new Set(A.map((a) => a.c)),
      ac = '#0066cc';
    const g = (o) =>
        sv(
          'g',
          { transform: `translate(${o},0) scale(${k},1)` },
          sv('path', {
            d: W.land + Object.values(W.c).join(''),
            fill: '#fff',
            stroke: '#c3c9cf',
            'stroke-width': String(u),
          }),
          ...Object.entries(W.c)
            .filter(([c]) => V.has(c))
            .map(([, d]) =>
              sv('path', { d, fill: ac, 'fill-opacity': '.28', stroke: ac, 'stroke-width': String(1.4 * u) }),
            ),
        ),
      s = sv(
        'svg',
        {
          viewBox: `${cx - w / 2} ${cy - t / 2} ${w} ${t}`,
          role: 'img',
          'aria-label': 'Mapa de tu ruta',
          class: 'rem',
          xmlns: NS,
        },
        sv('rect', {
          x: String(cx - w / 2),
          y: String(cy - t / 2),
          width: String(w),
          height: String(t),
          fill: '#dceaf2',
        }),
        g(0),
      );
    if (gi) s.append(g(360 * k));
    s.append(
      sv('polyline', {
        points: pt.map((p) => p.join()).join(' '),
        fill: 'none',
        stroke: ac,
        'stroke-width': String(3.5 * u),
        'stroke-linejoin': 'round',
        'stroke-linecap': 'round',
        class: 'rel',
        pathLength: '100',
      }),
      ...pt.map((p) =>
        sv('circle', {
          cx: String(p[0]),
          cy: String(p[1]),
          r: String(6 * u),
          fill: '#fff',
          stroke: ac,
          'stroke-width': String(3 * u),
        }),
      ),
    );
    return s;
  },
  async portada(R) {
    const f = R.F.length && ALB.o.fotos ? R.F[ALB.p % R.F.length] : null,
      v = f && (await FOT.lee(f.id));
    if (v) return { f: v, cr: '' };
    const x = R.P[0];
    if (!x) return null;
    const d = CACHE[x.c],
      m = d.photos[d.meta.heroKey];
    if (!m || !m.f) return null;
    let u = m.f;
    try {
      const r = await fetch('data/H-' + x.c + '.json');
      if (r.ok) u = (await r.json()).f;
    } catch (e) {}
    return { f: u, cr: IDM.t('Foto') + ': ' + m.a + ', ' + m.l + ', Wikimedia Commons' };
  },
  tit(R) {
    return R.t === IDM.t('Mi viaje') && R.P.length
      ? R.P.slice(0, 3)
          .map((x) => IDM.nom(x.c))
          .join(', ') + (R.P.length > 3 ? '…' : '')
      : R.t;
  },
  async imagen(q, R) {
    const po = await ALB.portada(R),
      W = 1080,
      H = 1350,
      c = h('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d'),
      ff = getComputedStyle(document.body).fontFamily,
      cl = ['#0066cc', '#4da3ff'];
    x.fillStyle = cl[0];
    x.fillRect(0, 0, W, H);
    if (po) {
      const i = new Image();
      i.src = po.f;
      await i.decode();
      const k = Math.max(W / i.naturalWidth, H / i.naturalHeight),
        w = i.naturalWidth * k,
        z = i.naturalHeight * k;
      x.drawImage(i, (W - w) / 2, (H - z) / 2, w, z);
    }
    const g = x.createLinearGradient(0, H * 0.3, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.55, 'rgba(0,0,0,.62)');
    g.addColorStop(1, 'rgba(0,0,0,.9)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.textBaseline = 'alphabetic';
    x.fillStyle = '#fff';
    const C = ALB.cifras(R).slice(0, 6),
      fil = Math.ceil(C.length / 3);
    let y = H - 70 - (po && po.cr ? 34 : 0);
    C.forEach(([n, t], i) => {
      const X = 70 + (i % 3) * 320,
        Y = y - (fil - 1 - Math.floor(i / 3)) * 118;
      let s = 54;
      do {
        x.font = `700 ${s}px ${ff}`;
        s -= 3;
      } while (x.measureText(String(n)).width > 300 && s > 24);
      x.fillText(String(n), X, Y - 36);
      x.globalAlpha = 0.82;
      let z = 26;
      do {
        x.font = `500 ${z}px ${ff}`;
        z--;
      } while (x.measureText(IDM.t(t)).width > 300 && z > 15);
      x.fillText(IDM.t(t), X, Y);
      x.globalAlpha = 1;
    });
    y -= fil * 118 + 26;
    try {
      const b = new Image();
      b.src = 'data/banderas.webp';
      await b.decode();
      const w = b.naturalWidth / 12,
        z = w * 0.75;
      R.P.slice(0, 10).forEach((p, i) => {
        const n = BAN.hay(p.c);
        if (n < 0) return;
        x.save();
        x.beginPath();
        x.roundRect(70 + i * 92, y - 54, 76, 57, 9);
        x.clip();
        x.drawImage(b, (n % 12) * w, Math.floor(n / 12) * z, w, z, 70 + i * 92, y - 54, 76, 57);
        x.restore();
      });
    } catch (e) {}
    y -= 94;
    const fe = ALB.fechas(R);
    if (fe) {
      x.font = `500 34px ${ff}`;
      x.fillText(fe, 70, y);
      y -= 62;
    }
    const T = ALB.tit(R);
    let s = 104;
    do {
      x.font = `700 ${s}px ${ff}`;
      s -= 4;
    } while (x.measureText(T).width > W - 140 && s > 38);
    x.fillText(T, 66, y);
    if (po && po.cr) {
      x.font = `400 19px ${ff}`;
      x.globalAlpha = 0.75;
      x.fillText(po.cr.slice(0, 110), 70, H - 28);
      x.globalAlpha = 1;
    }
    return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('sin imagen'))), 'image/jpeg', 0.9));
  },
  async pagina(q, R) {
    const e = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
      t = (s) => e(IDM.t(s)),
      po = await ALB.portada(R),
      m = await ALB.mapa(R),
      O = ALB.o,
      cl = ['#0066cc'],
      co = { day: 'numeric', month: 'long', year: 'numeric' },
      S_ = [];
    for (const x of R.P) {
      const N = [];
      for (const n of x.N) {
        let g = '';
        if (O.fotos)
          for (const id of n.ph) {
            const v = await FOT.lee(id);
            if (v) g += `<img src="${e(v)}" alt="">`;
          }
        if ((O.notas && n.t) || g)
          N.push(
            `<article><h3>${e(HER.largo(n.f, co))}</h3>${O.notas && n.t ? `<p>${e(n.t).replace(/\n/g, '<br>')}</p>` : ''}${g ? `<div class="g">${g}</div>` : ''}</article>`,
          );
      }
      S_.push(
        `<section style="--c:${cl[0]}"><h2>${e(IDM.nom(x.c))}</h2><p class="m">${e(IDM.t(x.n + (x.n === 1 ? ' día' : ' días')))}${x.a ? ' · ' + e(HER.largo(x.a, co) + ' – ' + HER.largo(x.z, co)) : ''}</p>${O.lugares && x.L.length ? `<ul>${x.L.map((p) => `<li>${e(p.mio ? p.n : IDM.x(p.n) || p.n)}</li>`).join('')}</ul>` : ''}${N.join('')}</section>`,
      );
    }
    return `<!DOCTYPE html><html lang="${e(document.documentElement.lang || 'es')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>${e(ALB.tit(R))}</title><style>*{box-sizing:border-box}body{margin:0;font:18px/1.55 -apple-system,Inter,"Segoe UI",Roboto,sans-serif;color:#1d1d1f;background:#fff}header{min-height:78vh;display:flex;flex-direction:column;justify-content:flex-end;padding:40px max(24px,calc(50vw - 480px));color:#fff;background:linear-gradient(transparent 35%,rgb(0 0 0/.75))${po ? `,url("${po.f}") center/cover` : `,${cl[0]}`};position:relative}h1{font-size:clamp(40px,9vw,88px);line-height:1.03;letter-spacing:-.03em;margin:0 0 8px;overflow-wrap:anywhere}header p{margin:0}header small{opacity:.75;font-size:13px;margin-top:14px}main{max-width:1008px;margin:0 auto;padding:36px 24px 60px}.k{display:flex;flex-wrap:wrap;gap:16px 44px;margin:0 0 30px;padding:0}.k div{display:flex;flex-direction:column}.k b{font-size:36px;letter-spacing:-.02em;line-height:1.15}.m,.k span{color:#59595f}svg{width:100%;border-radius:24px;display:block}section{margin-top:56px;border-top:5px solid var(--c);padding-top:18px}h2{font-size:40px;letter-spacing:-.03em;margin:0;color:var(--c)}ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px}li{background:#f2f2f5;border-radius:99px;padding:5px 15px;font-size:16px}h3{font-size:17px;margin:28px 0 4px}article p{margin:0 0 12px;max-width:68ch}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}.g img{width:100%;height:100%;max-height:460px;object-fit:cover;border-radius:16px}table{border-collapse:collapse;width:100%;max-width:520px}td{padding:9px 0;border-bottom:1px solid #ddd}td+td{text-align:right;font-weight:600}@media print{header{min-height:60vh}article,.g img{break-inside:avoid}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body><header><h1>${e(ALB.tit(R))}</h1><p>${e(ALB.fechas(R))}</p>${po && po.cr ? `<small>${e(po.cr)}</small>` : ''}</header><main><div class="k">${ALB.cifras(
      R,
    )
      .map(([n, x]) => `<div><b>${e(n)}</b><span>${t(x)}</span></div>`)
      .join(
        '',
      )}</div>${m ? m.outerHTML : ''}${S_.join('')}${O.gastos && R.cat.length ? `<section style="--c:${cl[0]}"><h2>${t('Gastos')}</h2><table>${R.cat.map(([c, v]) => `<tr><td>${t(c)}</td><td>${e(GAS.fmt(v))}</td></tr>`).join('')}<tr><td>${t('Total')}</td><td>${e(GAS.fmt(R.g))}</td></tr></table></section>` : ''}</main></body></html>`;
  },
  nom: (R) =>
    (
      norm(ALB.tit(R))
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'mi-viaje'
    ).slice(0, 50),
  async saca(bt, f) {
    const a = bt.textContent;
    bt.disabled = true;
    bt.textContent = IDM.t('Preparando…');
    try {
      await f();
    } catch (e) {
      if (e && e.name !== 'AbortError')
        toast('No se pudo crear. Inténtalo de nuevo o ábrelo desde la dirección web del Atlas.');
    }
    bt.disabled = false;
    bt.textContent = a;
  },
  async pinta(b, q) {
    if (!q.C.length) {
      b.replaceChildren(
        HER.vacio(
          'Aquí quedará el recuerdo de tu viaje',
          'Agrega un país a tu plan. Con tus fotos, notas y gastos se arma un álbum para guardar o compartir.',
          HER.btn('Ir al plan', () => VIS.ver('plan')),
        ),
      );
      return;
    }
    const R = await ALB.junta(q),
      [po, m] = await Promise.all([ALB.portada(R), ALB.mapa(R)]);
    if (VIS.v !== 'resumen') return;
    const O = ALB.o,
      fo = (x) => {
        const e = h('button', {
          type: 'button',
          'aria-label': 'Ver foto',
          on: {
            click: () =>
              FOT.ver(
                R.F.map((y) => y.id),
                R.F.findIndex((y) => y.id === x),
              ),
          },
        });
        FOT.lee(x).then((v) => {
          if (v) e.style.backgroundImage = `url("${v}")`;
        });
        return e;
      },
      ba = (n, bl, t) => VJ.bajar(n, bl, t),
      tog = (k, t) =>
        h(
          'label',
          { class: 'trc' },
          h('input', {
            type: 'checkbox',
            checked: O[k] ? '' : null,
            on: {
              change: (e) => {
                O[k] = e.target.checked ? 1 : 0;
                VIS.pinta();
              },
            },
          }),
          h('span', null, t),
        ),
      im = () => ALB.imagen(q, R);
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Resumen del viaje'),
          h(
            'p',
            { class: 'm' },
            R.fin ? 'Así fue tu viaje.' : 'Se va armando solo con lo que anotas en Hoy, Diario y Gastos.',
          ),
        ),
      ),
      h(
        'div',
        {
          class: 'rep',
          style: po ? `background-image:linear-gradient(transparent 30%,rgb(0 0 0/.78)),url("${po.f}")` : '',
        },
        h(
          'div',
          null,
          HER.nt('h4', ALB.tit(R)),
          HER.nt('p', ALB.fechas(R)),
          po && po.cr ? HER.nt('small', po.cr) : null,
        ),
        R.F.length > 1 && O.fotos
          ? HER.btn(
              'Cambiar portada',
              () => {
                ALB.p++;
                VIS.pinta();
              },
              'sm',
            )
          : null,
      ),
      h(
        'div',
        { class: 'rek' },
        ...ALB.cifras(R).map(([n, t]) => h('div', null, HER.nt('b', String(n)), h('span', null, t))),
      ),
      m || '',
      ...R.P.map((x) =>
        h(
          'section',
          { class: 'res1' },
          h('h4', null, BAN.n(x.c)),
          h(
            'p',
            { class: 'm' },
            h('span', null, x.n + (x.n === 1 ? ' día' : ' días')),
            x.a
              ? HER.nt(
                  'span',
                  ' · ' +
                    HER.largo(x.a, { day: 'numeric', month: 'short' }) +
                    ' – ' +
                    HER.largo(x.z, { day: 'numeric', month: 'short' }),
                )
              : null,
          ),
          O.lugares && x.L.length
            ? h('div', { class: 'reu' }, ...x.L.map((p) => (p.mio ? HER.nt('span', p.n) : h('span', null, p.n))))
            : null,
          ...x.N.filter((n) => (O.notas && n.t) || (O.fotos && n.ph.length)).map((n) =>
            h(
              'article',
              { class: 'den' },
              HER.nt('b', HER.largo(n.f, { weekday: 'long', day: 'numeric', month: 'long' })),
              O.notas && n.t ? HER.nt('p', n.t) : null,
              O.fotos && n.ph.length ? h('div', { class: 'dfo' }, ...n.ph.map(fo)) : null,
            ),
          ),
          x.N.length
            ? null
            : h(
                'div',
                { class: 'links' },
                HER.btn(
                  'Escribir una nota',
                  () => {
                    VIS.v = 'diario';
                    store.set('viaje-vista', 'diario');
                    VIS.marca();
                    DIA.abre(x.c);
                  },
                  'ghost sm',
                ),
              ),
        ),
      ),
      O.gastos && R.cat.length
        ? h(
            'section',
            { class: 'box' },
            h('h3', null, 'Gastos'),
            h(
              'div',
              { class: 'gba' },
              ...R.cat.flatMap(([c, v]) => [h('span', null, c), PRE.barra(v, R.cat[0][1]), HER.nt('b', GAS.fmt(v))]),
            ),
          )
        : '',
      h(
        'section',
        { class: 'box rec' },
        h('h3', null, 'Guardar y compartir'),
        h('p', { class: 'm' }, 'Elige qué incluir. Tus reservas y documentos nunca van aquí.'),
        h(
          'div',
          { class: 'ret' },
          tog('fotos', 'Fotos'),
          tog('notas', 'Notas'),
          tog('lugares', 'Lugares'),
          tog('gastos', 'Gastos'),
        ),
        h(
          'div',
          { class: 'links' },
          navigator.canShare && !VJ.claude
            ? HER.btn('Compartir imagen', async (e) =>
                ALB.saca(e.currentTarget, async () => {
                  const f = new File([(await im()) as any], ALB.nom(R) + '.jpg', { type: 'image/jpeg' });
                  if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f] });
                  else await ba(f.name, f, 'image/jpeg');
                }),
              )
            : null,
          HER.btn(
            'Descargar imagen',
            (e) => ALB.saca(e.currentTarget, async () => ba(ALB.nom(R) + '.jpg', await im(), 'image/jpeg')),
            navigator.canShare && !VJ.claude ? 'ghost' : null,
          ),
          HER.btn(
            'Descargar álbum',
            (e) => ALB.saca(e.currentTarget, async () => ba(ALB.nom(R) + '.html', await ALB.pagina(q, R), 'text/html')),
            'ghost',
          ),
        ),
        h(
          'p',
          { class: 'nota2' },
          'El álbum es una página que se abre en cualquier navegador. Solo lo ve quien reciba el archivo.',
        ),
      ),
    );
    const li = b.querySelector('.rel');
    if (li && !MOV.quieto() && !ALB.ya) {
      ALB.ya = 1;
      li.setAttribute('stroke-dasharray', '100');
      li.animate([{ strokeDashoffset: '100' }, { strokeDashoffset: '0' }], { duration: 1500, easing: 'ease-in-out' });
    }
  },
};
