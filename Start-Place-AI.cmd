@echo off
setlocal
cd /d "%~dp0"
docker info --format "{{.OSType}}" | findstr /I /X linux >nul
if errorlevel 1 (
  echo Open Docker Desktop and wait for its Linux engine to start.
  pause
  exit /b 1
)
docker compose -p place-ai-updated up --build -d
if errorlevel 1 (
  echo Setup did not finish. Check the Docker messages above.
  pause
  exit /b 1
)
echo Place AI: http://127.0.0.1:4173/
start "" "http://127.0.0.1:4173/visualize"
