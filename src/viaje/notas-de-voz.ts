import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { CLI } from './clima';
import { DIA } from './diario';
import { FOT } from './fotos';
import { HER } from './herramientas';
import { NUB } from './nube';
import { LLU } from './plan-lluvia';
import { PLT } from './platos';
import { VJ } from './preparar';
import { TRI } from './varios-viajes';
import { VIS } from './vistas';
import { VOZ } from './voz';

/* --- notas de voz del diario: se graban y quedan en este equipo, junto a las fotos --- */
export const VOX = {
  MAX: 300,
  son: null,
  gr: null,
  RE: /^data:audio\/(mp4|webm|ogg|mpeg|wav);base64,[A-Za-z0-9+/=]+$/,
  t: (s) => {
    s = Math.max(0, Math.round(s));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  },
  /* mp4 primero: es el que abren todos los teléfonos */
  tipo: () =>
    ['audio/mp4;codecs=mp4a.40.2', 'audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((t) => {
      try {
        return MediaRecorder.isTypeSupported(t);
      } catch (e) {
        return false;
      }
    }) || '',
  puede: () => !VJ.claude && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder),
  async graba(fin, nivel) {
    const st = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      }),
      ti = VOX.tipo();
    let R;
    try {
      R = new MediaRecorder(st, { ...(ti ? { mimeType: ti } : {}), audioBitsPerSecond: 40000 });
    } catch (e) {
      try {
        R = new MediaRecorder(st);
      } catch (_) {
        st.getTracks().forEach((t) => t.stop());
        throw _;
      }
    }
    const P = [],
      t0 = Date.now();
    let ac = null,
      an = null,
      A = null;
    try {
      ac = new (window.AudioContext || (window as any).webkitAudioContext)();
      an = ac.createAnalyser();
      an.fftSize = 512;
      ac.createMediaStreamSource(st).connect(an);
      A = new Uint8Array(an.fftSize);
    } catch (e) {}
    const g = {
        para() {
          if (R.state !== 'inactive') R.stop();
        },
      },
      tic = setInterval(() => {
        const s = (Date.now() - t0) / 1000;
        let v = 0;
        if (an) {
          an.getByteTimeDomainData(A);
          for (const x of A) v = Math.max(v, Math.abs(x - 128) / 128);
        }
        if (nivel(s, v) === false || s >= VOX.MAX) g.para();
      }, 120);
    R.ondataavailable = (e) => {
      if (e.data && e.data.size) P.push(e.data);
    };
    R.onstop = async () => {
      clearInterval(tic);
      st.getTracks().forEach((t) => t.stop());
      if (ac) ac.close().catch(() => {});
      VOX.gr = null;
      const d = Math.min(VOX.MAX, (Date.now() - t0) / 1000),
        b = new Blob(P),
        m = ((P[0] && P[0].type) || R.mimeType || ti || 'audio/webm').split(';')[0].replace('video/', 'audio/');
      const v = b.size
        ? await new Promise((ok) => {
            const f = new FileReader();
            f.onload = () => ok('data:' + m + ';base64,' + String(f.result).split(',')[1]);
            f.onerror = () => ok(null);
            f.readAsDataURL(b);
          })
        : null;
      fin(v && VOX.RE.test(v as any) && d >= 0.8 ? { id: HER.id(), d: Math.round(d), v } : null);
    };
    R.start(1000);
    VOX.gr = g;
    return g;
  },
  para() {
    if (VOX.son) {
      VOX.son.a.pause();
      VOX.son.fin();
      VOX.son = null;
    }
  },
  /* reproductor: a={id,d,v?}; v solo mientras no se ha guardado */
  toca(a, quita?) {
    const i = h('i', { style: 'width:0%' }),
      t = HER.nt('span', VOX.t(a.d)),
      b = h('button', { class: 'vop', type: 'button', 'aria-label': 'Escuchar nota de voz' }, '▶'),
      e = h(
        'div',
        { class: 'voa' },
        b,
        h('div', { class: 'prog', 'aria-hidden': 'true' }, i),
        t,
        quita
          ? h(
              'button',
              {
                class: 'qx',
                type: 'button',
                'aria-label': 'Quitar nota de voz',
                title: 'Quitar nota de voz',
                on: {
                  click: () => {
                    VOX.para();
                    quita();
                  },
                },
              },
              '✕',
            )
          : null,
      );
    let yo = null;
    b.addEventListener('click', async () => {
      if (yo && VOX.son === yo) {
        VOX.para();
        return;
      }
      VOX.para();
      if ((window as any).VOZ) VOZ.para();
      const v = a.v || (await FOT.lee(a.id));
      if (!v) {
        toast('El audio todavía no llega a este equipo');
        return;
      }
      const m = /^data:([^;]+)/.exec(v)[1],
        u = URL.createObjectURL(new Blob([NUB.de64(v.slice(v.indexOf(',') + 1))], { type: m })),
        A = new Audio(u);
      let rf = 0;
      yo = {
        a: A,
        fin() {
          cancelAnimationFrame(rf);
          b.textContent = '▶';
          b.setAttribute('aria-label', 'Escuchar nota de voz');
          i.style.width = '0%';
          t.textContent = VOX.t(a.d);
          URL.revokeObjectURL(u);
          yo = null;
        },
      };
      const el = yo;
      VOX.son = yo;
      const pa = () => {
        if (VOX.son !== el) return;
        if (!e.isConnected) {
          VOX.para();
          return;
        }
        i.style.width = Math.min(100, (A.currentTime / Math.max(1, a.d)) * 100) + '%';
        t.textContent = VOX.t(A.currentTime);
        rf = requestAnimationFrame(pa);
      };
      A.onended = () => {
        if (VOX.son === el) VOX.para();
      };
      A.onerror = () => {
        if (VOX.son === el) {
          VOX.para();
          toast('Este navegador no pudo reproducir el audio');
        }
      };
      b.textContent = '❚❚';
      b.setAttribute('aria-label', 'Detener');
      try {
        await A.play();
        pa();
      } catch (_) {
        if (VOX.son === el) {
          VOX.para();
          toast('Este navegador no pudo reproducir el audio');
        }
      }
    });
    return e;
  },
  lista: (e) => (e.au && e.au.length ? h('div', { class: 'vol' }, ...e.au.map((a) => VOX.toca(a))) : null),
  /* en el formulario del diario. B.au es la lista del borrador */
  campo(B, ok, er) {
    const e = h('div', { class: 'vof' }),
      pin = () => {
        ok.disabled = false;
        e.replaceChildren(
          ...[
            ...B.au.map((a) =>
              VOX.toca(a, () => {
                B.au = B.au.filter((x) => x !== a);
                pin();
              }),
            ),
            VJ.claude
              ? h('p', { class: 'nota2' }, 'Las notas de voz se graban en la dirección web del Atlas.')
              : VOX.puede()
                ? B.au.length < 10
                  ? HER.btn('🎙️ ' + IDM.t(B.au.length ? 'Grabar otra nota de voz' : 'Grabar nota de voz'), va, 'ghost')
                  : null
                : h('p', { class: 'nota2' }, 'Este navegador no permite grabar audio.'),
          ].filter(Boolean),
        );
      },
      va = async () => {
        er.textContent = '';
        VOX.para();
        const n = h('i', { style: 'width:0%' }),
          t = HER.nt('b', '0:00'),
          bt = h(
            'button',
            { class: 'btn', type: 'button', disabled: '', on: { click: () => VOX.gr && VOX.gr.para() } },
            'Terminar',
          );
        ok.disabled = true;
        e.replaceChildren(
          h(
            'div',
            { class: 'vog', role: 'group', 'aria-label': 'Grabando' },
            h('em', { 'aria-hidden': 'true' }),
            t,
            h('div', { class: 'prog', 'aria-hidden': 'true' }, n),
            bt,
          ),
        );
        try {
          await VOX.graba(
            (a) => {
              if (DIA.b !== B && !e.isConnected) return;
              if (a) B.au.push(a);
              else er.textContent = 'No se grabó nada. Inténtalo otra vez.';
              pin();
              if (!e.isConnected && VIS.v === 'diario') VIS.pinta();
            },
            (s, v) => {
              t.textContent = VOX.t(s) + ' / ' + VOX.t(VOX.MAX);
              n.style.width = Math.min(100, v * 160) + '%';
              return e.isConnected;
            },
          );
          bt.disabled = false;
          bt.focus({ preventScroll: true });
        } catch (x) {
          pin();
          er.textContent =
            x && x.name === 'NotFoundError'
              ? 'No encontramos un micrófono en este equipo.'
              : x && /NotAllowed|Security/.test(x.name)
                ? 'El navegador no tiene permiso para usar el micrófono. Actívalo en los ajustes de este sitio y vuelve a intentar.'
                : 'No se pudo empezar a grabar. Inténtalo otra vez.';
        }
      };
    pin();
    return e;
  },
  /* en Hoy: atajo para escribir o grabar en el diario */
  hoy: (x) =>
    h(
      'div',
      { class: 'box' },
      h('h3', null, 'Guardar un recuerdo'),
      h('p', { class: 'm' }, 'Una nota, una foto o tu voz, para el diario de este día.'),
      h(
        'div',
        { class: 'links' },
        HER.btn(
          'Escribir o grabar',
          () => {
            VIS.v = 'diario';
            store.set('viaje-vista', 'diario');
            VIS.marca();
            if (DIA.b && (DIA.b.t.trim() || DIA.b.ph.length || DIA.b.au.length)) {
              VIS.pinta();
              toast('Guarda o cancela lo que estás escribiendo');
              return;
            }
            DIA.abre(x.c);
            const hoy = HER.iso(new Date());
            if (x.f && x.f < hoy) DIA.b.f = x.f;
          },
          'ghost sm',
        ),
      ),
    ),
  ids: (e) =>
    (e.com.diario || [])
      .flatMap((x) => (Array.isArray(x.au) ? x.au.map((a) => a && a.id) : []))
      .filter((x) => typeof x === 'string'),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarVOX() {
  /* --- conexión con lo que ya existe --- */
  (() => {
    TRI.K.push('compras');
    NUB.COM.push('platos');
    const ar = VJ.archivos;
    VJ.archivos = () => [...ar(), 'REC', 'LLU'];
    FOT.RE = /^data:(image\/(jpeg|png|webp)|audio\/(mp4|webm|ogg|mpeg|wav));base64,[A-Za-z0-9+/=]+$/;
    const tx = (v, n) => (typeof v === 'string' ? v.slice(0, n) : ''),
      id = (v) => (typeof v === 'string' && /^[a-z0-9]+$/.test(v) ? v : null),
      nu = (x) => typeof x === 'number' && isFinite(x) && x >= 0,
      mo = (x) =>
        x && nu(x.m) && nu(x.u) && nu(x.k) && /^[A-Z]{3}$/.test(x.cur) ? { m: x.m, cur: x.cur, u: x.u, k: x.k } : null,
      li = (v) => (v && Array.isArray(v.L) ? v.L : []),
      solo = (L) => {
        const y = new Set();
        return L.filter((x) => !y.has(x.id) && y.add(x.id));
      };
    (HER.sano as any).platos = (v) => ({
      L: solo(
        li(v)
          .filter((x) => x && typeof x.id === 'string' && x.id && x.id.length < 80 && byCode[x.c])
          .slice(0, 3000)
          .map((x) => ({
            id: x.id,
            c: x.c,
            n: tx(x.n, 60),
            e: [1, 2].includes(x.e) ? x.e : 0,
            t: tx(x.t, 1000),
            ph: id(x.ph),
            f: HER.esF(x.f) ? x.f : '',
          })),
      ),
    });
    (HER.sano as any).compras = (v) => ({
      L: solo(
        li(v)
          .filter((x) => x && typeof x.id === 'string' && x.id && byCode[x.c] && typeof x.t === 'string' && x.t.trim())
          .slice(0, 1000)
          .map((x) => ({
            id: x.id,
            c: x.c,
            t: tx(x.t, 100),
            q: tx(x.q, 60),
            d: tx(x.d, 80),
            p: mo(x.p),
            ok: x.ok ? 1 : 0,
            r: mo(x.r),
            g: id(x.g) || '',
          })),
      ),
      tope: mo(v && v.tope),
    });
    const une = (k, f) =>
      (HER.une['atlas-' + k] = (a, b) => {
        a = HER.sano[k](a);
        b = HER.sano[k](b);
        return { ...f(a, b), L: solo([...a.L, ...b.L]) };
      });
    une('platos', () => ({}));
    une('compras', (a, b) => ({ tope: a.tope || b.tope }));
    /* diario con audios */
    const di = HER.sano.diario;
    HER.sano.diario = (v) => {
      const A = new Map(
        (Array.isArray(v) ? v : [])
          .filter((x) => x && Array.isArray(x.au))
          .map((x) => [
            x.id,
            x.au
              .filter((a) => a && id(a.id))
              .slice(0, 20)
              .map((a) => ({ id: a.id, d: nu(a.d) ? Math.min(3600, a.d) : 0 })),
          ]),
      );
      return di(v).map((x) => (A.has(x.id) && A.get(x.id).length ? { ...x, au: A.get(x.id) } : x));
    };
    const hy = HER.hay;
    HER.hay = () => hy() || HER.lee('platos').L.length || HER.lee('compras').L.length;
    /* fotos y audios en uso: respaldo, limpieza y copia cifrada */
    const us = FOT.usadas;
    FOT.usadas = () =>
      new Set([
        ...us(),
        ...HER.lee('diario').flatMap((e) => (e.au || []).map((a) => a.id)),
        ...HER.lee('platos')
          .L.map((x) => x.ph)
          .filter(Boolean),
      ]);
    FOT.limpia = async function () {
      try {
        if (!['diario', 'lugares', 'gastos', 'platos'].some((k) => store.get(k, null))) return;
        const u = FOT.usadas(),
          K: any = await FOT.usa('readonly', (s) => s.getAllKeys()),
          v = K.filter((k) => !u.has(k) && Date.now() - parseInt(String(k).slice(0, 8), 36) > 864e5);
        if (v.length) await FOT.usa('readwrite', (s) => v.forEach((k) => s.delete(k)));
      } catch (e) {}
    };
    const fd = NUB.fotosDe;
    NUB.fotosDe = (e) => [
      ...new Set([...fd(e), ...VOX.ids(e), ...((e.com.platos || {}).L || []).map((x) => x.ph).filter(id)]),
    ];
    /* lo que una página anterior no conoce y borraría de la copia */
    NUB.v3 = (e) =>
      VOX.ids(e).length ||
      ((e.com.platos || {}).L || []).length ||
      Object.values(e.vi || {}).some(
        (x) =>
          (x as any).d && (x as any).d.compras && (((x as any).d.compras.L || []).length || (x as any).d.compras.tope),
      );
    const va = NUB.vacio;
    NUB.vacio = (d) => va(d) && !(d.compras && (d.compras.L || []).length);
    const cl = CLI.pinta;
    CLI.pinta = async function (b, q, ya) {
      await cl(b, q, ya);
      if (VIS.v === 'clima') await LLU.clima(b, q).catch(() => {});
    };
    /* desde Comer, a la lista de platos del país */
    $('platos').after(
      h(
        'div',
        { class: 'links' },
        HER.btn(
          'Marcar los que probé',
          () => {
            PLT.c = S.c;
            PLT.v = 't';
            VIS.abre('platos');
          },
          'ghost',
        ),
      ),
    );
    addEventListener('storage', (e) => {
      if (
        /^atlas-(platos|compras)$/.test(e.key || '') &&
        S.tab === 'viaje' &&
        !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)
      )
        VIS.pinta();
    });
    addEventListener('pagehide', () => {
      if (VOX.gr) VOX.gr.para();
    });
  })();
}
