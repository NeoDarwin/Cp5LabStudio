@echo off
rem Import des annales E4 officielles (eduscol STI) dans le volume Docker cp5-ressources.
rem Usage : Importer-Annales.cmd [telecharger [--corriges] [--sujets ID ...] | verifier | importer DOSSIER]
setlocal
cd /d "%~dp0"
set "PY=mirror.gcr.io/library/python:3.13-slim"
rem Test de Docker sans findstr (findstr est peu fiable avec la page de code 65001 et les fins de ligne LF).
set "OST="
for /f "delims=" %%o in ('docker info --format "{{.OSType}}" 2^>nul') do set "OST=%%o"
if /i not "%OST%"=="linux" goto absent
chcp 65001 >nul
docker volume create cp5-ressources >nul
if errorlevel 1 goto erreur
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
if "%~2"=="" goto sansdossier
docker run --rm -v cp5-ressources:/data -v "%~f2:/source:ro" -v "%CD%\outils:/app/outils:ro" -v "%CD%\resources\metadata:/app/resources/metadata:ro" %PY% python -B /app/outils/e4_import.py importer /source --dest /data
exit /b %errorlevel%
:sansdossier
echo Indiquez le dossier contenant les fichiers telecharges.
exit /b 1
:absent
if "%OST%"=="" (echo Docker ne repond pas : demarrez Docker Desktop, attendez qu'il soit pret, puis relancez.) else (echo Docker Desktop est en conteneurs %OST% : basculez en conteneurs Linux, puis relancez.)
exit /b 1
:erreur
echo Le volume Docker cp5-ressources n'a pas pu etre cree.
exit /b 1
