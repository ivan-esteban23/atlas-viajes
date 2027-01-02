import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { ORI } from '../nucleo/moneda';

/* ===== tu pasaporte: decide qué embajada, qué visa y qué enchufe se muestran =====
   Por país: en = clavija de dos patas y de tres, v = voltaje de casa, e = embajadas, s = consejos de viaje, t = teléfono de emergencias (solo si se comprobó) */
export const PTE = {
  L: {
    CL: { en: ['C', 'L'], v: 220, e: 'https://www.consulado.gob.cl/redes/chile-en-el-mundo' },
    AR: { en: ['C', 'I'], v: 220, e: 'https://cancilleria.gob.ar/es/representaciones' },
    ES: { en: ['C', 'F'], v: 230, e: 'https://www.exteriores.gob.es/es/EmbajadasConsulados/Paginas/index.aspx' },
    US: { en: ['A', 'B'], v: 120, e: 'https://www.usembassy.gov/', s: 'https://travel.state.gov/' },
    CA: { en: ['A', 'B'], v: 120, e: 'https://travel.gc.ca/assistance/embassies-consulates', t: '+1 613-996-8885' },
    GB: {
      en: ['G', 'G'],
      v: 230,
      e: 'https://www.gov.uk/world/embassies',
      s: 'https://www.gov.uk/foreign-travel-advice',
    },
    IE: { en: ['G', 'G'], v: 230, e: 'https://www.ireland.ie/en/dfa/embassies/' },
    AU: {
      en: ['I', 'I'],
      v: 230,
      e: 'https://www.dfat.gov.au/about-us/our-locations/missions',
      s: 'https://www.smartraveller.gov.au/',
    },
    NZ: { en: ['I', 'I'], v: 230, e: 'https://www.mfat.govt.nz/en/embassies' },
    CN: { en: ['A', 'I'], v: 220, e: 'https://cs.mfa.gov.cn/', t: '+86 10-12308' },
    TW: {
      en: ['A', 'B'],
      v: 110,
      e: 'https://www.taiwanembassy.org/',
      s: 'https://www.boca.gov.tw/',
      t: '+886 800-085-095',
    },
    HK: {
      en: ['G', 'G'],
      v: 220,
      e: 'https://www.immd.gov.hk/hkt/services/hk-residents-seeking-assistance.html',
      t: '+852 1868',
    },
    JP: {
      en: ['A', 'B'],
      v: 100,
      e: 'https://www.mofa.go.jp/mofaj/annai/zaigai/list/index.html',
      s: 'https://www.anzen.mofa.go.jp/',
    },
    KR: { en: ['C', 'F'], v: 220, e: 'https://www.0404.go.kr/' },
    XX: {},
  },
  c() {
    const p = store.get('pasaporte', '');
    return PTE.L[p] ? p : ORI[IDM.casa || IDM.l][0];
  },
  nom: (c) => (c === 'XX' ? 'Otro país' : c === 'HK' ? 'Hong Kong' : byCode[c].name),
  sel(al) {
    const s = h(
      'select',
      {
        'aria-label': 'Tu pasaporte',
        on: {
          change: (e) => {
            store.set('pasaporte', e.target.value);
            al();
          },
        },
      },
      ...Object.keys(PTE.L).map((c) => h('option', { value: c }, PTE.nom(c))),
    );
    s.value = PTE.c();
    return h('label', { class: 'pte' }, h('span', null, 'Tu pasaporte'), s);
  },
};
