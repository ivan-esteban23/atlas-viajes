# Estado del proyecto

## 12. En qué va el proyecto (28 de diciembre de 2026)

- **Recién terminado:** tu tercera entrega (10 funciones y 10 animaciones), revisada, corregida y unida al sitio. Total: 161 funciones.
- **Qué se corrigió de tu entrega, para no repetirlo:** `nodo.append(null)` escribe la palabra «null» (usa `''`); los textos con espacio al inicio o al final no se traducen; una animación no debe repetirse si nada cambió; enlaces que no abrían; reglas viejas o sin confirmar presentadas como oficiales (pasaporte en China, límite de dos baterías, mínimos de la UE). En la segunda: la tarjeta de dieta decía «no pongan: vegetariano», que significa lo contrario; animaciones aplicadas a una fila que se reemplazaba en el acto, así que no se veían; `hidden` sin efecto porque la clase usa `display:grid`; avisos que seguían después del viaje; pases por días del calendario calculados por horas; ETIAS presentado sin decir que aún no funciona; y el zip pesaba 29 MB en vez de menos de 5. En la tercera: variables CSS que no existen (`--ln`, `--bad`); usar el resultado de `ARM.abre` y `HOY.pinta` sin esperar, aunque son `async`; buscar elementos que no existen (`.hoy1`); usar `HOY.i` en vez de `HOY.k`; aeropuertos elegidos por orden de lista y no por cercanía; horas de Google Calendar sin el huso del lugar; tiendas y barrios sin fuente de 2026; datos solo en español.
- **Hecho antes:** notificaciones del equipo, avisos con el Atlas cerrado, copia cifrada entre computador y teléfono, uso sin internet y traducción al inglés.
- **Publicado:** la versión de 161 funciones, en Cloudflare (revisada el 28-12).
- **Datos:** Países Bajos quedó sin tiendas de conveniencia por falta de una fuente actual.
- **Pendiente de Iván:** activar los avisos con el Atlas cerrado siguiendo la guía de la página, y probar en su teléfono.
- **Sin probar todavía:** teléfonos reales con la versión nueva, iPhone, Safari y Firefox.
- **Límites conocidos:** no hay una fuente confiable de horarios de tiendas o transporte por país ni de farmacias de turno; el último metro lo anota la persona; la web no puede activar el ahorro de batería; en iPhone los avisos requieren abrir el Atlas desde el icono en la pantalla de inicio.
- **Versión de partida:** `index.html` con sha256 que empieza en `9d4dfe894517da32`.




## Al día (28-12-2026, noche)

- `sitio/` tiene **171 funciones**. Claude corrigió los textos de la ronda de 10: lo que habla de Japón se muestra solo si Japón está en el viaje (`R4.jp`) y el inglés quedó completo.
- La siguiente ronda parte de 171.
- Para no repetirlo: los `placeholder` también necesitan su par en `data/L-en.json`; un texto dentro de `HER.nt` no se traduce; un texto que empieza o termina con espacio, o que une palabra y hora, tampoco; los consejos generales no deben hablar de un solo país.
- `crear-zip.ps1` ya guarda las rutas con barra normal. No uses `Compress-Archive`.

## Al día (29-12-2026)

- `sitio/` tiene **181 funciones** y 10 animaciones nuevas (`ACM4`). Claude revisó la ronda y corrigió los avisos. La siguiente ronda parte de 181.
- Para no repetirlo: un aviso de salida no puede salir antes de que empiece el plan anterior; una marca como «Ya voy», «Voy bien» o «Dejarlo ir» debe guardar también la fecha (y la hora si corresponde), porque el lugar puede cambiar de día; lo de hoy que ya pasó no se muestra como problema.
- Lo que estuvo bien y conviene repetir: inglés completo, avisos que se pueden callar, deshacer en cada cambio y el zip con barra normal.

## Al día (29-12-2026, rondas 6 y 7)

- `sitio/` tiene **196 funciones**: 5 de la ronda 6 y 10 de la ronda 7. La siguiente ronda parte de 196.
- Claude corrigió en la ronda 7: «Hora de comer» avisaba que no quedaba rato para almorzar aunque ya había pasado un rato libre ese día; en «Cuentas al volver», una cuenta marcada como cerrada seguía cerrada aunque cambiara el monto o aparecieran otros gastos repetidos; los botones de «Guardados que te faltan» se estiraban en el teléfono.
- Para no repetirlo: un aviso de «no queda tiempo» debe mirar también lo que ya pasó del día; la marca de una tarea con monto debe incluir el monto; al terminar una ronda, actualiza el número de funciones en `AGENTS.md`, `README.md` y `contexto/`.
- Lo que estuvo bien y conviene repetir: el análisis previo, el inglés completo, deshacer exacto y ventanas que funcionan sin plan, sin fecha y sin internet.

