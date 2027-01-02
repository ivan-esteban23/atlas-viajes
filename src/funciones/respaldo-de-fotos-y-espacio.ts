import { ACM } from '../animaciones/copiloto-1';
import { ACM2 } from '../animaciones/copiloto-2';
import { ARD } from './cosas-prestadas-y-arriendos';
import { ENM } from './envio-de-maletas-entre-hoteles';
import { PSS } from './pases-y-abonos-por-horas-o-dias';
import { PRM } from './permisos-electronicos-de-entrada';
import { PLB } from './plan-b-para-dias-de-lluvia';
import { SGR } from './seguro-de-viaje-y-asistencia';
import { TBK } from './tarjetas-bancarias-y-aviso-de-viaje';
import { TRN } from './trenes-de-alta-velocidad-y-anden';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { PLAN } from '../nucleo/plan';
import { AVI } from '../viaje/avisos';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { NTF } from '../viaje/notificaciones';
import { VJ } from '../viaje/preparar';
import { DZ } from '../viaje/ventana';

/* ===== 10. Respaldo de fotos y espacio (atlas-respaldo-fotos) ===== */
export const RFT = {
  DEST: ['Nube', 'SSD portátil', 'Tarjeta SD', 'Computador'],
  lee() {
    const v = FZ.obj('respaldo-fotos');
    return {
      f: HER.esF(v.f) ? v.f : '',
      dest: RFT.DEST.includes(v.dest) ? v.dest : 'Nube',
      cada: Math.max(1, Math.min(30, Math.round(FZ.nu(v.cada, 30) || 3))),
      gb: FZ.nu(v.gb, 10000),
    };
  },
  gr(v) {
    return FZ.gr('respaldo-fotos', v);
  },
  aviso(X) {
    if (!X || !X.x) return []; /* solo en los días del viaje */
    const V = RFT.lee(),
      hoy = FZ.hoy(),
      out = [];
    if (V.f) {
      const d = FZ.entre(V.f, hoy);
      if (d >= V.cada)
        out.push({
          k: 'rft-d',
          i: '📸',
          u: d >= V.cada * 2,
          h: Date.now(),
          n: [h('span', null, 'Toca respaldar tus fotos del viaje'), HER.nt('b', ' (' + d + ' d)')],
          b: ['Abrir', () => RFT.abre()],
          go: () => RFT.abre(),
        });
    } else if (PLAN.ini < hoy) {
      /* desde el segundo día */
      out.push({
        k: 'rft-0',
        i: '📸',
        u: false,
        h: Date.now(),
        n: [h('span', null, 'Aún no registras un respaldo de fotos')],
        b: ['Anotar', () => RFT.abre()],
        go: () => RFT.abre(),
      });
    }
    if (V.gb != null && V.gb < 5) {
      out.push({
        k: 'rft-gb',
        i: '📸',
        u: V.gb < 2,
        h: Date.now(),
        n: [h('span', null, 'Queda poco espacio libre en el teléfono'), HER.nt('b', ' · ' + V.gb + ' GB')],
        b: ['Revisar', () => RFT.abre()],
        go: () => RFT.abre(),
      });
    }
    return out;
  },
  abre() {
    const V = RFT.lee();
    const ban = h('div', { class: 'ac2-ban' }),
      res = h('div', { class: 'ac-grid' });
    const cDias = h('b', { class: 'ac2-num' }, '—'),
      cGb = h('b', { class: 'ac2-num' }, '—');
    const selloWrap = h('div', { class: 'ac-row' });
    res.append(
      h('div', { class: 'ac-card' }, h('small', null, 'Días desde el último respaldo'), cDias),
      h('div', { class: 'ac-card' }, h('small', null, 'Espacio libre anotado'), cGb),
    );
    const inpF = h('input', { type: 'date', value: V.f }),
      selDest = h('select', null, ...RFT.DEST.map((d) => h('option', { value: d, selected: d === V.dest }, d))),
      inpCada = h('input', { type: 'number', min: 1, max: 30, value: String(V.cada) }),
      inpGb = h('input', {
        type: 'number',
        min: 0,
        max: 10000,
        step: '0.5',
        value: V.gb != null ? String(V.gb) : '',
        placeholder: 'Ej. 18',
      }),
      btnG = HER.btn('Guardar ajustes', null);
    btnG.type = 'submit';
    const btnHoy = HER.btn('Respaldé hoy', () => {
      const cur = RFT.lee();
      cur.f = FZ.hoy();
      if (RFT.gr(cur)) {
        inpF.value = cur.f;
        const s = h('span', { class: 'ac2-sello' }, HER.nt('span', '✓ '), h('span', null, 'Respaldo al día'));
        selloWrap.replaceChildren(s);
        ACM2.sello(s, true);
        pin();
      }
    });
    const pin = () => {
      const cur = RFT.lee(),
        hoy = FZ.hoy();
      const d = cur.f ? Math.max(0, FZ.entre(cur.f, hoy)) : null;
      const txtD = d == null ? '—' : String(d);
      const txtG = cur.gb == null ? '—' : cur.gb + ' GB';
      cDias.textContent = txtD;
      ACM2.cifra(cDias, txtD);
      cGb.textContent = txtG;
      ACM2.cifra(cGb, txtG);
      if (cur.gb != null && cur.gb < 5) {
        ban.className = 'ac2-ban ' + (cur.gb < 2 ? 'mal' : 'ojo');
        ban.hidden = false;
        ban.replaceChildren(
          h('b', null, 'Poco espacio libre en el teléfono'),
          h('small', null, 'Respalda fotos y videos pesados antes de quedarte sin memoria.'),
        );
        ACM2.banner(ban, 'gb-' + cur.gb);
      } else if (d != null && d >= cur.cada) {
        ban.className = 'ac2-ban ojo';
        ban.hidden = false;
        ban.replaceChildren(
          h('b', null, 'Hace varios días que no respaldas'),
          h('small', null, 'Conéctate a Wi-Fi o pasa tus fotos a tu disco o nube.'),
        );
        ACM2.banner(ban, 'd-' + d);
      } else if (d != null) {
        ban.className = 'ac2-ban bien';
        ban.hidden = false;
        ban.replaceChildren(
          h('b', null, 'Tus fotos están al día'),
          h('small', null, h('span', null, 'Destino elegido'), HER.nt('span', ' · '), h('span', null, cur.dest)),
        );
        ACM2.banner(ban, 'ok-' + cur.f + '-' + cur.dest);
      } else {
        ban.hidden = true;
        ban.replaceChildren();
      }
    };
    DZ.dia(
      'Respaldo de fotos y espacio',
      h(
        'p',
        { class: 'm' },
        'Lleva la cuenta de tu último respaldo y del espacio libre del teléfono durante el viaje.',
      ),
      ban,
      res,
      h('div', { class: 'ac-row', style: 'margin:8px 0' }, btnHoy, selloWrap),
      FZ.form(
        () => {
          const cada = Math.max(1, Math.min(30, Math.round(Number(inpCada.value) || 3)));
          const gbRaw = inpGb.value.trim();
          const gb = gbRaw === '' ? null : Number(gbRaw);
          if (gb != null && !(gb >= 0 && gb <= 10000 && isFinite(gb))) {
            inpGb.focus();
            ACM2.sacude(inpGb);
            toast('Escribe un número válido de GB');
            return;
          }
          const nv = { f: HER.esF(inpF.value) ? inpF.value : '', dest: selDest.value, cada, gb };
          if (RFT.gr(nv)) {
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Fecha del último respaldo', inpF),
        FZ.campo('Destino del respaldo', selDest),
        FZ.campo('Avisar cada cuántos días', inpCada),
        FZ.campo('Espacio libre en el teléfono (GB, opcional)', inpGb),
        h('div', { class: 'fzw' }, btnG),
      ),
      FZ.nota('Respaldar cada 2 o 3 días con Wi-Fi del hotel evita perder recuerdos si se extravía el teléfono.'),
    );
    pin();
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarRFT() {
  /* ===== enganches Ronda 2: AVI, NTF.agenda y VJ.propias ===== */
  AVI.M.push(PRM, TRN, ENM, ARD, PSS, SGR, TBK, PLB, RFT);
  Object.assign(NTF.A, {
    prm: () => PRM.abre(),
    trn: () => TRN.abre(),
    enm: () => ENM.abre(),
    ard: () => ARD.abre(),
    pss: () => PSS.abre(),
    sgr: () => SGR.abre(),
    tbk: () => TBK.abre(),
    plb: () => PLB.abre(),
    rft: () => RFT.abre(),
  });
  {
    const ag1 = NTF.agenda;
    NTF.agenda = async (a, b) => {
      const o = await ag1(a, b),
        p = (g, k, t, i, n, x, f) => {
          if (t >= a && t <= b) o.push({ g, k: k + '|' + t, t, i, n, x: x || '', f, s: 0 });
        };
      /* Trenes: 2 h y 30 min antes */
      try {
        TRN.lee()
          .filter((x) => !x.ok)
          .forEach((x) => {
            const t = FZ.mom(x.f, x.h);
            p('via', 'trn2h' + x.id, t - 72e5, '🚄', 'Tren en 2 horas', x.r + ' · ' + x.h, 'trn');
            p('via', 'trn30' + x.id, t - 18e5, '🚄', 'Tren en 30 minutos', x.r + (x.a ? ' · ' + x.a : ''), 'trn');
          });
      } catch (e) {}
      /* Envío de maletas: mañana de despacho y entrega */
      try {
        ENM.lee().forEach((x) => {
          if (x.e === 0)
            p('equ', 'enmR' + x.id, FZ.mom(x.fr, '08:30'), '📦', 'Despacho de maletas hoy', x.o || x.d, 'enm');
          if (x.e === 1)
            p('equ', 'enmE' + x.id, FZ.mom(x.fe, '09:00'), '📦', 'Entrega de maletas hoy', x.d || x.o, 'enm');
        });
      } catch (e) {}
      /* Arriendos: 2 h antes o 09:00 el día límite */
      try {
        ARD.lee()
          .filter((x) => !x.ok)
          .forEach((x) => {
            const t = x.h ? FZ.mom(x.f, x.h) - 72e5 : FZ.mom(x.f, '09:00');
            p('rec', 'ard' + x.id, t, '🔑', 'Recuerda devolver hoy', x.t, 'ard');
          });
      } catch (e) {}
      /* Pases: 2 h antes del vencimiento */
      try {
        PSS.lee()
          .filter((x) => !x.ok)
          .forEach((x) => {
            const t = PSS.fin(x) - 72e5;
            p('tmp', 'pss' + x.id, t, '⌛', 'Tu pase vence en 2 horas', x.t, 'pss');
          });
      } catch (e) {}
      return o.sort((x, y) => x.t - y.t);
    };
  }
  VJ.propias.push(
    'atlas-permisos-ent',
    'atlas-trenes',
    'atlas-envio-maletas',
    'atlas-arriendos',
    'atlas-dieta-card',
    'atlas-pases',
    'atlas-seguro',
    'atlas-tarjetas-banco',
    'atlas-plan-b',
    'atlas-respaldo-fotos',
  );
}
