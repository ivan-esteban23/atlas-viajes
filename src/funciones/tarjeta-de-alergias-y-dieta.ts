import { ACM } from '../animaciones/copiloto-1';
import { ACM2 } from '../animaciones/copiloto-2';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { PLAN } from '../nucleo/plan';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* ===== 5. Tarjeta de alergias y dieta (atlas-dieta-card) ===== */
export const DTA = {
  /* idioma inicial según el primer país del viaje */
  IDI: {
    CN: 'zh',
    JP: 'ja',
    KR: 'ko',
    VN: 'vi',
    IT: 'it',
    ES: 'es',
    CL: 'es',
    AR: 'es',
    PE: 'es',
    MX: 'es',
    CO: 'es',
    UY: 'es',
    BO: 'es',
    EC: 'es',
    PY: 'es',
  },
  LANGS: [
    ['zh', 'Chino · 中文', '我有食物过敏或饮食限制', '请不要在我的食物中加入以下成分：', '谢谢您的帮助！'],
    [
      'ja',
      'Japonés · 日本語',
      '食物アレルギー・食事制限があります',
      '以下の食材を入れないでください：',
      'ご協力ありがとうございます。',
    ],
    [
      'ko',
      'Coreano · 한국어',
      '식품 알레르기 또는 식이 제한이 있습니다',
      '음식에 아래 재료를 넣지 말아 주세요:',
      '도와주셔서 감사합니다.',
    ],
    [
      'vi',
      'Vietnamita · Tiếng Việt',
      'Tôi bị dị ứng thực phẩm hoặc có chế độ ăn hạn chế',
      'Vui lòng không cho những thành phần sau vào món ăn của tôi:',
      'Cảm ơn bạn rất nhiều!',
    ],
    [
      'en',
      'Inglés · English',
      'I have food allergies or dietary restrictions',
      'Please do not include the following in my food:',
      'Thank you very much for your help!',
    ],
    [
      'it',
      'Italiano · Italiano',
      'Ho allergie alimentari o restrizioni dietetiche',
      'Per favore non inserire questi ingredienti nel mio cibo:',
      'Grazie mille per l’aiuto!',
    ],
    [
      'es',
      'Español',
      'Tengo alergias alimentarias o restricciones de dieta',
      'Por favor no incluya los siguientes ingredientes en mi comida:',
      'Muchas gracias por su ayuda.',
    ],
  ],
  ITEMS: [
    [
      'gluten',
      'Sin gluten',
      {
        zh: '麸质 / 小麦 (Gluten)',
        ja: 'グルテン・小麦',
        ko: '글루텐 / 밀',
        vi: 'Gluten / Lúa mì',
        en: 'Gluten / Wheat',
        it: 'Glutine / Grano',
        es: 'Gluten / Trigo',
      },
    ],
    [
      'mani',
      'Sin maní ni frutos secos',
      {
        zh: '花生和坚果',
        ja: 'ピーナッツ・ナッツ類',
        ko: '땅콩 및 견과류',
        vi: 'Đậu phộng và các loại hạt',
        en: 'Peanuts & Tree Nuts',
        it: 'Arachidi e frutta a guscio',
        es: 'Maní y frutos secos',
      },
    ],
    [
      'mariscos',
      'Sin mariscos',
      {
        zh: '虾、蟹、贝类',
        ja: '甲殻類・貝類',
        ko: '갑각류 / 조개류',
        vi: 'Hải sản có vỏ',
        en: 'Shellfish',
        it: 'Crostacei e molluschi',
        es: 'Mariscos y crustáceos',
      },
    ],
    [
      'lacteos',
      'Sin lácteos',
      {
        zh: '乳制品 / 牛奶',
        ja: '乳製品・牛乳',
        ko: '유제품 / 우유',
        vi: 'Sữa và chế phẩm từ sữa',
        en: 'Dairy / Milk',
        it: 'Latticini / Latte',
        es: 'Lácteos / Leche',
      },
    ],
    ['huevo', 'Sin huevo', { zh: '鸡蛋', ja: '卵', ko: '계란', vi: 'Trứng', en: 'Eggs', it: 'Uova', es: 'Huevo' }],
    [
      'soya',
      'Sin soya',
      {
        zh: '大豆 / 酱油',
        ja: '大豆・醤油',
        ko: '대두 / 간장',
        vi: 'Đậu nành / Nước tương',
        en: 'Soy / Soy sauce',
        it: 'Soia / Salsa di soia',
        es: 'Soya / Salsa de soya',
      },
    ],
    [
      'cerdo',
      'Sin cerdo',
      { zh: '猪肉', ja: '豚肉', ko: '돼지고기', vi: 'Thịt heo', en: 'Pork', it: 'Maiale', es: 'Cerdo' },
    ],
    [
      'veg',
      'Vegetariano',
      {
        zh: '素食（不吃肉和鱼）',
        ja: 'ベジタリアン（肉・魚なし）',
        ko: '채식 (고기·생선 제외)',
        vi: 'Ăn chay (không thịt, không cá)',
        en: 'Vegetarian (no meat or fish)',
        it: 'Vegetariano (niente carne né pesce)',
        es: 'Vegetariano (sin carne ni pescado)',
      },
      1,
    ],
    [
      'vegano',
      'Vegano',
      {
        zh: '纯素（不含任何动物成分）',
        ja: 'ヴィーガン（動物性食材なし）',
        ko: '비건 (모든 동물성 재료 제외)',
        vi: 'Thuần chay (không sản phẩm động vật)',
        en: 'Vegan (no animal products)',
        it: 'Vegano (nessun prodotto animale)',
        es: 'Vegano (sin productos animales)',
      },
      1,
    ],
  ],
  lee() {
    const v = FZ.obj('dieta-card');
    const sel = (Array.isArray(v.sel) ? v.sel : []).filter((k) => DTA.ITEMS.some((x) => x[0] === k));
    const lang = DTA.LANGS.some((x) => x[0] === v.lang)
      ? v.lang
      : DTA.IDI[(Array.isArray(PLAN.order) ? PLAN.order : [])[0]] || 'en';
    return { sel, lang, nota: FZ.tx(v.nota, 120), big: v.big ? 1 : 0 };
  },
  gr(v) {
    return FZ.gr('dieta-card', v);
  },
  abre() {
    let st = DTA.lee();
    const card = h('div', { class: 'ac2-big' + (st.big ? ' lg' : '') }),
      langBar = h('div', { class: 'ac2-chips' }),
      chkBox = h('div', { class: 'ac-grid' }),
      inpNota = h('input', {
        type: 'text',
        maxlength: 120,
        value: st.nota,
        placeholder: 'Ej. Sin cilantro ni picante',
      }),
      btnBig = HER.btn(
        st.big ? 'Vista normal' : 'Mostrar en grande',
        () => {
          st.big = st.big ? 0 : 1;
          DTA.gr(st);
          btnBig.textContent = IDM.t(st.big ? 'Vista normal' : 'Mostrar en grande');
          ACM2.enfoque(card, !!st.big);
        },
        'ghost',
      );
    card.dataset.acEnf = st.big ? '1' : '0';
    const langBtns = DTA.LANGS.map(([code, lbl]) => {
      const b = h(
        'button',
        {
          type: 'button',
          class: 'ac2-chip' + (st.lang === code ? ' on' : ''),
          on: {
            click: () => {
              st.lang = code;
              DTA.gr(st);
              langBtns.forEach(([cc, bb]) => ACM2.filtro(bb, st.lang === cc));
              pinCard();
            },
          },
        },
        h('span', null, lbl),
      );
      b.dataset.acFil = st.lang === code ? '1' : '0';
      return [code, b];
    });
    langBar.append(...langBtns.map((x) => x[1]));
    const pinCard = () => {
      const lg = DTA.LANGS.find((x) => x[0] === st.lang) || DTA.LANGS[0];
      const list = st.sel.map((k) => DTA.ITEMS.find((x) => x[0] === k)).filter(Boolean),
        soy = list.filter((x) => x[3]),
        no = list.filter((x) => !x[3]); /* soy: cómo come; no: lo que no se debe poner */
      const kids = [
        HER.nt('h4', lg[2]),
        ...soy.map((x) => HER.nt('p', x[2][lg[0]] || x[1])),
        ...(no.length
          ? [HER.nt('p', lg[3]), h('ul', null, ...no.map((x) => h('li', null, HER.nt('span', x[2][lg[0]] || x[1]))))]
          : []),
        ...(list.length ? [] : [h('p', { class: 'm' }, 'Marca tus restricciones abajo para armar tu tarjeta.')]),
      ];
      card.lang = lg[0] === 'zh' ? 'zh-CN' : lg[0];
      if (st.nota) kids.push(HER.nt('p', st.nota));
      kids.push(HER.nt('small', lg[4]));
      card.replaceChildren(...kids);
    };
    DTA.ITEMS.forEach(([k, lbl]) => {
      const inp = h('input', {
        type: 'checkbox',
        checked: st.sel.includes(k),
        on: {
          change: () => {
            if (inp.checked) {
              if (!st.sel.includes(k)) st.sel.push(k);
            } else {
              st.sel = st.sel.filter((x) => x !== k);
            }
            DTA.gr(st);
            pinCard();
          },
        },
      });
      chkBox.append(h('label', { class: 'ac-chk' }, inp, h('span', null, lbl)));
    });
    const btnNota = HER.btn(
      'Guardar nota',
      () => {
        st.nota = inpNota.value.trim();
        DTA.gr(st);
        ACM.guardado(btnNota);
        pinCard();
      },
      'ghost sm',
    );
    DZ.dia(
      'Tarjeta de alergias y dieta',
      h(
        'p',
        { class: 'm' },
        'Elige tus restricciones y muéstrala en pantalla grande y alto contraste al pedir comida.',
      ),
      langBar,
      h('div', { class: 'ac-row' }, btnBig),
      card,
      chkBox,
      FZ.campo('Nota extra (opcional)', inpNota),
      h('p', { class: 'm' }, 'La nota se muestra tal como la escribes, sin traducir.'),
      h('div', { class: 'fzw' }, btnNota),
      FZ.nota(
        'Apoyo comunicacional para mostrar en restaurantes. No reemplaza consejo ni atención médica; en alergias graves verifica siempre los ingredientes.',
      ),
    );
    pinCard();
  },
};
