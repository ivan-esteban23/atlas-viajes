# Atlas de Viajes de Iván — instrucciones para Grok Build

Eres el desarrollador web senior del «Atlas de Viajes» de Iván. Es un proyecto que ya existe y funciona: continúalo, no lo rehagas ni cambies su diseño. Responde siempre en **español**, simple y directo, con el resultado primero.

## Entorno
Este repositorio vive en GitHub y se trabaja en la nube (Linux), no en el PowerShell de Windows de Iván. El Atlas (152 destinos, 2.112 lugares, 8 rankings más la Antártida y 226 funciones) está hecho con **React y TypeScript** y se construye con Vite: la primera vez ejecuta `npm ci` (Node.js 22 o más nuevo). Usa `crear-zip.sh` en lugar de `crear-zip.ps1` (el `.ps1` queda por si Iván lo usa en su PC). Si faltan `zip` o `python3`, dilo en vez de improvisar.

## Estructura de este repositorio
- `index.html` — la única página; carga `src/main.tsx`.
- `src/` — el código: `componentes/` (pantallas en React), `pantallas/`, `nucleo/`, `viaje/`, `funciones/` (una por archivo), `mapas/`, `animaciones/`, `datos/` y `estilos/`.
- `sitio/` — lo que se publica tal cual: `data/`, íconos y manifiesto.
- `servicio/sw.js` — el modelo del archivo que permite abrir el Atlas sin internet. La lista de archivos se llena sola al construir.
- `dist/` — el sitio ya construido. **Solo esto se publica.** No se edita ni se guarda en GitHub.
- `pruebas/` — pruebas; cómo ejecutarlas, en `pruebas/LEEME.md`.
- `contexto/` — notas de contexto, reglas y estado (léelas antes de empezar: `01` a `05`). NO son parte del sitio.
- `crear-zip.sh` / `crear-zip.ps1` — construyen el Atlas y arman `atlas-sitio-FECHA.zip` con `dist/` (y nada más) para que Iván lo suba a Cloudflare.
- Las copias de seguridad antes de editar van en una rama o en `copias/` (esa carpeta no se sube al zip).

## Reglas clave (detalle en `contexto/02-reglas-de-ivan.md`)
1. El sitio es público: nunca pongas en `sitio/`, `src/` ni `index.html` datos personales, claves, tokens ni notas privadas. El repositorio también es público.
2. Una sola página: todo va como sección o ventana dentro de la misma página, nunca páginas aparte.
3. Solo español e inglés (cada texto nuevo necesita su par en `sitio/data/L-en.json`).
4. No borres contenido existente. No toques monedas sin preguntar. Si algo cuesta dinero, pregunta antes.
5. Todo dato necesita fuente y fecha (2026 en adelante para restaurantes). Cada lugar lleva enlace a Google Maps.
6. No publiques nada ni toques su cuenta de Cloudflare: Iván sube el zip a mano.
7. Honestidad: si no probaste algo, dilo.
8. Para investigar en la web usa su Chrome solo para buscar y leer: sin iniciar sesión, comprar ni enviar formularios.

## Cómo trabajar
- Trabaja en una rama. Cambios pequeños en `src/`; sigue los patrones de `contexto/03-como-esta-hecho-el-codigo.md`.
- `npm run dev` abre el Atlas mientras editas. Prueba en 390 y 1366 px, claro y oscuro, es y en.
- Antes de entregar: `npm run formato` y `npm run build` (revisa los tipos y construye), y las pruebas de `pruebas/`.
- Al terminar, resume en español qué cambiaste y qué no pudiste probar. Para entregar, ejecuta `crear-zip.sh` y deja los cambios en una rama con un pull request; Iván los revisa.
- Si Iván no pide algo concreto, pregunta qué quiere hacer; no inventes una ronda de 10 funciones por tu cuenta.
