import { IDM } from './idiomas';

export const norm = (s) =>
  (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export const KANJI = {
  Onsen: '湯',
  Castillo: '城',
  Museo: '館',
  'Tienda de discos': '音',
  Montaña: '山',
  Isla: '島',
  Playa: '浜',
  Bosque: '森',
  'Parque nacional': '森',
  Cultura: '寺',
  Naturaleza: '景',
  Pueblo: '里',
  Ciudad: '街',
};

export const lejos = (o) =>
  o.d < 12 ? 'en ' + o.c : o.c + ', a unos ' + Math.round(o.d).toLocaleString(IDM.loc) + ' km';

export const corto = (t) => {
  t = String(t ? IDM.t(t) : '')
    .split(/ · |; |\. |；|。/)[0]
    .replace(/\.$/, '');
  return t.length > 70 ? t.slice(0, t.lastIndexOf(' ', 68)) + '…' : t;
};

export const nCorto = (n, m = 26) => {
  n = IDM.t(n).split(/ \/ |: | \(|：|（|／/)[0];
  return n.length > m ? n.slice(0, m - 1) + '…' : n;
};

export const enKm = (d) =>
  d < 1
    ? 'a menos de 1 km'
    : 'a unos ' + (d < 10 ? d.toFixed(1).replace('.', ',') : Math.round(d).toLocaleString(IDM.loc)) + ' km';

export const diasT = (d) =>
  d.length === 1 ? 'Día ' + (d[0] + 1) : 'Días ' + (d[0] + 1) + ' a ' + (d[d.length - 1] + 1);

export const clean = (s) => String(s || '').replace(/<(?!\/?(b|br)\s*\/?>)[^>]*>/gi, '');

export const plain = (t) =>
  String(t || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
