import { DES } from '../animaciones/deshacer';
import { VID } from '../animaciones/escenas';
import { FIN } from '../animaciones/finales';
import { MOV } from '../animaciones/movimiento';
import { MVZ } from '../animaciones/pagina-tres';
import { MAN, byCode } from '../datos/paises';
import { GLO } from '../mapas/globo';
import { store } from '../nucleo/almacen';
import { contOf } from '../nucleo/apariencia';
import { toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { mini } from '../nucleo/piezas';
import { ponerRenderFav, renderFav } from '../pantallas/mi-viaje';
import { WMAIN, ponerRenderMundo, ponerShowW, renderMundo, showW } from '../pantallas/mundo';
import { ponerRenderHero, renderHero } from '../pantallas/portada';
import { FOT } from './fotos';
import { HER } from './herramientas';
import { VOX } from './notas-de-voz';
import { NUB } from './nube';
import { PAS } from './pasaporte';
import { VJ } from './preparar';
import { VIS } from './vistas';

/* ===== diario: países visitados en el globo, con notas y fotos propias ===== */
export const DIA: any = {
  b: null,
  vis: () => new Set(Object.keys(HER.lee('visitados'))),
  pon(c, y) {
    const v = HER.lee('visitados');
    y ? (v[c] = 1) : delete v[c];
    const ok = HER.graba('visitados', v);
    DIA.refresca();
    return ok;
  },
  /* todos los globos y botones que muestran lo visitado */
  refresca() {
    const V = DIA.vis();
    [GLO.G, DIA.g].forEach((g) => {
      if (g) {
        FIN.pon(g, V);
        g.pide();
      }
    });
    if (WMAIN && S.tab === 'mundo') WMAIN.draw();
    document
      .querySelectorAll('#wList [data-c]')
      .forEach((b) => b.classList.toggle('vst1', V.has((b as any).dataset.c)));
    const n = $('mVis');
    if (n) n.textContent = V.size === 1 ? '1 visitado' : V.size + ' visitados';
    const x = $('hVis');
    if (x) {
      const y = V.has(S.c);
      x.textContent = y ? '✓ Visitado' : 'Ya estuve aquí';
      x.setAttribute('aria-pressed', y);
    }
  },
  cambia(c) {
    const y = DIA.vis().has(c);
    if (y && HER.lee('diario').some((e) => e.c === c)) {
      DIA.foco = c;
      VIS.abre('diario');
      toast('Tiene notas en tu diario: quítalo desde ahí');
      return;
    }
    if (DIA.pon(c, !y)) toast(y ? 'Ya no figura como visitado' : 'Agregado a tus países visitados');
  },
  /* b: borrador de la entrada que se escribe {id,c,f,t,ph:[[id,imagen]],nuevo} */
  abre(c, e?) {
    DIA.b = {
      id: e ? e.id : HER.id(),
      c,
      f: e ? e.f : HER.iso(new Date()),
      t: e ? e.t : '',
      ph: [],
      viejas: e ? [...e.ph] : [],
      au: e && e.au ? e.au.map((a) => ({ ...a })) : [],
      ed: !!e,
    };
    VIS.pinta().then(() => {
      const x = $('dForm');
      if (x) {
        HER.borde(x);
        x.querySelector('textarea').focus({ preventScroll: true });
      }
    });
  },
  toca(c) {
    if (DIA.b && (DIA.b.t.trim() || DIA.b.ph.length || DIA.b.au.length)) {
      toast('Guarda o cancela lo que estás escribiendo');
      return;
    }
    if (!DIA.vis().has(c)) {
      if (!DIA.pon(c, true)) return;
      toast('Agregado a tus países visitados');
    } else DIA.baja = 1;
    DIA.foco = c;
    VIS.pinta();
  },
  formu(q) {
    const B = DIA.b,
      err = h('div', { class: 'err', role: 'alert' }),
      gal = h('div', { class: 'dfo' }),
      ok = h('button', { class: 'btn', type: 'submit' }, 'Guardar en el diario'),
      pin = async () => {
        const o = [];
        for (const id of B.viejas) {
          const v = await FOT.lee(id);
          o.push([
            v,
            () => {
              B.viejas = B.viejas.filter((x) => x !== id);
              pin();
            },
          ]);
        }
        B.ph.forEach((p) =>
          o.push([
            p[1],
            () => {
              B.ph = B.ph.filter((x) => x !== p);
              pin();
            },
          ]),
        );
        gal.replaceChildren(
          ...o.map(([v, f]) =>
            h(
              'div',
              { style: v ? `background-image:url("${v}")` : null },
              h('button', { class: 'qx', type: 'button', 'aria-label': 'Quitar foto', on: { click: f } }, '✕'),
            ),
          ),
        );
      },
      fi = h('input', {
        type: 'file',
        accept: 'image/*',
        multiple: '',
        style: 'display:none',
        on: {
          change: async (e) => {
            const F = [...e.target.files];
            e.target.value = '';
            err.textContent = '';
            ok.disabled = true;
            let mal = 0;
            for (const x of F)
              try {
                B.ph.push([HER.id(), await FOT.achica(x)]);
              } catch (_) {
                mal++;
              }
            ok.disabled = false;
            if (mal)
              err.textContent =
                mal === 1
                  ? 'Una foto no se pudo abrir. Prueba con JPG o PNG.'
                  : mal + ' fotos no se pudieron abrir. Prueba con JPG o PNG.';
            pin();
          },
        },
      });
    pin();
    return h(
      'form',
      {
        class: 'box dform',
        id: 'dForm',
        on: {
          submit: async (e) => {
            e.preventDefault();
            if (ok.disabled) return;
            if (!HER.esF(B.f)) {
              err.textContent = 'Elige una fecha.';
              return;
            }
            if (!B.t.trim() && !B.ph.length && !B.viejas.length && !B.au.length) {
              err.textContent = 'Escribe algo, agrega una foto o graba tu voz.';
              return;
            }
            ok.disabled = true;
            VOX.para();
            const N_ = [...B.ph, ...B.au.filter((a) => a.v).map((a) => [a.id, a.v])];
            try {
              if (N_.length) await FOT.guarda(Object.fromEntries(N_));
            } catch (_) {
              ok.disabled = false;
              err.textContent =
                'Las fotos o el audio no se pudieron guardar en este navegador. Puede faltar espacio, o estar en modo privado.';
              return;
            }
            const L = HER.lee('diario').filter((x) => x.id !== B.id);
            L.push({
              id: B.id,
              c: B.c,
              f: B.f,
              t: B.t.trim(),
              ph: [...B.viejas, ...B.ph.map((p) => p[0])],
              ...(B.au.length ? { au: B.au.map((a) => ({ id: a.id, d: a.d })) } : {}),
            });
            if (!HER.graba('diario', L)) {
              ok.disabled = false;
              return;
            }
            DIA.pon(B.c, true);
            DIA.foco = B.c;
            DIA.b = null;
            VIS.pinta();
            toast('Guardado en tu diario');
          },
        },
      },
      h('h3', null, (B.ed ? 'Editar nota de ' : 'Nueva nota de ') + byCode[B.c].name),
      h(
        'label',
        { class: 'field', style: 'max-width:240px' },
        'Fecha',
        h('input', { type: 'date', value: B.f, on: { input: (e) => (B.f = e.target.value) } }),
      ),
      h(
        'label',
        { class: 'field' },
        'Qué quieres recordar',
        (() => {
          const t = h('textarea', { maxlength: '6000', on: { input: (e) => (B.t = e.target.value) } });
          t.value = B.t;
          return t;
        })(),
      ),
      VOX.campo(B, ok, err),
      gal,
      fi,
      err,
      h(
        'div',
        { class: 'links' },
        HER.btn('Agregar fotos', () => fi.click(), 'ghost'),
        ok,
        HER.btn(
          'Cancelar',
          () => {
            DIA.b = null;
            VIS.pinta();
          },
          'ghost',
        ),
      ),
    );
  },
  entrada(e) {
    const G = h(
      'div',
      { class: 'dfo' },
      ...e.ph.map((id, i) => {
        const b = h('button', {
          type: 'button',
          'aria-label': 'Ver foto ' + (i + 1),
          on: { click: () => FOT.ver(e.ph, i) },
        });
        FOT.lee(id).then((v) => {
          if (v) b.style.backgroundImage = `url("${v}")`;
        });
        return b;
      }),
    );
    return h(
      'article',
      { class: 'den' },
      h(
        'div',
        { class: 'dh' },
        HER.nt('span', HER.largo(e.f, { day: 'numeric', month: 'long', year: 'numeric' })),
        h(
          'span',
          null,
          h(
            'button',
            {
              class: 'qx',
              type: 'button',
              'aria-label': 'Editar nota',
              title: 'Editar nota',
              on: { click: () => DIA.abre(e.c, e) },
            },
            '✎',
          ),
          h(
            'button',
            {
              class: 'qx',
              type: 'button',
              'aria-label': 'Borrar nota',
              title: 'Borrar nota',
              on: {
                click: () => {
                  const L = HER.lee('diario');
                  HER.graba(
                    'diario',
                    L.filter((x) => x.id !== e.id),
                  );
                  VIS.pinta();
                  HER.deshacer('Nota borrada', () => {
                    HER.graba(
                      'diario',
                      HER.lee('diario')
                        .filter((x) => x.id !== e.id)
                        .concat(e),
                    );
                    VIS.pinta();
                  });
                },
              },
            },
            '✕',
          ),
        ),
      ),
      e.t ? HER.nt('p', e.t) : null,
      VOX.lista(e),
      e.ph.length ? G : null,
    );
  },
  quita(c) {
    const v = store.get('visitados', {}),
      L = HER.lee('diario');
    HER.graba(
      'diario',
      L.filter((e) => e.c !== c),
    );
    DIA.pon(c, false);
    VIS.pinta();
    HER.deshacer(byCode[c].name + ' ya no figura como visitado', () => {
      const M = HER.lee('diario'),
        y = new Set(M.map((e) => e.id));
      HER.graba('diario', M.concat(L.filter((e) => !y.has(e.id))));
      HER.graba('visitados', v);
      DIA.refresca();
      VIS.pinta();
    });
  },
  pinta(b, q) {
    const V = DIA.vis(),
      L = HER.lee('diario').sort((x, y) => (x.f < y.f ? 1 : x.f > y.f ? -1 : 0)),
      cont = new Set([...V].map((c) => contOf(byCode[c].reg))),
      ult = (c) => (L.find((e) => e.c === c) || { f: '' }).f,
      C = [...V].sort((x, y) => (ult(x) < ult(y) ? 1 : ult(x) > ult(y) ? -1 : IDM.ord(byCode[x], byCode[y])));
    /* el globo se conserva entre pintadas para que no vuelva a empezar */
    if (!DIA.caja) {
      DIA.caja = h(
        'div',
        { class: 'dgl' },
        h(
          'div',
          { class: 'vin' },
          h('div', null, h('span', null, 'Destinos visitados'), (DIA.n1 = HER.nt('b'))),
          h('div', null, h('span', null, 'Continentes'), (DIA.n2 = HER.nt('b'))),
        ),
      );
      DIA.g = GLO.crea(DIA.caja, { puntos: true, solo: true, m: 0.38, toca: (c) => DIA.toca(c) });
      DIA.g.listo.catch(() => {
        DIA.caja.hidden = true;
      });
    }
    const A = {
      Asia: ['asia'],
      Europa: ['europa'],
      África: ['africa'],
      América: ['norteamerica', 'centroamerica', 'caribe', 'sudamerica'],
      Oceanía: ['oceania'],
    };
    DIA.n1.textContent = V.size + ' / ' + MAN.length;
    DIA.n2.textContent = Object.values(A).filter((a) => a.some((k) => cont.has(k))).length + ' / 5';
    const sel = h(
      'select',
      {
        class: 'pillsel',
        style: 'max-width:none;width:100%',
        'aria-label': 'Agregar un destino visitado',
        on: {
          change: (e) => {
            if (e.target.value) DIA.toca(e.target.value);
          },
        },
      },
      h('option', { value: '' }, '+ Agregar un destino visitado…'),
      ...MAN.filter((m) => !V.has(m.code))
        .sort((x, y) => IDM.ord(x, y))
        .map((m) => h('option', { value: m.code, 'data-nt': true }, IDM.nom(m.code))),
    );
    const N = [
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Diario de viaje'),
          h(
            'p',
            { class: 'm' },
            NUB.on()
              ? 'Toca en el globo los países donde ya estuviste. Tus notas y fotos se guardan cifradas entre tus equipos: nadie más las ve.'
              : 'Toca en el globo los países donde ya estuviste. Tus notas y fotos quedan solo en este navegador: nadie más las ve.',
          ),
        ),
        h('div', null, sel),
      ),
      DIA.caja,
      PAS.pinta(C, L),
      DIA.b ? DIA.formu(q) : '',
      ...(C.length
        ? C.map((c) => {
            const E = L.filter((e) => e.c === c);
            return h(
              'section',
              { class: 'box dpa', 'data-c': c },
              h(
                'div',
                { class: 'cap' },
                mini(c, h('div', { class: 'mfo' })),
                h(
                  'div',
                  null,
                  h('h3', null, byCode[c].name),
                  h(
                    'div',
                    { class: 'm' },
                    E.length ? (E.length === 1 ? '1 nota' : E.length + ' notas') : 'Sin notas todavía',
                  ),
                ),
                h(
                  'button',
                  {
                    class: 'qx',
                    type: 'button',
                    'aria-label': 'Quitar país',
                    title: 'Quitar país',
                    on: { click: () => DIA.quita(c) },
                  },
                  '✕',
                ),
              ),
              ...E.map(DIA.entrada),
              h(
                'div',
                { class: 'links' },
                HER.btn('Escribir una nota', () => DIA.abre(c), 'ghost sm'),
              ),
            );
          })
        : [
            HER.vacio(
              'Tu mapa está por pintarse',
              'Marca un país donde ya estuviste y agrega lo que quieras recordar.',
            ),
          ]),
      C.length
        ? h(
            'p',
            { class: 'nota2' },
            'Guarda un respaldo de vez en cuando, en Plan, Preparar el viaje: incluye tus notas y fotos.',
          )
        : '',
    ];
    b.replaceChildren(...N);
    const r = DIA.g;
    FIN.pon(r, V);
    r.lee();
    if (DIA.foco) {
      const c = DIA.foco,
        e = b.querySelector('.dpa[data-c="' + c + '"]');
      DIA.foco = null;
      r.listo.then((d) => d.p[c] && r.vuela(d.p[c][0], d.p[c][1], Math.max(r.z, 1.7), 700)).catch(() => {});
      if (e && DIA.baja) HER.borde(e);
      DIA.baja = 0;
      if (e && !MOV.quieto()) e.animate([{ scale: 0.98 }, { scale: 1 }], { duration: 320, easing: MOV.res });
    }
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarDIA() {
  /* ===== enganches de las cuatro herramientas ===== */
  {
    const fa = renderFav,
      mu = renderMundo,
      he = renderHero,
      sw = showW,
      vu = DES.vuelve,
      ap = VJ.aplicar,
      vp = VID.pestana;
    VIS.arma();
    ponerRenderFav(async function () {
      VIS.marca();
      if (VIS.v !== 'plan') VIS.pinta();
      await fa();
    });
    DES.vuelve = (f) => (f.fn ? f.fn() : vu(f));
    VID.pestana = (k) => {
      vp(k);
      if (k === 'viaje') {
        delete (VID.pos as any).vtabs;
        VID.pildora($('vTabs'), 'vtabs');
      }
    };
    addEventListener('resize', () => {
      if (S.tab === 'viaje') {
        delete (VID.pos as any).vtabs;
        VID.pildora($('vTabs'), 'vtabs');
      }
    });
    /* respaldo: primero entran las fotos; si no caben, no se cambia nada */
    VJ.aplicar = async function (d, s) {
      const F = VJ.fot || {};
      if (Object.keys(F).length)
        try {
          await FOT.guarda(F);
        } catch (e) {
          $('vjConf').replaceChildren(h('p', null, 'No se pudo cargar. Tus datos quedaron como estaban.'));
          return;
        }
      ap(d, s);
    };
    $('mBuscar')
      .closest('.mh')
      .after(
        h(
          'div',
          { class: 'mley' },
          h('span', null, h('i', { 'aria-hidden': 'true' }), 'En tu plan'),
          h(
            'span',
            null,
            h('i', { class: 'v', 'aria-hidden': 'true' }),
            h('button', { class: 'lnk', type: 'button', id: 'mVis', on: { click: () => VIS.abre('diario') } }),
          ),
        ),
      );
    ponerRenderMundo(function () {
      mu();
      DIA.refresca();
    });
    ponerShowW(function (c) {
      sw(c);
      const l = $('wInfo').querySelector('.links');
      if (l) {
        const t = () => (DIA.vis().has(c) ? '✓ Visitado' : 'Ya estuve aquí'),
          b = h(
            'button',
            {
              class: 'btn ghost sm',
              type: 'button',
              on: {
                click: () => {
                  DIA.cambia(c);
                  b.textContent = t();
                },
              },
            },
            t(),
          );
        l.append(b);
      }
    });
    $('hRuta').after(
      h('button', {
        class: 'btn ghost',
        type: 'button',
        id: 'hVis',
        on: {
          click: (e) => {
            const was = DIA.vis().has(S.c);
            DIA.cambia(S.c);
            if (!was && DIA.vis().has(S.c)) MVZ.sello(e.currentTarget);
          },
        },
      }),
    );
    ponerRenderHero(function () {
      he();
      DIA.refresca();
    });
    /* otra pestaña del navegador cambió algo de esto */
    addEventListener('storage', (e) => {
      if (/^atlas-(valija|gastos|visitados|diario)$/.test(e.key || '')) {
        DIA.refresca();
        if (S.tab === 'viaje' && !DIA.b && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName))
          VIS.pinta();
      }
    });
    setTimeout(FOT.limpia, 8000);
  }
}
