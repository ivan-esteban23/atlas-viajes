/* costos */

/* ===== pulido 24-12: iconos, banda por pestaña y pestañas rediseñadas ===== */
export const ICO = {
  inicio: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
  buscar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  mundo:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.6 6 3.6 9S15 18 12 21c-3-3-3.6-6-3.6-9S9 6 12 3z"/>',
  explorar: '<circle cx="12" cy="12" r="9"/><path d="M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z"/>',
  ruta: '<circle cx="6" cy="18.5" r="2.3"/><circle cx="18" cy="5.5" r="2.3"/><path d="M8.3 18.5H15a3.2 3.2 0 0 0 0-6.5H9a3.2 3.2 0 0 1 0-6.5h6.7"/>',
  comer:
    '<path d="M7 3v7.5M4.5 3v4.8a2.5 2.5 0 0 0 5 0V3M7 10.5V21M17.5 13.5V21M17.5 3c-2.3 1.2-3.3 4-3.3 7 0 2.300 1.300 3.500 3.300 3.500z"/>',
  dormir: '<path d="M3 19v-13M3 16h18v3M21 16v-3a3.500 3.500 0 0 0-3.500-3.500H11V16"/><circle cx="7" cy="12" r="2"/>',
  cuando: '<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 2.800V7M16 2.800V7"/>',
  costos: '<rect x="3" y="6" width="18" height="13.500" rx="2"/><path d="M3 10.500h18M7 15.500h4"/>',
  confirmar: '<path d="M12 3.800 21.500 20h-19z"/><path d="M12 10v4.500M12 17.200v.1"/>',
  rankings:
    '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 5.500H4.500V7A3.500 3.500 0 0 0 8 10.500M16 5.500h3.500V7a3.500 3.500 0 0 1-3.500 3.500M12 14v4M8.500 20.500h7M10 18h4"/>',
  viaje:
    '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
  mas: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  sol: '<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.300M12 19.200v2.300M2.500 12h2.300M19.200 12h2.300M5.300 5.300l1.600 1.600M17.100 17.100l1.600 1.600M5.300 18.700l1.600-1.600M17.100 6.900l1.600-1.600"/>',
  luna: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/>',
  visa: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3.200"/><path d="M9 17h6"/>',
  enchufe: '<path d="M9 3v5M15 3v5M6.500 8h11v3.500a5.500 5.500 0 0 1-11 0zM12 17v4"/>',
  sim: '<path d="M7 3h7l4 4v14H7z"/><rect x="10" y="11" width="5" height="6" rx="1"/>',
  salud:
    '<path d="M12 20.500C5 16 3.500 12.300 3.500 9.300A4.400 4.400 0 0 1 12 7.500a4.400 4.400 0 0 1 8.500 1.800c0 3-1.500 6.700-8.500 11.200z"/>',
  seguro:
    '<path d="M12 3l7.500 3v5.500c0 4.500-3 7.700-7.500 9.500-4.500-1.800-7.500-5-7.500-9.500V6z"/><path d="M9 12l2.200 2.200L15.300 10"/>',
};

export const CICO = [
  [/Montaña|Aventura|Mirador/, 'c_mont'],
  [/Onsen|Terma/, 'c_term'],
  [/Castillo/, 'c_cast'],
  [/disco|Música/, 'c_mus'],
  [/Museo/, 'c_museo'],
  [/marino|Playa|Isla|Costa/, 'c_agua'],
  [/Safari/, 'c_ani'],
  [/Bosque|Parque|Naturaleza|Desierto/, 'c_bosq'],
  [/Ciudad|Pueblo|Barrio|Mercado|Gastronom/, 'c_ciu'],
  [/gem/, 'c_gema'],
];

export const catIco = (p) =>
  (CICO.find((x) => (x[0] as any).test(p.cat)) || [
    0,
    p.g === 'Termas' ? 'c_term' : p.g === 'Castillos' ? 'c_cast' : 'c_cul',
  ])[1];
