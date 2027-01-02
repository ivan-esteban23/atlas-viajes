import { MAN, byCode } from '../datos/paises';
import { refreshPins } from '../mapas/mapa-pais';
import { store } from './almacen';
import { toast } from './aviso';
import { S } from './estado';
import { renderFav } from '../pantallas/mi-viaje';

export let toggleFav = function (id) {
  S.favs.has(id) ? S.favs.delete(id) : S.favs.add(id);
  store.set('favs-' + S.c, [...S.favs]);
  toast(S.favs.has(id) ? 'Guardado en Mi viaje' : 'Quitado de Mi viaje');
  refreshPins();
  if (S.tab === 'viaje') renderFav();
};

/* plan multipaís */
export const PLAN = Object.assign({ order: [], days: {}, pers: 2, imp: 10, fly: 0, notas: '' }, store.get('plan', {}));

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarPLAN() {
  if (typeof PLAN.notas !== 'string') PLAN.notas = '';
}

export const savePlan = () =>
  store.set('plan', {
    order: PLAN.order,
    days: PLAN.days,
    pers: PLAN.pers,
    imp: PLAN.imp,
    fly: PLAN.fly,
    it: PLAN.it,
    ini: PLAN.ini,
    notas: String(PLAN.notas || '').slice(0, 801),
  });

export const favsOf = (c) => (c === S.c ? [...S.favs] : store.get('favs-' + c, []));

export function planCodes() {
  MAN.forEach((m) => {
    if (favsOf(m.code).length && !PLAN.order.includes(m.code)) PLAN.order.push(m.code);
  });
  PLAN.order = PLAN.order.filter((c) => byCode[c]);
  return PLAN.order;
}

export let unfav = function (c, id) {
  const a = favsOf(c).filter((x) => x !== id);
  store.set('favs-' + c, a);
  if (c === S.c) {
    S.favs = new Set(a);
    refreshPins();
  }
};

export let dropCountry = function (c) {
  store.set('favs-' + c, []);
  if (c === S.c) {
    S.favs.clear();
    refreshPins();
  }
  PLAN.order = PLAN.order.filter((x) => x !== c);
  delete PLAN.days[c];
  if (PLAN.it) delete PLAN.it[c];
  savePlan();
};

export const markSet = () => new Set(MAN.map((m) => m.code).filter((c) => favsOf(c).length || PLAN.order.includes(c)));

export const ponerToggleFav = (v) => (toggleFav = v);

export const ponerUnfav = (v) => (unfav = v);

export const ponerDropCountry = (v) => (dropCountry = v);