## Al día (29-12-2026, ronda 8)

- `sitio/` tiene **206 funciones**. La siguiente ronda parte de 206.
- Nuevas: Liberar un día, ¿Qué alcanzo a hacer?, Descanso entre días, Excursión por el día, Hoja del día sin internet, Ruta sin volver atrás, Lugar en el día equivocado, Plata realmente libre, Reconfirmar reservas y Lecciones para el próximo viaje.
- Ampliación sin contar: los plazos de «Pagos y plazos» que vencen hoy o mañana, y los pagos vencidos hace hasta 7 días, aparecen en «Avisos de hoy».
- Las lecciones guardadas viven solo en el equipo (`atlas-r8-lecciones`) y no pasan a otro equipo con la copia cifrada.
- Claude corrigió en la ronda 8: «Descanso entre días» mostraba «undefined» y no podía cambiar la hora si el último plan era una actividad propia (`R8.ocupa` pisaba el campo `a`, que guarda la actividad); «Próximo traslado» avisaba «cambias de ciudad» en un día que «Excursión por el día» ya reconocía como ida y vuelta desde el mismo alojamiento; «Hoja del día» mostraba los planes desordenados si sus horas no seguían el orden de la lista; «Descanso entre días» y «Preparar mañana» tomaban el primer plan de la lista y no el más temprano; «Ruta sin volver atrás» avisaba aunque ya hubiera alojamiento reservado en esos días.
- Para no repetirlo: prueba siempre con actividades propias y reservas, no solo con lugares; no reutilices los campos `p`, `a`, `r` y `h` de un plan para otra cosa; dos avisos no pueden contradecirse, así que revisa los de rondas anteriores al crear uno nuevo; la lista de un día no siempre está en orden de hora, así que ordénala antes de usar «el primero» o de mostrarla.

## Al día (29-12-2026, ronda 9)

- `sitio/` tiene **216 funciones** y 10 animaciones nuevas (`ACM8`). La siguiente ronda parte de 216.
- Nuevas: Lo que viene, Fechas importantes, Suscripciones y pruebas gratis, Cuentas de la casa, Cuotas del viaje, Vales y créditos por vencer, Archivador de boletas, Compras en tu ruta, Versiones del itinerario e Imprescindibles a salvo.
- Los datos viven solo en el equipo (`atlas-r9-*` y la base `atlas-r9-boletas`). No entran en el respaldo ni en la copia cifrada. «Llevar a otro equipo» descarga y carga un archivo sin cifrar que une los datos sin borrar ni duplicar.
- Compras en tu ruta, Versiones e Imprescindibles guardan el identificador del viaje en `v`. Los enlaces a gastos y compras se guardan como `viaje~id`.
- Las funciones 2 a 7 comparten un solo aviso. Sus fechas entran en `NTF.agenda`, pero quedan fuera del envío de avisos con el Atlas cerrado para que nada salga del equipo.
- Límites: con 10 versiones guardadas a mano hay que borrar una antes de restaurar. Si al restaurar sale un país del plan, sus lugares guardados se quitan y quedan en la copia automática.
- Para no repetirlo: los textos dentro de `alt` no se traducen solos (usa `IDM.t`); una palabra suelta como «Luz», «Garantía» o «Entregas» puede tener ya otra traducción, y «Abrir …» u «Hora de …» caen en patrones genéricos.

### Revisión de la ronda 9 (Claude, PR 5)

