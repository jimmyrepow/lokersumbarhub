@echo off
setlocal
cd /d "%~dp0"

where clasp >nul 2>nul
if errorlevel 1 (
  echo [clpush] clasp belum terpasang. Install: npm i -g @google/clasp
  exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0clpush.ps1" %*
set EXITCODE=%ERRORLEVEL%
if not "%EXITCODE%"=="0" (
  echo [clpush] Gagal dengan kode %EXITCODE%.
  exit /b %EXITCODE%
)
exit /b 0
