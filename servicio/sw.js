/* Atlas de Viajes sin internet. Al construir el sitio (vite.config.ts), LISTA y VERSION se cambian por los archivos de esa
   versión: la página, su código y sus estilos se guardan juntos, para que sin conexión nunca se mezclen dos versiones.
   'atlas-datos' lo llena el botón "Guardar países"; aquí solo se lee y se actualiza lo ya guardado. */
const LISTA=['./'],VERSION='desarrollo',SHELL='atlas-base-'+VERSION,DATOS='atlas-datos',O={ignoreVary:true};
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(SHELL).then(async c=>{
  await Promise.all(LISTA.map(u=>c.add(u==='./'?new Request(u,{cache:'reload'}):u)));
  await Promise.all(['icono.svg','icono.png','icono-192.png','icono-512.png','manifest.webmanifest'].map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('atlas-')&&x!==SHELL&&x!==DATOS).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||r.cache==='reload')return;const u=new URL(r.url),raiz=new URL('./',self.registration.scope).href;
  if(r.mode==='navigate'){if(u.origin!==location.origin)return;
    e.respondWith(fetch(r).catch(async()=>await(await caches.open(SHELL)).match(raiz,O)||await caches.match(raiz,O)||Response.error()));return}
  const datos=u.origin===location.origin&&u.pathname.includes('/data/'),fuente=/^fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if(datos){e.respondWith((async()=>{const c=await caches.open(DATOS),hit=await c.match(r,O);if(!hit)return fetch(r);
    e.waitUntil(fetch(r.url,{cache:'no-cache'}).then(x=>x.ok&&c.put(r.url,x)).catch(()=>{}));return hit})());return}
  if(fuente||u.origin===location.origin)e.respondWith(caches.match(r,O).then(x=>x||fetch(r)));
});
/* al tocar una notificación: vuelve al Atlas abierto o lo abre en Mi viaje */
self.addEventListener('notificationclick',e=>{e.notification.close();const f=(e.notification.data||{}).f||'';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async L=>{const c=L.find(x=>x.url.startsWith(self.registration.scope));if(c){c.postMessage({atlas:'aviso',f});await c.focus()}else await self.clients.openWindow('./#viaje')}))});
/* avisos con el Atlas cerrado: llega una señal vacía y el texto se busca en este equipo. 'avisos-atlas' la llena la página; activate no la borra */
self.addEventListener('push',e=>e.waitUntil((async()=>{
  const c=await caches.open('avisos-atlas'),lee=async(k,d)=>{try{const r=await c.match('./'+k);return r?await r.json():d}catch(x){return d}},A=await lee('agenda',{L:[]}),V=await lee('vistos',{}),n=Date.now();
  const D=(A.L||[]).filter(x=>x.t<=n+3e4&&x.t>n-12e5).sort((a,b)=>a.t-b.t),N=D.filter(x=>!V[x.k]),da=(x,s)=>self.registration.showNotification(x.ti,{body:x.x||'',icon:'icono-192.png',tag:'atlas-'+x.k,lang:A.l||'es',data:{f:x.f},silent:!!A.sil||s});
  for(const x of N){V[x.k]=n;await da(x,false)}
  if(N.length){for(const k in V)if(V[k]<n-1728e5)delete V[k];await c.put('./vistos',new Response(JSON.stringify(V)))}
  /* el navegador exige mostrar algo por cada señal: si ya salió, se repite en silencio con la misma etiqueta */
  else if(D.length)await da(D[D.length-1],true);
  else await da({ti:A.ti||'Atlas de Viajes',x:A.x||'',k:'general',f:'man'},true)})()));
