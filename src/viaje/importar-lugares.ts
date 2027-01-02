import { MAN, byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { NEAR, kmd, nLoad } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { ponFavs } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { PLAN, favsOf, planCodes, savePlan } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { BOL } from './boletas';
import { HAL } from './encontrar-destino';
import { FOT } from './fotos';
import { HER } from './herramientas';
import { LUG } from './lugares-propios';
import { NUB } from './nube';
import { VJ } from './preparar';
import { TRS } from './traslados';
import { paises } from './utiles';
import { TRI } from './varios-viajes';

/* ===== traer los lugares guardados en Google Maps. El archivo se lee aquí mismo, no se envía a ninguna parte ===== */
export const IMP = {
  /* destinos del Atlas que Google agrupa con otro código de país */
  ESP: new Set(['SC', 'WA', 'XI', 'XT', 'FO', 'GL', 'GP', 'MQ', 'RE', 'NC', 'PF', 'PR', 'AW', 'CW', 'CK', 'NU']),
  MAX: 40e6,
  /* solo lo necesario de un .zip: índice al final, partes guardadas o comprimidas */
  async zip(b) {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength),
      o = [];
    let i = b.length - 22;
    for (; i >= 0 && i > b.length - 65600 && v.getUint32(i, true) !== 0x06054b50;) i--;
    if (i < 0 || v.getUint32(i, true) !== 0x06054b50) throw new Error('zip');
    let n = v.getUint16(i + 10, true),
      p = v.getUint32(i + 16, true);
    while (n-- && p + 46 <= b.length && v.getUint32(p, true) === 0x02014b50) {
      const me = v.getUint16(p + 10, true),
        cs = v.getUint32(p + 20, true),
        us = v.getUint32(p + 24, true),
        nl = v.getUint16(p + 28, true),
        k = nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true),
        l = v.getUint32(p + 42, true),
        nom = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl));
      p += 46 + k;
      if (!/\.(json|geojson|csv|kml)$/i.test(nom) || us > IMP.MAX || cs > IMP.MAX || l + 30 > b.length) continue;
      const s = l + 30 + v.getUint16(l + 26, true) + v.getUint16(l + 28, true),
        d = b.subarray(s, s + cs);
      if (me !== 0 && me !== 8) continue;
      let x = d;
      if (me === 8) {
        const r = new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),
          P = [];
        let t = 0;
        for (;;) {
          const { done, value } = await r.read();
          if (done) break;
          t += value.length;
          if (t > IMP.MAX) {
            r.cancel();
            P.length = 0;
            break;
          }
          P.push(value);
        }
        x = new Uint8Array(await new Blob(P).arrayBuffer());
      }
      o.push([nom, new TextDecoder().decode(x)]);
    }
    return o;
  },
  csv(s) {
    const o = [];
    let r = [],
      c = '',
      q = false;
    s = s.replace(/^\ufeff/, '');
    const se =
      (s.split('\n', 1)[0].match(/;/g) || []).length > (s.split('\n', 1)[0].match(/,/g) || []).length ? ';' : ',';
    for (let i = 0; i < s.length; i++) {
      const x = s[i];
      if (q) {
        if (x === '"') {
          if (s[i + 1] === '"') {
            c += '"';
            i++;
          } else q = false;
        } else c += x;
      } else if (x === '"') q = true;
      else if (x === se) {
        r.push(c);
        c = '';
      } else if (x === '\n' || x === '\r') {
        if (x === '\r' && s[i + 1] === '\n') i++;
        r.push(c);
        c = '';
        if (r.some((y) => y)) o.push(r);
        r = [];
      } else c += x;
    }
    r.push(c);
    if (r.some((y) => y)) o.push(r);
    return o;
  },
  tx: (s, n) =>
    typeof s === 'string'
      ? s
          .replace(/<br\s*\/?>/gi, '\n')
          .replace(/<[^>]*>/g, '')
          .replace(/[\u0000-\u0008\u000b-\u001f]/g, '')
          .trim()
          .slice(0, n)
      : '',
  pto(a, b) {
    a = a === '' || a == null ? NaN : +a;
    b = b === '' || b == null ? NaN : +b;
    return isFinite(a) &&
      isFinite(b) &&
      Math.abs(a) <= 90 &&
      Math.abs(b) <= 180 &&
      (Math.abs(a) > 1e-4 || Math.abs(b) > 1e-4)
      ? [+a.toFixed(6), +b.toFixed(6)]
      : null;
  },
  url(s) {
    s = IMP.tx(s, 1500);
    if (!/^https?:\/\//.test(s)) return { u: '', p: null };
    s = s.replace(/^http:/, 'https:');
    const r = LUG.url(s),
      m = /\/maps\/search\/(-?\d+\.\d+),\s*\+?(-?\d+\.\d+)/.exec(s);
    return { u: s, p: (r && r.p) || (m ? IMP.pto(m[1], m[2]) : null), n: r ? r.n : '' };
  },
  /* cada formato a la misma forma: {n,t,u,p,cc,z} */
  json(s) {
    const j = JSON.parse(s),
      F = j && Array.isArray(j.features) ? j.features : null;
    if (!F) return [];
    return F.map((f) => {
      const p = (f && f.properties) || {},
        l = p.location || p.Location || {},
        g = f && f.geometry && f.geometry.type === 'Point' ? f.geometry.coordinates : null,
        c = l['Geo Coordinates'] || {},
        U = IMP.url(p.google_maps_url || p['Google Maps URL'] || p.url || ''),
        n = IMP.tx(l.name || l['Business Name'] || p.Title || p.title || p.name || p.Name, 80);
      return {
        n: n || IMP.tx(l.address || l.Address, 80) || U.n || '',
        t: IMP.tx(p.Comment || p.comment || p.description || p.review_text_published, 1000),
        u: U.u,
        p: (Array.isArray(g) ? IMP.pto(g[1], g[0]) : null) || IMP.pto(c.Latitude, c.Longitude) || U.p,
        cc: String(l.country_code || l['Country Code'] || '')
          .toUpperCase()
          .slice(0, 2),
      };
    });
  },
  tabla(s) {
    const R = IMP.csv(s);
    let k = R.findIndex((r) => r.some((x) => /^\s*url\s*$/i.test(x) || /^(lat|latitud|latitude)$/i.test(x.trim())));
    if (k < 0) k = 0;
    const H = (R[k] || []).map((x) => norm(x).trim()),
      col = (re) => H.findIndex((x) => re.test(x)),
      u = col(/^(url|enlace|link)$/),
      la = col(/^lat/),
      ln = col(/^(lon|lng)/),
      n = Math.max(0, col(/^(title|titulo|name|nombre|标题|標題|タイトル|제목)$/)),
      no = [col(/^(note|nota|备注|備註|メモ|메모)$/), col(/^(comment|comentario|评论|留言|コメント|댓글)$/)];
    if (u < 0 && la < 0) return [];
    return R.slice(k + 1).map((r) => {
      const U = IMP.url(u < 0 ? '' : r[u] || '');
      return {
        n: IMP.tx(r[n], 80) || IMP.tx(U.n, 80),
        t: no
          .map((i) => (i < 0 ? '' : IMP.tx(r[i], 500)))
          .filter(Boolean)
          .join('\n'),
        u: U.u,
        p: (la >= 0 && ln >= 0 ? IMP.pto(r[la], r[ln]) : null) || U.p,
        cc: '',
      };
    });
  },
  kml(s) {
    const x = new DOMParser().parseFromString(s, 'text/xml');
    return [...x.getElementsByTagNameNS('*', 'Placemark')]
      .map((e) => {
        const g = (k) => {
            const y = [...e.children].find((z) => z.localName === k);
            return y ? y.textContent : '';
          },
          P = e.getElementsByTagNameNS('*', 'Point')[0],
          c = P && P.getElementsByTagNameNS('*', 'coordinates')[0],
          a = c ? c.textContent.trim().split(',') : [];
        return P
          ? { n: IMP.tx(g('name'), 80), t: IMP.tx(g('description'), 1000), u: '', p: IMP.pto(a[1], a[0]), cc: '' }
          : null;
      })
      .filter(Boolean);
  },
  async lee(file) {
    if (file.size > 250e6) throw new Error('grande');
    const b = new Uint8Array(await file.arrayBuffer()),
      F = b[0] === 0x50 && b[1] === 0x4b ? await IMP.zip(b) : [[file.name, new TextDecoder().decode(b)]],
      G = [];
    for (const [nom, s] of F) {
      let L = [];
      try {
        L = /^\s*</.test(s.slice(0, 200))
          ? IMP.kml(s)
          : /^\s*[[{]/.test(s.slice(0, 200).replace(/^\ufeff/, ''))
            ? IMP.json(s.replace(/^\ufeff/, ''))
            : IMP.tabla(s);
      } catch (e) {}
      L = L.filter((x) => x.n);
      if (L.length)
        G.push({
          n: nom
            .split('/')
            .pop()
            .replace(/\.(json|geojson|csv|kml)$/i, '')
            .slice(0, 80),
          L,
        });
    }
    return G;
  },
  async ubica(G) {
    await nLoad();
    const C = Object.entries(NEAR || {}).flatMap(([c, o]) =>
        byCode[c] ? Object.values(o).map((v) => ({ c, z: v[0], la: v[1], ln: v[2] })) : [],
      ),
      T = HER.lee('lugares'),
      ya = new Set(
        T.flatMap((x) => [
          x.u ? 'u' + x.u : '',
          x.lat != null ? 'n' + norm(x.n) + x.lat.toFixed(3) + x.lng.toFixed(3) : '',
          x.lat == null ? 'n' + norm(x.n) + x.c : '',
        ]).filter(Boolean),
      ),
      M = MAN.map((m) => [m.code, [norm(IDM.es[m.code] || m.name), norm(IDM.nom(m.code))].filter((x) => x.length > 3)]);
    G.forEach((g) => {
      const gn = norm(g.n),
        po = (M.find(([, N]) => (N as any).some((x) => gn.includes(x))) || [])[0] || '';
      g.L = g.L.filter((x) => {
        x.c = x.z = '';
        if (x.p) {
          let b = null,
            k = 1e9,
            bc = null,
            kc = 1e9;
          for (const c of C) {
            if (Math.abs(c.la - x.p[0]) > 6) continue;
            const d = kmd(x.p, [c.la, c.ln]);
            if (d < k) {
              k = d;
              b = c;
            }
            if (c.c === x.cc && d < kc) {
              kc = d;
              bc = c;
            }
          }
          if (x.cc && byCode[x.cc] && !(b && IMP.ESP.has(b.c) && k < 120)) {
            x.c = x.cc;
            x.z = bc && kc <= 40 ? bc.z : '';
          } else if (b && (IMP.ESP.has(b.c) || !x.cc) && k < (x.cc ? 120 : 250)) {
            x.c = b.c;
            x.z = k <= 40 ? b.z : '';
          }
        } else x.c = byCode[x.cc] ? x.cc : po;
        const K = [
          x.u ? 'u' + x.u : '',
          x.p ? 'n' + norm(x.n) + x.p[0].toFixed(3) + x.p[1].toFixed(3) : x.u ? '' : 'n' + norm(x.n) + x.c,
        ].filter(Boolean);
        x.ya = K.some((k) => ya.has(k));
        K.forEach((k) => ya.add(k));
        x.si = !x.ya && !(x.p && !x.c);
        return true;
      });
    });
    return G;
  },
  abre() {
    const est = h('div', { role: 'status', 'aria-live': 'polite' }),
      out = h('div'),
      fi = h('input', {
        type: 'file',
        accept: '.zip,.json,.geojson,.csv,.kml,.kmz',
        style: 'display:none',
        on: {
          change: async (e) => {
            const f = e.target.files[0];
            e.target.value = '';
            if (!f) return;
            est.replaceChildren(h('p', { class: 'm' }, 'Leyendo el archivo…'));
            out.replaceChildren();
            try {
              const G = await IMP.ubica(await IMP.lee(f));
              if (!G.length) {
                est.replaceChildren(
                  h(
                    'p',
                    { class: 'avi1 mal' },
                    'No encontramos lugares en ese archivo. Debe ser el .zip que entrega Google, o un .json, .csv, .kml o .kmz.',
                  ),
                );
                return;
              }
              est.replaceChildren();
              IMP.vista(d, out, G);
            } catch (_) {
              est.replaceChildren(
                h(
                  'p',
                  { class: 'avi1 mal' },
                  _.message === 'grande'
                    ? 'Ese archivo es demasiado grande para abrirlo aquí. Al pedirlo a Google, elige solo Guardado y Maps (tus lugares).'
                    : 'Ese archivo no se pudo leer.',
                ),
              );
            }
          },
        },
      }),
      en = (t) => HER.nt('b', t);
    const d = HAL.dia(
      'Importar de Google Maps',
      h(
        'p',
        { class: 'm' },
        'Trae los lugares que ya guardaste en Google Maps. El archivo se lee en este equipo y no se envía a ninguna parte.',
      ),
      h(
        'div',
        { class: 'links' },
        HER.btn('Elegir archivo', () => fi.click()),
        h(
          'a',
          { class: 'btn ghost', href: 'https://takeout.google.com/', target: '_blank', rel: 'noopener' },
          'Abrir Google Takeout',
        ),
      ),
      fi,
      est,
      out,
      h(
        'details',
        { class: 'imd', open: '' },
        h('summary', null, 'Cómo sacar tus lugares de Google'),
        h(
          'ol',
          null,
          h('li', null, 'Abre Google Takeout con tu cuenta y toca «Desmarcar todo».'),
          h('li', null, 'Marca solo «Guardado» (tus listas) y «Maps (tus lugares)» (los destacados con estrella).'),
          h('li', null, 'Pide la exportación. Google te manda un correo cuando el archivo está listo.'),
          h('li', null, 'Descarga el .zip y elígelo aquí, sin descomprimirlo.'),
        ),
        h(
          'p',
          { class: 'nota2' },
          'Las listas de «Guardado» vienen sin la ubicación: quedan con su enlace de Google Maps y tú eliges el país. También puedes traer un mapa de My Maps en .kml o .kmz.',
        ),
      ),
    );
    return d;
  },
  vista(d, out, G) {
    d.querySelector('.imd').open = false;
    let fav = false;
    const err = h('div', { class: 'err', role: 'alert' }),
      bt = h('button', { class: 'btn', type: 'button', on: { click: () => guarda() } }),
      todos = () => G.flatMap((g) => g.L),
      va = () => todos().filter((x) => x.si && x.c),
      cuenta = () => {
        const n = va().length,
          s = todos().filter((x) => x.si && !x.c).length;
        bt.textContent = n === 1 ? 'Importar 1 lugar' : 'Importar ' + n + ' lugares';
        bt.disabled = !n;
        err.textContent = s
          ? s === 1
            ? '1 lugar elegido no tiene país: elígelo o quedará fuera.'
            : s + ' lugares elegidos no tienen país: elígelo o quedarán fuera.'
          : '';
      },
      sel = (v, l, f) => {
        const s = paises({ C: [...planCodes()] }, v, l, f);
        s.prepend(h('option', { value: '' }, 'Elige el país'));
        s.value = v;
        return s;
      },
      grupo = (g) => {
        const e = h('details', { class: 'img', open: G.length < 4 ? '' : null }),
          A = g.L.filter((x) => !x.ya),
          y = g.L.length - A.length,
          sp = A.filter((x) => !x.p),
          n = h('span', { class: 'm' }),
          pn = () => {
            n.replaceChildren(HER.nt('span', A.filter((x) => x.si).length + ' / ' + g.L.length));
            cuenta();
          },
          lis = h('div', { class: 'iml' });
        let lim = 60;
        const pin = () => {
          lis.replaceChildren(
            ...g.L.slice(0, lim).map((x) =>
              h(
                'div',
                { class: 'imr' + (x.ya ? ' ya' : '') },
                h(
                  'label',
                  { class: 'trc' },
                  h('input', {
                    type: 'checkbox',
                    checked: x.si ? '' : null,
                    disabled: x.ya ? '' : null,
                    on: {
                      change: (e_) => {
                        x.si = e_.target.checked;
                        pn();
                      },
                    },
                  }),
                  h(
                    'span',
                    null,
                    HER.nt('b', x.n),
                    h(
                      'small',
                      null,
                      x.ya
                        ? h('span', null, 'Ya lo tienes')
                        : x.c && x.p
                          ? h('span', null, byCode[x.c].name)
                          : !x.p
                            ? h('span', null, 'Sin ubicación en el archivo')
                            : h('span', null, 'Fuera de los países del Atlas'),
                      x.z ? HER.nt('span', ' · ' + IDM.t(x.z)) : null,
                    ),
                  ),
                ),
                x.ya || (x.c && x.p)
                  ? null
                  : sel(x.c, 'País de ' + x.n, (v) => {
                      x.c = v;
                      pn();
                    }),
              ),
            ),
            g.L.length > lim
              ? HER.btn(
                  'Mostrar más',
                  () => {
                    lim += 200;
                    pin();
                  },
                  'ghost sm',
                )
              : '',
          );
          pn();
        };
        e.append(
          ...[
            h('summary', null, HER.nt('b', g.n), n),
            h(
              'div',
              { class: 'imh' },
              A.length
                ? HER.btn(
                    'Marcar todos',
                    () => {
                      A.forEach((x) => (x.si = true));
                      pin();
                    },
                    'ghost sm',
                  )
                : null,
              A.length
                ? HER.btn(
                    'Desmarcar todos',
                    () => {
                      A.forEach((x) => (x.si = false));
                      pin();
                    },
                    'ghost sm',
                  )
                : null,
              sp.length > 1
                ? h(
                    'label',
                    { class: 'field' },
                    'País para los que no traen ubicación',
                    sel('', 'País para los que no traen ubicación', (v) => {
                      sp.forEach((x) => (x.c = v));
                      pin();
                    }),
                  )
                : null,
            ),
            y
              ? h(
                  'p',
                  { class: 'nota2' },
                  y === 1 ? '1 ya lo tenías y no se repite.' : y + ' ya los tenías y no se repiten.',
                )
              : null,
            lis,
          ].filter(Boolean),
        );
        pin();
        return e;
      };
    const guarda = async () => {
      const L = HER.lee('lugares'),
        A = JSON.stringify(L),
        X = va();
      if (L.length + X.length > 2000) {
        err.textContent = 'Caben 2.000 lugares en total. Desmarca algunos.';
        return;
      }
      bt.disabled = true;
      const hoy = HER.iso(new Date()),
        N = X.map((x, i) => ({
          id: 'mio-' + HER.id() + i.toString(36),
          c: x.c,
          n: x.n,
          z: x.z,
          cat: 'Otro lugar',
          t: x.t,
          u: x.u,
          lat: x.p ? x.p[0] : null,
          lng: x.p ? x.p[1] : null,
          ap: 0,
          ph: null,
          f: hoy,
        }));
      if (!HER.graba('lugares', L.concat(N))) {
        cuenta();
        return;
      }
      const F = {},
        or = [...PLAN.order];
      if (fav)
        [...new Set(N.map((x) => x.c))].forEach((c) => {
          F[c as any] = favsOf(c);
          ponFavs(c, [...F[c as any], ...N.filter((x) => x.c === c).map((x) => x.id)]);
        });
      d.close();
      await LUG.cambio();
      HER.deshacer(N.length === 1 ? '1 lugar importado' : N.length + ' lugares importados', () => {
        HER.graba('lugares', (HER.sano as any).lugares(JSON.parse(A)));
        for (const c in F) ponFavs(c, F[c]);
        if (fav) {
          PLAN.order = or;
          savePlan();
        }
        LUG.cambio();
      });
    };
    out.replaceChildren(
      h('h4', null, 'Lo que encontramos'),
      ...G.map(grupo),
      h(
        'label',
        { class: 'trc' },
        h('input', { type: 'checkbox', on: { change: (e) => (fav = e.target.checked) } }),
        h('span', null, 'Sumarlos también a mi plan'),
      ),
      err,
      h('div', { class: 'links' }, bt),
    );
    cuenta();
    d.scrollTop = 0;
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarIMP() {
  /* --- conexión con lo que ya existe --- */
  (() => {
    TRI.K.push('traslados');
    const lt = VJ.archivos;
    VJ.archivos = () => [...lt(), 'ALER', 'TRAS'];
    const ob = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}),
      nu = (x) => typeof x === 'number' && isFinite(x) && x >= 0,
      mo = (x) =>
        x && nu(x.m) && nu(x.u) && nu(x.k) && /^[A-Z]{3}$/.test(x.cur) ? { m: x.m, cur: x.cur, u: x.u, k: x.k } : null;
    (HER.sano as any).traslados = (v) => ({
      k: Object.fromEntries(
        Object.entries(ob(ob(v).k))
          .filter(([k, x]) => k !== '__proto__' && k.length < 160 && k.includes('>') && x && typeof x === 'object')
          .slice(0, 400)
          .map(([k, x]) => [k, { m: TRS.K[(x as any).m] ? (x as any).m : null, u: mo((x as any).u) }]),
      ),
    });
    HER.une['atlas-traslados'] = (a, b) => ({
      k: { ...(HER.sano as any).traslados(b).k, ...(HER.sano as any).traslados(a).k },
    });
    const li = (x, n) =>
      [...new Set(Array.isArray(x) ? x : [])]
        .filter((i) => Number.isInteger(i) && i >= 0 && i < n)
        .sort((a, b) => a - b);
    (HER.sano as any).alergias = (v) => {
      v = ob(v);
      return { a: li(v.a, 12), d: li(v.d, 5), o: typeof v.o === 'string' ? v.o.slice(0, 80) : '' };
    };
    HER.une['atlas-alergias'] = (a, b) => {
      a = (HER.sano as any).alergias(a);
      b = (HER.sano as any).alergias(b);
      return { a: li([...a.a, ...b.a], 12), d: li([...a.d, ...b.d], 5), o: a.o || b.o };
    };
    /* boletas: se validan, cuentan como fotos en uso y viajan cifradas con las demás */
    const sg = HER.sano.gastos;
    HER.sano.gastos = (v) => {
      const r = sg(v);
      r.L = r.L.map((e) => {
        if (!HER.esF(e.fx)) delete e.fx;
        if (!('bo' in e) || (typeof e.bo === 'string' && BOL.RE.test(e.bo))) return e;
        const { bo, ...o } = e;
        return o;
      });
      return r;
    };
    /* E: lo estimado, que todavía no se paga. Va aparte de L para que ninguna cuenta lo tome como gastado */
    const sp = HER.sano.gastos,
      up = HER.une['atlas-gastos'];
    HER.sano.gastos = (v) => {
      const r: any = sp(v),
        y = new Set(),
        E = sp({
          ...(v && typeof v === 'object' ? v : {}),
          L: [...(v && Array.isArray(v.E) ? v.E : []), ...r.L.filter((e) => e.est)],
        }).L;
      r.L = r.L.filter((e) => !e.est);
      r.L.forEach((e) => y.add(e.id));
      r.E = E.filter((e) => !y.has(e.id) && y.add(e.id)).map(({ est, ...e }) => e);
      return r;
    };
    HER.une['atlas-gastos'] = (a, b) => {
      const A: any = HER.sano.gastos(a),
        B: any = HER.sano.gastos(b),
        r = up(a, b);
      return HER.sano.gastos({ ...r, E: A.E.concat(B.E) });
    };
    const us = FOT.usadas;
    FOT.usadas = () => new Set([...us(), ...BOL.ids()]);
    FOT.limpia = async function () {
      try {
        if (!['diario', 'lugares', 'gastos'].some((k) => store.get(k, null))) return;
        const u = FOT.usadas(),
          K: any = await FOT.usa('readonly', (s) => s.getAllKeys()),
          v = K.filter((k) => !u.has(k) && Date.now() - parseInt(String(k).slice(0, 8), 36) > 864e5);
        if (v.length) await FOT.usa('readwrite', (s) => v.forEach((k) => s.delete(k)));
      } catch (e) {}
    };
    NUB.bol = (e) =>
      Object.values(e.vi || {})
        .flatMap((x) => ((((x as any).d && (x as any).d.gastos) || {}).L || []).map((y) => y.bo))
        .filter((x) => typeof x === 'string' && BOL.RE.test(x));
    const fd = NUB.fotosDe;
    NUB.fotosDe = (e) => [...new Set([...fd(e), ...NUB.bol(e)])];
  })();
}
