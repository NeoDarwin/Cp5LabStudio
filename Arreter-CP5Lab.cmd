@echo off
setlocal
cd /d "%~dp0"
set "TAG="
for /f "usebackq tokens=1,2 delims=." %%a in ("VERSION") do (set "TAG=%%a.%%b"& set "CTN=cp5lab%%a%%b")
if not defined TAG goto version
set "IMAGE=neodarwin/cp5labstudio:%TAG%"
set "TAR=cp5labstudio-%TAG%-amd64.tar"
echo Apres la saisie dans PRONOTE, cliquez sur Fin de seance et fermez votre onglet.
pause
docker container inspect -f "{{.Config.Image}}" %CTN% | findstr /x /i /l "%IMAGE%" >nul
if errorlevel 1 goto erreur
docker stop %CTN%
if errorlevel 1 goto erreur
echo Serveur arrete. Pensez a fermer les onglets ouverts.
exit /b 0
:erreur
echo Verifiez que Docker Desktop et le conteneur %CTN% sont disponibles.
pause
exit /b 1
:version
echo Fichier VERSION introuvable ou invalide. Lancez ce script depuis le dossier CP5LabStudio.
pause
exit /b 1
