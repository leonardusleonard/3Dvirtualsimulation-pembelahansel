@echo off
title VIVABIOLOGY - Izinkan Firewall
cd /d "%~dp0"
net session >nul 2>nul
if errorlevel 1 (
  echo Meminta izin Administrator...
  powershell -Command "Start-Process '%~f0' -Verb RunAs"
  exit /b
)
netsh advfirewall firewall delete rule name="VIVABIOLOGY Server Lokal" >nul 2>nul
netsh advfirewall firewall add rule name="VIVABIOLOGY Server Lokal" dir=in action=allow protocol=TCP localport=3000-3009 profile=any
echo.
echo Selesai. HP/laptop siswa kini bisa membuka server di port 3000-3009.
pause
