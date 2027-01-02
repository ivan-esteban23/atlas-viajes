import { MAN, byCode } from '../datos/paises';
import { refreshPins } from '../mapas/mapa-pais';
import { toast } from '../nucleo/aviso';
import { NEAR, getData, nLoad, openPlace, ponerGetData } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { CACHE, D, PL, S, byId, ponFavs, ponerById, ponerPL } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { PLAN, favsOf, savePlan } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { GRUPOS_ALL, ponerRenderExplore, renderExplore } from '../pantallas/explorar';
import { closeSheet, openSheet, ponerOpenSheet } from '../pantallas/ficha';
import { IT, renderFav } from '../pantallas/mi-viaje';
import { BAN } from './banderas';
import { COM } from './compartir';
import { HAL } from './encontrar-destino';
import { FOT } from './fotos';
import { HER } from './herramientas';
import { IMP } from './importar-lugares';
import { NUB } from './nube';
import { VJ } from './preparar';
import { VIS } from './vistas';

export const LUG: any = {
  K: [
    'Naturaleza',
    'Playa',
    'Mirador',
    'Cultura',
    'Barrio',
    'Comida',
    'Café o bar',
    'Compras',
    'Alojamiento',
    'Otro lugar',
  ],
  n: 1,
  G: 'Tus lugares',
  mio: (id) => String(id).startsWith('mio-'),
  /* saca nombre y punto de un enlace o texto pegado desde Google Maps */
  url(s) {
    s = String(s || '').trim();
    if (!s) return null;
    const n = (x) => (Math.abs(+x[0]) <= 90 && Math.abs(+x[1]) <= 180 ? [+x[0], +x[1]] : null),
      co = /^(-?\d{1,2}(?:\.\d+)?)\s*[,;]\s*(-?\d{1,3}(?:\.\d+)?)$/.exec(s);
    if (co) return { u: '', n: '', p: n([co[1], co[2]]) };
    const m = /https:\/\/[^\s<>"']+/.exec(s);
    if (!m) return null;
    let u;
    try {
      u = new URL(m[0]);
    } catch (e) {
      return null;
    }
    let t = u.href;
    try {
      t = decodeURIComponent(t);
    } catch (e) {}
    const p =
        /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(t) ||
        /[?&](?:q|query|ll|destination)=(?:loc:)?(-?\d+\.\d+),\s*\+?(-?\d+\.\d+)/.exec(t) ||
        /@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(t),
      l = /\/maps\/place\/([^/@]+)/.exec(t),
      a = s.slice(0, m.index).trim().split('\n')[0];
    return {
      u: u.href.slice(0, 1500),
      n: (a || (l ? l[1].replace(/\+/g, ' ') : '')).slice(0, 80),
      p: p ? n([p[1], p[2]]) : null,
    };
  },
  ficha: (x) => ({
    id: x.id,
    n: x.n,
    g: LUG.G,
    cat: x.cat,
    city: x.z,
    lat: x.lat,
    lng: x.lng,
    approx: !!x.ap,
    mejor: '',
    est: { P: 0, V: 0, O: 0, I: 0 },
    note: '',
    q: x.lat != null && !x.ap ? x.lat + ',' + x.lng : x.n + ' ' + (x.z || '') + ' ' + IDM.es[x.c],
    photo: x.ph ? x.id : null,
    facts: [],
    unc: [],
    mio: x,
  }),
  async mete(c) {
    const d = CACHE[c];
    if (!d || d._lug === LUG.n) return;
    const n = LUG.n,
      L = HER.lee('lugares').filter((x) => x.c === c),
      F = await Promise.all(L.map((x) => (x.ph ? FOT.lee(x.ph) : null)));
    if (d._lug === LUG.n) return;
    d._lug = n;
    for (let i = d.places.length; i--;) if (d.places[i].mio) d.places.splice(i, 1);
    Object.keys(d.photos).forEach((k) => {
      if (LUG.mio(k)) delete d.photos[k];
    });
    L.forEach((x, i) => {
      if (F[i]) d.photos[x.id] = { f: F[i], a: IDM.t('Tu foto'), l: '', p: '#' };
      d.places.push({ ...LUG.ficha(x), photo: F[i] ? x.id : null });
    });
    if (d === D) {
      ponerPL(D.places);
      ponerById(Object.fromEntries(PL.map((p) => [p.id, p])));
    }
  },
  async cambio() {
    LUG.n++;
    await Promise.all(Object.keys(CACHE).map(LUG.mete));
    renderExplore();
    refreshPins();
    if (S.tab === 'viaje') {
      if (VIS.v === 'plan') renderFav();
      else VIS.pinta();
    }
  },
  idx(o) {
    const L = HER.lee('lugares');
    if (!L.length) return o;
    o = { ...o };
    L.forEach((x) => {
      const y = (o[x.c] || []).filter((r) => r[0] !== x.id);
      o[x.c] = [...y, [x.id, x.n, x.z, x.cat, LUG.G]];
    });
    return o;
  },
  async forma(c, x?) {
    const F = {
      c: c || S.c,
      n: '',
      z: '',
      cat: 'Otro lugar',
      t: '',
      u: '',
      lat: null,
      lng: null,
      ap: 0,
      ph: null,
      ...x,
    };
    let nueva = null,
      quita = false,
      pt = F.lat != null && !F.ap ? [F.lat, F.lng] : null;
    const err = h('div', { class: 'err', role: 'alert' }),
      est = h('div', { class: 'nota2', role: 'status' }),
      I = (k, a) => h('input', { type: 'text', autocomplete: 'off', value: F[k] || null, ...a }),
      nn = I('n', { maxlength: '80', placeholder: 'Ej.: Café de la esquina' }),
      zz = I('z', { maxlength: '60', list: 'lugZ' }),
      dl = h('datalist', { id: 'lugZ' }),
      uu = h('textarea', { rows: '2', maxlength: '1800', placeholder: 'https://maps.app.goo.gl/…' }),
      tt = h('textarea', { rows: '3', maxlength: '1000' }),
      pa = h(
        'select',
        {
          on: {
            change: () => {
              F.c = pa.value;
              ciu();
            },
          },
        },
        ...[...MAN]
          .sort((a, b) => IDM.ord(a, b))
          .map((m) => h('option', { value: m.code, 'data-nt': true }, IDM.nom(m.code))),
      ),
      ca = h('select', null, ...LUG.K.map((k) => h('option', { value: k }, k))),
      gal = h('div', { class: 'dfo' }),
      fav = h('input', { type: 'checkbox', checked: x ? null : '' }),
      ciu = async () => {
        const k = F.c;
        try {
          await nLoad();
        } catch (e) {}
        if (k === F.c)
          dl.replaceChildren(
            ...Object.values((NEAR || {})[k] || {}).map((v) => h('option', { value: v[0], 'data-nt': true })),
          );
      },
      donde = () =>
        (est.textContent = pt
          ? 'Ubicación exacta lista.'
          : uu.value.trim()
            ? 'Ese enlace no trae el punto exacto. Para tenerlo, abre el lugar en Google Maps desde un computador y copia la dirección completa, o usa tu ubicación si estás ahí. Si no, se ubica en el centro de la ciudad.'
            : 'Sin enlace, se ubica en el centro de la ciudad.'),
      lee = () => {
        const r = LUG.url(uu.value);
        pt = r && r.p ? r.p : !uu.value.trim() && x && !F.ap && F.lat != null && !F.u ? [F.lat, F.lng] : null;
        if (r && r.n && !nn.value.trim()) nn.value = r.n;
        donde();
      },
      verF = async () => {
        const v = nueva ? nueva[1] : F.ph && !quita ? await FOT.lee(F.ph) : null;
        gal.replaceChildren(
          ...(v
            ? [
                h(
                  'div',
                  { style: `background-image:url("${v}")` },
                  h(
                    'button',
                    {
                      class: 'qx',
                      type: 'button',
                      'aria-label': 'Quitar foto',
                      on: {
                        click: () => {
                          nueva = null;
                          quita = true;
                          verF();
                        },
                      },
                    },
                    '✕',
                  ),
                ),
              ]
            : []),
        );
      },
      fi = h('input', {
        type: 'file',
        accept: 'image/*',
        style: 'display:none',
        on: {
          change: async (e) => {
            const f = e.target.files[0];
            e.target.value = '';
            if (!f) return;
            err.textContent = '';
            try {
              nueva = [HER.id(), await FOT.achica(f)];
            } catch (_) {
              err.textContent = 'Una foto no se pudo abrir. Prueba con JPG o PNG.';
            }
            verF();
          },
        },
      }),
      gps = h(
        'button',
        {
          class: 'btn ghost sm',
          type: 'button',
          on: {
            click: () => {
              est.textContent = 'Buscando tu ubicación…';
              navigator.geolocation.getCurrentPosition(
                (g) => {
                  pt = [+g.coords.latitude.toFixed(6), +g.coords.longitude.toFixed(6)];
                  donde();
                },
                () => {
                  est.textContent = 'No se pudo leer tu ubicación.';
                },
                { enableHighAccuracy: true, timeout: 15000 },
              );
            },
          },
        },
        'Usar mi ubicación',
      );
    pa.value = F.c;
    ca.value = F.cat;
    uu.value = F.u;
    tt.value = F.t;
    uu.addEventListener('input', lee);
    ciu();
    verF();
    donde();
    const d = HAL.dia(
      x ? 'Editar tu lugar' : 'Agregar un lugar',
      h(
        'p',
        { class: 'm' },
        NUB.on()
          ? 'Guarda lo que descubras: aparece en el mapa, en Explorar y en tu plan. Se guarda cifrado entre tus equipos.'
          : 'Guarda lo que descubras: aparece en el mapa, en Explorar y en tu plan. Queda solo en este navegador.',
      ),
      h(
        'form',
        {
          class: 'lfo',
          on: {
            submit: async (e) => {
              e.preventDefault();
              if (!nn.value.trim()) {
                err.textContent = 'Escribe el nombre del lugar.';
                nn.focus();
                return;
              }
              const r = LUG.url(uu.value),
                z = zz.value.trim();
              if (uu.value.trim() && !r) {
                err.textContent = 'Ese enlace no se entiende. Debe empezar con https://';
                uu.focus();
                return;
              }
              let p = pt,
                ap = 0;
              if (!p) {
                try {
                  await nLoad();
                } catch (_) {}
                const k = norm(z),
                  N = Object.values((NEAR || {})[F.c] || {}).find((v) => k && norm(v[0]) === k);
                if (N) {
                  p = [N[1], N[2]];
                  ap = 1;
                }
              }
              try {
                if (nueva) await FOT.guarda({ [nueva[0]]: nueva[1] });
              } catch (_) {
                err.textContent =
                  'Las fotos no se pudieron guardar en este navegador. Puede faltar espacio, o estar en modo privado.';
                return;
              }
              const y = {
                  id: F.id || 'mio-' + HER.id(),
                  c: F.c,
                  n: nn.value.trim(),
                  z,
                  cat: ca.value,
                  t: tt.value.trim(),
                  u: r ? r.u : '',
                  lat: p ? p[0] : null,
                  lng: p ? p[1] : null,
                  ap,
                  ph: nueva ? nueva[0] : quita ? null : F.ph,
                  f: F.f || HER.iso(new Date()),
                },
                L = HER.lee('lugares'),
                i = L.findIndex((w) => w.id === y.id);
              i < 0 ? L.push(y) : (L[i] = y);
              if (!HER.graba('lugares', L)) return;
              const era = x && x.c !== y.c && favsOf(x.c).includes(y.id);
              if (era)
                ponFavs(
                  x.c,
                  favsOf(x.c).filter((w) => w !== y.id),
                );
              if (fav.checked || era) ponFavs(y.c, [...new Set([...favsOf(y.c), y.id])]);
              d.close();
              closeSheet();
              await LUG.cambio();
              toast(x ? 'Cambios guardados' : 'Lugar agregado');
            },
          },
        },
        h(
          'div',
          { class: 'form' },
          h('label', { class: 'field anc' }, 'Enlace de Google Maps (opcional)', uu),
          h('div', { class: 'anc' }, est, VJ.claude || !navigator.geolocation ? null : gps),
          h('label', { class: 'field' }, 'Nombre', nn),
          h('label', { class: 'field' }, 'Tipo', ca),
          h('label', { class: 'field' }, 'País', pa),
          h('label', { class: 'field' }, 'Ciudad', zz, dl),
          h('label', { class: 'field anc' }, 'Nota (opcional)', tt),
        ),
        gal,
        fi,
        err,
        x ? null : h('label', { class: 'trc' }, fav, h('span', null, 'Sumarlo a Mi viaje')),
        h(
          'div',
          { class: 'links' },
          h('button', { class: 'btn', type: 'submit' }, x ? 'Guardar cambios' : 'Guardar lugar'),
          HER.btn('Agregar foto', () => fi.click(), 'ghost'),
        ),
      ),
    );
    nn.focus({ preventScroll: true });
  },
  borra(x) {
    const A = JSON.stringify(HER.lee('lugares')),
      f = favsOf(x.c),
      it = JSON.stringify(PLAN.it || {});
    HER.graba(
      'lugares',
      HER.lee('lugares').filter((y) => y.id !== x.id),
    );
    if (f.includes(x.id))
      ponFavs(
        x.c,
        f.filter((i) => i !== x.id),
      );
    closeSheet();
    LUG.cambio();
    HER.deshacer('Lugar borrado', () => {
      HER.graba('lugares', JSON.parse(A));
      ponFavs(x.c, f);
      PLAN.it = JSON.parse(it);
      savePlan();
      LUG.cambio();
    });
  },
  links: (x) => [
    h(
      'a',
      { class: 'btn sm', href: x.u || maps(LUG.ficha(x).q), target: '_blank', rel: 'noopener noreferrer' },
      'Google Maps',
    ),
    HER.btn('Editar', () => LUG.forma(x.c, x), 'ghost sm'),
    HER.btn('Borrar', () => LUG.borra(x), 'ghost sm'),
  ],
  async pinta(b) {
    const L = HER.lee('lugares').sort((a, z) => (a.f < z.f ? 1 : -1)),
      C = [...new Set(L.map((x) => x.c))].sort((a, z) => IDM.ord(byCode[a as any], byCode[z as any])),
      F = Object.fromEntries(await Promise.all(L.map(async (x) => [x.id, x.ph ? await FOT.lee(x.ph) : null])));
    if (VIS.v !== 'lugares') return;
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Tus lugares'),
          h(
            'p',
            { class: 'm' },
            'Los sitios que descubres tú, con foto, nota y enlace. También salen en el mapa y en Explorar de cada país.',
          ),
        ),
        h(
          'div',
          { class: 'links' },
          HER.btn('+ Agregar un lugar', () => LUG.forma(C[0] || PLAN.order[0] || S.c)),
          HER.btn('Importar de Google Maps', IMP.abre, 'ghost'),
        ),
      ),
      ...(C.length
        ? C.map((c) =>
            h(
              'section',
              { class: 'lgc' },
              h('h4', null, BAN.n(c)),
              h(
                'div',
                { class: 'lgg' },
                ...L.filter((x) => x.c === c).map((x) => {
                  const y = favsOf(c).includes(x.id);
                  return h(
                    'article',
                    { class: 'box lgt' },
                    h(
                      'button',
                      {
                        type: 'button',
                        class: 'lgf',
                        'aria-label': 'Abrir ' + x.n,
                        style: F[x.id] ? `background-image:url("${F[x.id]}")` : null,
                        on: { click: () => openPlace(c, x.id) },
                      },
                      F[x.id] ? null : h('span', { 'aria-hidden': 'true' }, '📍'),
                    ),
                    h(
                      'div',
                      null,
                      HER.nt('h5', x.n),
                      h('p', { class: 'm' }, h('span', null, x.cat), x.z ? HER.nt('span', ' · ' + x.z) : null),
                      x.t ? HER.nt('p', x.t) : null,
                      h(
                        'div',
                        { class: 'links' },
                        ...LUG.links(x),
                        h(
                          'button',
                          {
                            class: 'btn ghost sm',
                            type: 'button',
                            'aria-pressed': y,
                            on: {
                              click: () => {
                                ponFavs(c, y ? favsOf(c).filter((i) => i !== x.id) : [...favsOf(c), x.id]);
                                toast(y ? 'Quitado de Mi viaje' : 'Guardado en Mi viaje');
                                VIS.pinta();
                              },
                            },
                          },
                          y ? '★ En tu plan' : '☆ Sumar al plan',
                        ),
                      ),
                    ),
                  );
                }),
              ),
            ),
          )
        : [
            HER.vacio(
              'Aún no agregas lugares',
              'Pega el enlace de Google Maps de un sitio que te guste, o usa tu ubicación cuando estés ahí.',
              HER.btn('Agregar el primero', () => LUG.forma(PLAN.order[0] || S.c)),
            ),
          ]),
    );
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarLUG() {
  {
    const tx = (s, n) => (typeof s === 'string' ? s.slice(0, n) : ''),
      nu = (v, m) => (typeof v === 'number' && isFinite(v) && Math.abs(v) <= m ? v : null);
    (HER.sano as any).lugares = (v) =>
      (Array.isArray(v) ? v : [])
        .filter(
          (x) =>
            x &&
            typeof x.id === 'string' &&
            /^mio-[a-z0-9]+$/.test(x.id) &&
            byCode[x.c] &&
            typeof x.n === 'string' &&
            x.n.trim(),
        )
        .slice(0, 2000)
        .map((x) => {
          const la = nu(x.lat, 90),
            ln = nu(x.lng, 180),
            ok = la != null && ln != null;
          return {
            id: x.id,
            c: x.c,
            n: x.n.slice(0, 80),
            z: tx(x.z, 60),
            cat: LUG.K.includes(x.cat) ? x.cat : 'Otro lugar',
            t: tx(x.t, 1000),
            u: /^https:\/\//.test(x.u) ? tx(x.u, 1500) : '',
            lat: ok ? la : null,
            lng: ok ? ln : null,
            ap: x.ap ? 1 : 0,
            ph: typeof x.ph === 'string' && /^[a-z0-9]+$/.test(x.ph) ? x.ph : null,
            f: HER.esF(x.f) ? x.f : HER.iso(new Date()),
          };
        });
    HER.une['atlas-lugares'] = (a, b) => {
      a = (HER.sano as any).lugares(a);
      const y = new Set(a.map((x) => x.id));
      return a.concat((HER.sano as any).lugares(b).filter((x) => !y.has(x.id)));
    };
    const hy = HER.hay;
    HER.hay = () => hy() || HER.lee('lugares').length;
    const gd = getData;
    ponerGetData(async function (c) {
      const d = await gd(c);
      await LUG.mete(c);
      return d;
    });
    GRUPOS_ALL.push(LUG.G);
    const re = renderExplore;
    ponerRenderExplore(function () {
      re();
      if (!$('lugB')) {
        const b = HER.btn('+ Agregar un lugar', () => LUG.forma(S.c), 'ghost sm');
        b.id = 'lugB';
        $('count').after(b);
      }
    });
    const os = openSheet;
    ponerOpenSheet(function (id, k) {
      os(id, k);
      const p = byId[id],
        x = p && p.mio,
        s = $('sheet');
      if (!x) return;
      s.querySelectorAll('.se,.mon,.mj').forEach((e) => e.remove());
      const cr = s.querySelector('.cred');
      if (cr) cr.replaceChildren(p.photo ? IDM.t('Tu foto') : '');
      const c = s.querySelector('.ctl');
      c.after(
        h(
          'div',
          { class: 'lgn' },
          x.t ? HER.nt('p', x.t) : null,
          h(
            'div',
            { class: 'links' },
            ...(x.u
              ? [
                  h(
                    'a',
                    { class: 'btn sm', href: x.u, target: '_blank', rel: 'noopener noreferrer' },
                    'Abrir tu enlace',
                  ),
                ]
              : []),
            HER.btn('Editar', () => LUG.forma(x.c, x), 'ghost sm'),
            HER.btn('Borrar', () => LUG.borra(x), 'ghost sm'),
          ),
        ),
      );
    });
    /* al compartir el plan, tus propios lugares no salen de este equipo */
    const di = IT.dias;
    IT.dias = (c, d) => {
      const A = di(c, d);
      return LUG.sin ? A.map((x) => x.filter((id) => !LUG.mio(id))) : A;
    };
    ['enlace', 'texto'].forEach((k) => {
      const f = COM[k];
      COM[k] = function (...a) {
        LUG.sin = 1;
        try {
          return f(...a);
        } finally {
          LUG.sin = 0;
        }
      };
    });
    if (typeof D !== 'undefined' && D && HER.lee('lugares').length) LUG.mete(S.c).then(() => renderExplore());
  }
}
