@echo off
rem Lance l'espace E4 (http://localhost:8087) avec docker compose. Le laboratoire reste lance par Lancer-CP5Lab.cmd.
rem L'image neodarwin/cp5labstudio de la version du dossier est telechargee si elle est absente.
rem Les annales officielles s'importent une fois avec Importer-Annales.cmd (volume cp5-ressources).
setlocal
cd /d "%~dp0"
set "OST="
for /f "delims=" %%o in ('docker info --format "{{.OSType}}" 2^>nul') do set "OST=%%o"
if /i not "%OST%"=="linux" goto absent
set "TAG="
for /f "usebackq tokens=1,2 delims=." %%a in ("VERSION") do set "TAG=%%a.%%b"
if not defined TAG goto version
set "IMAGE=neodarwin/cp5labstudio:%TAG%"
docker image inspect %IMAGE% >nul 2>nul
if not errorlevel 1 goto lance
echo Telechargement de %IMAGE%...
docker pull %IMAGE%
if errorlevel 1 goto image
:lance
docker compose up -d e4
if errorlevel 1 goto erreur
echo Attente de l'espace E4...
for /L %%I in (1,1,30) do (
  curl.exe -fsS --noproxy "*" --max-time 2 http://127.0.0.1:8087/health >nul 2>nul
  if not errorlevel 1 goto ouvre
  timeout /t 1 /nobreak >nul
)
goto erreur
:ouvre
start "" "http://localhost:8087/"
echo Espace E4 : http://localhost:8087
echo Arret : docker compose stop e4
exit /b 0
:absent
echo Ouvrez Docker Desktop en mode conteneurs Linux et attendez son demarrage.
goto fin
:image
echo Telechargement impossible de %IMAGE%. Chargez le TAR de la page Releases (docker load -i ...).
goto fin
:version
echo Fichier VERSION introuvable. Lancez ce script depuis le dossier CP5LabStudio.
goto fin
:erreur
echo Echec du lancement. Verifiez que le port 8087 est libre.
docker compose logs --tail 10 e4
:fin
pause
exit /b 1
