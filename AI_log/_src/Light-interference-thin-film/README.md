# AI レポートの元ソース（Light-interference-thin-film_AI-collaboration.html）

公開している `../../Light-interference-thin-film_AI-collaboration.html` は、このフォルダの中身から作ります。
できあがりの HTML を直接さわらないでください（次に作り直したときに消えます）。

| ファイル | 中身 |
| --- | --- |
| `report_src2.html` | レポート本体。図のところは `{{fig1}}`〜`{{fig9}}` |
| `figs.json` | 図 9 枚（JPEG の base64）。2026-09-03 版のレポートに入っていた図をそのまま取り出したもの |
| `build_rep.js` | `{{figN}}` を図に置きかえて 1 枚の HTML を書き出す |

作り直す手順：`node build_rep.js`（このフォルダで）

- 2026-12-03：`thermo-dynamics_AI-collaboration.html` と同じ形（書式・表紙の「作成日／使った AI …」の表・添付資料の枠・共通フッター）に作り直した。
  文の中身は 2026-08-14 の初版（2026-09-03 に保存した版）をもとに、版ごとの変わり方（10 章）・AI の側から見た記録（11 章）・確かめの表（9 章）を足した。
- 書式（CSS）と共通フッターは thermo-dynamics と同じ。ただし、スマホ幅（820 px 以下）で表紙の表（`.meta`）を 1 列にする指定だけ足してある（thermo-dynamics には入れていない）。
  `@media screen and (max-width:820px)` の `screen and` を消さないこと（消すと印刷にも効いてしまう）。
- `</body>` の直前の公開用の共通フッター（GoatCounter ＋ sg-glow）は一字も変えない。`build_rep.js` が確かめる。
- 図はすべて制作中に撮ったページの画面。教科書・他のサイトの図は載せていない。
- 表紙の「先生が書いた文の量」「やり取りした回数」は、記録が残っていないので書いていない。
