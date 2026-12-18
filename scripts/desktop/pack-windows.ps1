param([switch]$EssayEdition)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$dist = Join-Path $root 'dist'
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$nsis = Join-Path ${env:ProgramFiles(x86)} 'NSIS\makensis.exe'
$launcherSource = Join-Path $PSScriptRoot 'Launcher.cs'
$launcher = Join-Path $dist 'TrueDraft.exe'
$payload = Join-Path $dist 'desktop-payload'
$installer = Join-Path $PSScriptRoot 'installer.nsi'
$iconArg = @()

if ($EssayEdition) {
    $launcher = Join-Path $dist 'TrueDraft-Essays.exe'
    $essayLauncher = Join-Path $dist 'EssayLauncher.cs'
    (Get-Content $launcherSource -Raw).Replace('TrueDraft', 'TrueDraft Essays') | Set-Content $essayLauncher -Encoding utf8
    $launcherSource = $essayLauncher
    $essayInstaller = Join-Path $dist 'EssayInstaller.nsi'
    $nsi = (Get-Content $installer -Raw).Replace('TrueDraft', 'TrueDraft Essays').Replace('TrueDraft Essays.exe', 'TrueDraft-Essays.exe').Replace('TrueDraft Essays-Windows', 'TrueDraft-Essays-Windows')
    $nsi = $nsi.Replace('Unicode true', "Unicode true`nIcon `"$PSScriptRoot\essay-icon.ico`"")
    $nsi | Set-Content $essayInstaller -Encoding utf8
    $installer = $essayInstaller
    $iconArg = @("/win32icon:$PSScriptRoot\essay-icon.ico")
}

& $csc /nologo /target:winexe /r:System.Windows.Forms.dll "/out:$launcher" @iconArg $launcherSource
if ($LASTEXITCODE -ne 0) { throw 'Windows launcher compilation failed.' }
& $nsis "/DPAYLOAD=$payload" "/DDIST=$dist" $installer
if ($LASTEXITCODE -ne 0) { throw 'Windows installer compilation failed.' }
