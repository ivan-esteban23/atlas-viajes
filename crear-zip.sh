#!/usr/bin/env bash
# Construye el Atlas y arma atlas-sitio-FECHA.zip SOLO con el resultado (dist/, con index.html en la raíz del zip).
set -euo pipefail
cd "$(dirname "$0")"
command -v npm >/dev/null || { echo "Falta Node.js (versión 22 o más nueva): https://nodejs.org" >&2; exit 1; }
[ -d node_modules ] || npm ci
npm run build
out="$PWD/atlas-sitio-$(date +%Y%m%d-%H%M).zip"
(cd dist && zip -qr -X "$out" .)
echo "Listo: $out"
echo "Súbelo a Cloudflare (Workers > tu sitio > New deployment)."
