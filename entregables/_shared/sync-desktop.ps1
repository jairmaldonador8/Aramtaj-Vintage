# Copies the client-facing deliverables to Desktop\Aram Taj (one tidy folder).
# Run: powershell -ExecutionPolicy Bypass -File entregables\_shared\sync-desktop.ps1
$src = Split-Path -Parent $PSScriptRoot
$dst = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Aram Taj'
$map = [ordered]@{
  '01 Politicas'          = @('01_politicas\Aram-Taj-Policies-Review.pdf','01_politicas\Aram-Taj-Terms-and-Conditions.pdf','01_politicas\Aram-Taj-Shipping-and-Delivery.pdf','01_politicas\Aram-Taj-Returns-and-Refunds.pdf','01_politicas\Aram-Taj-Privacy-Notice.pdf')
  '02 Direccion Creativa' = @('02_direccion-creativa\Aram-Taj-Creative-Direction.pdf')
  '03 Winter Season'      = @('03_winter-season\Aram-Taj-Winter-Season-Strategy.pdf')
  '04 Post Studio'        = @('04_post-studio\Aram-Taj-Post-Studio.html')
  '05 Papeleria'          = @('05_papeleria\Aram-Taj-Stationery-Studio.html','05_papeleria\Aram-Taj-Hoja-Membretada.docx','05_papeleria\Aram-Taj-hoja-membretada.pdf','05_papeleria\Aram-Taj-Ficha-de-Pieza.docx','05_papeleria\Aram-Taj-ficha-de-pieza.pdf')
  '06 Brand Book'         = @('06_brand-book\Aram-Taj-Brand-Book.pdf')
  '08 Interno (solo Jair)'= @('_research\policies-review.md','_research\benchmark-marketing-vintage.md','README.md')
}
foreach ($k in $map.Keys) {
  New-Item -ItemType Directory -Force (Join-Path $dst $k) | Out-Null
  foreach ($f in $map[$k]) { $p = Join-Path $src $f; if (Test-Path $p) { Copy-Item $p (Join-Path $dst $k) -Force } else { Write-Host "missing: $f" } }
}
# folders
$dirs = @{
  '05 Papeleria\Fuentes'                          = '05_papeleria\fuentes'
  '06 Brand Book\Kit de marca'                    = '06_brand-book\kit'
  '07 Contenido de muestra\Posts terminados'      = '07_contenido\posts'
  '07 Contenido de muestra\Fotos IA de sus piezas' = '_assets\contenido-ia'
  '08 Interno (solo Jair)\Referencias IA (tomas)' = '_assets\ref-ia'
  '09 Videos Reels'                               = '08_videos\reels'
  '09 Videos Reels\Sin texto'                     = '08_videos\raw'
  '09 Videos Reels\Fotos de estudio'              = '08_videos\keyframes'
}
foreach ($k in $dirs.Keys) { $p = Join-Path $src $dirs[$k]; if (Test-Path $p) { $t = Join-Path $dst $k; New-Item -ItemType Directory -Force $t | Out-Null; Copy-Item (Join-Path $p '*') $t -Recurse -Force } else { Write-Host "missing dir: $($dirs[$k])" } }
# old layout cleanup (renamed folders)
foreach ($old in @('06 Interno (solo Jair)')) { $o = Join-Path $dst $old; if (Test-Path $o) { Remove-Item $o -Recurse -Force } }
Write-Host "Synced to $dst"
