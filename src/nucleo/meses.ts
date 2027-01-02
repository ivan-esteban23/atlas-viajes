import { D, PL } from './estado';

/* meses con el nombre completo en cualquier texto: «nov–mar» pasa a «noviembre a marzo» y «9 mar 2027» a «9 de marzo de 2027».
   «mar», «may» y «sept» sueltos solo cambian junto a un número u otro mes, para no tocar «frente al mar». */
export function MC(s) {
  if (typeof s !== 'string' || !/(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)/i.test(s)) return s;
  const N = {
      ene: 'enero',
      feb: 'febrero',
      mar: 'marzo',
      abr: 'abril',
      may: 'mayo',
      jun: 'junio',
      jul: 'julio',
      ago: 'agosto',
      sep: 'septiembre',
      oct: 'octubre',
      nov: 'noviembre',
      dic: 'diciembre',
    },
    A = '(?:ene|feb|mar|abr|may|jun|jul|ago|sept?|oct|nov|dic)',
    F = '(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|' + A.slice(3),
    L = '[A-Za-zÁÉÍÓÚÑáéíóúñü]';
  const R =
      (MC as any).R ||
      ((MC as any).R = new RegExp(
        '(^|[^A-Za-zÁÉÍÓÚÑáéíóúñü/%_.@])(' + A + ')(?!' + L + ')(\\.(?=\\s*(?:19|20)\\d\\d))?',
        'gi',
      )),
    antes =
      (MC as any).a ||
      ((MC as any).a = new RegExp(
        '(?:(?:^|[^\\d:.,$])\\d{1,2}[ -]|' +
          F +
          '\\.?(?: ?[–-] ?| y | a | o |, | e )|\\(|\\d{4}[–-]|(?:desde|hasta|entre|en|solo|fines|de|:) )$',
        'i',
      )),
    despues =
      (MC as any).d ||
      ((MC as any).d = new RegExp(
        '^(?: ?[–-] ?(?:' +
          F +
          '(?!' +
          L +
          ')|\\d{1,2}[ -]' +
          F +
          '|inicios|fines|mediados)|(?: y | a | o |, )(?:\\d{1,2} )?' +
          F +
          '(?!' +
          L +
          ')|[ -](?:19|20)\\d\\d(?![\\d:]))',
        'i',
      ));
  let sale = '',
    u = 0;
  R.lastIndex = 0;
  for (let m; (m = R.exec(s));) {
    const i = m.index + m[1].length,
      f = i + m[2].length + (m[3] ? 1 : 0),
      b = s.slice(0, i),
      d = s.slice(f),
      raro = /^(mar|may|sept)$/i.test(m[2]),
      may = /^[A-Z]/.test(m[2]);
    const solo = !b.trim() && !d.trim(),
      fuerte =
        despues.test(d) ||
        new RegExp('(?:(?:^|[^\\d:.,$°])\\d{1,2}[ -]|' + F + '\\.?(?: ?[–-] ?| y | a | o |, ))$', 'i').test(b);
    if (!(raro || may ? fuerte || (solo && !may) : true)) continue;
    let q = N[m[2].slice(0, 3).toLowerCase()];
    if (may) q = q[0].toUpperCase() + q.slice(1);
    let pre = s.slice(u, i);
    if (/(^|[^\d:.,$°])\d{1,2}[ -]$/.test(pre)) pre = pre.replace(/[ -]$/, ' de ');
    let k = f,
      post = '';
    if (/^[ -](19|20)\d\d(?![\d:])/.test(d)) {
      post = ' de ';
      k++;
    } else if (new RegExp('^ ?[–-] ?' + F + '(?!' + L + ')', 'i').test(d)) {
      post = ' a ';
      k += d.match(/^ ?[–-] ?/)[0].length;
    } else if (new RegExp('^ ?[–-] ?\\d{1,2}[ -]' + F, 'i').test(d)) {
      post = ' al ';
      k += d.match(/^ ?[–-] ?/)[0].length;
    }
    sale += pre + q + post;
    u = k;
    R.lastIndex = Math.max(k - 1, f - 1, i + 1);
  }
  return u ? sale + s.slice(u) : s;
}

/* lo mismo en textos con etiquetas: no toca atributos que usan los filtros ni enlaces */
export const MCH = (s) =>
  typeof s !== 'string'
    ? s
    : s.replace(/(<[^>]*>)|([^<]+)/g, (x, t, c) =>
        c ? MC(c) : t.replace(/(\s(?:title|aria-label)=")([^"]*)"/g, (y, a, v) => a + MC(v) + '"'),
      );

export const MES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

/* sin argumento usa el país abierto; el tercero son los meses marcados */
export function mejorEpoca(d?) {
  const t = { P: 0, V: 0, O: 0, I: 0 };
  (d ? d.places : PL).forEach((p) => {
    for (const k in t) t[k] += (p.est && p.est[k]) || 0;
  });
  const mx = Math.max(...Object.values(t)),
    ks = Object.keys(t).filter((k) => t[k] >= mx * 0.85),
    on = Array(12).fill(false),
    es = (d || D).est.filter((e) => ks.includes(e.k));
  if (!mx || ks.length === 4 || !es.length)
    return ['Todo el año', 'Sin una estación claramente mejor', Array(12).fill(true)];
  es.forEach((e) => {
    const [a, b] = e.m.split(' a ').map((x) => MES.indexOf(x));
    for (let i = a, n = 0; n < 12; i = (i + 1) % 12, n++) {
      on[i] = true;
      if (i === b) break;
    }
  });
  const out = [];
  for (let i = 0; i < 12; i++)
    if (on[i] && !on[(i + 11) % 12]) {
      let j = i;
      while (on[(j + 1) % 12] && (j + 1) % 12 !== i) j = (j + 1) % 12;
      out.push(i === j ? MES[i] : MES[i] + ' a ' + MES[j]);
    }
  const s = out.join(' y ');
  return [
    s[0].toUpperCase() + s.slice(1),
    es
      .map((e) => e.n.replace(/ en Chile/, '').toLowerCase())
      .join(' y ')
      .replace(/ y (?=.* y )/, ', ')
      .replace(/ y i/, ' e i')
      .replace(/^./, (x) => x.toUpperCase()),
    on,
  ];
}

/* explorar */
export const EN = { P: 'primavera', V: 'verano', O: 'otoño', I: 'invierno' };

export function epoca(p) {
  let k = Object.keys(EN).filter((x) => p.est[x] >= 3);
  if (!k.length) k = Object.keys(EN).filter((x) => p.est[x] >= 2);
  if (!k.length || k.length === 4) return 'Todo el año';
  const a = k.map((x) => EN[x]),
    z = a.pop();
  return 'Mejor en ' + (a.length ? a.join(', ') + (z[0] === 'i' ? ' e ' : ' y ') : '') + z;
}

/* cuándo */
export const mesesDe = (m) => {
  const [a, b] = m.split(' a ').map((x) => MES.indexOf(x)),
    o = [];
  if (a < 0) return o;
  for (let i = a, n = 0; n < 12; i = (i + 1) % 12, n++) {
    o.push(i);
    if (i === b || b == null || b < 0) break;
  }
  return o;
};
