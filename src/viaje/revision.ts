import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { store } from '../nucleo/almacen';
import { getG } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { IT } from '../pantallas/mi-viaje';
import { MNO } from './a-mano';
import { AGE } from './agenda';
import { BUS } from './buscar-reservar';
import { CLI } from './clima';
import { SAL } from './cuenta-regresiva';
import { DIP } from './dias-permitidos';
import { FER } from './feriados';
import { GAS } from './gastos';
import { GUI } from './guia-visas';
import { HER } from './herramientas';
import { PAG } from './pagos-y-plazos';
import { LLU } from './plan-lluvia';
import { VJ } from './preparar';
import { PRE } from './presupuesto';
import { RSV } from './reservas';
import { TRA } from './tramites';
import { TRS } from './traslados';
import { mas1 } from './utiles';
import { TRI } from './varios-viajes';
import { VIS } from './vistas';

/* --- revisión: compara el plan, las reservas, los feriados y el dinero, y dice qué falta o choca --- */
export const REV: any = {
  ome() {
    const v = store.get('revisa', {}),
      k = TRI.lee().act;
    return { v: v && typeof v === 'object' && !Array.isArray(v) ? v : {}, k };
  },
  fecha: (f) => HER.largo(f, { day: 'numeric', month: 'short' }).replace(/\./g, ''),
  fechas: (L) => L.slice(0, 5).map(REV.fecha).join(', ') + (L.length > 5 ? '…' : ''),
  async junta(q) {
    const Q = HER.dias(q),
      con = !!(Q[0] && Q[0].f),
      hoy = HER.iso(new Date()),
      fin = con ? Q[Q.length - 1].f : '',
      V = HER.lee('reservas'),
      R = V.L,
      o = [],
      D_ = (id, s, i, t, d, b, z?) => o.push({ id, s, i, t, d, b, z }),
      ok = (i, t) => o.push({ s: 'ok', i, t }),
      ir = (k, t) => [t, () => VIS.ver(k)],
      nt = (s) => HER.nt('span', s),
      G = await getG().catch(() => null);
    await Promise.all([FER.lee().catch(() => {}), TRS.lee().catch(() => {}), MNO.lee().catch(() => {})]);
    if (con) ok('📅', 'Fecha de partida puesta');
    else
      D_(
        'fecha',
        'mal',
        '📅',
        'Falta la fecha de partida',
        'Sin ella no se pueden revisar noches, feriados ni clima.',
        ir('calendario', 'Poner la fecha'),
      );
    /* vuelos y noches */
    if (con && TRS.J) {
      const K = HER.lee('traslados').k,
        T = (await TRS.tramos(q)).filter((t) => {
          const r = TRS.op(t.a, t.b),
            m = (K[t.k] || {}).m;
          return (r.O.some((y) => y.k === m) ? m : r.de) === 'avion' && t.f >= hoy;
        }),
        S_ = T.filter(
          (t) =>
            !R.some((r) => r.k === 'vuelo' && Math.abs((HER.fecha(r.f) as any) - (HER.fecha(t.f) as any)) <= 864e5),
        );
      if (S_.length)
        D_(
          'vuelos:' + S_.map((t) => t.f).join(),
          'mal',
          '✈️',
          'Vuelos sin anotar',
          nt(
            S_.slice(0, 4)
              .map((t) => BUS.ciu(BUS.aero(t.a).n) + ' → ' + BUS.ciu(BUS.aero(t.b).n))
              .join(' · ') + (S_.length > 4 ? '…' : ''),
          ),
          ir('buscar', 'Buscar vuelos'),
        );
      else if (T.length) ok('✈️', 'Tus vuelos están anotados');
    }
    if (con) {
      const N = (RSV.noches(V, q) || []).filter((x) => x.f >= hoy);
      if (N.length)
        D_(
          'noches:' + N.length + N[0].f,
          'mal',
          '🛏️',
          'Noches sin alojamiento',
          nt(REV.fechas(N.map((x) => x.f))),
          ir('buscar', 'Buscar alojamiento'),
        );
      else if (Q.length > 1 && fin >= hoy) ok('🛏️', 'Todas las noches tienen alojamiento');
      const H = R.filter((r) => r.k === 'hotel').map((r) => ({ ...r, z: r.f2 || mas1(r.f, 1) })),
        X = [];
      H.forEach((a, i) =>
        H.slice(i + 1).forEach((b) => {
          if (a.f < b.z && b.f < a.z) X.push([a, b]);
        }),
      );
      if (X.length)
        D_(
          'doble:' + X.map((x) => x[0].id + x[1].id).join(),
          'ojo',
          '🏨',
          'Dos alojamientos en la misma noche',
          nt(
            X.slice(0, 3)
              .map(([a, b]) => a.t + ' / ' + b.t + ' (' + REV.fecha(a.f > b.f ? a.f : b.f) + ')')
              .join(' · '),
          ),
          ir('reservas', 'Ver reservas'),
        );
      const F = R.filter((r) => r.f >= hoy && (r.f > mas1(fin, 1) || (r.f2 || r.f) < mas1(Q[0].f, -1)));
      if (F.length)
        D_(
          'fuera:' + F.map((r) => r.id + r.f).join(),
          'ojo',
          '🎫',
          'Reservas fuera de las fechas del viaje',
          nt(
            F.slice(0, 4)
              .map((r) => r.t + ' (' + REV.fecha(r.f) + ')')
              .join(' · '),
          ),
          ir('reservas', 'Ver reservas'),
        );
      const C = R.filter((r) => r.c && r.k !== 'vuelo' && r.f >= hoy && !F.includes(r)).filter((r) => {
        const c = Q.filter((x) => x.f >= mas1(r.f, -1) && x.f <= mas1(r.f, 1)).map((x) => x.c);
        return c.length && !c.includes(r.c);
      });
      if (C.length)
        D_(
          'pais:' + C.map((r) => r.id + r.f).join(),
          'ojo',
          '🧭',
          'Reservas en otro país que tu ruta',
          nt(
            C.slice(0, 4)
              .map((r) => r.t + ' · ' + IDM.nom(r.c) + ' (' + REV.fecha(r.f) + ')')
              .join(' · '),
          ),
          ir('reservas', 'Ver reservas'),
        );
    }
    /* los días */
    const futuro = (x) => !x.f || x.f >= hoy,
      PT = (x) =>
        (IT.dias(x.c, q.D[x.c])[x.j] || []).map((id) => q.D[x.c].places.find((p) => p.id === id)).filter(Boolean),
      dia = (x) => (x.f ? REV.fecha(x.f) : IDM.nom(x.c) + ' ' + (x.j + 1));
    const L6 = Q.filter(futuro).filter((x) => PT(x).length > 6);
    if (L6.length)
      D_(
        'carga:' + L6.map(dia).join(),
        'ojo',
        '🏃',
        'Días muy cargados',
        [nt(L6.slice(0, 5).map(dia).join(', ') + '. '), h('span', null, 'Tienen más de seis lugares.')],
        ir('plan', 'Organizar días'),
      );
    const LK = Q.filter(futuro)
      .map((x) => ({ x, k: IT.km(PT(x).filter((p) => p.lat != null && !p.approx)) }))
      .filter((y) => y.k > 120);
    if (LK.length)
      D_(
        'lejos:' + LK.map((y) => dia(y.x)).join(),
        'ojo',
        '📏',
        'Días con lugares muy lejos entre sí',
        nt(
          LK.slice(0, 4)
            .map((y) => dia(y.x) + ': ' + y.k.toLocaleString(IDM.loc) + ' km')
            .join(' · '),
        ),
        ir('plan', 'Organizar días'),
      );
    if (!L6.length && !LK.length && Q.some((x) => PT(x).length)) ok('🗺️', 'Tus días tienen un ritmo razonable');
    const LV = Q.filter(futuro).filter(
      (x) => !AGE.lista(x.c, q.D[x.c], x.j).length && !(x.f && RSV.dia(x.f).some((r) => r.k !== 'hotel')),
    );
    if (LV.length)
      D_(
        'libres:' + LV.length,
        'idea',
        '🌴',
        'Días sin planes propios',
        [
          nt(LV.slice(0, 5).map(dia).join(', ') + (LV.length > 5 ? '… ' : '. ')),
          h('span', null, 'Puede ser a propósito.'),
        ],
        ir('plan', 'Organizar días'),
      );
    const SU = q.C.map((c) => [c, IT.sueltos(c, q.D[c]).length]).filter((x) => x[1]);
    if (SU.length)
      D_(
        'sueltos:' + SU.map((x) => x.join('')).join(),
        'idea',
        '⭐',
        'Lugares guardados sin día',
        nt(SU.map(([c, n]) => IDM.nom(c) + ': ' + n).join(' · ')),
        ir('plan', 'Repartirlos'),
      );
    if (con && FER.J) {
      const E = Q.filter(futuro)
        .map((x) => ({ x, f: FER.dia(x.c, x.f) }))
        .filter((y) => y.f);
      if (E.length)
        D_(
          'feriados:' + E.map((y) => y.x.f).join(),
          'ojo',
          '🎌',
          'Feriados durante el viaje',
          [
            nt(
              E.slice(0, 4)
                .map((y) => REV.fecha(y.x.f) + ': ' + y.f.n)
                .join(' · ') + (E.length > 4 ? '… ' : '. '),
            ),
            h('span', null, 'Ese día pueden cerrar museos, bancos y tiendas.'),
          ],
          ir('calendario', 'Ver calendario'),
        );
      else ok('🎌', 'Sin feriados nacionales en tus fechas');
    }
    if (con && CLI.cerca(Q)) {
      const P = (CLI.mem || store.get('pronostico', null) || { P: {} }).P,
        LL = (await CLI.grupos(q)).flatMap((g) => {
          const y = P[CLI.k(g)];
          return y ? g.X.filter((x) => x.f >= hoy && LLU.hay(y.D[x.f])).map((x) => x.f) : [];
        });
      if (LL.length)
        D_(
          'lluvia:' + LL.join(),
          'ojo',
          '☔',
          'Se anuncia lluvia',
          nt(REV.fechas(LL)),
          ir('clima', 'Ver el plan de lluvia'),
        );
    }
    /* papeles */
    if (con && fin >= hoy) {
      const f = HER.fecha(fin),
        lim = HER.iso(new Date(f.getFullYear(), f.getMonth() + 6, f.getDate()));
      if (!V.pas)
        D_(
          'pas',
          'ojo',
          '🛂',
          'No sabemos cuándo vence tu pasaporte',
          'Muchos países piden que siga vigente 6 meses después de entrar.',
          ir('reservas', 'Anotar la fecha'),
        );
      else if (V.pas < lim)
        D_(
          'pas:' + V.pas,
          'mal',
          '🛂',
          V.pas < fin ? 'Tu pasaporte vence antes de volver' : 'Tu pasaporte vence pronto',
          'Muchos países piden que siga vigente 6 meses después de entrar.',
          ir('tramites', 'Ver trámites'),
        );
      else ok('🛂', 'Pasaporte vigente');
    }
    if (G) {
      const W = [[], [], [], []];
      q.C.forEach((c) => {
        const k = GUI.visa(c, G[c])[0];
        if (k >= 0) W[k].push(IDM.nom(c));
      });
      if (W[2].length)
        D_(
          'visa2:' + W[2].join(),
          'mal',
          '📄',
          'Visa antes de viajar',
          nt(W[2].join(', ')),
          ir('guia', 'Ver requisitos'),
        );
      if (W[1].length)
        D_(
          'visa1:' + W[1].join(),
          'ojo',
          '📄',
          'Permiso en línea o al llegar',
          nt(W[1].join(', ')),
          ir('guia', 'Ver requisitos'),
        );
      if (W[3].length)
        D_(
          'visa3:' + W[3].join(),
          'ojo',
          '📄',
          'Requisitos por confirmar',
          nt(W[3].join(', ')),
          ir('guia', 'Ver requisitos'),
        );
      if (q.C.length && !W[1].length && !W[2].length && !W[3].length) ok('📄', 'No necesitas visa');
    }
    if (con && fin >= hoy) {
      const W = HER.lee('tramites'),
        A = TRA.lista(W).filter((x) => !W.chk[x.id] && TRA.fe(x.n) < hoy);
      if (A.length)
        D_(
          'tram:' + A.map((x) => x.id).join(),
          'ojo',
          '⏰',
          'Trámites atrasados',
          [
            ...A.slice(0, 3).flatMap((x, i) => [i ? nt(' · ') : null, (x as any).mio ? nt(x.t) : h('span', null, x.t)]),
            A.length > 3 ? nt(' +' + (A.length - 3)) : null,
          ].filter(Boolean),
          ir('tramites', 'Ver trámites'),
        );
      else ok('⏰', 'Vas al día con los trámites');
    }
    PAG.rev(D_, ok, ir, nt);
    DIP.rev(q, D_, nt);
    const M = PRE.arma(q, HER.lee('gastos'));
    if (M.g > M.b && M.b)
      D_(
        'plata',
        'ojo',
        '💳',
        'Gastaste más de lo previsto',
        nt(GAS.fmt(M.g) + ' / ' + GAS.fmt(M.b)),
        ir('presupuesto', 'Ver presupuesto'),
      );
    else if (M.g) ok('💳', 'Dentro del presupuesto');
    if (con && !VJ.claude && fin >= hoy && SAL.dif(hoy, Q[0].f) <= 21) {
      const s = store.get('offline', null),
        C = (s && s.codes) || [],
        fa = q.C.filter((c) => !C.includes(c));
      if (fa.length)
        D_(
          'off:' + fa.join(),
          'ojo',
          '📶',
          'Países sin guardar para usar sin internet',
          nt(fa.map(IDM.nom).join(', ')),
          ir('plan', 'Ir a guardarlos'),
        );
      else ok('📶', 'Tus países se abren sin internet');
    }
    return { L: o, ya: con && fin < hoy };
  },
  async pinta(b, q) {
    if (!q.C.length) {
      b.replaceChildren(
        HER.vacio(
          'Revisa tu viaje antes de salir',
          'Agrega un país a tu plan y aquí verás qué falta y qué choca.',
          HER.btn('Ir al plan', () => VIS.ver('plan')),
        ),
      );
      return;
    }
    if (!b.childElementCount) b.replaceChildren(h('p', { class: 'm', role: 'status' }, 'Revisando tu viaje…'));
    const R = await REV.junta(q);
    if (VIS.v !== 'revision') return;
    const { v, k } = REV.ome(),
      X = new Set(Array.isArray(v[k]) ? v[k] : []),
      P = R.L.filter((x) => x.s !== 'ok'),
      A = P.filter((x) => !X.has(x.id)),
      O = P.filter((x) => X.has(x.id)),
      B = R.L.filter((x) => x.s === 'ok'),
      re = () => REV.pinta(b, q),
      pon = (S_) => {
        v[k] = [...S_].slice(-80);
        HER.graba('revisa', v);
        re();
      },
      an = ANI.anillo(),
      imp = A.filter((x) => x.s !== 'idea').length,
      tot = B.length + A.filter((x) => x.s !== 'idea').length,
      mal = A.filter((x) => x.s === 'mal').length;
    const fila = (x) =>
        h(
          'li',
          { class: 'rev ' + x.s },
          h('i', { 'aria-hidden': 'true' }, x.i),
          h('div', null, h('b', null, x.t), h('p', { class: 'm' }, ...(Array.isArray(x.d) ? x.d : [x.d]))),
          h(
            'div',
            { class: 'links' },
            HER.btn(x.b[0], x.b[1], x.s === 'mal' ? 'sm' : 'ghost sm'),
            h(
              'button',
              {
                class: 'qx',
                type: 'button',
                'aria-label': 'No avisar más de esto',
                title: 'No avisar más de esto',
                on: {
                  click: () => {
                    X.add(x.id);
                    pon(X);
                    HER.deshacer('Aviso quitado', () => {
                      X.delete(x.id);
                      pon(X);
                    });
                  },
                },
              },
              '✕',
            ),
          ),
        ),
      gr = (t, p, s) => {
        const L = A.filter((x) => x.s === s);
        return L.length
          ? h(
              'section',
              { class: 'box reg' },
              h('h3', null, t),
              h('p', { class: 'm' }, p),
              h('ul', { class: 'rel1' }, ...L.map(fila)),
            )
          : '';
      };
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Revisión del viaje'),
          h('p', { class: 'm' }, 'Compara tu ruta, reservas, papeles y dinero, y avisa lo que falta o choca.'),
        ),
      ),
      R.ya ? h('p', { class: 'avi1' }, 'Este viaje ya terminó.') : '',
      h(
        'div',
        { class: 'box tra0' },
        an.e,
        h(
          'div',
          null,
          h(
            'b',
            null,
            !imp
              ? 'Todo en orden'
              : mal
                ? mal === 1
                  ? '1 cosa importante por resolver'
                  : mal + ' cosas importantes por resolver'
                : imp === 1
                  ? '1 cosa para mirar'
                  : imp + ' cosas para mirar',
          ),
          h(
            'p',
            { class: 'm' },
            !imp ? 'Buen viaje.' : 'Resuélvelas con el botón de cada una. Si alguna no aplica, quítala con la cruz.',
          ),
        ),
      ),
      gr('Por resolver', 'Conviene hacerlo antes de salir.', 'mal'),
      gr('Para mirar', 'Puede estar bien así, pero conviene saberlo.', 'ojo'),
      gr('Ideas', 'Para aprovechar mejor el viaje.', 'idea'),
      B.length
        ? h(
            'section',
            { class: 'box reg' },
            h('h3', null, 'Ya está bien'),
            h(
              'ul',
              { class: 'rok' },
              ...B.map((x) => h('li', null, h('i', { 'aria-hidden': 'true' }, x.i), h('span', null, x.t))),
            ),
          )
        : '',
      O.length
        ? h(
            'div',
            { class: 'links' },
            HER.btn('Mostrar los avisos que quitaste', () => pon(new Set()), 'ghost sm'),
          )
        : '',
      h(
        'p',
        { class: 'nota2' },
        'Es una ayuda automática con lo que anotaste: no reemplaza revisar tus pasajes y los sitios oficiales.',
      ),
    );
    an.pon(tot ? B.length / tot : 1);
    if (!MOV.quieto() && !REV.v)
      b.querySelectorAll('.rev').forEach((e, i) =>
        e.animate(
          [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 360, delay: Math.min(i, 10) * 45, easing: MOV.curva, fill: 'backwards' },
        ),
      );
    REV.v = 1;
  },
};
