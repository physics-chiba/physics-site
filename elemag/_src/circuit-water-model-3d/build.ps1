# build.ps1 -- src/ を 1 枚の HTML に連結する（完全オフライン・外部依存なし）
# ※このファイルは必ず「UTF-8 BOM付き」で保存すること。
#   BOMなしだと Windows PowerShell 5.1 が日本語を Shift-JIS と誤読し、
#   コメント直後の行（KaTeX 読込・フッター読込）が巻き込まれて欠落する。
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$src  = Join-Path $root 'src'
$out  = Join-Path $root '..\..\circuit-water-model-3d.html'   # 公開している elemag/circuit-water-model-3d.html に直接書き出す（2026-12-15）

function ReadSrc($p) { [System.IO.File]::ReadAllText([System.IO.Path]::Combine($src, $p)) }

$head  = ReadSrc '00_head.html'
$katexCss = ReadSrc 'vendor/katex.inlined.css'
$style = $katexCss + "`n" + (ReadSrc '10_style.css') + "`n" + (ReadSrc '12_design.css')
# ヒーロー（ヒーロー見本_simple-harmonic-motion.html から）：CSS は </head> の直前、JS は </body> の直前（共通フッターの前）
$heroCss = ReadSrc '05_hero_css.html'
$heroJs  = ReadSrc '97_hero_js.html'
$body  = (ReadSrc '19_hero.html') + (ReadSrc '20_body.html')
$footer = ReadSrc '99_footer.html'

$vendorJs = @('vendor/katex.min.js','vendor/auto-render.min.js')
$jsFiles = @(
  '30_circuit.js','40_grid.js','44_shared.js','45_draw2d.js','50_draw3d.js',
  '60_graph.js','70_ui.js','75_presets.js','80_quiz.js','84_sitenav.js','85_design.js','95_mizu_img.js','90_boot.js'
)
$js = (($vendorJs + $jsFiles) | ForEach-Object { "/* ===== $_ ===== */`n" + (ReadSrc $_) + "`n;" }) -join "`n"

$html = @"
<!DOCTYPE html>
<html lang="ja">
<head>
$head
<style>
$style
</style>
$heroCss
</head>
<body>
$body
<script>
$js
</script>
$heroJs
$footer
</body>
</html>
"@

# 完全性チェック：フッター（アクセス計測・スタート発光）と KaTeX が入っていること。
# 欠けていたら（＝どれかの読込が空）ビルドを失敗させ、壊れた HTML を出さない。
$need = @('physics-chiba.goatcounter.com','sg-glow','KaTeX_Main','renderMathInElement','id="hero-css"','id="hero-js"','id="hero"','buildSiteDrawer')
foreach ($m in $need) {
  if ($html.IndexOf($m) -lt 0) {
    throw "ビルド不良：'$m' が見つかりません。src の読込に失敗しています。build.ps1 を UTF-8(BOM付き) で保存しているか確認してください。"
  }
}

Set-Content -Path $out -Value $html -Encoding utf8
$kb = [math]::Round((Get-Item $out).Length / 1KB)
Write-Output "built: $out ($kb KB)"