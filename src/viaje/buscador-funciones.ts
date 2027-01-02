import { FJA } from '../animaciones/movimientos-sueltos';
import { store } from '../nucleo/almacen';
import { $, h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { planCodes } from '../nucleo/plan';
import { AGU } from './agua';
import { AVC } from './avisar-en-casa';
import { AVI } from './avisos';
import { CIE } from './avisos-cerrado';
import { CGA } from './bateria-externa';
import { BIN } from './bingo';
import { BMV } from './buscar-en-mi-viaje';
import { CAB } from './cabina';
import { CMN } from './caminando';
import { CRT } from './carta-para-despues';
import { CHK } from './check-in';
import { CHU } from './chuleta-precios';
import { QRU } from './codigos-qr';
import { COM } from './compartir';
import { LOK } from './consigna';
import { CTO } from './contactos';
import { UNI } from './cual-conviene';
import { CUP } from './cuenta-por-plato';
import { CTR } from './cuenta-simple';
import { DAT } from './datos-moviles';
import { DEJ } from './dejar-hotel';
import { DEL } from './deletrear';
import { DIP } from './dias-permitidos';
import { PIC } from './dibujos';
import { DND } from './donde-lo-guarde';
import { HAL } from './encontrar-destino';
import { ENC } from './encontrar-funciones';
import { CRO } from './es-caro';
import { ESC } from './escala-larga';
import { ETQ } from './etiqueta-maleta';
import { FON } from './fondo-de-pantalla';
import { HER } from './herramientas';
import { HSU } from './hora-de-dormir';
import { RET } from './hora-de-volver';
import { HRR } from './horario-del-dia';
import { INC } from './inicio';
import { CAR } from './juego-de-precios';
import { FIL } from './la-fila';
import { LAD } from './lado-del-avion';
import { LAV } from './lavado';
import { LEJ } from './lejos-de-casa';
import { LTR } from './letrero';
import { LLM } from './llamar-a-casa';
import { LLV } from './llevo-todo';
import { TOP } from './lo-mejor';
import { LUP } from './lupa';
import { LNO } from './luz-de-noche';
import { LUF } from './luz-para-fotos';
import { CBN } from './medidas-cabina';
import { DCC } from './moneda-local';
import { MOF } from './mover-viaje';
import { NTF } from './notificaciones';
import { ORG } from './organizador';
import { PEG } from './pegar-reserva';
import { PES } from './peso-maleta';
import { PIZ } from './pizarra';
import { RCP } from './plata-por-devolver';
import { MNN } from './preparar-manana';
import { AVG } from './previsto-y-gastado';
import { PRG } from './progreso';
import { SPF } from './protector-solar';
import { NET } from './prueba-internet';
import { QHA } from './que-hacemos-ahora';
import { ROP } from './que-ponerse';
import { RAC } from './racha';
import { RCD } from './recordatorios';
import { RGL } from './regalos';
import { REM } from './remedios';
import { REP } from './repartir';
import { AIR } from './respirar';
import { FRT } from './reto-de-fotos';
import { GIR } from './ruleta';
import { AUX } from './senal-de-ayuda';
import { MAL } from './si-algo-sale-mal';
import { SIL } from './silencio';
import { RUI } from './sonidos';
import { TAE } from './tarjeta-embarque';
import { TTR } from './tarjeta-transporte';
import { TAX } from './taxi';
import { TMP } from './temporizadores';
import { TRD } from './traducir';
import { TUR } from './turnos';
import { TRI } from './varios-viajes';
import { AUT } from './viaje-en-auto';
import { VIS } from './vistas';
import { VOL } from './volver-aqui';
import { VOT } from './votacion';

/* ===== cinco funciones: buscador de funciones, revisión del viaje, día del vuelo, avisar en casa y logros ===== */

/* --- buscador: todas las partes de Mi viaje en un solo lugar; las fijadas van primero entre las pestañas --- */
export const FUN = {
  /* [parte, nombre, para qué sirve, icono, otras palabras, acción si no es una pestaña] */
  G: [
    [
      'Antes del viaje',
      [
        [
          'plan',
          'Plan',
          'Países, días y costo total',
          '🗺️',
          'ruta itinerario presupuesto pdf imprimir respaldo sin internet offline sincronizar telefono computador vincular',
        ],
        ['revision', 'Revisión', 'Qué falta o choca en tu viaje', '🔎', 'errores problemas alertas pendientes'],
        [
          'lugares',
          'Tus lugares',
          'Agrega sitios propios o impórtalos de Google Maps',
          '📍',
          'importar takeout guardar direccion',
        ],
        ['traslados', 'Traslados', 'Cómo ir de una ciudad a otra', '🚆', 'tren bus auto avion barco distancia'],
        ['buscar', 'Buscar y reservar', 'Vuelos, hoteles y actividades', '🛎️', 'booking klook getyourguide pasajes'],
        [
          'opciones',
          'Opciones',
          'Compara hoteles, vuelos o tours y elige',
          '⚖️',
          'comparar alternativas precio barato decidir',
        ],
        ['reservas', 'Reservas', 'Tus códigos de vuelos, hoteles y entradas', '🎫', 'pasaporte codigo hotel'],
        [
          '',
          'Pegar una reserva',
          'Pega el correo y se anota sola',
          '📋',
          'importar confirmacion email copiar booking automatico',
          () => PEG.abre(),
        ],
        [
          'pagos',
          'Pagos y plazos',
          'Qué falta pagar y hasta cuándo cancelar gratis',
          '⏳',
          'cuota saldo vencimiento cancelacion fecha limite recordatorio',
        ],
        [
          '',
          'Mover el viaje',
          'Cambia la fecha y corre todos los días',
          '↔️',
          'postergar adelantar cambiar fechas partida',
          () => MOF.abre(),
        ],
        [
          '',
          'Cuenta regresiva del viaje',
          'Cuántos días faltan para partir',
          '⏲️',
          'contador dias faltan partida cuenta regresiva',
          () => CTR.abre(),
        ],
        [
          'guia',
          'Visas y salud',
          'Qué pide cada país, vacunas y enchufes',
          '🛂',
          'vacuna enchufe adaptador voltaje embajada',
        ],
        [
          '',
          'Días permitidos',
          'Cuánto puedes quedarte en cada país',
          '🛂',
          'schengen visa 90 180 limite estadia turista migracion',
          () => DIP.abre(),
        ],
        ['documentos', 'Documentos', 'Copias guardadas solo en este equipo', '📁', 'pasaporte seguro foto carnet'],
        ['tramites', 'Antes de salir', 'Cosas por resolver, con su plazo', '✅', 'tareas pendientes lista'],
        ['equipaje', 'Equipaje', 'Qué llevar según el clima', '🧳', 'maleta valija ropa'],
        [
          '',
          '¿Cabe en la cabina?',
          'Tu maleta contra el límite de la aerolínea',
          '📐',
          'medidas equipaje de mano centimetros carry on tamano',
          () => CBN.abre(),
        ],
        [
          '',
          'Peso de la maleta',
          'Cuánto pesa tu lista y cuánto te queda',
          '⚖️',
          'kilos limite aerolinea bodega sobrepeso',
          () => PES.busca(),
        ],
        [
          '',
          '¿Va contigo o en la maleta?',
          'Baterías, líquidos, tijeras y más',
          '🛃',
          'cabina bodega equipaje de mano prohibido power bank wh avion seguridad',
          () => CAB.abre(),
        ],
        [
          '',
          'Etiqueta para la maleta',
          'Con tu contacto y un QR, para imprimir',
          '🏷️',
          'equipaje perdido nombre imprimir',
          () => ETQ.abre(),
        ],
        [
          '',
          '¿De qué lado me siento?',
          'Por qué ventana entra el sol en tu vuelo',
          '☀️',
          'asiento avion ventana ventanilla sol',
          () => LAD.abre(),
        ],
        [
          '',
          'Repartir al grupo',
          'Habitaciones, equipos o turnos al azar',
          '🛏️',
          'pieza sorteo amigos dividir',
          () => REP.abre(),
        ],
        [
          '',
          'Votación del grupo',
          'Voto secreto en un solo teléfono',
          '🗳️',
          'votar elegir decidir amigos',
          () => VOT.abre(),
        ],
        [
          '',
          'Carta para después',
          'Escríbete ahora y léela al volver',
          '💌',
          'capsula del tiempo recuerdo sobre futuro',
          () => CRT.abre(),
        ],
        [
          '',
          'Mis viajes',
          'Planea más de un viaje sin mezclarlos',
          '🧭',
          'varios nuevo cambiar',
          () => {
            VIS.ver('plan');
            TRI.abre();
          },
        ],
        [
          '',
          'Compartir tu plan',
          'Enlace, código QR o WhatsApp',
          '🔗',
          'amigos enviar mandar correo',
          () => COM.abre(),
        ],
      ],
    ],
    [
      'Durante el viaje',
      [
        ['hoy', 'Hoy', 'Lo que toca cada día', '📅', 'dia ahora cerca'],
        [
          '',
          '¿Qué hacemos ahora?',
          'Ideas según el tiempo que tienes',
          '🎲',
          'aburrido sugerencia panorama ruleta libre',
          () => QHA.abre(),
        ],
        [
          '',
          '¿Cuánto falta en la fila?',
          'Calcula tu espera según cómo avanza',
          '⏳',
          'cola esperar migracion museo',
          () => FIL.abre(),
        ],
        [
          '',
          '¿Alcanza el internet?',
          'Mide el wifi y dice para qué sirve',
          '📶',
          'velocidad wifi megas videollamada conexion',
          () => NET.abre(),
        ],
        [
          '',
          'Señal de ayuda',
          'SOS con sonido y luz',
          '🆘',
          'emergencia silbato morse perdido auxilio',
          () => AUX.abre(),
        ],
        [
          '',
          'Deletrear',
          'Dicta códigos y apellidos letra por letra',
          '🔠',
          'alfabeto alfa bravo telefono codigo',
          () => DEL.abre(),
        ],
        [
          '',
          '¿Qué tan lejos estoy de casa?',
          'Kilómetros, dirección y hora allá',
          '🧭',
          'distancia kilometros hogar',
          () => LEJ.abre(),
        ],
        [
          '',
          '¿Cuánto me demoro caminando?',
          'Minutos a pie según la distancia',
          '🚶',
          'caminar cuadras metros tiempo a pie',
          () => CMN.abre(),
        ],
        [
          '',
          'Que decida la ruleta',
          'Quién paga, dónde comer o qué hacer',
          '🎡',
          'sorteo azar girar elegir decidir',
          () => GIR.abre(),
        ],
        [
          '',
          'Letrero grande',
          'Tu teléfono como cartel luminoso',
          '🪧',
          'aeropuerto nombre led grupo encontrar',
          () => LTR.abre(),
        ],
        [
          '',
          'Respira',
          'Para la turbulencia, los nervios o dormir',
          '🫧',
          'ansiedad miedo volar calma avion relajar',
          () => AIR.abre(),
        ],
        [
          '',
          'Preparar mañana',
          'A qué hora levantarte y qué dejar listo',
          '🌙',
          'alarma despertar noche ropa dormir',
          () => MNN.abre(),
        ],
        [
          '',
          'Hora de dormir en destino',
          'Referencia horaria para los primeros días',
          '🌛',
          'jet lag horario dormir adaptarse reloj',
          () => HSU.abre(),
        ],
        [
          '',
          'Hora de volver',
          'Cuenta regresiva para no perder el bus o el barco',
          '⏱️',
          'temporizador alarma crucero grupo encuentro atrasado',
          () => RET.abre(),
        ],
        [
          '',
          'Contactos del viaje',
          'Llama o escribe con un toque',
          '📇',
          'telefono hotel guia chofer whatsapp agenda',
          () => CTO.abre(),
        ],
        ['vuelo', 'Día del vuelo', 'A qué hora salir de casa', '🛫', 'aeropuerto avion puerta salir'],
        [
          '',
          'Escala larga',
          'Si alcanza para salir del aeropuerto',
          '🛬',
          'conexion transito espera aeropuerto layover',
          () => ESC.abre(),
        ],
        [
          '',
          'Asiento y puerta',
          'Tarjeta grande para el aeropuerto',
          '🪑',
          'embarque vuelo numero letra grande',
          () => TAE.abre(),
        ],
        ['calendario', 'Calendario', 'El viaje en vista de mes', '🗓️', 'fechas feriados festivos'],
        ['clima', 'Clima', 'Pronóstico de cada ciudad', '🌤️', 'lluvia tiempo temperatura'],
        [
          'frases',
          'Frases',
          'Lo básico en el idioma de allá, con voz',
          '💬',
          'traducir hablar idioma alergia dieta comida',
        ],
        ['mano', 'A mano', 'Hora de allá, luz y emergencias', '🆘', 'policia ambulancia bomberos reloj'],
        [
          'herr',
          'Herramientas',
          'Propina, tallas, medidas y cartel para el taxista',
          '🧰',
          'taxi zapatos ropa cambio de hora jet lag convertir direccion',
        ],
        [
          '',
          'Silencio total',
          'Apaga sonido y vibración de las funciones',
          '🔇',
          'mute callar vibrar sonido apagar',
          () => SIL.abre(),
        ],
        [
          '',
          'Viaje en auto',
          'Bencina, horas al volante y peajes',
          '⛽',
          'gasolina combustible nafta kilometros arriendo carretera',
          () => AUT.abre(),
        ],
        [
          '',
          'Color y patente del auto',
          'Para reconocer tu taxi o auto',
          '🚕',
          'matricula patente taxi uber auto color',
          () => TAX.abre(),
        ],
        [
          '',
          'Dejar el hotel',
          'Lista para no olvidar nada',
          '🗝️',
          'checkout salida pieza habitacion olvidar',
          () => DEJ.abre(),
        ],
        [
          '',
          'Avisar en casa',
          'Un mensaje listo con lo de hoy',
          '🏠',
          'familia whatsapp mama llegue bien',
          () => AVC.abre(),
        ],
        [
          '',
          'Muéstralo con dibujos',
          'Pide algo sin hablar el idioma',
          '👉',
          'iconos emojis senalar comunicar idioma',
          () => PIC.abre(),
        ],
        ['', 'Pizarra', 'Dibuja o escribe con el dedo', '✏️', 'dibujar mapa numero mostrar escribir', () => PIZ.abre()],
        [
          '',
          'Sonidos para dormir',
          'Lluvia, olas, viento o avión',
          '🌧️',
          'ruido blanco sueno relajar musica dormir',
          () => RUI.abre(),
        ],
        [
          '',
          'Luz de noche',
          'Una vela que se apaga sola',
          '🕯️',
          'lampara linterna velador dormir ninos',
          () => LNO.abre(),
        ],
        [
          '',
          'Protector solar',
          'Cuándo toca ponérselo otra vez',
          '🧴',
          'bloqueador crema sol playa quemadura',
          () => SPF.abre(),
        ],
        ['', 'Agua del día', 'Marca los vasos que tomas', '💧', 'hidratacion beber vasos calor', () => AGU.abre()],
        [
          '',
          '¿Cuántas cargas me quedan?',
          'Lo que rinde tu batería externa',
          '🔋',
          'power bank cargador telefono mah',
          () => CGA.abre(),
        ],
        [
          '',
          'Buena hora para llamar a casa',
          'Cuándo están todos despiertos',
          '📞',
          'telefono familia diferencia horaria huso videollamada',
          () => LLM.abre(),
        ],
        [
          '',
          'Lupa',
          'Agranda la letra chica con la cámara',
          '🔎',
          'zoom leer menu etiqueta letra pequena vista',
          () => LUP.abre(),
        ],
        [
          '',
          'Temporizadores',
          'Lavadora, té, siesta y más, a la vez',
          '⏲️',
          'timer alarma cocina lavanderia minutos',
          () => TMP.abre(),
        ],
        [
          '',
          '¿A quién le toca?',
          'Turnos para pagar, manejar o elegir',
          '🔄',
          'grupo amigos justo orden siguiente',
          () => TUR.abre(),
        ],
        [
          '',
          '¿Qué me pongo hoy?',
          'Ropa según el frío, la lluvia y el plan',
          '🧥',
          'vestir abrigo temperatura templo',
          () => ROP.abre(),
        ],
        [
          '',
          'Avisos de hoy',
          'Lo que necesita tu atención, en un solo lugar',
          '🔔',
          'alerta notificacion pendiente aviso dia',
          () => AVI.abre(),
        ],
        [
          '',
          'Notificaciones',
          'Avisos en tu computador o tu teléfono',
          '📣',
          'alerta push permiso sonido celular',
          () => NTF.abre(),
        ],
        [
          '',
          'Avisos con el Atlas cerrado',
          'Llegan aunque cierres la página',
          '🔔',
          'notificaciones push cloudflare celular segundo plano',
          () => CIE.abre(),
        ],
        [
          '',
          'Recordatorios',
          'Con hora, una vez o todos los días',
          '⏰',
          'alarma pendiente tarea recordar nota',
          () => RCD.abre(),
        ],
        [
          '',
          'Check-in del vuelo',
          'Te avisa cuando ya puedes hacerlo',
          '🎫',
          'aerolinea asiento embarque checkin',
          () => CHK.abre(),
        ],
        [
          '',
          '¿Llevo todo?',
          'Revisión rápida antes de salir',
          '🎒',
          'olvidar llaves pasaporte lista salir',
          () => LLV.abre(),
        ],
        [
          '',
          '¿Cuándo lavo la ropa?',
          'Avisa antes de quedarte sin mudas',
          '🧺',
          'lavanderia lavado limpia muda',
          () => LAV.abre(),
        ],
        [
          '',
          'Tarjeta de transporte',
          'Tu saldo y cuántos viajes te quedan',
          '🚇',
          'metro bus suica saldo recarga pasaje',
          () => TTR.abre(),
        ],
        [
          '',
          '¿Me alcanzan los datos?',
          'El ritmo de tu eSIM o plan',
          '📶',
          'internet gigas esim chip consumo roaming',
          () => DAT.abre(),
        ],
        [
          '',
          'Equipaje en consigna',
          'Dónde quedó, el código y la hora límite',
          '🧳',
          'locker casillero maleta guardar estacion',
          () => LOK.abre(),
        ],
        [
          '',
          '¿Dónde lo guardé?',
          'Lo importante, y en qué bolsillo quedó',
          '🔐',
          'pasaporte caja fuerte perdido encontrar escondido',
          () => DND.abre(),
        ],
        [
          '',
          'Volver aquí',
          'Marca el hotel o el auto y regresa',
          '🧭',
          'ubicacion estacionamiento perdido mapa gps encuentro',
          () => VOL.abre(),
        ],
        [
          '',
          'Fondo de pantalla',
          'Vuelo, hotel y emergencias a la vista',
          '📱',
          'imagen bloqueo telefono wallpaper',
          () => FON.abre(),
        ],
        [
          '',
          'Traducir',
          'Un texto, un menú o un cartel',
          '🔤',
          'traductor google camara foto idioma',
          () => TRD.abre(),
        ],
        [
          '',
          'Horario del día',
          'Pone las horas de tus lugares',
          '🕘',
          'agenda automatico ordenar planificar',
          () => HRR.busca(),
        ],
        [
          '',
          'Remedios',
          'A qué hora te tocan en el destino',
          '💊',
          'medicamentos pastillas medicina alarma jet lag',
          () => REM.abre(),
        ],
        [
          '',
          'Códigos QR',
          'Wifi del hotel y tu contacto',
          '🔳',
          'clave red internet compartir tarjeta telefono',
          () => QRU.abre(),
        ],
        [
          '',
          'Buscar en mi viaje',
          'Reservas, gastos, notas y lugares',
          '🔍',
          'encontrar texto codigo palabra',
          () => BMV.abre(),
        ],
        [
          '',
          'Luz para fotos',
          'Hora dorada, hora azul y luna',
          '📸',
          'sol atardecer amanecer fotografia luna llena',
          () => LUF.abre(),
        ],
        [
          '',
          'Si algo sale mal',
          'Pasaporte, tarjeta, maleta o vuelo',
          '🧯',
          'robo perdida accidente enfermo ayuda cancelado emergencia problema',
          () => MAL.abre(),
        ],
      ],
    ],
    [
      'Dinero',
      [
        ['gastos', 'Gastos', 'Anota lo que pagas y divídelo', '💳', 'dividir amigos boleta excel conversor moneda'],
        ['efectivo', 'Efectivo', 'Cuánto dinero en mano te queda', '💵', 'billetes cajero plata cambio comision'],
        [
          '',
          '¿Cuál conviene más?',
          'Compara precios de distinto tamaño',
          '🛒',
          'supermercado kilo litro oferta',
          () => UNI.abre(),
        ],
        [
          '',
          'Dividir la cuenta por plato',
          'Cada uno paga lo que pidió',
          '🧾',
          'restaurante separar amigos propina boleta',
          () => CUP.abre(),
        ],
        [
          '',
          'Chuleta de precios',
          'Billetes redondos en tu moneda',
          '🗒️',
          'cambio conversion tabla equivalencia de memoria',
          () => CHU.abre(),
        ],
        [
          '',
          'Plata por recuperar',
          'Depósitos, garantías e impuestos',
          '💰',
          'devolucion reembolso tax free iva garantia deposito',
          () => RCP.abre(),
        ],
        ['', '¿Es caro?', 'Cuánto pesa un precio en tu día', '🏷️', 'barato precio comparar conviene', () => CRO.abre()],
        [
          '',
          '¿En qué moneda pago?',
          'Si te ofrecen cobrar en tu moneda',
          '💱',
          'dcc conversion dinamica tarjeta terminal pesos cajero recargo',
          () => DCC.abre(),
        ],
        ['presupuesto', 'Presupuesto', 'Lo previsto y lo gastado', '📊', 'limite'],
        [
          '',
          '¿Cuánto llevo gastado?',
          'El avance de tu gasto contra lo previsto',
          '📈',
          'progreso barra presupuesto avance gastado',
          () => AVG.abre(),
        ],
        [
          '',
          'Ahorrar para el viaje',
          'Cuánto juntar hasta la partida',
          '🫙',
          'ahorro meta alcancia juntar plata',
          () => FJA.ahorra(),
        ],
        ['compras', 'Compras', 'Recuerdos, para quién y cuánto', '🛍️', 'regalos souvenir encargo aduana'],
        [
          '',
          'Regalos pendientes',
          'A quién traerle algo y si ya lo compraste',
          '🎁',
          'souvenir lista personas pendiente regalo',
          () => RGL.abre(),
        ],
      ],
    ],
    [
      'Comida y recuerdos',
      [
        ['platos', 'Platos', 'Qué probar en cada país', '🍜', 'comida gastronomia restaurante'],
        ['diario', 'Diario', 'Notas, fotos y voz de cada día', '📔', 'audio grabar pasaporte timbres postal'],
        [
          '',
          'Racha de días de viaje',
          'Días seguidos anotando tu diario',
          '🔥',
          'consecutivos seguidos diario constancia',
          () => RAC.abre(),
        ],
        ['resumen', 'Resumen', 'El álbum de tu viaje', '🖼️', 'imagen descargar compartir fotos'],
        [
          '',
          'Reto de fotos',
          'Treinta ideas para fotografiar',
          '🎞️',
          'fotografia desafio camara juego',
          () => FRT.abre(),
        ],
        [
          '',
          '¿Cuál es más caro?',
          'Juego: compara dos países',
          '🏷️',
          'juego adivinar precios trivia',
          () => CAR.abre(),
        ],
        [
          '',
          'Lo mejor del viaje',
          'Elige entre dos y arma tu lista',
          '🏆',
          'ranking favoritos top podio recuerdos',
          () => TOP.abre(),
        ],
        ['', 'Bingo de viaje', 'Marca lo que te vaya pasando', '🎱', 'juego niños carton familia', () => BIN.abre()],
        ['logros', 'Logros', 'Medallas por lo que vas viviendo', '🏅', 'medallas estadisticas'],
        [
          '',
          'Cuántos destinos me faltan',
          'Tu progreso por los 152 destinos',
          '🌍',
          'paises visitados progreso barra mapa',
          () => PRG.abre(),
        ],
      ],
    ],
  ],
  todas: () => FUN.G.flatMap((g) => g[1] as any),
  k: (x) => x[0] || x[1],
  fijas() {
    const v = store.get('fijas', []),
      K = new Set(FUN.todas().map(FUN.k));
    return (Array.isArray(v) ? v : []).filter((k) => K.has(k)).slice(0, 8);
  },
  ordena() {
    if (VIS.v === 'inicio') INC.accesos(INC.et || 'plan');
  },
  va(x, d) {
    d.close();
    ORG.va(x);
  },
  halla: (s) => ENC.halla(s),
  abre(modo?) {
    let f = modo === 'az' ? 'az' : '';
    const c = h('div', { class: 'fug' }),
      q = h('input', {
        type: 'search',
        autocomplete: 'off',
        enterkeyhint: 'go',
        placeholder: 'Ej.: maleta, visa, taxi',
        'aria-label': 'Buscar una función',
      }),
      ch = h('div', { class: 'fuc', role: 'group', 'aria-label': 'Orden de la lista' }),
      d = HAL.dia('¿Qué necesitas?', h('div', { class: 'fuq' }, q, ch), c);
    d.classList.add('fud', 'fux');
    /* el buscador queda fijo justo bajo el título, aunque este ocupe dos líneas */
    const cab = d.querySelector('.dlh');
    if (cab && window.ResizeObserver) {
      const ro = new ResizeObserver(() => d.style.setProperty('--fuh', cab.offsetHeight + 'px'));
      ro.observe(cab);
      d.addEventListener('close', () => ro.disconnect());
    }
    const caja = (x, con) =>
        ORG.fila(
          x,
          (y) => FUN.va(y, d),
          (k) => {
            const y = d.scrollTop,
              i = [...c.querySelectorAll('.fuf')].filter((e) => e.dataset.k === k).indexOf(d._f);
            pin();
            d.scrollTop = y;
            const n = [...c.querySelectorAll('.fuf')].filter((e) => e.dataset.k === k)[Math.max(0, i)];
            if (n) n.querySelector('.fup').focus({ preventScroll: true });
          },
          con,
        ),
      lista = (L, con?) => h('div', { class: 'fus' }, ...L.map((x) => caja(x, con))),
      sec = (t, ...x) => h('section', null, h('h4', null, t), ...x),
      grupos = (t) => t[4].map(([g, L]) => sec(g, lista(L.map(ORG.f)))),
      elige = (k) => {
        f = k;
        q.value = '';
        pin();
        d.scrollTop = 0;
        const b = ch.querySelector('[aria-pressed=true]');
        if (b) {
          b.focus({ preventScroll: true });
          ch.scrollLeft = b.offsetLeft - ch.clientWidth / 2 + b.offsetWidth / 2;
        }
      },
      B = [['', 'Por tema'], ['az', 'De la A a la Z'], ...ORG.T.map((t) => [t[0], t[2], t[1]])].map(([k, t, i]) => {
        const b = h(
          'button',
          { type: 'button', class: 'chip', on: { click: () => elige(k) } },
          i ? HER.nt('i', i + ' ') : null,
          h('span', null, t),
        );
        b._k = k;
        return b;
      });
    ch.append(...B);
    c.addEventListener(
      'click',
      (e) => {
        d._f = e.target.closest('.fuf');
      },
      true,
    );
    const pin = () => {
      const s = q.value.trim();
      B.forEach((b) => b.setAttribute('aria-pressed', String(!s && b._k === f)));
      if (s) {
        const L = FUN.halla(s);
        if (L.length) {
          c.replaceChildren(
            h(
              'p',
              { class: 'nota2', role: 'status' },
              ENC.flojo
                ? 'No hay coincidencias exactas. Estas se parecen:'
                : L.length === 1
                  ? '1 resultado'
                  : L.length + ' resultados',
            ),
            lista(L, true),
          );
          return;
        }
        c.replaceChildren(
          h('p', { class: 'm', role: 'status' }, 'No encontramos nada con esas palabras. Prueba con otra más corta.'),
          h('p', { class: 'nota2' }, 'O mira uno de estos temas:'),
          h(
            'div',
            { class: 'chips fut' },
            ...ORG.T.map((t) =>
              h(
                'button',
                { type: 'button', class: 'chip', on: { click: () => elige(t[0]) } },
                HER.nt('i', t[1] + ' '),
                h('span', null, t[2]),
              ),
            ),
          ),
          ...(planCodes().length
            ? [
                HER.btn(
                  'Buscar en mis reservas y notas',
                  () => {
                    d.close();
                    BMV.s = s;
                    BMV.abre();
                  },
                  'ghost sm',
                ),
              ]
            : []),
        );
        return;
      }
      const nota = h('p', { class: 'nota2' }, 'La estrella deja una función en Tus accesos, en Inicio.');
      if (f === 'az') {
        const L = FUN.todas()
            .slice()
            .sort((a, b) => ENC.limpia(IDM.t(a[1])).localeCompare(ENC.limpia(IDM.t(b[1])), IDM.loc)),
          G = new Map();
        L.forEach((x) => {
          const l = ENC.limpia(IDM.t(x[1]))[0].toUpperCase();
          G.set(l, (G.get(l) || []).concat([x]));
        });
        c.replaceChildren(nota, ...[...G].map(([l, A]) => h('section', null, HER.nt('h4', l), lista(A, true))));
        return;
      }
      if (f) {
        c.replaceChildren(nota, ...grupos(ORG.tema(f)));
        return;
      }
      const U = ENC.usadas().map(ORG.f);
      c.replaceChildren(
        nota,
        ...(U.length ? [sec('Usadas hace poco', lista(U.slice(0, 4)))] : []),
        ...FUN.G.map(([t, L]) => sec(t, lista(L))),
      );
    };
    q.addEventListener('input', () => {
      pin();
      d.scrollTop = 0;
    });
    q.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const b = q.value.trim() && c.querySelector('.fun');
        if (b) b.click();
      }
    });
    pin();
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) q.focus();
  },
  arma() {
    const t = $('vTabs');
    if (!t || $('fuB')) return;
    t.before(
      h(
        'button',
        { type: 'button', class: 'fub', id: 'fuB', on: { click: () => FUN.abre() } },
        h('i', { 'aria-hidden': 'true' }, '🔎'),
        h('span', null, 'Buscar una función'),
        h('small', null, 'Todas las funciones'),
      ),
    );
  },
};
