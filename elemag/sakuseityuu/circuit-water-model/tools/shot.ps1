# tools/shot.ps1  ── ビルドしてヘッドレス Edge で全ページのスクショを撮る
# 使い方: powershell tools/shot.ps1 [出力名] [幅] [高さ]
param([string]$name = 'shot', [int]$w = 1300, [int]$h = 1800)
$root = Split-Path $PSScriptRoot -Parent
& (Join-Path $root 'build.ps1') | Out-Null
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$html = Join-Path $root 'circuit-water-model-3d.html'
$dir  = "C:\Users\atsus\AppData\Local\Temp\claude\C--Users-atsus-OneDrive--------Claude\1eab2e09-93aa-4b09-a2ce-a1ad403194c7\scratchpad"
$shot = Join-Path $dir ($name + '.png')
if (Test-Path $shot) { Remove-Item $shot -Force }
$uri = ([System.Uri]$html).AbsoluteUri
& $edge --headless --disable-gpu --no-sandbox --hide-scrollbars --window-size=$w,$h --screenshot="$shot" $uri 2>$null | Out-Null
Start-Sleep -Milliseconds 1200
if (Test-Path $shot) { Write-Output ("OK " + $shot + " " + [math]::Round((Get-Item $shot).Length/1KB) + "KB") } else { Write-Output 'FAILED' }
