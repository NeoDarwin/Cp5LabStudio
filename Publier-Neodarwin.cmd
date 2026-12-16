@echo off
setlocal
cd /d "%~dp0"
set "TAG="
for /f "usebackq tokens=1,2 delims=." %%a in ("VERSION") do (set "TAG=%%a.%%b"& set "CTN=cp5lab%%a%%b")
if not defined TAG goto version
set "IMAGE=neodarwin/cp5labstudio:%TAG%"
set "TAR=cp5labstudio-%TAG%-amd64.tar"
title CP5LabStudio %TAG% - Publication enseignant
echo Ce script publie uniquement l'image statique fournie.
echo Les droits de lecture du depot dependent de la configuration du registre.
echo Verifiez le registre et la visibilite du depot avant de continuer.
echo.
echo 1. Docker Hub    %IMAGE%
echo 2. Registre local localhost:5000/%IMAGE%
echo 3. GHCR          ghcr.io/%IMAGE%
echo Q. Annuler
choice /C 123Q /N /M "Destination : "
if errorlevel 4 exit /b 0
if errorlevel 3 goto ghcr
if errorlevel 2 goto local
if errorlevel 1 goto hub
exit /b 1
:hub
set "TARGET=%IMAGE%"
set "LOGIN=docker login"
goto go
:ghcr
set "TARGET=ghcr.io/%IMAGE%"
set "LOGIN=docker login ghcr.io"
goto go
:local
set "TARGET=localhost:5000/%IMAGE%"
set "LOGIN=docker login localhost:5000"
:go
docker info --format "{{.OSType}}" 2>nul | findstr /x /i "linux" >nul
if errorlevel 1 goto engine
powershell.exe -NoProfile -Command "$f='%TAR%'; $h=(Get-FileHash -LiteralPath $f -Algorithm SHA256 -ErrorAction Stop).Hash; if($h -ne ((Get-Content -Raw -LiteralPath ($f+'.sha256') -ErrorAction Stop).Substring(0,64))){exit 1}"
if errorlevel 1 goto hash
docker load -i %TAR%
if errorlevel 1 goto fail
if "%TARGET%"=="%IMAGE%" goto push
docker tag %IMAGE% %TARGET%
if errorlevel 1 goto fail
:push
echo Publication de %TARGET%
docker push %TARGET%
if not errorlevel 1 goto done
echo Verifiez vos droits sur le depot. La connexion se fait uniquement via Docker.
choice /C ON /N /M "Se connecter puis reessayer la publication ? O/N "
if errorlevel 2 goto fail
%LOGIN%
if errorlevel 1 goto fail
docker push %TARGET%
if errorlevel 1 goto fail
:done
echo Publication reussie. Le digest est affiche ci-dessus.
echo Pour un poste ayant acces au registre :
echo docker pull %TARGET%
echo docker run -d --name %CTN% --read-only --cap-drop=ALL --security-opt=no-new-privileges -p 127.0.0.1:8086:8080 %TARGET%
echo Sur un autre PC, localhost:5000 designe ce PC. Utilisez l'adresse reelle du registre dans ce cas.
pause
exit /b 0
:engine
echo Demarrez Docker Desktop en mode conteneurs Linux.
goto fail
:hash
echo Empreinte de l'image incorrecte ou verification indisponible.
:fail
echo Publication non confirmee.
pause
exit /b 1
:version
echo Fichier VERSION introuvable ou invalide. Lancez ce script depuis le dossier CP5LabStudio.
pause
exit /b 1
