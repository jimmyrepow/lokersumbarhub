# Generates PWA icons and logo for SUMBARHUB from assets/sumbarhub/logo.png.
# Uses Node + sharp so transparent WebP/PNG edges are composited correctly.
$root = Split-Path -Parent $PSScriptRoot
node (Join-Path $root "scripts\generate-icons.mjs")
