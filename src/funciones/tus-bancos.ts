import { h } from '../nucleo/dom';
import { DZ } from '../viaje/ventana';

/* --- 6. Tus bancos (accesos oficiales verificados, nunca claves) --- */
export const BNK = {
  abre() {
    const body = h(
      'div',
      null,
      h(
        'p',
        { class: 'avi1 bien' },
        'El Atlas nunca pide claves, PIN ni códigos bancarios. Si vas a operar, escribe tú la dirección o usa la app oficial de tu banco.',
      ),
      h(
        'article',
        { class: 'r3-item' },
        h('h4', { style: 'margin:0' }, 'Banco Falabella (CMR)'),
        h(
          'p',
          { class: 'm', style: 'margin:0' },
          'Revisa condiciones para usar tu tarjeta CMR en el extranjero y gestiona tus avisos desde el sitio o la app oficial.',
        ),
        h(
          'div',
          { class: 'links' },
          h(
            'a',
            {
              class: 'btn sm',
              href: 'https://www.bancofalabella.cl/viaja-con-tu-cmr',
              target: '_blank',
              rel: 'noopener',
            },
            'Viaja con tu CMR',
          ),
          h(
            'a',
            { class: 'btn ghost sm', href: 'https://www.bancofalabella.cl', target: '_blank', rel: 'noopener' },
            'Sitio Banco Falabella',
          ),
        ),
      ),
      h(
        'article',
        { class: 'r3-item' },
        h('h4', { style: 'margin:0' }, 'Banco de Chile'),
        h(
          'p',
          { class: 'm', style: 'margin:0' },
          'Para tarjeta de crédito da aviso de viaje al menos 1 día hábil antes llamando al 600 637 37 37; para débito, activa el uso en el extranjero en tu app o sitio oficial.',
        ),
        h(
          'div',
          { class: 'links' },
          h(
            'a',
            {
              class: 'btn sm',
              href: 'https://sitiospublicos.bancochile.cl/personas/viajes',
              target: '_blank',
              rel: 'noopener',
            },
            'Viajes Banco de Chile',
          ),
          h(
            'a',
            {
              class: 'btn ghost sm',
              href: 'https://sitiospublicos.bancochile.cl/personas',
              target: '_blank',
              rel: 'noopener',
            },
            'Sitio Banco de Chile',
          ),
        ),
      ),
      h(
        'p',
        { class: 'r3-src' },
        'Fuente: sitios oficiales de Banco Falabella y Banco de Chile, revisados el 28-12-2026.',
      ),
    );
    DZ.dia('Tus bancos', body);
  },
};
