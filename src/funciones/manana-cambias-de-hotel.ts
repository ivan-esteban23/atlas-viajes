import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { R4 } from '../viaje/ayudas-ronda-4';
import { DEJ } from '../viaje/dejar-hotel';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* 8. Mañana cambias de hotel (atlas-cambio-hotel) */
export const HCM = {
  lee() {
    const v = FZ.obj('cambio-hotel'),
      A = Array.isArray(v.L) ? v.L : [];
    return {
      ok: HER.esF(v.ok) ? v.ok : '',
      L: A.filter((x) => x && typeof x.id === 'string')
        .map((x) => ({ id: x.id, n: FZ.tx(x.n, 80), f: HER.esF(x.f) ? x.f : '' }))
        .filter((x) => x.n && x.f),
    };
  },
  hoteles() {
    try {
      const L = HER.lee('reservas').L;
      return Array.isArray(L) ? L.filter((r) => r && r.k === 'hotel' && typeof r.id === 'string') : [];
    } catch (e) {
      return [];
    }
  },
  sale: (f) => HCM.hoteles().find((r) => (r.f2 || mas1(r.f, 1)) === f),
  entra: (f) => HCM.hoteles().find((r) => r.f === f),
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const hoy = FZ.hoy(),
      man = mas1(hoy, 1),
      H = new Date().getHours(),
      V = HCM.lee(),
      out = [];
    if (V.ok === hoy) return [];
    const deja = HCM.sale(man) || V.L.find((x) => x.f === man),
      entra = HCM.entra(man);
    if (deja && H >= 17)
      out.push({
        k: 'mch',
        i: '🧳',
        n: [
          h('span', null, 'Mañana dejas el hotel:'),
          HER.nt('b', ' ' + (deja.t || deja.n) + '. '),
          h('span', null, 'Deja la maleta casi lista esta noche.'),
        ],
        b: ['Abrir', () => HCM.abre()],
        go: () => HCM.abre(),
      });
    else if ((HCM.sale(hoy) || V.L.find((x) => x.f === hoy)) && H < 14) {
      const d = HCM.sale(hoy) || V.L.find((x) => x.f === hoy);
      out.push({
        k: 'mchH',
        i: '🧳',
        u: 1,
        n: [h('span', null, 'Hoy dejas el hotel:'), HER.nt('b', ' ' + (d.t || d.n))],
        b: ['Abrir', () => DEJ.abre()],
        go: () => DEJ.abre(),
      });
    }
    if (entra && deja)
      out.push({
        k: 'mchE',
        i: '🏨',
        n: [h('span', null, 'Mañana entras a'), HER.nt('b', ' ' + entra.t)],
        b: ['Abrir', () => HCM.abre()],
        go: () => HCM.abre(),
      });
    return out;
  },
  abre() {
    const li = h('div'),
      err = h('div', { class: 'err', role: 'alert' });
    const inN = h('input', { type: 'text', maxlength: '80', placeholder: 'Ej.: Hotel que dejas' }),
      inF = h('input', { type: 'date', value: mas1(FZ.hoy(), 1) });
    const pinta = () => {
      const hoy = FZ.hoy(),
        man = mas1(hoy, 1),
        auto = HCM.sale(man) || HCM.sale(hoy),
        manu = HCM.lee().L,
        nxt = HCM.entra(man);
      const bits = [];
      if (auto)
        bits.push(
          h(
            'article',
            { class: 'r3-item' },
            h(
              'div',
              { class: 'r3-row' },
              h('div', null, h('b', null, 'Según tus reservas'), HER.nt('small', ' · ' + (auto.t || ''))),
              h('span', { class: 'r3-badge av' }, (auto.f2 || mas1(auto.f, 1)) === hoy ? 'Sales hoy' : 'Sales mañana'),
            ),
            h(
              'div',
              { class: 'links' },
              R4.mapa(auto.t),
              HER.btn('Revisar la pieza', () => DEJ.abre(auto.id), 'ghost sm'),
            ),
          ),
        );
      if (nxt && auto) bits.push(h('p', { class: 'm' }, h('span', null, 'Mañana entras a'), HER.nt('b', ' ' + nxt.t)));
      if (!auto && !manu.length)
        bits.push(
          h('p', { class: 'm' }, 'Si ya anotaste el hotel en Reservas, el aviso sale solo. Si no, anótalo aquí.'),
        );
      manu.forEach((x) =>
        bits.push(
          h(
            'article',
            { class: 'r3-item' },
            h(
              'div',
              { class: 'r3-row' },
              h('div', null, HER.nt('b', x.n), HER.nt('small', ' · ' + FZ.corta(x.f))),
              h(
                'span',
                { class: 'r3-badge ' + (x.f === hoy ? 'ur' : 'av') },
                x.f === hoy ? 'Sales hoy' : x.f === man ? 'Sales mañana' : FZ.corta(x.f),
              ),
            ),
            h(
              'div',
              { class: 'links' },
              R4.mapa(x.n),
              HER.btn(
                'Borrar',
                () => {
                  const W = HCM.lee();
                  FZ.gr('cambio-hotel', { ok: W.ok, L: W.L.filter((z) => z.id !== x.id) });
                  pinta();
                },
                'ghost sm',
              ),
            ),
          ),
        ),
      );
      li.replaceChildren(...bits);
    };
    const form = h(
      'form',
      {
        class: 'form',
        on: {
          submit: (e) => {
            e.preventDefault();
            err.textContent = '';
            const n = inN.value.trim(),
              f = inF.value;
            if (!n || !HER.esF(f)) {
              err.textContent = 'Escribe el hotel y el día en que lo dejas.';
              return;
            }
            const W = HCM.lee();
            W.L.push({ id: 'mc' + HER.id(), n, f });
            if (FZ.gr('cambio-hotel', W)) {
              inN.value = '';
              pinta();
              toast('Cambio de hotel guardado');
            }
          },
        },
      },
      h('label', { class: 'field' }, 'Hotel que dejas', inN),
      h('label', { class: 'field' }, 'Día de salida', inF),
      err,
      h(
        'div',
        { class: 'links r3-acc' },
        h('button', { class: 'btn', type: 'submit' }, 'Guardar cambio'),
        HER.btn(
          'Ya dejé lista la maleta',
          () => {
            const W = HCM.lee();
            FZ.gr('cambio-hotel', { ok: FZ.hoy(), L: W.L });
            pinta();
            toast('Quedó marcado');
          },
          'ghost',
        ),
      ),
    );
    pinta();
    DZ.dia(
      'Mañana cambias de hotel',
      h(
        'div',
        null,
        h(
          'p',
          { class: 'm' },
          'La noche anterior, deja cargadores, pasaporte y remedios a mano. Al día siguiente usa la lista de Dejar el hotel.',
        ),
        form,
        li,
      ),
    );
  },
};
