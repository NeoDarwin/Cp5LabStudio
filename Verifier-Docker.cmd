@echo off
setlocal
cd /d "%~dp0"
docker image inspect neodarwin/cp5labstudio:3.1 >nul 2>nul
if not errorlevel 1 goto test
docker load -i cp5labstudio-3.1-amd64.tar
if errorlevel 1 goto error
:test
set "NAME=cp5test31-%RANDOM%-%RANDOM%"
docker run --name %NAME% -d --pull=never --read-only --cap-drop=ALL --security-opt=no-new-privileges neodarwin/cp5labstudio:3.1
if errorlevel 1 goto error
docker exec %NAME% python3.13 -BS -c "import http.client,time;time.sleep(1);c=http.client.HTTPConnection('127.0.0.1',8080,timeout=5);c.request('GET','/health');assert c.getresponse().read()==b'CP5-3.1';c.request('GET','/api/session');assert c.getresponse().status==404;c.request('POST','/api','test');assert c.getresponse().status==405"
if errorlevel 1 goto fail
docker container inspect -f "{{len .Mounts}} {{.HostConfig.ReadonlyRootfs}}" %NAME% | findstr /x /l "0 true" >nul
if errorlevel 1 goto fail
docker rm -f %NAME% >nul
echo PASS - Serveur sans volume en lecture seule. Pas de collecte des reponses.
pause
exit /b 0
:fail
docker rm -f %NAME% >nul
:error
echo ECHEC - Verifiez Docker Desktop et le mode conteneurs Linux.
pause
exit /b 1
