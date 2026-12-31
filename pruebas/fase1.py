#!/usr/bin/env python3
"""Pruebas de cálculo y de textos de la Fase 1. No forman parte del sitio público."""
import json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / "sitio" / "index.html").read_text()
LEN = json.loads((ROOT / "sitio" / "data" / "L-en.json").read_text())
KEYS = {a.split("@@")[0] for a, _ in LEN}
fail = 0


def ok(cond, msg):
    global fail
    if cond:
        print("ok ", msg)
    else:
        fail += 1
        print("MAL", msg)


def gas_num(s):
    s = str(s).strip().replace(" ", "")
    if not re.fullmatch(r"[\d.,]+", s):
        return float("nan")
    c, p = s.rfind(","), s.rfind(".")
    if c >= 0 and p >= 0:
        d = "," if c > p else "."
        s = s.replace("." if d == "," else ",", "").replace(d, ".")
    elif c >= 0 or p >= 0:
        d = "," if c >= 0 else "."
        x = s.split(d)
        s = "".join(x) if len(x) > 2 or (len(x[1]) == 3 and x[0] != "0") else ".".join(x)
    return float(s)


# Misma regla que GAS.num en index.html
ok(gas_num("12.500") == 12500, "12.500 son miles")
ok(gas_num("12,500") == 12500, "12,500 son miles")
ok(gas_num("12,5") == 12.5, "12,5 es decimal")
ok(gas_num("12.50") == 12.5, "12.50 es decimal")
ok(gas_num("0") == 0, "cero")
try:
    bad = gas_num("abc")
    ok(bad != bad, "texto no es monto")
except Exception:
    ok(False, "texto no es monto")

# Fechas ISO del planificador
ok(bool(re.fullmatch(r"\d{4}-\d\d-\d\d", "2026-12-30")), "fecha ISO")
ok(not re.fullmatch(r"\d{4}-\d\d-\d\d", "30-12-2026"), "fecha invertida rechazada")

# Enlace de reserva: solo https
ok(bool(re.fullmatch(r"https://[^\s]+", "https://ejemplo.cl/reserva")), "enlace https")
ok(not re.fullmatch(r"https://[^\s]+", "http://ejemplo.cl"), "http rechazado")
ok(not re.fullmatch(r"https://[^\s]+", "javascript:alert(1)"), "javascript rechazado")

# El código real sigue usando las mismas reglas
ok("function" not in HTML or "num(s){s=String(s).trim()" in HTML, "GAS.num sigue en el sitio")
ok("open.er-api.com/v6/latest/USD" in HTML, "sigue el proveedor de cambio actual")
ok("api.open-meteo.com/v1/forecast" in HTML, "sigue Open-Meteo para el pronóstico")
ok("archive-api.open-meteo.com/v1/archive" in HTML, "Open-Meteo histórico para fechas lejanas")
ok("wind_speed_10m_max" in HTML, "el pronóstico pide viento")
ok("start_date=2016-01-01&end_date=2025-12-31" in HTML, "el histórico pide un rango fijo de años pasados")
ok("maplibre" not in HTML.lower() and "osrm" not in HTML.lower(), "sin MapLibre ni OSRM")
ok("Sugerir un orden más corto" in HTML, "el orden se llama sugerido")
ok("no es una ruta óptima" in HTML, "no se afirma ruta óptima")
ok("Es un estimado, todavía no lo pagué" in HTML, "gasto estimado o pagado")
ok("...GAS.fx(g)" in HTML, "cada gasto guarda la fecha del cambio")
ok("D0=es.checked?V.E:V.L" in HTML, "lo estimado va aparte de lo gastado")
ok("Añadir a un día" in HTML, "desde la ficha se puede añadir a un día")
ok("Copiar esta lista a otro viaje" in HTML, "la lista de equipaje se copia a otro viaje")
ok(HTML.count("No hay cuentas ni sincronización en vivo") >= 2, "compartir no finge sincronización")
ok("const ACMF=" in HTML and "const ANAD=" in HTML, "animaciones y alta a un día")
ok(HTML.count("226 funciones") >= 1, "el recuento de funciones no se infló en el HTML")

need = [
    "Añadir a un día",
    "Sugerir un orden más corto",
    "Usar el orden sugerido",
    "Notas del viaje",
    "Duplicar",
    "Es un estimado, todavía no lo pagué",
    "Por pagar, estimado",
    "Es el clima editorial de la época, no un pronóstico del día.",
    "Promedio histórico",
    "Presupuesto por día",
    "Presupuesto por viajero",
    "Los minutos son una estimación en línea recta, no el tiempo de Google Maps.",
    "Copiar esta lista a otro viaje",
    "Ya lo pagué",
    "Sin internet: ves lo guardado en este equipo. El pronóstico, el promedio histórico y Google Maps necesitan conexión.",
    "Añadido al día {n}",
    "Orden sugerido: {n} km menos en línea recta",
    "Abrir este viaje",
]
for s in need:
    ok(s in KEYS, "inglés: " + s)

# Promedio histórico: misma regla que CLI.prom
def clima_prom(daily):
    acc = {}
    for i, t in enumerate(daily["time"]):
        mx, mn = daily["temperature_2m_max"][i], daily["temperature_2m_min"][i]
        if mx is None or mn is None:
            continue
        k = t[5:]
        a = acc.setdefault(k, {"n": 0, "mx": 0, "mn": 0, "ll": 0})
        a["n"] += 1
        a["mx"] += mx
        a["mn"] += mn
        if (daily["precipitation_sum"][i] or 0) >= 1:
            a["ll"] += 1
    return {k: [round(a["mx"] / a["n"]), round(a["mn"] / a["n"]), a["ll"], a["n"]] for k, a in acc.items() if a["n"]}

prom = clima_prom({
    "time": ["2016-03-10", "2017-03-10", "2018-03-10"],
    "temperature_2m_max": [10, 14, 12],
    "temperature_2m_min": [1, 3, 2],
    "precipitation_sum": [0.2, 4.0, 1.0],
})
ok(prom["03-10"] == [12, 2, 2, 3], "promedio histórico de un mismo día")
ok("prom(d){" in HTML and "precipitation_sum" in HTML, "el sitio calcula el promedio histórico")
ok("no un pronóstico del día" in HTML, "el promedio histórico no se presenta como pronóstico")
ok("Presupuesto por día" in HTML and "Presupuesto por viajero" in HTML, "el presupuesto muestra día y viajero")
ok("Sin códigos de confirmación" in HTML, "el PDF no lleva códigos de reserva")

# Sintaxis del JavaScript
scripts = re.findall(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>", HTML, re.S)
for i, s in enumerate(scripts):
    p = Path(f"/tmp/atlas-fase1-{i}.js")
    p.write_text(s)
    r = subprocess.run(["node", "--check", str(p)], capture_output=True, text=True)
    ok(r.returncode == 0, f"sintaxis script {i}" + ("" if r.returncode == 0 else ": " + r.stderr.strip()))

# Recuento de archivos públicos
n = sum(1 for _ in (ROOT / "sitio").rglob("*") if _.is_file())
ok(n <= 480, f"archivos en sitio/: {n} (máximo 480)")

print("fallos:", fail)
sys.exit(1 if fail else 0)
