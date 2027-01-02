import { ACM9 } from '../animaciones/copiloto-10';
import { byCode } from '../datos/paises';
import { RNOM, contOf } from '../nucleo/apariencia';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { norm } from '../nucleo/texto';
import { R10 } from '../viaje/ayudas-ronda-10';
import { HER } from '../viaje/herramientas';
import { TRI } from '../viaje/varios-viajes';
import { DZ } from '../viaje/ventana';

/* 10. Mi colección */
export const MCL = {
  k: 'r10-coleccion',
  T: [
    ['ciudad', 'Ciudades'],
    ['isla', 'Islas'],
    ['montana', 'Montañas'],
    ['desierto', 'Desiertos'],
    ['playa', 'Playas'],
  ],
  async junta() {
    const V = R10.lee(MCL.k),
      E = HER.lee('diario'),
      vis = new Set(),
      lug: any = [],
      suma = (H) =>
        Object.keys(H).forEach((k) => {
          const [c, id] = k.split('|');
          if (byCode[c] && id) vis.add(c + '|' + id);
        }),
      tex = {};
    /* los días cumplidos de todos los viajes, no solo del abierto */
    suma(HER.lee('hechos'));
    TRI.lee().L.forEach((x) => {
      try {
        const H = x.d && x.d['atlas-hechos'];
        if (H) suma((HER.sano as any).hechos(JSON.parse(H)));
      } catch (e) {}
    });
    E.forEach((e) => {
      if (byCode[e.c]) tex[e.c] = (tex[e.c] || '') + ' ' + norm(e.t);
    });
    for (const c of new Set(
      [...vis, ...Object.keys(V.mas)].map((k) => (k as any).split('|')[0]).concat(Object.keys(tex)),
    )) {
      if (!byCode[c]) continue;
      const d = await R10.pais(c, 1);
      if (!d) {
        lug.falta = 1;
        continue;
      }
      d.places.forEach((p) => {
        const t = R10.tipo(p),
          id = c + '|' + p.id;
        if (!t || V.menos[id]) return;
        if (vis.has(id) || V.mas[id] || (tex[c] && (tex[c].includes(norm(p.n)) || tex[c].includes(norm(IDM.t(p.n))))))
          lug.push({ c, p, t, id });
      });
    }
    return lug;
  },
  async abre() {
    if (!(await DZ.mapa())) return;
    const out = h('div', { class: 'r5l' }),
      sellos = h('div', { class: 'r5sello' }),
      pin = async () => {
        const L: any = await MCL.junta(),
          V = R10.lee(MCL.k);
        const por = MCL.T.map(([k, n]) => [n, L.filter((x) => x.t === k)]);
        const cont = {};
        L.forEach((x) => {
          const r = contOf(byCode[x.c].reg);
          cont[r] = (cont[r] || 0) + 1;
        });
        sellos.replaceChildren(
          ...L.slice(0, 24).map((x) => h('div', null, h('b', null, x.p.n), h('small', null, IDM.nom(x.c)))),
        );
        ACM9.sello([...sellos.children]);
        out.replaceChildren(
          h(
            'p',
            { class: 'm' },
            HER.nt('span', String(L.length)),
            HER.nt('span', ' '),
            h('span', null, L.length === 1 ? 'lugar en tu colección.' : 'lugares en tu colección.'),
          ),
          ...por.map(([n, A]) => h('div', { class: 'r5e' }, h('b', null, n), HER.nt('span', String(A.length)))),
          L.falta ? h('p', { class: 'r5no' }, 'Faltó cargar algún país. Revisa tu conexión.') : '',
          L.length
            ? h(
                'div',
                { class: 'r5e' },
                h('b', null, 'Por continente'),
                ...Object.entries(cont).map(([k, n]) =>
                  h('small', null, h('span', null, RNOM[k] || k), HER.nt('span', ' · ' + n)),
                ),
              )
            : '',
          L.length > 24 ? h('p', { class: 'm' }, 'Arriba van los primeros 24 sellos; los totales cuentan todos.') : '',
          h(
            'p',
            { class: 'm' },
            'Sale de los días cumplidos y de los nombres que aparecen en el diario. Puedes corregir a mano.',
          ),
          h(
            'div',
            { class: 'links' },
            HER.btn('Marcar un lugar a mano', () => MCL.marca(pin), 'ghost sm'),
            Object.keys(V.mas).length || Object.keys(V.menos).length
              ? HER.btn(
                  'Borrar correcciones',
                  () => {
                    const A = JSON.stringify(V);
                    R10.gr(MCL.k, { mas: {}, menos: {} });
                    pin();
                    HER.deshacer('Correcciones borradas', () => {
                      R10.gr(MCL.k, JSON.parse(A));
                      pin();
                    });
                  },
                  'ghost sm',
                )
              : null,
          ),
        );
      };
    DZ.dia(
      'Mi colección',
      R10.caja(h('p', { class: 'm' }, 'Ciudades, islas, montañas, desiertos y playas que ya visitaste.'), sellos, out),
    ).classList.add('r5f5');
    pin();
  },
  async marca(pin) {
    let c = DZ.casa(),
      D_ = await R10.pais(c);
    if (!D_) return;
    const V = R10.lee(MCL.k),
      sel = h('select', { 'aria-label': 'Lugar' }),
      llena = () => {
        sel.replaceChildren(
          ...D_.places
            .filter((p) => R10.tipo(p))
            .sort((a, b) => IDM.t(a.n).localeCompare(IDM.t(b.n), IDM.loc))
            .map((p) => h('option', { value: p.id }, p.n)),
        );
      },
      pais = DZ.paises(c, async (v) => {
        const d = await R10.pais(v);
        if (!d) {
          pais.value = c;
          return;
        }
        if (pais.value !== v) return;
        c = v;
        D_ = d;
        llena();
      });
    llena();
    DZ.dia(
      'Corregir la colección',
      R10.caja(
        h('label', { class: 'field' }, 'País', pais),
        h('label', { class: 'field' }, 'Lugar', sel),
        h(
          'div',
          { class: 'links' },
          HER.btn('Ya estuve', () => {
            if (!sel.value) return;
            const id = c + '|' + sel.value;
            V.mas[id] = 1;
            delete V.menos[id];
            if (R10.gr(MCL.k, V)) toast('Anotado en tu colección');
            pin();
          }),
          HER.btn(
            'No estuve',
            () => {
              if (!sel.value) return;
              const id = c + '|' + sel.value;
              V.menos[id] = 1;
              delete V.mas[id];
              if (R10.gr(MCL.k, V)) toast('Fuera de tu colección');
              pin();
            },
            'ghost',
          ),
        ),
      ),
    );
  },
};
