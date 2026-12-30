# Qué es el Atlas y qué ya tiene

Lectura de referencia. No repitas funciones ni animaciones que ya existen.

A estas 161 se suman 10 (171 en total): Desayuno del hotel (DSY), Cierra este día (TKY), Efectivo que sobra (EFS), Último pedido (UPD), Llegada tarde al hotel (LLT), Recoger la lavandería (RLV), ¿Me alcanzan los remedios? (MAR), Mañana cambias de hotel (HCM), Código de acceso (CAC) y Encuentro del tour (ETR).

Y 10 más (181 en total, 29-12-2026): ¿A qué hora salgo? (HSA), Horarios que chocan (CHO), Lo que quedó pendiente (QPD), Voy atrasado (ATR), Planes sin luz de día (OSC), Espera con maletas (HUE), Qué cambia en el próximo país (CPA), Antes de dejar el país (ULP), Días sin gastos anotados (GSV) y ¿Me alcanza el efectivo? (EFA). Ayudas comunes en `R5`; animaciones en `ACM4`.

Y 5 más (186, ronda 6): Ordenar mi día (ODI), ¿Para dónde me alcanza? (ALC), Comparar dos destinos (CDO), Modo en la calle (CLL) y Película del viaje (PEL). Ayudas en `R6`; claves `atlas-r6-*`.

Y 10 más (196 en total, ronda 7): Hora de comer (HDC), ¿En cuánto termino? (PRY), Gastos repetidos (GRP), Ritmo de tus días (RIT), Próximo traslado (PTR), Noches por resolver (NOC), Antes de cada parada (CNS), Guardados que te faltan (GCH), Intercambiar dos días (ICD) y Cuentas al volver (CVU). Ayudas en `R7`; animaciones en `ACM6`; claves `atlas-r7-*`. Las ideas descartadas y las que quedan para otra ronda están en `analisis-ronda-7.md`.

Y 10 más (206 en total, ronda 8): Liberar un día (LBD), ¿Qué alcanzo a hacer? (QAL), Descanso entre días (DED), Excursión por el día (EXD), Hoja del día sin internet (HSR), Ruta sin volver atrás (RVA), Lugar en el día equivocado (LEQ), Plata realmente libre (PRL), Reconfirmar reservas (RCR) y Lecciones para el próximo viaje (LEC). Ayudas en `R8`; animaciones en `ACM7`; claves `atlas-r8-*`. `R8P` amplía «Pagos y plazos» con un aviso en «Avisos de hoy» y no cuenta como función. Las ideas descartadas y las que quedan para otra ronda están en `analisis-ronda-8.md`.

Y 10 más (216 en total, ronda 9): Lo que viene (LQV), Fechas importantes (FIM), Suscripciones y pruebas gratis (SUS), Cuentas de la casa (CSA), Cuotas del viaje (CUO), Vales y créditos por vencer (VCR), Archivador de boletas (ABO), Compras en tu ruta (CRU), Versiones del itinerario (VER) e Imprescindibles a salvo (IMS). Ayudas en `R9`; animaciones en `ACM8`; claves `atlas-r9-*`; archivos de boletas en la base IndexedDB `atlas-r9-boletas`. `R9A` agrupa los avisos y `R9L` («Llevar a otro equipo») exporta y une los datos; ninguno cuenta como función. Detalle en `analisis-ronda-9.md`.

Ronda 10, fase 1 (siguen 216 funciones): rankings de ciudades, playas y desiertos, y «Viajar por tipo de lugar» en Mundo y Explorar. El código está en `R10T` y `R10K`; las cinco animaciones, en `ACM9`. No guarda datos nuevos. Detalle en `analisis-ronda-10.md`.

Ronda 10, fase 5 (226 funciones, 30-12-2026): ¿Qué viaje me calza? (QVC), La ciudad en 1, 2 o 3 días (C13), Mes ideal de playa (MIP), Mar seguro (MRS), Saltar entre islas (SAI), Subir de a poco (SDP), Preparar la caminata (PCM), Noche en el desierto (NDE), Noches de estrellas (NES) y Mi colección (MCL). Ayudas en `R10`; animaciones en `ACM9`; claves `atlas-r10-*`. Detalle en `analisis-ronda-10.md`.

