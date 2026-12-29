# Cómo está hecho el código y cómo probarlo

La carpeta `sitio/` es la raíz del sitio. Para probar: `cd sitio` y `python -m http.server 8000`, luego abre http://localhost:8000/?l=es#viaje

## 9. Cómo está hecho el código

JavaScript puro, sin dependencias ni compilación. Haz cambios pequeños sobre `index.html`, con comentarios en español, copiando el patrón de una función parecida. Busca por texto, por ejemplo `const NRD=` (nota rápida, corta y completa) o `const AVI=`.

**Piezas que vas a usar:**

- `h(etiqueta, atributos, ...hijos)` crea elementos; `sv(...)` crea SVG; `$('id')` busca; `toast('texto')` muestra un aviso corto.
- `store.get(k, defecto)` lee y `HER.graba(k, v)` guarda en `localStorage`, con el prefijo `atlas-` automático. Revisa siempre que lo leído tenga la forma esperada.
- `FZ` (ayudas de formularios, fechas y listas), `DZ.dia(título, ...contenido)` (ventana), `DZ.paises` (selector de país), `HER.btn` (botón).
- `HER.nt(etiqueta, texto)` marca un texto que **no** se traduce, como un nombre propio o un emoji.
- `MNO.J` y `FER` (hora, emergencias y feriados), `PSD` (agua, propinas y estafas), `PLAN` (el viaje).
- `MOV.quieto()` dice si las animaciones están apagadas.

**Para sumar una función:**

1. Crea su objeto con `abre()`, antes de `const ORG=`.
2. Regístrala en `ORG.N`: `['', 'Nombre', 'Para qué sirve', 'emoji', 'palabras para buscar', () => OBJ.abre()]`.
3. Ponla por su nombre en **un solo** tema de `ORG.T`. Si falta, la consola dice «sin tema». El total debe pasar de 161 a **171**.
4. Si guarda datos solo del equipo, agrega su clave completa (`'atlas-…'`) con `VJ.propias.push(...)`. Usa una clave nueva: `atlas-manana`, por ejemplo, ya está ocupada.
5. Si puede avisar sola, dale un método `aviso(X)`, súmala con `AVI.M.push(OBJ)` y agrégala a la lista de fuentes de `AVI`, donde están `UMB` y `GDI`. Si tiene hora, súmala también a `NTF.agenda`.

**Para sumar una animación:** usa la API `element.animate()` o CSS, solo con `transform` y `opacity`. Empieza con `if (MOV.quieto()) return;` y deja el estado final correcto cuando están apagadas. No bloquees toques (`pointer-events: none`), limpia lo que creas y no uses bucles sin fin fuera de pantalla.

**Diseño:** estilo Apple. Usa las variables CSS que ya existen (`--bg`, `--card`, `--ink`, `--mut`, `--line`, `--gold`, `--ok`, `--warn`…), que cambian solas en claro, oscuro y con los colores de la bandera de cada país. Nada de colores fijos.

**Traducción:** el español va en el código. Cada texto visible nuevo necesita su par `["texto en español", "English text"]` en `data/L-en.json`. La coincidencia es exacta, por nodo de texto. Revisa si el texto ya existe con otro sentido. Conocidos: «Ver» sale como «Sum», así que usa «Abrir»; «Baños» es una ciudad.

**No rompas:**

- La copia cifrada entre equipos (`NUB`, formato v:5) y los avisos con el Atlas cerrado (`CIE`), que hablan con el Worker de Iván.
- El respaldo, el enlace y el QR para compartir: lo guardado antes debe seguir abriendo.
- `sw.js`. Cámbialo solo si es imprescindible y avísalo.
- Si creas un archivo común en `data/`, súmalo a `VJ.archivos()` para que funcione sin internet.


## 10. Pruebas antes de entregar

- Cada función nueva: abrir, usar, guardar, recargar y borrar; también sin viaje, sin fecha de partida y con datos guardados dañados.
- Cada animación: encendida, apagada con el botón de la página y con «reducir movimiento» del equipo.
- Anchos de 390 y 1366 px, claro y oscuro, español e inglés. Sin desborde horizontal ni textos en español dentro del inglés.
- Sin errores en la consola, al menos cuatro de las funciones antiguas funcionando, y `FUN.todas().length` igual a 171.
- Si tocas vuelos, calendario o Notion, vuelve a probar: solo ida, ida y vuelta, un país sin aeropuerto propio, y que el ZIP abra en otro programa.
- Lo que no puedas ejecutar, dilo. No escribas «probado» si no lo probaste.

