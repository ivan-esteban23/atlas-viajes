# Análisis de la ronda 9 (206 → 216 funciones)

Fecha: 29 de diciembre de 2026.

`FUN.todas().length` daba 206 al empezar. Abrí el Atlas en Chrome a 390 y 1366 px con un viaje de prueba a Japón y Corea del Sur que tenía reservas, actividades propias, gastos, compras y pagos. Recorrí Inicio, Calendario, Pagos y plazos, Gastos y Compras, y abrí Avisos de hoy, Recordatorios, Plata por recuperar, Recibos y garantías de compras, Tax-free, Tablero de ideas, Lugar en el día equivocado y Antes de dejar el país.

No hizo falta investigar en la web: las diez funciones trabajan con lo que escribe la persona o con datos que ya están en el Atlas, y no agregan reglas, precios ni consejos externos.

## 1. Lo que observé

- Las fechas están repartidas en seis lugares: Reservas (`RSV`), Pagos y plazos (`PAG`), Recordatorios (`RCD`), Reservas que abren con fecha (`VNT`), Recibos y garantías (`RCB`) y Plata por recuperar (`RCP`). «Avisos de hoy» mira casi solo hoy y mañana, y «Calendario» muestra los días de la ruta.
- «Recordatorios» solo admite una vez o todos los días. Nada cubre cumpleaños, suscripciones, cuentas de la casa, cuotas ni créditos de viaje.
- La foto de boleta (`BOL`) solo existe pegada a un gasto. «Recibos y garantías» guarda texto, sin archivo. `FOT.limpia` borra al día siguiente las fotos que no reconoce.
- «Compras» guarda país y un texto libre en «Dónde», sin ciudad ni día. «Antes de dejar el país» avisa solo al final de cada país.
- El plan solo tiene el Deshacer inmediato. No hay copias con nombre.
- El Tablero de ideas conserva la marca «Imprescindible» cuando el lugar recibe un día, pero nadie revisa si ese día es riesgoso.
- Las claves de `VJ.propias` son comunes a todos los viajes y quedan fuera del respaldo. Los identificadores de gastos y compras se repiten si un viaje se crea como copia de otro, así que los enlaces guardan también el viaje.

## 2. Las 10 funciones

Ninguna existía completa, así que no usé las de reserva.

| # | Función | Qué reutiliza | En qué se diferencia | Animación |
|---|---|---|---|---|
| 1 | Lo que viene | `RSV`, `PAG`, `RCD`, `VNT`, `RCB`, `RCP` y las funciones nuevas, solo leyendo | Junta todo lo fechado a 7, 30 o 90 días, dentro y fuera del viaje | La línea baja y cada fecha aparece al pasar |
| 2 | Fechas importantes | `REM.inst` y `MNO` para los husos horarios | Se repite cada semana, mes o año y avisa con anticipación | La hoja del calendario se da vuelta |
| 3 | Suscripciones y pruebas gratis | `GAS` para montos y totales | Cobros que se renuevan solos, pruebas gratis e historial | El anillo se vacía según los días que faltan |
| 4 | Cuentas de la casa | `GAS` y las fechas del plan | Cuentas del hogar, fuera del presupuesto del viaje | La cuenta se pliega y sube «casa lista» |
| 5 | Cuotas del viaje | `GAS` y enlace a un gasto existente | Una serie mensual que sigue después de volver, sin sumarla otra vez | Las barras de cada mes crecen en orden |
| 6 | Vales y créditos por vencer | `GAS` y el acceso a vuelos de `R6` | Crédito que se gasta, con vencimiento por compra o por viaje | El vale se corta por la línea punteada |
| 7 | Archivador de boletas | `BOL` y `FOT` en lectura, `FOT.achica`, `NOT.zip`, `CPR`, `RCB` y `TXF` | Guarda fotos y PDF sin gasto, con buscador, enlaces y descarga | La boleta entra y el contador sube |
| 8 | Compras en tu ruta | `CPR`, `R7.donde`, `RIT.carga` | Asigna ciudad y día, y suma compras previas con entrega | Cada compra se desliza a su día |
| 9 | Versiones del itinerario | `PLAN`, `IT`, `AGE` y `RSV` | Copias con nombre, comparación y restauración | Los días que cambian se cruzan |
| 10 | Imprescindibles a salvo | `TBI`, `RIT`, `LEQ`, `CHO`, `R8.ocupa` y `R8.mueve` | Mira el riesgo de perder un imprescindible, no solo la distancia | El escudo se completa |

## 3. Decisiones

- **Avisos.** Un solo aviso agrupado para las funciones 2 a 7. No incluye lo que ya avisan Pagos y plazos, Recibos y garantías ni Recordatorios. Las funciones 8, 9 y 10 avisan como máximo una vez cada una y callan si otra función ya avisa lo mismo.
- **Fechas.** Cada repetición se calcula desde la fecha original. Si el mes no tiene ese día, se usa el último día del mes (el 29 de febrero pasa al 28 en años comunes) y el mes siguiente vuelve al día original.
- **Boletas.** Los archivos van en la base `atlas-r9-boletas`. Los datos escritos van en `atlas-r9-boletas`, para que los avisos puedan leerlos sin esperar.
- **Versiones.** Restaurar cambia países, días, fecha de partida, lugares, actividades y horas. Si un país sale del plan, sus lugares guardados se quitan de ese viaje (la copia automática los conserva), porque `planCodes()` volvería a agregarlo.
- **Llevar a otro equipo.** Un archivo común con los datos y las boletas. Al cargar se suma solo lo que falta. Lo de un viaje que no existe en el otro equipo pasa al viaje abierto.
- **Privacidad de las notificaciones.** Las fechas nuevas entran en `NTF.agenda`. Como `CIE.agenda` lee esa misma lista y la envía al servidor, se filtran ahí para que los datos de esta ronda no salgan del equipo. El código de `CIE` no cambia.
