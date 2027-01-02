"""El código del Atlas para las pruebas de texto: index.html y todo src/."""
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
CODIGO = (RAIZ / 'index.html').read_text() + ''.join(p.read_text() for p in sorted((RAIZ / 'src').rglob('*')) if p.suffix in ('.ts', '.tsx', '.css'))
junto = lambda t: re.sub(r'\s+|(?<=[\w\]}]),(?=\s*[\]})])', '', t)
_J = junto(CODIGO)
esta = lambda t: junto(t) in _J
"""sin contar espacios ni saltos de línea: el formato del código puede cambiar"""