- Cuentas de la casa: al pasar una cuenta de «Pago automático» a «Pendiente» aparecían como vencidas las de meses anteriores. Ahora lo anterior queda como estaba.
- Cuentas de la casa: elegir «Pago automático» en la lista rápida valía solo para ese mes, aunque la nota dice que vale para todos. Ahora ambos caminos usan `CSA.fija`.
- Vales y créditos por vencer: sus palabras de búsqueda eran un emoji («💝») y no se encontraba por «millas» o «cupón».
- Teléfono: los montos grandes se cortaban en dos líneas («$1.040.0 / 00»).
- «Llevar a otro equipo» ya no exporta datos de viajes borrados, que en el otro equipo caían en el viaje abierto.
- Suscripciones: con el viaje en curso ya no dice «antes de viajar». Boletas: sin montos no muestra «$0».
- Para no repetirlo: si un dato se puede cambiar por dos caminos (formulario y lista rápida), prueba los dos; prueba los montos con pesos chilenos de siete cifras a 390 px; revisa las palabras de búsqueda de cada función nueva.

## Al día (29-12-2026, ronda 10, fase 1)

- `sitio/` tiene **136 destinos, 1.708 lugares, 8 rankings** más la Antártida y **216 funciones**. La Fase 2 parte de esas cifras y empieza cuando este pull request esté unido a `main`.
- Rankings nuevos: ciudades (30), playas (30) y desiertos (25), en `K-<tema>.json` y `F-<tema>-ranking.json`, con la marca `r10`. 34 lugares son nuevos y tienen identificadores como `cl-r10-santiago`.
- «Viajar por tipo de lugar» (`R10T`) lee el campo `tipos` de cada lugar. `R10K` conecta los rankings nuevos con las fichas de país y `ACM9` tiene las cinco animaciones.
- Cada vez que se agreguen o cambien lugares, hay que darles `tipos` y ejecutar `python3 ronda-10/genera-tipos.py` para rehacer `sitio/data/TIPOS.json`. Si un lugar nuevo se conecta con un ranking, también se suma a `R10K.X`.
- `sitio/` tiene 392 archivos de un máximo de 480.
- Para no repetirlo: «Lagos» ya tenía traducción propia por la ciudad, así que las claves `@@.r10t` mandan sobre la traducción general; una búsqueda larga en Google Maps puede abrir otro lugar, por eso conviene probarla; las animaciones de lo que queda bajo el borde de la pantalla deben empezar al verse.

## Al día (29-12-2026, ronda 10, fase 2, primer grupo)

- `sitio/` tiene **136 destinos, 1.765 lugares, 8 rankings** más la Antártida y **216 funciones**. Son 393 archivos de un máximo de 480.
- 57 lugares nuevos: los 13 países de la lista quedaron con 12 o más (Chile, Argentina, Perú, Brasil, Colombia, Ecuador, Bolivia, Uruguay, Paraguay, Egipto, Kenia, Tanzania y Sudáfrica) y Buenos Aires, Berlín, Sídney, Madrid y Toronto tienen dos más cada una. Ids como `cl-r10-valparaiso`.
- Islas y montañas se rehicieron con los 136 destinos y tienen la parte nueva `mas` («También valen la pena»). Lo que salió del top 30 conserva su ficha en `det`. Las fotos nuevas de estos dos rankings están en `F-rankings-mas.json`.
- Todo sale de `ronda-10/fase-2/`: `aplicar_lugares.py`, `rankings.py`, `integrar.py` y luego `ronda-10/genera-tipos.py`, en ese orden. Fuentes en `ronda-10/fuentes-fase-2.md`.
- En `S.json`, la clave `k` admite un tercer dato con la parte del ranking que se abre desde el buscador.
- **Fotos:** 67 de Wikimedia Commons, puestas con `ronda-10/fase-2/poner_fotos.py`. Todos los lugares nuevos tienen foto y quedan 24 antiguos sin una (lista en `ronda-10/fuentes-fase-2.md`).
- **Falta de la Fase 2:** la foto de Dhigurah, ubicaciones aproximadas y los demás países con menos de 12 lugares.

## Al día (29-12-2026, ronda 10, fase 2, segundo grupo)

- `sitio/` tiene **136 destinos, 1.824 lugares, 8 rankings** más la Antártida y **216 funciones**. Son 393 archivos de un máximo de 480.
- 59 lugares nuevos: 14 destinos de Centroamérica y el Caribe quedaron con 12 (AW, BB, BS, BZ, CR, CW, DO, GT, HN, JM, NI, PA, PR, SV). Datos en `ronda-10/fase-2/lugares_2.py`; se aplican con `python3 aplicar_lugares.py lugares_2`, luego `ubicaciones.py` y `ronda-10/genera-tipos.py`.
- **Cuba queda en 6 a propósito:** su aviso dice que no se viaje por ahora. Se puso al día con el aviso británico y europeo del 28-12-2026. No agregar lugares hasta que cambie.
- **Ubicaciones:** se compararon las 750 aproximadas con Wikipedia. 125 lugares de un solo punto quedaron confirmados y 4 zonas que estaban lejos se corrigieron. Quedan 637 aproximadas, casi todas zonas extensas (parques, islas, lagos, valles, rutas) o fichas que juntan varios sitios.

