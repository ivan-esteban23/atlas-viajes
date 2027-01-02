import { ACM } from '../animaciones/copiloto-1';
import { VID } from '../animaciones/escenas';
import { MOV } from '../animaciones/movimiento';
import { HSA } from '../funciones/a-que-hora-salgo';
import { ACL } from '../funciones/aduana-y-regreso-a-chile';
import { AGS } from '../funciones/agua-y-comida-segura';
import { BTR } from '../funciones/ahorro-de-bateria';
import { CNS } from '../funciones/antes-de-cada-parada';
import { ULP } from '../funciones/antes-de-dejar-el-pais';
import { APP } from '../funciones/apps-y-pagos-antes-de-aterrizar';
import { ABO } from '../funciones/archivador-de-boletas';
import { PWB } from '../funciones/baterias-y-power-banks-en-vuelo';
import { BVU } from '../funciones/buscar-un-vuelo';
import { CDH } from '../funciones/cambios-de-hora';
import { CDM } from '../funciones/casa-de-cambio';
import { CMI } from '../funciones/cerca-de-mi';
import { TKY } from '../funciones/cierra-este-dia';
import { CLN } from '../funciones/clima-de-manana';
import { CAC } from '../funciones/codigo-de-acceso';
import { CDO } from '../funciones/comparar-dos-destinos';
import { CRU } from '../funciones/compras-en-tu-ruta';
import { UND } from '../funciones/conversor-rapido-de-medidas';
import { ARD } from '../funciones/cosas-prestadas-y-arriendos';
import { ETL } from '../funciones/costumbres-y-etiqueta-local';
import { CVU } from '../funciones/cuentas-al-volver';
import { CSA } from '../funciones/cuentas-de-la-casa';
import { CUO } from '../funciones/cuotas-del-viaje';
import { DSY } from '../funciones/desayuno-del-hotel';
import { DED } from '../funciones/descanso-entre-dias';
import { GSV } from '../funciones/dias-sin-gastos-anotados';
import { EFS } from '../funciones/efectivo-que-sobra';
import { EMG } from '../funciones/emergencias-del-pais';
import { PRY } from '../funciones/en-cuanto-termino';
import { ENV } from '../funciones/enchufes-y-voltaje';
import { ETR } from '../funciones/encuentro-del-tour';
import { ENM } from '../funciones/envio-de-maletas-entre-hoteles';
import { HUE } from '../funciones/espera-con-maletas';
import { EST } from '../funciones/estafas-comunes';
import { EXD } from '../funciones/excursion-por-el-dia';
import { FIM } from '../funciones/fechas-importantes';
import { FPR } from '../funciones/feriados-del-pais';
import { GDI } from '../funciones/gasto-del-dia';
import { GRP } from '../funciones/gastos-repetidos';
import { GCH } from '../funciones/guardados-que-te-faltan';
import { HSR } from '../funciones/hoja-del-dia-sin-internet';
import { HDC } from '../funciones/hora-de-comer';
import { HRC } from '../funciones/horarios-de-cierre-y-ultimo-acceso';
import { CHO } from '../funciones/horarios-que-chocan';
import { IMS } from '../funciones/imprescindibles-a-salvo';
import { ICD } from '../funciones/intercambiar-dos-dias';
import { C13 } from '../funciones/la-ciudad-en-1-2-o-3-dias';
import { LEC } from '../funciones/lecciones-para-el-proximo-viaje';
import { LBD } from '../funciones/liberar-un-dia';
import { LLT } from '../funciones/llegada-tarde-al-hotel';
import { NOT } from '../funciones/llevar-a-notion';
import { QPD } from '../funciones/lo-que-quedo-pendiente';
import { LQV } from '../funciones/lo-que-viene';
import { LEQ } from '../funciones/lugar-en-el-dia-equivocado';
import { LPC } from '../funciones/lugares-por-ciudad';
import { MDP } from '../funciones/maletas-despachadas-y-reclamo';
import { HCM } from '../funciones/manana-cambias-de-hotel';
import { MRS } from '../funciones/mar-seguro';
import { EFA } from '../funciones/me-alcanza-el-efectivo';
import { MAR } from '../funciones/me-alcanzan-los-remedios';
import { MIP } from '../funciones/mes-ideal-de-playa';
import { MCL } from '../funciones/mi-coleccion';
import { CLL } from '../funciones/modo-en-la-calle';
import { NDE } from '../funciones/noche-en-el-desierto';
import { NES } from '../funciones/noches-de-estrellas';
import { NOC } from '../funciones/noches-por-resolver';
import { NRD } from '../funciones/nota-rapida';
import { OBP } from '../funciones/objetos-perdidos';
import { ODI } from '../funciones/ordenar-mi-dia';
import { ALC } from '../funciones/para-donde-me-alcanza';
import { GCL } from '../funciones/pasar-a-google-calendar';
import { PSS } from '../funciones/pases-y-abonos-por-horas-o-dias';
import { PEL } from '../funciones/pelicula-del-viaje';
import { PRM } from '../funciones/permisos-electronicos-de-entrada';
import { PLB } from '../funciones/plan-b-para-dias-de-lluvia';
import { JLG } from '../funciones/plan-contra-el-jet-lag';
import { OSC } from '../funciones/planes-sin-luz-de-dia';
import { PRL } from '../funciones/plata-realmente-libre';
import { PCM } from '../funciones/preparar-la-caminata';
import { TIP } from '../funciones/propinas';
import { PTR } from '../funciones/proximo-traslado';
import { QAL } from '../funciones/que-alcanzo-a-hacer';
import { CPA } from '../funciones/que-cambia-en-el-proximo-pais';
import { QVC } from '../funciones/que-viaje-me-calza';
import { RCB } from '../funciones/recibos-y-garantias-de-compras';
import { RLV } from '../funciones/recoger-la-lavanderia';
import { RCR } from '../funciones/reconfirmar-reservas';
import { RMA } from '../funciones/remedios-alla';
import { VNT } from '../funciones/reservas-que-abren-con-fecha';
import { RFT } from '../funciones/respaldo-de-fotos-y-espacio';
import { RIT } from '../funciones/ritmo-de-tus-dias';
import { RVA } from '../funciones/ruta-sin-volver-atras';
import { SMT } from '../funciones/salida-de-metro-y-punto-de-encuentro';
import { SAI } from '../funciones/saltar-entre-islas';
import { SGR } from '../funciones/seguro-de-viaje-y-asistencia';
import { SDP } from '../funciones/subir-de-a-poco';
import { SUS } from '../funciones/suscripciones-y-pruebas-gratis';
import { TBI } from '../funciones/tablero-de-ideas';
import { TLL } from '../funciones/tallas-de-ropa-y-calzado';
import { DTA } from '../funciones/tarjeta-de-alergias-y-dieta';
import { TBK } from '../funciones/tarjetas-bancarias-y-aviso-de-viaje';
import { TXF } from '../funciones/tax-free-y-devolucion-de-iva';
import { TLB } from '../funciones/tiempo-libre';
import { TND } from '../funciones/tiendas-de-conveniencia';
import { TRN } from '../funciones/trenes-de-alta-velocidad-y-anden';
import { BNK } from '../funciones/tus-bancos';
import { UMB } from '../funciones/ultimo-metro-o-bus';
import { UPD } from '../funciones/ultimo-pedido';
import { VCR } from '../funciones/vales-y-creditos-por-vencer';
import { VER } from '../funciones/versiones-del-itinerario';
import { PPV } from '../funciones/vigencia-del-pasaporte';
import { VHT } from '../funciones/volver-al-hotel';
import { ATR } from '../funciones/voy-atrasado';
import { WFG } from '../funciones/wifi-guardado';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { AVI } from './avisos';
import { FUN } from './buscador-funciones';
import { CAL } from './calendario';
import { ENC } from './encontrar-funciones';
import { HER } from './herramientas';
import { INC } from './inicio';
import { VJ } from './preparar';
import { VIS } from './vistas';

