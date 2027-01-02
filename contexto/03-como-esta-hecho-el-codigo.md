# Cómo está hecho el código y cómo probarlo

Desde enero de 2027 el Atlas está hecho con React y TypeScript (antes era un solo `index.html`). Para probar: `npm ci` la primera vez y `npm run dev`; luego abre la dirección que aparece con `?l=es#viaje`.

## 9. Cómo está hecho el código

Cambios pequeños en `src/`, con comentarios en español, copiando el patrón de una función parecida. Cada función de viaje tiene su archivo en `src/funciones/`, por ejemplo `nota-rapida.ts` (`NRD`, corta y completa).

**Dónde está cada cosa:**

- `src/main.tsx` monta React y `src/arranque.ts` enciende lo demás. El orden de `arranque.ts` importa: no lo cambies.
- `src/componentes/` tiene las pantallas en React (Explorar, Ruta, Dormir, Comer, Costos, Cuándo, Llegada, Mundo, Por confirmar, cabecera, menús y portada). `App.tsx` las une.
- `src/pantallas/` tiene el `renderX()` de cada pantalla. Llama a `actualiza('vista')`, que vuelve a dibujar el componente. Para refrescar una pantalla usa su `renderX()`, porque las animaciones se enganchan ahí.
- La ficha de un lugar, el interior de Rankings y de Mi viaje, las ventanas de las 226 funciones, los mapas y las animaciones todavía arman su contenido con `h()` en TypeScript, dentro de un espacio que React les deja.
- `src/nucleo/` tiene lo común: estado, guardado, idiomas, moneda y datos.

**Al tocar un componente de React:**

- Las animaciones cambian el contenido de las pantallas por fuera de React. Por eso esas partes van dentro de `<Caja vista="…">`, que las vuelve a crear en cada actualización. No la quites.
- La traducción busca cada texto completo. Escribe `{`Hay ${n} lugares`}` en un solo texto, no `Hay {n} lugares`, que React separa en tres.
- No cambies los `id` ni las clases: los usan los estilos, las animaciones y las funciones.

**Piezas que vas a usar:**

- `h(etiqueta, atributos, ...hijos)` crea elementos; `sv(...)` crea SVG; `$('id')` busca; `toast('texto')` muestra un aviso corto.
- `store.get(k, defecto)` lee y `HER.graba(k, v)` guarda en `localStorage`, con el prefijo `atlas-` automático. Revisa siempre que lo leído tenga la forma esperada.
- `FZ` (ayudas de formularios, fechas y listas), `DZ.dia(título, ...contenido)` (ventana), `DZ.paises` (selector de país), `HER.btn` (botón).
- `HER.nt(etiqueta, texto)` marca un texto que **no** se traduce, como un nombre propio o un emoji.
- `MNO.J` y `FER` (hora, emergencias y feriados), `PSD` (agua, propinas y estafas), `PLAN` (el viaje).
- `MOV.quieto()` dice si las animaciones están apagadas.

**Para sumar una función:**

1. Crea su archivo en `src/funciones/`, que exporta el objeto con `abre()`, e impórtalo donde lo registres.
2. Regístrala en `ORG.N` (`src/viaje/organizador.ts`): `['', 'Nombre', 'Para qué sirve', 'emoji', 'palabras para buscar', () => OBJ.abre()]`.
3. Ponla por su nombre en **un solo** tema de `ORG.T`. Si falta, la consola dice «sin tema». El total actual es 226: debe subir en una por cada función nueva.
4. Si guarda datos solo del equipo, agrega su clave completa (`'atlas-…'`) con `VJ.propias.push(...)`. Usa una clave nueva: `atlas-manana`, por ejemplo, ya está ocupada.
5. Si puede avisar sola, dale un método `aviso(X)`, súmala con `AVI.M.push(OBJ)` y agrégala a la lista de fuentes de `AVI`, donde están `UMB` y `GDI`. Si tiene hora, súmala también a `NTF.agenda`.

**Para sumar una animación:** usa la API `element.animate()` o CSS, solo con `transform` y `opacity`. Empieza con `if (MOV.quieto()) return;` y deja el estado final correcto cuando están apagadas. No bloquees toques (`pointer-events: none`), limpia lo que creas y no uses bucles sin fin fuera de pantalla.

**Diseño:** estilo Apple. Usa las variables CSS que ya existen (`--bg`, `--card`, `--ink`, `--mut`, `--line`, `--gold`, `--ok`, `--warn`…), que cambian solas en claro y oscuro. Nada de colores fijos.

**Traducción:** el español va en el código. Cada texto visible nuevo necesita su par `["texto en español", "English text"]` en `data/L-en.json`. La coincidencia es exacta, por nodo de texto. Revisa si el texto ya existe con otro sentido. Conocidos: «Ver» sale como «Sum», así que usa «Abrir»; «Baños» es una ciudad.

**No rompas:**

- La copia cifrada entre equipos (`NUB`, formato v:5) y los avisos con el Atlas cerrado (`CIE`), que hablan con el Worker de Iván.
- El respaldo, el enlace y el QR para compartir: lo guardado antes debe seguir abriendo.
- `servicio/sw.js`. Cámbialo solo si es imprescindible y avísalo.
- Si creas un archivo común en `data/`, súmalo a `VJ.archivos()` para que funcione sin internet.


## 10. Pruebas antes de entregar

- Cada función nueva: abrir, usar, guardar, recargar y borrar; también sin viaje, sin fecha de partida y con datos guardados dañados.
- Cada animación: encendida, apagada con el botón de la página y con «reducir movimiento» del equipo.
- Anchos de 390 y 1366 px, claro y oscuro, español e inglés. Sin desborde horizontal ni textos en español dentro del inglés.
- Sin errores en la consola, al menos cuatro de las funciones antiguas funcionando, y `FUN.todas().length` igual al total esperado (226 hoy).
- Si tocas vuelos, calendario o Notion, vuelve a probar: solo ida, ida y vuelta, un país sin aeropuerto propio, y que el ZIP abra en otro programa.
- Lo que no puedas ejecutar, dilo. No escribas «probado» si no lo probaste.

