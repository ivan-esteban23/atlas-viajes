import { ACM } from '../animaciones/copiloto-1';
import { ACM2 } from '../animaciones/copiloto-2';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { PLAN } from '../nucleo/plan';
import { AVI } from '../viaje/avisos';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* ===== 7. Seguro de viaje y asistencia (atlas-seguro) ===== */
export const SGR = {
  lee() {
    const v = FZ.obj('seguro');
    return {
      emp: FZ.tx(v.emp, 80),
      pol: FZ.tx(v.pol, 60),
      tel: FZ.tx(v.tel, 40),
      con: FZ.tx(v.con, 80),
      ini: HER.esF(v.ini) ? v.ini : '',
      fin: HER.esF(v.fin) ? v.fin : '',
      not: FZ.tx(v.not, 180),
    };
  },
  gr(v) {
    return FZ.gr('seguro', v);
  },
  estado(V, X) {
    if (!V.emp && !V.pol && !V.tel)
      return {
        est: '',
        tit: 'Sin seguro guardado',
        txt: 'Anota tu aseguradora, póliza y teléfono 24/7 para tenerlos sin internet.',
      };
    if (!HER.esF(PLAN.ini))
      return {
        est: 'bien',
        tit: 'Datos guardados en este equipo',
        txt: 'Cuando pongas fecha de salida a tu viaje, compararé la cobertura automáticamente.',
      };
    const vIni = PLAN.ini,
      vFin = X && X.fin ? X.fin : PLAN.ini;
    if (!V.ini || !V.fin)
      return {
        est: 'ojo',
        tit: 'Faltan fechas de cobertura',
        txt: 'Agrega inicio y término de tu póliza para comprobar si cubre todo el viaje.',
      };
    if (V.ini <= vIni && V.fin >= vFin)
      return {
        est: 'bien',
        tit: 'Cobertura al día para todo el viaje',
        txt: 'Tu póliza cubre desde antes de salir hasta el regreso.',
      };
    return {
      est: 'mal',
      tit: 'Tu seguro no cubre todos los días del viaje',
      txt: 'Revisa la fecha de inicio o término para evitar días descubiertos.',
    };
  },
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const V = SGR.lee(),
      hoy = FZ.hoy(),
      out = [];
    if (HER.esF(PLAN.ini)) {
      const d = FZ.entre(hoy, PLAN.ini);
      if (d >= 0 && d <= 14 && !V.emp && !V.pol && !V.tel) {
        out.push({
          k: 'sgr-falta',
          i: '🛡️',
          u: d <= 3,
          h: Date.now(),
          n: [h('span', null, 'Aún no anotas tu seguro de viaje')],
          b: ['Anotar', () => SGR.abre()],
          go: () => SGR.abre(),
        });
      } else if (V.ini && V.fin && (V.ini > PLAN.ini || (X && X.fin && V.fin < X.fin))) {
        out.push({
          k: 'sgr-gap',
          i: '🛡️',
          u: true,
          h: Date.now(),
          n: [h('span', null, 'Tu seguro de viaje no cubre todas las fechas')],
          b: ['Revisar', () => SGR.abre()],
          go: () => SGR.abre(),
        });
      }
    }
    return out;
  },
  async abre() {
    const X = await AVI.viaje(),
      V = SGR.lee();
    const ban = h('div', { class: 'ac2-ban' });
    const inpEmp = h('input', {
        type: 'text',
        maxlength: 80,
        value: V.emp,
        placeholder: 'Ej. Assist Card, Bupa o seguro de tarjeta',
      }),
      inpPol = h('input', { type: 'text', maxlength: 60, value: V.pol, placeholder: 'Ej. Número de póliza o voucher' }),
      inpTel = h('input', { type: 'tel', maxlength: 40, value: V.tel, placeholder: 'Ej. +56 2 2000 0000' }),
      inpCon = h('input', {
        type: 'text',
        maxlength: 80,
        value: V.con,
        placeholder: 'Ej. WhatsApp o correo de asistencia',
      }),
      inpIni = h('input', { type: 'date', value: V.ini }),
      inpFin = h('input', { type: 'date', value: V.fin }),
      inpNot = h('input', {
        type: 'text',
        maxlength: 180,
        value: V.not,
        placeholder: 'Ej. Deducible, equipaje o preexistencias',
      }),
      btnG = HER.btn('Guardar seguro', null);
    btnG.type = 'submit';
    const btnBor = HER.btn(
      'Borrar datos',
      () => {
        SGR.gr({});
        inpEmp.value = '';
        inpPol.value = '';
        inpTel.value = '';
        inpCon.value = '';
        inpIni.value = '';
        inpFin.value = '';
        inpNot.value = '';
        pin();
      },
      'ghost sm',
    );
    const pin = () => {
      const cur = SGR.lee(),
        st = SGR.estado(cur, X);
      ban.className = 'ac2-ban' + (st.est ? ' ' + st.est : '');
      ban.replaceChildren(h('b', null, st.tit), h('small', null, st.txt));
      ACM2.banner(ban, st.est + '|' + st.tit);
      ACM.semaforo(ban, st.est);
    };
    DZ.dia(
      'Seguro de viaje y asistencia',
      h(
        'p',
        { class: 'm' },
        'Guarda tu póliza y contacto de emergencia solo en este equipo para acceder sin internet.',
      ),
      ban,
      FZ.form(
        () => {
          const emp = inpEmp.value.trim(),
            pol = inpPol.value.trim(),
            tel = inpTel.value.trim();
          if (!emp && !pol && !tel) {
            inpEmp.focus();
            ACM2.sacude(inpEmp);
            toast('Escribe al menos aseguradora, póliza o teléfono');
            return;
          }
          const nv = {
            emp,
            pol,
            tel,
            con: inpCon.value.trim(),
            ini: HER.esF(inpIni.value) ? inpIni.value : '',
            fin: HER.esF(inpFin.value) ? inpFin.value : '',
            not: inpNot.value.trim(),
          };
          if (SGR.gr(nv)) {
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Aseguradora o asistencia', inpEmp),
        FZ.campo('Número de póliza o voucher', inpPol),
        FZ.campo('Teléfono de emergencia 24/7', inpTel),
        FZ.campo('WhatsApp o correo (opcional)', inpCon),
        FZ.campo('Inicio de cobertura', inpIni),
        FZ.campo('Término de cobertura', inpFin),
        FZ.campo('Notas de cobertura (opcional)', inpNot),
        h('div', { class: 'fzw' }, btnG, btnBor),
      ),
      FZ.nota(
        'Tus datos quedan solo en este equipo. En una urgencia médica o legal, comunícate directamente con tu aseguradora o los servicios locales.',
      ),
    );
    pin();
  },
};
