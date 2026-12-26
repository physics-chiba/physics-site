# 万有引力・ケプラーの法則と天体物理学のソース

`mechanics/celestial-mechanics.html` を作る。元は `mechanics/Claude outputs/celestial-mechanics_src.zip`（移し終えたので、zip は使わない）。

## 作り直す手順（このフォルダで）
- 本番：`node build.js` → `mechanics/celestial-mechanics.html`
- 公開中の HTML と一致するかを確かめるだけ：`node build.js --check`
- 下書き：`node build.js --draft` → `mechanics/Claude outputs/celestial-mechanics.html`

## 部品（src/）
| ファイル | 中身 |
|---|---|
| `30_physics.js` | 計算だけ（`TEST.check()` で検算） |
| `40_draw.js` | 描画の道具。`label()`（字。重なると少しずらす）、`labK()`（スマホで字を大きくする割合） |
| `45_defs.js` | 章の定義 `MODES`（`short` はスマホのタブの短い名前）、力・速度の矢印 |
| `50_mode1.js`〜`75_mode4.js` | 節ごとの図・説明・式（`DEFS['m1-2']` など） |
| `80_ui.js` | 状態・再生・スライドバー・アドレス・「すべて最初の設定に戻す」 |
| `84_sitenav.js`・`85_design.js`・`86_secpin.js` | ページ一覧・ヒーロー・左上に残る番号 |
| `10_style.css`・`12_design.css`・`14_cm.css` | 14 がいちばん後で勝つ。見た目の直しは 14 に足す |
| `99_footer.html` | 共通フッター。一字も変えない |
| `assets/` | 入試問題の問題文・解答（`sheets/`）と写真。`assets_orig/` は元の画像 |

`doc_design.md`・`doc_layout.md` は前の設計メモ（2026-10 まで）。食いちがうときは HANDOFF.md と CLAUDE.md を優先する。

## 画面の番号とアドレス（配布済み。変えない）
1-0＝m1-1、1-1＝m1-2、1-2＝m1-3、1-3＝m1-4、1-4＝m1-5、補足（地動説）＝m1-6／2-1＝m2-2、2-2＝m2-3、2-3＝m2-4、補足（ケプラー則の本質）＝m2-1、
補足（面積速度）＝m4-2、補足（多重回転）＝m4-5／3-1〜3-3＝m3-1〜m3-3／4-1＝m4-3、4-2＝m2-5、4-3＝m4-4

## テスト（Python の Playwright。先に `--draft`。学校の PC では同時に 2 本まで）
- `python test/run_test.py 1 "<HTML>"`・`… 2 "<HTML>"`：計算・計算結果・ボタン・アドレス・グラフ。結果は `Claude outputs/cm-test/result_*.json`。2 回が一致すること
- `python test/pages.py "<HTML>" 320x700,1440x900`：着地・横スクロール（箱の中も）・エラー・外への読みこみ。後ろに `play`（続けて `m1,m2`）を付けると、再生の動作と CPU も
- `python test/labels.py "<HTML>" 390 "<画像の出力先>" m1,m2`：図の字の重なりと切れ。値の最小・最大 × 6 時刻
- `python test/ticks.py "<HTML>" "<画像の出力先>"`：グラフの目盛りの数字と位置、時刻の単位
- `python test/minus.py "<HTML>" "<画像の出力先>" 1280x1,390x1 m2-2,m2-3,m3-2`：負の数のマイナスが、実際の画面で見えるか（幅x拡大）。負の数が出るのはこの 3 節だけ
- `python test/same.py <前の HTML> <今の HTML> m1,m2`：図・文字・計算結果を前の版とくらべる
- `smoke.py`・`shots.py`・`scan.py` は前の作り（`dist/`）のもの。今は使わない

## 気をつけること
- **力の矢印の長さは、力に比例させればよいわけではない**（千葉さん 2026-12-26）。①力が強いほど長い ②はたらいている間は消えない
  ③作用・反作用は同じ長さ ④比例でない図は、図のすぐ下にことわりを出す（`cvnote`）。
- 図の中の字を足したら、必ず `labels.py` を 1440 と 390 で走らせる。
- ホイールでの拡大縮小・自動再生は付けない。
