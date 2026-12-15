# motion-analysis.html の元ソース

公開している `../../motion-analysis.html` は、**このフォルダの中身から作ります。**
できあがりの HTML を直接さわらないでください（次に作り直したときに消えます）。

| ファイル | 中身 |
| --- | --- |
| `src/template.html` | 全体の骨組み。`@@ファイル名@@` のところに下の各ファイルが入る |
| `src/00_head.html` 〜 `src/90_boot.js` | 見た目（CSS）・画面（HTML）・計算・動画・トラッキング・グラフ・出力・操作・起動 |
| `src/99_footer.html` | 公開用の共通フッター（GoatCounter ＋ スタートの発光）。skill physics-sim-page §5 のまま |
| `build.js` | 1 枚の HTML にまとめる（共通フッターが無いと止まる） |
| `test/run_test.js` | 自動テスト（Playwright）。`test/proj.webm` などの小さな動画を使う |

## 作り直す手順

```
node build.js            # → ../../motion-analysis.html（公開用）と ./motion-analysis.html（テスト用）
node test/run_test.js    # 全部 OK になること（2 回続けて）
```

## 要る道具

- Node.js と Playwright（`npm install playwright` → `npx playwright install chromium`）。
  学校の PC では `GitHub` フォルダの直下に入れてある（リポジトリには入らない）。
- Excel のテストに Python と openpyxl（無いときは、その項目を飛ばして知らせる）。
- 使い方プリントを作り直すときは docx（npm）・Pillow・LibreOffice・ffmpeg。

## そのほかのフォルダ

| フォルダ | 中身 |
| --- | --- |
| `guide/` | 生徒用の使い方プリント（完成した Word・PDF と、作る道具）。作業中の写真・図は `experiment/Claude outputs/guide/` に出る |
| `kadai/` | 課題ページと課題ファイルの道具。課題ファイルは千葉さんが頼んだときだけ作り直す |

プリントの作り直しの順：`test/guide_shots.js` → `guide_shots_hand.js` → `guide_shots_more.js` → `guide/annot.py` → `guide/svg2png.js` → `guide/make_guide.js`
（`test/cart_real.webm` が無いので、先に作り直しが要る。）
