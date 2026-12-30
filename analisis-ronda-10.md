# Análisis de la ronda 10

Fecha: 29 de diciembre de 2026. Punto de partida comprobado en el navegador: 136 destinos, 1.674 lugares y 216 funciones.

Revisé el texto de las diez pestañas a 390 y 1.366 px, en español e inglés, con Chile y sin viaje creado, y miré parte de las capturas. Además cargué los 136 destinos en ambos idiomas y leí los archivos de `sitio/data/`. Esas pruebas no mostraron desborde lateral ni errores de consola. No revisé el modo oscuro, el uso sin internet ni un viaje en curso.

## 1. Qué falta, qué está débil y qué está desactualizado

### Mundo

- **Cobertura desigual.** Europa tiene 45 destinos y 629 lugares. Sudamérica tiene 9 destinos y 69 lugares, y Centroamérica 7 y 56. Liechtenstein, con 13 lugares, supera a cualquier país sudamericano.
- **Filtros limitados por las categorías.** «Encuentra tu destino» ya filtra por mes, gasto y tipo. En Sudamérica ningún lugar tiene categoría «Ciudad» ni «Isla», y solo 2 son «Playa». La función «¿Qué viaje me calza?» de la Fase 5 debería partir de este buscador.
- En el teléfono, la barra inferior muestra cuatro pestañas y deja las otras seis en un menú.

### Explorar

- **Desiertos.** Se confirma: solo 3 lugares tienen esa categoría (Erg Chebbi, Sossusvlei y Sandwich Harbour). Además de Wadi Rum, Gobi, Thar, Valle de la Luna, Tatacoa y el safari de Emiratos, hay otros con distinta categoría: Arenas de Wahiba, Liwa, Kyzylkum, Douz, White Sands, Monument Valley, Uluru y Huacachina.
- **Categorías poco útiles para filtrar.** Hay 31. «Hidden gem» (470), «Cultura» (366) y «Naturaleza» (258) reúnen 1.094 lugares, el 65 %. Rapa Nui figura como «Cultura» y 69 destinos no tienen ningún lugar «Ciudad». Por nombre, unos 75 lugares mencionan lago o laguna, 28 cueva o gruta, 26 cascada o catarata y 20 volcán.
- **Ciudades ausentes.** Se confirma que Santiago, Valparaíso y El Cairo no tienen ficha. Tampoco la tienen Hanói, Lima, Melbourne, Osaka, Sevilla, Milán, Nápoles, Chicago, Miami, Montreal, Auckland, Queenstown, Zúrich, Reikiavik, Bombay ni São Paulo. Osaka, Lima, Hanói, Auckland y São Paulo sí aparecen en su ruta.
- **Ciudades con un solo lugar.** Se confirma para Barcelona, Lisboa, Berlín, Sídney, Buenos Aires y Nueva York. Pasa lo mismo en Madrid, Múnich, Oporto, Oslo, Varsovia, Cracovia, Toronto, Los Ángeles, Atenas, Vancouver, Bogotá y Marrakech. En Tokio, 2 de los 3 lugares son tiendas de discos.
- **Países con pocos lugares.** 39 destinos tienen entre 6 y 9: los 9 de Sudamérica, los 7 de Centroamérica, 8 de África, 8 del Caribe y 7 de Oceanía. Llevarlos todos a 12 exige 164 lugares; los 13 prioritarios necesitan 53. Otros 10 tienen 10 u 11, entre ellos Filipinas e Indonesia.
- **«Hidden gem».** Los 470 lugares, repartidos en 128 destinos, usan el nombre del país como ciudad, no tienen meses recomendados y llevan la misma nota media en las cuatro estaciones. Por eso Cochamó aparece como «Todo el año» y con «Chile» como ciudad. Otros 10 lugares de Asia tampoco tienen meses.
- **Fotos.** Se confirman 37 lugares sin foto, en 22 destinos. 19 están en Oceanía; Niue y Tonga tienen 4 cada uno. Las fotos existentes traen autor, licencia y enlace.
- **Ubicaciones.** 927 lugares (55 %) tienen ubicación aproximada. Uganda tiene 15 de 15. Algunas son fáciles de precisar, como el Museo del Palacio Nacional de Taipéi.
- **Duplicados.** Ocho islas de «Islas de Europa» se repiten en su país: Teide, Bornholm, Rügen, Orcadas, Aran, Saaremaa, Åland y Procida. Bay of Fires está en Australia y en Tasmania con nombres distintos. En China se repiten la Ciudad Prohibida y los Guerreros de Terracota. Conviene enlazarlas y conservar los identificadores.
- **Errores de lugar.** Corfú (`gr-co`) figura en Cícladas, a más de 500 km de las demás; le corresponde «Jónicas». En Tasmania, `xt-wine` mezcla «Bahía de Fuegos» con Wineglass Bay, que está en Freycinet.
- **Fuentes.** Solo 19 lugares tienen fuente propia y 33 traen datos prácticos. El Museo Nacional de Filipinas cita una nota del 1-1-2025. En Kinosaki sigue vigente el aviso de renovación de Kono-yu, que terminaba el 30-10-2026.

### Ruta

