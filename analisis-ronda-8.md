# Análisis de la ronda 8 (196 → 206 funciones)

Fecha: 29 de diciembre de 2026.

`FUN.todas().length` daba 196 al empezar. Recorrí el Atlas en Chrome a 390 y 1366 px con un viaje de prueba a Japón y Corea del Sur en tres momentos: diez días antes de salir, el tercer día del viaje y tres días después de volver. Revisé Inicio, Revisión, Reservas, Pagos y plazos, Hoy, Gastos, Presupuesto y Resumen.

No tuve acceso al Chrome de Iván. Investigué con búsqueda web el 29-12-2026: HeyVacay, Go365 y OnSpot (reconfirmar reservas), RoamPlans, LabelShelf y Solo Travel Ready (plata comprometida), travel.state.gov, TripMatters y Cyanote (copia del itinerario sin conexión), Voyaige y Huvver (rutas sin volver atrás), y Bhaso y Backpacking Diplomacy (repaso después del viaje).

## 1. Lo que observé

- **Un plazo que vence hoy no aparece en «Avisos de hoy».** «Pagos y plazos» avisa dentro de Hoy, en Revisión y por notificación, pero la lista de avisos de Inicio lo omite. Esto ya existe en parte, así que lo amplío sin contarlo.
- **Lo que queda por día ignora los pagos pendientes.** Gastos reparte el saldo entre los días restantes sin descontar lo que ya está comprometido.
- **«Tiempo libre» no considera los planes sin hora.** Nada dice cuáles de esos planes caben en lo que queda del día.
- **No hay forma rápida de vaciar un día.** «Lo que quedó pendiente» mueve de a uno y solo lo pasado.
- **El descanso entre dos días no se mide.** Un plan a las 21:30 seguido de otro a las 6:30 no genera aviso.
- **Las excursiones por el día se ven como un cambio de ciudad.** Desde Hotel Ueno, un día en el Monte Fuji no muestra la vuelta ni cuánto toma ir y volver.
- **Lo esencial del día está repartido.** Plan, códigos, alojamiento, contactos y emergencias viven en vistas distintas.
- **El orden de varios días no se revisa.** «Ordenar mi día» trabaja dentro de un día e «Intercambiar dos días» es manual.
- **Un lugar lejos de su día** solo se detecta en Revisión cuando el día suma más de 120 km, y no se sugiere otro día.
- **Las reservas no tienen un paso de reconfirmación.**
- **Al volver, Inicio habla de recuerdos y cuentas.** No hay un repaso de qué cambiar en el próximo viaje.
- **En el teléfono los avisos ocupan casi toda la primera pantalla.** Mantengo un aviso por función, que se puede callar.

## 2. Ideas

