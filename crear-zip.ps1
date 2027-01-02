# Construye el Atlas y arma el zip SOLO con el resultado ("dist"), sin codigo, instrucciones ni contexto. Necesita Node.js 22 o mas nuevo.
# Usa barras normales (/) en las rutas del zip: Compress-Archive de Windows PowerShell 5.1 pone "\" y Cloudflare podria no entenderlas.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$raiz = Split-Path -Parent $MyInvocation.MyCommand.Path
Push-Location $raiz
try {
  if (-not (Test-Path 'node_modules')) { npm ci; if ($LASTEXITCODE) { throw 'npm ci fallo' } }
  npm run build; if ($LASTEXITCODE) { throw 'La construccion fallo' }
} finally { Pop-Location }
$sitio = (Resolve-Path (Join-Path $raiz 'dist')).Path
if (-not (Test-Path (Join-Path $sitio 'index.html'))) { throw 'No encuentro dist\index.html' }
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