- Hay 951 días sugeridos, una sola ruta por país. 60 países tienen 7 días; Islas Marshall y Tuvalu, 3.
- 242 días no quedan asociados a un lugar con foto. En Perú solo 3 de 9 lo logran.
- 114 días se describen con una o dos palabras. En Papúa Nueva Guinea los cinco días son «Museo», «Kokoda», «Buceo», «Volcán» y «Festival».
- Algunos saltos son poco realistas. Micronesia recorre cuatro estados en cinco días, con unos 2.200 km en línea recta entre Pohnpei y Yap. En Chile la portada de la ruta es Rapa Nui, que no está en el recorrido.

### Comer

- Hay 960 restaurantes. 79 destinos tienen 6. Islas Marshall y Nueva Caledonia no tienen ninguno, Tuvalu 2 y Kiribati 4. En 40 destinos todos están en una misma zona; Corea del Sur solo cubre Seúl y Jeonju.
- 64 restaurantes no mencionan 2026. 60 están en Japón, Vietnam, Filipinas, Indonesia, China, Corea del Sur y Tailandia, sin fuente visible; los otros 4 son de Malta, Francia y Portugal. Ninguno de esos diez países tiene restaurantes en «Por confirmar».
- Pastéis de Belém se apoya en Time Out de julio de 2025. Ciel Bleu y Flore (Ámsterdam) usan precios de 2025.
- 448 descripciones dicen que el precio es «estimado por mí» y 275 citan «en una guía» sin nombrarla. El nivel Luxury se describe solo como «50 Best» en Chile, Perú, Colombia, Brasil y Panamá.
- 1.004 de 1.052 platos no tienen descripción.

### Dormir

- Hay 2.071 alojamientos. Rusia y Cuba no tienen, por regla. Kiribati tiene 1, Tuvalu 2, y Paraguay, Samoa, Niue, Feroe, Liechtenstein y Luxemburgo 3.
- En 12 destinos todos están en una sola zona. Eso pesa cuando la ruta sigue, como en Madagascar (solo Antananarivo), Laos (Luang Prabang), Cabo Verde (Sal) y Paraguay (Asunción). Taiwán concentra los suyos en Taipéi.
- 1.940 enlaces de Booking apuntan a la noche del 9-3-2027. Después de esa fecha quedarán vencidos. 28 precios son estimados y 12 hoteles de China y Corea no tienen enlace.
- **«Lodges de safari» en Chile.** El texto existe en los datos, junto con 55 bloques sin uso en 28 destinos de América y África. La pantalla no los muestra, así que es limpieza interna de baja prioridad.

### Cuándo

- **Contradicciones de visa en la misma pantalla.** Los bloques de la pestaña dicen cosas distintas:
  - Corea del Sur: uno exige K-ETA y el otro dice que hay exención hasta el 31-12-2027.
  - Omán: 14 o 30 días sin visa. Tuvalu: 30 o 90 días.
  - Islas Salomón: uno advierte que las fuentes difieren y el otro promete permiso gratis a la llegada.
  - Aruba: el registro TRIP rige desde el 15-12-2026 o desde el 1-1-2027. Puerto Rico: ESTA a US$40,62 o US$40.
  - Europa: el texto común mete en Schengen a todos salvo Reino Unido, Escocia, Gales, Irlanda, Turquía y Rusia. Eso alcanza por error a Armenia (que pide visa), Georgia, Chipre, Albania, Serbia, Bosnia, Montenegro y Macedonia del Norte. El mismo bloque habla de «veintisiete destinos».
- **Fuentes de visa.** 61 de 135 se apoyan solo en Wikipedia o Passport Index. 15 marcadas como confirmadas contienen «sin confirmar», casi siempre por el costo (Egipto, Tanzania, Armenia).
- **Fuentes antiguas.** 24 fichas de salud citan páginas de 2024 o 2025 (10 de 2024, como Uruguay, Jordania y Belice) y 10 dicen «fechada: s/f». 29 fichas de seguro usan Euronews de octubre de 2025. Seychelles, Madagascar y Cabo Verde citan avisos de seguridad de diciembre de 2025.
- **Plazos vencidos o por vencer.** Belice menciona un estado de emergencia de 30 días desde el 31-10-2026. Hallstatt «anunció» su reapertura para el 1-9-2026. El 1-1-2027 cambian los avisos de combustible en Cuba, el cobro de Machu Picchu, el pase de parques de EE. UU. y tasas en Noruega y Ámsterdam.
- **Faltantes.** 100 destinos sin dato de seguro y 18 sin eSIM. Feroe e Islas de Europa no tienen salud.
- **Clima.** «Mes a mes» usa el texto de la estación correspondiente. En Tailandia, junio a agosto dice que la costa de Andamán es más estable, lo que contradice la temporada habitual de lluvias de esa costa y conviene revisar.

### Costos

- **«null» literal.** Aparece bajo «Pesos por 1 USD» en los 11 destinos cuya moneda interna es USD: Chile, Ecuador, Estados Unidos, Cuba, Puerto Rico, Panamá, El Salvador, Zimbabue, Palaos, Micronesia e Islas Marshall. La causa es `replaceChildren` con un valor nulo. En inglés, que parte con libras, no apareció.
- El vuelo parte en US$1.500 para cualquier destino. En Chile eso suma $3.042.840 de un total de $5.757.053.
- El recargo por viajar solo es idéntico en 128 destinos.
- Hay dos valores del dólar: 1.014,28 en el sitio y 1.004,26 en los rankings. Cambiar monedas requiere aprobación.

