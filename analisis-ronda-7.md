# Análisis de la ronda 7 (186 → 196 funciones)

Fecha: 29 de diciembre de 2026.

Recorrí el Atlas en Chrome a 390 y 1366 px con un viaje de prueba a Japón y Corea del Sur en tres momentos: antes de salir, en pleno viaje y de vuelta. Revisé Inicio, los diez temas de Mi viaje, la ficha de Japón, el buscador general y Rankings. No tuve acceso al Chrome de Iván, así que la investigación la hice con búsqueda web (Hoku, myft.net, MyTripMoney, TravelSpend, En Rutas, Altocred e ING En Naranja, consultados el 29-12-2026).

## 1. Lo que cuesta encontrar o queda a medias

- **Revisión solo acompaña antes de salir.** Durante el viaje, Inicio deja de mostrar «Lo primero». En la prueba faltaba alojamiento desde la noche siguiente y no hubo ningún aviso.
- **La carga de un día se mide contando lugares.** Revisión avisa con más de seis. Cuatro lugares lejanos, que sumaban más de un día de visitas y traslados, no se marcaron como día cargado.
- **«Tiempo libre» exagera.** Mostró 11 horas libres en un día con cuatro lugares sin hora.
- **No hay nada para la hora de comer.** Buscar «almuerzo» no da resultados. Los mercados y platos de cada ciudad están en la pestaña Comer del país, lejos de Mi viaje.
- **El presupuesto mira hacia atrás.** La proyección «A este ritmo terminarías en…» aparece solo al elegir un país dentro de Presupuesto y no avisa. «Gasto del día» avisa cuando ya te pasaste hoy.
- **Un gasto anotado dos veces pasa inadvertido.** «duplicado» no tiene resultados.
- **Traslados es una lista para planear.** No destaca el próximo tramo ni dice si ya tiene reserva.
- **Los consejos de cada ficha quedan escondidos.** «Ir temprano para evitar multitudes» no se ve en Hoy, aunque el lugar estaba puesto a las 15:00.
- **Los lugares guardados sin día** solo aparecen como idea en Revisión.
- **Cambiar dos días entre sí** existe únicamente dentro del plan para la lluvia.
- **Al volver, Inicio habla de recuerdos.** No junta lo pendiente de dinero: cobros, devoluciones, efectivo y cuentas del grupo.
- **En el teléfono**, los avisos ocupan casi toda la primera pantalla. Por eso cada aviso nuevo se limita a uno por función y se puede callar.
- **Rankings** está separado del viaje: no muestra qué lugares de los rankings caen en tu ruta. Queda como idea para otra ronda.

## 2. Ideas