## Al día (29-12-2026, ronda 10, fase 2, tercer grupo)

- `sitio/` tiene **136 destinos, 1.878 lugares, 8 rankings** más la Antártida y **216 funciones**.
- 54 lugares nuevos en 20 destinos de África, Indonesia y Oceanía (BW, MA, MU, NA, ID, CK, FJ, FM, KI, MH, NC, NU, PF, PG, PW, SB, TO, TV, VU, WS). Datos en `ronda-10/fase-2/lugares_3.py`; se aplican con `python3 aplicar_lugares.py lugares_3`.
- **Todos los destinos tienen 12 lugares o más, salvo Cuba (6), a propósito.** Con eso termina la parte de lugares de la Fase 2.
- **Fotos:** 110 de los 113 lugares nuevos ya tienen la suya, de Wikimedia Commons, puestas con `poner_fotos.py`. Autores y licencias en `ronda-10/fuentes-fase-2.md`.
- **Falta de la Fase 2:** 27 lugares sin foto libre que sirva: 24 antiguos y 3 nuevos (Las Flores y El Cuco, Funafala, Punta del Millón de Dólares).

## Ronda 10, Fase 3: ocho destinos nuevos (30-12-2026)

- `sitio/` tiene **144 destinos, 1.999 lugares, 8 rankings** más la Antártida y **216 funciones**. Son 409 archivos de un máximo de 480.
- Nuevos: Hong Kong, Macao, Kazajistán, Kirguistán, Tayikistán (en vez de Catar), Azerbaiyán, Andorra y Moldavia.
- Para sumar un país: datos en `ronda-10/fase-3/paises.py`, `lugares.py` y `hoteles.py`; `armar.py` los pone en todos los archivos; `genera-tipos.py`; y `comparar_pais.py` dice qué falta frente a un país completo.
- Fuentes y lo que quedó por confirmar: `ronda-10/fuentes-fase-3.md`.
- 119 de los 121 lugares nuevos tienen foto de Wikimedia Commons con autor y licencia. Sin foto: `kz-mus` y `g-az-4`.

## Aviso de Medio Oriente (30-12-2026)

- Omán, Emiratos, Jordania, Egipto y Turquía muestran que la Cancillería de Chile recomienda evitar los viajes a la región (13-10-2026), con enlace al aviso oficial y lo que dice el Reino Unido.
- Sale de `ronda-10/avisos/poner_avisos.py`. Revisar el enlace antes de cada entrega: si la Cancillería lo levanta, hay que quitarlo.
- `meta.alert` admite ahora un enlace opcional: `u:[texto, dirección]`.

## Ronda 10, Fase 4: ocho destinos nuevos (30-12-2026)

- `sitio/` tiene **152 destinos, 2.112 lugares, 8 rankings** más la Antártida y **216 funciones**. Son 425 archivos de un máximo de 480.
- Nuevos: Turcas y Caicos, Islas Caimán, San Vicente y las Granadinas, San Cristóbal y Nieves, Mónaco, San Marino, Esuatini y Mozambique.
- Mozambique queda en el centro y el sur: no hay lugares en Cabo Delgado, ni en Memba y Eráti (Nampula), ni en Mecula, Marrupa y Nipepe (Niassa).
- Datos en `ronda-10/fase-4/`. `armar.py` parte de `bcf3aef`. Después: `genera-tipos.py`, `comparar_pais.py` y `rankings.py`.
- Fuentes y lo que quedó por confirmar: `ronda-10/fuentes-fase-4.md`.
- 102 de los 113 lugares nuevos tienen foto libre, con autor y licencia. Los otros 11 quedan sin foto: no hay una libre que muestre el lugar.
- Portada en teléfonos (30-12-2026): el nombre del país siempre empieza debajo de la píldora de distancia. Se achica solo si hace falta, el globo del vuelo usa el espacio libre y, en pantallas bajas, los botones van en una fila que se desliza. Está en `ronda-10/fase-4/portada.py`, que va después de `armar.py`. Probado con los 152 destinos.
- Islas: Turcas y Caicos entra al top 30 con los 20 puntos que ya tenía. Holbox sale y conserva su ficha.

