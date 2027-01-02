import { ACM3 } from '../animaciones/copiloto-3';
import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { kmd } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { MNO } from '../viaje/a-mano';
import { BUS } from '../viaje/buscar-reservar';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { TRS } from '../viaje/traslados';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* --- 5. Buscar un vuelo (AIR.json + Skyscanner + LATAM Sudamérica + Google Flights) --- */
export const BVU = {
  SA: new Set(['AR', 'BO', 'BR', 'CL', 'CO', 'EC', 'GF', 'GY', 'PE', 'PY', 'SR', 'UY', 'VE']),
  /* puertas de entrada: aeropuertos que reciben vuelos largos, antes que el segundo aeropuerto de la misma ciudad */
  HUB: new Set(
    'ICN PUS TPE BKK HKT FCO MXP VCE CDG NCE IAD JFK MIA ORD LAX SFO DFW IAH KUL CGK DPS CMB OTP SVO JNB CPT SYD MEL BNE PER EZE HND NRT KIX NGO CTS FUK PVG PEK PKX CAN LHR MAN GRU GIG YYZ YVR YUL IST BRU ARN OSL BCN MAD LIS AMS FRA MUC BER ZRH GVA VIE HEL CPH AMM DXB AUH KEF TFS AKL CHC DAR NBO CMN CAI DEL BOM BLR SGN HAN DAD LIM SCL MEX CUN ATH DUB SIN MNL'.split(
      ' ',
    ),
  ),
  J: null,
  lee: () =>
    BVU.J
      ? Promise.resolve(BVU.J)
      : fetch('data/AIR.json')
          .then((r) => {
            if (!r.ok) throw 0;
            return r.json();
          })
          .then((j) => (BVU.J = j)),
  cerca(lat, lng) {
    const L = BVU.J || [];
    if (!L.length || lat == null || lng == null) return [];
    const con = L.map((a) => ({ a, km: kmd([lat, lng], [a[1], a[2]]) }));
    const g = con.filter((x) => x.a[3] === 3 && x.km < 100).sort((x, y) => x.km - y.km);
    if (g.length) return g.slice(0, 8);
    const m = con.filter((x) => x.a[3] === 2 && x.km < 150).sort((x, y) => x.km - y.km);
    if (m.length) return m.slice(0, 8);
    return con
      .filter((x) => x.a[3] >= 2)
      .sort((x, y) => x.km - y.km)
      .slice(0, 8);
  },
  /* primero los cercanos a la ciudad del tramo (o a la capital); después, los demás grandes del país */
  porPais(c, p, otro) {
    const o = MNO.J && MNO.J[c],
      r = p && p.lat != null ? [p.lat, p.lng] : o && o.la != null ? [o.la, o.lo] : null,
      ya = new Set();
    let L = r ? BVU.cerca(r[0], r[1]) : [];
    if (otro && r) {
      const pr = L.some((x) => x.a[4] === c),
        hu = (x) => (BVU.HUB.has(x.a[0]) && (x.a[4] === c || !pr) ? 0 : 1),
        or = (x, y) => hu(x) - hu(y) || x.km - y.km;
      if (!L.length || L[0].a[3] !== 3 || !pr) {
        const M = (BVU.J || [])
          .filter((a) => a[3] === 3 && a[4] === c)
          .map((a) => ({ a, km: kmd(r, [a[1], a[2]]) }))
          .filter((x) => x.km < 500)
          .sort(or)
          .slice(0, 4);
        L = M.length ? [...M, ...L.filter((x) => !M.some((m) => m.a[0] === x.a[0]))] : L.slice().sort(or);
      } else L = L.slice().sort(or);
    }
    L.forEach((x) => ya.add(x.a[0]));
    const T = (BVU.J || []).filter((a) => a[4] === c && !ya.has(a[0])),
      G = T.filter((a) => a[3] === 3);
    return [
      ...L,
      ...(G.length ? G : T.filter((a) => a[3] === 2))
        .map((a) => ({ a, km: 0 }))
        .sort((x, y) => String(x.a[5]).localeCompare(y.a[5], IDM.loc)),
    ];
  },
  gf: (o, d, ida, vue, n) =>
    'https://www.google.com/travel/flights?q=' +
    encodeURIComponent(
      'Flights from ' +
        o +
        ' to ' +
        d +
        ' on ' +
        ida +
        (vue ? ' through ' + vue : ' one way') +
        (n > 1 ? ' ' + n + ' adults' : ''),
    ) +
    '&hl=' +
    BUS.HL[IDM.l] +
    '&curr=' +
    MON.c,
  sky(orig, dest, ida, vuelta, pers) {
    const f6 = (s) => s.slice(2, 4) + s.slice(5, 7) + s.slice(8, 10);
    const o = orig.toLowerCase(),
      d = dest.toLowerCase(),
      n = Math.max(1, Math.min(8, +pers || 1));
    const ruta = f6(ida) + (vuelta ? '/' + f6(vuelta) : '');
    const qs = '?adultsv2=' + n + '&cabinclass=economy&rtn=' + (vuelta ? 1 : 0);
    return IDM.l === 'en'
      ? 'https://www.skyscanner.net/transport/flights/' + o + '/' + d + '/' + ruta + '/' + qs
      : 'https://www.espanol.skyscanner.com/transporte/vuelos/' + o + '/' + d + '/' + ruta + '/' + qs;
  },
  latam(orig, dest, ida, vuelta, pers) {
    const o = orig.toUpperCase(),
      d = dest.toUpperCase(),
      n = Math.max(1, Math.min(8, +pers || 1));
    const trip = vuelta ? 'RT' : 'OW';
    return (
      'https://www.latamairlines.com/cl/es/ofertas-vuelos?origin=' +
      o +
      '&destination=' +
      d +
      '&outbound=' +
      ida +
      'T12%3A00%3A00.000Z&adt=' +
      n +
      '&chd=0&inf=0&trip=' +
      trip +
      (vuelta ? '&inbound=' + vuelta + 'T12%3A00%3A00.000Z' : '') +
      '&cabin=Economy&redemption=false&sort=RECOMMENDED'
    );
  },
  esSud(c1, c2) {
    return BVU.SA.has(c1) || BVU.SA.has(c2);
  },
  async abre(pre?) {
    try {
      await Promise.all([BVU.lee(), MNO.lee()]);
    } catch (e) {
      toast('No se pudo cargar la base de aeropuertos');
      return;
    }
    let cOrig = DZ.casa(),
      cDest = 'JP',
      pO = null,
      pD = null,
      fIda = HER.esF(PLAN.ini) && PLAN.ini >= FZ.hoy() ? PLAN.ini : mas1(FZ.hoy(), 14),
      fVue = '',
      pers = Math.max(1, Math.min(8, PLAN.pers || 1));
    try {
      const q = await HER.datos();
      if (q.C.length) {
        cDest = q.C[0];
        try {
          await TRS.lee();
          const T = await TRS.tramos(q),
            vu = T.filter((x) => TRS.op(x.a, x.b).O.some((o) => o.k === 'avion')),
            tr = vu.find((x) => !x.f || x.f >= FZ.hoy()) || vu[0];
          if (tr && !pre) {
            cOrig = tr.a.c;
            cDest = tr.b.c;
            pO = tr.a;
            pD = tr.b;
            if (HER.esF(tr.f) && tr.f >= FZ.hoy()) fIda = tr.f;
            /* ida y vuelta a un solo destino: la vuelta también queda puesta */
            const z = T[T.length - 1];
            if (q.C.length === 1 && tr === T[0] && z !== tr && z.b.casa && HER.esF(z.f) && z.f >= fIda) fVue = z.f;
          }
        } catch (e) {}
      }
    } catch (e) {}
    if (pre) {
      cOrig = pre.a.c;
      cDest = pre.b.c;
      pO = pre.a;
      pD = pre.b;
      if (HER.esF(pre.f) && pre.f >= FZ.hoy()) fIda = pre.f;
    }
    if (!MNO.J[cOrig]) cOrig = 'CL';
    if (!MNO.J[cDest]) cDest = 'JP';
    if (cOrig === cDest && !pO) cDest = cOrig === 'CL' ? 'JP' : 'CL';

    const selCO = DZ.paises(cOrig, (v) => {
        cOrig = v;
        pO = null;
        llenaAir(true);
      }),
      selCD = DZ.paises(cDest, (v) => {
        cDest = v;
        pD = null;
        llenaAir(false);
      });
    const selAO = h('select', {
        on: {
          change: () => {
            ponBadges('o');
            pintaLinks();
          },
        },
      }),
      selAD = h('select', {
        on: {
          change: () => {
            ponBadges('d');
            pintaLinks();
          },
        },
      });
    const bdgO = h('span', { class: 'r3-iata' }),
      bdgD = h('span', { class: 'r3-iata' });
    const inIda = h('input', {
      type: 'date',
      value: fIda,
      on: {
        change: () => {
          fIda = inIda.value;
          pintaLinks();
        },
      },
    });
    const inVue = h('input', {
      type: 'date',
      value: fVue || null,
      on: {
        change: () => {
          fVue = inVue.value;
          pintaLinks();
        },
      },
    });
    const inPer = h('input', {
      type: 'number',
      min: '1',
      max: '8',
      value: String(pers),
      on: {
        input: () => {
          pers = Math.max(1, Math.min(8, +inPer.value || 1));
          pintaLinks();
        },
      },
    });
    const err = h('div', { class: 'err', role: 'alert' }),
      links = h('div', { class: 'links', style: 'margin-top:12px' }),
      info = h('p', { class: 'r3-note' });

    const llena = (sel, c, p) => {
      const L = BVU.porPais(c, p, cOrig !== cDest);
      sel.replaceChildren(
        ...L.map(({ a, km }) =>
          h(
            'option',
            { value: a[0], 'data-c': a[4], 'data-n': a[5], 'data-nt': true },
            a[0] +
              ' · ' +
              a[5] +
              (a[4] !== c ? ', ' + (byCode[a[4]] ? IDM.nom(a[4]) : a[4]) : '') +
              (km ? ' (' + Math.round(km) + ' km)' : ''),
          ),
        ),
      );
    };
    const ponBadges = (quien?) => {
      const o = selAO.value || '—',
        d = selAD.value || '—';
      bdgO.textContent = o;
      bdgD.textContent = d;
      if (quien === 'o') ACM3.aeropuerto(bdgO, o);
      if (quien === 'd') ACM3.aeropuerto(bdgD, d);
    };
    const llenaAir = (esO) => {
      const oA = selAO.value,
        dA = selAD.value;
      llena(selAO, cOrig, pO);
      llena(selAD, cDest, pD);
      /* el otro lado conserva lo elegido */ if (esO) {
        if ([...selAD.options].some((x) => x.value === dA)) selAD.value = dA;
      } else if ([...selAO.options].some((x) => x.value === oA)) selAO.value = oA;
      ponBadges(esO ? 'o' : 'd');
      pintaLinks();
    };

    const pintaLinks = () => {
      err.textContent = '';
      links.replaceChildren();
      const hoy = FZ.hoy(),
        o = selAO.value,
        d = selAD.value;
      const optO = selAO.selectedOptions[0],
        optD = selAD.selectedOptions[0];
      const acO = optO ? optO.dataset.c : cOrig,
        acD = optD ? optD.dataset.c : cDest;
      info.textContent =
        acO !== cOrig || acD !== cDest
          ? 'Este destino no tiene un aeropuerto grande propio: te mostramos los más cercanos de países vecinos.'
          : 'Los kilómetros son la distancia en línea recta desde tu ciudad del plan o la capital.';
      if (o && o === d) {
        err.textContent = 'Elige dos aeropuertos distintos.';
        return;
      }
      if (!o || !d) {
        err.textContent = 'Elige aeropuerto de salida y llegada.';
        return;
      }
      if (!HER.esF(fIda)) {
        err.textContent = 'Elige una fecha de ida.';
        return;
      }
      if (fIda < hoy) {
        err.textContent = 'La fecha de ida ya pasó. Elige una fecha desde hoy.';
        return;
      }
      if (fVue && (!HER.esF(fVue) || fVue < fIda)) {
        err.textContent = 'La fecha de vuelta no puede ser anterior a la ida.';
        return;
      }
      const uSky = BVU.sky(o, d, fIda, fVue, pers);
      const uGf = BVU.gf(o, d, fIda, fVue, pers);
      links.append(h('a', { class: 'btn sm', href: uSky, target: '_blank', rel: 'noopener' }, 'Skyscanner'));
      if (BVU.esSud(cOrig, cDest) || BVU.esSud(acO, acD)) {
        links.append(
          h(
            'a',
            { class: 'btn sm', href: BVU.latam(o, d, fIda, fVue, pers), target: '_blank', rel: 'noopener' },
            'LATAM',
          ),
        );
      }
      links.append(h('a', { class: 'btn ghost sm', href: uGf, target: '_blank', rel: 'noopener' }, 'Google Flights'));
      links.append(
        HER.btn(
          'Copiar tramo',
          () => {
            const tx =
              o +
              ' → ' +
              d +
              ' · ' +
              fIda +
              (fVue ? ' / ' + fVue : '') +
              ' · ' +
              IDM.t(pers === 1 ? '1 persona' : pers + ' personas');
            if (navigator.clipboard)
              navigator.clipboard.writeText(tx).then(
                () => toast('Tramo copiado'),
                () => toast('No se pudo copiar'),
              );
          },
          'ghost sm',
        ),
      );
    };

    llena(selAO, cOrig, pO);
    llena(selAD, cDest, pD);
    ponBadges();
    pintaLinks();
    const body = h(
      'div',
      null,
      h(
        'div',
        { class: 'r3-row', style: 'justify-content:flex-start;margin-bottom:10px' },
        bdgO,
        HER.nt('span', '→'),
        bdgD,
      ),
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'field' }, 'País de salida', selCO),
        h('label', { class: 'field' }, 'Aeropuerto de salida', selAO),
        h('label', { class: 'field' }, 'País de destino', selCD),
        h('label', { class: 'field' }, 'Aeropuerto de llegada', selAD),
        h('label', { class: 'field' }, 'Ida', inIda),
        h('label', { class: 'field' }, 'Vuelta (opcional)', inVue),
        h('label', { class: 'field' }, 'Personas', inPer),
      ),
      info,
      err,
      links,
      h(
        'p',
        { class: 'r3-note' },
        'Cada botón abre el sitio con aeropuertos, fechas y personas ya puestos. Si alguno no los toma, usa Copiar tramo.',
      ),
    );
    DZ.dia('Buscar un vuelo', body);
  },
};
