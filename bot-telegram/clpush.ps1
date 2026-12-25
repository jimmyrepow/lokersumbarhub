param(
  [switch]$Force,
  [switch]$Open,
  [switch]$Confirm,
  [string]$DeployId = "",
  [switch]$SkipDeploy
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $root

function Write-Step($msg) { Write-Host "[clpush] $msg" -ForegroundColor Cyan }
function Write-Ok($msg) { Write-Host "[ok] $msg" -ForegroundColor Green }
function Write-Warn($msg) { Write-Host "[warn] $msg" -ForegroundColor Yellow }

if (-not (Get-Command clasp -ErrorAction SilentlyContinue)) {
  throw "clasp belum terpasang. Install: npm i -g @google/clasp"
}

$claspFile = Join-Path $root ".clasp.json"
if (-not (Test-Path -LiteralPath $claspFile)) {
  throw ".clasp.json tidak ditemukan di $root"
}

$clasp = Get-Content -LiteralPath $claspFile -Raw | ConvertFrom-Json
$scriptId = [string]$clasp.scriptId
if ([string]::IsNullOrWhiteSpace($scriptId)) {
  throw "scriptId kosong di .clasp.json"
}
if ([string]::IsNullOrWhiteSpace($DeployId) -and $clasp.PSObject.Properties.Name -contains "deploymentId") {
  $DeployId = [string]$clasp.deploymentId
}

Write-Step "Project: $root"
Write-Step "Script ID: $scriptId"
if ($DeployId) { Write-Step "Deployment ID: $DeployId" } else { Write-Warn "Deployment ID kosong (akan push saja, tanpa redeploy web app)." }

# Cek login clasp
$loginOk = $true
try {
  $who = (& clasp show-authorized-user 2>&1 | Out-String).Trim()
  if ($LASTEXITCODE -ne 0 -or $who -match "not logged in|No credentials") { $loginOk = $false }
  else { Write-Ok "clasp login: $who" }
} catch {
  $loginOk = $false
}

if (-not $loginOk) {
  Write-Warn "clasp belum login. Membuka proses login..."
  & clasp login
  if ($LASTEXITCODE -ne 0) { throw "clasp login gagal." }
}

# Tampilkan status file yang akan dipush
Write-Step "Mengecek file..."
& clasp status
if ($LASTEXITCODE -ne 0) {
  Write-Warn "clasp status gagal (lanjut push tetap dicoba)."
}

# Default: langsung push (tanpa prompt). Pakai -Confirm bila ingin konfirmasi.
if ($Confirm -and -not $Force) {
  $answer = Read-Host "Push + deploy ke Apps Script ID ini? (y/N)"
  if ($answer -notin @("y", "Y", "yes", "YES")) {
    Write-Warn "Dibatalkan."
    exit 0
  }
}

Write-Step "Push ke Apps Script..."
& clasp push -f
if ($LASTEXITCODE -ne 0) { throw "clasp push gagal." }
Write-Ok "Push selesai."

if (-not $SkipDeploy -and $DeployId) {
  $desc = "auto deploy bot telegram " + (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
  Write-Step "Deploy web app (update aktif)..."
  & clasp deploy -i $DeployId -d $desc
  if ($LASTEXITCODE -ne 0) {
    Write-Warn "Deploy gagal. Kode sudah ter-push; deploy manual dari Apps Script editor atau jalankan: clasp deploy -i $DeployId -d `"manual deploy`""
  } else {
    Write-Ok "Deploy selesai. Web app deployment diperbarui."
  }
} else {
  Write-Warn "Lewati deploy otomatis."
}

Write-Host "Catatan:" -ForegroundColor Gray
Write-Host "  - Script Properties wajib: TELEGRAM_BOT_TOKEN, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SITE_URL" -ForegroundColor Gray
Write-Host "  - Profil bot (BOT_PROFILE) dibaca dari tabel database BotSetting, bukan dari .env/Script Properties." -ForegroundColor Gray
Write-Host "  - Promo/admin/broadcast dikelola dari DB (web admin / menu bot), bukan hardcode." -ForegroundColor Gray
Write-Host "  - Webhook Telegram harus menunjuk URL /exec deployment ini." -ForegroundColor Gray

if ($Open) {
  Write-Step "Membuka Apps Script editor..."
  & clasp open
}