## Ronda 10, Fase 5: diez funciones y diez animaciones (30-12-2026)

- `sitio/` tiene **152 destinos, 2.112 lugares, 8 rankings** más la Antártida y **226 funciones**.
- Funciones: ¿Qué viaje me calza?, La ciudad en 1, 2 o 3 días, Mes ideal de playa, Mar seguro, Saltar entre islas, Subir de a poco, Preparar la caminata, Noche en el desierto, Noches de estrellas y Mi colección.
- Código en `R10`; las diez animaciones nuevas, en `ACM9`. Datos en `atlas-r10-*`, también en «Llevar a otro equipo». Las claves de `R10.VIA` guardan un registro por viaje: leer con `R10.lee(k)` y grabar con `R10.gr(k,v)`, que usan el viaje abierto.
- Revisión y correcciones de Claude: al final de la sección 9 de `analisis-ronda-10.md`.
- Un aviso nuevo en Inicio: altura de las noches que sube rápido. Se puede callar y vuelve si cambian las alturas.
- Fuentes y diferencias con funciones parecidas: `analisis-ronda-10.md`, sección 9.
- No se agregaron países, fotos, restaurantes ni hoteles.

## Prompt Maestro, Fase 1: evolucionar el planificador (30-12-2026, revisada)

- Siguen **226 funciones** y 152 destinos: se completó lo que ya existía.
- Viajes: crear con fecha, viajeros y notas; duplicar (copia también lo que R10 guarda aparte por viaje); notas del viaje, que se conservan al sumar un respaldo o volver a una versión.
- «Añadir a un día» desde la ficha: elige viaje y día, muestra el día en que ya está y se puede deshacer. En teléfono el botón dice «+ Día».
- Actividades: duración y costo estimado, que se pueden corregir; suman por día y la duración va al calendario.
- Gastos: lo estimado se guarda en `gastos.E`, aparte de `gastos.L`. **Nunca mezclarlos**: más de veinte funciones suman `L` como dinero ya gastado (saldos entre personas, efectivo, avisos de presupuesto). «Ya lo pagué» (`GAS.paga`) pasa uno a `L` con el cambio de hoy.
- El cambio se fecha solo si se conoce el día (`cambio-dia`) y la moneda es otra.
- Reservas: dirección con Google Maps, enlace https, monto y moneda de una lista. Un monto que no se entiende no se guarda en silencio.
- Equipaje: «Copiar esta lista a otro viaje» lleva lo agregado y lo quitado, sin marcas.
- Clima: viento en el pronóstico y aviso propio si Open-Meteo responde 429. El clima habitual se rotula como no pronóstico.
- Compartir es una copia del momento, sin cuentas ni sincronización.
- Animaciones con `MOV.quieto()`: portada con movimiento suave (respeta el encuadre de las fotos verticales), trazo de la ruta, itinerario y barras. Las dos últimas solo al entrar, no con cada cambio.
- Ojo: `.rev` ya es una clase de Revisión (rejilla). El itinerario usa `.entra`. Antes de crear una clase corta, buscarla.
- Pruebas: `python3 pruebas/fase1.py` y, con el sitio servido, `node pruebas/fase1-navegador.mjs`.
- Sin probar: pronóstico y viento en vivo, teléfonos reales, Safari y Firefox.

## Prompt Maestro, Fase 1: huecos que quedaban (31-12-2026)

