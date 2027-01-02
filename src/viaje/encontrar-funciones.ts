import { MOV } from '../animaciones/movimiento';
import { store } from '../nucleo/almacen';
import { IDM } from '../nucleo/idiomas';
import { go } from '../nucleo/navegacion';
import { norm } from '../nucleo/texto';
import { FUN } from './buscador-funciones';
import { ORG } from './organizador';

/* ===== encontrar funciones de Mi viaje: más palabras, tolerancia a errores y las usadas hace poco ===== */
export const ENC: any = {
  /* palabras que no ayudan a buscar */
  V: new Set(
    'el la los las un una unos unas de del al a en y o con para por mi mis me que como donde cual es esta hay quiero necesito the an of to in on at for my and or is are how what where do i can with'.split(
      ' ',
    ),
  ),
  /* grupos de palabras parecidas, en español e inglés */
  S: [
    'maleta valija equipaje luggage baggage suitcase bag',
    'dinero plata money luca',
    'medico doctor hospital clinica clinic enfermo enferma sick ill urgencia',
    'remedio remedios medicina medicinas medicamento medicamentos pastilla pastillas pildora medicine medicines medication pills drugs farmacia pharmacy',
    'metro subway underground tube',
    'bus micro colectivo autobus omnibus coach',
    'auto coche carro car',
    'alquiler arriendo arrendar alquilar rental rent hire',
    'celular movil smartphone',
    'bateria pila battery',
    'cargador charger',
    'adaptador adapter adaptor enchufe plug socket',
    'traducir traductor translate translator translation',
    'robo robar robaron theft stolen robbery robbed',
    'policia police cops',
    'ajustes configuracion settings preferences',
    'sincronizar sync vincular',
    'lavar lavado lavanderia laundry wash washing',
    'itinerario itinerary ruta route',
    'direccion address',
    'indicaciones directions',
    'caminar caminando caminata walk walking',
    'fila cola queue',
    'empacar equipaje packing pack',
    'jetlag desfase',
    'huso timezone',
    'consigna guarderia custodia locker storage',
    'calculadora calculator',
    'barato cheap cheaper',
    'zapatos zapatillas calzado shoes sneakers footwear',
    'amanecer sunrise',
    'atardecer sunset',
    'linterna flashlight torch',
    'costumbres cultura culture customs manners',
    'silbato whistle',
    'ansiedad nervios estres anxiety stress panic',
    'ruido noise',
    'prestado prestamo prestada borrowed borrow lent',
    'deuda deber deben debt owe owed',
    'ahorro ahorrar savings save saving',
    'estacionamiento aparcamiento parking',
    'patente matricula plate',
    'cedula carnet dni id',
    'revision revisar review',
    'tareas tarea tasks task checklist',
    'mareo mareado dizzy nausea',
    'pasaje pasajes boleto boletos ticket tickets',
    'reserva reservas booking bookings reservation reservations',
    'vuelo vuelos avion flight flights plane airplane',
    'gastos gasto expenses expense spending spend',
    'divisa divisas exchange currency moneda',
    'cajero atm',
    'bano banos wc toilet restroom bathroom loo',
    'comida comer food eat meal',
    'propina propinas tip tips tipping gratuity',
    'clima pronostico weather forecast',
    'feriado festivo holiday holidays',
    'emergencia emergency',
    'perdido perdi lost missing',
    'seguro insurance',
    'respaldo backup',
    'imprimir print',
    'exportar export',
    'importar import',
    'compartir share',
    'grupo group amigos friends',
    'juego game',
    'azar sorteo random',
    'foto fotos photo photos picture pictures',
    'diario journal diary',
    'nota notas note notes',
    'alarma alarm despertador',
    'recordatorio reminder',
    'aviso avisos alerta alert alerts notification notificacion',
    'dormir sueno sleep sleeping',
    'reloj clock',
    'mapa map',
    'ubicacion location gps',
    'datos data esim sim',
    'clave contrasena password',
    'aduana customs',
    'reembolso devolucion refund',
    'tarjeta card',
    'banco bank',
    'efectivo cash',
    'presupuesto budget',
    'regalo regalos gift gifts present',
    'compras shopping',
    'tienda store shop',
    'tren train',
    'anden platform',
    'horario horarios hours schedule opening',
    'cerrado closed',
    'lluvia rain paraguas umbrella',
    'ropa clothes clothing outfit',
    'retraso atraso atrasado delay delayed late',
    'llegada arrival',
    'salida departure',
    'cuenta bill',
    'dividir repartir split',
    'recibo boleta receipt',
    'guia guide',
    'embajada embassy consulado consulate',
    'vacuna vacunas vaccine vaccines vaccination shots',
    'alergia allergy allergies',
    'vegano vegan',
    'vegetariano vegetarian',
    'agua water',
    'protector bloqueador sunscreen sunblock',
    'silencio mute silent quiet',
    'fondo wallpaper',
    'dibujo dibujar draw drawing sketch',
    'cartel letrero sign',
    'lupa magnifier magnifying zoom',
    'deletrear spell spelling',
    'respirar respira breathe breathing',
    'escala layover stopover connection',
    'asiento seat ventana window',
    'puerta gate',
    'embarque boarding',
    'peso weight kilos kg',
    'prohibido forbidden banned prohibited restricted',
    'estafa estafas scam scams fraud',
    'familia family',
    'llamar llamada call',
    'contacto contactos contact contacts',
    'fecha fechas date dates',
    'semana week',
    'calendario calendar',
    'agenda schedule planner',
    'pendiente pendientes pending unfinished',
    'choque conflicto conflict clash overlap',
    'postergar postpone reschedule',
    'votar votacion vote voting poll',
    'comparar compare comparison',
    'precio precios price prices cost',
    'caro expensive',
    'talla tallas size sizes',
    'convertir conversor convert converter conversion',
    'medidas units measurement',
    'velocidad speed',
    'pase abono pass',
    'estacion station',
    'encuentro meeting meetup',
    'codigo code',
    'llave llaves key keys',
    'olvidar olvide forget forgot',
    'desayuno breakfast',
    'cena dinner',
    'cocina kitchen',
    'museo museum',
    'templo temple',
    'entrada entradas admission',
    'logros medallas achievements badges medals',
    'recuerdos memories',
    'resumen summary album',
    'carta letter',
    'regresiva countdown',
    'favoritos favourites favorites saved guardados',
    'documentos documents papeles papers',
    'pasaporte passport',
    'vencimiento vence expiry expiration expires',
    'visa visado',
    'permiso permit authorisation authorization',
    'herramientas tools',
    'temporizador timer cronometro stopwatch',
    'hidratacion hydration beber drink',
    'bencina gasolina combustible fuel gas petrol',
    'casa hogar home',
    'distancia distance lejos far',
    'espera esperar wait waiting',
    'aburrido bored',
    'ideas suggestions sugerencias',
    'ruleta wheel roulette',
    'turno turn',
    'habitacion pieza room',
    'alojamiento accommodation lodging',
    'noche night',
    'oscuro dark',
    'frontera border',
    'pais country',
    'idioma language',
    'hablar speak talk',
    'frases phrases',
    'palillos chopsticks',
  ].map((g) => g.split(' ')),
  /* palabras extra para funciones concretas */
  X: {
    plan: 'sync itinerary route print backup offline link devices',
    revision: 'review check errors problems issues',
    'Horarios que chocan': 'overlap double booked',
    'Horario del día': 'planner timetable organise',
    'Cuenta regresiva del viaje': 'days left until',
    'Mover el viaje': 'change dates postpone',
    'Mis viajes': 'new trip switch trips',
    'Reservas que abren con fecha': 'tickets release sold out',
    'Plan B para días de lluvia': 'rain indoor bad weather',
    'Semana y cronograma': 'weekly timeline drag',
    'Pasar a Google Calendar': 'export ics events',
    'Encuentro del tour': 'meeting point guide excursion',
    lugares: 'import address saved',
    'Lugares por ciudad': 'favourites favorites saved starred',
    buscar: 'flights hotels activities tickets',
    opciones: 'compare choose cheap alternatives',
    'Buscar en mi viaje': 'find text code',
    'Tablero de ideas': 'kanban priority must see',
    'Compartir tu plan': 'link send friends email',
    'Votación del grupo': 'poll choose decide',
    'Repartir al grupo': 'teams rooms random turns',
    reservas: 'confirmation code tickets',
    'Pegar una reserva': 'import confirmation copy',
    pagos: 'pay cancellation due instalment balance',
    'Llegada tarde al hotel': 'reception midnight',
    documentos: 'passport insurance id cedula dni scan copies',
    guia: 'requirements entry vaccine plug embassy',
    'Días permitidos': 'stay limit overstay immigration',
    tramites: 'tasks todo checklist to do pendientes',
    'Aduana y regreso a Chile': 'declaration allowance tobacco',
    'Vigencia del pasaporte': 'expiry expiration expires renew',
    'Permisos electrónicos de entrada': 'authorisation authorization',
    vuelo: 'airport departure leave home',
    'Check-in del vuelo': 'boarding pass airline',
    'Asiento y puerta': 'boarding',
    '¿De qué lado me siento?': 'seat window sun view',
    'Escala larga': 'stopover connection transit',
    Respira: 'anxiety fear turbulence calm relax stress breathing meditation',
    'Plan contra el jet lag': 'jetlag tired sleep light',
    'Hora de dormir en destino': 'jetlag sleep bedtime',
    'Cambios de hora': 'timezone time zone clock daylight',
    'Qué cambia en el próximo país': 'border crossing',
    equipaje: 'luggage suitcase clothes empacar hacer la maleta',
    '¿Cabe en la cabina?': 'carry on hand luggage cabin bag size dimensions',
    'Peso de la maleta': 'overweight kilos kg',
    '¿Va contigo o en la maleta?': 'liquids scissors forbidden banned security carry on',
    'Etiqueta para la maleta': 'label name tag print',
    'Equipaje en consigna': 'luggage storage locker left baggage guarderia custodia',
    'Baterías y power banks en vuelo': 'lithium charger',
    'Envío de maletas entre hoteles': 'delivery shipping send',
    'Maletas despachadas y reclamo': 'lost damaged delayed baggage claim compensation',
    hoy: 'now agenda day',
    'Voy atrasado': 'behind schedule running late',
    'Preparar mañana': 'alarm wake up get ready',
    'Lo que quedó pendiente': 'missed skipped yesterday reschedule',
    'Clima de mañana': 'umbrella forecast',
    clima: 'forecast temperature',
    'Feriados del país': 'bank holiday closed',
    'Planes sin luz de día': 'sunrise dusk daylight',
    '¿Qué me pongo hoy?': 'outfit clothes dress code jacket',
    'Tiempo libre': 'gap spare bored',
    '¿Qué hacemos ahora?': 'suggestions ideas bored activities',
    'Que decida la ruleta': 'spin random roulette pick',
    '¿A quién le toca?': 'turns rotate fair',
    '¿Llevo todo?': 'checklist keys forget leaving',
    'Dejar el hotel': 'check out checkout room',
    '¿Dónde lo guardé?': 'safe find hidden lost',
    '¿Cuándo lavo la ropa?': 'wash washing clothes lavar',
    Temporizadores: 'countdown stopwatch cronometro',
    'Sonidos para dormir': 'white noise rain relax',
    'Luz de noche': 'lamp flashlight torch nightlight linterna',
    herr: 'calculator calculadora taxi address convert',
    'Conversor rápido de medidas': 'miles pounds ounces gallons calculator calculadora',
    'Cosas prestadas y arriendos': 'deposit return alquiler rent bike',
    'Horarios de cierre y último acceso': 'opening hours closes last entry',
    'Desayuno del hotel': 'buffet morning',
    'Recoger la lavandería': 'collect washing',
    'Mañana cambias de hotel': 'check out moving',
    'Espera con maletas': 'gap late flight check out',
    'Código de acceso': 'door lockbox key safe pin',
    'Volver al hotel': 'directions get back way',
    'Último metro o bus': 'subway underground timetable micro',
    'Hora de volver': 'countdown cruise alarm',
    '¿A qué hora salgo?': 'departure leave on time',
    'Volver aquí': 'parking estacionamiento aparcamiento location pin saved spot',
    'Cerca de mí': 'nearby restroom bathroom pharmacy atm cash machine charging',
    '¿Cuánto me demoro caminando?': 'walking distance on foot',
    '¿Cuánto falta en la fila?': 'queue wait waiting immigration',
    '¿Qué tan lejos estoy de casa?': 'distance compass',
    traslados: 'transport train bus ferry boat getting between',
    'Tarjeta de transporte': 'transport card top up balance travel card',
    'Viaje en auto': 'driving drive car rental fuel gas petrol coche alquiler',
    'Color y patente del auto': 'licence plate number taxi',
    'Salida de metro y punto de encuentro': 'underground station',
    'Trenes de alta velocidad y andén': 'rail bullet track carriage',
    'Pases y abonos por horas o días': 'rail pass metro ticket',
    frases: 'phrasebook speak language audio',
    Traducir: 'translator camera menu',
    'Muéstralo con dibujos': 'point icons communicate',
    Pizarra: 'whiteboard draw write',
    'Letrero grande': 'banner billboard display name',
    Deletrear: 'phonetic alphabet spelling',
    Lupa: 'magnifying glass read small text',
    'Costumbres y etiqueta local': 'culture manners rules respect chopsticks',
    'Tarjeta de alergias y dieta': 'vegan vegetarian gluten free peanuts shellfish nuts',
    'Wifi guardado': 'wifi password network',
    'Códigos QR': 'generate create qr',
    '¿Me alcanzan los datos?': 'mobile data sim gb roaming',
    '¿Alcanza el internet?': 'speed test wifi connection',
    'Ahorro de batería': 'low power phone pila',
    '¿Cuántas cargas me quedan?': 'powerbank charger battery',
    'Enchufes y voltaje': 'adapter adaptor socket outlet charger hairdryer',
    'Apps y pagos antes de aterrizar': 'download apps pay',
    'Avisar en casa': 'family message arrived safe check in',
    'Buena hora para llamar a casa': 'phone family time difference',
    'Contactos del viaje': 'phone numbers call driver guide',
    'Gasto del día': 'spending left today limit',
    gastos: 'expenses money currency converter calculator calculadora split',
    'Días sin gastos anotados': 'forgot missing',
    efectivo: 'atm withdrawal money notes commission',
    '¿Me alcanza el efectivo?': 'atm money',
    presupuesto: 'limit money',
    '¿Cuánto llevo gastado?': 'total spent progress',
    'Efectivo que sobra': 'coins change remaining',
    Propinas: 'tipping gratuity service charge',
    'Casa de cambio': 'exchange rate bureau dollars',
    '¿En qué moneda pago?': 'card terminal conversion fee',
    '¿Es caro?': 'cheap price overpriced rip off',
    '¿Cuál conviene más?': 'compare unit price supermarket deal',
    'Chuleta de precios': 'conversion table cheat sheet',
    'Dividir la cuenta por plato': 'share check restaurant',
    'Tus bancos': 'bank credit debit',
    compras: 'souvenirs gifts buy',
    'Antes de dejar el país': 'last day',
    'Regalos pendientes': 'presents souvenirs',
    'Plata por recuperar': 'refund deposit debt owe owed deuda deben',
    'Ahorrar para el viaje': 'savings goal piggy bank',
    'Tax-free y devolución de IVA': 'vat tax reclaim receipts',
    'Tallas de ropa y calzado': 'shoes sneakers clothes',
    'Tarjetas bancarias y aviso de viaje': 'credit debit blocked card',
    'Recibos y garantías de compras': 'guarantee return invoice',
    'Emergencias del país': 'police ambulance fire hospital doctor medico embassy consulate help',
    'Si algo sale mal': 'theft stolen robbery accident sick ill doctor medico hospital help cancelled problem',
    'Señal de ayuda': 'sos whistle alarm lost rescue',
    'Objetos perdidos': 'lost and found forgot left behind',
    mano: 'police ambulance fire clock emergency',
    'Estafas comunes': 'pickpocket theft fraud safety',
    'Agua y comida segura': 'tap water drink ice street food stomach',
    Vacunas: 'vaccination shots yellow fever',
    Remedios: 'pills medication drugs meds dose',
    'Remedios allá': 'pharmacy headache painkiller pills mareo dizzy first aid',
    'Protector solar': 'sunblock spf sunburn beach',
    'Agua del día': 'hydration drink',
    'Seguro de viaje y asistencia': 'policy coverage doctor medico hospital medical',
    '¿Me alcanzan los remedios?': 'pills medication supply',
    'Nota rápida': 'write memo journal',
    diario: 'diary notes photos voice stamps',
    'Racha de días de viaje': 'streak consecutive',
    resumen: 'album download recap',
    'Carta para después': 'time capsule future',
    platos: 'food eat try restaurant',
    'Luz para fotos': 'sunrise sunset golden hour moon',
    'Reto de fotos': 'photography game camera',
    'Lo mejor del viaje': 'ranking favourites top',
    'Respaldo de fotos y espacio': 'cloud memory full space',
    'Tiendas de conveniencia': 'shop minimarket seven eleven',
    'Cierra este día': 'closed closing day weekly',
    'Último pedido': 'kitchen closes dinner',
    logros: 'badges medals stats',
    'Cuántos destinos me faltan': 'countries visited progress',
    'Bingo de viaje': 'game kids',
    '¿Cuál es más caro?': 'game quiz guess',
    'Avisos de hoy': 'warnings notifications',
    Recordatorios: 'alarm todo task',
    Notificaciones: 'settings ajustes configuracion permission',
    'Avisos con el Atlas cerrado': 'background push',
    'Silencio total': 'mute quiet sound off settings',
    'Fondo de pantalla': 'lock screen background',
    '¿Qué viaje me calza?': 'match trip month budget city nature cold heat',
    'La ciudad en 1, 2 o 3 días': 'city days nearby itinerary',
    'Mes ideal de playa': 'beach month season',
    'Mar seguro': 'beach flags rip current lifeguard',
    'Saltar entre islas': 'island hop ferry nights',
    'Subir de a poco': 'altitude acclimatize mountain',
    'Preparar la caminata': 'hike trail turnaround permit',
    'Noche en el desierto': 'desert night packing',
    'Noches de estrellas': 'stars moon dark sky',
    'Mi colección': 'collection visited stamp',
  },
  limpia: (s) =>
    norm(s)
      .replace(/wi-fi/g, 'wifi')
      .replace(/check[- ]?(in|out)/g, 'check$1')
      .replace(/jet ?lag/g, 'jetlag')
      .replace(/time ?zone/g, 'timezone')
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim(),
  /* raíz aproximada: pasaportes y pasaporte quedan iguales */
  raiz: (w) => (w.length > 4 ? w.replace(/(es|s)$/, '') : w),
  parecidas(w) {
    if (!ENC.I) {
      ENC.I = new Map();
      ENC.S.forEach((g) =>
        g.forEach((p) => {
          const r = ENC.raiz(p);
          ENC.I.set(r, (ENC.I.get(r) || []).concat(g));
        }),
      );
    }
    return ENC.I.get(ENC.raiz(w)) || [];
  },
  /* distancia de edición con tope */
  cerca(a, b, m) {
    if (Math.abs(a.length - b.length) > m) return false;
    let p = Array.from({ length: b.length + 1 }, (_, i) => i),
      q = null;
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (q && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], q[j - 2] + 1);
      }
      q = p;
      p = c;
    }
    return p[b.length] <= m;
  },
  tema: (x) => ORG.T.find((t) => ORG.claves(t).includes(FUN.k(x))),
  indice() {
    if (ENC.C && ENC.l === IDM.l) return ENC.C;
    ENC.l = IDM.l;
    const dos = (s) => ENC.limpia(s + ' ' + (IDM.l === 'es' ? '' : IDM.t(s)));
    return (ENC.C = ORG.T.flatMap((t) =>
      (t[4] as any).flatMap(([g, L]) =>
        L.map((k) => {
          const x = ORG.f(k),
            n = dos(x[1]),
            d = dos(x[2]),
            o = ENC.limpia(x[4] + ' ' + (ENC.X[k] || '')),
            e = dos(t[2]) + ' ' + dos(g);
          return {
            x,
            n,
            v: ENC.limpia(IDM.t(x[1])),
            N: n.split(' '),
            D: d.split(' '),
            O: o.split(' '),
            E: e.split(' '),
            todo: ' ' + [n, d, o].join(' '),
          };
        }),
      ),
    ));
  },
  /* cuánto calza una palabra con una lista */
  calza(w, L) {
    let m = 0;
    const r = ENC.raiz(w);
    for (const p of L) {
      if (p === w) return 3;
      if (p.startsWith(w) || (r.length > 3 && ENC.raiz(p) === r)) m = 2;
      else if (!m && w.length > 3 && p.includes(w)) m = 1;
    }
    return m;
  },
  puntos(w, e, flojo) {
    let m = Math.max(ENC.calza(w, e.N) * 4, ENC.calza(w, e.D) * 2, ENC.calza(w, e.O) * 2.5, ENC.calza(w, e.E));
    if (m >= 5) return m;
    const S = ENC.parecidas(w).filter((s) => s !== w);
    if (S.length) {
      if (S.some((s) => e.N.includes(s))) m = Math.max(m, 4.5);
      else if (S.some((s) => e.O.includes(s) || e.D.includes(s))) m = Math.max(m, 3.5);
    }
    if (!m && flojo && w.length > 4) {
      const t = w.length > 7 ? 2 : 1,
        hay = (L) => L.some((p) => p.length > 3 && ENC.cerca(w, p, t));
      m = hay(e.N) ? 3 : hay(e.O) || hay(e.D) ? 2 : 0;
    }
    return m;
  },
  /* ante una palabra general, primero la función principal */
  P: Object.fromEntries(
    [
      ['equipaje', 'maleta maletas equipaje valija luggage baggage suitcase'],
      ['Vigencia del pasaporte', 'pasaporte pasaportes passport'],
      ['gastos', 'dinero plata money gastos expenses'],
      ['platos', 'comida food comer'],
      ['reservas', 'hotel hoteles hotels'],
      ['Contactos del viaje', 'telefono phone'],
      ['Ahorro de batería', 'celular movil mobile'],
      ['Enchufes y voltaje', 'charger cargador adaptador adapter'],
      ['Luz para fotos', 'sunrise amanecer sunset atardecer'],
      ['Remedios', 'medicina medicinas medicine medicamento medicamentos'],
    ].flatMap(([k, s]) => s.split(' ').map((w) => [w, k])),
  ),
  halla(s) {
    const q = ENC.limpia(s);
    ENC.flojo = false;
    if (!q) return [];
    let P = q.split(' ');
    const F = P.filter((p) => !ENC.V.has(p));
    if (F.length) P = F;
    const I = ENC.indice();
    const corre = (flojo, todas) =>
      I.map((e) => {
        let t = 0,
          c = 0;
        for (const w of P) {
          const m = ENC.puntos(w, e, flojo);
          if (m) {
            t += m;
            c++;
          }
        }
        if (!c || (todas && c < P.length)) return null;
        if (ENC.P[F.join(' ') || q] === FUN.k(e.x)) t += 15;
        if (e.v === q || e.n === q) t += 30;
        else if (e.v.startsWith(q) || e.n.startsWith(q)) t += 10;
        else if (P.length > 1 && e.todo.includes(' ' + q)) t += 8;
        return { x: e.x, t: t + c * 20 };
      })
        .filter(Boolean)
        .sort((a, b) => b.t - a.t)
        .map((y) => y.x);
    let R = corre(false, true);
    if (R.length) return R;
    R = corre(true, true);
    if (!R.length && P.length > 1) R = corre(true, false);
    ENC.flojo = R.length > 0;
    return R;
  },
  /* usadas hace poco: solo en este equipo */
  usadas() {
    const v = store.get('usadas', []);
    return (Array.isArray(v) ? v : []).filter((k) => typeof k === 'string' && ORG.M.has(k)).slice(0, 6);
  },
  anota(x) {
    const k = FUN.k(x);
    store.set('usadas', [k, ...ENC.usadas().filter((y) => y !== k)].slice(0, 6));
  },
  /* resultados para el buscador general */
  general(q) {
    if (q.length < 3 || !ORG.M) return [];
    const R = ENC.halla(q);
    return ENC.flojo ? [] : R;
  },
  ir(x) {
    go('viaje');
    setTimeout(() => ORG.va(x), 60);
  },
  salta(e) {
    if (e) e.scrollIntoView({ behavior: MOV.quieto() ? 'auto' : 'smooth', block: 'start' });
  },
};
