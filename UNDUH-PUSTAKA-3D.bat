@echo off
title VIVABIOLOGY - Unduh Pustaka 3D
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js belum terpasang. Pasang dari https://nodejs.org lalu coba lagi.
  pause
  exit /b
)
echo Butuh internet. Cukup dijalankan sekali.
node server.js --unduh-pustaka
pause
