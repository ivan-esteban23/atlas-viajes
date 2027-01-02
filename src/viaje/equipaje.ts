import { ANI } from '../animaciones/nuevas';
import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { getG } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MES, mesesDe } from '../nucleo/meses';
import { SCL } from '../nucleo/moneda';
import { favsOf } from '../nucleo/plan';
import { nCorto, norm } from '../nucleo/texto';
import { IT } from '../pantallas/mi-viaje';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { PES } from './peso-maleta';
import { TRI } from './varios-viajes';
import { VIS } from './vistas';

/* ===== equipaje: la lista sale del clima, los enchufes, los días y los lugares guardados ===== */
export const EQU: any = {
  G: ['Documentos', 'Ropa', 'Salud y aseo', 'Electrónica', 'Para tus lugares', 'Otros'],
  /* enchufe y voltaje de la casa de quien viaja, según el idioma */
  CASA: {
    CL: ['CL', 220],
    GB: ['G', 230],
    CN: ['ACI', 220],
    JP: ['A', 100],
    KR: ['CF', 220],
    TW: ['AB', 110],
    HK: ['G', 220],
  },
  temp(t) {
    t = t.replace(/−/g, '-');
    const o = [];
    for (const m of t.matchAll(/(-?\d+)\s*(?:–|-|a)\s*(-?\d+)\s*°C/g)) o.push(+m[1], +m[2]);
    if (!o.length) {
      const m = /(-?\d+)\s*°C/.exec(t);
      if (m) o.push(+m[1], +m[1] + 8);
    }
    return o.length ? [Math.min(...o), Math.max(...o)] : null;
  },
  clima(d, M) {
    const E = d.est.filter((e) => mesesDe(e.m).some((i) => M.includes(i))),
      T = E.map((e) => EQU.temp(e.j[1])).filter(Boolean),
      otras = d.est.map((e) => EQU.temp(e.j[1])).filter(Boolean),
      la = d.places.map((p) => p.lat).filter((x) => x != null),
      trop = la.length && Math.abs(la.reduce((a, b) => a + b, 0) / la.length) < 23.5;
    /* sin temperatura escrita para esa época: en el trópico, la del resto del año; si no, un rango amplio */
    const R = T.length ? T : trop ? (otras.length ? otras : [[24, 32]]) : otras.length ? otras : [[5, 25]],
      tx = E.map((e) => e.j[1])
        .join(' ')
        .toLowerCase()
        .replace(
          /(sin|pocas?|menos|antes de las|fin de(?: las)?|tras las?) lluvias?|monz[oó]n seco|(tras|antes) (el|del) monz[oó]n/g,
          '',
        );
    const lo = Math.min(...R.map((r) => r[0])),
      hi = Math.max(...R.map((r) => r[1]));
    return {
      E,
      lo,
      hi,
      lluvia: /lluvi|monz[oó]n|tif[oó]n|hurac|cicl[oó]n|tormenta/.test(tx),
      nieve: lo <= 5 && /niev|nevad|esqu[ií]/.test(tx),
    };
  },
  arma(q, V, G) {
    const C = q.C,
      n = C.reduce((a, c) => a + IT.n(c, q.D[c]), 0),
      Q = HER.dias(q),
      con = Q.length && Q[0].f,
      ma = V.mes == null ? new Date().getMonth() : V.mes,
      K = C.map((c) => {
        const M = con ? [...new Set(Q.filter((x) => x.c === c).map((x) => +x.f.slice(5, 7) - 1))] : [ma];
        return { c, M: M.length ? M : [ma], ...EQU.clima(q.D[c], M.length ? M : [ma]) };
      }),
      donde = (f) =>
        K.filter(f)
          .map((k) => IDM.nom(k.c))
          .join(', '),
      o = [],
      pon = (g, id, t, de?, ca?) => o.push({ g, id, t, de, ca }),
      si = (f, g, id, t, ca?) => {
        const w = donde(f);
        if (w) pon(g, id, t, { nt: w }, ca);
      };
    const D_ = 'Documentos',
      R = 'Ropa',
      A = 'Salud y aseo',
      E = 'Electrónica',
      L = 'Para tus lugares',
      r = Math.max(1, Math.min(7, n || 1));
    pon(D_, 'pasaporte', 'Pasaporte', 'Muchos países piden que siga vigente 6 meses después de entrar.');
    pon(
      D_,
      'visa',
      'Visas y permisos de entrada',
      'Revísalos en «Al llegar», dentro de Cuándo, y en la web oficial de cada país.',
    );
    pon(D_, 'seguro', 'Seguro de viaje', 'Guarda la póliza y el teléfono de emergencia.');
    pon(D_, 'reservas', 'Pasajes y reservas', 'En el teléfono y también sin internet.');
    pon(D_, 'tarjetas', 'Tarjetas y algo de efectivo');
    pon(D_, 'copias', 'Copia de tus documentos', 'En la nube o en papel, separada de los originales.');
    pon(R, 'poleras', 'Poleras', n > 7 ? 'Para una semana: calcula lavar en el camino.' : null, r);
    pon(R, 'interior', 'Ropa interior y calcetines', null, r + 1);
    pon(R, 'pantalones', 'Pantalones', null, Math.max(1, Math.ceil(r / 3)));
    pon(R, 'zapatillas', 'Zapatillas cómodas', 'Ya usadas, para caminar todo el día.');
    pon(R, 'pijama', 'Pijama');
    si((k) => k.lo <= 5, R, 'abrigo', 'Abrigo grueso');
    si((k) => k.lo <= 5, R, 'termica', 'Primera capa térmica', 2);
    si((k) => k.lo <= 5, R, 'gorro', 'Gorro, guantes y bufanda');
    si((k) => k.nieve, R, 'botas', 'Botas impermeables para nieve');
    si((k) => k.lo > 5 && k.lo <= 15, R, 'chaqueta', 'Chaqueta o polerón para la noche');
    si((k) => k.lluvia, R, 'lluvia', 'Impermeable o paraguas');
    si((k) => k.hi >= 26, R, 'livianas', 'Ropa liviana y de manga corta');
    si((k) => k.hi >= 26, R, 'sandalias', 'Sandalias');
    pon(A, 'aseo', 'Cepillo de dientes y aseo personal', 'En el bolso de mano, envases de hasta 100 ml.');
    pon(A, 'remedios', 'Tus remedios con receta', 'En el bolso de mano, en su envase original.');
    pon(A, 'botiquin', 'Botiquín básico');
    pon(A, 'vacunas', 'Vacunas al día', 'Revisa las que pide o recomienda cada país en «Al llegar», dentro de Cuándo.');
    si((k) => k.hi >= 22, A, 'solar', 'Protector solar');
    si(
      (k) => k.hi >= 26 && (k.lluvia || Math.abs((q.D[k.c].places.find((p) => p.lat != null) || { lat: 90 }).lat) < 25),
      A,
      'repelente',
      'Repelente de insectos',
    );
    si((k) => k.lo <= 5, A, 'labial', 'Bálsamo labial y crema para el frío');
    const casa = EQU.CASA[SCL.c] || EQU.CASA.CL,
      P = K.map(({ c }) => {
        const t = ((G[c] || {}).enchufe || {}).t || '',
          T = [...new Set([...t.matchAll(/[Tt]ipo ([A-Z](?:\/[A-Z])*)/g)].flatMap((m) => m[1].split('/')))],
          v = /(\d+)(?:–\d+)? V/.exec(t);
        return { c, T, v: v ? +v[1] : 0 };
      }),
      ens = (L) => L.map((p) => IDM.nom(p.c) + (p.T.length ? ' ' + p.T.join('/') : '')).join(', ');
    pon(E, 'cargador', 'Teléfono y cargador');
    pon(E, 'bateria', 'Batería externa', 'Va en el bolso de mano: no se permite en la maleta de bodega.');
    const ad = P.filter((p) => p.T.length && !p.T.some((x) => casa[0].includes(x)));
    if (ad.length) pon(E, 'adaptador', 'Adaptador de enchufe', { nt: ens(ad) });
    if (casa === EQU.CASA.CL) {
      const l = P.filter((p) => p.T.includes('C') && !p.T.includes('L'));
      if (l.length)
        pon(
          E,
          'adaptador3',
          'Adaptador para enchufes de tres patas',
          'El enchufe chileno de dos patas entra; el de tres (tipo L), no.',
        );
    }
    const sd = P.filter((p) => !p.T.length);
    if (sd.length) pon(E, 'adaptador0', 'Adaptador universal, por confirmar', { nt: ens(sd) });
    const vo = P.filter((p) => p.v && Math.abs(p.v - casa[1]) > 60);
    if (vo.length)
      pon(E, 'voltaje', 'Cargadores que digan 100–240 V', {
        nt: vo.map((p) => IDM.nom(p.c) + ' ' + p.v + ' V').join(', '),
      });
    pon(E, 'esim', 'eSIM o chip de datos');
    pon(E, 'audifonos', 'Audífonos');
    /* según las estrellas de cada país */
    const F = K.map((k) => ({
        ...k,
        p: favsOf(k.c)
          .map((id) => q.D[k.c].places.find((p) => p.id === id))
          .filter(Boolean),
      })),
      lug = (re, id, t) => {
        const x = F.flatMap((k) => k.p.filter((p) => re.test(p.cat) || re.test(p.g)));
        if (x.length)
          pon(L, id, t, {
            nt:
              x
                .slice(0, 3)
                .map((p) => nCorto(p.n, 30))
                .join(', ') + (x.length > 3 ? ' +' + (x.length - 3) : ''),
          });
      };
    lug(/Playa|Isla|Onsen|Termas|Parque marino/, 'bano', 'Traje de baño');
    lug(/Playa|Isla|Parque marino/, 'snorkel', 'Toalla liviana y máscara de snorkel');
    lug(/Montaña|Aventura|Parque nacional|Naturaleza/, 'trekking', 'Zapatos de trekking y mochila chica');
    lug(/Montaña|Parque nacional|Desierto|Naturaleza/, 'botella', 'Botella de agua reutilizable');
    lug(/Safari/, 'binoculares', 'Binoculares y ropa de colores neutros');
    (lug as any)(/Cultura|Castillo|Ruinas|Patrimonio/, 'templos', 'Ropa que cubra hombros y rodillas', 'para templos');
    pon('Otros', 'llaves', 'Candado y etiqueta para la maleta');
    pon('Otros', 'bolsa', 'Bolsa para la ropa sucia');
    return { o, K, con, ma };
  },
  /* lleva lo que agregaste y lo que quitaste a otro viaje, sin las marcas de listo */
  copia() {
    const v = TRI.lee(),
      O = v.L.filter((x) => x.id !== v.act),
      V = HER.lee('valija'),
      se = h(
        'select',
        null,
        ...O.map((x) => h('option', { value: x.id, 'data-nt': true }, TRI.nom(x))),
        h('option', { value: '' }, 'Un viaje nuevo'),
      );
    const d = HAL.dia(
      'Copiar esta lista a otro viaje',
      h(
        'p',
        { class: 'm' },
        'Se copian las cosas que agregaste y las que quitaste, sin marcar. Lo demás se arma solo según el destino de ese viaje.',
      ),
      h('label', { class: 'field' }, 'Viaje', se),
      h(
        'div',
        { class: 'links' },
        HER.btn('Copiar', () => {
          const w = TRI.lee();
          let x = w.L.find((y) => y.id === se.value);
          if (!x) {
            x = { id: 'v' + HER.id(), n: TRI.copia(w.L.find((y) => y.id === w.act)), d: {} };
            w.L.push(x);
          }
          x.d = x.d && typeof x.d === 'object' ? x.d : {};
          let a;
          try {
            a = HER.sano.valija(JSON.parse(x.d['atlas-valija'] || 'null'));
          } catch (e) {
            a = HER.sano.valija(null);
          }
          const ya = new Set(a.own.map((y) => y.g + '|' + norm(y.t)));
          a.own = a.own.concat(
            V.own.filter((y) => !ya.has(y.g + '|' + norm(y.t))).map((y) => ({ ...y, id: 'x' + HER.id() })),
          );
          a.off = { ...a.off, ...V.off };
          x.d['atlas-valija'] = JSON.stringify(a);
          if (!HER.graba('viajes', w)) return;
          d.close();
          TRI.barra();
          toast('Lista copiada');
        }),
        HER.btn('Ahora no', () => d.close(), 'ghost'),
      ),
    );
  },
  async pinta(b, q) {
    if (!q.C.length) {
      b.replaceChildren(
        HER.vacio(
          'Tu maleta espera destino',
          'Agrega un país a tu plan y la lista se arma sola, según el clima, los enchufes y los días.',
          HER.btn('Ir al plan', () => VIS.ver('plan')),
        ),
      );
      return;
    }
    const G = await getG();
    if (VIS.v !== 'equipaje') return;
    const V = HER.lee('valija'),
      { o, K, con, ma } = EQU.arma(q, V, G),
      T = o.filter((x) => !V.off[x.id]).concat(V.own.map((x) => ({ ...x, mio: 1 }))),
      gr = (m?) => {
        if (!HER.graba('valija', V)) return false;
        if (m) VIS.pinta();
        return true;
      },
      hech = h('b', null),
      bar = h('i'),
      cue = {},
      rot = () => {
        const n = T.filter((x) => V.chk[x.id]).length;
        hech.textContent = n === T.length ? 'Todo listo para salir' : n + ' de ' + T.length + ' cosas listas';
        bar.style.width = (n / (T.length || 1)) * 100 + '%';
        EQU.G.forEach((g) => {
          const L = T.filter((x) => x.g === g);
          if (cue[g]) cue[g].textContent = L.filter((x) => V.chk[x.id]).length + '/' + L.length;
        });
      };
    const fila = (x) =>
      h(
        'div',
        { class: 'eit' },
        h(
          'label',
          null,
          h('input', {
            type: 'checkbox',
            checked: V.chk[x.id] ? '' : null,
            on: {
              change: (e) => {
                const y = e.target.checked;
                y ? (V.chk[x.id] = 1) : delete V.chk[x.id];
                if (!gr()) {
                  e.target.checked = !y;
                  y ? delete V.chk[x.id] : (V.chk[x.id] = 1);
                }
                rot();
                if (y && T.every((z) => V.chk[z.id])) ANI.fiesta(hech);
              },
            },
          }),
          h(
            'span',
            null,
            x.mio ? HER.nt('b', x.t) : h('b', null, h('span', null, x.t), x.ca > 1 ? h('em', null, ' ×' + x.ca) : null),
            x.de ? h('small', x.de.nt ? { 'data-nt': true } : null, x.de.nt || x.de) : null,
          ),
        ),
        h(
          'button',
          {
            class: 'qx',
            type: 'button',
            'aria-label': 'Quitar de la lista',
            title: 'Quitar de la lista',
            on: {
              click: () => {
                const a = JSON.stringify(V);
                if (x.mio) V.own = V.own.filter((y) => y.id !== x.id);
                else V.off[x.id] = 1;
                delete V.chk[x.id];
                gr(1);
                HER.deshacer('Quitado del equipaje', () => {
                  HER.graba('valija', JSON.parse(a));
                  VIS.pinta();
                });
              },
            },
          },
          '✕',
        ),
      );
    const mes = h(
      'select',
      {
        on: {
          change: (e) => {
            V.mes = +e.target.value;
            gr(1);
          },
        },
      },
      ...MES.map((m, i) => h('option', { value: i }, m[0].toUpperCase() + m.slice(1))),
    );
    mes.value = ma;
    const tx = h('input', {
        type: 'text',
        maxlength: '80',
        placeholder: 'Ej.: cámara, regalo, libro',
        autocomplete: 'off',
      }),
      gs = h('select', null, ...EQU.G.map((g) => h('option', { value: g }, g)));
    gs.value = 'Otros';
    const ag = h(
      'form',
      {
        class: 'box',
        style: 'margin-top:20px',
        on: {
          submit: (e) => {
            e.preventDefault();
            const t = tx.value.trim();
            if (!t) {
              tx.focus();
              return;
            }
            V.own.push({ id: 'x' + HER.id(), g: gs.value, t });
            EQU.foco = 1;
            gr(1);
          },
        },
      },
      h('h3', null, 'Agregar algo tuyo'),
      h(
        'div',
        { class: 'fila2' },
        h('label', { class: 'field' }, 'Qué llevar', tx),
        h('label', { class: 'field' }, 'Grupo', gs),
        h('button', { class: 'btn', type: 'submit' }, 'Agregar'),
      ),
    );
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Lista de equipaje'),
          h(
            'p',
            { class: 'm' },
            con
              ? 'Según las fechas de tu calendario y los lugares que guardaste.'
              : 'Elige el mes, o pon la fecha de partida en Calendario para que cada país use el suyo.',
          ),
        ),
        con ? null : h('label', { class: 'field' }, 'Mes del viaje', mes),
      ),
      h(
        'div',
        { class: 'clis' },
        ...K.map((k) =>
          h(
            'div',
            { class: 'box' },
            h('h3', null, byCode[k.c].name),
            h('p', null, ...k.M.flatMap((m, i) => [i ? ', ' : '', h('span', null, MES[m])])),
            ...k.E.map((e) => h('p', { style: 'color:var(--ink);margin-top:6px' }, e.j[1])),
          ),
        ),
      ),
      h('div', { style: 'margin-bottom:22px' }, hech, h('div', { class: 'prog' }, bar)),
      PES.caja(T),
      h(
        'div',
        { class: 'egr' },
        ...EQU.G.map((g) => [g, T.filter((x) => x.g === g)])
          .filter((x) => x[1].length)
          .map(([g, L]) =>
            h(
              'div',
              { class: 'box' },
              h('h3', null, h('span', null, g), (cue[g as any] = h('small', { 'data-nt': true }))),
              ...(L as any).map(fila),
            ),
          ),
      ),
      ag,
      h(
        'div',
        { class: 'links' },
        HER.btn('Copiar esta lista a otro viaje', () => EQU.copia(), 'ghost sm'),
        HER.btn(
          'Desmarcar todo',
          () => {
            const a = JSON.stringify(V);
            V.chk = {};
            gr(1);
            HER.deshacer('Lista desmarcada', () => {
              HER.graba('valija', JSON.parse(a));
              VIS.pinta();
            });
          },
          'ghost sm',
        ),
        Object.keys(V.off).length
          ? HER.btn(
              'Recuperar lo que quitaste',
              () => {
                V.off = {};
                gr(1);
              },
              'ghost sm',
            )
          : null,
      ),
    );
    rot();
    if (EQU.foco) {
      EQU.foco = 0;
      tx.focus();
    }
  },
};
