import { MOV } from '../animaciones/movimiento';
import { store } from '../nucleo/almacen';
import { h } from '../nucleo/dom';
import { HER } from './herramientas';

/* ===== fotos del diario: en IndexedDB de este navegador, achicadas a 1600 px y sin datos de ubicación ===== */
export const FOT: any = {
  RE: /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/,
  mem: new Map(),
  db() {
    return (
      FOT.p ||
      (FOT.p = new Promise((ok, no) => {
        const r = indexedDB.open('atlas-diario', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('fotos');
        r.onsuccess = () => ok(r.result);
        r.onerror = r.onblocked = () => no(r.error || new Error('sin base'));
      }).catch((e) => {
        FOT.p = null;
        throw e;
      }))
    );
  },
  async usa(m, f) {
    const d = await FOT.db();
    return new Promise((ok, no) => {
      const t = d.transaction('fotos', m),
        r = f(t.objectStore('fotos'));
      t.oncomplete = () => ok(r && r.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  },
  async lee(id) {
    if (FOT.mem.has(id)) return FOT.mem.get(id);
    const v = await FOT.usa('readonly', (s) => s.get(id)).catch(() => null);
    if (v && FOT.RE.test(v as any)) {
      FOT.mem.set(id, v);
      return v;
    }
    return null;
  },
  async guarda(o) {
    await FOT.usa('readwrite', (s) => {
      for (const k in o) s.put(o[k], k);
    });
    try {
      navigator.storage && navigator.storage.persist && (await navigator.storage.persist());
    } catch (e) {}
  },
  async achica(file) {
    const u = URL.createObjectURL(file);
    try {
      const i = new Image();
      i.src = u;
      await i.decode();
      const k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)),
        c = h('canvas');
      c.width = Math.max(1, Math.round(i.naturalWidth * k));
      c.height = Math.max(1, Math.round(i.naturalHeight * k));
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(i, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.82);
    } finally {
      URL.revokeObjectURL(u);
    }
  },
  /* al abrir el Atlas se borran las fotos que ya no usa ninguna entrada (con un día de margen) */
  async limpia() {
    try {
      if (!store.get('diario', null)) return;
      const u = new Set(HER.lee('diario').flatMap((e) => e.ph)),
        K: any = await FOT.usa('readonly', (s) => s.getAllKeys()),
        v = K.filter((k) => !u.has(k) && Date.now() - parseInt(String(k).slice(0, 8), 36) > 864e5);
      if (v.length) await FOT.usa('readwrite', (s) => v.forEach((k) => s.delete(k)));
    } catch (e) {}
  },
  async todas() {
    const o = {};
    for (const e of HER.lee('diario'))
      for (const id of e.ph) {
        const v = await FOT.lee(id);
        if (v) o[id] = v;
      }
    return o;
  },
  deRespaldo: (j) =>
    j && j.fotos && typeof j.fotos === 'object'
      ? Object.fromEntries(
          Object.entries(j.fotos).filter(([k, v]) => /^[a-z0-9]+$/.test(k) && typeof v === 'string' && FOT.RE.test(v)),
        )
      : {},
  ver(L, i) {
    const im = h('img', { alt: 'Foto del diario' }),
      d = h('dialog', { class: 'dvis', 'aria-label': 'Foto del diario' }),
      va = async (n) => {
        i = (i + n + L.length) % L.length;
        const k = i,
          v = await FOT.lee(L[k]);
        if (k === i && v) {
          im.src = v;
          MOV.funde(im, 160);
        }
      };
    d.append(
      im,
      h('button', { class: 'x', type: 'button', 'aria-label': 'Cerrar', on: { click: () => d.close() } }, '×'),
      ...(L.length > 1
        ? [
            h(
              'button',
              { class: 'a', type: 'button', 'aria-label': 'Foto anterior', on: { click: () => va(-1) } },
              '‹',
            ),
            h(
              'button',
              { class: 's', type: 'button', 'aria-label': 'Foto siguiente', on: { click: () => va(1) } },
              '›',
            ),
          ]
        : []),
    );
    d.addEventListener('close', () => d.remove());
    d.addEventListener('keydown', (e) => {
      if (L.length > 1 && /^Arrow(Left|Right)$/.test(e.key)) va(e.key === 'ArrowLeft' ? -1 : 1);
    });
    d.addEventListener('click', (e) => {
      if (e.target === im) d.close();
    });
    document.body.append(d);
    d.showModal();
    va(0);
  },
};
