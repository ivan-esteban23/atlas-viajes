import { MAN, byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { norm } from '../nucleo/texto';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { HOY } from './hoy';
import { VJ } from './preparar';
import { VIS } from './vistas';

/* ===== documentos del viaje: archivos en su propia base del navegador. No entran en el respaldo, en los enlaces ni en el resumen ===== */
export const DOC: any = {
  K: {
    pasaje: ['Pasaje', '✈'],
    hotel: ['Alojamiento', '🛏'],
    seguro: ['Seguro', '🩺'],
    pasaporte: ['Pasaporte o cédula', '🪪'],
    visa: ['Visa o permiso', '🛂'],
    entrada: ['Entrada o tour', '🎟'],
    otro: ['Otro documento', '📄'],
  },
  MAX: 25 * 1048576,
  fil: '',
  T: /^(application\/pdf|image\/(jpeg|png|webp|gif|heic|heif))$/,
  db() {
    return (
      DOC.p ||
      (DOC.p = new Promise((ok, no) => {
        const r = indexedDB.open('atlas-documentos', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('docs', { keyPath: 'id' });
        r.onsuccess = () => ok(r.result);
        r.onerror = r.onblocked = () => no(r.error || new Error('sin base'));
      }).catch((e) => {
        DOC.p = null;
        throw e;
      }))
    );
  },
  async usa(m, f) {
    const d = await DOC.db();
    return new Promise((ok, no) => {
      const t = d.transaction('docs', m),
        r = f(t.objectStore('docs'));
      t.oncomplete = () => ok(r && r.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  },
  todos: () => DOC.usa('readonly', (s) => s.getAll()),
  adivina(n) {
    n = norm(n);
    const R = [
      ['pasaporte', /pasaporte|passport|cedula|carnet/],
      ['visa', /visa|permiso|k-?eta|esta\b|evisa/],
      ['seguro', /seguro|insurance|poliza|asistencia/],
      ['pasaje', /pasaje|vuelo|flight|boarding|ticket|tren|train|bus/],
      ['hotel', /hotel|hostal|hostel|booking|airbnb|alojamiento|reserva/],
      ['entrada', /entrada|tour|museo|museum/],
    ];
    return (R.find((r) => (r[1] as any).test(n)) || ['otro'])[0];
  },
  peso: (b) =>
    b < 1048576
      ? Math.max(1, Math.round(b / 1024)) + ' KB'
      : (b / 1048576).toLocaleString(IDM.loc, { maximumFractionDigits: 1 }) + ' MB',
  tipo: (f) =>
    f.type ||
    {
      pdf: 'application/pdf',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      heic: 'image/heic',
    }[(f.name.split('.').pop() || '').toLowerCase()] ||
    '',
  async suma(F) {
    let mal = [],
      n = 0;
    for (const f of F) {
      const t = DOC.tipo(f);
      if (!DOC.T.test(t)) {
        mal.push(f.name + ': ' + IDM.t('solo se aceptan PDF e imágenes'));
        continue;
      }
      if (f.size > DOC.MAX) {
        mal.push(f.name + ': ' + IDM.t('pesa más de 25 MB'));
        continue;
      }
      const nom =
        f.name
          .replace(/\.[^.]+$/, '')
          .replace(/[_]+/g, ' ')
          .slice(0, 80) || 'Documento';
      try {
        await DOC.usa('readwrite', (s) =>
          s.put({
            id: 'd' + HER.id(),
            n: nom,
            k: DOC.adivina(nom),
            c: '',
            f: '',
            tam: f.size,
            tipo: t,
            arch: f.name.slice(0, 120),
            b: new Blob([f], { type: t }),
          }),
        );
        n++;
      } catch (e) {
        mal.push(f.name + ': ' + IDM.t('no se pudo guardar. Puede faltar espacio, o estar en modo privado'));
      }
    }
    try {
      navigator.storage && navigator.storage.persist && (await navigator.storage.persist());
    } catch (e) {}
    DOC.mal = mal;
    if (n) toast(n === 1 ? 'Documento guardado' : n + ' documentos guardados');
    VIS.pinta();
  },
  abre(x) {
    const u = URL.createObjectURL(x.b),
      fin = () => setTimeout(() => URL.revokeObjectURL(u), 120000);
    if (x.tipo === 'application/pdf') {
      const w = open(u, '_blank');
      fin();
      if (!w) toast('El navegador no abrió el PDF: usa Descargar');
      return;
    }
    const i = h('img', { alt: '' }),
      d = h(
        'dialog',
        { class: 'dvis', 'aria-label': 'Documento' },
        i,
        h('button', { class: 'x', type: 'button', 'aria-label': 'Cerrar', on: { click: () => d.close() } }, '×'),
      );
    i.alt = x.n;
    i.src = u;
    i.onerror = () => {
      d.close();
      toast('Este navegador no muestra ese formato: usa Descargar');
    };
    d.addEventListener('close', () => {
      d.remove();
      fin();
    });
    d.addEventListener('click', (e) => {
      if (e.target === d) d.close();
    });
    document.body.append(d);
    d.showModal();
  },
  async baja(x) {
    try {
      await VJ.bajar(x.arch || x.n, x.b, x.tipo);
    } catch (e) {
      toast('No se descargó. Inténtalo de nuevo o ábrelo desde la dirección web del Atlas.');
    }
  },
  edita(x) {
    const n = h('input', { type: 'text', maxlength: '80', value: x.n }),
      k = h('select', null, ...Object.entries(DOC.K).map(([v, t]) => h('option', { value: v }, t[0]))),
      c = h(
        'select',
        null,
        h('option', { value: '' }, 'Sin país'),
        ...[...MAN]
          .sort((a, b) => IDM.ord(a, b))
          .map((m) => h('option', { value: m.code, 'data-nt': true }, IDM.nom(m.code))),
      ),
      f = h('input', { type: 'date', value: x.f || null });
    k.value = x.k;
    c.value = x.c;
    const R = HER.lee('reservas').L,
      r = h(
        'select',
        null,
        h('option', { value: '' }, 'Sin reserva'),
        ...R.map((y) => h('option', { value: y.id, 'data-nt': true }, y.t)),
        x.r && !R.some((y) => y.id === x.r) ? h('option', { value: x.r }, 'Una reserva de otro viaje') : null,
      );
    r.value = x.r || '';
    const d = HAL.dia(
      'Editar documento',
      h(
        'form',
        {
          on: {
            submit: async (e) => {
              e.preventDefault();
              try {
                await DOC.usa('readwrite', (s) =>
                  s.put({
                    ...x,
                    n: n.value.trim().slice(0, 80) || x.n,
                    k: k.value,
                    c: c.value,
                    f: HER.esF(f.value) ? f.value : '',
                    r: r.value || '',
                  }),
                );
              } catch (_) {
                toast('No se pudo guardar');
                return;
              }
              d.close();
              VIS.pinta();
              toast('Cambios guardados');
            },
          },
        },
        h(
          'div',
          { class: 'form' },
          h('label', { class: 'field' }, 'Nombre', n),
          h('label', { class: 'field' }, 'Tipo', k),
          h('label', { class: 'field' }, 'País', c),
          h('label', { class: 'field' }, 'Día en que lo usas (opcional)', f),
          h('label', { class: 'field' }, 'Reserva relacionada', r),
        ),
        h(
          'p',
          { class: 'nota2' },
          'Si le pones un día, también aparece en la parte «Hoy» de ese día. El archivo sigue solo en este navegador.',
        ),
        h('div', { class: 'links' }, h('button', { class: 'btn', type: 'submit' }, 'Guardar cambios')),
      ),
    );
  },
  async borra(x) {
    try {
      await DOC.usa('readwrite', (s) => s.delete(x.id));
    } catch (e) {
      toast('No se pudo borrar');
      return;
    }
    VIS.pinta();
    HER.deshacer('Documento borrado', () => DOC.usa('readwrite', (s) => s.put(x)).then(() => VIS.pinta()));
  },
  carta(x, corta?) {
    const m = h(
      'button',
      { type: 'button', class: 'dom', 'aria-label': 'Abrir ' + x.n, on: { click: () => DOC.abre(x) } },
      h('span', { 'aria-hidden': 'true' }, DOC.K[x.k] ? DOC.K[x.k][1] : '📄'),
    );
    if (/^image\/(jpeg|png|webp|gif)$/.test(x.tipo)) {
      const u = URL.createObjectURL(x.b),
        i = new Image();
      i.alt = '';
      i.src = u;
      i.onload = () => {
        m.replaceChildren(i);
        setTimeout(() => URL.revokeObjectURL(u), 1000);
      };
    }
    return h(
      'article',
      { class: 'doc' + (corta ? ' cor' : ' box') },
      m,
      h(
        'div',
        null,
        HER.nt('h5', x.n),
        h(
          'p',
          { class: 'm' },
          h('span', null, (DOC.K[x.k] || DOC.K.otro)[0]),
          x.c && byCode[x.c] ? h('span', null, ' · ', h('span', null, byCode[x.c].name)) : null,
          x.f ? HER.nt('span', ' · ' + HER.largo(x.f, { day: 'numeric', month: 'short', year: 'numeric' })) : null,
          x.r
            ? (() => {
                const y = HER.lee('reservas').L.find((z) => z.id === x.r);
                return y ? h('span', null, ' · ', HER.nt('span', y.t)) : null;
              })()
            : null,
          HER.nt('span', ' · ' + DOC.peso(x.tam)),
        ),
        h(
          'div',
          { class: 'links' },
          HER.btn('Abrir', () => DOC.abre(x), 'sm'),
          ...(corta
            ? []
            : [
                HER.btn('Descargar', () => DOC.baja(x), 'ghost sm'),
                HER.btn('Editar', () => DOC.edita(x), 'ghost sm'),
                HER.btn('Borrar', () => DOC.borra(x), 'ghost sm'),
              ]),
        ),
      ),
    );
  },
  async pinta(b) {
    let L;
    try {
      L = await DOC.todos();
    } catch (e) {
      b.replaceChildren(
        HER.vacio(
          'No se pueden guardar documentos aquí',
          'Este navegador no lo permite, quizá por estar en modo privado. Abre el Atlas en una ventana normal.',
        ),
      );
      return;
    }
    if (VIS.v !== 'documentos') return;
    L.sort((a, z) =>
      (a.f || '9999') < (z.f || '9999') ? -1 : (a.f || '9999') > (z.f || '9999') ? 1 : a.id < z.id ? 1 : -1,
    );
    const ks = Object.keys(DOC.K).filter((k) => L.some((x) => x.k === k));
    if (DOC.fil && !ks.includes(DOC.fil)) DOC.fil = '';
    const fi = h('input', {
        type: 'file',
        accept: 'application/pdf,image/*',
        multiple: '',
        style: 'display:none',
        on: {
          change: (e) => {
            const F = [...e.target.files];
            e.target.value = '';
            DOC.suma(F);
          },
        },
      }),
      zo = h(
        'button',
        {
          type: 'button',
          class: 'dro',
          on: {
            click: () => fi.click(),
            dragover: (e) => {
              e.preventDefault();
              zo.classList.add('cae');
            },
            dragleave: () => zo.classList.remove('cae'),
            drop: (e) => {
              e.preventDefault();
              DOC.suma([...e.dataTransfer.files]);
            },
          },
        },
        h('b', null, '+ Agregar documentos'),
        h('span', null, 'PDF o fotos, hasta 25 MB cada uno'),
      );
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Documentos del viaje'),
          h('p', { class: 'm' }, 'Pasajes, reservas, seguro y pasaporte a mano, también sin internet.'),
        ),
      ),
      h(
        'p',
        { class: 'avi1 bien' },
        'Quedan solo en este navegador: no se suben a internet, no van en el respaldo ni en los enlaces que compartes.',
      ),
      zo,
      fi,
      ...(DOC.mal && DOC.mal.length
        ? [h('div', { class: 'err', role: 'alert' }, ...DOC.mal.map((x) => HER.nt('p', x)))]
        : []),
      ks.length > 1
        ? h(
            'div',
            { class: 'chips', role: 'group', 'aria-label': 'Tipo' },
            ...[['', 'Todos'], ...ks.map((k) => [k, DOC.K[k][0]])].map(([k, t]) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  'aria-pressed': k === DOC.fil,
                  on: {
                    click: () => {
                      DOC.fil = k;
                      VIS.pinta();
                    },
                  },
                },
                t,
              ),
            ),
          )
        : '',
      h('div', { class: 'dog' }, ...L.filter((x) => !DOC.fil || x.k === DOC.fil).map((x) => DOC.carta(x))),
      h(
        'p',
        { class: 'nota2' },
        'Quien use este equipo podrá verlos. Guarda también tus originales: si borras los datos del navegador, se pierden.',
      ),
    );
    DOC.mal = null;
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarDOC() {
  {
    /* los documentos con día aparecen en Hoy */
    const hp = HOY.pinta;
    HOY.pinta = async function (b, q) {
      await hp.call(HOY, b, q);
      if (VIS.v !== 'hoy') return;
      const x = HER.dias(q)[HOY.k],
        k = HOY.k;
      if (!x || !x.f) return;
      let L;
      try {
        L = ((await DOC.todos()) as any).filter((d) => d.f === x.f);
      } catch (e) {
        return;
      }
      const z = b.querySelector('.hod');
      if (!L.length || !z || HOY.k !== k || z.querySelector('.hdo')) return;
      z.prepend(
        h('div', { class: 'box hdo' }, h('h3', null, 'Documentos de este día'), ...L.map((d) => DOC.carta(d, 1))),
      );
    };
  }
}
