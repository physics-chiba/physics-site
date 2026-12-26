# AI レポートの元ソース（pythagorean-device_AI-collaboration.html）

公開する `../../pythagorean-device_AI-collaboration.html` は、このフォルダの中身から作ります。できあがりの HTML を直接さわらないでください（次に作り直したときに消えます）。

| ファイル | 中身 |
| --- | --- |
| `report_src2.html` | レポート本体。図のところは `{{cover}}`・`{{gen1}}` など |
| `figs.json` | 図 41 枚（JPEG の base64） |
| `build_rep.js` | `{{名前}}` を図に置きかえて 1 枚の HTML を書き出す |

作り直す手順：`node build_rep.js`（このフォルダで）

- 書式（CSS）と共通フッターは `thermo-dynamics_AI-collaboration.html` と同じ。このレポートだけの CSS は、2 つ目の `<style>` にある（前後を見くらべる `.cmp`、5 章のカメラの実験、17 章の「写す」）。
- 印刷（A4 20 ページ）では、見くらべる図は左右に並び、14 章の答えは開いた形で出る。
- 共通フッターは一字も変えない。
- 載せていないもの：参考にした他人の動画、しくみの一覧の画像（他人の作品）。
