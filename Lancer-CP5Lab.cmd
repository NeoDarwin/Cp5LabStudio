@echo off
setlocal
cd /d "%~dp0"
title CP5LabStudio - Session personnelle
docker info --format "{{.OSType}}" 2>nul | findstr /x /i "linux" >nul
if errorlevel 1 goto absent
docker container inspect cp5lab31 >nul 2>nul
if not errorlevel 1 goto reprise
docker image inspect neodarwin/cp5labstudio:3.1 >nul 2>nul
if not errorlevel 1 goto creation
echo Chargement de l'image locale CP5LabStudio...
docker load -i cp5labstudio-3.1-amd64.tar
if errorlevel 1 goto image
:creation
docker run -d --name cp5lab31 --pull=never --read-only --cap-drop=ALL --security-opt=no-new-privileges -p 127.0.0.1:8086:8080 neodarwin/cp5labstudio:3.1
if errorlevel 1 goto erreur
goto attente
:reprise
docker container inspect -f "{{.Config.Image}}" cp5lab31 | findstr /x /i /l "neodarwin/cp5labstudio:3.1" >nul
if errorlevel 1 goto conflit
docker start cp5lab31 >nul
if errorlevel 1 goto erreur
:attente
echo Attente du serveur local...
for /L %%I in (1,1,25) do (
  curl.exe -fsS --noproxy "*" --max-time 2 http://127.0.0.1:8086/health >nul 2>nul
  if not errorlevel 1 goto ouvre
  timeout /t 1 /nobreak >nul
)
goto erreur
:ouvre
start "" "http://127.0.0.1:8086/"
exit /b 0
:absent
echo Ouvrez Docker Desktop en mode conteneurs Linux et attendez son demarrage.
goto fin
:image
echo Import impossible. Consultez le guide pour reconstruire l'image avec docker build.
goto fin
:conflit
echo Le nom cp5lab31 est deja utilise par une autre image. Aucun changement effectue.
goto fin
:erreur
echo Consultez le fichier README.md et verifiez le port 8086.
docker logs --tail 8 cp5lab31
:fin
pause
exit /b 1