export const ORG: any = {
  k: 'planear',
  /* funciones nuevas: [clave de vista, nombre, para qué sirve, icono, otras palabras, acción] */
  N: [
    [
      '',
      'Emergencias del país',
      'Los números para llamar y tu embajada',
      '🚨',
      'policia ambulancia bomberos sos urgencia telefono embajada consulado',
      () => EMG.abre(),
    ],
    [
      '',
      'Feriados del país',
      'Los próximos y los que caen en tu viaje',
      '🎌',
      'festivos cerrado horarios tiendas dia libre',
      () => FPR.abre(),
    ],
    [
      '',
      'Plan contra el jet lag',
      'A qué hora dormir y cuándo buscar luz',
      '😴',
      'cansancio sueno diferencia horaria sol dormir',
      () => JLG.abre(),
    ],
    [
      '',
      'Enchufes y voltaje',
      'El adaptador y si tus aparatos aguantan',
      '🔌',
      'adaptador cargador secador corriente toma transformador',
      () => ENV.abre(),
    ],
    [
      '',
      'Propinas',
      'Cuánto se deja en cada país, con la cuenta',
      '🪙',
      'tip servicio restaurante taxi hotel porcentaje',
      () => TIP.abre(),
    ],
    [
      '',
      'Gasto del día',
      'Cuánto te queda para hoy',
      '💸',
      'diario limite presupuesto hoy plata pase',
      () => GDI.abre(),
    ],
    [
      '',
      'Agua y comida segura',
      'Si se toma de la llave y qué evitar',
      '🚰',
      'potable diarrea hielo comida callejera estomago',
      () => AGS.abre(),
    ],
    ['', 'Nota rápida', 'Una línea para tu diario de hoy', '📝', 'diario anotar recuerdo escribir', () => NRD.abre()],
    [
      '',
      'Estafas comunes',
      'Qué pasa en cada país y cómo evitarlo',
      '🕵️',
      'robo carterista engano seguridad taxi fraude',
      () => EST.abre(),
    ],
    [
      '',
      'Clima de mañana',
      'Si necesitas paraguas o protector',
      '🌦️',
      'lluvia calor pronostico paraguas',
      () => CLN.abre(),
    ],
    [
      '',
      'Volver al hotel',
      'A cuánto estás y cómo llegar',
      '🏨',
      'distancia alojamiento ruta regresar taxi mapa',
      () => VHT.abre(),
    ],
    ['', 'Wifi guardado', 'Las claves de tus hoteles y cafés', '🛜', 'internet contrasena red clave', () => WFG.abre()],
    [
      '',
      'Casa de cambio',
      'Si te ofrecen un buen cambio',
      '🏦',
      'divisa cambiar dolares comision oficial billetes',
      () => CDM.abre(),
    ],
    [
      '',
      'Último metro o bus',
      'Te aviso antes de que pase',
      '🌃',
      'tren horario noche transporte alarma',
      () => UMB.abre(),
    ],
    [
      '',
      'Lugares por ciudad',
      'Tus favoritos, juntos por ciudad',
      '⭐',
      'guardados estrella favoritos lista',
      () => LPC.abre(),
    ],
    [
      '',
      'Ahorro de batería',
      'Para que el teléfono llegue a la noche',
      '🪫',
      'carga celular energia enchufe cargar',
      () => BTR.abre(),
    ],
    [
      '',
      'Cambios de hora',
      'Cuándo cambias de zona y qué ajustar',
      '🕐',
      'huso horario reloj zona alarma',
      () => CDH.abre(),
    ],
    [
      '',
      'Cerca de mí',
      'Baños, farmacias, carga, cajeros y agua',
      '🚻',
      'bano wc toilet farmacia turno cajero cargar fuente',
      () => CMI.abre(),
    ],
    [
      '',
      'Remedios allá',
      'Cómo se llaman, para pedirlos en la farmacia',
      '🏥',
      'medicamento paracetamol ibuprofeno nombre farmacia',
      () => RMA.abre(),
    ],
    [
      '',
      'Objetos perdidos',
      'A quién llamar según dónde fue',
      '🔦',
      'perdi olvide taxi metro hotel aeropuerto',
      () => OBP.abre(),
    ],
    ['', 'Tiempo libre', 'Los ratos sin plan y qué hacer', '🌴', 'hueco libre aburrido ideas cerca', () => TLB.abre()],
    [
      '',
      'Vacunas',
      'Qué pide y recomienda cada país',
      '💉',
      'salud fiebre amarilla inmunizacion',
      () => VIS.ver('guia'),
    ],
    [
      '',
      'Tax-free y devolución de IVA',
      'Registra boletas y reglas 2026 de devolución',
      '🧾',
      'iva impuesto devolucion tax free reembolso boleta aeropuerto',
      () => TXF.abre(),
    ],
    [
      '',
      'Aduana y regreso a Chile',
      'Franquicia de obsequios, Duty Free y lista SAG',
      '🛃',
      'aduana chile sag declaracion jurada franquicia duty free alcohol tabaco',
      () => ACL.abre(),
    ],
    [
      '',
      'Apps y pagos antes de aterrizar',
      'Checklist de pagos, mapas y conexión por país',
      '📲',
      'alipay wechat naver suica esim apps pagos china japon corea',
      () => APP.abre(),
    ],
    [
      '',
      'Reservas que abren con fecha',
      'Agenda entradas y trenes con día y hora exacta',
      '🎟️',
      'ghibli ciudad prohibida shibuya sky shinkansen cupos apertura entradas',
      () => VNT.abre(),
    ],
    [
      '',
      'Vigencia del pasaporte',
      'Revisa la regla de 6 meses y 3 meses sin guardar tu número',
      '🛂',
      'pasaporte vencimiento vigencia 6 meses 3 meses schengen china',
      () => PPV.abre(),
    ],
    [
      '',
      'Baterías y power banks en vuelo',
      'Calcula Wh, reglas IATA y sello 3C de China',
      '🔋',
      'power bank bateria litio wh mah iata 3c cabina vuelo',
      () => PWB.abre(),
    ],
    [
      '',
      'Tallas de ropa y calzado',
      'Convierte tallas CL, US, UK, Japón, Corea y China',
      '👟',
      'tallas zapatos zapatillas ropa calzado cm mm eu us uk',
      () => TLL.abre(),
    ],
    [
      '',
      'Conversor rápido de medidas',
      'Temperatura, distancia, peso y volumen sin internet',
      '🌡️',
      'celsius fahrenheit km millas libras onzas galones medidas conversor',
      () => UND.abre(),
    ],
    [
      '',
      'Costumbres y etiqueta local',
      'Modales cotidianos y reglas de respeto por país',
      '🙇',
      'etiqueta costumbres modales palillos zapatos onsen templos respeto',
      () => ETL.abre(),
    ],
    [
      '',
      'Salida de metro y punto de encuentro',
      'Estación, salida exacta, puerta y aviso 15 min antes',
      '🚪',
      'metro salida estacion encuentro puerta mapa quedar',
      () => SMT.abre(),
    ],
    [
      '',
      'Permisos electrónicos de entrada',
      'ESTA, UK ETA, Visit Japan Web, K-ETA y ETIAS',
      '🪪',
      'esta eta etias keta visit japan permiso autorizacion visa digital',
      () => PRM.abre(),
    ],
    [
      '',
      'Trenes de alta velocidad y andén',
      'Ruta, coche, asiento, andén y equipaje grande',
      '🚄',
      'tren shinkansen ave 12306 anden via asiento boleto ferrocarril',
      () => TRN.abre(),
    ],
    [
      '',
      'Envío de maletas entre hoteles',
      'Despacho, entrega estimada y seguimiento',
      '📦',
      'takkyubin yamato envio maleta equipaje hotel despacho',
      () => ENM.abre(),
    ],
    [
      '',
      'Cosas prestadas y arriendos',
      'Equipos, depósitos y fecha límite de devolución',
      '🔑',
      'arriendo prestamo pocket wifi deposito garantia devolver',
      () => ARD.abre(),
    ],
    [
      '',
      'Tarjeta de alergias y dieta',
      'Pantalla grande en 7 idiomas para restaurantes',
      '🍽️',
      'alergia dieta gluten mani mariscos vegano vegetariano comida',
      () => DTA.abre(),
    ],
    [
      '',
      'Pases y abonos por horas o días',
      'Calcula la hora exacta de vencimiento de tus pases',
      '⌛',
      'pase abono jr pass metro 72h 48h horas dias vencimiento',
      () => PSS.abre(),
    ],
    [
      '',
      'Seguro de viaje y asistencia',
      'Póliza, teléfono 24/7 y comparación con tus fechas',
      '🛡️',
      'seguro poliza asistencia medica emergencia viaje cobertura',
      () => SGR.abre(),
    ],
    [
      '',
      'Tarjetas bancarias y aviso de viaje',
      'Alias, respaldo, bloqueo y estado de aviso de viaje',
      '🏧',
      'tarjeta banco credito debito bloqueo aviso viaje limite',
      () => TBK.abre(),
    ],
    [
      '',
      'Plan B para días de lluvia',
      'Alternativas bajo techo por ciudad y Google Maps',
      '☔',
      'lluvia plan b museo cafe techo mal tiempo panorama',
      () => PLB.abre(),
    ],
    [
      '',
      'Respaldo de fotos y espacio',
      'Último respaldo, destino y espacio libre del teléfono',
      '📸',
      'fotos respaldo backup nube ssd memoria espacio telefono',
      () => RFT.abre(),
    ],
    [
      '',
      'Semana y cronograma',
      'Tu ruta por semana con arrastrar y soltar y en cronograma',
      '🗓️',
      'semana cronograma gantt calendario arrastrar mover vista',
      () => {
        CAL.modo = 'semana';
        VIS.ver('calendario');
      },
    ],
    [
      '',
      'Tablero de ideas',
      'Ordena tus lugares en Sin decidir, Imprescindible, Opcional y Ya tiene día',
      '🧩',
      'tablero kanban ideas prioridad imprescindible opcional columnas',
      () => TBI.abre(),
    ],
    [
      '',
      'Pasar a Google Calendar',
      'Abre cada día, reserva y actividad directo en Google Calendar',
      '📆',
      'google calendar exportar agenda enlace evento plantilla',
      () => GCL.abre(),
    ],
    [
      '',
      'Llevar a Notion',
      'Descarga un ZIP con CSV y notas del diario para importar en Notion',
      '📓',
      'notion exportar csv markdown zip diario itinerario',
      () => NOT.abre(),
    ],
    [
      '',
      'Buscar un vuelo',
      'Abre Skyscanner, LATAM y Google Flights con aeropuertos cercanos',
      '🛫',
      'vuelo skyscanner latam google flights pasaje aeropuerto iata',
      () => BVU.abre(),
    ],
    [
      '',
      'Tus bancos',
      'Accesos oficiales a Banco Falabella y Banco de Chile para tu viaje',
      '🏛️',
      'banco falabella cmr banco de chile viajes aviso tarjeta debito credito',
      () => BNK.abre(),
    ],
    [
      '',
      'Tiendas de conveniencia',
      'Cadenas por país, qué comprar al viajar y mapa cerca de ti',
      '🏪',
      'tiendas conveniencia konbini 7-eleven familymart lawson oxxo snacks',
      () => TND.abre(),
    ],
    [
      '',
      'Horarios de cierre y último acceso',
      'Anota la última entrada de museos o templos y recibe aviso antes',
      '⏳',
      'horario cierre ultimo acceso museo templo puerta hora',
      () => HRC.abre(),
    ],
    [
      '',
      'Recibos y garantías de compras',
      'Controla plazos de cambio o devolución sin guardar datos bancarios',
      '🏷️',
      'recibo boleta garantia cambio devolucion compra tienda',
      () => RCB.abre(),
    ],
    [
      '',
      'Maletas despachadas y reclamo',
      'Guarda etiqueta, señas y plazos del Convenio de Montreal con PIR',
      '🛄',
      'maleta despachada bodega etiqueta pir reclamo montreal equipaje',
      () => MDP.abre(),
    ],
    [
      '',
      'Desayuno del hotel',
      'El horario de este hotel y aviso antes de que cierre',
      '🥐',
      'desayuno buffet ryokan ultimo pedido manana',
      () => DSY.abre(),
    ],
    [
      '',
      'Cierra este día',
      'Anota el día de descanso de un local y te aviso',
      '🚪',
      'teikyubi cerrado lunes martes miercoles restorán museo',
      () => TKY.abre(),
    ],
    [
      '',
      'Efectivo que sobra',
      'El último día, gasta monedas que casi nadie cambia',
      '🪙',
      'monedas billetes cambio leftover cash aeropuerto',
      () => EFS.abre(),
    ],
    [
      '',
      'Último pedido',
      'Hasta qué hora puedes pedir, que no es la de cierre',
      '🍜',
      'last order lo rasuto oda cena cocina',
      () => UPD.abre(),
    ],
    [
      '',
      'Llegada tarde al hotel',
      'Si llegas de noche, llama para que no suelten la pieza',
      '🌙',
      'late check in no show recepcion medianoche',
      () => LLT.abre(),
    ],
    [
      '',
      'Recoger la lavandería',
      'Día y hora en que te entregan la ropa',
      '🧺',
      'lavanderia laundry retiro ropa limpia',
      () => RLV.abre(),
    ],
    [
      '',
      '¿Me alcanzan los remedios?',
      'Cuenta los días que te quedan, sin indicar dosis',
      '💊',
      'pastillas stock medicina dias tratamiento',
      () => MAR.abre(),
    ],
    [
      '',
      'Mañana cambias de hotel',
      'Aviso la noche anterior para dejar la maleta lista',
      '🧳',
      'checkout cambio alojamiento packing noche',
      () => HCM.abre(),
    ],
    [
      '',
      'Código de acceso',
      'Portón o caja de llaves, solo en este equipo',
      '🔢',
      'pin puerta airbnb keybox codigo entrada',
      () => CAC.abre(),
    ],
    [
      '',
      'Encuentro del tour',
      'Punto, hora y aviso 45 minutos antes',
      '📍',
      'tour guia punto encuentro actividad',
      () => ETR.abre(),
    ],
    [
      '',
      '¿A qué hora salgo?',
      'Cuándo salir hacia cada plan del día',
      '🚶',
      'salir traslado llegar puntual aviso hora camino leave',
      () => HSA.abre(),
    ],
    [
      '',
      'Horarios que chocan',
      'Planes demasiado juntos o imposibles',
      '⚠️',
      'choque conflicto solape cruce misma hora agenda conflict',
      () => CHO.abre(),
    ],
    [
      '',
      'Lo que quedó pendiente',
      'Pasa a otro día lo que no hiciste',
      '↩️',
      'pendiente mover reprogramar falto ayer missed',
      () => QPD.abre(),
    ],
    [
      '',
      'Voy atrasado',
      'Corre de una vez las horas que quedan',
      '🏃',
      'atraso tarde demora correr mover horas late delay',
      () => ATR.abre(),
    ],
    [
      '',
      'Planes sin luz de día',
      'Lugares al aire libre agendados de noche',
      '🌇',
      'atardecer anochecer oscuro sol amanecer luz sunset',
      () => OSC.abre(),
    ],
    [
      '',
      'Espera con maletas',
      'Las horas entre dejar la pieza y partir',
      '🧳',
      'checkout espera maletas equipaje vuelo tarde luggage',
      () => HUE.abre(),
    ],
    [
      '',
      'Qué cambia en el próximo país',
      'Moneda, enchufe, idioma y más al cruzar',
      '🛂',
      'frontera cambio pais moneda enchufe idioma border',
      () => CPA.abre(),
    ],
    [
      '',
      'Antes de dejar el país',
      'Compras y platos que te faltan',
      '🛍️',
      'ultimo dia compras platos regalos pendientes souvenir',
      () => ULP.abre(),
    ],
    [
      '',
      'Días sin gastos anotados',
      'Completa los gastos que olvidaste',
      '🧾',
      'olvide gastos ayer falta anotar expenses',
      () => GSV.abre(),
    ],
    [
      '',
      '¿Me alcanza el efectivo?',
      'Aviso antes de quedarte sin billetes',
      '🏧',
      'efectivo cajero billetes plata cash atm',
      () => EFA.abre(),
    ],
    [
      '',
      'Ordenar mi día',
      'Recorre menos sin mover tus horas fijas',
      '🧭',
      'ordenar ruta cercania optimizar caminar reorder route',
      () => ODI.abre(),
    ],
    [
      '',
      '¿Para dónde me alcanza?',
      'Destinos según tu presupuesto en pesos',
      '💰',
      'presupuesto plata destinos barato pesos budget affordable',
      () => ALC.abre(),
    ],
    [
      '',
      'Comparar dos destinos',
      'Costo, clima, visa y mejor época',
      '⚖️',
      'comparar versus clima visa epoca compare',
      () => CDO.abre(),
    ],
    [
      '',
      'Modo en la calle',
      'Tu próximo plan en pantalla grande',
      '🚶',
      'siguiente proximo calle grande direccion next street',
      () => CLL.abre(),
    ],
    [
      '',
      'Película del viaje',
      'Recorre tus ciudades, fotos y notas',
      '🎬',
      'pelicula video recorrido recuerdos fotos movie slideshow',
      () => PEL.abre(),
    ],
    [
      '',
      'Hora de comer',
      'Un rato libre para comer y qué probar',
      '🍽️',
      'almuerzo cena comer hambre comida mercado lunch dinner meal eat',
      () => HDC.abre(),
    ],
    [
      '',
      '¿En cuánto termino?',
      'Cuánto gastarás al final del viaje',
      '📈',
      'proyeccion ritmo gasto presupuesto plata forecast projection spending',
      () => PRY.abre(),
    ],
    [
      '',
      'Gastos repetidos',
      'Encuentra gastos anotados dos veces',
      '👯',
      'duplicado duplicados doble repetido duplicate expense',
      () => GRP.abre(),
    ],
    [
      '',
      'Ritmo de tus días',
      'Qué días vienen pesados y cómo aliviarlos',
      '🥵',
      'carga cansancio pesado descanso agotador pace heavy busy',
      () => RIT.abre(),
    ],
    [
      '',
      'Próximo traslado',
      'Cómo llegar a tu siguiente ciudad',
      '🧳',
      'siguiente tramo tren bus cambio ciudad next transfer leg',
      () => PTR.abre(),
    ],
    [
      '',
      'Noches por resolver',
      'Noches sin alojamiento y dónde dormir',
      '🛏️',
      'hotel falta noches dormir reserva booking missing nights lodging',
      () => NOC.abre(),
    ],
    [
      '',
      'Antes de cada parada',
      'Consejos y época de tus lugares',
      '💡',
      'consejos tips recomendaciones epoca temporada advice season',
      () => CNS.abre(),
    ],
    [
      '',
      'Guardados que te faltan',
      'Favoritos sin día cerca de ti',
      '⭐',
      'favoritos pendientes sueltos cerca saved favorites nearby',
      () => GCH.abre(),
    ],
    [
      '',
      'Intercambiar dos días',
      'Cambia un día por otro',
      '🔀',
      'cambiar mover intercambiar reordenar swap switch days',
      () => ICD.abre(),
    ],
    [
      '',
      'Cuentas al volver',
      'El balance y lo pendiente tras el viaje',
      '🧮',
      'balance cierre regreso vuelta postviaje after trip settle',
      () => CVU.abre(),
    ],
    [
      '',
      'Liberar un día',
      'Reparte sus planes entre otros días',
      '🧹',
      'vaciar despejar cancelar imprevisto enfermo cansado descanso reprogramar clear free up cancel reschedule',
      () => LBD.abre(),
    ],
    [
      '',
      '¿Qué alcanzo a hacer?',
      'Qué planes sin hora caben hoy',
      '🧩',
      'cabe caben alcanza tiempo restante acomodar sin hora fit remaining time left schedule',
      () => QAL.abre(),
    ],
    [
      '',
      'Descanso entre días',
      'Horas entre tu último plan y levantarte',
      '🛌',
      'dormir sueno noche corta descanso madrugar trasnochar sleep rest short night',
      () => DED.abre(),
    ],
    [
      '',
      'Excursión por el día',
      'Ida y vuelta desde donde duermes',
      '🏞️',
      'excursion paseo ida vuelta escapada day trip excursion round trip',
      () => EXD.abre(),
    ],
    [
      '',
      'Hoja del día sin internet',
      'Plan, reservas y contactos para guardar',
      '📄',
      'offline sin conexion senal resumen copia descargar respaldo itinerario sheet offline cheat download',
      () => HSR.abre(),
    ],
    [
      '',
      'Ruta sin volver atrás',
      'Otro orden de días con menos kilómetros',
      '🪢',
      'optimizar orden ciudades recorrido zigzag ordenar ruta optimize reorder backtracking route',
      () => RVA.abre(),
    ],
    [
      '',
      'Lugar en el día equivocado',
      'Lugares que calzan mejor otro día',
      '📍',
      'lejos mal ubicado error mover equivocado wrong day far misplaced',
      () => LEQ.abre(),
    ],
    [
      '',
      'Plata realmente libre',
      'Lo que queda tras los pagos pendientes',
      '👛',
      'disponible saldo comprometido restante presupuesto libre por dia available left committed remaining budget',
      () => PRL.abre(),
    ],
    [
      '',
      'Reconfirmar reservas',
      'Revisa tus reservas antes de llegar',
      '☑️',
      'confirmar confirmacion verificar comprobar reconfirm confirm verify booking reservation',
      () => RCR.abre(),
    ],
    [
      '',
      'Lecciones para el próximo viaje',
      'Qué cambiar la próxima vez',
      '🎓',
      'aprendizaje errores aprendizajes balance proximo viaje lessons learned debrief next trip review',
      () => LEC.abre(),
    ],
    [
      '',
      'Lo que viene',
      'Todo lo que tiene fecha en una línea de tiempo',
      '🗓️',
      'proximos agenda fechas vencimientos linea de tiempo upcoming timeline agenda deadlines',
      () => LQV.abre(),
    ],
    [
      '',
      'Fechas importantes',
      'Cumpleaños y trámites que se repiten',
      '🎂',
      'cumpleanos aniversario tramite mensual anual semanal birthday anniversary recurring',
      () => FIM.abre(),
    ],
    [
      '',
      'Suscripciones y pruebas gratis',
      'Renovaciones y plazos para cancelar',
      '🔁',
      'suscripcion streaming membresia renovacion cancelar pausar subscription free trial renewal',
      () => SUS.abre(),
    ],
    [
      '',
      'Cuentas de la casa',
      'Arriendo, luz e internet mientras viajas',
      '🏠',
      'cuentas hogar arriendo alquiler luz agua internet servicios bills rent home utilities',
      () => CSA.abre(),
    ],
    [
      '',
      'Cuotas del viaje',
      'Cuánto pagas cada mes, también al volver',
      '📆',
      'cuotas mensualidades credito tarjeta installments instalments monthly payments',
      () => CUO.abre(),
    ],
    [
      '',
      'Vales y créditos por vencer',
      'Créditos de aerolínea, millas y cupones',
      '🎟️',
      'vales creditos millas puntos cupon tarjeta de regalo aerolinea vencimiento voucher credit miles gift card coupon expiry',
      () => VCR.abre(),
    ],
    [
      '',
      'Archivador de boletas',
      'Fotos y PDF de tus boletas en un lugar',
      '🗂️',
      'boletas recibos facturas comprobantes pdf zip receipts invoices archive',
      () => ABO.abre(),
    ],
    [
      '',
      'Compras en tu ruta',
      'Qué comprar cada día y qué pedir antes',
      '🛍️',
      'compras souvenirs recuerdos entrega despacho shopping delivery route',
      () => CRU.abre(),
    ],
    [
      '',
      'Versiones del itinerario',
      'Guarda, compara y restaura tu plan',
      '🗃️',
      'versiones copia respaldo restaurar comparar historial versions snapshot restore compare',
      () => VER.abre(),
    ],
    [
      '',
      'Imprescindibles a salvo',
      'Protege los lugares que no quieres perder',
      '🛡️',
      'imprescindibles prioridad esenciales proteger must see essentials priority',
      () => IMS.abre(),
    ],
    [
      '',
      '¿Qué viaje me calza?',
      'Tres destinos según mes, días, plata y gusto',
      '🧳',
      'calza destino mes presupuesto ciudad naturaleza frio calor match trip',
      () => QVC.abre(),
    ],
    [
      '',
      'La ciudad en 1, 2 o 3 días',
      'Lugares cercanos y un plan que se puede deshacer',
      '🏙️',
      'ciudad dias recorrido cercano itinerario city days walk',
      () => C13.abre(),
    ],
    [
      '',
      'Mes ideal de playa',
      'La mejor, buena o mala época, mes a mes',
      '🏖️',
      'playa mes temporada banarse beach month season',
      () => MIP.abre(),
    ],
    [
      '',
      'Mar seguro',
      'Banderas, resaca y lo que dice el salvavidas',
      '🚩',
      'bandera playa resaca corriente mar seguro flag rip current',
      () => MRS.abre(),
    ],
    [
      '',
      'Saltar entre islas',
      'Orden, noches, ferry y un día de colchón',
      '⛴️',
      'isla ferry barco noches colchon island hop ferry',
      () => SAI.abre(),
    ],
    [
      '',
      'Subir de a poco',
      'Avisa si la altura de cada noche sube muy rápido',
      '⛰️',
      'altura montana aclimatar noche altitud altitude acclimatize',
      () => SDP.abre(),
    ],
    [
      '',
      'Preparar la caminata',
      'Distancia, desnivel, vuelta, luz, permiso y aviso',
      '🥾',
      'caminata trekking sendero desnivel permiso hike trail',
      () => PCM.abre(),
    ],
    [
      '',
      'Noche en el desierto',
      'Día, noche, agua, arena y lo que falta en la maleta',
      '🏜️',
      'desierto noche agua arena senal desert night',
      () => NDE.abre(),
    ],
    [
      '',
      'Noches de estrellas',
      'Luna y horas oscuras, sin prometer cielo despejado',
      '✨',
      'estrellas luna oscuridad cielo stars moon dark',
      () => NES.abre(),
    ],
    [
      '',
      'Mi colección',
      'Ciudades, islas, montañas, desiertos y playas visitadas',
      '🏅',
      'coleccion visitado sello ciudad isla montana desierto playa collection stamp',
      () => MCL.abre(),
    ],
  ],
  /* [clave, icono, tema, qué resuelve, [[grupo, funciones (clave de vista o nombre)]]] */
  T: [
    [
      'planear',
      '🗺️',
      'Planear',
      'Tu ruta, tus lugares y el grupo',
      [
        [
          'Tu ruta',
          [
            'plan',
            'calendario',
            'revision',
            'Horarios que chocan',
            'Horario del día',
            'Ordenar mi día',
            'La ciudad en 1, 2 o 3 días',
            'Ritmo de tus días',
            'Intercambiar dos días',
            'Ruta sin volver atrás',
            'Lugar en el día equivocado',
            'Versiones del itinerario',
            'Cuenta regresiva del viaje',
            'Mover el viaje',
            'Mis viajes',
            'Reservas que abren con fecha',
            'Plan B para días de lluvia',
            'Semana y cronograma',
            'Pasar a Google Calendar',
            'Llevar a Notion',
            'Encuentro del tour',
          ],
        ],
        [
          'Lugares',
          [
            '¿Para dónde me alcanza?',
            'Comparar dos destinos',
            '¿Qué viaje me calza?',
            'lugares',
            'Lugares por ciudad',
            'Guardados que te faltan',
            'buscar',
            'opciones',
            'Buscar en mi viaje',
            'Tablero de ideas',
            'Imprescindibles a salvo',
            'Buscar un vuelo',
          ],
        ],
        ['En grupo', ['Compartir tu plan', 'Votación del grupo', 'Repartir al grupo']],
      ],
    ],
    [
      'papeles',
      '🎫',
      'Reservas y papeles',
      'Códigos, pagos, visas y documentos',
      [
        [
          'Reservas y pagos',
          [
            'reservas',
            'Pegar una reserva',
            'pagos',
            'Llegada tarde al hotel',
            'Noches por resolver',
            'Reconfirmar reservas',
          ],
        ],
        [
          'Papeles',
          [
            'documentos',
            'guia',
            'Días permitidos',
            'tramites',
            'Aduana y regreso a Chile',
            'Vigencia del pasaporte',
            'Permisos electrónicos de entrada',
          ],
        ],
      ],
    ],
    [
      'vuelo',
      '✈️',
      'Vuelo y maleta',
      'El avión, el jet lag y qué llevar',
      [
        [
          'El vuelo',
          ['vuelo', 'Check-in del vuelo', 'Asiento y puerta', '¿De qué lado me siento?', 'Escala larga', 'Respira'],
        ],
        [
          'Jet lag',
          ['Plan contra el jet lag', 'Hora de dormir en destino', 'Cambios de hora', 'Qué cambia en el próximo país'],
        ],
        [
          'La maleta',
          [
            'equipaje',
            '¿Cabe en la cabina?',
            'Peso de la maleta',
            '¿Va contigo o en la maleta?',
            'Etiqueta para la maleta',
            'Equipaje en consigna',
            'Baterías y power banks en vuelo',
            'Envío de maletas entre hoteles',
            'Maletas despachadas y reclamo',
            'Noche en el desierto',
          ],
        ],
      ],
    ],
    [
      'dia',
      '📅',
      'Día a día',
      'Qué toca hoy, mañana y en los ratos libres',
      [
        [
          'Hoy y mañana',
          [
            'hoy',
            'Modo en la calle',
            'Voy atrasado',
            'Preparar mañana',
            'Antes de cada parada',
            'Lo que quedó pendiente',
            '¿Qué alcanzo a hacer?',
            'Liberar un día',
            'Descanso entre días',
            'Clima de mañana',
            'clima',
            'Feriados del país',
            'Planes sin luz de día',
            'Mes ideal de playa',
            'Noches de estrellas',
            '¿Qué me pongo hoy?',
          ],
        ],
        ['Tiempo libre', ['Tiempo libre', '¿Qué hacemos ahora?', 'Que decida la ruleta', '¿A quién le toca?']],
        [
          'El hotel y la rutina',
          [
            '¿Llevo todo?',
            'Dejar el hotel',
            '¿Dónde lo guardé?',
            '¿Cuándo lavo la ropa?',
            'Temporizadores',
            'Sonidos para dormir',
            'Luz de noche',
            'herr',
            'Conversor rápido de medidas',
            'Cosas prestadas y arriendos',
            'Horarios de cierre y último acceso',
            'Desayuno del hotel',
            'Recoger la lavandería',
            'Mañana cambias de hotel',
            'Espera con maletas',
            'Código de acceso',
          ],
        ],
      ],
    ],
    [
      'moverse',
      '🚇',
      'Moverse',
      'Volver a tiempo y encontrar lo que necesitas',
      [
        [
          'Volver a tiempo',
          ['Volver al hotel', 'Último metro o bus', 'Hora de volver', '¿A qué hora salgo?', 'Volver aquí'],
        ],
        [
          'Cerca de ti',
          ['Cerca de mí', '¿Cuánto me demoro caminando?', '¿Cuánto falta en la fila?', '¿Qué tan lejos estoy de casa?'],
        ],
        [
          'Transporte',
          [
            'traslados',
            'Próximo traslado',
            'Saltar entre islas',
            'Excursión por el día',
            'Tarjeta de transporte',
            'Viaje en auto',
            'Color y patente del auto',
            'Salida de metro y punto de encuentro',
            'Trenes de alta velocidad y andén',
            'Pases y abonos por horas o días',
          ],
        ],
      ],
    ],
    [
      'hablar',
      '💬',
      'Hablar y conectarse',
      'Idioma, internet, batería y tu gente',
      [
        [
          'Idioma',
          [
            'frases',
            'Traducir',
            'Muéstralo con dibujos',
            'Pizarra',
            'Letrero grande',
            'Deletrear',
            'Lupa',
            'Costumbres y etiqueta local',
            'Tarjeta de alergias y dieta',
          ],
        ],
        [
          'Internet y batería',
          [
            'Wifi guardado',
            'Hoja del día sin internet',
            'Códigos QR',
            '¿Me alcanzan los datos?',
            '¿Alcanza el internet?',
            'Ahorro de batería',
            '¿Cuántas cargas me quedan?',
            'Enchufes y voltaje',
            'Apps y pagos antes de aterrizar',
          ],
        ],
        ['Tu gente', ['Avisar en casa', 'Buena hora para llamar a casa', 'Contactos del viaje']],
      ],
    ],
    [
      'dinero',
      '💳',
      'Dinero',
      'Lo que gastas, lo que queda y si conviene',
      [
        [
          'Cada día',
          [
            'Gasto del día',
            'gastos',
            'Días sin gastos anotados',
            'Gastos repetidos',
            'efectivo',
            '¿Me alcanza el efectivo?',
            'presupuesto',
            '¿En cuánto termino?',
            'Plata realmente libre',
            '¿Cuánto llevo gastado?',
            'Efectivo que sobra',
            'Cuentas al volver',
          ],
        ],
        [
          'Antes de pagar',
          [
            'Propinas',
            'Casa de cambio',
            '¿En qué moneda pago?',
            '¿Es caro?',
            '¿Cuál conviene más?',
            'Chuleta de precios',
            'Dividir la cuenta por plato',
            'Tus bancos',
          ],
        ],
        [
          'Compras y devoluciones',
          [
            'compras',
            'Antes de dejar el país',
            'Regalos pendientes',
            'Plata por recuperar',
            'Ahorrar para el viaje',
            'Tax-free y devolución de IVA',
            'Tallas de ropa y calzado',
            'Tarjetas bancarias y aviso de viaje',
            'Recibos y garantías de compras',
            'Compras en tu ruta',
            'Archivador de boletas',
            'Vales y créditos por vencer',
          ],
        ],
        ['Compromisos y cuotas', ['Cuotas del viaje', 'Suscripciones y pruebas gratis', 'Cuentas de la casa']],
      ],
    ],
    [
      'salud',
      '🛟',
      'Salud y seguridad',
      'Si algo pasa y para que no pase',
      [
        ['Si pasa algo', ['Emergencias del país', 'Si algo sale mal', 'Señal de ayuda', 'Objetos perdidos', 'mano']],
        ['Para evitar problemas', ['Estafas comunes', 'Agua y comida segura']],
        [
          'Cuidarte',
          [
            'Vacunas',
            'Remedios',
            'Remedios allá',
            'Protector solar',
            'Agua del día',
            'Mar seguro',
            'Subir de a poco',
            'Preparar la caminata',
            'Seguro de viaje y asistencia',
            '¿Me alcanzan los remedios?',
          ],
        ],
      ],
    ],
    [
      'recuerdos',
      '📔',
      'Comida y recuerdos',
      'Tu diario, qué probar y tus fotos',
      [
        [
          'Tu diario',
          [
            'Nota rápida',
            'diario',
            'Racha de días de viaje',
            'resumen',
            'Película del viaje',
            'Carta para después',
            'Lecciones para el próximo viaje',
          ],
        ],
        [
          'Comida y fotos',
          [
            'platos',
            'Hora de comer',
            'Luz para fotos',
            'Reto de fotos',
            'Lo mejor del viaje',
            'Respaldo de fotos y espacio',
            'Tiendas de conveniencia',
            'Cierra este día',
            'Último pedido',
          ],
        ],
        [
          'Logros y juegos',
          ['logros', 'Cuántos destinos me faltan', 'Mi colección', 'Bingo de viaje', '¿Cuál es más caro?'],
        ],
      ],
    ],
    [
      'avisos',
      '🔔',
      'Avisos y ajustes',
      'Que el Atlas te avise solo',
      [
        [
          'Que te avise',
          [
            'Avisos de hoy',
            'Lo que viene',
            'Recordatorios',
            'Fechas importantes',
            'Notificaciones',
            'Avisos con el Atlas cerrado',
          ],
        ],
        ['Tu teléfono', ['Silencio total', 'Fondo de pantalla']],
      ],
    ],
  ],
  tema: (k) => ORG.T.find((t) => t[0] === k),
  claves: (t) => t[4].flatMap((g) => g[1]),
  /* a qué tema pertenece una vista */
  de(v) {
    const t = ORG.T.find((t) => ORG.claves(t).includes(v));
    return t ? t[0] : v === 'tema' ? ORG.k : '';
  },
  f: (k) => ORG.M.get(k),
  va(x) {
    ENC.anota(x);
    if (x[5]) x[5]();
    else VIS.ver(x[0]);
    if (!x[5]) ORG.sube();
  },
  sube() {
    const e = $('orB');
    if (e && e.getBoundingClientRect().top < 0)
      e.scrollIntoView({ behavior: MOV.quieto() ? 'auto' : 'smooth', block: 'start' });
  },
  abre(k) {
    ORG.k = k;
    try {
      sessionStorage.setItem('atlas-tema', k);
    } catch (e) {}
    VIS.ver('tema');
    ORG.sube();
  },
  /* una función con su estrella, igual en los temas y en el buscador */
  fila(x, va, al, con?) {
    const k = FUN.k(x),
      f = FUN.fijas().includes(k),
      e = h(
        'div',
        { class: 'fuf', 'data-k': k },
        h(
          'button',
          { type: 'button', class: 'fun', on: { click: () => va(x) } },
          HER.nt('i', x[3]),
          h('span', null, h('b', null, x[1]), h('small', null, x[2]), con ? h('em', null, ENC.tema(x)[2]) : null),
        ),
        h(
          'button',
          {
            type: 'button',
            class: 'fup',
            'aria-pressed': f,
            'aria-label': 'Dejar en tus accesos',
            title: 'Dejar en tus accesos',
            on: {
              click: () => {
                let L = FUN.fijas();
                if (f) L = L.filter((y) => y !== k);
                else if (L.length >= 8) {
                  toast('Puedes dejar hasta ocho accesos');
                  return;
                } else L.push(k);
                if (!HER.graba('fijas', L)) return;
                al(k);
                toast(f ? 'Quitada de tus accesos' : 'Agregada a tus accesos');
              },
            },
          },
          f ? '★' : '☆',
        ),
      );
    return e;
  },
  pinta() {
    const b = $('vw-tema'),
      t = ORG.tema(ORG.k) || ORG.T[0],
      pin = (k?) => {
        const y = scrollY;
        b.replaceChildren(
          h(
            'div',
            { class: 'cab orc' },
            h(
              'div',
              null,
              h('h3', { class: 'sub' }, HER.nt('span', t[1] + ' '), h('span', null, t[2])),
              h('p', { class: 'm' }, t[3]),
            ),
          ),
          ...(t[4].length > 1 && ORG.claves(t).length > 10
            ? [
                h(
                  'div',
                  { class: 'ors', role: 'group', 'aria-label': 'Ir a un grupo' },
                  ...(t[4] as any).map(([g, L], i) =>
                    h(
                      'button',
                      { type: 'button', class: 'chip', on: { click: () => ENC.salta(b.querySelectorAll('.org')[i]) } },
                      h('span', null, g),
                      HER.nt('small', String(L.length)),
                    ),
                  ),
                ),
              ]
            : []),
          ...(t[4] as any).map(([g, L]) =>
            h(
              'section',
              { class: 'org' },
              h('h4', null, g),
              h('div', { class: 'fus' }, ...L.map((k) => ORG.fila(ORG.f(k), ORG.va, pin))),
            ),
          ),
        );
        if (k) {
          scrollTo(0, y);
          const n = [...b.querySelectorAll('.fuf')].find((e) => e.dataset.k === k);
          if (n) n.querySelector('.fup').focus({ preventScroll: true });
        }
      };
    pin();
  },
  /* la fila de temas y las pestañas del tema abierto */
  marca() {
    const v = VIS.v,
      k = ORG.de(v),
      t = ORG.tema(k),
      P = t ? ORG.claves(t).filter((x) => VIS.L.some((y) => y[0] === x)) : [],
      n = $('vTem'),
      vt = $('vTabs');
    if (!n) return;
    if (k) ORG.k = k as any;
    n.hidden = v === 'inicio';
    n.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.te === (k || 'inicio')));
    vt.hidden = v === 'inicio' || !P.length;
    vt.querySelectorAll('[data-v]').forEach((b) => (b.hidden = !(b.dataset.v === 'tema' || P.includes(b.dataset.v))));
    P.forEach((x) => vt.append(vt.querySelector('[data-v="' + x + '"]')));
    delete (VID.pos as any).vtabs;
    const a = n.querySelector('[aria-pressed=true]');
    if (a && !n.hidden) {
      n.scrollLeft = a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2;
      ACM.pestana(n, a);
    }
    const av = vt.querySelector('[data-v="' + v + '"]');
    if (av && !vt.hidden) ACM.pestana(vt, av);
  },
  arma() {
    /* vistas nuevas: el inicio y las tarjetas de un tema */
    VIS.L.unshift(['inicio', 'Inicio'], ['tema', 'Todo el tema']);
    const s = $('s-viaje'),
      vt = $('vTabs');
    const bt = (k, t) => h('button', { type: 'button', 'data-v': k, on: { click: () => VIS.ver(k) } }, t);
    vt.prepend(bt('inicio', 'Inicio'), bt('tema', 'Todo el tema'));
    s.append(
      h('div', { class: 'vw', id: 'vw-tema', hidden: true }),
      h('div', { class: 'vw', id: 'vw-inicio', hidden: true }),
    );
    $('vw-inicio').append(
      $('vCta'),
      $('aviL'),
      h('div', { id: 'inA' }),
      h('div', { id: 'inB' }),
      h('div', { id: 'inC' }),
    );
    const O = new Map(
      FUN.todas()
        .concat(ORG.N)
        .map((x) => [FUN.k(x), x]),
    );
    ORG.M = O;
    const pu = new Set(ORG.T.flatMap(ORG.claves));
    [...O.keys()].filter((k) => !pu.has(k)).forEach((k) => console.error('sin tema', k));
    FUN.G = ORG.T.map((t) => [t[2], ORG.claves(t).map(ORG.f)]);
    /* arriba: buscar y, siempre a la vista, emergencias */
    const fu = $('fuB'),
      li = h('div', { class: 'orb', id: 'orB' }),
      sos = h(
        'button',
        { type: 'button', class: 'orq', on: { click: () => EMG.abre() } },
        HER.nt('i', '🆘'),
        h('span', null, 'Emergencias'),
      );
    fu.before(li);
    li.append(fu, sos);
    fu.querySelector('span').textContent = 'Buscar entre ' + O.size + ' funciones';
    VJ.propias.push('atlas-usadas');
    li.after(
      h(
        'nav',
        { class: 'ort', id: 'vTem', 'aria-label': 'Temas de Mi viaje', hidden: true },
        h(
          'button',
          { type: 'button', 'data-te': 'inicio', on: { click: () => VIS.ver('inicio') } },
          HER.nt('i', '🏠'),
          h('span', null, 'Inicio'),
        ),
        ...ORG.T.map((t) =>
          h(
            'button',
            { type: 'button', 'data-te': t[0], on: { click: () => ORG.abre(t[0]) } },
            HER.nt('i', t[1]),
            h('span', null, t[2]),
          ),
        ),
      ),
    );
    const ma = VIS.marca;
    VIS.marca = function () {
      ORG.marca();
      ma();
    };
    const pi = VIS.pinta;
    VIS.pinta = async function () {
      if (S.tab === 'viaje') {
        if (VIS.v === 'tema') ORG.pinta();
        if (VIS.v === 'inicio') INC.pinta();
      }
      await pi();
    };
    /* se parte siempre en Inicio; si la página se recarga en la misma visita, vuelve a lo que estaba abierto */
    let ya = 0;
    try {
      ya = sessionStorage.getItem('atlas-vista') as any;
      sessionStorage.setItem('atlas-vista', '1');
      ORG.k = (ORG.tema(sessionStorage.getItem('atlas-tema')) || ORG.T[0])[0] as any;
    } catch (e) {}
    const g = store.get('viaje-vista', 'inicio');
    VIS.v = ya && VIS.L.some((x) => x[0] === g) ? g : 'inicio';
    VIS.marca();
    if (S.tab === 'viaje') VIS.pinta();
    AVI.ult = '';
    AVI.re();
    /* al cerrar una ventana, el inicio se pone al día */
    document.addEventListener(
      'close',
      (e) => {
        if ((e.target as any).tagName === 'DIALOG' && VIS.v === 'inicio' && S.tab === 'viaje')
          setTimeout(() => {
            if (!document.querySelector('dialog[open]')) INC.pinta();
          }, 60);
      },
      true,
    );
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && VIS.v === 'inicio' && S.tab === 'viaje' && !document.querySelector('dialog[open]'))
        INC.pinta();
    });
  },
};
