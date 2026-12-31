#!/usr/bin/env python3
"""Etapa 1, tablet: agrega un bloque de estilos al final. Se puede correr más de una vez."""
import pathlib, re
p = pathlib.Path(__file__).resolve().parents[2] / 'sitio/index.html'; s = p.read_text(encoding='utf-8')
CSS = """/* ===== tablet (fase 2, etapa 1) ===== */
/* vertical: número de avisos junto a su icono, cifras de la banda en una fila, aviso de animaciones sin tapar el título */
@media(min-width:600px) and (max-width:899px){.bottom [data-k=viaje][data-av]::after{right:auto;left:calc(50% + 10px)}}
@media(min-width:701px) and (max-width:899px){.bt dl{flex-wrap:nowrap}.bt dl div{padding:0 12px}.mova{top:auto;bottom:calc(88px + env(safe-area-inset-bottom))}}
/* los doce meses en dos filas: en una sola los nombres se montaban */
@media(min-width:761px) and (max-width:999px){.anio{grid-template-columns:repeat(6,minmax(0,1fr));gap:20px 10px}}
/* horizontal: las nueve partes del menú caben sin quedar cortadas */
@media(min-width:900px) and (max-width:1180px){.top .wrap{gap:6px}#lvSel{width:66px;padding-inline:8px 2px}#cBtn{max-width:140px}.nav button{padding:8px 5px}}
@media(min-width:900px) and (max-width:1010px){#cBtn{max-width:122px}.nav button{padding:8px 3px;font-size:12.5px;letter-spacing:-.01em}}
/* ===== fin tablet ===== */
"""
s = re.sub(r"/\* ===== tablet \(fase 2.*?fin tablet ===== \*/\n", "", s, flags=re.S)
i = s.index('\n</style>') + 1
p.write_text(s[:i] + CSS + s[i:], encoding='utf-8')
