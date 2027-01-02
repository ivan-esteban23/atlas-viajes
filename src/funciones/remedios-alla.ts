import { CMI } from './cerca-de-mi';
import { EMG } from './emergencias-del-pais';
import { h } from '../nucleo/dom';
import { norm } from '../nucleo/texto';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FRA } from '../viaje/frases';
import { HER } from '../viaje/herramientas';
import { REM } from '../viaje/remedios';

/* --- remedios: cómo se llama allá el componente activo --- */
export const RMA = {
  L: [
    ['paracetamol', 'Paracetamol', 'Dolor y fiebre', '🤕'],
    ['ibuprofen', 'Ibuprofeno', 'Dolor, fiebre e inflamación', '🤕'],
    ['aspirin', 'Aspirina', 'Dolor y fiebre', '🤕'],
    ['naproxen', 'Naproxeno', 'Dolor e inflamación', '🦵'],
    ['diclofenac', 'Diclofenaco', 'Dolor muscular', '🦵'],
    ['loratadine', 'Loratadina', 'Alergia', '🤧'],
    ['cetirizine', 'Cetirizina', 'Alergia', '🤧'],
    ['loperamide', 'Loperamida', 'Diarrea', '🚽'],
    ['dimenhydrinate', 'Dimenhidrinato', 'Mareo en viajes', '🤢'],
    ['salbutamol', 'Salbutamol', 'Asma, en inhalador', '🫁'],
    ['metformin', 'Metformina', 'Diabetes', '🩸'],
  ],
  /* el orden es el de L. Vacío: sin nombre local en la fuente */
  M: {
    ja: 'パラセタモール/アセトアミノフェン|イブプロフェン|アセチルサリチル酸|ナプロキセン|ジクロフェナク|ロラタジン|セチリジン|ロペラミド|ジメンヒドリナート|サルブタモール|メトホルミン',
    ko: '아세트아미노펜|이부프로펜|아스피린|나프록센|디클로페낙|로라타딘|세티리진|로페라미드||살부타몰|메트포민',
    zh: '对乙酰氨基酚|布洛芬|阿司匹林|萘普生|双氯芬酸|氯雷他定|西替利嗪|洛哌丁胺||沙丁胺醇|二甲双胍',
    tw: '乙醯胺酚|布洛芬|阿斯匹靈||雙氯芬酸|氯雷他定||洛哌丁胺||沙丁胺醇|',
    th: 'พาราเซตามอล|ไอบูโปรเฟน|แอสไพริน|นาโปรเซน|ไดโคลฟีแนค|ลอราทาดีน|เซทิไรซีน|โลเพราไมด์|ไดเมนไฮดริเนท|ซัลบูทามอล|เมตฟอร์มิน',
    ru: 'парацетамол|ибупрофен|ацетилсалициловая кислота|напроксен|диклофенак|лоратадин|цетиризин|лоперамид|дименгидринат|сальбутамол|метформин',
    ar: 'باراسيتامول|إيبوبروفين|أسبرين|نابروكسين|ديكلوفيناك|لوراتادين|سيتريزين|لوبيراميد|ديمينهيدرينات|سالبوتامول|ميتفورمين',
    el: 'παρακεταμόλη|ιβουπροφαίνη|ασπιρίνη|ναπροξένη|δικλοφαινάκη|λοραταδίνη|σετιριζίνη|λοπεραμίδη|διμενυδρινάτη|σαλβουταμόλη|μετφορμίνη',
    bg: 'парацетамол|ибупрофен|ацетилсалицилова киселина|напроксен|диклофенак|||||салбутамол|метформин',
    mk: 'парацетамол|ибупрофен|аспирин|напроксен|диклофенак||цетиризин|||салбутамол|метформин',
    sr: 'парацетамол|ибупрофен|аспирин|напроксен|диклофенак|лоратадин|цетиризин|loperamid|dimenhidrinat|salbutamol|метформин',
    ka: 'პარაცეტამოლი||აცეტილსალიცილმჟავა|ნაპროქსენი|||||||',
    hy: 'պարացետամոլ|իբուպրոֆեն|ասպիրին|նապրոքսեն|դիկլոֆենակ|լորատադին||լոպերամիդ||սալբուտամոլ|մետֆորմին',
    hi: 'पेरासिटामोल||एस्पिरिन|||लोराटेडिन|सेटिरिज़िन|||सल्बुटामोल|',
    vi: 'paracetamol|ibuprofen|aspirin|naproxen|diclofenac|loratadin|cetirizin|loperamide|dimenhydrinate|salbutamol|metformin',
    mn: 'парацетамол||||||||||',
    fr: 'paracétamol|ibuprofène|acide acétylsalicylique|naproxène|diclofénac|loratadine|cétirizine|lopéramide|diménhydrinate|salbutamol|metformine',
    de: 'Paracetamol|Ibuprofen|Acetylsalicylsäure|Naproxen|Diclofenac|Loratadin|Cetirizin|Loperamid|Dimenhydrinat|Salbutamol|Metformin',
    it: 'paracetamolo|ibuprofene|acido acetilsalicilico|naprossene|diclofenac|loratadina|cetirizina|loperamide|dimenidrinato|salbutamolo|metformina',
    es: 'paracetamol|ibuprofeno|ácido acetilsalicílico|naproxeno|diclofenaco|loratadina|cetirizina|loperamida|dimenhidrinato|salbutamol|metformina',
    pt: 'paracetamol|ibuprofeno|ácido acetilsalicílico|naproxeno|diclofenaco|loratadina|cetirizina|loperamida|dimenidrinato|salbutamol|metformina',
    nl: 'paracetamol|ibuprofen|acetylsalicylzuur|naproxen|diclofenac|loratadine|cetirizine|loperamide|dimenhydrinate|salbutamol|metformine',
    da: 'paracetamol|ibuprofen|acetylsalicylsyre|||loratadin|cetirizin||||metformin',
    nb: 'paracetamol|ibuprofen|acetylsalisylsyre|naproksen|||cetirizin|||salbutamol|',
    sv: 'paracetamol|ibuprofen|acetylsalicylsyra|naproxen|diklofenak|loratadin|cetirizin|loperamid|dimenhydrinat|salbutamol|metformin',
    fi: 'parasetamoli|ibuprofeeni|asetyylisalisyylihappo|naprokseeni|diklofenaakki|loratadiini|setiritsiini|loperamidi|dimenhydrinaatti|salbutamoli|metformiini',
    is: 'parasetamól||asetýlsalisýlsýra||||||||metformín',
    hu: 'paracetamol|ibuprofén|acetilszalicilsav|naproxén|diklofenák|loratadin|cetirizin|loperamid|dimenhidrinát|szalbutamol|metformin',
    lv: 'paracetamols|ibuprofēns|acetilsalicilskābe||diklofenaks|||loperamīds|dimenhidrināts||metformīns',
    lt: 'paracetamolis|ibuprofenas|aspirinas||diklofenakas||||||',
    et: 'paratsetamool|ibuprofeen|aspiriin|naprokseen|diklofenak||tsetirisiin||dimenhüdrinaat|salbutamool|',
    pl: 'paracetamol|ibuprofen|kwas acetylosalicylowy|naproksen|diklofenak|loratadyna|cetyryzyna|loperamid|dimenhydrynat|salbutamol|metformina',
    ro: 'acetaminofen|ibuprofen|aspirină|naproxen|diclofenac|loratadină|cetirizină|loperamidă|dimenhidrinat|salbutamol|metformin',
    tr: 'parasetamol|ibuprofen|aspirin|naproksen|diklofenak|loratadin|setirizin|loperamid|dimenhidrinat|salbutamol|metformin',
    hr: 'paracetamol|ibuprofen|acetilsalicilna kiselina|||||loperamid||salbutamol|',
    bs: 'paracetamol|ibuprofen|aspirin|naproksen|diklofenak|loratadin|||||',
    sl: 'paracetamol|ibuprofen|acetilsalicilna kislina|naproksen|diklofenak|loratadin|cetirizin|loperamid|dimenhidrinat|salbutamol|metformin',
    sk: 'paracetamol|ibuprofén|kyselina acetylsalicylová||diklofenak||||||metformín',
    cs: 'paracetamol|ibuprofen|kyselina acetylsalicylová|naproxen|diklofenak|loratadin|cetirizin||dimenhydrinát||metformin',
    sq: 'paracetamoli|ibuprofen|aspirina||diklofenaku||||||metformin',
    id: 'parasetamol|ibuprofen|aspirin|naproksen|diklofenak|loratadin|cetirizine|loperamid|dimenhidrinat|salbutamol|metformin',
    ms: 'asetaminofen|ibuprofen|aspirin|naproksen|diklofenak|loratadine||||salbutamol|metformin',
    uz: 'paratsetamol||atsetilsalitsil kislota||||||||metformin',
    sw: 'parasitamoli||aspirini||||||||',
  },
  idm: (t) => ({ 'zh-CN': 'zh', 'zh-TW': 'tw', 'pt-BR': 'pt', 'pt-PT': 'pt' })[t] || t,
  /* allá el nombre oficial es otro */
  us: (c, k) =>
    /^(US|PR)$/.test(c)
      ? { paracetamol: 'acetaminophen', salbutamol: 'albuterol' }[k]
      : c === 'CA' && k === 'paracetamol'
        ? 'acetaminophen'
        : '',
  grande(n, t, k) {
    const d = h(
      'dialog',
      { class: 'fgr', 'aria-label': 'Remedio en grande' },
      h('p', { lang: t, dir: 'auto', 'data-nt': true }, n),
      HER.nt('span', k),
      h(
        'div',
        { class: 'links' },
        h('button', { class: 'btn', type: 'button', on: { click: () => d.close() } }, 'Cerrar'),
      ),
    );
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', (e) => e.target === d && d.close());
    document.body.append(d);
    d.showModal();
  },
  abre: (c0?) =>
    PSD.ficha(
      'Remedios allá',
      'El nombre del componente, para mostrarlo en la farmacia.',
      async (c) => {
        const J = await FRA.lee(),
          T = J.P[c] || ['en'],
          t = T.find((x) => RMA.M[RMA.idm(x)]) || T[0],
          N = (RMA.M[RMA.idm(t)] || '').split('|');
        return [
          t === 'en' || RMA.M[RMA.idm(t)]
            ? null
            : h(
                'p',
                { class: 'avi1' },
                'No tenemos los nombres en el idioma local. El nombre internacional suele entenderse en farmacias.',
              ),
          h('p', { class: 'nota2' }, h('span', null, 'Idioma:'), HER.nt('b', ' ' + FRA.nom(t))),
          h(
            'ul',
            { class: 'cml' },
            ...RMA.L.map(([k, n, u, i], j) => {
              const lo = RMA.us(c, k) || N[j] || '',
                m = lo || k;
              return h(
                'li',
                null,
                HER.nt('i', i),
                h(
                  'div',
                  null,
                  h('small', null, h('span', null, n), HER.nt('span', ' · '), h('span', null, u)),
                  h('b', { lang: lo ? t : 'en', dir: 'auto', 'data-nt': true }, m),
                  lo && norm(lo) !== k && !RMA.us(c, k) ? HER.nt('small', k) : null,
                ),
                HER.btn('Mostrar', () => RMA.grande(m, t, k), 'ghost sm'),
              );
            }),
          ),
          h(
            'div',
            { class: 'links' },
            HER.btn('Farmacias cerca', () => CMI.abre('farmacia')),
            HER.btn('Mis remedios', () => REM.abre(), 'ghost'),
            HER.btn('Emergencias del país', () => EMG.abre(c), 'ghost'),
          ),
        ];
      },
      [
        h(
          'p',
          { class: 'avi1 mal' },
          'Pregunta siempre al farmacéutico por la dosis, las alergias y si puedes combinarlo con lo que tomas. Algunos remedios comunes necesitan receta o están prohibidos en ciertos países.',
        ),
        PSD.fuente('Wikidata', 'https://www.wikidata.org', 'CC0'),
      ],
      c0,
    ),
};
