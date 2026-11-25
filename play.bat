@echo off
rem gsat-science launcher: double-click this file to play.
rem Starts the local server (serve.py) in its own window, then opens the game in your browser.
rem Everything runs on this computer; no internet needed. Close the server window to stop.
rem Port 8100 (amp-quest uses 8000, so both can run at the same time).

cd /d "%~dp0"

where python >nul 2>nul
if errorlevel 1 (
  echo Python was not found. Install Python 3 from python.org and tick "Add python.exe to PATH".
  pause
  exit /b 1
)

start "gsat-science server (close this window to stop)" python serve.py 8100
timeout /t 2 /nobreak >nul
start "" http://localhost:8100
