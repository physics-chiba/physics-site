# AI レポートの元ソース（thermo-dynamics_AI-collaboration.html）

公開している `../../thermo-dynamics_AI-collaboration.html` は、このフォルダの中身から作ります。
できあがりの HTML を直接さわらないでください（次に作り直したときに消えます）。

| ファイル | 中身 |
| --- | --- |
| `report_src2.html` | レポート本体。図のところは `{{fig1}}`〜`{{fig26}}`（6・17 は欠番。fig27 は使っていない予備） |
| `figs.json` | 図 25 枚（JPEG の base64） |
| `build_rep.js` | `{{figN}}` を図に置きかえて 1 枚の HTML を書き出す |

作り直す手順：`node build_rep.js`（このフォルダで）

- 書式（CSS）と共通フッターは `inertia-force_AI-collaboration.html` と同じ。
  `@media screen and (max-width:820px)` の `screen and` を消さないこと（消すと印刷にも効いてしまう）。
- `</body>` の直前の公開用の共通フッター（GoatCounter ＋ sg-glow）は一字も変えない。`build_rep.js` が確かめる。
- 図はページの版（outputs の thermo-dynamics_r1〜r26.html）から撮り直したものと、先生が送った赤丸の画像。
  教科書・入試問題・他のサイト・製品の写真は載せていない。
