param([switch]$EssayEdition)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$dist = Join-Path $root 'dist'
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$nsis = Join-Path ${env:ProgramFiles(x86)} 'NSIS\makensis.exe'
$product = if ($EssayEdition) { 'TrueDraft' } else { 'CollegeAtlas' }
$profile = if ($EssayEdition) { 'TrueDraft Essays' } else { 'TrueDraft' }
$folder = if ($EssayEdition) { 'TrueDraft Writing' } else { 'CollegeAtlas' }
$legacy = if ($EssayEdition) { 'TrueDraft-Essays' } else { 'TrueDraft' }
$icon = if ($EssayEdition) { 'essay-icon.ico' } else { 'atlas-icon.ico' }
$iconPath = Join-Path $PSScriptRoot $icon
$launcherSource = Join-Path $dist 'ProductLauncher.cs'
(Get-Content (Join-Path $PSScriptRoot 'Launcher.cs') -Raw).Replace('%LOCALAPPDATA%\\TrueDraft', "%LOCALAPPDATA%\\$profile").Replace('"TrueDraft"', ('"' + $product + '"')).Replace('TrueDraft could not start', "$product could not start") | Set-Content $launcherSource -Encoding utf8
$launcher = Join-Path $dist "$product.exe"
$payload = Join-Path $dist 'desktop-payload'
$installer = Join-Path $PSScriptRoot 'installer.nsi'

& $csc /nologo /target:winexe /r:System.Windows.Forms.dll "/out:$launcher" "/win32icon:$iconPath" $launcherSource
if ($LASTEXITCODE -ne 0) { throw 'Windows launcher compilation failed.' }
& $nsis "/DPAYLOAD=$payload" "/DDIST=$dist" "/DPRODUCT=$product" "/DINSTALL_FOLDER=$folder" "/DMENU_FOLDER=$folder" "/DLEGACY_EXECUTABLE=$legacy" "/DPRODUCT_ICON=$iconPath" $installer
if ($LASTEXITCODE -ne 0) { throw 'Windows installer compilation failed.' }
