@echo off
title VIVABIOLOGY - Server Jaringan Lokal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js belum terpasang di laptop ini.
  echo  Pasang dulu dari https://nodejs.org ^(pilih versi LTS^), lalu klik dua kali file ini lagi.
  echo  Penginstal Node.js dapat disalin dari flashdisk bila tidak ada internet.
  echo.
  pause
  exit /b
)
echo Versi Node.js:
node -v
node server.js
echo.
echo Server berhenti.
pause
