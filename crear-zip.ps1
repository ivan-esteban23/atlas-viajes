# Arma el zip del sitio SOLO con lo que hay dentro de "sitio" (sin instrucciones ni contexto).
# Usa barras normales (/) en las rutas del zip: Compress-Archive de Windows PowerShell 5.1 pone "\" y Cloudflare podria no entenderlas.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$raiz = Split-Path -Parent $MyInvocation.MyCommand.Path
$sitio = (Resolve-Path (Join-Path $raiz 'sitio')).Path
if (-not (Test-Path (Join-Path $sitio 'index.html'))) { throw 'No encuentro sitio\index.html' }
$sello = Get-Date -Format 'yyyyMMdd-HHmm'
$zip = Join-Path $raiz "atlas-sitio-$sello.zip"
$z = [System.IO.Compression.ZipFile]::Open($zip, 'Create')
try {
  Get-ChildItem $sitio -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($sitio.Length + 1).Replace('\', '/')
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $_.FullName, $rel, 'Optimal')
  }
} finally { $z.Dispose() }
Write-Host "Listo: $zip"
Write-Host "Subelo a Cloudflare (Workers > tu sitio > New deployment). index.html debe quedar en la raiz del zip."
