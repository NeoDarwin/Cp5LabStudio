@echo off
rem Import des annales E4 officielles (eduscol STI) dans le volume Docker cp5-ressources.
rem Usage : Importer-Annales.cmd [telecharger [--corriges] [--sujets ID ...] | verifier | importer DOSSIER]
rem Image Python utilisee, dans l'ordre : variable CP5_PYTHON_IMAGE si elle est definie, image CP5LabStudio
rem deja chargee sur le poste (elle contient Python), python:3.13-slim (Docker Hub), puis le miroir mirror.gcr.io.
setlocal
cd /d "%~dp0"
rem Test de Docker sans findstr (findstr est peu fiable avec la page de code 65001 et les fins de ligne LF).
set "OST="
for /f "delims=" %%o in ('docker info --format "{{.OSType}}" 2^>nul') do set "OST=%%o"
if /i not "%OST%"=="linux" goto absent
set "TAG="
for /f "usebackq tokens=1,2 delims=." %%a in ("VERSION") do set "TAG=%%a.%%b"
set "PY="
if defined CP5_PYTHON_IMAGE (set "PY=%CP5_PYTHON_IMAGE%" & goto image)
for %%i in (neodarwin/cp5labstudio:%TAG% ghcr.io/neodarwin/cp5labstudio:%TAG% python:3.13-slim mirror.gcr.io/library/python:3.13-slim) do (
  if not defined PY docker image inspect %%i >nul 2>nul && set "PY=%%i"
)
if defined PY goto image
for %%i in (python:3.13-slim mirror.gcr.io/library/python:3.13-slim neodarwin/cp5labstudio:%TAG%) do (
  if not defined PY (
    echo Telechargement de l'image %%i...
    docker pull -q %%i >nul 2>nul && set "PY=%%i"
  )
)
if not defined PY goto sansimage
:image
echo Image Python : %PY%
chcp 65001 >nul
docker volume create cp5-ressources >nul
if errorlevel 1 goto erreur
set "RUN=docker run --rm --user 0 --entrypoint python3 -v cp5-ressources:/data -v "%CD%\outils:/e4/outils:ro" -v "%CD%\resources\metadata:/e4/resources/metadata:ro""
set "ACTION=%~1"
if "%ACTION%"=="" set "ACTION=telecharger"
if /i "%ACTION%"=="importer" goto importer
if not "%~1"=="" shift
set "ARGS="
:args
if "%~1"=="" goto run
set "ARGS=%ARGS% %1"
shift
goto args
:run
%RUN% %PY% -B /e4/outils/e4_import.py %ACTION% --dest /data%ARGS%
exit /b %errorlevel%
:importer
if "%~2"=="" goto sansdossier
%RUN% -v "%~f2:/source:ro" %PY% -B /e4/outils/e4_import.py importer /source --dest /data
exit /b %errorlevel%
:sansdossier
echo Indiquez le dossier contenant les fichiers telecharges.
exit /b 1
:absent
if "%OST%"=="" (echo Docker ne repond pas : demarrez Docker Desktop, attendez qu'il soit pret, puis relancez.) else (echo Docker Desktop est en conteneurs %OST% : basculez en conteneurs Linux, puis relancez.)
exit /b 1
:sansimage
echo Aucune image Python disponible. Chargez l'image CP5LabStudio (Lancer-CP5Lab.cmd ou docker load -i cp5labstudio-%TAG%-amd64.tar)
echo ou indiquez une image accessible : set CP5_PYTHON_IMAGE=nom_de_l_image puis relancez.
exit /b 1
:erreur
echo Le volume Docker cp5-ressources n'a pas pu etre cree.
exit /b 1
