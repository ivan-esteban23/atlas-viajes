# Ronda anterior y regla de vuelos y bancos

## 6. El pedido de Iván para esta ronda (va primero)

Si Iván escribió un pedido junto a este texto, hazlo completo antes de proponer lo tuyo. Si no escribió nada, elige tú las 10 funciones: utilidad diaria mientras viaja y avisos solos.

Lo de la ronda anterior (semana y cronograma, tablero, Google Calendar, Notion, vuelos, bancos, tiendas y recuerdos) **ya está hecho**. Amplía ese código, no lo copies: `SEM`, `TBI`, `GCL`, `NOT`, `BVU`, `BNK`, `TND`, `RCF`, `HRC`, `RCB` y `MDP`.

**Límites:** el Atlas nunca pide ni guarda claves, no conecta cuentas y no muestra saldos, precios en vivo ni disponibilidad. Los enlaces externos llevan `target="_blank"` y `rel="noopener"`.

### 6.1 Regla permanente: usar también estas páginas

Regla de Iván: **cada vez que se agregue una función nueva, o que se arme o revise un viaje, se usan también Skyscanner, LATAM, Banco Falabella y Banco de Chile**, no solo lo que había antes. Así que esos accesos no viven en un solo lugar:

- **Vuelos:** en «Buscar y reservar» (`BUS`), «Traslados» cuando el tramo es en avión (`TRS.caja`), «Opciones» (`OPC`), «Revisión» cuando falta anotar un vuelo, y al crear un viaje nuevo (`TRI`, `viajeVacio`, `ARM`).
- **Bancos:** al crear un viaje, en «Antes de salir» y en `TBK`.
- Usa lo que ya existe: `BVU.abre({a,b,f})` abre el vuelo con origen, destino y fecha puestos, `BNK.abre()` abre los bancos y `TND.abre(país)` las tiendas. No copies direcciones por el código.