### Por confirmar

- De 3.003 datos, 2.064 son alojamientos con «comidas incluidas no verificado». Ese volumen esconde los 5 casos de visa y los 2 de salud.
- La lista sale de un archivo fijo (`C.json`). Cuenta 920 ubicaciones aproximadas, mientras los datos tienen 927; la diferencia está en Indonesia, Filipinas y Vietnam.
- En inglés siguen en español los motivos de los 2.064 alojamientos y de al menos 461 restaurantes («Precio estimado, no cotizado»), además de la fuente de Euronews.

### Rankings

- **Base antigua.** Se confirma que islas y montañas cubren 75 países; faltan 61 destinos. Castillos, termas y música tienen el mismo origen: no aparecen Praga, los fuertes de India ni Croacia, y Música también habla de «75 países».
- **Islas.** «Fuera de tus páginas» deja afuera a Maldivas (56,5 puntos, sería segunda), Dominica, Sri Lanka, Seychelles, Malta y Santa Lucía. 10 islas del top 30 tienen cero puntos por premios. Siete islas del top, como Córcega y Lofoten, figuran sin puesto en «Por país». Maui y Fernando de Noronha no tienen ficha en su país.
- **Montañas.** Solo incluye trekking con camping y 12 de 30 rutas tienen algún dato verificado. Colombia y Liechtenstein figuran «Sin montañas relevantes». Varias del top no tienen ficha propia en su país: Camino del Choro, Drakensberg, Huayhuash, Navarino, Toubkal y Monte Kenia.
- **Requisitos.** 25 de 30 islas y 26 de 30 treks dicen «Sin verificar», aunque la guía de cada país ya tiene esos datos.
- **Inglés.** Con Chile abierto, 275 de 10.513 textos distintos (2,6 %) quedan en español: Termas 82 (5,7 %), Música 25 (3,7 %), Montañas 45 (2,4 %), Castillos 72 (2,3 %), Islas 51 (1,6 %) y Antártida 0. La traducción existe, pero 274 están solo en `D-asia-en.json`, que se carga al abrir un país asiático. Afecta a las descripciones de Bali, Koh Samui, Palawan, Phuket y Phú Quốc.
- **Otros.** Tenzan y Thap Ba no tienen foto. Música cita fuentes de 2023 (Hard Wax) y 2024. A 390 px los filtros ocupan toda la primera pantalla. Quedan frases dirigidas a una persona, como «Como pediste» y «Parte del primer viaje».

### Mi viaje

- Las 216 funciones están repartidas de forma desigual: Dinero tiene 35 y Planear y Día a día 34 cada uno.
- «Tiendas de conveniencia» cubre 36 destinos. Niue no tiene números de emergencia. Los feriados de Sri Lanka terminan en 2027.
- «Noches de estrellas» debe diferenciarse de «Luz para fotos», que ya muestra la luna.
- Los datos de la ronda 9 quedan fuera del respaldo normal y de la copia cifrada.

### Idioma y límites técnicos

- En las fichas de país el inglés está casi completo. Quedan detalles: 64 nombres de guías conservan «(oficial)» y algunos enlaces de ruta, como «Aeropuerto de Santiago».
- `sitio/` tiene 385 archivos y el tope es 480. Tres rankings con dos archivos y 16 países con dos archivos suman 38. `F-castillos-gotico.json` ya pesa 2,9 MB.

## 2. Mejoras, de mayor a menor utilidad

«Fase 2 (propuesta)» marca mejoras que el pedido no incluye y que convendría sumar a esa fase.

