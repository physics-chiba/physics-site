# 3D 試作（2026-12-22、Cowork で作成）

題材：斜面（θ=15°、長さ 3 m）を、転がる球とすべる箱（摩擦なし）が並んで下りる。
球 a=(5/7)g sinθ、箱 a=g sinθ。下端に着く時刻は箱 1.50 s、球 1.77 s（どちらの版も計算値と一致）。
pythagorean-device の本番は、この 2 つの作り方を土台にする。題材（転がる球）は本番では使わない。

## ブラウザ 3D 版
- `rolling-ball-3d.html`：できあがり。1 枚の HTML、外部への通信なし（約 590 KB）。
- `main.js`：本体。three.js 0.188.0 と OrbitControls を import している。
- `page.html`：HTML のひな形。`/*__BUNDLE__*/` の所に、まとめた JS を入れる。
- 作り方：
  ```
  npm i three@0.188.0 esbuild
  npx esbuild main.js --bundle --minify --format=iife --target=es2020 --outfile=bundle.js
  ```
  bundle.js の中の `</script` を `<\/script` に置きかえてから、page.html の `/*__BUNDLE__*/` と入れかえる。
- 工夫したところ
  - 描くのは、動いているときと視点を動かしたときだけ（requestRender）。止まっているときは CPU をほとんど使わない。
  - 球の模様は、シェーダーの中で物体の座標（x*y の符号）から塗っている（onBeforeCompile）。回転がよく見える。
  - ラベルは HTML の div。3D の位置を画面の座標に直して重ねている。
  - `window.__sim` から状態を読める（テスト用）。

## Blender 版
- `rolling-ball-blender.mp4`：できあがり（960×540、30 fps、7.4 s）。
- `scene.py`：Blender の Python で場面を作り、1 コマずつ描く。
  - 動きは式で計算して、毎コマ位置と回転を直接置く（Blender の物理エンジンは使わない）。
  - 各コマで、球と箱の画面上の位置を `meta.json` に書き出す（文字を重ねるため）。
  - Cycles・CPU・16 サンプル・ノイズ除去で 1 コマ約 11 秒（クラウドの CPU 2 コア）。
  - 同じ時刻のコマは描かずに写す。描き終えたコマは描き直さない（続きから描ける）。
  - 実行：`blender -b -P scene.py -- <出力フォルダ>`（クラウドでは pip の bpy 5.3.1 を使った）
- `overlay.py`：描いたコマに、t・下端に着いた時刻・ラベルを cairo で重ねる。
  - 必要なもの：cairocffi・Pillow。フォントは Noto Sans CJK JP を指定しているので、Windows では Yu Gothic などに変える。
  - 実行：`python overlay.py <コマのフォルダ> <出力フォルダ>` のあと、
    `ffmpeg -framerate 30 -i ov/o%04d.png -c:v libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart out.mp4`
- 反省点：引きのカットで斜面の上端が画面の外に切れた。スローのカットは、はじめカメラが球の高さを追っていなかった（直してある）。本番では、小さい画像で構図を決めてから本番の描画に進むこと。
