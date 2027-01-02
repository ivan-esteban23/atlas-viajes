import { MAN } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { PLAN } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { AGE } from './agenda';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { RSV } from './reservas';
import { VIS } from './vistas';

/* ===== cinco funciones más: pegar una reserva, buscar en mi viaje, mover el viaje, luz para fotos y si algo sale mal ===== */

/* --- pegar una reserva: lee el texto de una confirmación en el mismo equipo y llena el formulario. El texto no se guarda ni se envía --- */
export const PEG: any = {
  M: {
    ene: 1,
    enero: 1,
    jan: 1,
    january: 1,
    feb: 2,
    febrero: 2,
    february: 2,
    mar: 3,
    marzo: 3,
    march: 3,
    abr: 4,
    abril: 4,
    apr: 4,
    april: 4,
    may: 5,
    mayo: 5,
    jun: 6,
    junio: 6,
    june: 6,
    jul: 7,
    julio: 7,
    july: 7,
    ago: 8,
    agosto: 8,
    aug: 8,
    august: 8,
    sep: 9,
    sept: 9,
    septiembre: 9,
    september: 9,
    setiembre: 9,
    oct: 10,
    octubre: 10,
    october: 10,
    nov: 11,
    noviembre: 11,
    november: 11,
    dic: 12,
    diciembre: 12,
    dec: 12,
    december: 12,
  },
  K: [
    [
      'hotel',
      /\b(hotel|hostal|hostel|alojamiento|apartamento|apartment|airbnb|check-?in|check-?out|noches?|nights?|habitacion|room|ryokan)\b|宿泊|酒店|入住|ホテル|호텔/g,
    ],
    [
      'vuelo',
      /\b(vuelo|flight|aerolinea|airline|airlines|embarque|boarding|aeropuerto|airport|pasajero|passenger|terminal|pnr)\b|航班|航空|フライト|항공/g,
    ],
    ['tren', /\b(tren|train|bus|rail|anden|platform|shinkansen|estacion|station|coach|ferry)\b|新幹線|火车|高铁|기차/g],
    [
      'auto',
      /\b(rental car|car rental|arriendo de auto|alquiler de coche|renta de auto|pick-?up|drop-?off|hertz|avis|europcar|sixt)\b/g,
    ],
    ['comida', /\b(restaurante|restaurant|mesa para|table for|comensales|guests at)\b/g],
    [
      'tour',
      /\b(tour|entrada|entradas|ticket|tickets|admission|museo|museum|excursion|actividad|activity|getyourguide|klook|viator)\b/g,
    ],
  ],
  /* todas las fechas del texto, con su lugar; sin año, la próxima que venga */
  fechas(t) {
    const o = [],
      hoy = HER.iso(new Date()),
      pon = (i, y, m, d, du?) => {
        m = +m;
        d = +d;
        if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return;
        const a = !y;
        y = y ? +y : new Date().getFullYear();
        if (y < 100) y += 2000;
        if (y < 2000 || y > 2100) return;
        const f = (z) => z + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        let s = f(y);
        if (a && s < hoy) s = f(y + 1);
        if (HER.esF(s) && HER.iso(HER.fecha(s)) === s && !o.some((x) => Math.abs(x.i - i) < 4))
          o.push({ i, f: s, du: du ? 1 : 0 });
      },
      me = Object.keys(PEG.M)
        .sort((a, b) => b.length - a.length)
        .join('|');
    for (const m of t.matchAll(/(\d{4})[-/.年]\s?(\d{1,2})[-/.月]\s?(\d{1,2})/g)) pon(m.index, m[1], m[2], m[3]);
    for (const m of t.matchAll(/(\d{4})년\s?(\d{1,2})월\s?(\d{1,2})일/g)) pon(m.index, m[1], m[2], m[3]);
    for (const m of t.matchAll(
      new RegExp(
        '\\b(\\d{1,2})(?:st|nd|rd|th|º)?[\\s.-]*(?:de\\s+)?(' +
          me +
          ')\\b\\.?(?:[\\s,.-]*(?:de\\s+|del\\s+)?(\\d{4}|\\d{2}(?![\\d:h]))\\b)?',
        'g',
      ),
    ))
      pon(m.index, m[3], PEG.M[m[2]], m[1]);
    for (const m of t.matchAll(
      new RegExp('\\b(' + me + ')\\b\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?!:)(?:,?\\s+(\\d{4})\\b)?', 'g'),
    ))
      pon(m.index, m[3], PEG.M[m[1]], m[2]);
    /* 03/04/2027 puede ser marzo o abril: se toma día/mes y se avisa */
    for (const m of t.matchAll(/(?<![\d/.-])(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?![\d/.-])/g)) {
      const a = +m[1],
        b = +m[2];
      b > 12 ? pon(m.index, m[3], a, b) : pon(m.index, m[3], b, a, a <= 12 && a !== b);
    }
    return o.sort((a, b) => a.i - b.i);
  },
  hora(t) {
    const m = /(?<![\d:.])(\d{1,2})[:h](\d{2})(?!\d)\s*(a\.?\s?m|p\.?\s?m)?/.exec(t);
    if (!m) return '';
    let H = +m[1];
    if (m[3]) {
      if (/^p/.test(m[3]) && H < 12) H += 12;
      if (/^a/.test(m[3]) && H === 12) H = 0;
    }
    const s = String(H).padStart(2, '0') + ':' + m[2];
    return AGE.RE.test(s) ? s : '';
  },
  lee(T, q) {
    T = String(T)
      .replace(/\r/g, '')
      .replace(/[\u00a0\u202f]/g, ' ')
      .slice(0, 30000);
    const t = norm(T.normalize('NFC')),
      L = T.split('\n')
        .map((x) => x.trim())
        .filter(Boolean),
      o = { k: 'otro', t: '', f: '', h: '', f2: '', cod: '', nota: '', c: '', du: 0, n: 0 };
    const P = PEG.K.map(([k, r]) => [k, (t.match(r) || []).length]).sort((a, b) => b[1] - a[1]);
    if (P[0][1]) o.k = P[0][0];
    const vu = [...T.matchAll(/\b([A-Z]{2}|[A-Z]\d|\d[A-Z])\s?-?(\d{1,4})\b/g)].find(
      (m) =>
        !/^(UTC|GMT|N\d|KM|KG|HR|AM|PM|DE|AL|EN|NO|OF|TO|ID)$/.test(m[1]) &&
        /(vuelo|flight|航班|便|항공편)[^\n]{0,30}$/i.test(T.slice(0, m.index).split('\n').slice(-2).join(' ') + ''),
    );
    if (vu && (P[0][0] === 'vuelo' || (P.find((x) => x[0] === 'vuelo') || [0, 0])[1])) o.k = 'vuelo';
    /* fechas: manda la palabra que está justo antes */
    const F = PEG.fechas(t),
      an = (x, r) => r.test(t.slice(Math.max(0, x.i - 46), x.i)),
      IN =
        /(check-?in|entrada|llegada|ingreso|arrival|desde|from|入住|チェックイン|체크인|pick-?up|retiro|salida|departure|depart)[^]{0,40}$/,
      OUT =
        /(check-?out|salida|hasta|until|退房|チェックアウト|체크아웃|devolucion|drop-?off|return|regreso|vuelta)[^]{0,40}$/;
    if (F.length) {
      let a, b;
      if (o.k === 'hotel' || o.k === 'auto') {
        a = F.find((x) =>
          an(x, /(check-?in|entrada|llegada|ingreso|arrival|desde|入住|チェックイン|체크인|pick-?up|retiro)[^]{0,40}$/),
        );
        b = F.find(
          (x) =>
            x !== a &&
            an(x, /(check-?out|salida|hasta|退房|チェックアウト|체크아웃|devolucion|drop-?off)[^]{0,40}$/) &&
            (!a || x.f >= a.f),
        );
      } else a = F.find((x) => an(x, /(salida|departure|depart|fecha|date|sale)[^]{0,40}$/));
      const V = F.filter((x) => x.f >= HER.iso(new Date()));
      a = a || V.find((x) => x !== b) || F[0];
      if (!b) {
        const z = F.filter((x) => x.f > a.f).sort((x, y) => (x.f < y.f ? -1 : 1))[0];
        if (z && (o.k === 'hotel' || o.k === 'auto' || an(z, /(regreso|vuelta|return)[^]{0,40}$/))) b = z;
      }
      o.f = a.f;
      if (b && b.f >= a.f) o.f2 = b.f;
      o.du = a.du || (b && b.du) ? 1 : 0;
      if (o.k !== 'hotel')
        o.h = PEG.hora(t.slice(a.i, a.i + 140)) || PEG.hora(t.slice(Math.max(0, a.i - 60), a.i)) || '';
    }
    /* código: después de su palabra, con algún número o todo en mayúsculas */
    for (const m of T.matchAll(
      /(?:c[oó]digo|localizador|confirmaci[oó]n|confirmation|booking|reserva(?:ci[oó]n)?|reservation|reference|referencia|PNR|record locator|予約番号|确认号|订单号|예약\s?번호)(?:[^\S\n]*(?:de|del|la|su|your|is|es|number|code|n[uú]mero|reserva|reservation|booking|confirmaci[oó]n|confirmation|reference|ref|id|no|pnr|n[º°])\b\.?|[^\S\n]*[()])*[\s:#.º°)-]*([A-Z0-9][A-Z0-9.-]{3,18}[A-Z0-9])\b/gi,
    ))
      if (
        m[1] === m[1].toUpperCase() &&
        (/\d/.test(m[1]) || /^[A-Z]{5,8}$/.test(m[1])) &&
        !/^\d{1,2}[-.]\d{1,2}[-.]\d{2,4}$|^\d{4}-\d\d-\d\d$/.test(m[1])
      ) {
        o.cod = m[1].slice(0, 40);
        break;
      }
    /* nombre */
    const li = (r) => {
      for (const l of L) {
        const m = r.exec(l);
        if (m) return m[1].trim().replace(/[\s.,;:!]+$/, '');
      }
      return '';
    };
    if (o.k === 'vuelo') {
      const r = /\b([A-Z]{3})\s*(?:-|–|→|>|to|a|➔)\s*([A-Z]{3})\b/.exec(T);
      o.t = [vu ? vu[1] + ' ' + vu[2] : '', r ? r[1] + ' → ' + r[2] : ''].filter(Boolean).join(' · ');
    }
    if (!o.t && o.k === 'hotel')
      o.t =
        li(
          /(?:reserva(?:ci[oó]n)? en|(?:stay|booking|reservation) at|tu estancia en|alojamiento:|hotel:|property:|propiedad:)\s+(.{3,80})/i,
        ) ||
        L.find(
          (l) =>
            /\b(hotel|hostal|hostel|ryokan|inn|resort|apartments?|suites?)\b/i.test(l) &&
            l.length < 70 &&
            !/[?@]|https?:|gracias|thank|confirm|reserva/i.test(l),
        ) ||
        '';
    if (!o.t)
      o.t = li(
        /(?:reserva(?:ci[oó]n)? (?:en|para)|(?:booking|reservation|tickets?|table) (?:at|for)|entradas? (?:para|a)|tour:|actividad:|activity:|restaurante?:)\s+(.{3,80})/i,
      );
    if (!o.t && L.length)
      o.t = (
        L.find(
          (l) => l.length > 3 && l.length < 70 && !/@|https?:|^\W*(hola|hello|hi|dear|estimad|gracias|thank)/i.test(l),
        ) || L[0]
      ).slice(0, 80);
    o.t = o.t
      .replace(/\s+(?:est[aá]|ha sido|has been|is|fue)\s+(?:confirmad|confirmed|reservad|booked).*$/i, '')
      .replace(/\s+/g, ' ')
      .slice(0, 80);
    /* total a pagar, solo como nota */
    const pr =
      /(?:total|precio|price|importe|amount|monto)[^\n\d]{0,30}((?:[A-Z]{3}|US\$|\$|€|£|¥|₩)\s?[\d.,]*\d|\d[\d.,]*\s?(?:[A-Z]{3}\b|€|£|¥|円|元))/i.exec(
        T,
      );
    if (pr) o.nota = 'Total: ' + pr[1].trim();
    const di = /(?:direcci[oó]n|address|住所|地址|주소)\s*[:：]\s*(.{5,120})/i.exec(T);
    if (di) o.nota = [di[1].trim(), o.nota].filter(Boolean).join(' · ').slice(0, 200);
    /* país: por su nombre, o por una ciudad de tu plan; si no, el del día de la reserva */
    const no = (s) => {
        s = norm(s);
        return (
          s.length > 3 && new RegExp('(^|[^a-z])' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(t)
        );
      },
      C = [...new Set([...q.C, ...MAN.map((m) => m.code)])];
    o.c =
      q.C.find((c) => [...new Set(q.D[c].places.map((p) => p.city.split(/[,/(]/)[0].trim()))].some(no)) ||
      C.find((c) => no(IDM.es[c] || '') || no(IDM.nom(c))) ||
      (HER.dias(q).find((x) => x.f && x.f === o.f) || {}).c ||
      '';
    o.n = [o.f, o.cod, o.t].filter(Boolean).length;
    return o;
  },
  async abre() {
    let q;
    try {
      q = await HER.datos();
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const a = h('textarea', {
        rows: '9',
        maxlength: '30000',
        'aria-label': 'Texto de la confirmación',
        placeholder: 'Pega aquí el texto completo del correo',
      }),
      er = h('div', { class: 'err', role: 'alert' }),
      d = HAL.dia(
        'Pegar una reserva',
        h(
          'form',
          {
            class: 'plf',
            on: {
              submit: (e) => {
                e.preventDefault();
                if (a.value.trim().length < 12) {
                  er.textContent = 'Pega el texto de tu confirmación.';
                  a.focus();
                  return;
                }
                const o = PEG.lee(a.value, q),
                  { du, n, ...F } = o;
                d.close();
                RSV.f = { ...F, f: F.f || (HER.esF(PLAN.ini) ? PLAN.ini : HER.iso(new Date())) };
                VIS.ver('reservas');
                PEG.av = !o.f
                  ? 'No encontramos la fecha: ponla tú antes de guardar.'
                  : du
                    ? 'Revisa la fecha: leímos primero el día y después el mes.'
                    : 'Revisa los datos antes de guardar.';
                PEG.muestra();
              },
            },
          },
          h(
            'p',
            { class: 'm' },
            'Copia el correo de tu hotel, vuelo o tour y pégalo. Sacamos la fecha, el código y el nombre.',
          ),
          a,
          er,
          h(
            'div',
            { class: 'links' },
            h('button', { class: 'btn', type: 'submit' }, 'Leer reserva'),
            navigator.clipboard && navigator.clipboard.readText
              ? HER.btn(
                  'Pegar',
                  async () => {
                    try {
                      a.value = (await navigator.clipboard.readText()).slice(0, 30000);
                    } catch (e) {
                      a.focus();
                      toast('Mantén presionado el cuadro y elige Pegar');
                    }
                  },
                  'ghost',
                )
              : null,
          ),
          h('p', { class: 'nota2' }, 'El texto se lee aquí mismo: no se envía ni se guarda.'),
        ),
      );
    a.focus();
  },
  async muestra() {
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 100));
      const e = $('rForm');
      if (e && VIS.v === 'reservas') {
        e.querySelector('h3').after(h('p', { class: 'avi1', role: 'status' }, PEG.av));
        HER.borde(e);
        return;
      }
    }
  },
};
