@echo off
setlocal
cd /d "%~dp0"
title Cp5LabStudio - Developpement
docker info --format "{{.OSType}}" 2>nul | findstr /x /i "linux" >nul
if errorlevel 1 goto failed
docker image inspect neodarwin/cp5labstudio:3.1 >nul 2>nul
if not errorlevel 1 goto run
docker load -i cp5labstudio-3.1-amd64.tar
if errorlevel 1 goto failed
:run
docker run --name cp5lab-dev -d --rm --pull=never --read-only --cap-drop=ALL --security-opt=no-new-privileges -p 127.0.0.1:8087:8080 --mount "type=bind,source=%CD%\Web,target=/app/Web,readonly" --mount "type=bind,source=%CD%\server.py,target=/app/server.py,readonly" neodarwin/cp5labstudio:3.1
if errorlevel 1 goto failed
for /L %%I in (1,1,25) do (
 curl.exe -fsS --noproxy "*" --max-time 2 http://127.0.0.1:8087/health >nul 2>nul
 if not errorlevel 1 goto open
 timeout /t 1 /nobreak >nul
)
:failed
echo Verifiez Docker Desktop en mode Linux et la disponibilite du port 8087.
echo Si le serveur de developpement tourne deja, ouvrez http://127.0.0.1:8087/
pause
exit /b 1
:open
start "" "http://127.0.0.1:8087/"
exit /b 0
