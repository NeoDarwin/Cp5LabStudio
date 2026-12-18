@echo off
rem Lance l'espace E4 AVEC l'IA en ligne Mistral (compose.cloud.yaml : autorisation de l'enseignant, cle en secret Docker).
rem   Lancer-E4-Cloud.cmd          IA en ligne seule (pas de carte graphique necessaire)
rem   Lancer-E4-Cloud.cmd local    IA locale (Ollama, carte NVIDIA) + IA en ligne
rem L'eleve choisit l'IA en ligne question par question ; aucune bascule automatique. Voir docs\e4\IA-EN-LIGNE.md.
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
if not exist "secrets\mistral_cle.txt" goto cle
set "CF=-f compose.yaml -f compose.cloud.yaml"
if /i "%~1"=="local" (
  docker compose %CF% --profile local up -d e4 ollama llm
) else (
  docker compose %CF% --profile cloud up -d e4 llm
)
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
echo Consommation : http://localhost:8087/#consommation
echo Arret : docker compose %CF% --profile local --profile cloud stop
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
docker compose %CF% --profile cloud logs --tail 10 e4 llm
goto fin
:cle
echo Cle API absente : creez secrets\mistral_cle.txt contenant uniquement la cle Mistral (voir docs\e4\IA-EN-LIGNE.md).
:fin
pause
exit /b 1