| Qué es | A quién le sirve | Esfuerzo | Fase |
|---|---|---|---|
| Unificar los datos de visa de cada país, partiendo por Corea, Omán, Tuvalu y Europa | Quien viaja con pasaporte chileno | Medio | Fuera de esta ronda |
| Completar hasta 12 lugares los países con 6 a 9 | Quien planea Sudamérica, África o Centroamérica | Alto | Fase 2 |
| Asignar tipos a cada lugar y abrir «Viajar por tipo de lugar» | Quien busca por interés | Alto | Fase 1 |
| Crear los rankings de ciudades, playas y desiertos, con ficha en su país | Quien elige destino | Alto | Fase 1 |
| Rehacer islas y montañas con los 136 destinos | Quien usa Rankings | Alto | Fase 2 |
| Quitar el «null» de Costos en 11 destinos | Quien calcula en pesos | Bajo | Fuera de esta ronda |
| Agregar lugares a ciudades grandes con uno solo | Quien visita una capital | Medio | Fase 2 |
| Cargar en Rankings las traducciones que hoy dependen de Asia | Quien lee en inglés | Bajo | Fase 2 (propuesta) |
| Dar ciudad y temporada reales a los 470 «Hidden gem» | Quien filtra por mes o ciudad | Alto | Fase 2 (propuesta) |
| Revisar plazos que vencen el 1-1-2027 y avisos caducados | Todos | Bajo | Fuera de esta ronda |
| Agregar los países nuevos con avisos revisados (continúa en la Fase 4) | Quien busca destinos nuevos | Alto | Fase 3 |
| Corregir Corfú y Wineglass Bay, y enlazar duplicados sin cambiar identificadores | Quien explora por tipo | Bajo | Fase 2 (propuesta) |
| Buscar las 37 fotos y precisar ubicaciones | Todos | Medio | Fase 2 |
| Sumar las 10 funciones de planificación por tipo de lugar | Quien arma su viaje | Alto | Fase 5 |
| Dar fuente de 2026 a los 64 restaurantes sin fecha | Quien viaja a Asia | Medio | Fuera de esta ronda |
| Respaldar con fuente oficial las 61 visas secundarias | Quien viaja con pasaporte chileno | Alto | Fuera de esta ronda |
| Proponer un costo de vuelo según el destino | Quien calcula presupuesto | Bajo | Fuera de esta ronda |
| Tomar los requisitos de Rankings desde la guía de cada país | Quien usa Rankings | Medio | Fase 2 (propuesta) |
| Sumar hoteles en las paradas de la ruta que no tienen | Quien sigue la ruta sugerida | Medio | Fuera de esta ronda |
| Ordenar «Por confirmar» por importancia y traducir sus motivos | Todos | Bajo | Fuera de esta ronda |
| Renovar antes de marzo los precios y enlaces de hoteles | Quien busca alojamiento | Medio | Fuera de esta ronda |
| Completar seguro, eSIM y emergencias de Niue | Quien prepara el viaje | Medio | Fuera de esta ronda |
| Ampliar castillos, termas y música a los países nuevos | Quien usa Rankings | Alto | Fuera de esta ronda |
| Mejorar rutas con días genéricos o saltos largos | Quien sigue la ruta sugerida | Medio | Fuera de esta ronda |
| Plegar los filtros de Rankings en el teléfono | Quien usa el teléfono | Bajo | Fuera de esta ronda |
| Describir los platos típicos | Quien quiere probar comida local | Medio | Fuera de esta ronda |

## 3. Ideas propias

Son propuestas. Las comparé con las 216 funciones y con el pedido.

1. **Conexión con pasajes separados.** Calcula el margen entre dos vuelos comprados aparte, sumando retiro de maleta, nuevo check-in o cambio de aeropuerto. «Escala larga» solo mide si alcanza para pasear.
2. **Dormir en camino.** Registra una noche en bus, tren o avión, con hora de llegada y lo que hay que llevar a mano. «Noches por resolver» solo permite marcarla como resuelta.
3. **Límite de equipaje por tramo.** Amplía «Peso de la maleta», que usa un solo límite: compara el peso, más las compras, con el de cada vuelo y avisa antes del más estricto.
4. **Cobros que se pagan allá.** Junta tasas turísticas, entradas de parques y cargos de salida que anota la persona, con el medio de pago aceptado, aunque no tengan reserva asociada.
5. **¿Me conviene este pase?** Suma las entradas sueltas de los lugares que la persona piensa visitar y las compara con el precio del pase.
6. **Recibir y devolver el auto.** Lista con fotos del estado, kilometraje y combustible al retirar, y recordatorio de carga antes de entregar. «Viaje en auto» solo calcula el trayecto.
7. **Cada uno llega por su lado.** Anota cuándo se suma y se va cada integrante y propone repartir los gastos comunes según esos días.
8. **Cruce por tierra.** Reúne paso fronterizo, horario anotado, documentos y permiso del auto arrendado para cada cruce del viaje.
9. **Entre una inmersión y el vuelo.** Muestra las horas entre el último buceo y el siguiente vuelo, junto al intervalo que indique el centro de buceo o una guía oficial citada.
10. **Temporada de fauna.** Cruza las fechas del viaje con temporadas de ballenas, tortugas o migraciones cercanas a la ruta, cada una con fuente.

## 4. Países y lugares propuestos

### Fase 2

Los números ya incluyen los 34 lugares nuevos de la Fase 1. Después de esa fase quedan 34 destinos con menos de 10 lugares (146 lugares para llegar a 12). Los 13 prioritarios necesitan 47. Antes de agregar cada uno hay que confirmar acceso y avisos.

