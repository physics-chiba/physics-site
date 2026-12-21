# analysis_simple（統計分析ツール）のソース

## 何から何を作るか
- `src/00_head.html`・`src/10_page.css`・`src/20_body.html`・`src/50_app.js`：このページの部品
- `../_common/`：探究ページ共通の見た目・計算・図・共通フッター（`../_common/README.md`）
- `parts/xlsx_tpl.json`：「より勉強したい人に向けて」で配る Excel のひな形（3 つの分析ぶん、base64）。`tools/make_xlsx_templates.py`（Python 3 ＋ openpyxl）で作る。ひな形を変えるときだけ動かす
- `vendor/xlsx.full.min.js`：SheetJS xlsx 0.18.5（Excel・CSV の読み書き。Apache-2.0。`vendor/LICENSE_sheetjs.txt`）
- `build.js` を動かすと、これらを 1 枚にまとめて `tankyuu/analysis_simple.html`（公開する 1 枚）を作る

## 作り直す手順
1. 直すのは `src/` か `../_common/`（公開している `tankyuu/analysis_simple.html` を直接直さない）
2. このフォルダで `node build.js`
3. 確かめる（ネットを切った状態）：
   - ページのエラー 0、外への読みこみ 0
   - ①②③ のグラフと結果が出る
   - 貼りつけ・Enter・ドラッグして Delete・CSV と Excel の読みこみ・3 種類の保存
   - 「より勉強したい人に向けて」の Excel（LibreOffice などで開いて値を確かめる）と Python（動かして確かめる）
   - 幅 320〜1440px で横スクロールなし

## 気をつけること
- グラフは自前の canvas（`../_common/tk_plot.js`）。Chart.js は 2026-12-20 から使っていない。
- t 検定の p 値を変えたときは、scipy や表計算ソフトの T.TEST（2 標本・不等分散）とくらべる。
