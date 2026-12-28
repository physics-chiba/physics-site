# build + headless screenshot (scratchpad版)
param([string]$name='shot',[int]$w=1300,[int]$h=1700,[string]$preset='')
$root=$PSScriptRoot
& (Join-Path $root 'build.ps1') | Out-Null
$edge="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$html=Join-Path $root 'circuit-water-model-3d.html'
$dir=Split-Path $root -Parent   # scratchpad
$shot=Join-Path $dir ($name+'.png')
if(Test-Path $shot){Remove-Item $shot -Force}
$uri=([System.Uri]$html).AbsoluteUri
if($preset){ $uri=$uri+'#preset='+$preset }
& $edge --headless --disable-gpu --no-sandbox --hide-scrollbars --window-size=$w,$h --screenshot="$shot" $uri 2>$null | Out-Null
Start-Sleep -Milliseconds 1300
if(Test-Path $shot){"OK $shot "+[math]::Round((Get-Item $shot).Length/1KB)+"KB"}else{"FAILED"}