- **Chile (10 → 12):** Valparaíso, Pucón y volcán Villarrica. Suma una ciudad patrimonial y un volcán. Alternativa: Dientes de Navarino, que está en el ranking de montañas.
- **Argentina (8 → 12):** Bariloche, Mendoza, Ushuaia, Salta. Cubre lagos, vino, el extremo sur y el noroeste.
- **Perú (9 → 12):** centro de Arequipa, islas del Titicaca en Puno, circuito Huayhuash. Arequipa ya está en la ruta y Huayhuash en el ranking de montañas. Alternativa: Chan Chan.
- **Brasil (10 → 12):** São Paulo, Fernando de Noronha. São Paulo está en la ruta y Noronha en el ranking. Alternativas: Ouro Preto y Pantanal.
- **Colombia (8 → 12):** Guatapé, Catedral de Sal de Zipaquirá, Villa de Leyva, islas del Rosario. Las dos primeras están en la ruta.
- **Ecuador (8 → 12):** Otavalo, Parque Cajas, Papallacta, Vilcabamba. Evito la costa, donde el Reino Unido desaconseja viajes no esenciales.
- **Bolivia (8 → 12):** La Paz, Sucre, Potosí, Samaipata. La Paz y Sucre están en la ruta. El Reino Unido informa estado de emergencia y bloqueos.
- **Uruguay (6 → 12):** José Ignacio, La Paloma, Piriápolis, Carmelo, Termas del Daymán, Fray Bentos. Suma costa, termas y patrimonio.
- **Paraguay (6 → 12):** Encarnación, San Bernardino, cerro Tres Kandú, Saltos del Monday, Misión de Jesús, Filadelfia. Las dos primeras están en la ruta.
- **Egipto (10 → 12):** Alejandría, templo de Filé. Suma la costa mediterránea y un templo del Nilo. Alternativa: Wadi El Hitan (Fayún). Evito el desierto occidental, que la alerta del propio Atlas desaconseja.
- **Kenia (8 → 12):** Monte Kenia, Tsavo, lago Naivasha, Watamu. Monte Kenia está en el ranking. Evito Lamu y el norte; el Atlas cita nivel 3 de EE. UU.
- **Tanzania (8 → 12):** Arusha, isla Pemba, montañas Usambara, lago Manyara. Arusha abre la ruta.
- **Sudáfrica (10 → 12):** Drakensberg, Hermanus. Drakensberg es tercero en montañas y Hermanus está en la ruta. Alternativa: Addo.

**Ciudades con un solo lugar:** Buenos Aires (La Boca, Palermo), Berlín (Isla de los Museos, East Side Gallery), Sídney (The Rocks, Darling Harbour), Madrid (Museo del Prado, Plaza Mayor), Toronto (Distillery District, islas de Toronto).

**Siguiente grupo:** Marruecos, con 9 (Essaouira, Toubkal, Agadir), y Costa Rica, que quedó con 10 (volcán Poás, Puerto Viejo). En destinos muy chicos como Tuvalu o Aruba conviene consultar antes si se exigen los 12.

**Candidatos para los rankings:** en islas, además de las seis excluidas, Hvar, Langkawi, Aitutaki, Nosy Be y las islas Feroe. En montañas, Annapurna y Everest (Nepal), Mestia–Ushguli (Georgia), Kinabalu (Malasia) y Toubkal, que ya está en el top.

### Fases 3 y 4: avisos de viaje

