param([string]$Editeur = "C:\Program Files\Unity\Hub\Editor\6000.3.2f1\Editor\Unity.exe")
$ErrorActionPreference = 'Stop'
if (!(Test-Path -LiteralPath $Editeur)) { throw "Unity absent. Indiquer le chemin de Unity.exe avec -Editeur." }
$project = Join-Path $PSScriptRoot 'Unity'
$log = Join-Path $PSScriptRoot 'Build-Windows.log'
$exe = Join-Path $PSScriptRoot 'Builds\Windows\CP5LabStudio.exe'
$arguments = "-batchmode -quit -projectPath `"$project`" -buildTarget Win64 -executeMethod StudioBuild.Windows -logFile `"$log`""
$proc = Start-Process -FilePath $Editeur -ArgumentList $arguments -PassThru -Wait
if ($proc.ExitCode -ne 0 -or !(Test-Path -LiteralPath $exe)) { throw "Echec Unity. Voir $log" }
Write-Host $exe