## 2. De qué trata el proyecto

- Es una guía de viajes personal, en una sola página web: **152 destinos** de todos los continentes con **2.112 lugares**, más la Antártida, y ocho rankings (ciudades, playas, desiertos, islas, montañas y treks, castillos con gótico y museos, termas, música y vinilos).
- Cada país tiene lugares, comida, restaurantes, hoteles en tres niveles (low, mid, lujo), itinerario, presupuesto, mejor época, requisitos de llegada, mapa y fotos.
- **«Mi viaje»** es la parte más usada: acompaña a la persona antes, durante y después del viaje con **226 funciones**.
- Iván viaja desde Chile, con el peso chileno (CLP) como moneda base. Primer viaje previsto: China, y luego Japón y Corea del Sur.
- El sitio está en Cloudflare Workers como archivos estáticos y es **público**. Iván sube cada versión a mano.
- En los dictados de Iván, «la tienda» quiere decir el Atlas.


## 4. Las 161 funciones que ya existen (no las repitas)

«Mi viaje» se acaba de reordenar: parte en **Inicio**, que muestra lo que toca ahora según la etapa (planeando, en viaje o de vuelta), los avisos y los accesos favoritos. Todo lo demás está en diez temas:

- **Planear** (22): Plan; Calendario; Revisión; Horario del día; Cuenta regresiva del viaje; Mover el viaje; Mis viajes; Reservas que abren con fecha; Tus lugares; Lugares por ciudad; Buscar y reservar; Opciones; Buscar en mi viaje; Compartir tu plan; Votación del grupo; Repartir al grupo; Plan B para días de lluvia; Semana y cronograma; Tablero de ideas; Pasar a Google Calendar; Llevar a Notion; Buscar un vuelo.
- **Reservas y papeles** (10): Reservas; Pegar una reserva; Pagos y plazos; Documentos; Visas y salud; Días permitidos; Antes de salir; Aduana y regreso a Chile; Vigencia del pasaporte; Permisos electrónicos de entrada.
- **Vuelo y maleta** (18): Día del vuelo; Check-in del vuelo; Asiento y puerta; ¿De qué lado me siento?; Escala larga; Respira; Plan contra el jet lag; Hora de dormir en destino; Cambios de hora; Equipaje; ¿Cabe en la cabina?; Peso de la maleta; ¿Va contigo o en la maleta?; Etiqueta para la maleta; Equipaje en consigna; Baterías y power banks en vuelo; Envío de maletas entre hoteles; Maletas despachadas y reclamo.
- **Día a día** (21): Hoy; Preparar mañana; Clima de mañana; Clima; Feriados del país; ¿Qué me pongo hoy?; Tiempo libre; ¿Qué hacemos ahora?; Que decida la ruleta; ¿A quién le toca?; ¿Llevo todo?; Dejar el hotel; ¿Dónde lo guardé?; ¿Cuándo lavo la ropa?; Temporizadores; Sonidos para dormir; Luz de noche; Herramientas; Conversor rápido de medidas; Cosas prestadas y arriendos; Horarios de cierre y último acceso.
- **Moverse** (15): Volver al hotel; Último metro o bus; Hora de volver; Volver aquí; Cerca de mí; ¿Cuánto me demoro caminando?; ¿Cuánto falta en la fila?; ¿Qué tan lejos estoy de casa?; Traslados; Tarjeta de transporte; Viaje en auto; Color y patente del auto; Salida de metro y punto de encuentro; Trenes de alta velocidad y andén; Pases y abonos por horas o días.
- **Hablar y conectarse** (20): Frases; Traducir; Muéstralo con dibujos; Pizarra; Letrero grande; Deletrear; Lupa; Costumbres y etiqueta local; Wifi guardado; Códigos QR; ¿Me alcanzan los datos?; ¿Alcanza el internet?; Ahorro de batería; ¿Cuántas cargas me quedan?; Enchufes y voltaje; Apps y pagos antes de aterrizar; Avisar en casa; Buena hora para llamar a casa; Contactos del viaje; Tarjeta de alergias y dieta.
- **Dinero** (21): Gasto del día; Gastos; Efectivo; Presupuesto; ¿Cuánto llevo gastado?; Propinas; Casa de cambio; ¿En qué moneda pago?; ¿Es caro?; ¿Cuál conviene más?; Chuleta de precios; Dividir la cuenta por plato; Compras; Regalos pendientes; Plata por recuperar; Ahorrar para el viaje; Tax-free y devolución de IVA; Tallas de ropa y calzado; Tarjetas bancarias y aviso de viaje; Tus bancos; Recibos y garantías de compras.
- **Salud y seguridad** (13): Emergencias del país; Si algo sale mal; Señal de ayuda; Objetos perdidos; A mano; Estafas comunes; Agua y comida segura; Vacunas; Remedios; Remedios allá; Protector solar; Agua del día; Seguro de viaje y asistencia.
- **Comida y recuerdos** (15): Nota rápida; Diario; Racha de días de viaje; Resumen; Carta para después; Platos; Luz para fotos; Reto de fotos; Lo mejor del viaje; Logros; Cuántos destinos me faltan; Bingo de viaje; ¿Cuál es más caro?; Respaldo de fotos y espacio; Tiendas de conveniencia.
- **Avisos y ajustes** (6): Avisos de hoy; Recordatorios; Notificaciones; Avisos con el Atlas cerrado; Silencio total; Fondo de pantalla.

