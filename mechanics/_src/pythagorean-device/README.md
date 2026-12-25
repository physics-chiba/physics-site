# pythagorean-device のソース

`mechanics/pythagorean-device.html`（ピタゴラ装置で学ぶ力学的エネルギー）を作るソース。Cowork で作る。Claude Code では直さない。

## 作り直す手順
- 文字・見た目・計算を直したとき：`node build.js`（`../../pythagorean-device.html` に書き出す。npm は不要）
- 3D の部分（`scene/scene3d.js`）を直したとき：`npm i` → `npm run bundle` → `node build.js`

## 部品
| ファイル | 中身 |
|---|---|
| `src/30_physics.js` | 装置の形と運動の計算。Node でも動く（Blender 用の軌道もここから書き出す）。モード 1 の急な丘は `C.hill` |
| `scene/scene3d.js` → `src/scene.bundle.js` | three.js 0.188.0 の 3D。計算はしない。bundle は自動で作るので直接直さない |
| `src/32_physics2.js` | モード 2 の装置と計算（振り子・小球 3 つ・棒・ばね。衝突・離脱・落下の瞬間を求める） |
| `src/34_camera.js` | 小球を追うカメラ。ページと Blender の両方が使う。出発から、宙返り・丘を出るまでは一定の速さで流す |
| `src/36_study.js` | 「それぞれの物理について勉強する」の表。index.html の名前やアドレスが変わったら直す |
| `src/38_hand.js` | 物体を放す手の形（ページの 3D 用）。`blender/hand_web.py` が作るので直接直さない |
| `src/40_ebar.js` | エネルギーの縦バー（mechanical-energy の energyBar の写し。棒の K を足した） |
| `src/42_vec.js` | 図に重ねる力と速度の矢印 |
| `src/45_graph.js` | K・U・E を重ねた図（mechanical-energy と同じ色・操作） |
| `src/50_sim.js` | 3 つのシミュレーション共通のしくみ（再生・視点・拡大縮小・図の中の文字） |
| `src/52_modes.js` | ①-1・①-2・②-1 の値の範囲・式の行・結果の文・吹き出し |
| `src/81_chapter2.js` | ② 章の文章と右の説明 |
| `src/80_page.js` | ヒーロー・章・節の文章・右の説明。先頭の `VIDEO` の `ready`（モード 1）・`ready2`（モード 2）を `true` にすると、静止画が動画になる。`pov` を `true` なので「小球の視点の場合」のボタンが出る（`mode1_pov.mp4`・`mode2_pov.mp4`） |
| `src/15_page.css` | このページの CSS（前半は thermal-energy の写し） |
| `src/poster_mode1.b64.txt`・`poster_mode2.b64.txt`・`poster_mode1_pov.b64.txt`・`poster_mode2_pov.b64.txt` | 動画の再生前に出す静止画（動画のコマの jpg を base64 の文字にしたもの） |
| `src/site.css`・`katex.*`・`84`〜`86`・`99_footer.html` | サイト共通（thermal-energy のソースから）。フッターは一字も変えない |

## Blender（動画用）
- `blender/export.js`：`node blender/export.js <1|2> <fps> <出力.json> [pov]`。`pov` を付けると、小球の後ろから追う動画用（0.5 倍の速さ）。`30_physics.js`・`32_physics2.js` の計算をそのまま使い、小球などの位置を 1 コマずつ書き出す。時間割（再生の速さ）もここ。
- `blender/scene.py`：`python scene.py <json> <出力フォルダ> --engine CYCLES --samples 8 --size 1280x720 --limit 540`。JSON のとおりに置いて描くだけ。描いたコマは飛ばすので、同じ命令をくり返せば続きから描ける。小球の画面の位置は `pos.json` に出る（縦バーなどを後で重ねるため）。
- `blender/hand.py`：はじめに物体を放す手の形（つまむ 0 〜 開く 1）。`scene.py` が使う（numpy・scipy・scikit-image が要る）。手の動きは `scene.py` の `handpose`。手を出さないときは `--nohand`。
- `blender/hand_web.py`：手の形を直したら `python blender/hand_web.py src/38_hand.js` で、ページの 3D 用も作り直す。
- `blender/overlay.py`：`python overlay.py <1|2> <描いたコマのフォルダ> <json> <ページの html> <出力フォルダ>`。速度の矢印と、1 行の帯（場面の名前・式・横に倒したエネルギーのバー）の透明な絵を作る。帯は画面の下。小球の後ろから追う動画では上。ffmpeg の overlay で重ねて mp4 にする。
- `blender/label.py`：`python label.py <速さ> <出力.png>`。動画の右下に入れる「0.5倍速で再生」の透明な絵（1280×720）。ffmpeg の `overlay` で全部のコマに重ねる。
- 必要なもの：Python 3.13 の仮想環境に `pip install bpy`（5.3.1 で確認）。

## テスト
`node test/physics.js`（モード 1、937 件）、`node test/physics2.js`（モード 2、477 件）、`node test/camera.js`（カメラが止まっているか、117 件）、`python3 test/sweep.py`（画面）、`python3 test/cpu.py`（待機中の CPU・実時間の再生）。
Python のテストは Cowork の作業場所（/home/claude/pd）の場所を書いてある。別の場所で使うときは `test/lib.py` などのパスを直す。

使っていないファイル：`src/50_m1.js`（中身は 50_sim.js・52_modes.js へ移した）と `src/poster_mode1.jpg`。消してよい。

## モード 4「おもしろ装置（ハイレベル）」（はじめはモード 3「自由」）
- `free/phys.js`・`free/race.js`：計算。`free/scene.js`：絵（three.js。`scene3d.js` から `SCENE3D.FREE` として一緒にまとめる）。`src/83_chapter4.js`：章の文章と、図の動かし方。
- 図は 9 つ見えるが、3D を描く場所は 1 つだけ（いま見えている図に写す）。部分ごとの短い図の時間・カメラは `F3_CLIPS`。
- 検査：`node free/check.mjs`。`free/page.html`・`free/build.sh` は、装置だけを見る試作のページ。
- `free/phys.js` で板の比や台の重さを変えたら、`83_chapter4.js` の `M4`（案 4 の最後の板の重さ）と、解説の数字も直す。
- 章のはじめの動画（文字は入れない）：`bash free/build.sh` → `python blender/free_export.py 1 24 f1b.json` → `python blender/free.py f1b.json <コマのフォルダ> --size 1280x720 --samples 8`（描いたコマは飛ばすので、続きから描ける）→ ffmpeg で `mode3.mp4`。Python は bpy の入ったもので。

## モード 3「２体運動と運動量保存」
- `free/duo.js`：九つの場面と、動く台（固定あり・なし）の計算と絵。`scene3d.js` から `SCENE3D.DUO` として一緒にまとめる。`src/82_chapter3.js`：カードの文章と動かし方。
- 元は `conservation-quiz-basic.html`・`cart-spring-arc.html`。元のページの数値を変えたら、`free/duo.js` の `PH`・`cart` も直す。検査：`node free/duo_check.mjs`。
