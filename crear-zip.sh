#!/usr/bin/env bash
# Arma atlas-sitio-NUEVO.zip SOLO con lo que hay dentro de sitio/ (index.html en la raíz del zip).
set -euo pipefail
cd "$(dirname "$0")/sitio"
[ -f index.html ] || { echo "No encuentro sitio/index.html" >&2; exit 1; }
out="../atlas-sitio-$(date +%Y%m%d-%H%M).zip"
zip -qr -X "$out" .
echo "Listo: $out"
