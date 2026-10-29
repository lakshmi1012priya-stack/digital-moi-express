@echo off
echo Starting Digital Moi Express...
cd /d "%~dp0"
start "" "http://localhost:3000"
npm run dev
pause
