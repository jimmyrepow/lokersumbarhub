# Generates simple PWA PNG icons for LokerSumbarHub (no external dependencies).
Add-Type -AssemblyName System.Drawing

function New-Icon([int]$size, [string]$outFile) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

  $rect = New-Object System.Drawing.Rectangle 0, 0, $size, $size
  $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, ([System.Drawing.ColorTranslator]::FromHtml("#1255A0")), ([System.Drawing.ColorTranslator]::FromHtml("#102D5C")), 45
  $g.FillRectangle($bg, $rect)

  # Orange accent bar at the bottom
  $orange = New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml("#F69A0B"))
  $barH = [int]($size * 0.10)
  $g.FillRectangle($orange, 0, $size - $barH, $size, $barH)

  # White rounded card with "LS" monogram
  $white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
  $margin = [int]($size * 0.18)
  $cardSize = $size - ($margin * 2)
  $radius = [int]($size * 0.12)
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $radius * 2
  $path.AddArc($margin, $margin, $d, $d, 180, 90)
  $path.AddArc($margin + $cardSize - $d, $margin, $d, $d, 270, 90)
  $path.AddArc($margin + $cardSize - $d, $margin + $cardSize - $d, $d, $d, 0, 90)
  $path.AddArc($margin, $margin + $cardSize - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  $g.FillPath($white, $path)

  $fontSize = [single]($size * 0.30)
  $font = New-Object System.Drawing.Font "Segoe UI", $fontSize, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
  $textBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml("#1255A0"))
  $sf = New-Object System.Drawing.StringFormat
  $sf.Alignment = [System.Drawing.StringAlignment]::Center
  $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
  $textRect = New-Object System.Drawing.RectangleF 0, ($size * -0.02), $size, $size
  $g.DrawString("LS", $font, $textBrush, $textRect, $sf)

  $dir = Split-Path -Parent $outFile
  if (!(Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
  $bmp.Save($outFile, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
  Write-Host "Created $outFile ($size x $size)"
}

$root = Split-Path -Parent $PSScriptRoot
New-Icon 192 (Join-Path $root "public/icons/icon-192.png")
New-Icon 512 (Join-Path $root "public/icons/icon-512.png")
New-Icon 512 (Join-Path $root "public/icons/icon-maskable-512.png")
New-Icon 180 (Join-Path $root "public/icons/apple-touch-icon.png")
New-Icon 32 (Join-Path $root "src/app/icon.png")
