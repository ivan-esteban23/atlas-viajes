import { ACM } from '../animaciones/copiloto-1';
import { ACM2 } from '../animaciones/copiloto-2';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { PLAN } from '../nucleo/plan';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* ===== 1. Permisos electrónicos de entrada (atlas-permisos-ent) ===== */
export const PRM = {
  EST: ['Pendiente', 'En trámite', 'Aprobado'],
  GUIAS: [
    [
      'EE. UU. · ESTA',
      'Programa Visa Waiver (incluye pasaporte chileno); validez habitual de 2 años o hasta vencer el pasaporte.',
      'https://esta.cbp.dhs.gov/',
    ],
    [
      'Reino Unido · UK ETA',
      'Autorización electrónica vigente para visitantes exentos de visa (incluye Chile); tramítala antes de volar.',
      'https://www.gov.uk/eta',
    ],
    [
      'Japón · Visit Japan Web',
      'Registro digital previo de inmigración y aduana con código QR antes de aterrizar.',
      'https://services.digital.go.jp/en/visit-japan-web/',
    ],
    [
      'Corea del Sur · K-ETA',
      'Cuesta 10.000 wones y vale 3 años. La exención temporal hasta el 31 de diciembre de 2027 es para 22 países y Chile no está entre ellos: pídela antes de volar.',
      'https://www.k-eta.go.kr/portal/apply/index.do',
    ],
    [
      'Unión Europea · ETIAS',
      'Todavía no funciona y no recibe solicitudes. La Unión Europea avisará la fecha varios meses antes. Desconfía de quien te la venda hoy.',
      'https://travel-europe.europa.eu/en/etias',
    ],
  ],
  lee() {
    return FZ.lis('permisos-ent')
      .map((x) => ({
        id: x.id,
        t: FZ.tx(x.t, 80),
        e: x.e === 1 || x.e === 2 ? x.e : 0,
        v: HER.esF(x.v) ? x.v : '',
        n: FZ.tx(x.n, 120),
      }))
      .filter((x) => x.t);
  },
  gr(L) {
    return FZ.gr('permisos-ent', L);
  },
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const L = PRM.lee(),
      hoy = FZ.hoy(),
      out = [];
    const pend = L.filter((x) => x.e < 2);
    if (pend.length && HER.esF(PLAN.ini)) {
      const d = FZ.entre(hoy, PLAN.ini);
      if (d >= 0 && d <= 14) {
        out.push({
          k: 'prm-p',
          i: '🪪',
          u: d <= 3,
          h: Date.now(),
          n: [h('span', null, 'Tienes permisos de entrada sin aprobar'), HER.nt('b', ' (' + pend.length + ')')],
          b: ['Revisar', () => PRM.abre()],
          go: () => PRM.abre(),
        });
      }
    }
    const ref = X && X.fin ? X.fin : HER.esF(PLAN.ini) ? PLAN.ini : hoy;
    const ven = L.filter((x) => x.e === 2 && x.v && x.v < ref);
    if (ven.length) {
      out.push({
        k: 'prm-v',
        i: '🪪',
        u: true,
        h: Date.now(),
        n: [h('span', null, 'Un permiso electrónico vence antes de terminar tu viaje'), HER.nt('b', ' · ' + ven[0].t)],
        b: ['Revisar', () => PRM.abre()],
        go: () => PRM.abre(),
      });
    }
    return out;
  },
  abre() {
    const li = h('div'),
      ban = h('div'),
      res = h('div', { class: 'ac-grid' });
    let fil = -1,
      nuevoId = '',
      selloId = '',
      etapaId = '',
      etapaDe = 0;
    const filBar = h('div', { class: 'ac2-chips' });
    const inpT = h('input', { type: 'text', maxlength: 80, placeholder: 'Ej. ESTA EE. UU. o UK ETA' }),
      selE = h('select', null, ...PRM.EST.map((n, i) => h('option', { value: String(i) }, n))),
      inpV = h('input', { type: 'date' }),
      inpN = h('input', { type: 'text', maxlength: 120, placeholder: 'Ej. Código o nota (sin número de pasaporte)' }),
      btnG = HER.btn('Guardar permiso', null);
    btnG.type = 'submit';
    const cApr = h('b', { class: 'ac2-num' }, '0'),
      cPen = h('b', { class: 'ac2-num' }, '0');
    res.append(
      h('div', { class: 'ac-card' }, h('small', null, 'Aprobados'), cApr),
      h('div', { class: 'ac-card' }, h('small', null, 'Pendientes o en trámite'), cPen),
    );
    const filOpts = [
      [-1, 'Todos'],
      [0, 'Pendiente'],
      [1, 'En trámite'],
      [2, 'Aprobado'],
    ];
    const filBtns = filOpts.map(([v, lbl]) => {
      const b = h(
        'button',
        {
          type: 'button',
          class: 'ac2-chip' + (fil === v ? ' on' : ''),
          on: {
            click: () => {
              fil = v as any;
              filBtns.forEach(([vv, bb]) => ACM2.filtro(bb, fil === vv));
              pin();
            },
          },
        },
        lbl,
      );
      return [v, b];
    });
    filBar.append(...filBtns.map((x) => x[1]));
    const pin = () => {
      const L = PRM.lee(),
        apr = L.filter((x) => x.e === 2).length,
        pen = L.length - apr;
      cApr.textContent = String(apr);
      cPen.textContent = String(pen);
      ACM2.cifra(cApr, apr);
      ACM2.cifra(cPen, pen);
      const vis = fil === -1 ? L : L.filter((x) => x.e === fil);
      if (pen > 0 && HER.esF(PLAN.ini)) {
        const d = FZ.entre(FZ.hoy(), PLAN.ini);
        if (d >= 0 && d <= 14) {
          ban.className = 'ac2-ban ' + (d <= 3 ? 'mal' : 'ojo');
          ban.hidden = false;
          ban.replaceChildren(
            h('b', null, 'Quedan pocos días para salir'),
            h('small', null, 'Completa tus permisos pendientes antes del embarque.'),
          );
          ACM2.banner(ban, 'p' + pen + '-' + d);
        } else {
          ban.hidden = true;
          ban.replaceChildren();
        }
      } else {
        ban.hidden = true;
        ban.replaceChildren();
      }
      ACM2.vacioLista(li, vis.length > 0);
      li.replaceChildren(
        ...(vis.length
          ? [
              h(
                'div',
                { class: 'fzl' },
                ...vis.map((x) => {
                  const stWrap = h('div', { class: 'ac2-steps' });
                  const sello =
                    x.e === 2
                      ? h('span', { class: 'ac2-sello' }, HER.nt('span', '✓ '), h('span', null, 'Aprobado'))
                      : null;
                  PRM.EST.forEach((lbl, idx) => {
                    stWrap.append(
                      h(
                        'button',
                        {
                          type: 'button',
                          class: 'ac2-step' + (idx === 2 ? ' bien' : '') + (x.e === idx ? ' on' : ''),
                          on: {
                            click: () => {
                              if (x.e === idx) return;
                              const A = PRM.lee(),
                                it = A.find((y) => y.id === x.id);
                              if (it) {
                                etapaId = x.id;
                                etapaDe = x.e;
                                if (idx === 2) selloId = x.id;
                                it.e = idx;
                                PRM.gr(A);
                                pin();
                              }
                            },
                          },
                        },
                        lbl,
                      ),
                    );
                  });
                  stWrap.dataset.acStep = String(x.e);
                  const row = h(
                    'div',
                    { class: 'fzi' },
                    h(
                      'div',
                      null,
                      h('div', { class: 'ac-row' }, HER.nt('b', x.t), sello),
                      x.v ? h('small', null, h('span', null, 'Vence el'), HER.nt('span', ' ' + FZ.corta(x.v))) : null,
                      x.n ? h('small', null, HER.nt('span', x.n)) : null,
                      stWrap,
                    ),
                    HER.btn(
                      'Quitar',
                      () => {
                        ACM.borra(row, () => {
                          PRM.gr(PRM.lee().filter((y) => y.id !== x.id));
                          pin();
                        });
                      },
                      'ghost sm',
                    ),
                  );
                  if (etapaId === x.id) {
                    stWrap.dataset.acStep = String(etapaDe);
                    ACM2.etapa(stWrap, x.e);
                    etapaId = '';
                  }
                  if (sello && selloId === x.id) {
                    ACM2.sello(sello, true);
                    selloId = '';
                  }
                  if (nuevoId === x.id) {
                    ACM2.nuevaFila(row, x.id);
                    nuevoId = '';
                  }
                  return row;
                }),
              ),
            ]
          : [h('p', { class: 'm' }, 'Todavía no registras permisos electrónicos.')]),
      );
    };
    const guias = ACM.det(
      [HER.nt('span', '🌐 '), h('span', null, 'Portales oficiales 2026')],
      PRM.GUIAS.map(([tit, txt, url]) =>
        h(
          'div',
          { class: 'ac-card', style: 'margin-bottom:8px' },
          h('b', null, tit),
          h('small', null, txt),
          h(
            'a',
            { class: 'ac2-lnk', href: url, target: '_blank', rel: 'noopener' },
            h('span', null, 'Abrir sitio oficial'),
            HER.nt('span', ' ↗'),
          ),
        ),
      ),
      false,
    );
    DZ.dia(
      'Permisos electrónicos de entrada',
      h('p', { class: 'm' }, 'Lleva el estado de tus autorizaciones digitales antes de volar.'),
      ban,
      res,
      filBar,
      FZ.form(
        () => {
          const t = inpT.value.trim();
          if (!t) {
            inpT.focus();
            ACM2.sacude(inpT);
            toast('Escribe el nombre del permiso');
            return;
          }
          const id = HER.id(),
            L = PRM.lee();
          L.unshift({
            id,
            t,
            e: Number(selE.value) || 0,
            v: HER.esF(inpV.value) ? inpV.value : '',
            n: inpN.value.trim(),
          });
          if (PRM.gr(L)) {
            nuevoId = id;
            inpT.value = '';
            inpV.value = '';
            inpN.value = '';
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Permiso o país', inpT),
        FZ.campo('Estado', selE),
        FZ.campo('Fecha de vencimiento (opcional)', inpV),
        FZ.campo('Nota o referencia (opcional)', inpN),
        h('div', { class: 'fzw' }, btnG),
      ),
      li,
      guias,
      FZ.nota(
        'Confirma siempre requisitos y vigencias en el portal oficial o con tu embajada según tu nacionalidad (revisado el 28 de diciembre de 2026). Nunca guardes tu número de pasaporte aquí.',
      ),
    );
    pin();
  },
};
