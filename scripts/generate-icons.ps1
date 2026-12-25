# Generates PWA PNG icons for SUMBARHUB from assets/sumbarhub/logo.png.
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$logoPath = Join-Path $root "assets\sumbarhub\logo.png"

function New-Icon([int]$size, [double]$inset, [string]$outFile) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

  $rect = New-Object System.Drawing.Rectangle 0, 0, $size, $size
  $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, ([System.Drawing.ColorTranslator]::FromHtml("#1255A0")), ([System.Drawing.ColorTranslator]::FromHtml("#102D5C")), 45
  $g.FillRectangle($bg, $rect)

  $margin = [int]($size * $inset)
  $inner = $size - ($margin * 2)
  $logo = [System.Drawing.Image]::FromFile($logoPath)
  $g.DrawImage($logo, $margin, $margin, $inner, $inner)
  $logo.Dispose()

  $dir = Split-Path -Parent $outFile
  if (!(Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
  $bmp.Save($outFile, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
  Write-Host "Created $outFile ($size x $size)"
}

New-Icon 192 0.12 (Join-Path $root "public\icons\icon-192.png")
New-Icon 512 0.12 (Join-Path $root "public\icons\icon-512.png")
New-Icon 512 0.22 (Join-Path $root "public\icons\icon-maskable-512.png")
New-Icon 180 0.10 (Join-Path $root "public\icons\apple-touch-icon.png")
New-Icon 32 0.08 (Join-Path $root "src\app\icon.png")
