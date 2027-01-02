import { ACM } from '../animaciones/copiloto-1';
import { h } from '../nucleo/dom';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* ===== 2. Aduana y regreso a Chile (atlas-aduana-cl) ===== */
export const ACL = {
  LIM: { obs: 300, df: 675, alc: 2.5, tab: 400 },
  SAG: [
    ['frutas', 'Frutas, verduras, semillas o frutos secos'],
    ['lacteos', 'Miel, quesos, embutidos o productos de origen animal'],
    ['madera', 'Artesanías de madera, mimbre o corteza sin tratar'],
    ['plantas', 'Plantas, flores, bulbos o tierra'],
    ['mascotas', 'Alimentos o medicamentos de uso veterinario'],
  ],
  lee() {
    const v = FZ.obj('aduana-cl'),
      sag = v.sag && typeof v.sag === 'object' && !Array.isArray(v.sag) ? v.sag : {};
    const cleanSag = {};
    ACL.SAG.forEach(([k]) => {
      if (sag[k]) cleanSag[k] = 1;
    });
    return {
      obs: FZ.nu(v.obs, 1e6) || 0,
      df: FZ.nu(v.df, 1e6) || 0,
      alc: FZ.nu(v.alc, 100) || 0,
      tab: FZ.nu(v.tab, 1e4) || 0,
      sag: cleanSag,
    };
  },
  gr(v) {
    return FZ.gr('aduana-cl', v);
  },
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return []; /* el viaje ya terminó */
    const V = ACL.lee(),
      L = [];
    const ratios = [V.obs / ACL.LIM.obs, V.df / ACL.LIM.df, V.alc / ACL.LIM.alc, V.tab / ACL.LIM.tab];
    const maxR = Math.max(...ratios);
    if (maxR >= 0.8) {
      L.push({
        k: 'acl-lim',
        i: '🛃',
        u: maxR > 1,
        h: Date.now(),
        n: [
          h(
            'span',
            null,
            maxR > 1 ? 'Superaste la franquicia de Aduanas de Chile' : 'Estás cerca del tope de Aduanas de Chile',
          ),
          HER.nt('b', ' (' + Math.round(maxR * 100) + ' %)'),
        ],
        b: ['Revisar', () => ACL.abre()],
        go: () => ACL.abre(),
      });
    }
    const hoy = FZ.hoy(),
      fin = X && X.fin ? X.fin : '',
      d = fin ? FZ.entre(hoy, fin) : 99;
    const haySag = Object.keys(V.sag).length > 0;
    if ((d === 0 || d === 1) && (haySag || maxR > 0)) {
      L.push({
        k: 'acl-sag',
        i: '🛃',
        u: d === 0,
        h: Date.now() + 1,
        n: [h('span', null, 'Prepara tu Declaración Jurada Digital SAG y Aduana para volver a Chile')],
        b: ['Abrir', () => ACL.abre()],
        go: () => ACL.abre(),
      });
    }
    return L;
  },
  abre() {
    const V = ACL.lee();
    const mkInp = (val, step) =>
      h('input', { type: 'number', min: '0', step: step || 'any', value: val ? String(val) : '' });
    const iObs = mkInp(V.obs, '1'),
      iDf = mkInp(V.df, '1'),
      iAlc = mkInp(V.alc, '0.1'),
      iTab = mkInp(V.tab, '1');
    const bars = {
      obs: h('div', { class: 'ac-bar' }, h('i')),
      df: h('div', { class: 'ac-bar' }, h('i')),
      alc: h('div', { class: 'ac-bar' }, h('i')),
      tab: h('div', { class: 'ac-bar' }, h('i')),
    };
    const lbls = { obs: h('b'), df: h('b'), alc: h('b'), tab: h('b') };
    const sagNote = h('div');
    const estOf = (r) => (r > 1 ? 'mal' : r >= 0.8 ? 'ojo' : 'bien');
    const pinta = () => {
      const cur = ACL.lee();
      const map = [
        ['obs', cur.obs, ACL.LIM.obs, 'US$'],
        ['df', cur.df, ACL.LIM.df, 'US$'],
        ['alc', cur.alc, ACL.LIM.alc, 'L'],
        ['tab', cur.tab, ACL.LIM.tab, 'u.'],
      ];
      map.forEach(([k, val, lim, u]) => {
        const r = (val as any) / (lim as any);
        lbls[k].textContent =
          (u === 'US$' ? u + FZ.n(val, 0) + ' / ' + u + lim : FZ.n(val, 1) + ' / ' + lim + ' ' + u) +
          ' (' +
          Math.round(r * 100) +
          ' %)';
        ACM.barra(bars[k], Math.min(1, r), estOf(r));
      });
      const nSag = Object.keys(cur.sag).length;
      sagNote.replaceChildren(
        nSag
          ? h(
              'div',
              { class: 'pst ojo' },
              HER.nt('i', '🌱'),
              h(
                'div',
                null,
                h('b', null, 'Debes declararlo al SAG'),
                h(
                  'p',
                  null,
                  'Marcaste productos de riesgo sanitario. Decláralos siempre en la Declaración Jurada Digital para evitar multas.',
                ),
              ),
            )
          : h(
              'div',
              { class: 'pst bien' },
              HER.nt('i', '✅'),
              h(
                'div',
                null,
                h('b', null, 'Sin productos SAG marcados'),
                h('p', null, 'Recuerda igual completar la Declaración Jurada Digital antes de pasar por control.'),
              ),
            ),
      );
    };
    const guarda = (btn) => {
      const cur = ACL.lee();
      cur.obs = Math.max(0, parseFloat(iObs.value) || 0);
      cur.df = Math.max(0, parseFloat(iDf.value) || 0);
      cur.alc = Math.max(0, parseFloat(iAlc.value) || 0);
      cur.tab = Math.max(0, parseFloat(iTab.value) || 0);
      if (ACL.gr(cur)) {
        if (btn) ACM.guardado(btn);
        pinta();
      }
    };
    const btnG = h('button', { class: 'btn', type: 'submit' }, 'Actualizar totales');
    const sagList = h(
      'div',
      { class: 'fzl' },
      ...ACL.SAG.map(([k, txt]) => {
        const row = h('div', { class: 'fzi' });
        const cb = h('input', {
          type: 'checkbox',
          checked: V.sag[k] ? '' : null,
          on: {
            change: (e) => {
              const cur = ACL.lee();
              if (e.target.checked) cur.sag[k] = 1;
              else delete cur.sag[k];
              ACL.gr(cur);
              pinta();
            },
          },
        });
        row.append(cb, h('div', null, h('b', null, txt)));
        return row;
      }),
    );
    DZ.dia(
      'Aduana y regreso a Chile',
      h(
        'p',
        { class: 'm' },
        'Controla tu franquicia de viajero al regresar a Chile y revisa qué productos debes declarar al SAG.',
      ),
      FZ.form(
        () => guarda(btnG),
        FZ.campo('Obsequios sin carácter comercial (US$)', iObs),
        FZ.campo('Compras en Duty Free de llegada (US$)', iDf),
        FZ.campo('Bebidas alcohólicas (litros)', iAlc),
        FZ.campo('Cigarrillos (unidades)', iTab),
        h('div', { class: 'fzw' }, btnG),
      ),
      h(
        'div',
        { class: 'fzl' },
        h(
          'div',
          { class: 'ac-card' },
          h('div', { class: 'ac-meta' }, h('span', null, 'Obsequios (tope US$300)'), lbls.obs),
          bars.obs,
        ),
        h(
          'div',
          { class: 'ac-card' },
          h('div', { class: 'ac-meta' }, h('span', null, 'Duty Free (tope US$675)'), lbls.df),
          bars.df,
        ),
        h(
          'div',
          { class: 'ac-card' },
          h('div', { class: 'ac-meta' }, h('span', null, 'Alcohol (tope 2,5 L)'), lbls.alc),
          bars.alc,
        ),
        h(
          'div',
          { class: 'ac-card' },
          h('div', { class: 'ac-meta' }, h('span', null, 'Tabaco (tope 400 cigarrillos)'), lbls.tab),
          bars.tab,
        ),
      ),
      ACM.det([h('span', null, 'Lista SAG de productos animales y vegetales')], [sagNote, sagList], true),
      FZ.nota(
        'Los obsequios valen para mayores de 14 años; el alcohol y el tabaco, solo para adultos. El tope de Duty Free es para las tiendas de llegada en Chile.',
      ),
      PSD.fuente(
        'Aduanas de Chile',
        'https://www.aduana.cl/equipaje-de-viajero-y-viajera/aduana/2018-12-28/083959.html',
      ),
      PSD.fuente('SAG Chile', 'https://www.sag.gob.cl/'),
    );
    pinta();
  },
};
