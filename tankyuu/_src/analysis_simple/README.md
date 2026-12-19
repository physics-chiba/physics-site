# analysis_simple（多機能統計分析ツール）のソース

## 何から何を作るか
- `src/analysis_simple.html`：ページの本体（千葉さんが作ったもの）。グラフの部品と Excel の部品を読む所は `<!--@INLINE vendor/○○-->` の印にしてある。
- `vendor/chart.umd.min.js`：Chart.js v4.6.3（グラフ。MIT ライセンス。`vendor/LICENSE_chartjs.md`）
- `vendor/xlsx.full.min.js`：SheetJS xlsx 0.18.5（Excel・CSV の読み書き。Apache-2.0。`vendor/LICENSE_sheetjs.txt`）
- `build.js` を動かすと、印の所に部品の中身を入れて、`tankyuu/analysis_simple.html`（公開する 1 枚）を作る。

## 作り直す手順
1. ページの中身を直すときは `src/analysis_simple.html` を直す（公開している `tankyuu/analysis_simple.html` を直接直さない）。
2. このフォルダで `node build.js`。
3. 確かめる：ネットを切った状態でページのエラー 0・外への読みこみ 0、3 つのモードでグラフが出る、Excel の書き出しができる、幅 320〜1440px で横スクロールなし。

## 気をつけること
- 部品の版を上げるときは、vendor/ のファイルとライセンスの写しを一緒に差しかえ、この README の版の数字も直す。
- 部品の中に `</script` があると build.js が止まる（ページがこわれるため）。