Consulté el 29-12-2026 [GOV.UK](https://www.gov.uk/foreign-travel-advice) y [travel.gc.ca](https://travel.gc.ca/travelling/advisories). «Sin restricción» significa que el Reino Unido no desaconseja viajar. Para Canadá, «Normal» es el nivel más bajo y «Precaución alta» el segundo de cuatro. Ninguno de los 20 tiene recomendación de no viajar a todo el país, y sus códigos ISO están libres en el Atlas. No revisé visas para pasaporte chileno.

### Fase 3

| Destino | Reino Unido | Canadá | Lugares y motivo |
|---|---|---|---|
| Hong Kong | Sin restricción | Precaución alta (aplicación arbitraria de leyes) | Victoria Peak, Lantau, Sai Kung. Candidato al ranking de ciudades |
| Macao | Sin restricción | Precaución alta (mismo motivo) | Ruinas de San Pablo, Taipa, Coloane. Se combina con Hong Kong |
| Kazajistán | Sin restricción | Normal | Almaty, Astaná, cañón Charyn, lagos Kolsai. Montaña y estepa |
| Kirguistán | Sin restricción; cautela en la frontera con Tayikistán | Precaución alta (delitos violentos) | Biskek, Issyk-Kul, Karakol, Song-Kul. Trekking |
| Azerbaiyán ⚠ | No viajar a menos de 5 km de la frontera con Armenia; solo viajes esenciales al suroeste | Precaución alta; evitar todo viaje a 13 distritos del oeste | Bakú, Gobustán, Sheki, Quba. Entrada por tierra y mar restringida |
| Catar ⚠ | Sin restricción, pero advierte alto riesgo de escalada regional | Precaución alta (situación volátil) | Doha, Al Zubarah, Khor Al Adaid. Revisar de nuevo antes de incluir |
| Andorra | Sin restricción | Normal | Andorra la Vella, valle del Madriu, Ordino. Pirineos |
| Moldavia ⚠ | No viajar a Transnistria | Precaución alta; evitar viajes no esenciales a Transnistria | Chisináu, Orheiul Vechi, Cricova, Soroca |

### Fase 4

| Destino | Reino Unido | Canadá | Lugares y motivo |
|---|---|---|---|
| Turcas y Caicos ⚠ | Sin restricción; más delitos graves en Providenciales y Grand Turk | Precaución alta (delincuencia) | Grace Bay, Chalk Sound, Grand Turk. Ya tiene 20 puntos en islas |
| Islas Caimán | Sin restricción | Normal | Seven Mile Beach, Stingray City, Little Cayman. Buceo |
| San Vicente y las Granadinas | Sin restricción | Normal | Bequia, Tobago Cays, La Soufrière. Islas y volcán |
| San Cristóbal y Nieves | Sin restricción | Normal | Brimstone Hill, Basseterre, Nevis Peak. Historia y montaña |
| Mónaco | Sin restricción | Normal | La Roca, Montecarlo, Museo Oceanográfico. Bastan pocos lugares |
| San Marino | Sin restricción | Normal | Monte Titano, las tres torres, Borgo Maggiore. Bastan pocos lugares |
| Esuatini | Sin restricción; protestas ocasionales | Precaución alta (disturbios) | Hlane, Mlilwane, Malolotja. Se combina con Sudáfrica |
| Mozambique ⚠ | No viajar a casi todo Cabo Delgado y a distritos de Nampula y Niassa (ampliado el 24-12-2026) | Precaución alta; evitar todo viaje a Cabo Delgado y partes de Nampula | Solo centro y sur: Maputo, Tofo, Bazaruto, Gorongosa |

Mozambique es el caso más delicado. Se puede incluir limitándolo al centro y sur, o reemplazarlo si se prefiere evitar un conflicto activo.

**Reservas, en el orden que propongo:**

1. **Brunéi:** sin restricción y Normal. Bandar Seri Begawan, Kampong Ayer, Ulu Temburong.
2. **Santo Tomé y Príncipe:** sin restricción y Normal. Pico Cão Grande, isla de Príncipe, islote das Rolas.
3. **Comoras ⚠:** sin restricción y Precaución alta por servicios de emergencia y salud limitados; hubo disturbios en mayo de 2026. Moroni, Karthala, Mohéli.
4. **Tayikistán ⚠:** el Reino Unido no restringe, pero informa choques en la frontera afgana. Canadá pide evitar todo viaje a menos de 10 km de esa frontera y los no esenciales a Gorno-Badajshán, donde está la ruta del Pamir. Quedarían Dusambé y los montes Fann.

## 5. Decisiones de la Fase 1

### Qué se quitó o se dejó fuera

- No se quitó ningún contenido que ya existía. Se conservaron todos los identificadores y las categorías visibles.
- **El Pinacate (Sonora, México)** estaba entre los candidatos a desiertos y quedó fuera. El [aviso de Canadá](https://travel.gc.ca/destinations/mexico), revisado el 29-12-2026, pide evitar viajes no esenciales al estado de Sonora, salvo Hermosillo, Guaymas/San Carlos y Puerto Peñasco.
- El ranking de desiertos quedó en 25. Se prefirió no completar 30 con zonas bajo avisos de no viajar o con poca información.
- El oasis de Siwa y el Gran Cañón, en desiertos, y Holbox y Fernando de Noronha, en playas, ya estaban en otros rankings. Solo se enlazan desde la sección «Criterio».

### Cómo se armó

- 85 fichas: 30 ciudades, 30 playas y 25 desiertos. 51 se conectan con una ficha que ya existía en su país y 34 son lugares nuevos (21 ciudades, 8 playas y 5 desiertos). El Atlas pasa de 1.674 a 1.708 lugares.
- Boulders Beach, Cabo San Juan del Guía y Huacachina se conectan con las fichas combinadas «Cabo de Buena Esperanza y Boulders», «Parque Tayrona» y «Paracas y Huacachina». En el ranking llevan una foto propia del lugar.
- Las fichas de Emiratos Árabes, Jordania y Omán muestran el aviso británico del 18-11-2026 sobre la tensión en Medio Oriente.
- Las temperaturas de los desiertos son promedios de máximas y mínimas de una estación cercana, tomados de tablas climáticas de Wikipedia. Liwa y Bardenas Reales usan una estimación de NASA POWER.
- El presupuesto sale del gasto diario que el Atlas ya usa para cada país o lugar. No incluye vuelos. Estos tres rankings usan el dólar del sitio (1.014,28); los anteriores conservan el suyo.
- En español, «Antes de ir» toma los requisitos de la guía de cada país. En inglés remite a las reglas según el pasaporte.
- Las fichas no incluyen precios, horarios ni cupos concretos.

### Tipos de lugar

- Cada lugar tiene el campo `tipos`. Además de los 11 tipos visibles hay cuatro de respaldo (cultura, naturaleza, termas y fauna) para que ninguno quede vacío.
- Los tipos se asignaron con reglas sobre el nombre y la categoría, más asignaciones hechas a mano. Puede haber algún lugar mal clasificado.
- El filtro por mes usa las notas por estación del país. Los 470 «Hidden gem» tienen la misma nota media todo el año, así que aparecen en cualquier mes.
- `sitio/data/TIPOS.json` es un índice liviano que genera `ronda-10/genera-tipos.py`. Hay que volver a ejecutarlo cada vez que cambien los lugares.

### Sin confirmar

- 21 datos en 17 fichas quedaron marcados «Sin confirmar». En 12 playas falta confirmar algo sobre salvavidas o vigilancia.

## 6. Revisión de Claude (29-12-2026)

- Corregido el «null» bajo «Pesos por 1 USD» en Costos (11 destinos).
- El buscador en español también encuentra las fichas nuevas por su otro nombre («Pekín», «Death Valley», «Cape Town»). Al sumar un lugar con otro nombre conocido, agregarlo a `R10K.al`.
- Tipos corregidos: Koh Ker no es isla, Monte Albán no es montaña y el Lago de las Medusas sí es lago.
- Pendiente para la Fase 2: cambiar las fotos de One Foot Island (640 × 91 px) y Dhigurah (casi solo se ve mar).

## 7. Fase 2, primer grupo (29-12-2026, Claude)

- **Islas:** entran Maldivas, Dominica, Sri Lanka, Seychelles, Malta y Santa Lucía con el puntaje que ya tenían; la fórmula no cambió. Salen Vancouver, Jeju, Aruba, Fernando de Noronha, Lofoten y Mauricio. Turcas y Caicos sumaría 20 puntos, pero no tiene página hasta la Fase 4.
- **Montañas:** entran De Dana a Petra, el Sendero del Círculo Polar Ártico y el Altái Tavan Bogd. Salen Whitney, Monte Kenia y Kilimanjaro. Las cinco notas de los tres nuevos son propias, como las demás. En el Altái, días, altitud y entrada se leyeron solo en agencias y quedaron «No confirmado».
- **«También valen la pena»:** 20 islas y 20 montañas. Las que no estaban en el top 30 no tienen puntaje. Las montañas se separan en subida técnica (4), trekking (10) y paseo de un día (6). Everest y Annapurna quedan aquí porque se duerme en casas de té y el ranking es de camping.
- **Por país:** las dos tablas pasan de 75 a 136 filas. Las 61 nuevas se eligieron por conocimiento general y la página lo dice.
- **Avisos:** Bolivia tenía estado de emergencia y paros de transporte en diciembre de 2026; está dicho en La Paz. El Pergamon de Berlín reabre en parte el 4-6-2027.
- **Sin confirmar:** si la cumbre del Cotopaxi está abierta y la calidad del agua del lago Ypacaraí. La página lo dice en ambos casos.
- **Fotos:** se agregaron 67 de Wikimedia Commons. Quedan 24 lugares antiguos sin foto libre que los muestre; no se usaron fotos de sitios parecidos.

### Segundo grupo de la Fase 2 (29-12-2026)

59 lugares en 14 destinos de Centroamérica y el Caribe, todos en 12 (1.824 en total). Cuba no recibió lugares por el aviso de no viajar. 125 ubicaciones confirmadas y 4 corregidas.

### Tercer grupo de la Fase 2 (29-12-2026)

54 lugares en 20 destinos de África, Indonesia y Oceanía (1.878 en total). Solo Cuba queda bajo 12, a propósito.

**Fotos del segundo y tercer grupo:** 110 de 113, de Wikimedia Commons. Quedaron sin foto Las Flores y El Cuco, Funafala y Punta del Millón de Dólares; no se usaron fotos de sitios parecidos.

## 8. Fase 3: ocho destinos nuevos (30-12-2026, Claude)

- **Destinos:** Hong Kong, Macao, Kazajistán, Kirguistán, Tayikistán, Azerbaiyán, Andorra y Moldavia: 121 lugares (1.999 en total) y 119 fotos. Tayikistán reemplaza a Catar por el aviso de la Cancillería de Chile.
- **Comparador:** `ronda-10/fase-3/comparar_pais.py` da COMPLETO en los ocho frente a Uzbekistán o Georgia.
- **Rankings:** entran en «En otros países del Atlas» sin puntaje; el top 30 no cambió. Con la fórmula actual Hong Kong tendría unos 91 puntos (cerca del puesto 12) y sacaría a Santiago: lo decide Iván.
- **Aviso de la Cancillería:** desde el 30-12-2026 lo muestran Omán, Emiratos Árabes Unidos, Jordania, Egipto y Turquía.
- **Pendiente:** en las pruebas, «Lupa» se salió 195 px del ancho de la pantalla; no se comprobó si ya pasaba antes.
- **Falla antigua:** en inglés, los resúmenes de lugares poco conocidos y de restaurantes conservan nombres en español.

## 9. Fase 5: diez funciones y diez animaciones (30-12-2026)

Punto de partida comprobado en el navegador: `MAN.length` 152 y `FUN.todas().length` 216. Las diez funciones de reserva no hacen falta: ninguna de las diez pedidas existía completa.

Lista escrita antes de programar, con el problema que resuelve cada una:

1. **¿Qué viaje me calza?** (QVC). Elige entre muchos destinos con mes, días, presupuesto, ciudad o naturaleza, y frío o calor. Animación: las tarjetas descartadas se apartan y quedan tres.
2. **La ciudad en 1, 2 o 3 días** (C13). Arma un recorrido corto con lugares cercanos y lo suma al itinerario sin pisar lo que ya hay. Animación: la ruta se dibuja parada por parada.
3. **Mes ideal de playa** (MIP). Dice, mes a mes, si una playa está en buena, regular o mala época. Animación: la marea sube en los meses buenos.
4. **Mar seguro** (MRS). Explica las banderas del país y qué hacer ante una corriente de resaca. Animación: la bandera flamea una vez.
5. **Saltar entre islas** (SAI). Ordena islas, noches y un día de colchón antes del vuelo de vuelta; los ferris los escribe la persona. Animación: el barco cruza de isla a isla.
6. **Subir de a poco** (SDP). Avisa si la altura de cada noche sube demasiado rápido, con la guía del CDC. Animación: el perfil de la montaña se dibuja noche por noche.
7. **Preparar la caminata** (PCM). Junta distancia, desnivel, hora de vuelta, última luz, permiso y a quién se avisó. Animación: el sendero se completa con cada punto listo.
8. **Noche en el desierto** (NDE). Lista lo del día y la noche, y suma al equipaje lo que falte. Animación: el día pasa a noche una sola vez.
9. **Noches de estrellas** (NES). Calcula en el equipo la luna y las horas de oscuridad, y marca las mejores noches. Animación: las estrellas aparecen de a una.
10. **Mi colección** (MCL). Cuenta ciudades, islas, montañas, desiertos y playas visitadas, con corrección a mano. Animación: el sello cae en su casillero.

Diferencia con lo parecido:

- **Ruleta** elige al azar entre opciones escritas. **¿Qué viaje me calza?** puntúa destinos del Atlas con las respuestas y muestra el motivo.
- **Ordenar mi día** reordena un día ya armado. **Tiempo libre** propone un rato suelto. **La ciudad en 1, 2 o 3 días** arma el recorrido desde cero con lugares cercanos.
- **Clima** muestra el pronóstico. **Mes ideal de playa** usa la nota de estación de cada playa del Atlas.
- **Traslados** explica cómo ir de una ciudad a otra. **Ruta sin volver atrás** reordena días ya puestos. **Saltar entre islas** arma el orden, las noches y el colchón; no inventa horarios de ferry.
- **Hora de volver** avisa una hora de regreso. **Agua del día** cuenta vasos. **Preparar la caminata** junta los datos de la salida antes de partir.
- **Luz para fotos** da la hora dorada y la fase de la luna de un día. **Planes sin luz de día** avisa planes al aire libre de noche. **Noches de estrellas** compara las noches del viaje por oscuridad y luna, sin prometer cielo despejado.
- **Logros** cuenta medallas. **Cuántos destinos me faltan** cuenta países. **Mi colección** cuenta lugares por tipo y continente.

Datos de esta fase, revisados el 30-12-2026:

- Altura: CDC Yellow Book 2026. Evitar pasar de baja altura a dormir a 2.750 m o más en un día. Sobre 3.000 m, subir la altura de dormir como máximo 500 m por noche y sumar una noche de aclimatación cada 1.000 m. No se recetan remedios. «Baja altura» como menos de 1.500 m es criterio del Atlas.
- Resaca: NOAA. Relajarse, flotar, nadar en paralelo a la costa y pedir ayuda. No entrar al agua a rescatar.
- Banderas, solo con fuente abierta y leída: Chile (DIRECTEMAR), Reino Unido (RNLI), Estados Unidos (USLA, con las dos rojas de agua cerrada), Australia (Gobierno de Queensland) y España (Canarias, Decreto 116/2018; la página de Cataluña no se pudo abrir y se quitó). El resto queda sin sistema confirmado: se muestra una referencia internacional etiquetada como tal, y se dice que manda el salvavidas del lugar.
- Caminata: NPS. Fijar una hora para dar la vuelta y dejar un plan a alguien.
- No se agregaron fotos, restaurantes, hoteles ni países.

Un solo aviso nuevo en Inicio: si las noches de altura suben demasiado rápido. Se puede callar y vuelve si cambian las alturas.

### Revisión de Claude (30-12-2026)

Corregido en la misma rama:

- Los datos de seis funciones y el aviso callado se guardan por viaje (`{T:{viaje:datos}}`, `R10.VIA`). Antes, abrirlas en otro viaje borraba lo anotado. «Llevar a otro equipo» omite viajes borrados, suma islas y noches que faltan y no reemplaza nada.
- Los botones de opción marcan lo elegido (`aria-pressed`).
- ¿Qué viaje me calza?: no propone destinos con aviso oficial de no viajar o de evitar los viajes, ni el país de casa; muestra el aviso de seguridad de la ficha; suma el gasto extra de viajar solo; el calor y el frío miran la época y la latitud.
- La ciudad en 1, 2 o 3 días: lista de zonas con lugares a menos de 40 km. Un día con actividades propias, reservas o ya pasado no cuenta como vacío, y avisa si solo cupo una parte.
- Mes ideal de playa: mandan los meses que nombra la ficha (`MIP.meses`); cada mes se lee también sin color.
- Mar seguro: banderas de dos colores dibujadas como son.
- Subir de a poco: reconoce la noche de aclimatación, detecta el salto desde baja altura en cualquier noche, no guarda una altura en blanco como 0 m, y el aviso termina con el viaje.
- Preparar la caminata: fecha propia; la última luz se recalcula al cambiar país o fecha, salvo que la persona la escriba.
- Noche en el desierto: no repite lo que ya trae la lista del equipaje.
- Noches de estrellas: cuenta la noche completa, resta las horas con luna sobre el horizonte y no destaca noches malas.
- Mi colección: aparecen los lugares marcados a mano en cualquier país y los días cumplidos de todos los viajes.
