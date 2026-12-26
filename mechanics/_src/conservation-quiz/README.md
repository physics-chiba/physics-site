# 保存則クイズ（基本編・難関大受験編）のソース

`mechanics/conservation-quiz-basic.html`・`conservation-quiz-advanced.html` の 2 枚を、同じソースから作る。

## 作り直す手順
- 試作（基本編の問 1 だけ）：`node build.js --proto` → `mechanics/Claude outputs/conservation-quiz-basic_shisaku.html`
- 本番：`node build.js`（★難関大受験編の `60_info.js`・`00_head.html`・`05_config.html` を作るまでは動かさない）

## 部品（src/）
| ファイル | 中身 |
|---|---|
| `30_engine.js` | 描画の道具（Painter）と、アニメ・グラフの部品（Sim） |
| `basic/`・`advanced/` の `40_scenes.js`・`50_probs.js`・`52_probs2.js` | 場面の計算と図・問題文・答え・解説（直す前のページのまま） |
| `basic/60_info.js` | 題名・章の分け方・短い題 |
| `78_quiz.js` | 解答・採点・得点・送信（しくみは直す前と同じ） |
| `80_page.js`・`85_design.js`・`86_secpin.js`・`84_sitenav.js` | ページの骨組み・見た目の動き・左上に残る番号・ページ一覧 |
| `10_style.css`・`14_hero.css` | 単振動のページのソースの写し。`12_quiz.css` がこのページだけの見た目 |
| `99_footer.html` | 共通フッター。一字も変えない |

## 気をつけること
- アドレス `#q1`〜・`#advbox` は配布済み。変えない。