Iván hizo quitar **Regla** y **Memorice de banderas**: no las propongas otra vez. Prefiere **utilidad diaria mientras viaja** y que **la página avise sola**, sin que él tenga que ir a mirar.


## 5. Las animaciones que ya existen (no las repitas)

- Página: avión que cruza según cuánto bajas; onda en el punto que tocas; salto del icono de la barra; precios que dan la vuelta al cambiar de nivel; estrellas fugaces y destello de sol en la portada; cohete para volver arriba; tren al pie; huellas en Ruta; vapor en Comer y sueño en Dormir; maleta que rueda según lo que falta; brújula en la portada; avión al cambiar de país; ondas de agua en destinos con costa; sello de pasaporte al visitar un país; bandera que ondea; tarjetas que aparecen al bajar; mapa con impulso.
- Mi viaje: ventanas que nacen de su botón; listas que se acomodan; fichas que se reordenan; tablero de aeropuerto; balanza de maleta; franja de luz del día; brújula que busca el rumbo; línea que lee el QR; objetos que saltan a la maleta; monedas al sumar un gasto; avión de papel al copiar; días del calendario que se encienden; medallas que giran; naipes en ideas; auto que maneja y descansa; batería que se llena; sol o luna que sube; ruleta, respiración, carta, bingo y frasco de ahorro.
- De tu tercera entrega (objeto `ACM3`): tarjeta que se levanta al arrastrar y se posa al soltar, columna que recibe, marca de hoy en la semana, barras que crecen en el cronograma, descarga lista, códigos de aeropuerto, marcadores de mapa, plazo que vence y cambio de vista del calendario.
- De tu segunda entrega (objeto `ACM2`): destello al cambiar una cifra, sello al aprobar, agrandar la tarjeta para mostrar, respiro de tiempo crítico, sacudida al faltar un dato, pulso del filtro, fila recién agregada, lista que deja de estar vacía, avance de etapa y aviso que se desliza.
- De tu primera entrega (objeto `ACM`): pulso de aviso urgente, barra de progreso, línea bajo la pestaña activa, tilde al guardar, asiento al completar, giro al convertir, semáforo del medidor, apertura de acordeones, entrada escalonada de tarjetas y salida al borrar.

Las 10 nuevas deben ser sutiles, estilo Apple, y **ayudar a entender algo** (un cambio, un progreso, un aviso), no solo adornar.

