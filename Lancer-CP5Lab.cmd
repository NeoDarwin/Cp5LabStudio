@echo off
setlocal
cd /d "%~dp0"
set "TAG="
for /f "usebackq tokens=1,2 delims=." %%a in ("VERSION") do (set "TAG=%%a.%%b"& set "CTN=cp5lab%%a%%b")
if not defined TAG goto version
set "IMAGE=neodarwin/cp5labstudio:%TAG%"
set "TAR=cp5labstudio-%TAG%-amd64.tar"
title CP5LabStudio - Session personnelle
docker info --format "{{.OSType}}" 2>nul | findstr /x /i "linux" >nul
if errorlevel 1 goto absent
docker container inspect %CTN% >nul 2>nul
if not errorlevel 1 goto reprise
docker image inspect %IMAGE% >nul 2>nul
if not errorlevel 1 goto creation
echo Chargement de l'image locale CP5LabStudio...
docker load -i %TAR%
if errorlevel 1 goto image
:creation
docker run -d --name %CTN% --pull=never --read-only --cap-drop=ALL --security-opt=no-new-privileges -p 127.0.0.1:8086:8080 %IMAGE%
if errorlevel 1 goto erreur
goto attente
:reprise
docker container inspect -f "{{.Config.Image}}" %CTN% | findstr /x /i /l "%IMAGE%" >nul
if errorlevel 1 goto conflit
docker start %CTN% >nul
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
echo Import impossible. Telechargez %TAR% depuis la page Releases du depot,
echo ou reconstruisez l'image avec docker build. Consultez README.md.
goto fin
:conflit
echo Le nom %CTN% est deja utilise par une autre image. Aucun changement effectue.
goto fin
:erreur
echo Consultez le fichier README.md et verifiez le port 8086.
docker logs --tail 8 %CTN%
:fin
pause
exit /b 1
:version
echo Fichier VERSION introuvable ou invalide. Lancez ce script depuis le dossier CP5LabStudio.
pause
exit /b 1
