import { ACM3 } from '../animaciones/copiloto-3';
import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { AGE } from '../viaje/agenda';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { VJ } from '../viaje/preparar';
import { RSV } from '../viaje/reservas';
import { DZ } from '../viaje/ventana';

/* --- 4. Llevar a Notion (ZIP STORE sin compresión + CRC32 exacto + UTF-8) --- */
export const NOT = {
  _crcTab: null,
  crc32(u8) {
    if (!NOT._crcTab) {
      const t = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        t[n] = c >>> 0;
      }
      NOT._crcTab = t;
    }
    let c = 0xffffffff;
    for (let i = 0; i < u8.length; i++) c = NOT._crcTab[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  },
  zip(entries) {
    const enc = new TextEncoder(),
      parts = [],
      central = [];
    let offset = 0;
    const now = new Date(),
      dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff;
    const dosDate =
      (((Math.max(1980, now.getFullYear()) - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;
    for (const e of entries) {
      const name = enc.encode(e.name),
        data = typeof e.data === 'string' ? enc.encode(e.data) : e.data;
      const crc = NOT.crc32(data);
      const lh = new Uint8Array(30 + name.length),
        lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); /* UTF-8 flag */
      lv.setUint16(8, 0, true); /* STORE */
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, name.length, true);
      lv.setUint16(28, 0, true);
      lh.set(name, 30);
      parts.push(lh, data);
      const ch = new Uint8Array(46 + name.length),
        cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(name, 46);
      central.push(ch);
      offset += lh.length + data.length;
    }
    const cdSize = central.reduce((a, b) => a + b.length, 0);
    const eocd = new Uint8Array(22),
      ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);
    const total = offset + cdSize + 22,
      out = new Uint8Array(total);
    let pos = 0;
    for (const p of parts) {
      out.set(p, pos);
      pos += p.length;
    }
    for (const c of central) {
      out.set(c, pos);
      pos += c.length;
    }
    out.set(eocd, pos);
    return out;
  },
  fUS(s) {
    if (!HER.esF(s)) return '';
    const [y, m, d] = s.split('-');
    return m + '/' + d + '/' + y;
  },
  csv(rows) {
    return (
      rows.map((r) => r.map((v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\r\n') +
      '\r\n'
    );
  },
  armaArchivos(q, conCod) {
    const Q = HER.dias(q),
      R = HER.lee('reservas').L.sort(RSV.ord),
      D = HER.lee('diario').sort((a, b) => (a.f < b.f ? -1 : 1));
    const T = IDM.t,
      itRows = [['Fecha', 'País', 'Día', 'Lugares y actividades'].map((x) => T(x))];
    Q.forEach((x) => {
      const d = q.D[x.c],
        L = AGE.lista(x.c, d, x.j),
        s = d.itin[x.j];
      const txt = L.length
        ? L.map((y) => (y.h ? y.h + ' ' : '') + (y.p ? IDM.t(y.p.n) : (y as any).a.t)).join(' · ')
        : s
          ? IDM.t(s.c)
          : IDM.t('Día libre');
      itRows.push([NOT.fUS(x.f), IDM.nom(x.c), T('Día ' + (x.j + 1)), txt]);
    });
    const rsvRows = [
      ['Tipo', 'Nombre', 'Fecha', 'Salida o vuelta', 'Hora', 'País', ...(conCod ? ['Código'] : [])].map((x) => T(x)),
    ];
    R.forEach((r) => {
      rsvRows.push([
        RSV.K[r.k] ? T(RSV.K[r.k][0]) : r.k,
        r.t,
        NOT.fUS(r.f),
        NOT.fUS(r.f2),
        r.h || '',
        r.c && byCode[r.c] ? IDM.nom(r.c) : '',
        ...(conCod ? [r.cod || ''] : []),
      ]);
    });
    const files = [
      { name: T('Itinerario') + '.csv', data: NOT.csv(itRows) },
      { name: T('Reservas') + '.csv', data: NOT.csv(rsvRows) },
    ];
    const usados = new Set();
    D.forEach((e, i) => {
      const base = T('Diario') + '/' + (HER.esF(e.f) ? e.f : 'dia-' + (i + 1)) + '-' + (e.c || 'nota');
      let nm = base + '.md',
        k = 2;
      while (usados.has(nm)) {
        nm = base + '-' + k++ + '.md';
      }
      usados.add(nm);
      const md =
        '# ' +
        (e.c && byCode[e.c] ? IDM.nom(e.c) : T('Diario')) +
        ' · ' +
        (HER.esF(e.f) ? HER.largo(e.f) : '') +
        '\n\n' +
        (e.t || '') +
        '\n';
      files.push({ name: nm, data: md });
    });
    return files;
  },
  textoPlano(q, conCod) {
    const Q = HER.dias(q),
      R = HER.lee('reservas').L.sort(RSV.ord),
      D = HER.lee('diario').sort((a, b) => (a.f < b.f ? -1 : 1));
    const out = ['# ' + IDM.t('Mi viaje'), ''];
    if (Q.length) {
      out.push('## ' + IDM.t('Itinerario'));
      Q.forEach((x) => {
        const d = q.D[x.c],
          L = AGE.lista(x.c, d, x.j),
          s = d.itin[x.j];
        const txt = L.length
          ? L.map((y) => (y.h ? y.h + ' ' : '') + (y.p ? IDM.t(y.p.n) : (y as any).a.t)).join(' · ')
          : s
            ? IDM.t(s.c)
            : IDM.t('Día libre');
        out.push(
          '- ' + (x.f ? FZ.corta(x.f) + ' · ' : '') + IDM.nom(x.c) + ' (' + IDM.t('Día ' + (x.j + 1)) + '): ' + txt,
        );
      });
      out.push('');
    }
    if (R.length) {
      out.push('## ' + IDM.t('Reservas'));
      R.forEach((r) =>
        out.push(
          '- ' +
            (RSV.K[r.k] ? IDM.t(RSV.K[r.k][0]) : r.k) +
            ': ' +
            r.t +
            ' (' +
            (HER.esF(r.f) ? FZ.corta(r.f) : '') +
            (r.h ? ' ' + r.h : '') +
            (conCod && r.cod ? ' · ' + r.cod : '') +
            ')',
        ),
      );
      out.push('');
    }
    if (D.length) {
      out.push('## ' + IDM.t('Diario'));
      D.forEach((e) =>
        out.push(
          '### ' + (HER.esF(e.f) ? HER.largo(e.f) : '') + ' · ' + (e.c && byCode[e.c] ? IDM.nom(e.c) : ''),
          '',
          e.t || '',
          '',
        ),
      );
    }
    return out.join('\n');
  },
  async abre() {
    let q;
    try {
      q = await HER.datos();
    } catch (e) {
      toast('No se pudo cargar tu viaje');
      return;
    }
    let conCod = false;
    const chk = h('input', {
      type: 'checkbox',
      on: {
        change: (e) => {
          conCod = e.target.checked;
        },
      },
    });
    const st = h('p', { class: 'r3-note', role: 'status' });
    const btZip = HER.btn('Descargar ZIP para Notion', async () => {
      try {
        const bytes = NOT.zip(NOT.armaArchivos(q, conCod));
        await VJ.bajar('atlas-notion-' + VJ.hoyF() + '.zip', bytes, 'application/zip');
        ACM3.descarga(btZip, Date.now());
        st.textContent = 'ZIP descargado.';
      } catch (e) {
        st.textContent = 'No se pudo descargar el ZIP.';
      }
    });
    const btCop = HER.btn(
      'Copiar como texto',
      () => {
        const txt = NOT.textoPlano(q, conCod);
        const ok = () => {
          ACM3.descarga(btCop, Date.now());
          st.textContent = 'Texto copiado para pegar en Notion.';
        };
        if (navigator.clipboard)
          navigator.clipboard.writeText(txt).then(ok, () => (st.textContent = 'No se pudo copiar.'));
        else st.textContent = 'No se pudo copiar.';
      },
      'ghost',
    );
    const body = h(
      'div',
      null,
      h(
        'p',
        { class: 'm' },
        'Exporta tu itinerario, reservas y notas del diario en formato CSV y Markdown listos para Notion. Las notas del diario van tal como las escribiste. Fotos y audios no se incluyen en el ZIP.',
      ),
      h(
        'label',
        { class: 'r3-row r3-chk', style: 'justify-content:flex-start;margin:10px 0' },
        chk,
        h('span', null, 'Incluir códigos de reserva (apagado por seguridad)'),
      ),
      h('div', { class: 'links' }, btZip, btCop),
      st,
      h('h4', { style: 'margin:14px 0 4px' }, 'Cómo importarlo en Notion'),
      h(
        'ol',
        { class: 'r3-steps' },
        h('li', null, 'En el plan gratis de Notion cada archivo tiene un tope de 5 MB.'),
        h(
          'li',
          null,
          'La importación de ZIP funciona solo en computador o navegador web (en teléfono usa «Copiar como texto»).',
        ),
        h('li', null, 'Si importas el mismo archivo dos veces, Notion duplica las filas.'),
      ),
    );
    DZ.dia('Llevar a Notion', body);
  },
};
