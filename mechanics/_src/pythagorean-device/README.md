# pythagorean-device のソース

`mechanics/pythagorean-device.html`（ピタゴラ装置で学ぶ力学的エネルギー）を作るソース。Cowork で作る。Claude Code では直さない。

## 作り直す手順
- 文字・見た目・計算を直したとき：`node build.js`（`../../pythagorean-device.html` に書き出す。npm は不要）
- 3D の部分（`scene/scene3d.js`）を直したとき：`npm i` → `npm run bundle` → `node build.js`

## 部品
| ファイル | 中身 |
|---|---|
| `src/30_physics.js` | 装置の形と運動の計算。Node でも動く（Blender 用の軌道もここから書き出す） |
| `scene/scene3d.js` → `src/scene.bundle.js` | three.js 0.188.0 の 3D。計算はしない。bundle は自動で作るので直接直さない |
| `src/32_physics2.js` | モード 2 の装置と計算（振り子・小球 4 つ・棒・ばね。衝突・離脱・落下の瞬間を求める） |
| `src/34_camera.js` | 小球を追うカメラ。ページと Blender の両方が使う。振り子・宙返りのあいだは止める |
| `src/36_study.js` | 「それぞれの物理について勉強する」の表。index.html の名前やアドレスが変わったら直す |
| `src/40_ebar.js` | エネルギーの縦バー（mechanical-energy の energyBar の写し。棒の K を足した） |
| `src/42_vec.js` | 図に重ねる力と速度の矢印 |
| `src/45_graph.js` | K・U・E を重ねた図（mechanical-energy と同じ色・操作） |
| `src/50_sim.js` | 3 つのシミュレーション共通のしくみ（再生・視点・拡大縮小・図の中の文字） |
| `src/52_modes.js` | ①-1・①-2・②-1 の値の範囲・式の行・結果の文・吹き出し |
| `src/81_chapter2.js` | ② 章の文章と右の説明 |
| `src/80_page.js` | ヒーロー・章・節の文章・右の説明。先頭の `VIDEO` の `ready`（モード 1）・`ready2`（モード 2）を `true` にすると、静止画が動画になる |
| `src/15_page.css` | このページの CSS（前半は thermal-energy の写し） |
| `src/poster_mode1.b64.txt`・`poster_mode2.b64.txt` | 動画の再生前に出す静止画（動画のコマの jpg を base64 の文字にしたもの） |
| `src/site.css`・`katex.*`・`84`〜`86`・`99_footer.html` | サイト共通（thermal-energy のソースから）。フッターは一字も変えない |

## Blender（動画用）
- `blender/export.js`：`node blender/export.js <1|2> <fps> <出力.json>`。`30_physics.js`・`32_physics2.js` の計算をそのまま使い、小球などの位置を 1 コマずつ書き出す。時間割（再生の速さ）もここ。
- `blender/scene.py`：`python scene.py <json> <出力フォルダ> --engine CYCLES --samples 8 --size 1280x720 --limit 540`。JSON のとおりに置いて描くだけ。描いたコマは飛ばすので、同じ命令をくり返せば続きから描ける。小球の画面の位置は `pos.json` に出る（縦バーなどを後で重ねるため）。
- `blender/overlay.py`：`python overlay.py <1|2> <描いたコマのフォルダ> <json> <ページの html> <出力フォルダ>`。縦バー・速度の矢印・式の透明な絵を作る。ffmpeg の overlay で重ねて mp4 にする。
- 必要なもの：Python 3.13 の仮想環境に `pip install bpy`（5.3.1 で確認）。

## テスト
`node test/physics.js`（モード 1、756 件）、`node test/physics2.js`（モード 2、366 件）、`node test/camera.js`（カメラが止まっているか、84 件）、`python3 test/sweep.py`（画面）、`python3 test/cpu.py`（待機中の CPU・実時間の再生）。
Python のテストは Cowork の作業場所（/home/claude/pd）の場所を書いてある。別の場所で使うときは `test/lib.py` などのパスを直す。

使っていないファイル：`src/50_m1.js`（中身は 50_sim.js・52_modes.js へ移した）と `src/poster_mode1.jpg`。消してよい。
