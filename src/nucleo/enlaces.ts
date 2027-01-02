export const maps = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);

export const klook = (q) => 'https://www.klook.com/search/result/?query=' + encodeURIComponent(q);

export const gyg = (q) => 'https://www.getyourguide.com/s/?q=' + encodeURIComponent(q);

export function mapsRoute(pls) {
  const pts = pls.map((p) => p.lat + ',' + p.lng),
    out = [];
  if (pts.length === 1) return [maps(pls[0].q)];
  for (let i = 0; i < pts.length - 1 || !out.length; i += 9)
    out.push('https://www.google.com/maps/dir/' + pts.slice(i, i + 10).join('/'));
  return out;
}
