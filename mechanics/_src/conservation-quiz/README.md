# 保存則クイズ（基本編・難関大受験編）のソース

`mechanics/conservation-quiz-basic.html`・`conservation-quiz-advanced.html` の 2 枚を、同じソースから作る。

## 作り直す手順
- 本番：`node build.js` → `mechanics/` の 2 枚に書き出す
- 公開中の HTML と一致するかを確かめるだけ：`node build.js --check`
- 下書き：`node build.js --draft` → `mechanics/Claude outputs/` に同じ名前で書き出す

## 部品（src/）
| ファイル | 中身 |
|---|---|
| `30_engine.js` | 描画の道具（Painter）と、アニメ・グラフの部品（Sim） |
| `basic/`・`advanced/` の `40_scenes.js`・`50_probs.js`・`52_probs2.js` | 場面の計算と図・問題文・答え・解説。`advanced/52_probs2.js` の後半は重心ミニ実験室 |
| `basic/`・`advanced/` の `60_info.js` | 題名・章の分け方・短い題・得点のときの言葉 |
| `advanced/58_adv.js` | 難関大受験編の ④章（重心の解説・ミニ実験室・リンク） |
| `78_quiz.js` | 解答・採点・得点・送信（しくみは直す前と同じ） |
| `80_page.js`・`85_design.js`・`86_secpin.js`・`84_sitenav.js` | ページの骨組み・見た目の動き・左上に残る番号・ページ一覧 |
| `10_style.css`・`14_hero.css` | 単振動のページのソースの写し。`12_quiz.css` がこのページだけの見た目 |
| `99_footer.html` | 共通フッター。一字も変えない |

## テスト（どちらも Python の Playwright。先に `--draft` で下書きを作る）
- `python test/compare.py "../../Claude outputs" basic`（または `advanced`）：直す前の版（コミット 7fb6dc1）と、問題文・答え・解説・計算・図のピクセル・採点・グラフの値が同じか
- `python test/page.py "../../Claude outputs" basic 390,1440`：エラー・外への読みこみ・横スクロール・着地・スタート・CPU。
  幅を全部書くと時間がかかるので、3 つくらいに分ける。`over` は図の中の文字の重なりの一覧（もとからあるものも出る。直す前より増えていないかを見る）

## 気をつけること
- アドレス `#q1`〜・`#advbox` は配布済み。変えない。
  基本編は 12/26 に問 9・10・17 を足して番号がずれたので、**問の番号とアドレスの番号がちがう**（`basic/60_info.js` の `QID`。例：問 11 は `#q9`、足した問は `#q8b`・`#q8c`・`#q14b`）。問を足すときも、前からある問のアドレスは変えない。
- 図の「せまい画面だけ」の描き方（図の幅 430px 未満。`P.fitW`）は、広い画面の描き方を変えない形で足してある（同じ大きさで描けば前の版と 1 ピクセルも違わない。
  カードの幅が変わったので、パソコンの画面では難関大 問 2・基本編 問 14 の図が前より 6〜8% 小さい）。広い画面の図を変えたら compare.py が落ちる。
- グラフの「合計」の線は、ずらさず本当の値の所に描く（千葉さん 2026-12-26）。
