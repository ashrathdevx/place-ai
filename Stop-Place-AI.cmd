@echo off
setlocal
cd /d "%~dp0"
docker compose -p place-ai-updated down
if errorlevel 1 (
  echo Could not stop Place AI. Check Docker Desktop and the messages above.
  pause
  exit /b 1
)
echo Place AI stopped. Local data was kept.
pause
