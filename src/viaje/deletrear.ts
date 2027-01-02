import { MOV } from '../animaciones/movimiento';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { FRA } from './frases';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- deletrear con el alfabeto de la aviación --- */
export const DEL = {
  A: 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(
    ' ',
  ),
  N: 'Zero One Two Three Four Five Six Seven Eight Nine'.split(' '),
  de: (s) =>
    [
      ...s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase(),
    ]
      .map((c) =>
        /[A-Z]/.test(c)
          ? [c, DEL.A[c.charCodeAt(0) - 65]]
          : /\d/.test(c)
            ? [c, DEL.N[+c]]
            : c === '-'
              ? [c, 'Dash']
              : null,
      )
      .filter(Boolean),
  abre() {
    let tk = 0,
      vi = '';
    const i = h('input', {
        type: 'text',
        maxlength: '24',
        autocomplete: 'off',
        autocapitalize: 'characters',
        spellcheck: 'false',
        placeholder: 'Ej.: X7K2PQ',
      }),
      o = h('ol', { class: 'dzd', 'data-nt': true, lang: 'en' }),
      V = () => FRA.voz('en-US') || FRA.voz('en-GB'),
      pin = () => {
        const L = DEL.de(i.value);
        o.replaceChildren(...L.map(([c, p]) => h('li', null, h('b', null, c), h('span', null, p))));
        const u = o.lastElementChild;
        if (u && i.value.length > vi.length && !MOV.quieto())
          u.animate(
            [
              { transform: 'perspective(400px) rotateX(-90deg)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 380, easing: MOV.curva },
          );
        vi = i.value;
        b.disabled = !L.length;
      },
      para = () => {
        tk++;
        if ('speechSynthesis' in window) speechSynthesis.cancel();
        [...o.children].forEach((e) => e.classList.remove('ya'));
      },
      b = HER.btn('Escuchar', () => {
        const v = V(),
          L = DEL.de(i.value);
        if (!v) {
          toast('Este equipo no tiene voz en inglés');
          return;
        }
        para();
        const t = tk,
          di = (k) => {
            if (t !== tk || !o.isConnected) return;
            [...o.children].forEach((e, j) => e.classList.toggle('ya', j === k));
            if (k >= L.length) return;
            const u = new SpeechSynthesisUtterance(L[k][1]);
            u.voice = v;
            u.lang = v.lang;
            u.rate = 0.8;
            u.onend = () => setTimeout(() => di(k + 1), 160);
            speechSynthesis.speak(u);
          };
        di(0);
      });
    i.addEventListener('input', () => {
      para();
      pin();
    });
    const d = DZ.dia(
      'Deletrear',
      h('p', { class: 'm' }, 'Dicta tu código de reserva o tu apellido por teléfono sin que se confundan las letras.'),
      h('label', { class: 'field' }, 'Código o nombre', i),
      o,
      h('div', { class: 'links' }, b),
      h('p', { class: 'nota2' }, 'Es el alfabeto que usan los pilotos y las aerolíneas. No se guarda lo que escribes.'),
    );
    d.addEventListener('close', para);
    pin();
  },
};
