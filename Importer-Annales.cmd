@echo off
rem Import des annales E4 officielles (éduscol STI) dans le volume Docker cp5-ressources.
rem Usage : Importer-Annales.cmd [telecharger [--corriges] [--sujets ID ...] | verifier | importer DOSSIER]
setlocal
chcp 65001 >nul
cd /d "%~dp0"
set "PY=mirror.gcr.io/library/python:3.13-slim"
docker info --format "{{.OSType}}" 2>nul | findstr /x /i "linux" >nul
if errorlevel 1 (echo Docker Desktop n'est pas demarre en mode conteneurs Linux.& exit /b 1)
docker volume create cp5-ressources >nul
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
docker run --rm -v cp5-ressources:/data -v "%CD%\outils:/app/outils:ro" -v "%CD%\resources\metadata:/app/resources/metadata:ro" %PY% python -B /app/outils/e4_import.py %ACTION% --dest /data%ARGS%
exit /b %errorlevel%
:importer
if "%~2"=="" (echo Indiquez le dossier contenant les fichiers telecharges.& exit /b 1)
docker run --rm -v cp5-ressources:/data -v "%~f2:/source:ro" -v "%CD%\outils:/app/outils:ro" -v "%CD%\resources\metadata:/app/resources/metadata:ro" %PY% python -B /app/outils/e4_import.py importer /source --dest /data
exit /b %errorlevel%