| # | Idea | Problema que resuelve | Cuándo se usa | Se parece a | Decisión |
|---|---|---|---|---|---|
| 1 | Hora de comer | Días sin pausa para comer y no saber qué probar ahí | Durante el viaje | Tiempo libre, Platos | Elegida (amplía) |
| 2 | ¿En cuánto termino? | Enterarse tarde de que el ritmo de gasto supera el presupuesto | Durante el viaje | Presupuesto | Elegida (amplía) |
| 3 | Gastos repetidos | El mismo gasto anotado dos veces | Durante y después | Gastos | Elegida |
| 4 | Ritmo de tus días | Días demasiado largos o varios seguidos | Antes y durante | Revisión | Elegida (amplía) |
| 5 | Próximo traslado | Olvidar cómo llegar a la siguiente ciudad | Durante el viaje | Traslados | Elegida (amplía) |
| 6 | Noches por resolver | Quedarse sin alojamiento a mitad del viaje | Antes y durante | Revisión, Buscar y reservar | Elegida (amplía) |
| 7 | Antes de cada parada | No leer el consejo o la época de la ficha | Antes y durante | Ficha del lugar | Elegida |
| 8 | Guardados que te faltan | Pasar cerca de un lugar guardado sin día | Durante el viaje | Revisión, ¿Qué hacemos ahora? | Elegida (amplía) |
| 9 | Intercambiar dos días | Reordenar el viaje cuando algo cambia | Antes y durante | Plan para la lluvia | Elegida (amplía) |
| 10 | Cuentas al volver | Cobros, devoluciones y efectivo olvidados | Después del viaje | Plata por recuperar | Elegida |
| 11 | Recordar avisar en casa cada noche | La familia no sabe de ti | Durante el viaje | Avisar en casa, Recordatorios | Descartada: se resuelve con un recordatorio diario |
| 12 | Días sin nota en el diario | Recuerdos que se pierden | Durante y después | Racha de días de viaje | Descartada: poca utilidad diaria |
| 13 | Repetir un gasto frecuente | Anotar lo mismo cada día | Durante el viaje | Gasto del día | Descartada: el formulario ya es corto |
| 14 | Aviso de feriado | Llegar y encontrar cerrado | Durante el viaje | Feriados del país | Descartada: ya existe |
| 15 | Cuenta regresiva al próximo plan | Perder la hora | Durante el viaje | Modo en la calle | Descartada: ya existe |
| 16 | Mochila del día según el clima | Salir sin paraguas o abrigo | Durante el viaje | Preparar mañana, Clima de mañana | Descartada: ya existe |
| 17 | Lista para dejar el hotel | Olvidar cosas | Durante el viaje | Dejar el hotel | Descartada: ya existe |
| 18 | Rankings en mi ruta | No ver lugares de los rankings cercanos | Antes del viaje | Rankings | Para otra ronda: es más de planificación |
| 19 | Cambio de clima entre ciudades | Llegar sin ropa adecuada | Durante el viaje | Clima de mañana | Descartada: muy parecida |
| 20 | Farmacias de turno | Encontrar una farmacia de noche | Durante el viaje | Cerca de mí | Descartada: no hay fuente confiable |
| 21 | Lecciones para el próximo viaje | Repetir errores | Después del viaje | Diario, Carta para después | Descartada: se puede anotar en el diario |
| 22 | Saldo de efectivo para lo que queda | Quedarse sin billetes | Durante el viaje | ¿Me alcanza el efectivo? | Descartada: ya existe |

## 3. Las 10 elegidas y su animación

| # | Función | Qué hace | Aviso solo | Animación |
|---|---|---|---|---|
| 1 | Hora de comer | Busca un rato libre para almorzar y cenar, y propone platos y mercados de la ciudad | Una hora antes, si no queda rato libre | El rato libre se abre desde su centro |
| 2 | ¿En cuánto termino? | Proyecta el gasto hasta el final del viaje, en CLP | Si la proyección supera el presupuesto en 10 % | La parte proyectada avanza desde lo ya gastado |
| 3 | Gastos repetidos | Junta gastos iguales del mismo día | Si hay un par reciente | Las dos copias se separan |
| 4 | Ritmo de tus días | Suma horas de visita y traslado y propone aliviar días | La tarde anterior a un día pesado | Las columnas suben desde la base |
| 5 | Próximo traslado | Muestra el siguiente tramo, su costo en CLP y si hay reserva | El día anterior y el mismo día, si no hay reserva | El vehículo recorre el tramo |
| 6 | Noches por resolver | Agrupa noches sin alojamiento y sugiere hoteles de la ficha | Hasta dos días antes | La noche pendiente se asienta con un leve descenso |
| 7 | Antes de cada parada | Reúne consejos y época de las fichas de tus lugares | El día anterior o el mismo, si hay un consejo práctico | La etiqueta del consejo gira como una nota |
| 8 | Guardados que te faltan | Lugares guardados sin día cerca de donde estás | En la mañana, si estás por dejar la zona | Un halo se expande desde el punto |
| 9 | Intercambiar dos días | Cambia el contenido de dos días, con vista previa | No tiene | Las dos columnas cruzan de lado |
| 10 | Cuentas al volver | Balance final en CLP y lista de pendientes | Los primeros siete días tras volver | Cada tarea marcada se cierra con un breve pliegue |

Los datos de países salen de las fichas del Atlas. No se agregan restaurantes: se usan platos y mercados de comida, porque los restaurantes de las fichas no traen fuente y fecha propias.
