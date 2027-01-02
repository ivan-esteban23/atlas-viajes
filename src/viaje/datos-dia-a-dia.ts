import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { planCodes } from '../nucleo/plan';
import { MNO } from './a-mano';
import { BAN } from './banderas';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* ===== datos por país para el día a día: agua, propinas, avisos de seguridad y nombres de remedios =====
   Leídos el 28-12-2026. Agua y propinas: Wikivoyage (CC BY-SA). Seguridad: gov.uk, consejos de viaje (Open Government Licence).
   Remedios: etiquetas de Wikidata (CC0). Donde la fuente no lo dice, la página lo dice también: no se inventa. */
export const PSD = {
  de(o, c) {
    for (const k in o) if (o[k].split(' ').includes(c)) return k;
    return null;
  },
  /* 0: de la llave; 1: depende de la zona; 2: embotellada o hervida */
  A: {
    0: 'CZ SK MK RS CY LU FO AE JP KR SG DE FR ES IT PT BE AT CH NO FI DK SE IS RO HU LV LI LT GB NL IE SC WA PL HR SI EE MT US CA AU XT NZ RE NU LC GD MQ GP GL JM PR BB AW CW CL HK MO AD MC SM',
    1: 'BA AM JO OM TW MV MY GR ME BG GE FJ PF VU ZA NA TN SY CV PW TO MU NI CR PA DM BS CO BR UY PY TR TC KY VC KN',
    2: 'MN UZ LA IN NP BT LK KH CN VN TH PH ID RU AL MX WS MA EG KE TZ BW RW UG ZM ZW MG CK KI MH PG SB TV BZ HN SV AG DO CU BO PE EC KZ KG TJ AZ MD SZ MZ',
  },
  T: {
    no: 'HK MO MD JP CN KR TW VN SG MY ID IS FI NO DK SE BE CH NZ AU XT FJ PF WS VU CK SB UG AL',
    re: 'FR IT PT GR SI ME UZ JO',
    vo: 'ES NL GB SC WA MT AE UY MK LT AM',
    ci: 'BO',
    di: 'CZ SK DE HU TR PL HR EE BG RO LV ZA ZW ZM MG TZ NP IN CL AR CO HN PE AT',
    qu: 'RS IE PW MX CU',
    in: 'GE MV PH SY RW CR EC PY BR NI BS DO',
    es: 'US PR CA',
    pe: 'MA EG CV NA',
    gu: 'MN',
    tu: 'TH',
  },
  /* cada letra es un tipo de aviso (EST.K). Un guion: la ficha oficial existe y no destaca estafas ni robos */
  E: {
    CZ: 'cbpf',
    SK: 'cbv',
    BA: 'ct',
    MK: 'c',
    RS: 'c',
    CY: 'b',
    LU: 'cdo',
    AM: 'ct',
    MN: 'c',
    UZ: 'cdt',
    JO: 'cx',
    AE: 'b',
    LA: 'mbxa',
    TW: '-',
    IN: 'cgkbxo',
    NP: 'cbxn',
    BT: '-',
    LK: 'ckb',
    MV: '-',
    MY: 'ckbx',
    KH: 'mbxf',
    JP: 'bk',
    CN: 'zbf',
    KR: '-',
    VN: 'mcb',
    TH: 'mcbxk',
    PH: 'x',
    ID: 'cbx',
    SG: 'o',
    DE: 'cf',
    FR: 'cdb',
    ES: 'dpbf',
    IT: 'cdvb',
    PT: 'db',
    GR: 'b',
    BE: 'cd',
    AT: 'cdb',
    CH: 'c',
    NO: '-',
    FI: 'c',
    DK: 'cd',
    SE: 'c',
    IS: '-',
    RO: 'dbt',
    RU: 'cbx',
    HU: 'rctkb',
    LV: 'crkb',
    LI: 'c',
    LT: 'cb',
    NL: 'cdpb',
    IE: 'c',
    TR: 'cfbx',
    PL: 'tbr',
    HR: 'cr',
    AL: 'c',
    ME: 'ckt',
    SI: '-',
    EE: 'cbk',
    BG: 'crd',
    MT: 'cbro',
    GE: 'b',
    US: '-',
    CA: '-',
    MX: 'cpobx',
    AU: 'o',
    NZ: '-',
    FJ: 'kbx',
    PF: '-',
    WS: '-',
    VU: '-',
    MA: 'cgkx',
    EG: 'g',
    KE: 'cpbx',
    TZ: 'mct',
    ZA: 'pkvo',
    NA: 'k',
    BW: '-',
    RW: 'cx',
    UG: 'cbx',
    ZM: '-',
    ZW: 'c',
    TN: 'd',
    SY: '-',
    MG: 'c',
    CV: 'c',
    RE: '-',
    FM: '-',
    KI: '-',
    MH: '-',
    NC: '-',
    PG: 'cx',
    PW: 'k',
    SB: 'cd',
    TO: '-',
    TV: '-',
    MU: '-',
    GT: 'p',
    BZ: '-',
    HN: '-',
    SV: 'ct',
    NI: '-',
    CR: 'cbdt',
    PA: 'c',
    LC: '-',
    DM: 't',
    GD: 't',
    AG: '-',
    MQ: '-',
    GP: '-',
    DO: 'c',
    CU: 'tc',
    JM: '-',
    BS: 'cb',
    BB: '-',
    AW: 't',
    CW: 'c',
    CL: 'cd',
    AR: 'cds',
    BO: 'pd',
    PE: 'tc',
    EC: 'mcd',
    CO: 'ptc',
    BR: 'khcb',
    UY: 'c',
    PY: 'c',
    TC: 'c',
    KY: 'c',
    VC: 'c',
    KN: 'c',
    MC: 'b',
    SM: '-',
    SZ: 'c',
    MZ: 'ct',
    HK: 'b',
    MO: 't',
    KZ: 'tkb',
    KG: 'b',
    TJ: 'ctk',
    AZ: 'ckt',
    AD: 'b',
    MD: 't',
  },
  G: {
    HK: 'hong-kong',
    CZ: 'czechia',
    SK: 'slovakia',
    BA: 'bosnia-and-herzegovina',
    MK: 'north-macedonia',
    AE: 'united-arab-emirates',
    KR: 'south-korea',
    US: 'usa',
    PF: 'french-polynesia',
    SY: 'seychelles',
    CV: 'cape-verde',
    FM: 'federated-states-of-micronesia',
    MH: 'marshall-islands',
    NC: 'new-caledonia',
    PG: 'papua-new-guinea',
    SB: 'solomon-islands',
    SV: 'el-salvador',
    LC: 'st-lucia',
    AG: 'antigua-and-barbuda',
    BS: 'the-bahamas',
    CW: 'curacao',
    RE: 'reunion',
    ZA: 'south-africa',
    NZ: 'new-zealand',
    CR: 'costa-rica',
    DO: 'dominican-republic',
    LK: 'sri-lanka',
    TR: 'turkey',
    NL: 'netherlands',
    CH: 'switzerland',
    TC: 'turks-and-caicos-islands',
    VC: 'st-vincent-and-the-grenadines',
    KN: 'st-kitts-and-nevis',
    SZ: 'eswatini',
    MZ: 'mozambique',
  },
  /* ficha con un país para elegir: parte en el de hoy, o en el primero del plan */
  async ficha(t, p, f, nota, c0) {
    if (!(await DZ.mapa())) return;
    const c1 = c0 || (await DZ.primero()),
      out = h('div', { 'aria-live': 'polite' });
    let k = 0;
    const pin = async () => {
        const n = ++k,
          c = sel.value;
        let L;
        try {
          L = await f(c, pin);
        } catch (e) {
          console.error(e);
          L = [h('p', { class: 'm' }, 'No se pudo cargar. Revisa tu conexión.')];
        }
        if (n === k) out.replaceChildren(...L.filter(Boolean));
      },
      sel = DZ.paises(MNO.J[c1] ? c1 : 'JP', () => pin()),
      P = planCodes().filter((c) => MNO.J[c]),
      ch =
        P.length > 1
          ? h(
              'div',
              { class: 'chips' },
              ...P.slice(0, 8).map((c) =>
                h(
                  'button',
                  {
                    class: 'chip',
                    type: 'button',
                    on: {
                      click: () => {
                        sel.value = c;
                        pin();
                      },
                    },
                  },
                  BAN.n(c),
                ),
              ),
            )
          : null,
      d = DZ.dia(
        t,
        h('p', { class: 'm' }, p),
        ch,
        FZ.campo('País', sel),
        out,
        ...[].concat(nota || []).filter(Boolean),
      );
    await pin();
    return d;
  },
  fuente: (n, u, l?) =>
    h(
      'p',
      { class: 'nota2' },
      h('span', null, 'Fuente:'),
      ' ',
      h('a', { class: 'lnk', href: u, target: '_blank', rel: 'noopener' }, n),
      HER.nt('span', l ? ' (' + l + ')' : ''),
      HER.nt('span', '. '),
      h('span', null, 'Revisado el 28 de diciembre de 2026.'),
    ),
  /* país de hoy si estás de viaje; si no, el primero del plan */
  async hoy() {
    const q = await HER.datos(),
      Q = HER.dias(q),
      x = Q.find((y) => y.f === FZ.hoy());
    return { q, Q, x, c: x ? x.c : q.C[0] || S.c };
  },
  tarj: (i, t, p, cl?) =>
    h(
      'div',
      { class: 'pst ' + (cl || '') },
      HER.nt('i', i),
      h(
        'div',
        null,
        typeof t === 'string' ? h('b', null, t) : t,
        p ? (typeof p === 'string' ? h('p', null, p) : p) : null,
      ),
    ),
};