| # | Idea | Problema que resuelve | Cuándo se usa | Se parece a | Decisión |
|---|---|---|---|---|---|
| 1 | Liberar un día | Hay que vaciar un día por cansancio, lluvia o un imprevisto | Durante el viaje | Lo que quedó pendiente, Intercambiar dos días | Elegida |
| 2 | ¿Qué alcanzo a hacer? | No saber qué planes sin hora caben en lo que queda del día | Durante el viaje | Tiempo libre, Horario del día | Elegida |
| 3 | Descanso entre días | Terminar tarde y levantarse muy temprano | Antes y durante | Preparar mañana, Ritmo de tus días | Elegida |
| 4 | Excursión por el día | Subestimar la ida y vuelta desde el alojamiento | Antes y durante | Próximo traslado, Hora de volver | Elegida |
| 5 | Hoja del día sin internet | Quedarse sin señal o sin el Atlas con los datos del día repartidos | Durante el viaje | Fondo de pantalla, Avisar en casa | Elegida |
| 6 | Ruta sin volver atrás | Ir y volver entre las mismas ciudades en días distintos | Al planear | Ordenar mi día, Intercambiar dos días | Elegida |
| 7 | Lugar en el día equivocado | Un lugar quedó lejos de su día y cerca de otro | Al planear | Revisión | Elegida |
| 8 | Plata realmente libre | Gastar dinero que ya está comprometido | Antes y durante | Gasto del día, Pagos y plazos | Elegida |
| 9 | Reconfirmar reservas | Llegar y que la reserva no esté o haya cambiado | Antes y durante | Reservas, Llegada tarde al hotel | Elegida |
| 10 | Lecciones para el próximo viaje | Repetir los mismos errores de ritmo y gasto | Después del viaje | Cuentas al volver, Carta para después | Elegida |
| 11 | Plazos en «Avisos de hoy» | Perder un pago o una cancelación gratis | Antes y durante | Pagos y plazos | Ampliación de la función existente; no cuenta |
| 12 | Gastos que no calzan | Un cero de más o un gasto en el país equivocado | Durante y después | Gastos repetidos | Para otra ronda |
| 13 | Llegada al alojamiento | Juntar código, contacto y cómo llegar | Durante el viaje | Volver al hotel, Código de acceso | Descartada: muy parecida |
| 14 | Días de traslado cargados | Planear demasiado el día en que cambias de ciudad | Al planear | Ritmo de tus días, Próximo traslado | Para otra ronda |
| 15 | Orden de los países | Recorrer países en un orden poco eficiente | Al planear | Plan, Traslados | Descartada: necesita tres países y mueve muchas fechas |
| 16 | Aviso de planes sin hora en Tiempo libre | El rato libre parece mayor | Durante el viaje | Tiempo libre | Descartada: la cubre «¿Qué alcanzo a hacer?» |
| 17 | Cuentas del grupo a mitad del viaje | Una persona adelanta demasiado | Durante el viaje | Dividir gastos | Descartada: ya se ve en Gastos |
| 18 | Último día del viaje | Olvidar pendientes antes de volver | Durante el viaje | Antes de dejar el país, Dejar el hotel | Descartada: ya cubierto |
| 19 | Reservas sin código | No tener el comprobante a mano | Antes y durante | Reservas | Descartada: se incluye dentro de «Reconfirmar reservas» |
| 20 | Lugares que quedaron para la próxima | Recordar lo que no se visitó | Después del viaje | Lo que quedó pendiente | Descartada: se incluye en las lecciones |
| 21 | Recordar anotar gastos cada noche | Olvidar gastos | Durante el viaje | Días sin gastos anotados | Descartada: ya existe |
| 22 | Horarios de apertura reales | Llegar cuando está cerrado | Durante el viaje | Horarios de cierre y último acceso | Descartada: no hay fuente confiable |

## 3. Las 10 elegidas y su animación

| # | Función | Tipo | Qué hace | Aviso solo | Animación |
|---|---|---|---|---|---|
| 1 | Liberar un día | Durante | Reparte los planes de un día entre otros días del mismo país | No tiene: se usa cuando surge un imprevisto | Los planes se deslizan hacia su nuevo día |
| 2 | ¿Qué alcanzo a hacer? | Durante | Acomoda los planes sin hora en los ratos libres que quedan | Si hoy hay planes que ya no caben | Los bloques encajan uno tras otro en la línea del día |
| 3 | Descanso entre días | Durante | Mide las horas entre el último plan y la hora de levantarse | La tarde anterior a una noche corta | La franja de descanso se encoge hasta su largo real |
| 4 | Excursión por el día | Durante | Calcula ida, visita y vuelta desde donde duermes | El día anterior o esa mañana | El punto va hasta el destino y vuelve |
| 5 | Hoja del día sin internet | Durante | Junta plan, reservas, alojamiento, contactos y emergencias para copiar o descargar | La noche anterior a un día de traslado, si no la guardaste | La hoja se despliega desde arriba |
| 6 | Ruta sin volver atrás | Planear | Propone otro orden de los días de un país con menos kilómetros | Antes de partir, si el ahorro es grande | La ruta nueva aparece y la antigua se atenúa |
| 7 | Lugar en el día equivocado | Planear | Detecta un lugar lejos de su día y cerca de otro | Antes de partir o el día anterior | La flecha empuja hacia el día sugerido |
| 8 | Plata realmente libre | Dinero | Descuenta pagos pendientes, compras e imprevistos del presupuesto | Si lo comprometido deja poco o nada | La parte libre se reduce a medida que entra lo comprometido |
| 9 | Reconfirmar reservas | Reservas | Lista de reservas próximas con qué revisar y un mensaje listo | Dos días antes de cada reserva | El sello de confirmada cae sobre la tarjeta |
| 10 | Lecciones para el próximo viaje | Vuelta | Deduce lecciones de tus gastos, días y lugares, y las guarda para el siguiente viaje | Tras volver y antes del próximo viaje | Cada lección se revela desde la izquierda |
