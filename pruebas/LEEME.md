# Pruebas

Las de navegador usan nombres internos del Atlas (`D`, `go`, `FUN`…). La versión que se publica no los muestra, así que se
construye una copia aparte solo para probar:

```bash
VITE_PRUEBAS=1 npx vite build --outDir /tmp/atlas-pruebas --emptyOutDir
(cd /tmp/atlas-pruebas && python3 -m http.server 8000)
ATLAS_URL=http://127.0.0.1:8000 node pruebas/etapa1-navegador.cjs
```

`fase1.py` y `visas.py` leen `src/`, `index.html` y `sitio/data/`; no necesitan navegador.
