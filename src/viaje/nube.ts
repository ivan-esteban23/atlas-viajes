import { INI } from '../animaciones/apertura';
import { MOV } from '../animaciones/movimiento';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { D } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { RKT } from '../pantallas/rankings';
import { DIA } from './diario';
import { HAL } from './encontrar-destino';
import { FOT } from './fotos';
import { HER } from './herramientas';
import { LUG } from './lugares-propios';
import { VJ } from './preparar';
import { QR } from './qr';
import { TRI } from './varios-viajes';

/* ===== computador y teléfono al día: copia cifrada en la cuenta de Cloudflare de la persona =====
   El código personal (160 bits) nace en el equipo y nunca se envía. De él salen, por separado, la llave que cifra,
   el pase para entrar y los nombres de las fotos. A Cloudflare solo llegan textos cifrados.
   Cada equipo recuerda la última versión en común (base) y une los cambios de los dos lados con ella.
   No se suben los documentos, la ficha de emergencia ni las preferencias de cada equipo. */
export const NUB: any = {
  COM: ['diario', 'visitados', 'lugares', 'rk-favs', 'pasaporte', 'nombre'],
  A: '0123456789ABCDEFGHJKMNPQRSTVWXYZ',
  get puede1() {
    return !VJ.claude && !!(window.crypto && crypto.subtle && window.indexedDB && window.CompressionStream);
  },
  est: '',
  err: '',
  mov: 0,
  vis: Date.now(),
  cfg: () => {
    const c = store.get('nube', null);
    return c && typeof c === 'object' && typeof c.k === 'string' && typeof c.u === 'string' ? c : null;
  },
  on: () => {
    const c = NUB.cfg();
    return !!(c && c.on);
  },
  /* --- código, llaves y cifrado --- */
  nuevo() {
    const b = crypto.getRandomValues(new Uint8Array(20));
    let v = 0,
      n = 0,
      o = '';
    for (const x of b) {
      v = (v << 8) | x;
      n += 8;
      while (n >= 5) {
        o += NUB.A[(v >>> (n - 5)) & 31];
        n -= 5;
      }
      v &= (1 << n) - 1;
    }
    return o;
  },
  lindo: (k) => k.match(/.{4}/g).join('-'),
  limpio(s) {
    const k = String(s || '')
      .toUpperCase()
      .replace(/O/g, '0')
      .replace(/[IL]/g, '1')
      .replace(/[^0-9A-Z]/g, '');
    return k.length === 32 && [...k].every((c) => NUB.A.includes(c)) ? k : '';
  },
  dir(s) {
    try {
      const u = new URL(/^https?:/.test(String(s).trim()) ? String(s).trim() : 'https://' + String(s).trim());
      if (
        (u.protocol !== 'https:' && u.hostname !== 'localhost') ||
        !/\.|^localhost$/.test(u.hostname) ||
        u.origin === location.origin
      )
        return '';
      return u.origin;
    } catch (e) {
      return '';
    }
  },
  hex: (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''),
  b64(b) {
    b = new Uint8Array(b);
    let s = '';
    for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
    return btoa(s);
  },
  de64(s) {
    const t = atob(s),
      b = new Uint8Array(t.length);
    for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
    return b;
  },
  async llaves(k) {
    if (NUB.ll && NUB.ll.k === k) return NUB.ll;
    const E = new TextEncoder(),
      m = await crypto.subtle.importKey('raw', E.encode(k), 'HKDF', false, ['deriveKey', 'deriveBits']),
      p = (i) => ({ name: 'HKDF', hash: 'SHA-256', salt: E.encode('atlas-de-viajes'), info: E.encode(i) });
    const [c, f, t] = await Promise.all([
        crypto.subtle.deriveKey(p('cifrar'), m, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']),
        crypto.subtle.deriveKey(p('nombres'), m, { name: 'HMAC', hash: 'SHA-256', length: 256 }, false, ['sign']),
        crypto.subtle.deriveBits(p('pase'), m, 256),
      ]),
      pase = NUB.hex(t),
      hu = NUB.hex(await crypto.subtle.digest('SHA-256', E.encode(pase)));
    return (NUB.ll = { k, c, f, pase, hu, id: hu.slice(0, 24) });
  },
  async cierra(K, b, que) {
    const iv = crypto.getRandomValues(new Uint8Array(12)),
      x = new Uint8Array(
        await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(que) }, K.c, b),
      ),
      o = new Uint8Array(12 + x.length);
    o.set(iv);
    o.set(x, 12);
    return NUB.b64(o);
  },
  async abre1(K, s, que) {
    const b = NUB.de64(s);
    return new Uint8Array(
      await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: new TextEncoder().encode(que) },
        K.c,
        b.subarray(12),
      ),
    );
  },
  zip: async (b, T) =>
    new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new T('gzip'))).arrayBuffer()),
  async sobre(K, o) {
    return NUB.cierra(K, await NUB.zip(new TextEncoder().encode(JSON.stringify(o)), CompressionStream), 'estado');
  },
  async lee1(K, s) {
    let b;
    try {
      b = await NUB.abre1(K, s, 'estado');
    } catch (e) {
      throw NUB.falla('otra');
    }
    const o = JSON.parse(new TextDecoder().decode(await NUB.zip(b, DecompressionStream)));
    if (!o || !o.e || !o.e.vi) throw NUB.falla('otra');
    if (o.v > 5) throw NUB.falla('vieja');
    return o;
  },
  /* --- red --- */
  falla: (c) => Object.assign(new Error(c), { c }),
  async pide(c, K, m, r, body?) {
    const a = new AbortController(),
      t = setTimeout(() => a.abort(), 45e3);
    let x;
    try {
      x = await fetch(c.u + '/' + r, {
        method: m,
        body,
        signal: a.signal,
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        headers: { Authorization: 'Bearer ' + K.pase, ...(body ? { 'Content-Type': 'text/plain' } : {}) },
      });
    } catch (e) {
      throw NUB.falla('red');
    } finally {
      clearTimeout(t);
    }
    if (x.ok || x.status === 409 || (x.status === 404 && r.startsWith('foto/'))) return x;
    throw NUB.falla({ 401: 'codigo', 501: 'base', 413: 'grande', 429: 'limite', 404: 'dir' }[x.status] || 'serv');
  },
  QUE: {
    red: 'No hay respuesta de tu Cloudflare. Se intentará otra vez solo.',
    codigo: 'El código no coincide con el que pegaste en Cloudflare. Copia otra vez el del paso 4 y pégalo.',
    base: 'Falta unir la base de datos: en tu Worker, abre «Settings», «Bindings» y agrégala con el nombre DB.',
    otra: 'En tu Cloudflare hay una copia hecha con otro código.',
    vieja: 'Hay una versión nueva del Atlas. Recarga la página para seguir al día.',
    grande: 'Tu viaje es demasiado grande para guardarlo así.',
    limite: 'Se llegó al límite gratis de hoy en Cloudflare. Mañana sigue solo.',
    dir: 'Esa dirección no es la de tu Worker del Atlas.',
    serv: 'Tu Cloudflare respondió con un error. Se intentará otra vez solo.',
    lleno: 'No caben los cambios en este navegador. Tus datos quedaron como estaban.',
  },
  /* --- unir tres versiones: la común, la de aquí y la de allá. Lo borrado se borra, salvo que el otro equipo lo haya cambiado --- */
  can(x) {
    return x === undefined
      ? ''
      : JSON.stringify(x, (k, v) =>
          v && typeof v === 'object' && !Array.isArray(v)
            ? Object.fromEntries(
                Object.keys(v)
                  .sort()
                  .map((k) => [k, v[k]]),
              )
            : v,
        );
  },
  igual: (a, b) => a === b || NUB.can(a) === NUB.can(b),
  une(b, l, r) {
    const I = NUB.igual;
    if (I(l, r)) return l;
    if (I(b, l)) return r;
    if (I(b, r)) return l;
    if (l === undefined) return r;
    if (r === undefined) return l;
    const ob = (x) => x && typeof x === 'object' && !Array.isArray(x),
      k1 = (x) =>
        typeof x === 'string'
          ? x
          : ob(x) && typeof x.id === 'string'
            ? (x.t && RKT.some((y) => y[0] === x.t) ? x.t + '|' : '') + x.id
            : null,
      li = (x) => Array.isArray(x) && x.every((y) => k1(y) != null);
    if (ob(l) && ob(r)) {
      const B = ob(b) ? b : {},
        o = {};
      for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) {
        if (k === '__proto__') continue;
        const v = NUB.une(B[k], l[k], r[k]);
        if (v !== undefined) o[k] = v;
      }
      /* un monto y su moneda van siempre juntos */
      if ('cur' in l && 'cur' in r) {
        const G = ['m', 'u', 'k', 'cur'],
          g = (x) => G.map((k) => x[k]),
          s = I(g(l), g(B)) ? r : l;
        G.forEach((k) => {
          if (s[k] !== undefined) o[k] = s[k];
        });
      }
      return o;
    }
    if (li(l) && li(r)) {
      const M = (x) => new Map((li(x) ? x : []).map((y) => [k1(y), y])),
        B = M(b),
        L = M(l),
        R = M(r),
        or = I([...B.keys()], [...L.keys()]) || b === undefined ? [R, L] : [L, R],
        o = [];
      for (const k of new Set([...or[0].keys(), ...or[1].keys()])) {
        const v = NUB.une(B.get(k), L.get(k), R.get(k));
        if (v !== undefined) o.push(v);
      }
      return o;
    }
    return b === undefined ? r : l;
  },
  /* --- estado del equipo --- */
  foto() {
    const p = (s) => {
        try {
          return JSON.parse(s);
        } catch (e) {}
      },
      v = TRI.lee(),
      vi = {},
      com = {};
    v.L.forEach((x) => {
      const d = x.id === v.act ? TRI.foto() : x.d || {},
        o = {};
      Object.keys(d).forEach((k) => {
        const y = p(d[k]);
        if (y != null) o[k.slice(6)] = y;
      });
      vi[x.id] = { n: x.n, d: o };
    });
    NUB.COM.forEach((k) => {
      const y = store.get(k, null);
      if (y != null && y !== '') com[k] = y;
    });
    return { vi, vo: v.L.map((x) => x.id), com };
  },
  vacio: (d) =>
    !(d.plan && d.plan.order && d.plan.order.length) &&
    !Object.keys(d).some((k) => k.startsWith('favs-') && d[k].length) &&
    !['gastos', 'reservas', 'ahorro', 'agenda'].some((k) => d[k] && (d[k].L || d[k].act || []).length),
  /* al vincular un equipo recién abierto, su viaje vacío no se suma */
  sinVacios(L) {
    const o = { ...L, vi: { ...L.vi } };
    for (const k in o.vi) if (NUB.vacio(o.vi[k].d) && !o.vi[k].n) delete o.vi[k];
    o.vo = L.vo.filter((k) => o.vi[k]);
    return o;
  },
  junta(B, L) {
    if (!B.rem) return L;
    const M = NUB.une(B.base || undefined, B.base ? L : NUB.sinVacios(L), B.rem);
    M.vo = [...new Set([...M.vo, ...Object.keys(M.vi)])].filter((k) => M.vi[k]);
    return M;
  },
  fotosDe: (e) =>
    [
      ...new Set([
        ...(e.com.diario || []).flatMap((x) => x.ph || []),
        ...(e.com.lugares || []).map((x) => x.ph).filter(Boolean),
      ]),
    ].filter((x) => /^[a-z0-9]+$/.test(x)),
  escribe(M, ac) {
    const v = TRI.lee(),
      act = M.vi[v.act] ? v.act : M.vi[ac] ? ac : M.vo[0],
      D_ = {},
      pre = (d) => Object.fromEntries(Object.entries(d).map(([k, x]) => ['atlas-' + k, JSON.stringify(x)]));
    Object.assign(D_, pre(M.com), act ? pre(M.vi[act].d) : {});
    D_['atlas-viajes'] = JSON.stringify({
      act: act || 'v1',
      L: M.vo.map((k) => ({ id: k, n: M.vi[k].n, d: k === act ? null : pre(M.vi[k].d) })),
    });
    const N = VJ.valido({ atlas: 1, datos: D_ }) || {},
      mias = () => VJ.claves().filter((k) => TRI.es(k) || NUB.COM.includes(k.slice(6)) || k === 'atlas-viajes'),
      antes = Object.fromEntries(mias().map((k) => [k, localStorage.getItem(k)]));
    try {
      mias().forEach((k) => localStorage.removeItem(k));
      for (const k in N) localStorage.setItem(k, N[k]);
    } catch (e) {
      mias().forEach((k) => localStorage.removeItem(k));
      for (const k in antes) localStorage.setItem(k, antes[k]);
      throw NUB.falla('lleno');
    }
  },
  db() {
    return (
      NUB.p ||
      (NUB.p = new Promise((ok, no) => {
        const r = indexedDB.open('atlas-nube', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('x');
        r.onsuccess = () => ok(r.result);
        r.onerror = r.onblocked = () => no(r.error || new Error('sin base'));
      }).catch((e) => {
        NUB.p = null;
        throw e;
      }))
    );
  },
  async usa(m, f) {
    const d = await NUB.db();
    return new Promise((ok, no) => {
      const t = d.transaction('x', m),
        r = f(t.objectStore('x'));
      t.oncomplete = () => ok(r && r.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  },
  async mem(id) {
    const B: any = await NUB.usa('readonly', (s) => s.get('m3'))
      .then((x) => x || NUB.usa('readonly', (s) => s.get('m2')))
      .then((x) => x || NUB.usa('readonly', (s) => s.get('m')))
      .catch(() => null);
    return B && B.id === id ? B : { id, ver: 0, base: null, rem: null, fo: {}, ac: '' };
  },
  pon: (B) => NUB.usa('readwrite', (s) => s.put(B, 'm3')),
  /* --- fotos: cifradas, en trozos, cada una se sube una sola vez --- */
  TR: 900000,
  async nomF(K, id, i) {
    return NUB.hex(await crypto.subtle.sign('HMAC', K.f, new TextEncoder().encode(id + '#' + i)));
  },
  async sube(c, K, id) {
    const v = await FOT.lee(id);
    if (!v) return 0;
    const n = Math.ceil(v.length / NUB.TR);
    for (let i = 0; i < n; i++) {
      const q = await NUB.nomF(K, id, i);
      await NUB.pide(
        c,
        K,
        'PUT',
        'foto/' + q,
        await NUB.cierra(K, new TextEncoder().encode(v.slice(i * NUB.TR, (i + 1) * NUB.TR)), q),
      );
    }
    return n;
  },
  async baja(c, K, id, n) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const q = await NUB.nomF(K, id, i),
        x = await NUB.pide(c, K, 'GET', 'foto/' + q);
      if (x.status !== 200) return false;
      s += new TextDecoder().decode(await NUB.abre1(K, await x.text(), q));
    }
    if (!FOT.RE.test(s)) return false;
    await FOT.guarda({ [id]: s });
    FOT.mem.delete(id);
    return true;
  },
  /* --- una pasada: leer, unir, guardar allá y, si hace falta, poner aquí --- */
  sinc(man?) {
    if (!NUB.on()) return Promise.resolve();
    const f = async (l) => {
      if (!l) return;
      NUB.est = 'va';
      NUB.pinta();
      try {
        await NUB.paso(man);
        NUB.err = '';
        NUB.est = '';
        const c = NUB.cfg();
        if (c) {
          c.t = Date.now();
          store.set('nube', c);
        }
      } catch (e) {
        NUB.est = '';
        NUB.err = e.c || 'serv';
        if (!e.c) console.error(e);
      }
      NUB.pinta();
    };
    return navigator.locks
      ? navigator.locks.request('atlas-nube', { ifAvailable: true }, f)
      : NUB.oc
        ? Promise.resolve()
        : ((NUB.oc = 1), f(1).finally(() => (NUB.oc = 0)));
  },
  async paso(man) {
    const c = NUB.cfg(),
      K = await NUB.llaves(c.k),
      B: any = await NUB.mem(K.id);
    let L,
      ok = false,
      bo = [];
    const up = {};
    for (let i = 0; i < 5 && !ok; i++) {
      const r = await NUB.pide(c, K, 'GET', 'estado?ver=' + B.ver);
      if (r.status === 200) {
        const j = await r.json();
        if (!j.dato) {
          if (B.base) return NUB.cortada();
          B.ver = j.ver;
          B.rem = null;
          B.fo = {};
        } else {
          const s = await NUB.lee1(K, j.dato);
          B.ver = j.ver;
          B.rem = s.e;
          B.fo = s.fo || {};
          B.ac = s.ac || '';
        }
      }
      L = NUB.foto();
      const M = NUB.junta(B, L),
        ne = NUB.fotosDe(M),
        fo = {};
      let nf = false;
      for (const id of ne) {
        if (B.fo[id]) fo[id] = B.fo[id];
        else {
          const n = up[id] || (up[id] = await NUB.sube(c, K, id));
          if (n) {
            fo[id] = n;
            nf = true;
          }
        }
      }
      bo = Object.entries(B.fo).filter(([id]) => !fo[id]);
      if (!B.rem || nf || bo.length || !NUB.igual(M, B.rem)) {
        const ac = TRI.lee().act,
          p = await NUB.pide(
            c,
            K,
            'PUT',
            'estado?ver=' + B.ver,
            await NUB.sobre(K, {
              v: NUB.v5(M) ? 5 : NUB.v4(M) ? 4 : NUB.v3(M) ? 3 : NUB.bol(M).length ? 2 : 1,
              e: M,
              fo,
              ac,
            }),
          );
        if (p.status === 409) continue;
        B.ver = (await p.json()).ver;
        B.rem = M;
        B.fo = fo;
        B.ac = ac;
      }
      B.base = L;
      await NUB.pon(B);
      ok = true;
    }
    if (!ok) throw NUB.falla('red');
    if (c.nv) {
      delete c.nv;
      const d = NUB.cfg();
      if (d) {
        delete d.nv;
        store.set('nube', d);
      }
    }
    for (const [id, n] of bo)
      for (let i = 0; i < n; i++) await NUB.pide(c, K, 'DELETE', 'foto/' + (await NUB.nomF(K, id, i))).catch(() => {});
    const H = NUB.foto();
    if (!NUB.igual(NUB.junta(B, H), H)) {
      if (man || NUB.libre()) return NUB.aplica(B);
      NUB.barra(() => NUB.aplica(B));
      return;
    }
    NUB.barra(null);
    let n = 0;
    for (const id of NUB.fotosDe(H)) if (B.fo[id] && !(await FOT.lee(id))) if (await NUB.baja(c, K, id, B.fo[id])) n++;
    if (n && NUB.libre(1)) {
      await LUG.cambio();
      DIA.refresca();
    }
  },
  /* pone lo unido en este equipo y vuelve a abrir la página, para que ninguna vista siga con datos viejos */
  async aplica(B) {
    if (!NUB.on()) return;
    B = await NUB.mem(B.id);
    const H = NUB.foto(),
      M = NUB.junta(B, H);
    if (NUB.igual(M, H)) {
      NUB.barra(null);
      return;
    }
    try {
      NUB.escribe(M, B.ac);
    } catch (e) {
      NUB.err = e.c || 'serv';
      NUB.pinta();
      return;
    }
    B.base = B.rem;
    await NUB.pon(B).catch(() => {});
    const c = NUB.cfg();
    if (c) {
      c.ap = Date.now();
      store.set('nube', c);
    }
    try {
      sessionStorage.setItem('atlas-nube-av', String(Date.now()));
      sessionStorage.setItem('atlas-ini', '1');
    } catch (e) {}
    location.reload();
  },
  /* no interrumpir: solo se actualiza solo recién abierta la página o tras un rato sin tocarla */
  libre(sua?) {
    const a = document.activeElement,
      n = Date.now();
    if (
      document.querySelector('dialog[open]') ||
      DIA.b ||
      (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) ||
      $('sheet').classList.contains('fx')
    )
      return false;
    if (sua) return true;
    let u = 0;
    try {
      u = +sessionStorage.getItem('atlas-nube-av') || 0;
    } catch (e) {}
    return n - u > 20000 && ((NUB.mov < NUB.vis && n - NUB.vis < 15000) || n - Math.max(NUB.mov, NUB.vis) > 60000);
  },
  barra(f) {
    let e = $('nubB');
    if (!f) {
      if (e) e.remove();
      return;
    }
    if (e) return;
    e = h(
      'div',
      { class: 'nub', id: 'nubB', role: 'status' },
      h('span', null, 'Hay cambios de tu otro equipo'),
      HER.btn('Actualizar', f, 'sm'),
    );
    document.body.append(e);
    if (!MOV.quieto())
      e.animate(
        [
          { opacity: 0, transform: 'translate(-50%,30px)' },
          { opacity: 1, transform: 'translate(-50%,0)' },
        ],
        { duration: 420, easing: MOV.curva },
      );
  },
  olvida() {
    clearInterval(NUB.re);
    NUB.barra(null);
    try {
      localStorage.removeItem('atlas-nube');
    } catch (e) {}
    NUB.ll = null;
    NUB.err = '';
    NUB.est = '';
    return NUB.usa('readwrite', (s) => s.clear()).catch(() => {});
  },
  async cortada() {
    await NUB.olvida();
    NUB.pinta();
    toast('La copia se borró desde otro equipo. Aquí tus datos siguen igual.');
  },
  /* --- conectar --- */
  async une1(k, u) {
    const K = await NUB.llaves(k),
      c = { u, k },
      r = await NUB.pide(c, K, 'GET', 'estado?ver=-1'),
      j = await r.json();
    if (typeof j.ver !== 'number') throw NUB.falla('dir');
    if (j.dato) await NUB.lee1(K, j.dato);
    await NUB.usa('readwrite', (s) => s.clear());
    return { K, hay: !!j.dato };
  },
  async activa(k, u) {
    await NUB.une1(k, u);
    store.set('nube', { on: 1, u, k, t: 0 });
    try {
      navigator.storage && navigator.storage.persist && (await navigator.storage.persist());
    } catch (e) {}
    NUB.ritmo();
  },
  codigo: async (k) => NUB.W.replace('@@HUELLA@@', (await NUB.llaves(k)).hu).replace('@@SITIO@@', location.origin),
  enlace: (c) => location.origin + location.pathname + '#vincular=' + c.k + '~' + c.u.replace(/^https:\/\//, ''),
  parte(s) {
    const m = /#?vincular=([^~\s]+)~(\S+)/.exec(String(s || '')),
      k = NUB.limpio(m ? m[1] : s);
    return k ? { k, u: m ? NUB.dir(m[2]) : '' } : null;
  },
  copia: (x, m) =>
    navigator.clipboard
      ? navigator.clipboard.writeText(x).then(
          () => toast(m),
          () => toast('No se pudo copiar'),
        )
      : toast('No se pudo copiar'),
  baja1: (c) =>
    VJ.bajar(
      'codigo-atlas.txt',
      IDM.t('Código personal del Atlas de Viajes. No lo compartas.') +
        '\r\n\r\n' +
        NUB.lindo(c.k) +
        (c.u ? '\r\n' + c.u : '') +
        '\r\n',
      'text/plain',
    ).catch(() => toast('No se guardó el archivo')),
  sugiere() {
    const m = /^[^.]+\.(.+\.workers\.dev)$/.exec(location.hostname);
    return m ? 'https://atlas-datos.' + m[1] : '';
  },
  caja(k) {
    return h('div', { class: 'nuk' }, HER.nt('code', NUB.lindo(k)));
  },
  /* prueba la conexión desde un botón y muestra qué falta, en palabras */
  async prueba(bt, er, k, u, listo) {
    if (!u) {
      er.textContent = 'Escribe la dirección de tu Worker. Termina en workers.dev';
      return;
    }
    const t = bt.textContent;
    bt.disabled = true;
    bt.textContent = IDM.t('Probando…');
    er.replaceChildren();
    try {
      await NUB.activa(k, u);
      listo();
    } catch (e) {
      er.textContent =
        e.c === 'red'
          ? 'No hay respuesta en esa dirección. Revisa que esté bien escrita y que el código esté publicado con «Deploy».'
          : NUB.QUE[e.c] || NUB.QUE.serv;
      if (e.c === 'otra')
        er.append(
          ' ',
          HER.btn(
            'Borrar esa copia y empezar',
            async () => {
              try {
                await NUB.pide({ u }, await NUB.llaves(k), 'DELETE', 'todo');
                NUB.prueba(bt, er, k, u, listo);
              } catch (x) {
                er.textContent = NUB.QUE[x.c] || NUB.QUE.serv;
              }
            },
            'ghost sm',
          ),
        );
    }
    bt.disabled = false;
    bt.textContent = t;
  },
  guia() {
    let c = NUB.cfg();
    if (!c) {
      c = { k: NUB.nuevo(), u: '', on: 0 };
      store.set('nube', c);
    }
    const er = h('div', { class: 'err', role: 'alert' }),
      en = (t) => HER.nt('b', t),
      ur = h('input', {
        type: 'url',
        inputmode: 'url',
        autocomplete: 'off',
        spellcheck: 'false',
        value: c.u || NUB.sugiere(),
        placeholder: 'https://atlas-datos.….workers.dev',
        'data-nt': true,
      }),
      bt = h('button', { class: 'btn', type: 'submit' }, 'Probar y activar'),
      ab = (t, u) => h('a', { class: 'btn ghost sm', href: u, target: '_blank', rel: 'noopener' }, t),
      paso = (n, t, ...x) =>
        h(
          'li',
          null,
          h('span', { class: 'nun', 'aria-hidden': 'true' }, String(n)),
          h('div', null, h('h4', null, t), ...x),
        );
    const d = HAL.dia(
      'Computador y teléfono al día',
      h(
        'p',
        { class: 'm' },
        'Se hace una sola vez, mejor desde el computador, en unos diez minutos. Si cierras esta ventana, sigues después donde quedaste.',
      ),
      h(
        'ol',
        { class: 'nup' },
        paso(
          1,
          'Guarda tu código personal',
          h(
            'p',
            null,
            'Con él se cifran tus datos antes de salir de este equipo. Nadie puede recuperarlo por ti: guárdalo en un lugar seguro.',
          ),
          NUB.caja(c.k),
          h(
            'div',
            { class: 'links' },
            HER.btn('Copiar', () => NUB.copia(NUB.lindo(c.k), 'Copiado'), 'ghost sm'),
            HER.btn('Descargar', () => NUB.baja1({ k: c.k }), 'ghost sm'),
          ),
        ),
        paso(
          2,
          'Crea la base de datos',
          h(
            'p',
            null,
            h('span', null, 'En Cloudflare, abre'),
            ' ',
            en('D1 SQL database'),
            ' → ',
            en('Create Database'),
            '. ',
            h('span', null, 'Ponle este nombre:'),
            ' ',
            en('atlas-datos'),
            ' → ',
            en('Create'),
            '.',
          ),
          h('div', { class: 'links' }, ab('Abrir Cloudflare', 'https://dash.cloudflare.com/?to=/:account/workers/d1')),
        ),
        paso(
          3,
          'Crea el Worker',
          h(
            'p',
            null,
            h('span', null, 'Es aparte del que tiene tu sitio.'),
            ' ',
            en('Workers & Pages'),
            ' → ',
            en('Create application'),
            ' → ',
            en('Start with Hello World!'),
            '. ',
            h('span', null, 'Ponle este nombre:'),
            ' ',
            en('atlas-datos'),
            ' → ',
            en('Deploy'),
            '.',
          ),
          h(
            'div',
            { class: 'links' },
            ab('Abrir Workers', 'https://dash.cloudflare.com/?to=/:account/workers-and-pages'),
          ),
        ),
        paso(
          4,
          'Pega el código',
          h(
            'p',
            null,
            h('span', null, 'En ese Worker,'),
            ' ',
            en('Edit code'),
            '. ',
            h('span', null, 'Borra todo lo que aparece, pega el código y toca'),
            ' ',
            en('Deploy'),
            '.',
          ),
          h(
            'div',
            { class: 'links' },
            HER.btn(
              'Copiar código para Cloudflare',
              async () => NUB.copia(await NUB.codigo(c.k), 'Código copiado: pégalo en Cloudflare'),
              'sm',
            ),
          ),
          h('p', { class: 'nota2' }, 'Ese código lleva solo una huella del tuyo: con ella nadie puede leer tus datos.'),
        ),
        paso(
          5,
          'Une la base de datos',
          h(
            'p',
            null,
            h('span', null, 'En el Worker, abre'),
            ' ',
            en('Settings'),
            ' → ',
            en('Bindings'),
            ' → ',
            en('Add binding'),
            ' → ',
            en('D1 database'),
            '. ',
            h('span', null, 'En'),
            ' ',
            en('Variable name'),
            ' ',
            h('span', null, 'escribe'),
            ' ',
            en('DB'),
            ', ',
            h('span', null, 'elige'),
            ' ',
            en('atlas-datos'),
            ' → ',
            en('Add binding'),
            '.',
          ),
        ),
        paso(
          6,
          'Prueba la conexión',
          h(
            'form',
            {
              on: {
                submit: (e) => {
                  e.preventDefault();
                  const u = NUB.dir(ur.value);
                  c.u = u || c.u;
                  if (!NUB.on()) store.set('nube', { ...c, on: 0 });
                  NUB.prueba(bt, er, c.k, u, async () => {
                    d.close();
                    NUB.pinta();
                    toast('Activado. Guardando tu viaje…');
                    await NUB.sinc(1);
                    if (NUB.on() && !NUB.err) NUB.vincula();
                  });
                },
              },
            },
            h('label', { class: 'field' }, 'Dirección de tu Worker', ur),
            er,
            bt,
          ),
        ),
      ),
      h(
        'p',
        { class: 'nota2' },
        'Se guardan cifrados tu plan, lugares, notas, fotos, gastos, reservas, trámites y equipaje. Tus documentos y tu ficha de emergencia no salen de este equipo.',
      ),
    );
    return d;
  },
  vincula() {
    const c = NUB.cfg();
    if (!c || !c.on) return;
    const u = NUB.enlace(c),
      q = h('div', { class: 'qr' }, QR.svg(u) || '');
    HAL.dia(
      'Vincular otro equipo',
      h(
        'div',
        { class: 'cog' },
        h(
          'div',
          null,
          h(
            'ol',
            { class: 'nul' },
            h('li', null, 'En tu teléfono, abre la cámara y apunta a este código.'),
            h('li', null, 'Abre el enlace y toca «Vincular este equipo».'),
          ),
          h(
            'p',
            { class: 'm' },
            'Si instalaste el Atlas como app en un iPhone, hazlo dentro de la app: Mi viaje, Plan, «Ya tengo un código», y pega el enlace.',
          ),
          h('p', { class: 'avi1 mal' }, 'Es la llave de tu viaje: no lo muestres ni lo mandes a nadie.'),
        ),
        h('figure', { class: 'coq' }, q),
      ),
      h(
        'div',
        { class: 'links' },
        HER.btn('Copiar enlace', () => NUB.copia(u, 'Enlace copiado'), 'ghost'),
        HER.btn('Descargar código', () => NUB.baja1(c), 'ghost'),
      ),
    );
  },
  /* en el segundo equipo: con el enlace del QR o escribiendo el código. Nada cambia hasta confirmar */
  entra(x?) {
    const ya = NUB.on(),
      er = h('div', { class: 'err', role: 'alert' }),
      co = h('textarea', { rows: '2', autocomplete: 'off', spellcheck: 'false', 'data-nt': true }),
      ur = h('input', {
        type: 'url',
        autocomplete: 'off',
        spellcheck: 'false',
        'data-nt': true,
        value: (x && x.u) || NUB.sugiere(),
      }),
      bt = h('button', { class: 'btn', type: 'submit' }, 'Vincular este equipo'),
      cu = h('label', { class: 'field' }, 'Dirección de tu Worker', ur);
    if (x) co.value = NUB.lindo(x.k);
    co.addEventListener('input', () => {
      const p = NUB.parte(co.value);
      if (p && p.u) ur.value = p.u;
    });
    const d = HAL.dia(
      'Vincular este equipo',
      ya ? h('p', { class: 'avi1 mal' }, 'Este equipo ya está vinculado. Si sigues, usará el código nuevo.') : null,
      h(
        'p',
        { class: 'm' },
        'Los datos de este equipo se suman a los del otro y desde ahora los dos quedan iguales. Hazlo solo con un código creado por ti.',
      ),
      h(
        'form',
        {
          on: {
            submit: async (e) => {
              e.preventDefault();
              const p = NUB.parte(co.value),
                u = NUB.dir(ur.value);
              if (!p) {
                er.textContent = 'El código tiene 32 letras y números. Revisa que esté completo.';
                co.focus();
                return;
              }
              NUB.prueba(bt, er, p.k, u, async () => {
                d.close();
                NUB.pinta();
                toast('Vinculado. Trayendo tu viaje…');
                await NUB.sinc(1);
              });
            },
          },
        },
        h('label', { class: 'field' }, 'Código o enlace', co),
        cu,
        er,
        bt,
      ),
    );
    return d;
  },
  opciones() {
    const c = NUB.cfg();
    if (!c || !c.on) return;
    const er = h('div', { class: 'err', role: 'alert' }),
      dos = (t, f) => {
        let a = 0;
        return HER.btn(
          t,
          (e) => {
            const b = e.currentTarget;
            if (!a) {
              a = 1;
              b.textContent = '¿Seguro?';
              setTimeout(() => {
                a = 0;
                b.textContent = t;
              }, 3500);
              return;
            }
            f(b);
          },
          'ghost',
        );
      },
      co = h(
        'div',
        null,
        HER.btn(
          'Mostrar mi código',
          () =>
            co.replaceChildren(
              NUB.caja(c.k),
              h(
                'div',
                { class: 'links' },
                HER.btn('Copiar', () => NUB.copia(NUB.lindo(c.k), 'Copiado'), 'ghost sm'),
                HER.btn('Descargar', () => NUB.baja1(c), 'ghost sm'),
              ),
            ),
          'ghost',
        ),
      );
    const d = HAL.dia(
      'Opciones de sincronización',
      h('section', { class: 'nuo' }, h('h4', null, 'Tu código personal'), co),
      h(
        'section',
        { class: 'nuo' },
        h('h4', null, 'Dejar de sincronizar este equipo'),
        h('p', { class: 'm' }, 'Tus datos quedan aquí y en los otros equipos. Solo dejan de actualizarse.'),
        h(
          'div',
          { class: 'links' },
          dos('Desvincular', async () => {
            await NUB.olvida();
            d.close();
            NUB.pinta();
            toast('Este equipo ya no se sincroniza');
          }),
        ),
      ),
      h(
        'section',
        { class: 'nuo' },
        h('h4', null, 'Borrar la copia de Cloudflare'),
        h(
          'p',
          { class: 'm' },
          'Se borra lo guardado en tu cuenta y se desvinculan todos los equipos. Cada uno conserva sus datos. Úsalo también si pierdes el teléfono: después activa de nuevo con un código nuevo.',
        ),
        h(
          'div',
          { class: 'links' },
          dos('Borrar la copia', async (b) => {
            b.disabled = true;
            try {
              await NUB.pide(c, await NUB.llaves(c.k), 'DELETE', 'todo');
            } catch (e) {
              b.disabled = false;
              er.textContent = NUB.QUE[e.c] || NUB.QUE.serv;
              return;
            }
            await NUB.olvida();
            d.close();
            NUB.pinta();
            toast('Copia borrada. Tus datos siguen en este equipo.');
          }),
        ),
        er,
      ),
    );
  },
  pinta() {
    const b = $('nubC');
    if (!b) return;
    const c = NUB.cfg(),
      T = h('h3', null, 'Computador y teléfono al día');
    if (!NUB.puede1) {
      b.replaceChildren(
        T,
        h(
          'p',
          { class: 'm' },
          VJ.claude
            ? 'Disponible en la dirección web del Atlas.'
            : 'Este navegador es muy antiguo para esta función. Actualízalo para usarla.',
        ),
      );
      return;
    }
    if (!c || !c.on) {
      b.replaceChildren(
        T,
        h(
          'p',
          { class: 'm' },
          'Lo que anotas en un equipo aparece en el otro. Se guarda cifrado en tu propia cuenta gratis de Cloudflare.',
        ),
        h(
          'div',
          { class: 'links' },
          HER.btn(c ? 'Seguir activando' : 'Activar', () => NUB.guia()),
          HER.btn('Ya tengo un código', () => NUB.entra(), 'ghost'),
        ),
      );
      return;
    }
    const hoy = c.t && HER.iso(new Date(c.t)) === HER.iso(new Date()),
      t = c.t
        ? new Date(c.t).toLocaleString(
            IDM.loc,
            hoy
              ? { hour: '2-digit', minute: '2-digit' }
              : { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' },
          )
        : '';
    b.replaceChildren(
      T,
      h(
        'p',
        { class: 'nus ' + (NUB.err ? 'mal' : NUB.est ? 'va' : 'bien') },
        h('i', { 'aria-hidden': 'true' }),
        h('span', null, NUB.est ? 'Actualizando…' : NUB.err ? NUB.QUE[NUB.err] || NUB.QUE.serv : 'Al día'),
        t && !NUB.est && !NUB.err ? HER.nt('span', ' · ' + t) : null,
      ),
      h('p', { class: 'm' }, 'Cifrado con tu código. Tus documentos y tu ficha de emergencia no se suben.'),
      h(
        'div',
        { class: 'links' },
        HER.btn('Actualizar ahora', () => NUB.sinc(1), 'sm'),
        HER.btn('Vincular otro equipo', () => NUB.vincula(), 'ghost sm'),
        HER.btn('Opciones', () => NUB.opciones(), 'ghost sm'),
      ),
    );
  },
  /* cada 5 s mira si algo cambió aquí; cada minuto, con la página a la vista, pregunta por cambios de allá */
  ritmo() {
    clearInterval(NUB.re);
    if (!NUB.on()) return;
    const fi = () => {
      let s = '';
      VJ.claves()
        .filter((k) => TRI.es(k) || NUB.COM.includes(k.slice(6)) || k === 'atlas-viajes')
        .sort()
        .forEach((k) => (s += k + '\n' + localStorage.getItem(k) + '\n'));
      return s;
    };
    let a = fi(),
      p = 0,
      u = Date.now();
    NUB.fin = () => {
      if (fi() !== a || p) {
        a = fi();
        p = 0;
        NUB.sinc();
      }
    };
    NUB.re = setInterval(() => {
      if (!NUB.on()) return clearInterval(NUB.re);
      const s = fi(),
        n = Date.now();
      if (s !== a) {
        a = s;
        p = n;
        return;
      }
      if (p || (!document.hidden && n - u > 60000)) {
        p = 0;
        u = n;
        if (navigator.onLine) NUB.sinc();
      }
    }, 5000);
  },
  llega() {
    const v = window.atlasVinc;
    if (!v || !NUB.puede1) return;
    window.atlasVinc = null;
    const p = NUB.parte(v);
    if (!p || !p.u) {
      toast('Ese enlace para vincular no está completo');
      return;
    }
    const c = NUB.cfg();
    if (c && c.on && c.k === p.k && c.u === p.u) {
      toast('Este equipo ya está vinculado');
      return;
    }
    NUB.entra(p);
  },
  W: "/* Atlas de Viajes: guarda la copia cifrada de tu viaje para que tus equipos queden al día.\n   Aquí no está tu código personal, solo su huella: con ella no se pueden leer tus datos ni entrar.\n   Necesita una base D1 unida al Worker con el nombre DB.\n   También envía los avisos con el Atlas cerrado, si agregas un Cron Trigger de cada minuto (* * * * *).\n   De esos avisos guarda la dirección de envío de cada equipo, las horas y la llave de firma. Los textos nunca llegan aquí. */\nconst HUELLA = '@@HUELLA@@';\nconst SITIO = '@@SITIO@@';\nconst TOPE = 1900000;\nconst EQUIPOS = 10, HORAS = 300, MINUTO = 60000;\n/* solo los servicios de avisos de los navegadores: Chrome y Edge en Android, Firefox, Safari y Edge */\nconst ENVIO = /^(fcm\\.googleapis\\.com|jmt17\\.google\\.com|([a-z0-9-]+\\.)*push\\.services\\.mozilla\\.com|([a-z0-9-]+\\.)*push\\.apple\\.com|([a-z0-9-]+\\.)*notify\\.windows\\.com)$/;\nlet lista = false;\n\nconst huella = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');\n\nconst base = env => env.DB || Object.values(env).find(x => x && typeof x.prepare === 'function');\nconst b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');\nconst letras = t => new TextEncoder().encode(t);\n\nasync function prepara(DB) {\n  if (lista) return;\n  await DB.batch([\n    DB.prepare('CREATE TABLE IF NOT EXISTS atlas_estado (id INTEGER PRIMARY KEY, ver INTEGER NOT NULL, dato TEXT NOT NULL)'),\n    DB.prepare('CREATE TABLE IF NOT EXISTS atlas_fotos (id TEXT PRIMARY KEY, dato TEXT NOT NULL)'),\n    DB.prepare('CREATE TABLE IF NOT EXISTS atlas_llave (id INTEGER PRIMARY KEY, pub TEXT NOT NULL, priv TEXT NOT NULL, latido INTEGER NOT NULL)'),\n    DB.prepare('CREATE TABLE IF NOT EXISTS atlas_equipos (id TEXT PRIMARY KEY, ep TEXT NOT NULL, horas TEXT NOT NULL, prox INTEGER, act INTEGER NOT NULL)'),\n    DB.prepare(\"INSERT OR IGNORE INTO atlas_estado (id, ver, dato) VALUES (1, 0, '')\")\n  ]);\n  lista = true;\n}\n\n/* la llave con que se firman los avisos se crea aquí una sola vez */\nasync function llave(DB) {\n  const lee = () => DB.prepare('SELECT pub, priv, latido FROM atlas_llave WHERE id = 1').first();\n  let f = await lee();\n  if (!f) {\n    const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);\n    const pub = b64(await crypto.subtle.exportKey('raw', k.publicKey)), priv = JSON.stringify(await crypto.subtle.exportKey('jwk', k.privateKey));\n    await DB.prepare('INSERT OR IGNORE INTO atlas_llave (id, pub, priv, latido) VALUES (1, ?, ?, 0)').bind(pub, priv).run();\n    f = await lee();\n  }\n  return f;\n}\n\n/* un aviso sin contenido: solo despierta al equipo, que ya tiene el texto */\nasync function envia(ep, L) {\n  const k = await crypto.subtle.importKey('jwk', JSON.parse(L.priv), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);\n  const t = b64(letras(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64(letras(JSON.stringify({ aud: new URL(ep).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: SITIO })));\n  const firma = b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, letras(t)));\n  try {\n    const r = await fetch(ep, { method: 'POST', redirect: 'manual', headers: { Authorization: 'vapid t=' + t + '.' + firma + ', k=' + L.pub, TTL: '900', Urgency: 'high', 'Content-Length': '0' }, signal: AbortSignal.timeout(8000) });\n    return r.status;\n  } catch (e) {\n    return 0;\n  }\n}\n\n/* cada minuto: a los equipos con una hora cumplida les manda la señal */\nasync function revisa(DB) {\n  await prepara(DB);\n  const L = await DB.prepare('SELECT pub, priv, latido FROM atlas_llave WHERE id = 1').first();\n  if (!L) return;\n  const ya = Date.now(), corte = ya + 20000;\n  if (ya - L.latido > 10 * MINUTO) await DB.prepare('UPDATE atlas_llave SET latido = ? WHERE id = 1').bind(ya).run();\n  const { results } = await DB.prepare('SELECT id, ep, horas, prox FROM atlas_equipos WHERE prox <= ? ORDER BY prox LIMIT ' + EQUIPOS).bind(corte).all();\n  await Promise.all(results.map(async q => {\n    const H = JSON.parse(q.horas), falta = H.filter(t => t > corte), quedan = JSON.stringify(falta), ultima = Math.max(...H.filter(t => t <= corte));\n    /* primero se marca y después se envía: así un mismo aviso no sale dos veces */\n    const r = await DB.prepare('UPDATE atlas_equipos SET horas = ?, prox = ? WHERE id = ? AND horas = ?').bind(quedan, falta[0] || null, q.id, q.horas).run();\n    if (!r.meta.changes || ya - ultima > 15 * MINUTO) return;\n    const s = await envia(q.ep, L);\n    if (s === 404 || s === 410) await DB.prepare('DELETE FROM atlas_equipos WHERE id = ? AND ep = ?').bind(q.id, q.ep).run();\n    else if ((s === 0 || s === 429 || s >= 500) && ya - ultima < 10 * MINUTO) await DB.prepare('UPDATE atlas_equipos SET horas = ?, prox = ? WHERE id = ? AND horas = ?').bind(q.horas, q.prox, q.id, quedan).run();\n  }));\n}\n\nexport default {\n  async scheduled(ev, env, ctx) {\n    const DB = base(env);\n    if (DB) ctx.waitUntil(revisa(DB));\n  },\n\n\n  async fetch(req, env) {\n    const cab = { 'Access-Control-Allow-Origin': SITIO, 'Vary': 'Origin', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };\n    const da = (x, s = 200) => new Response(s === 204 ? null : JSON.stringify(x), { status: s, headers: { ...cab, 'Content-Type': 'application/json' } });\n    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cab, 'Access-Control-Allow-Methods': 'GET,PUT,DELETE', 'Access-Control-Allow-Headers': 'Authorization,Content-Type', 'Access-Control-Max-Age': '86400' } });\n\n    const pase = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');\n    if (!pase) return new Response('Funciona. Vuelve al Atlas y toca «Probar y activar».', { status: 401, headers: { ...cab, 'Content-Type': 'text/plain; charset=utf-8' } });\n    if (await huella(pase) !== HUELLA) return da({ error: 'codigo' }, 401);\n\n    const DB = base(env);\n    if (!DB) return da({ error: 'base' }, 501);\n\n    const u = new URL(req.url), ruta = u.pathname.slice(1), foto = /^foto\\/([a-f0-9]{64})$/.exec(ruta);\n    try {\n      await prepara(DB);\n      const texto = async () => { const t = await req.text(); return t && t.length <= TOPE ? t : null; };\n\n      /* el plan: solo se reemplaza si nadie lo cambió desde la versión que se leyó */\n      if (ruta === 'estado') {\n        const ver = Number(u.searchParams.get('ver')) || 0;\n        if (req.method === 'GET') {\n          const f = await DB.prepare('SELECT ver, CASE WHEN ver = ? THEN NULL ELSE dato END AS dato FROM atlas_estado WHERE id = 1').bind(ver).first();\n          return f.ver === ver ? da(null, 204) : da({ ver: f.ver, dato: f.dato });\n        }\n        if (req.method === 'PUT') {\n          const t = await texto();\n          if (!t) return da({ error: 'grande' }, 413);\n          const r = await DB.prepare('UPDATE atlas_estado SET dato = ?, ver = ver + 1 WHERE id = 1 AND ver = ?').bind(t, ver).run();\n          return r.meta.changes ? da({ ver: ver + 1 }) : da({ error: 'version' }, 409);\n        }\n      }\n      if (foto) {\n        if (req.method === 'GET') {\n          const f = await DB.prepare('SELECT dato FROM atlas_fotos WHERE id = ?').bind(foto[1]).first();\n          return f ? new Response(f.dato, { headers: { ...cab, 'Content-Type': 'text/plain' } }) : da({ error: 'no esta' }, 404);\n        }\n        if (req.method === 'PUT') {\n          const t = await texto();\n          if (!t) return da({ error: 'grande' }, 413);\n          await DB.prepare('INSERT OR REPLACE INTO atlas_fotos (id, dato) VALUES (?, ?)').bind(foto[1], t).run();\n          return da({ ok: 1 });\n        }\n        if (req.method === 'DELETE') {\n          await DB.prepare('DELETE FROM atlas_fotos WHERE id = ?').bind(foto[1]).run();\n          return da({ ok: 1 });\n        }\n      }\n      /* avisos con el Atlas cerrado */\n      if (ruta === 'avisos/llave' && req.method === 'GET') {\n        const f = await llave(DB);\n        return da({ pub: f.pub, reloj: Date.now() - f.latido < 12 * MINUTO });\n      }\n      const eq = /^avisos\\/([a-f0-9]{32})$/.exec(ruta);\n      if (eq && req.method === 'PUT') {\n        let d, host;\n        try { d = JSON.parse(await texto()); const x = new URL(d.ep); host = x.protocol === 'https:' && !x.port && !x.username && d.ep.length < 2000 ? x.hostname : ''; } catch (e) { return da({ error: 'datos' }, 400); }\n        if (!ENVIO.test(host) || !Array.isArray(d.t)) return da({ error: 'datos' }, 400);\n        /* una hora recién cumplida y todavía sin enviar no se pierde; una ya enviada no vuelve */\n        const ya = Date.now(), antes = await DB.prepare('SELECT horas FROM atlas_equipos WHERE id = ?').bind(eq[1]).first();\n        const debe = antes ? JSON.parse(antes.horas).filter(t => t <= ya && t > ya - 10 * MINUTO) : [];\n        const H = [...new Set([...debe, ...d.t.filter(t => Number.isSafeInteger(t) && t > ya)])].sort((a, b) => a - b).slice(0, HORAS);\n        const f = await llave(DB);\n        await DB.batch([\n          DB.prepare('INSERT OR REPLACE INTO atlas_equipos (id, ep, horas, prox, act) VALUES (?, ?, ?, ?, ?)').bind(eq[1], d.ep, JSON.stringify(H), H[0] || null, Date.now()),\n          DB.prepare('DELETE FROM atlas_equipos WHERE ep = ? AND id <> ?').bind(d.ep, eq[1]),\n          DB.prepare('DELETE FROM atlas_equipos WHERE id NOT IN (SELECT id FROM atlas_equipos ORDER BY act DESC LIMIT ' + EQUIPOS + ')')\n        ]);\n        return da({ pub: f.pub, reloj: Date.now() - f.latido < 12 * MINUTO });\n      }\n      if (eq && req.method === 'DELETE') {\n        await DB.prepare('DELETE FROM atlas_equipos WHERE id = ?').bind(eq[1]).run();\n        return da({ ok: 1 });\n      }\n      if (ruta === 'todo' && req.method === 'DELETE') {\n        await DB.batch([DB.prepare('DELETE FROM atlas_fotos'), DB.prepare('DELETE FROM atlas_equipos'), DB.prepare('DELETE FROM atlas_llave'), DB.prepare(\"UPDATE atlas_estado SET dato = '', ver = ver + 1 WHERE id = 1\")]);\n        return da({ ok: 1 });\n      }\n      return da({ error: 'ruta' }, 404);\n    } catch (e) {\n      return da({ error: 'interno' }, 500);\n    }\n  }\n};\n",
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarNUB() {
  VJ.propias.push('atlas-nube');
  {
    const g = document.querySelector('#vjBox .vjg');
    if (g) {
      g.prepend(h('div', { class: 'box', id: 'nubC' }));
      NUB.pinta();
    }
    if (NUB.puede1) {
      ['pointerdown', 'keydown'].forEach((k) =>
        addEventListener(k, () => (NUB.mov = Date.now()), { capture: true, passive: true }),
      );
      document.addEventListener('visibilitychange', () => {
        if (!NUB.on()) return;
        if (document.hidden) {
          if (NUB.fin) NUB.fin();
        } else {
          NUB.vis = Date.now();
          NUB.sinc();
        }
      });
      addEventListener('online', () => NUB.sinc());
      /* otra pestaña de este mismo equipo puso datos nuevos: esta tiene que volver a leerlos */
      addEventListener('storage', (e) => {
        if (e.key !== 'atlas-nube') return;
        let a: any = {},
          b: any = {};
        try {
          a = JSON.parse(e.oldValue) || {};
          b = JSON.parse(e.newValue) || {};
        } catch (x) {}
        if (b.ap && b.ap !== a.ap) {
          if (document.hidden) location.reload();
          else NUB.barra(() => location.reload());
        } else if (!!a.on !== !!b.on) NUB.ritmo();
        NUB.pinta();
      });
      let n = 0;
      const es = setInterval(() => {
        if ((D && !INI.on) || ++n > 80) {
          clearInterval(es);
          let v = 0;
          try {
            v = +sessionStorage.getItem('atlas-nube-av') || 0;
          } catch (e) {}
          if (Date.now() - v < 15000) toast('Al día con tu otro equipo');
          NUB.vis = Date.now();
          NUB.llega();
          NUB.ritmo();
          NUB.sinc();
        }
      }, 150);
    }
  }
}