- Siguen **226 funciones** y 152 destinos. No se rehizo el sitio ni se cambió el diseño.
- Clima: para fechas fuera de los 16 días de pronóstico, Open-Meteo histórico (`archive-api`, 2016–2025) muestra el promedio de ese día del calendario. Se rotula «Promedio histórico» y se dice que no es un pronóstico. El clima editorial de la época sigue debajo. El pronóstico de esta semana y el promedio histórico se piden a la vez. Caché en `atlas-clima-hist`, fuera del respaldo. Si hay 429 o no hay red, queda el último promedio o el clima habitual. El calendario del día también muestra ese promedio.
- Presupuesto: en la vista de presupuesto aparecen el monto por día y por viajero, con la moneda que ya usa el Atlas.
- Ruta del día: minutos aproximados a pie o en auto, en línea recta. Sigue sin ser una ruta óptima.
- Itinerario en PDF: suma notas del viaje, reservas sin códigos y la lista de equipaje.
- No se tocaron monedas, no se agregó MapLibre ni OSRM, no hay cuentas ni sincronización.
- Pruebas: `python3 pruebas/fase1.py` y, con el sitio servido, `node pruebas/fase1-navegador.mjs`. El pronóstico y el promedio histórico se vieron en vivo en Chrome.
- Revisión de Claude (PR 16): Open-Meteo cuenta diez años de datos como muchas consultas. Con 8 lugares responde, pero lo que se pida en el minuto siguiente recibe 429 (probado en vivo). Por eso el histórico se pide una sola vez por lugar, no vence y «Actualizar clima» no lo repite; los pedidos van de a uno (`CLI.hist`). No cambiarlo.
- También se corrigió: «Consultando…» que no terminaba, viajes pasados que pedían el histórico, minutos absurdos en tramos largos (se estima hasta 12 km a pie y 60 en auto), fechas del PDF y qué incluye el presupuesto por día.
- El PDF del itinerario sale siempre en español, también desde la página en inglés: es así desde antes.
- Prueba nueva, sin internet: `node pruebas/clima-historico.cjs`.
- Sin probar: teléfonos reales, Safari y Firefox.

## Fase 2, etapa 1: visas, inglés y tablet (31-12-2026)

- Siguen 226 funciones y 152 destinos. No se borró contenido.
- Visas para pasaporte chileno: revisadas con pasaporte.cl y, donde se pudo, con la fuente oficial. `G.json` manda; `req` de cada país, los bloques `R-*.json` y `DIP` deben decir lo mismo. `python3 pruebas/visas.py` lo comprueba.
- Quedan nueve visas marcadas sin confirmar: Andorra, Dominica, Islas Salomón, Mozambique, Namibia, Niue, Nueva Caledonia, Reunión y Suazilandia, además de los costos que dicen «sin confirmar».
- Inglés: los textos de Rankings deben estar en `D-rankings-en.json`. Unos 270 solo estaban en los archivos de continente y salían en español si ese continente no estaba abierto. El `alt` de las fotos ahora también se traduce.
- Tablet: bloque de estilos «tablet (fase 2, etapa 1)». Horizontal (900 a 1180 px): el menú completo cabe. Vertical: meses en dos filas y número de avisos junto a su icono.
- Los scripts de `fase-2/etapa-1/` ya están aplicados: `visas.py` no se vuelve a correr sobre `main`.
- Pruebas: `python3 pruebas/visas.py`, `python3 pruebas/fase1.py`, `node pruebas/fase1-navegador.mjs` y `node pruebas/etapa1-navegador.cjs`.
- Sin probar: tablets y teléfonos reales, Safari y Firefox.

## Limpieza: sin colores por país (31-12-2026)

- Siguen **226 funciones** y 152 destinos. No se agregó ninguna función ni se cambiaron datos de países.
- Se quitó el tema adaptativo (`TEM`): la paleta por bandera, el panel del botón de modo y la franja de colores de arriba. La página usa solo el tema claro y el oscuro, con los colores de siempre, en todas las pestañas y países.
- Las banderas (iconos, circle-flags, listas y tarjetas) se quedan. El botón de sol/luna vuelve a cambiar solo entre claro y oscuro, y sigue respetando `prefers-color-scheme`.
- El álbum, el resumen de Mi viaje y la imagen para compartir usan el azul del Atlas, sin franja de bandera.
- `--rl` y `--rd` siguen en `:root` con el azul del Atlas (`#0066cc` / `#4da3ff`). `setCol` sigue pintando el color de cada región.
- La clave `atlas-tema` de `localStorage` se borra al iniciar. Un respaldo antiguo que la traiga se carga y se ignora. `sessionStorage` `atlas-tema` de Mi viaje (el tema de funciones) no se tocó.
- `TEM` no estaba en `ORG.N` ni en `ORG.T`. El total de funciones no cambia.
- Fuera de `sitio/` quedan paletas viejas, sin borrar: `ronda-10/fase-3/paleta.json` y `ronda-10/fase-4/paleta.json`. `paleta.py` no está en este repositorio.
- Prueba nueva: `node pruebas/sin-colores-pais.cjs`.
- Sin probar: teléfonos reales, Safari y Firefox.
