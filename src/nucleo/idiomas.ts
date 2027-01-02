import { MC } from './meses';

/* ===== idiomas: traduce lo que se ve y deja en español los valores que usa la lógica ===== */
export const IDM: any = (() => {
  const IDS = { es: ['Español', 'ES', 'es-CL', 'es'], en: ['English', 'EN', 'en-US', 'en'] },
    ORD = ['en'];
  const NOMS = {
    CZ: ['Czechia'],
    SK: ['Slovakia'],
    BA: ['Bosnia and Herzegovina'],
    MK: ['North Macedonia'],
    RS: ['Serbia'],
    CY: ['Cyprus'],
    LU: ['Luxembourg'],
    FO: ['Faroe Islands'],
    AM: ['Armenia'],
    XI: ['European Islands'],
    MN: ['Mongolia'],
    UZ: ['Uzbekistan'],
    JO: ['Jordan'],
    OM: ['Oman'],
    AE: ['United Arab Emirates'],
    LA: ['Laos'],
    TW: ['Taiwan'],
    IN: ['India'],
    NP: ['Nepal'],
    BT: ['Bhutan'],
    LK: ['Sri Lanka'],
    MV: ['Maldives'],
    MY: ['Malaysia'],
    KH: ['Cambodia'],
    JP: ['Japan'],
    CN: ['China'],
    KR: ['South Korea'],
    VN: ['Vietnam'],
    TH: ['Thailand'],
    PH: ['Philippines'],
    ID: ['Indonesia'],
    SG: ['Singapore'],
    DE: ['Germany'],
    FR: ['France'],
    ES: ['Spain'],
    IT: ['Italy'],
    PT: ['Portugal'],
    GR: ['Greece'],
    BE: ['Belgium'],
    AT: ['Austria'],
    CH: ['Switzerland'],
    NO: ['Norway'],
    FI: ['Finland'],
    DK: ['Denmark'],
    SE: ['Sweden'],
    IS: ['Iceland'],
    RO: ['Romania'],
    RU: ['Russia'],
    HU: ['Hungary'],
    LV: ['Latvia'],
    LI: ['Liechtenstein'],
    LT: ['Lithuania'],
    GB: ['United Kingdom'],
    NL: ['Netherlands'],
    IE: ['Ireland'],
    SC: ['Scotland'],
    WA: ['Wales'],
    TR: ['Türkiye'],
    PL: ['Poland'],
    HR: ['Croatia'],
    AL: ['Albania'],
    ME: ['Montenegro'],
    SI: ['Slovenia'],
    EE: ['Estonia'],
    BG: ['Bulgaria'],
    MT: ['Malta'],
    GE: ['Georgia'],
    US: ['United States'],
    CA: ['Canada'],
    MX: ['Mexico'],
    AU: ['Australia'],
    NZ: ['New Zealand'],
    FJ: ['Fiji'],
    PF: ['French Polynesia'],
    WS: ['Samoa'],
    VU: ['Vanuatu'],
    MA: ['Morocco'],
    EG: ['Egypt'],
    KE: ['Kenya'],
    TZ: ['Tanzania'],
    ZA: ['South Africa'],
    NA: ['Namibia'],
    BW: ['Botswana'],
    RW: ['Rwanda'],
    UG: ['Uganda'],
    ZM: ['Zambia'],
    ZW: ['Zimbabwe'],
    TN: ['Tunisia'],
    SY: ['Seychelles'],
    MG: ['Madagascar'],
    CV: ['Cape Verde'],
    RE: ['Réunion'],
    CK: ['Cook Islands'],
    FM: ['Micronesia'],
    KI: ['Kiribati'],
    MH: ['Marshall Islands'],
    NC: ['New Caledonia'],
    NU: ['Niue'],
    PG: ['Papua New Guinea'],
    PW: ['Palau'],
    SB: ['Solomon Islands'],
    TO: ['Tonga'],
    TV: ['Tuvalu'],
    XT: ['Tasmania'],
    MU: ['Mauritius'],
    GT: ['Guatemala'],
    BZ: ['Belize'],
    HN: ['Honduras'],
    SV: ['El Salvador'],
    NI: ['Nicaragua'],
    CR: ['Costa Rica'],
    PA: ['Panama'],
    LC: ['Saint Lucia'],
    DM: ['Dominica'],
    GD: ['Grenada'],
    AG: ['Antigua and Barbuda'],
    MQ: ['Martinique'],
    GP: ['Guadeloupe'],
    GL: ['Greenland'],
    DO: ['Dominican Republic'],
    CU: ['Cuba'],
    JM: ['Jamaica'],
    PR: ['Puerto Rico'],
    BS: ['Bahamas'],
    BB: ['Barbados'],
    AW: ['Aruba'],
    CW: ['Curaçao'],
    CL: ['Chile'],
    AR: ['Argentina'],
    BO: ['Bolivia'],
    PE: ['Peru'],
    EC: ['Ecuador'],
    CO: ['Colombia'],
    BR: ['Brazil'],
    UY: ['Uruguay'],
    PY: ['Paraguay'],
    HK: ['Hong Kong'],
    MO: ['Macau'],
    KZ: ['Kazakhstan'],
    KG: ['Kyrgyzstan'],
    TJ: ['Tajikistan'],
    AZ: ['Azerbaijan'],
    AD: ['Andorra'],
    MD: ['Moldova'],
    TC: ['Turks and Caicos Islands'],
    KY: ['Cayman Islands'],
    VC: ['Saint Vincent and the Grenadines'],
    KN: ['Saint Kitts and Nevis'],
    MC: ['Monaco'],
    SM: ['San Marino'],
    SZ: ['Eswatini'],
    MZ: ['Mozambique'],
  };
  const ALIAS = {
    US: 'USA America',
    GB: 'UK Britain England Inglaterra',
    AE: 'UAE Dubai',
    KR: 'Korea',
    NL: 'Holland Holanda',
    CZ: 'Czech Republic Republica Checa',
    TR: 'Turkey',
    JP: 'Nippon',
  };
  const AV = {
    en: 'The descriptions for this country are still in Spanish. Asia, Europe and the Americas are already in English.',
  };
  /* continentes con los textos traducidos (data/D-<continente>-<idioma>.json) */
  const CONT = {
      asia: 'MN UZ JO OM AE LA TW IN NP BT LK MV MY KH JP CN KR VN TH PH ID SG HK MO KZ KG TJ',
      europa:
        'CZ SK BA MK RS CY LU FO AM XI DE FR ES IT PT GR BE AT CH NO FI DK SE IS RO RU HU LV LI LT GB NL IE SC WA TR PL HR AL ME SI EE BG MT GE AZ AD MD MC SM',
      america:
        'US CA MX GL GT BZ HN SV NI CR PA LC DM GD AG MQ GP DO CU JM PR BS BB AW CW CL AR BO PE EC CO BR UY PY TC KY VC KN',
      resto:
        'AU NZ FJ PF WS VU MA EG KE TZ ZA NA BW RW UG ZM ZW TN SY MG CV RE CK FM KI MH NC NU PG PW SB TO TV XT MU SZ MZ',
    },
    CD = {};
  for (const k in CONT) CONT[k].split(' ').forEach((c) => (CD[c] = k));
  /* países del hemisferio norte cuyas estaciones se nombran en español como en Chile: en los otros idiomas van por su nombre local */
  const NORTE = new Set(
      'MA EG TN CV GL GT BZ HN SV NI CR PA LC DM GD AG MQ GP DO CU JM PR BS BB AW CW MN UZ LA TW IN NP BT LK MV MY KH JO OM AE FM MH PW HK MO KZ KG TJ TC KY VC KN'.split(
        ' ',
      ),
    ),
    OP = { primavera: 'otoño', verano: 'invierno', otoño: 'primavera', invierno: 'verano' };
  const lee = (k) => {
      try {
        return JSON.parse(localStorage.getItem('atlas-' + k));
      } catch (e) {
        return null;
      }
    },
    pone = (k, v) => {
      try {
        localStorage.setItem('atlas-' + k, JSON.stringify(v));
      } catch (e) {}
    };
  const root = document.documentElement,
    X = new Map(),
    I: any = { l: 'es', casa: '', loc: 'es-CL', NOMS };
  let P = [],
    G = [],
    byN = {},
    memo = new Map(),
    ob = null,
    act = null,
    inv = false,
    enR = false,
    memoR = new Map();
  const KR = new Map();
  const usa = new Set(),
    puesto = new Set(),
    PR = {};
  const MES = [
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
    ],
    ME = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
  const EST = { primavera: 0, verano: 1, otoño: 2, invierno: 3 },
    EN = [['spring', 'summer', 'autumn', 'winter']];
  const m1 = '(?:' + MES.join('|') + ')',
    mr = m1 + '(?: a ' + m1 + ')?',
    RM = new RegExp('^' + mr + '(?:(?: y |, )' + mr + ')*$', 'i'),
    e1 = '(?:primavera|verano|otoño|invierno)',
    RE = new RegExp('^(Mejor en )?(' + e1 + '(?:(?:, | y | e )' + e1 + ')*)(\\.?)$', 'i');
  const RS = /^(?:primavera|verano|otoño|invierno)(?: en Chile)?$/i,
    volt = (s) =>
      s.replace(/ en Chile/, '').replace(/primavera|verano|otoño|invierno/gi, (x) => {
        const y = OP[x.toLowerCase()];
        return x[0] < 'a' ? y[0].toUpperCase() + y.slice(1) : y;
      }),
    PAIS = '#hero,#s-explorar,#s-ruta,#s-comer,#s-dormir,#s-cuando,#s-costos,#sheet';
  const ix = () => 0;
  /* 3.030 pasa a 3,030 y 8,6 a 8.6 */
  const num = (s) =>
    /^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, ',') : /^\d+,\d{1,2}$/.test(s) ? s.replace(',', '.') : s;
  const une = (a, en) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + en + ' ' + a[a.length - 1]);
  function meses(s) {
    return une(
      s.split(/ y |, /).map((r) =>
        r
          .split(' a ')
          .map((x) => ME[MES.indexOf(x.toLowerCase())])
          .join(' to '),
      ),
      'and',
    );
  }
  function estac(s, m) {
    const a = m[2]
      .toLowerCase()
      .split(/, | y | e /)
      .map((x) => EN[ix()][EST[x]]);
    let t = une(a, 'and');
    if (m[1]) t = 'Best in ' + t;
    else if (/^[A-ZÁÉÍÓÚ]/.test(s)) t = t[0].toUpperCase() + t.slice(1);
    return t + (m[3] ? '.' : '');
  }
  const millon = (n) => parseFloat(n.replace(/\./g, '').replace(',', '.')) + ' million';
  const pais = (n) => (byN[n] ? NOMS[byN[n]][ix()] : null);
  const cabe = (sel, e, at) => !sel || (sel === 'attr' ? !!at : !!(e && e.closest && e.closest(sel)));
  function parte(x) {
    const r = trad(x);
    if (r != null) return r;
    if (x.includes(', ')) {
      /* «descripción con comas, ciudad»: primero el corte más a la derecha en que se conocen las dos partes */
      for (let i = x.lastIndexOf(', '); i > 0; i = x.lastIndexOf(', ', i - 1)) {
        const p = trad(x.slice(0, i)),
          q = trad(x.slice(i + 2));
        if (p != null && q != null) return p + ', ' + q;
      }
      const q = x.split(', '),
        a = [];
      let hay = false;
      for (let i = 0; i < q.length;) {
        let j = Math.min(q.length, i + 4),
          t = null;
        for (; j > i + 1; j--) {
          const k = q.slice(i, j).join(', ');
          if (X.has(k)) {
            t = X.get(k);
            break;
          }
        }
        if (t == null) {
          j = i + 1;
          t = trad(q[i]);
        }
        if (t != null) hay = true;
        a.push(t ?? q[i]);
        i = j;
      }
      if (hay) return a.join(', ');
    }
    return x;
  }
  function trad(s, e?, at?) {
    let k = s.replace(/\u00a0/g, ' ');
    /* textos propios de Rankings y la Antártida: solo valen ahí */
    if (enR) {
      if (KR.has(k)) return KR.get(k);
      if (memoR.has(k)) return memoR.get(k);
      let z;
      if (/^\$\d[\d.]*$/.test(k)) return 'CLP ' + num(k.slice(1));
      if ((z = /^([^\s(]{0,3}\d[\d.,]*) \(≈ \$[\d.]+\)$/.exec(k))) return z[1].replace(/[\d.,]+/, num);
      if (/^\d[\d.,]* a \d[\d.,]*( \(\w\)[;,]? \d[\d.,]* a \d[\d.,]* \(\w\))?$/.test(k))
        return k.replace(/ a /g, ' to ').replace(/\d[\d.,]*\d/g, num);
    }
    if (inv && (RS.test(k) || RE.test(k))) k = volt(k);
    const ka = act + ':' + k;
    if (X.has(ka)) return X.get(ka);
    if (e && X.has(k)) for (const g of G) if (g[0] === k && g[2] === '.r10t' && cabe(g[2], e, at)) return g[1];
    if (X.has(k)) return X.get(k);
    for (const g of G) if (g[0] === k && cabe(g[2], e, at)) return g[1];
    if (/^\d[\d.,]*$/.test(k)) {
      const n = num(k);
      return n === k ? null : n;
    }
    if (!e && !inv && !enR && memo.has(k)) return memo.get(k);
    let r = null,
      m;
    if (RM.test(k)) r = meses(k);
    else if ((m = RE.exec(k))) r = estac(k, m);
    else if ((m = /^(\d[\d.,]*) millones$/.exec(k))) r = millon(m[1]);
    else
      for (const p of P) {
        if (!k.includes(p.lit) || !cabe(p.sel, e, at) || !(m = p.re.exec(k))) continue;
        let mal = false;
        const v = p.tok.map((t, i) => {
          const x = m[i + 1];
          if (t === 'n') return num(x);
          if (t === 'N') {
            const q = pais(x);
            if (q == null) mal = true;
            return q;
          }
          return t === 't' ? parte(x) : x;
        });
        if (mal) continue;
        r = p.out.replace(/\{(\d)\}/g, (y, i) => v[i]);
        break;
      }
    if (r == null && k.includes(' · ')) {
      const a = k.split(' · '),
        b = a.map((x) => x && trad(x.trim()));
      if (b.some((x) => x)) r = a.map((x, i) => b[i] || x).join(' · ');
    }
    if (enR) {
      if (memoR.size > 20000) memoR.clear();
      memoR.set(k, r);
    } else if (!e && !inv) {
      if (memo.size > 9000) memo.clear();
      memo.set(k, r);
    }
    return r;
  }
  /* solo textos que están tal cual en el diccionario */
  I.x = (s) => (I.l === 'es' ? '' : X.get(s) || '');
  /* nombre de la estación en un país dado */
  I.est = (s, c) => {
    if (I.l === 'es') return s;
    const a = inv;
    inv = NORTE.has(c);
    const r = trad(s);
    inv = a;
    return r || s;
  };
  I.norte = (c) => NORTE.has(c);
  I.t = (s) => {
    if (I.l === 'es' || !s) return s;
    const r = trad(String(s));
    return r == null ? s : r;
  };
  I.nom = (c) => (I.l === 'es' || !NOMS[c] ? I.es[c] || c : NOMS[c][ix()]);
  I.es = {};
  I.nb = (c) => (I.es[c] || c) + ' ' + (NOMS[c] || []).join(' ') + ' ' + (ALIAS[c] || '');
  /* nombres en español e inglés de los países que aparecen en un texto */
  I.nbs = (t) =>
    Object.keys(I.es)
      .filter((c) => t.includes(I.es[c]))
      .map(I.nb)
      .join(' ');
  I.ord = (a, b) => I.nom(a.code).localeCompare(I.nom(b.code), IDS[I.l][3]);
  I.largo = (s) => [...s].length;
  I.junta = (a) => a.map(I.t).join(' ');
  I.sep = () => ' ';
  I.corta = (t) => t.split(' ');
  I.titulo = (c) => I.t('Atlas de Viajes') + ' · ' + I.nom(c);

  /* lo que se muestra: textos y atributos, con el original guardado para poder volver */
  const NO = 'script,style,#printDoc,#hP,#hNat,.idb,.idav,[data-nt]',
    AT = ['aria-label', 'title', 'placeholder', 'alt'],
    TX = new WeakMap(),
    AX = new WeakMap();
  function texto(n) {
    const v = n.nodeValue,
      o = TX.get(n);
    if (o && v === o.o) return;
    const p = n.parentElement;
    if (!p || !/\S/.test(v) || p.closest(NO)) return;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(v);
    enR = !!p.closest('.rk');
    inv = !enR && NORTE.has(act) && !!p.closest(PAIS);
    const r = trad(m[2], p);
    inv = enR = false;
    if (r == null || r === m[2]) {
      o && TX.delete(n);
      return;
    }
    const s = m[1] + r + m[3];
    TX.set(n, { s: v, o: s });
    n.nodeValue = s;
  }
  function atrib(e, a) {
    const v = e.getAttribute(a);
    if (!v) return;
    const g = AX.get(e) || {},
      o = g[a];
    if (o && v === o.o) return;
    if (e.closest(NO)) return;
    enR = !!e.closest('.rk');
    inv = !enR && NORTE.has(act) && !!e.closest(PAIS);
    const r = trad(v, e, 1);
    inv = enR = false;
    if (r == null || r === v) return;
    g[a] = { s: v, o: r };
    AX.set(e, g);
    e.setAttribute(a, r);
  }
  function baja(n) {
    if (n.nodeType === 3) return texto(n);
    if (n.nodeType !== 1) return;
    const w = document.createTreeWalker(n, 5);
    let x = n;
    do {
      if (x.nodeType === 3) texto(x);
      else for (const a of AT) if (x.hasAttribute(a)) atrib(x, a);
    } while ((x = w.nextNode()));
  }
  function vuelve() {
    const w = document.createTreeWalker(document.body, 5);
    let x;
    while ((x = w.nextNode())) {
      if (x.nodeType === 3) {
        const o = TX.get(x);
        if (o && x.nodeValue === o.o) x.nodeValue = o.s;
        TX.delete(x);
      } else {
        const g = AX.get(x);
        if (g) {
          for (const a in g) if (x.getAttribute(a) === g[a].o) x.setAttribute(a, g[a].s);
          AX.delete(x);
        }
      }
    }
  }
  function mira() {
    if (ob) return;
    ob = new MutationObserver((L) => {
      for (const m of L) {
        if (m.type === 'childList') m.addedNodes.forEach((n) => n.isConnected && baja(n));
        else if (m.type === 'characterData') texto(m.target);
        else atrib(m.target, m.attributeName);
      }
    });
    ob.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: AT,
    });
  }

  async function dic(l) {
    const r = await fetch('data/' + l + '.json');
    if (!r.ok) throw 0;
    return r.json();
  }
  const dicD = (k, l) =>
    PR[k + l] ||
    (PR[k + l] = dic('D-' + k + '-' + l).catch((e) => {
      delete PR[k + l];
      throw e;
    }));
  function suma(k, D) {
    if (puesto.has(k)) return;
    puesto.add(k);
    memoR.clear();
    if (k === 'rankings') {
      for (const [a, b] of D) KR.set(a.replace(/\u00a0/g, ' '), b);
      return;
    }
    for (const [a0, b] of D) {
      const a = a0.replace(/\u00a0/g, ' ');
      if (!X.has(a)) X.set(a, b);
      /* la página escribe los meses completos */ const e = MC(a);
      if (e !== a && !X.has(e) && !RM.test(e)) X.set(e, b);
    }
    memo.clear();
  }
  /* pide los textos del continente de un país; se llama junto con sus datos */
  I.pais = async (c) => {
    const k = CD[c],
      l = I.l;
    if (!k) return;
    usa.add(k);
    if (l === 'es' || puesto.has(k)) return;
    try {
      const D = await dicD(k, l);
      if (I.l === l && !puesto.has(k)) {
        suma(k, D);
        if (ob) baja(document.body);
      }
    } catch (e) {}
  };
  /* textos de Rankings y la Antártida (data/D-rankings-<idioma>.json) */
  I.rk = async () => {
    const k = 'rankings',
      l = I.l;
    usa.add(k);
    if (l === 'es' || puesto.has(k)) return;
    try {
      const D = await dicD(k, l);
      if (I.l === l && !puesto.has(k)) {
        suma(k, D);
        if (ob) baja(document.body);
      }
    } catch (e) {}
  };
  I.rt = (s) => {
    if (I.l === 'es' || !s) return s;
    enR = true;
    const r = trad(String(s).trim());
    enR = false;
    return r == null ? s : r;
  };
  I.archivos = () =>
    I.l === 'es'
      ? []
      : [
          'L-' + I.l,
          ...Object.keys(CONT)
            .concat('rankings')
            .map((k) => 'D-' + k + '-' + I.l),
        ];
  function arma(D) {
    puesto.clear();
    X.clear();
    KR.clear();
    memoR.clear();
    P = [];
    G = [];
    memo.clear();
    for (const [k0, v] of D) {
      const [k, sel] = k0.split('@@');
      if (!/\{[nNtx]\}/.test(k)) {
        sel ? G.push([k, v, sel]) : X.set(k, v);
        continue;
      }
      const tok = [],
        re = new RegExp(
          '^' +
            k
              .split(/(\{[nNtx]\})/)
              .map((p) => {
                const q = /^\{([nNtx])\}$/.exec(p);
                if (!q) return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                tok.push(q[1]);
                return q[1] === 'n' ? '(\\d[\\d.,]*|\\d)' : '(.+?)';
              })
              .join('') +
            '$',
        );
      P.push({
        re,
        tok,
        sel,
        out: v,
        lit: k.split(/\{[nNtx]\}/).sort((a, b) => b.length - a.length)[0],
        pe: k.replace(/\{[nNtx]\}/g, '').length,
      });
    }
    P.sort((a, b) => b.pe - a.pe); /* primero la frase más específica */
    for (const c in I.es)
      c === 'GD'
        ? G.push([I.es[c], NOMS[c][ix()], '[data-c],#cBtxt,option[value=GD],#gpr .chip,.cft,#itP,.pch,.winfo,.wm,.glo'])
        : X.set(I.es[c], NOMS[c][ix()]);
  }
  function pinta() {
    const b = document.querySelector('.idb');
    b.querySelector('span').textContent = IDS[I.l][1];
    b.querySelector('select').value = I.l;
    aviso();
  }
  I.aviso = (c) => {
    act = c;
    aviso();
  };
  function aviso() {
    let a = document.querySelector('.idav');
    if (a) a.remove();
    if (I.l === 'es' || !act || CD[act] || lee('idioma-aviso4') === I.l) return;
    a = document.createElement('div');
    a.className = 'idav';
    a.setAttribute('role', 'note');
    const p = document.createElement('p'),
      x = document.createElement('button');
    p.textContent = AV[I.l];
    x.textContent = '×';
    x.setAttribute('aria-label', 'Close');
    x.onclick = () => {
      pone('idioma-aviso4', I.l);
      a.remove();
    };
    a.append(p, x);
    document.body.prepend(a);
  }
  /* l: idioma; al fallar la descarga se queda como estaba */
  async function pon(l, auto?) {
    if (!IDS[l]) l = 'es';
    const D = l === 'es' ? null : await dic('L-' + l),
      E = D
        ? await Promise.all(
            [...usa].map((k) =>
              dicD(k, l).then(
                (d) => [k, d],
                () => null,
              ),
            ),
          )
        : [];
    if (ob) {
      ob.takeRecords();
      ob.disconnect();
      ob = null;
    }
    vuelve();
    I.l = l;
    if (!auto) I.casa = '';
    I.loc = IDS[l][2];
    root.lang = IDS[l][3];
    I.auto = !!auto;
    pone(auto ? 'idioma-auto' : 'idioma', l);
    if (D) {
      arma(D);
      E.forEach((x) => x && suma(x[0], x[1]));
      baja(document.body);
      mira();
    }
    pinta();
  }
  /* idioma según el país desde donde se abre la página. Mandan, en este orden: el enlace con ?l=, el idioma elegido a mano y el lugar.
     LUGAR: español en Sudamérica, México, Centroamérica, el Caribe hispano y España; inglés en el resto.
     Para que un país abra en otro idioma basta con sumar su código a la lista (y su zona horaria a ZONA). */
  const LUGAR = { es: 'AR BO BR CL CO EC GF GY PE PY SR UY VE MX CR CU DO GT HN NI PA PR SV ES' },
    deLugar = (c) => (LUGAR.es.split(' ').includes(c) ? 'es' : 'en'),
    /* en Asia la página abre en inglés, pero la moneda, la ciudad de origen y el pasaporte de partida siguen siendo los del lugar */
    CASA = { CN: 'zh', TW: 'tw', HK: 'hk', MO: 'hk', JP: 'ja', KR: 'ko', KP: 'ko' };
  /* sin respuesta del servidor: por la zona horaria del equipo */
  const ZONA = {
    CL: 'Santiago Punta_Arenas Coyhaique Easter',
    AR: 'Buenos_Aires Catamarca Cordoba Jujuy La_Rioja Mendoza Rio_Gallegos Salta San_Juan San_Luis Tucuman Ushuaia',
    BR: 'Araguaina Bahia Belem Boa_Vista Campo_Grande Cuiaba Eirunepe Fortaleza Maceio Manaus Noronha Porto_Velho Recife Rio_Branco Santarem Sao_Paulo',
    PE: 'Lima',
    BO: 'La_Paz',
    EC: 'Guayaquil Galapagos',
    CO: 'Bogota',
    PY: 'Asuncion',
    UY: 'Montevideo',
    VE: 'Caracas',
    GY: 'Guyana',
    SR: 'Paramaribo',
    GF: 'Cayenne',
    MX: 'Mexico_City Cancun Merida Monterrey Matamoros Chihuahua Ciudad_Juarez Ojinaga Mazatlan Bahia_Banderas Hermosillo Tijuana',
    GT: 'Guatemala',
    HN: 'Tegucigalpa',
    SV: 'El_Salvador',
    NI: 'Managua',
    CR: 'Costa_Rica',
    PA: 'Panama',
    CU: 'Havana',
    DO: 'Santo_Domingo',
    PR: 'Puerto_Rico',
    ES: 'Madrid Ceuta Canary',
    CN: 'Shanghai Urumqi Chongqing Harbin Kashgar',
    TW: 'Taipei',
    HK: 'Hong_Kong',
    MO: 'Macau Macao',
    JP: 'Tokyo',
    KR: 'Seoul',
    KP: 'Pyongyang',
  };
  const deZona = () => {
      let z = '';
      try {
        z = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      } catch (e) {}
      return z && !/^(UTC|GMT|Etc\/)/.test(z)
        ? Object.keys(ZONA).find((c) => ZONA[c].split(' ').includes(z.split('/').pop())) || 'XX'
        : '';
    },
    porZona = () => {
      const c = deZona();
      return c ? deLugar(c) : /^es/i.test(navigator.language || '') ? 'es' : 'en';
    };
  /* Cloudflare dice el país de la conexión en /cdn-cgi/trace: no pide permiso ni usa la ubicación del equipo. Espera máxima: 1,5 s */
  const mira1 = () =>
    new Promise((ok) => {
      const t = setTimeout(() => ok(''), 1500);
      fetch('/cdn-cgi/trace', { cache: 'reload' })
        .then((r) => (r.ok ? r.text() : ''))
        .then(
          (x) => {
            clearTimeout(t);
            ok((/^loc=([A-Z]{2})$/m.exec(x) || [])[1] || '');
          },
          () => {
            clearTimeout(t);
            ok('');
          },
        );
    });
  const URLL = (() => {
      try {
        return new URLSearchParams(location.search).get('l');
      } catch (e) {
        return null;
      }
    })(),
    ini = IDS[URLL] ? URLL : lee('idioma');
  I.pide = IDS[ini] ? ini : 'es';
  /* sin conexión se repite el idioma automático de la última vez */
  const guia = IDS[ini] ? '' : navigator.onLine === false && IDS[lee('idioma-auto')] ? lee('idioma-auto') : porZona(),
    pais1 = IDS[ini] ? null : mira1();
  I.inicia = async (man) => {
    man.forEach((m) => {
      I.es[m.code] = m.name;
      byN[m.name] = m.code;
    });
    const s: any = document.querySelector('.idb select');
    s.onchange = async () => {
      const l = s.value;
      try {
        await pon(l);
        I.alCambiar && I.alCambiar();
      } catch (e) {
        s.value = I.l;
      }
    };
    try {
      if (!IDS[ini]) {
        const c = await pais1;
        I.casa = CASA[/^[A-SU-WYZ]|^T[^1]/.test(c as any) ? c : (deZona() as any)] || '';
        const l = /^[A-SU-WYZ]|^T[^1]/.test(c as any) ? deLugar(c) : guia;
        I.auto = true;
        if (l !== 'es') await pon(l, 1);
        else {
          pone('idioma-auto', l);
          root.lang = 'es';
          pinta();
        }
      } else if (ini !== 'es') await pon(ini);
      else {
        pone('idioma', 'es');
        pinta();
      }
    } catch (e) {
      root.lang = 'es';
      pinta();
    }
    root.classList.remove('idc');
  };
  const pre = IDS[ini] ? ini : guia;
  if (pre !== 'es') {
    root.classList.add('idc');
    root.lang = IDS[pre][3];
    setTimeout(() => root.classList.remove('idc'), 2500);
  }
  I.ya = (e) => {
    if (I.l !== 'es' && e) baja(e);
  }; /* traduce de inmediato lo que se va a medir */
  return I;
})();
