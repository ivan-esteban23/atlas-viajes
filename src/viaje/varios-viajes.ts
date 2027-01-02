import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { PLAN } from '../nucleo/plan';
import { ARM } from './armar-viaje';
import { R10 } from './ayudas-ronda-10';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { VJ } from './preparar';

/* ===== varios viajes: cada uno guarda su plan, lugares, horas, equipaje, trámites, gastos, reservas y ahorro ===== */
export const TRI = {
  K: ['plan', 'agenda', 'valija', 'tramites', 'gastos', 'reservas', 'ahorro', 'hechos'],
  es: (k) => k.startsWith('atlas-favs-') || TRI.K.includes(k.slice(6)),
  lee() {
    const v = HER.lee('viajes');
    if (!v.L.length) v.L = [{ id: 'v1', n: '', d: null }];
    if (!v.L.some((x) => x.id === v.act)) v.act = v.L[0].id;
    return v;
  },
  nom: (x) => {
    const n = x.n || IDM.t('Mi viaje');
    return IDM.l !== 'es' && / \(copia\)$/.test(n) ? n.replace(/ \(copia\)$/, '') + ' (copy)' : n;
  },
  copia: (x) => TRI.nom(x).slice(0, 32) + ' (copia)',
  aparte(de, a) {
    R10.VIA.forEach((k) => {
      const A: any = R10.todo(k);
      if (A.T[de]) {
        A.T[a] = JSON.parse(JSON.stringify(A.T[de]));
        HER.graba(k, A);
      }
    });
  },
  foto() {
    const o = {};
    VJ.claves()
      .filter(TRI.es)
      .forEach((k) => (o[k] = localStorage.getItem(k)));
    return o;
  },
  /* cambia de viaje: guarda el actual, pone el otro y vuelve a abrir la página. Si algo falla, queda como estaba */
  pasa(v, id) {
    const T = TRI.foto(),
      V0 = localStorage.getItem('atlas-viajes'),
      a = v.L.find((x) => x.id === v.act),
      b = v.L.find((x) => x.id === id),
      D_ = b.d || {};
    if (a) a.d = T;
    b.d = null;
    v.act = id;
    try {
      localStorage.setItem('atlas-viajes', JSON.stringify(v));
      Object.keys(T).forEach((k) => localStorage.removeItem(k));
      for (const k in D_) if (TRI.es(k)) localStorage.setItem(k, D_[k]);
      const pas = T['atlas-reservas'] && (HER.sano as any).reservas(JSON.parse(T['atlas-reservas'])).pas;
      if (pas) {
        const r = HER.lee('reservas');
        if (!r.pas) {
          r.pas = pas;
          localStorage.setItem('atlas-reservas', JSON.stringify(r));
        }
      }
    } catch (e) {
      VJ.claves()
        .filter(TRI.es)
        .forEach((k) => localStorage.removeItem(k));
      for (const k in T) localStorage.setItem(k, T[k]);
      V0 == null ? localStorage.removeItem('atlas-viajes') : localStorage.setItem('atlas-viajes', V0);
      toast('No se pudo cambiar de viaje. Todo quedó como estaba.');
      return false;
    }
    try {
      sessionStorage.setItem('atlas-ini', '1');
    } catch (e) {}
    store.set('viaje-vista', 'plan');
    location.hash = 'viaje';
    location.reload();
    return true;
  },
  sub(x, act) {
    let p = act ? PLAN : null;
    if (!act)
      try {
        p = JSON.parse((x.d || {})['atlas-plan'] || 'null');
      } catch (e) {}
    const C = (p && Array.isArray(p.order) ? p.order : []).filter((c) => byCode[c]);
    return h(
      'small',
      null,
      ...(C.length
        ? C.slice(0, 5)
            .flatMap((c, i) => [i ? ', ' : '', h('span', null, byCode[c].name)])
            .concat(C.length > 5 ? HER.nt('span', ' +' + (C.length - 5)) : [])
        : [h('span', null, 'Todavía sin países')]),
      p && HER.esF(p.ini)
        ? HER.nt('span', ' · ' + HER.largo(p.ini, { day: 'numeric', month: 'short', year: 'numeric' }))
        : null,
    );
  },
  abre() {
    const D_ = HAL.dia(
        'Mis viajes',
        h(
          'p',
          { class: 'm' },
          'Planea más de un viaje sin mezclarlos. Cada uno tiene su ruta, lugares guardados, reservas y gastos. El diario y los países visitados son los mismos para todos.',
        ),
        h('div', { id: 'trL' }),
      ),
      pin = () => {
        const v = TRI.lee();
        D_.querySelector('#trL').replaceChildren(
          h(
            'div',
            { class: 'trl' },
            ...v.L.map((x) => {
              const act = x.id === v.act;
              let ask = 0;
              return h(
                'div',
                { class: 'vjt' + (act ? ' abi' : '') },
                h(
                  'div',
                  null,
                  h('input', {
                    type: 'text',
                    maxlength: '40',
                    value: TRI.nom(x),
                    'aria-label': IDM.t('Nombre del viaje'),
                    'data-nt': true,
                    on: {
                      change: (e) => {
                        const w = TRI.lee();
                        w.L.find((y) => y.id === x.id).n = e.target.value.trim();
                        HER.graba('viajes', w);
                        TRI.barra();
                      },
                    },
                  }),
                  TRI.sub(x, act),
                ),
                act
                  ? h('span', { class: 'rot v' }, 'Abierto')
                  : HER.btn('Abrir este viaje', () => TRI.pasa(TRI.lee(), x.id), 'sm'),
                HER.btn(
                  'Duplicar',
                  () => {
                    const w = TRI.lee(),
                      id = 'v' + HER.id(),
                      src = x.id === w.act ? TRI.foto() : JSON.parse(JSON.stringify(x.d || {}));
                    w.L.push({ id, n: TRI.copia(x), d: src });
                    if (!HER.graba('viajes', w)) return;
                    TRI.aparte(x.id, id);
                    pin();
                    TRI.barra();
                    toast('Viaje duplicado');
                  },
                  'ghost sm',
                ),
                act
                  ? null
                  : h(
                      'button',
                      {
                        class: 'btn ghost sm',
                        type: 'button',
                        on: {
                          click: (e) => {
                            if (!ask) {
                              ask = 1;
                              const b = e.currentTarget;
                              b.textContent = '¿Seguro?';
                              setTimeout(() => {
                                ask = 0;
                                b.textContent = 'Borrar';
                              }, 3000);
                              return;
                            }
                            const w = TRI.lee(),
                              a = JSON.stringify(w);
                            w.L = w.L.filter((y) => y.id !== x.id);
                            HER.graba('viajes', w);
                            pin();
                            TRI.barra();
                            HER.deshacer('Viaje borrado', () => {
                              HER.graba('viajes', JSON.parse(a));
                              TRI.barra();
                              if (D_.isConnected) pin();
                            });
                          },
                        },
                      },
                      'Borrar',
                    ),
              );
            }),
          ),
          h(
            'form',
            {
              class: 'form triF',
              on: {
                submit: (e) => {
                  e.preventDefault();
                  const w = TRI.lee(),
                    t = nu.value.trim();
                  if (!t) {
                    nu.focus();
                    return;
                  }
                  const id = 'v' + HER.id(),
                    pers = Math.max(1, Math.min(20, Math.round(+pe.value) || 2)),
                    d = cp.checked
                      ? TRI.foto()
                      : {
                          'atlas-plan': JSON.stringify({
                            order: [],
                            days: {},
                            pers,
                            imp: 10,
                            fly: 0,
                            ini: HER.esF(fe.value) ? fe.value : '',
                            notas: no.value.trim().slice(0, 400),
                          }),
                        };
                  if (cp.checked) {
                    try {
                      const p = JSON.parse(d['atlas-plan'] || '{}');
                      p.pers = pers;
                      if (HER.esF(fe.value)) p.ini = fe.value;
                      if (no.value.trim()) p.notas = no.value.trim().slice(0, 400);
                      d['atlas-plan'] = JSON.stringify(p);
                    } catch (_) {}
                  }
                  w.L.push({ id, n: t.slice(0, 40), d });
                  if (cp.checked) TRI.aparte(w.act, id);
                  TRI.pasa(w, id);
                },
              },
            },
            h('label', { class: 'field' }, 'Nuevo viaje', nu),
            h('label', { class: 'field' }, 'Fecha de partida', fe),
            h('label', { class: 'field' }, 'Viajeros', pe),
            h('label', { class: 'field triN2' }, 'Notas del viaje', no),
            h('button', { class: 'btn', type: 'submit' }, 'Crear y abrir'),
          ),
          h('label', { class: 'trc' }, cp, h('span', null, 'Empezar con una copia del viaje abierto')),
        );
      },
      nu = h('input', {
        type: 'text',
        maxlength: '40',
        autocomplete: 'off',
        placeholder: 'Ej.: Sudeste asiático 2028',
      }),
      fe = h('input', { type: 'date' }),
      pe = h('input', { type: 'number', min: '1', max: '20', value: String(PLAN.pers || 2), inputmode: 'numeric' }),
      no = h('input', {
        type: 'text',
        maxlength: '400',
        autocomplete: 'off',
        placeholder: 'Ej.: viaje en familia, ritmo tranquilo',
      }),
      cp = h('input', { type: 'checkbox' });
    pin();
  },
  barra() {
    let e = $('trB');
    if (!e) {
      e = h('div', { class: 'trb', id: 'trB' });
      $('vw-plan').prepend(e);
    }
    const v = TRI.lee(),
      x = v.L.find((y) => y.id === v.act);
    e.replaceChildren(
      h('div', null, h('small', null, 'Viaje abierto'), HER.nt('b', TRI.nom(x))),
      h(
        'div',
        { class: 'links' },
        HER.btn('✨ Arma mi viaje', () => ARM.abre()),
        HER.btn(v.L.length > 1 ? 'Mis viajes (' + v.L.length + ')' : 'Mis viajes', TRI.abre, 'ghost'),
      ),
    );
  },
};
