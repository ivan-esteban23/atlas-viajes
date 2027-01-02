import { ACM3 } from '../animaciones/copiloto-3';
import { toast } from '../nucleo/aviso';
import { getData, openCountry } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { PLAN, favsOf, planCodes, savePlan } from '../nucleo/plan';
import { IT } from '../pantallas/mi-viaje';
import { HER } from '../viaje/herramientas';
import { VJ } from '../viaje/preparar';
import { DZ } from '../viaje/ventana';

/* --- 2. Tablero de ideas (4 columnas + atlas-prioridad por viaje) --- */
export const TBI = {
  c: null,
  dragId: '',
  movedKey: '',
  lee: () => (HER.sano as any).prioridad(VJ.leer('atlas-prioridad', {})),
  graba(V) {
    return HER.graba('prioridad', (HER.sano as any).prioridad(V));
  },
  setCol(c, d, id, col, diaJ, rep) {
    const prevP = JSON.stringify(TBI.lee()),
      prevIt = JSON.stringify(PLAN.it || {});
    const P = TBI.lee(),
      a0 = IT.dias(c, d),
      puesto = a0.some((x) => x.includes(id)),
      a = a0.map((x) => x.filter((y) => y !== id));
    P[c] = P[c] || {};
    if (col === 'dia') {
      if (!planCodes().includes(c) || !a.length) {
        toast('Agrega este país a tu plan para ponerle día.');
        rep();
        return;
      }
      a[a[diaJ] ? diaJ : 0].push(id);
      IT.guarda(c, a);
    } else {
      if (puesto) IT.guarda(c, a);
      if (col === 'imp' || col === 'opc') P[c][id] = col;
      else delete P[c][id];
    }
    IT.pinta();
    TBI.graba(P);
    TBI.movedKey = col + '|' + id;
    rep();
    HER.deshacer('Cambio en el tablero', () => {
      TBI.graba(JSON.parse(prevP));
      PLAN.it = JSON.parse(prevIt);
      savePlan();
      IT.pinta();
      TBI.movedKey = '';
      rep();
    });
  },
  async abre() {
    let q;
    try {
      q = await HER.datos();
    } catch (e) {
      toast('No se pudo cargar tu viaje');
      return;
    }
    const cs = q.C.length ? q.C : [S.c];
    if (!TBI.c || !cs.includes(TBI.c)) TBI.c = cs[0];
    const cont = h('div');
    const pinta = async () => {
      const c = TBI.c;
      let d = q.D[c];
      if (!d) d = await getData(c).catch(() => null);
      if (!d) {
        cont.replaceChildren(h('p', { class: 'm' }, 'No se pudieron cargar los lugares de este país.'));
        return;
      }
      const dias = IT.dias(c, d),
        enDia = new Map();
      dias.forEach((L, j) => L.forEach((id) => enDia.set(id, j)));
      const favs = favsOf(c)
        .map((id) => d.places.find((p) => p.id === id))
        .filter(Boolean);
      const P = TBI.lee()[c] || {};
      const cols = [
        ['sin', 'Sin decidir', favs.filter((p) => !enDia.has(p.id) && !P[p.id])],
        ['imp', 'Imprescindible', favs.filter((p) => !enDia.has(p.id) && P[p.id] === 'imp')],
        ['opc', 'Opcional', favs.filter((p) => !enDia.has(p.id) && P[p.id] === 'opc')],
        ['dia', 'Ya tiene día', favs.filter((p) => enDia.has(p.id))],
      ];
      const top = h(
        'div',
        { class: 'r3-top' },
        cs.length > 1
          ? h(
              'label',
              { class: 'field', style: 'margin:0' },
              'País',
              h(
                'select',
                {
                  on: {
                    change: (e) => {
                      TBI.c = e.target.value;
                      pinta();
                    },
                  },
                },
                ...cs.map((k) => h('option', { value: k, selected: k === c ? '' : null, 'data-nt': true }, IDM.nom(k))),
              ),
            )
          : HER.nt('b', IDM.nom(c)),
        h(
          'span',
          { class: 'r3-note', style: 'margin:0' },
          favs.length + ' ' + (favs.length === 1 ? 'lugar guardado' : 'lugares guardados'),
        ),
      );
      if (!favs.length) {
        cont.replaceChildren(
          top,
          HER.vacio(
            'Todavía no guardas lugares en este país',
            'Marca lugares con estrella en Explorar y ordénalos aquí por prioridad.',
            HER.btn('Explorar país', () => openCountry(c)),
          ),
        );
        return;
      }
      const grid = h('div', { class: 'tab-grid' });
      cols.forEach(([ck, nom, L]) => {
        const col = h('section', { class: 'tab-col', 'data-col': ck });
        col.addEventListener('dragover', (e) => {
          if (!TBI.dragId) return;
          e.preventDefault();
          if (!col.classList.contains('r3-over')) {
            col.classList.add('r3-over');
            ACM3.columna(col, TBI.dragId + '-' + ck);
          }
        });
        col.addEventListener('dragleave', () => col.classList.remove('r3-over'));
        col.addEventListener('drop', (e) => {
          e.preventDefault();
          col.classList.remove('r3-over');
          if (!TBI.dragId) return;
          const id = TBI.dragId;
          TBI.dragId = '';
          TBI.setCol(c, d, id, ck, 0, pinta);
        });
        col.append(h('h4', null, h('span', null, nom), HER.nt('small', String(L.length))));
        if (!L.length) col.append(h('p', { class: 'r3-note' }, 'Arrastra un lugar aquí o cámbialo desde su menú.'));
        L.forEach((p) => {
          const card = h('article', { class: 'tab-card', draggable: 'true', 'data-key': ck + '|' + p.id });
          card.addEventListener('dragstart', () => {
            TBI.dragId = p.id;
            ACM3.alzar(card, true);
          });
          card.addEventListener('dragend', () => {
            ACM3.alzar(card, false);
            TBI.dragId = '';
            grid.querySelectorAll('.r3-over').forEach((z) => z.classList.remove('r3-over'));
          });
          card.append(
            HER.nt('b', IDM.t(p.n)),
            HER.nt(
              'small',
              IDM.t(p.city) +
                (enDia.has(p.id)
                  ? ' · ' +
                    IDM.t('Día ' + (enDia.get(p.id) + 1)) +
                    (P[p.id] ? ' · ' + IDM.t(P[p.id] === 'imp' ? 'Imprescindible' : 'Opcional') : '')
                  : ''),
            ),
          );
          const selCol = h(
            'select',
            {
              'aria-label': 'Columna',
              on: { change: (e) => TBI.setCol(c, d, p.id, e.target.value, enDia.get(p.id) || 0, pinta) },
            },
            h('option', { value: 'sin', selected: ck === 'sin' ? '' : null }, 'Sin decidir'),
            h('option', { value: 'imp', selected: ck === 'imp' ? '' : null }, 'Imprescindible'),
            h('option', { value: 'opc', selected: ck === 'opc' ? '' : null }, 'Opcional'),
            h('option', { value: 'dia', selected: ck === 'dia' ? '' : null }, 'Ya tiene día'),
          );
          card.append(selCol);
          if (dias.length && planCodes().includes(c)) {
            const selDia = h(
              'select',
              {
                'aria-label': 'Asignar día',
                on: {
                  change: (e) => {
                    const v = e.target.value;
                    if (v !== '') TBI.setCol(c, d, p.id, 'dia', +v, pinta);
                  },
                },
              },
              h('option', { value: '' }, enDia.has(p.id) ? 'Cambiar día…' : 'Asignar día…'),
              ...dias.map((_, j) =>
                h('option', { value: j, selected: enDia.get(p.id) === j ? '' : null }, IDM.t('Día ' + (j + 1))),
              ),
            );
            card.append(selDia);
          }
          col.append(card);
        });
        grid.append(col);
      });
      cont.replaceChildren(top, grid);
      if (TBI.movedKey) {
        const mk = TBI.movedKey;
        TBI.movedKey = '';
        requestAnimationFrame(() => {
          const nd = grid.querySelector('[data-key="' + CSS.escape(mk) + '"]');
          if (nd) ACM3.posar(nd, mk);
        });
      }
    };
    await pinta();
    DZ.dia('Tablero de ideas', cont);
  },
};
