@echo off
setlocal
echo Apres la saisie dans PRONOTE, cliquez sur Fin de seance et fermez votre onglet.
pause
docker container inspect -f "{{.Config.Image}}" cp5lab31 | findstr /x /i /l "neodarwin/cp5labstudio:3.1" >nul
if errorlevel 1 goto erreur
docker stop cp5lab31
if errorlevel 1 goto erreur
echo Serveur arrete. Pensez a fermer les onglets ouverts.
exit /b 0
:erreur
echo Verifiez que Docker Desktop et le conteneur cp5lab31 sont disponibles.
pause
exit /b 1
