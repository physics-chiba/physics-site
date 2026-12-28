# 電気回路３次元シミュレーション ― 開発引き継ぎメモ

高校物理（電磁気）用の教材ページ。**電位＝高さ、電流＝水の流れ**という「水流モデル」で、
回路を 3 次元の立体図（アイソメ）として見せ、生徒が自分で回路を組んで動かせるようにしたもの。
**単一 HTML・完全オフライン・GitHub Pages 公開**が前提。

- 公開 URL: `https://physics-chiba.github.io/physics-site/elemag/circuit-water-model-3d.html`
- 完成品: `circuit-water-model-3d.html`（約 1.5 MB。`src/` から `build.ps1` で生成）
- 3 つのモード（タブ）
  - ① 抵抗の直流回路（dc）
  - ② コンデンサー・コイルの直流回路（cl）
  - ③ 交流回路（ac）

---

## 0. ★最重要の注意（ここを外すと壊れる）★

1. **完成 HTML を直接編集しない。必ず `src/` を直して `build.ps1` で作り直す。**
   完成品に貼り足しても、次のビルドで消える。

2. **`build.ps1` は必ず「UTF-8 BOM 付き」で保存する。**
   BOM なしだと Windows PowerShell 5.1 が日本語を Shift-JIS と誤読し、
   日本語コメント行の文字化けが**直後の行を巻き込んでコメント化**する。
   実際に、KaTeX 読込・フッター読込・vendor 読込の行が消え、
   KaTeX とフッターが欠落した壊れHTML（約 880 KB）が出来てしまう事故があった。
   → 対策として `build.ps1` 末尾に**完全性チェック**を入れてある
   （`goatcounter` / `sg-glow` / `KaTeX_Main` / `renderMathInElement` が無ければビルドを失敗させる）。
   Cowork 側で `build.ps1` を編集する場合も BOM を維持すること。

3. **公開用フッターは `src/99_footer.html` としてビルドに含める。**（スキル physics-sim-page §5）
   中身は ①GoatCounter（アクセス計測）②▶スタートを光らせる仕組み（`sg-glow`）の 2 つ。
   **中身は書きかえない**（ページ側を合わせる）。これが抜けるとアクセス数が数えられなくなる。

4. **完全オフライン。CDN・外部画像・外部フォント禁止。**
   数式は KaTeX を base64 で埋め込み済み（`src/vendor/`）。図はすべて自前 JS で canvas 描画。
   フッターの GoatCounter だけは `https` で開いたときのみ動く（`file://` では何もしない）。

5. **プリセット（回路例）は共有 URL をデコードして正確に再現する。写真や画像から座標を推測しない。**
   （本アプリの「共有URLをコピー」で出る `#c=...` を貼ってもらい、下記 §5 の表で機械的に変換する。）

6. **OneDrive の「ファイル オンデマンド」に注意。** src が未展開プレースホルダーだと、
   ビルドが空読みして内容が落ちることがある。ビルド前に `attrib +P -U src\* /S` で展開しておくと安全
   （上記 2 の完全性チェックでも検知できる）。

---

## 1. ディレクトリ構成とビルド

```
circuit-water-model/
├ build.ps1                 ← src を 1 枚の HTML に連結（UTF-8 BOM 必須）
├ build.js                  ← 同じ連結順の Node 版（PowerShell が無い環境用。完全性チェックあり）
├ circuit-water-model-3d.html  ← 完成品（ビルド出力）
├ src/
│  ├ 00_head.html           ← <head> 内（charset, title など）
│  ├ 10_style.css           ← 全スタイル
│  ├ 20_body.html           ← <body> のマークアップ
│  ├ 30_circuit.js          ← 回路ソルバ（MNA）。純粋計算
│  ├ 40_grid.js             ← 格子・ノード抽出（Netlist）
│  ├ 44_shared.js           ← CFG（素子定義・定数・数値整形）
│  ├ 45_draw2d.js           ← 2D 回路図の描画
│  ├ 50_draw3d.js           ← 3D 立体図（水流モデル）の描画
│  ├ 60_graph.js            ← I-t / V-t グラフ・ベクトル図
│  ├ 70_ui.js               ← 状態 ST と DOM・イベント（最大・中心）
│  ├ 75_presets.js          ← プリセット（makers / GROUPS / EXPLAIN / GRID）
│  ├ 80_quiz.js             ← 練習問題
│  ├ 85_design.js           ← デザイン統一：スライドバーの塗り（--p）を値に合わせる
│  ├ 90_boot.js             ← 起動・MODES・検証用フック
│  ├ 95_mizu_img.js         ← 水流モデル図の画像（data URI, 約 0.5 MB）
│  ├ 99_footer.html         ← 公開用共通フッター（§5。書き換え禁止）
│  └ vendor/
│     ├ katex.inlined.css   ← KaTeX CSS（woff2 フォント base64 内蔵, 約 0.36 MB）
│     ├ katex.min.js
│     └ auto-render.min.js
└ test/
   ├ preset_check.html      ← 全プリセットが解ける/重複辺なしを一括チェック
   ├ cap_behavior.html
   └ short_check.html
```

**ビルド手順（PowerShell）:**
```powershell
cd "（このフォルダ）"
.\build.ps1        # → circuit-water-model-3d.html を生成
```

**連結順（build.ps1）:**
`<head>`＝00_head → `<style>`＝(katex.inlined.css + 10_style.css) → `<body>`＝20_body
→ `<script>`＝(vendor: katex.min, auto-render → app: 30,40,44,45,50,60,70,75,80,85,95,90) を 1 つの script に連結
→ `99_footer.html`（`</body>` 直前）。最後に完全性チェック。

> Cowork など別環境では PowerShell が無いこともある。その場合は `node build.js` を使う（2026-10-27 追加）。
> build.ps1 と同じ連結順・フッター込み・完全性チェックあり・出力は UTF-8（BOM 付き）。
> **src にファイルを足したら build.ps1 と build.js の両方の連結リストに足すこと。**

---

## 2. 実行時の全体像（グローバル）

すべて IIFE で `window.*` に生やす。読み込み順に依存（vendor→30→…→90）。

| グローバル | 役割 |
|---|---|
| `CFG`（44_shared.js） | 素子定義（PARTS）・定数・`fmtVal`（数値整形）・DIODE_VARIANTS 等 |
| `CircuitSolver`（30） | `solveDC` / `solveTransient` / `solveAC` / `solveLinear`（MNA 法） |
| `Netlist`（40） | `build(parts, groundPid)` → 連結チェック・素子リスト・ノード割付 |
| `Draw2D`（45） | 2D 回路図を canvas に描画（`resize`, `render`） |
| `Draw3D`（50） | 3D 立体図を描画（`fit`, `render`。視点回転・高さ＝電位） |
| `Graph`（60） | I-t/V-t グラフ・位相ベクトル図 |
| `Presets`（75） | `make(name)` / `buildButtons` / `columnFor` / GROUPS / EXPLAIN |
| `UI`（70） | 状態 `ST`・全イベント・`convert`/`applyPreset` など中心 |
| `Quiz`（80） / `Supplement` | 練習問題・補足 |
| `TEST`（70内） | 検証用フック（`mode`,`preset`,`convert`,`simTo`,`setCollapse` 等） |

### 状態オブジェクト `ST`（70_ui.js）の主なフィールド
- `ST.mode` … 'dc' | 'cl' | 'ac'
- `ST.circuits[mode]` … `{ parts:[…], nextId }`（モードごとに保持）
- `ST.sel` … 選択中の素子 id
- `ST.solved` … ソルバ結果（`.ok` が true なら「立体図表示中＝変換済み」）
- `ST.anim` … 再生状態（t, speed, playing…）
- `ST.scale` … 電圧/電流/時間スケール
- `ST.view3` … 3D 視点（az, tilt）
- `ST.groundOverride` … アース点（"x_y"）。null なら左下を自動採用
- `ST.probeOverride` … 立体図に電位表示するノード（○）
- `ST.simple` … シンプル回路図表示
- `ST.collapse` … 各パネルの折りたたみ（I/V/P/S）
- `ST.sumFixed` … 合成ベクトル図で I を 0° 固定

**素子（part）の形:** `{ id, type, x, y, dir('h'|'v'), value?, plus?('p1'|'p2'), closed?, variant?, Von?, rev?, freq?, v0?, i0?, Rcold?, k?, pw? }`
type は `V`(電池) `VAC`(交流電源) `R`(抵抗) `C`(コンデンサー) `L`(コイル) `WIRE`(導線) `SW`(スイッチ) `DIODE` `IDEALDIODE`(整流のみ) `BULB`(豆電球)。
座標 (x,y) は格子の**ノード**で、`dir='h'` は (x,y)-(x+1,y)、`dir='v'` は (x,y)-(x,y+1) の**辺**に置かれる。

---

## 3. プリセット（回路例）の仕組みと追加方法 ― 75_presets.js

プリセットを 1 つ足す／直すときに触る場所は次の 4〜5 か所。

1. **`makers.<name>`** … 回路本体を返す関数。
   ```js
   mypreset: function () {
     var r = mk([
       ['R', 2, 2, 'h', { value: 10 }],       // [type, x, y, dir, opts]
       ['V', 4, 4, 'h', { value: 6, plus: 'p2' }],
       w(3, 2, 'h'), w(5, 2, 'h'),             // w(x,y,dir) = 導線のショートカット
       // …
     ]);
     r.ground = '1_4';   // アース点を固定したいとき（"x_y"）。不要なら省略（左下を自動）
     return r;
   },
   ```
   - `mk(list)` が `{parts, nextId}` を作る。`opts` で value/plus/closed/variant/Von/rev 等を渡す。
   - `w(x,y,dir)` は導線。`loop()`/`fillLoop()` は長方形ループを作るヘルパ（既存プリセット参照）。
   - **規約**: 隣り合う素子の間には必ず導線を 1 本入れる。最下段は電源・アース用に空けておく。

2. **`GROUPS.<mode>`** … 表示順と番号つきラベル `['name', '⑤ ○○']`。番号を入れ替えたら他も振り直す。

3. **`EXPLAIN.<name>`** … プリセット選択時のポイント解説（文字列）。回路の値を変えたら必ず合わせる。

4. **`MODES.<mode>`（90_boot.js）** … 名前→モードの対応。新規 name をここにも足す。

5. **`GRID.<name>`（任意, 75_presets.js）** … 推奨グリッド `{cols, rows}`。既定は 8×5。
   共有 URL の先頭 `c,9,6` のように 8×5 以外なら登録する。

6. **`test/preset_check.html` の配列** … 新 name を足すと一括テストの対象になる（やっておくと安心）。

> ※ `makers` に同名の関数が複数ないか注意（過去に dc/cl で混在があった）。番号を振り直すときは GROUPS のラベルだけでなく、
> 各 maker の先頭コメントの「⑤」等も合わせると混乱しない。

---

## 4. 回路ソルバと「立体図に変換」

- `UI.convert()` が `Netlist.build(parts, groundPid)` → `CircuitSolver.solve*` を呼び、`ST.solved` を作る。
  成功すると「立体図表示中」。`unconvert()`（＝アニメーションを終える）で編集モードに戻る。
- `isDynamic()` は常に true 相当で、**DC も transient 経路**に通している（①も②③と同じスケールUI・時間スクラブが使えるように）。
- 電流の正の向きは「最初に流れ出す向き（電池の＋から出る向き）」で統一。
- 交流の位相規約: `x(t)=Im{X e^{jωt}}`。直列 RLC は電源電流が φ=atan2(XL−XC,R) だけ遅れる。
- 電源の＋/−が同網（ショート）になる特異回路は、40_grid.js で微小内部抵抗(1e-4Ω)を挟んで解けるようにしてある。

---

## 5. 共有 URL（コンパクト表記）の仕様 ★プリセット再現で必須★

本アプリの「共有URLをコピー」で `…#c=<ここ>` が得られる。serialize/deserialize は 70_ui.js。

**ヘッド**: `モード,cols,rows`  … モードは `d`=dc / `c`=cl / `a`=ac。例 `c,8,5`

**素子**: `型,x,y,dir[,タグ…]` を `;` 区切りで並べる。

- 型コード（TCODE）: `V`=電池, `A`=交流電源(VAC), `R`=抵抗, `C`=コンデンサー, `L`=コイル,
  `w`=導線(WIRE), `S`=スイッチ(SW), `D`=ダイオード, `J`=整流ダイオード(IDEALDIODE), `B`=豆電球
- dir: `h`（横＝(x,y)-(x+1,y)）/ `v`（縦＝(x,y)-(x,y+1)）
- タグ（1 文字＋値）:
  | タグ | 意味 | 例 |
  |---|---|---|
  | `v` | value（抵抗値・容量・電圧など） | `v10`, `v0.05` |
  | `p` | 電源の＋側 | `p1` or `p2` |
  | `c` | スイッチ開閉 | `c1`=閉 / `c0`=開 |
  | `z` | 初期電圧 v0 | `z3` |
  | `i` | 初期電流 i0 | `i2` |
  | `n` | variant（ダイオード/豆電球の種類） | `n0` |
  | `r` | 逆向き（ダイオード） | `r1` |
  | `f` | 周波数（交流） | `f0.5` |
  | `o` | Von（ダイオード順方向電圧） | `o0.65` |
  | `R`/`k`/`w` | 豆電球 Rcold/k/pw | `R1.5` |

**アース点**: 末尾に `G,x,y`（例 `G,1,4`）。

**デコード→maker 変換の例**
`#c=c,8,5;C,2,2,h,v2;R,6,2,h,v5;S,7,2,v,c1;V,4,4,h,v5,p2;w,1,2,h;…;G,1,4`
→
```js
var r = mk([
  ['C', 2, 2, 'h', { value: 2 }],
  ['R', 6, 2, 'h', { value: 5 }],
  ['SW', 7, 2, 'v', { closed: true }],
  ['V', 4, 4, 'h', { value: 5, plus: 'p2' }],
  w(1, 2, 'h'), /* …残りの w,… */
]);
r.ground = '1_4'; return r;
```
（ダイオードは `D,…,v0,n0,r1,o0.65` → `['DIODE', …, { value:0, variant:0, rev:true, Von:0.65 }]`）

> 検算のコツ: 作った maker を `#preset=<name>` で、同じ回路を共有 URL `#c=…` で開き、
> 2D と 3D のスクリーンショットが一致するか見比べる（本開発ではこれを毎回やっている）。

---

## 6. 「立体図表示中（＝変換後）」の UI 仕様

編集と鑑賞を分けている。表示中は次の挙動：

- **できること**: スイッチ開閉 / 物理量（値スライダー）変更 / 電位表示ノード(○)の移動 / アース点の移動 /
  再生・一時停止・最初から・スロー・時間スクラブ・各スケール・視点回転・プリセット切替・シンプル回路図・保存共有。
- **できないこと（構造編集はロック）**: 素子の追加・移動・削除・90°回転・向き反転・種類変更・全消し・Undo/Redo。
  → `isConverted()` / `blockIfConverted()` でガード。編集パネルは回転/削除等のボタンを隠す。
- **レイアウト**: `<body>` に `solidview` クラスを付与し、CSS でパレット等を隠して 2D 回路図を上へ。
  「アニメーションを終える」ボタンは JS で回路図の左上（もと戻す/やり直しの位置）へ移動。プリセットも表示。
- **気づき案内**: 「↓ 素子とスイッチをクリック！変更できます」を回路図右上に表示（点滅）。

---

## 7. レスポンシブ（スマホ対応）

- `.sim` の 1 カラム化は `grid-template-columns: minmax(0,1fr)`（`1fr` だと canvas 実寸で横スクロールが出る）。
- 再生バーのスケール 3 つは `@media(max-width:460px)` で `flex-wrap:wrap` + `.tscale{flex:1 1 100%}` にして各行に折返す。
- 回路作成エリア四隅の絶対配置ボタン（戻す/やり直し・素子だけ消す/全部消す・エリア操作・ゴミ箱）は
  `@media(max-width:430px)` で `.gridwrap` を flex 縦並びにし、キャンバスの外に普通に並べる（重なり防止）。
- 検証: 横幅 320/360/390/430/768/1024/1440 と横置き 844×390・1024×768 で横スクロール 0 を確認する。

---

## 8. テスト・検証（「できました」の前に必ず）

1. **スクリーンショットを撮って自分で見る。**
2. **`test/preset_check.html`** を開く → `PASS n / FAIL 0`（全プリセットが解ける・重複辺なし）。2 回実行して一致。
3. **横スクロール 0**（上記の各幅）。`document.documentElement.scrollWidth - clientWidth === 0` で実測。
4. **外部リクエスト 0**（`file://` で開く。フッターのガードで GoatCounter は読み込まれない）。
5. **ページエラー 0**（console にエラーなし）。
6. **フッター確認**: 出力 HTML に `physics-chiba.goatcounter.com` と `sg-glow` があること。
   ブラウザで「開いた直後にスタートが光る→押すと消える→タブ切替でまた光る」を目で見る。
7. 物理を変えたら**数値で検算**（例: RL 回路でスイッチ開→定常 I=6V/12Ω=0.5A、閉→3A を分析表で確認）。

> 検証環境メモ: Windows の Edge ヘッドレスは `--window-size` を最小約 490px にクランプするため、
> 真の 320px は測れない。狭幅の実測は「ブラウザのデバイスエミュレーション（viewport 320 等）」で行う。
> `file://` で開けない場合は簡易 HTTP サーバ（PowerShell の HttpListener 等）＋エミュレーションを使う。

---

## 9. 現在のプリセット一覧（2026-10 時点）

**① 抵抗の直流回路（dc）**
① 電池と抵抗(basic) / ② 直列(series2) / ③ 並列(parallel2) / ④ 直列＋並列(combo) /
⑤ ３抵抗の回路①(res3_1) / ⑥ ３抵抗の回路②(res3_2) / ⑦ ホイートストンブリッジ(wheatstone) /
⑧ 電池（内部抵抗あり）(internal_r) / ⑨ 豆電球直列(bulb_series) / ⑩ 豆電球並列(bulb_parallel) /
⑪ ダイオード(diode) / ⑫ 整流ダイオード(idealdiode)

**② コンデンサー・コイルの直流回路（cl）**
① 抵抗とコンデンサー(rc_series) / ② コンデンサー充放電(rc) / ③ コンデンサー直列(cap_series) /
④ コンデンサー並列(cap_parallel) / ⑤ コンデンサー直列＋並列(cap_combo) /
⑥ コンデンサーのつなぎ替え（レベル１）(cap_reconnect1) / ⑦ コンデンサーのつなぎ替え（レベル２）(res_cap) /
⑧ コンデンサーと直流回路(cap_dc) / ⑨ 抵抗とコイル（自己誘導）(rl)

**③ 交流回路（ac）**
① 交流＋抵抗(ac_r) / ② 交流＋コンデンサー(ac_c) / ③ 交流＋コイル(ac_l) /
④ LC 振動(rlc_osc) / ⑤ RLC 直列(rlc_series) / ⑥ RLC 並列(rlc_parallel) / ⑦ 整流ダイオードと交流電源(ac_diode)

cl のデフォルト表示は rc_series（タブを初めて開いたとき）。

---

## 10. 作図・UI の規約（physics-sim-page スキル準拠）

- canvas の中は 1 書体（`CFG.FONT`＝光電効果ページと同じ "Hiragino Sans" 始まりの並び）。数値は等幅・tabular-nums。
- 比喩: 電池＝水をくみ上げるポンプ、抵抗＝水車、コイル＝ばね。吹き出しは重ならないように。
- ホイール拡大縮小は付けない（授業でスクロールすると迷子になる）。拡大は「ズーム枠」か視点プリセットで。
- 主役の再生ボタンは `id` を固定（このページは `btn-convert` / `btn-convert2`）。
  §5 フッターの発光はこの id を目印にする。
- トップページ `index.html` への登録は別作業（勝手に書き換えない）。

### デザイン（2026-10-27〜：atomic/photoelectric-effect.html にそろえた）
- 色は「紙の地 `--paper:#f5f3ee`＋墨 `--ink:#14171c`＋オレンジ 1 色 `--brand:#e07b18`」。変数は 10_style.css 冒頭の `:root`。
  古い変数（`--bg` `--line` `--accent` `--orange` `--mono` など）は新しい色に読み替えてあるので、そのまま使える。
- 選択中（タブ・プリセット・押されたボタン）は墨（黒地に白字）。主役の「立体図を表示」はオレンジ。
- 書体は `--f-jp` / `--f-jph`（本文・見出し）、`--f-serif`＝KaTeX_Main（英字の飾り・丸数字）、`--f-mono`＝KaTeX_Typewriter（数値）。どれも内蔵済み。
- 枠線で囲まず面の色で区切る（パネルは `--paper` の面）。ボタンは pill（`border-radius:999px`）。カードは白＋`--sh-2` の影。
- 上は水色の帯（`header.hero.low`：パンくず・題名・説明）。見出しは `h2.sh` ＋黒い丸数字 `.secnum`。
- スライドバーは細い溝＋白縁のつまみ。塗りは `--p`（85_design.js が入れる）、色は `--c`（既定は墨、時間 t はオレンジ）。
- **図の中の色（素子・水・電位の帯・グラフ）は物理の約束なので変えない。**
- デザインの上書きは 10_style.css 末尾の「デザインの統一」ブロックにまとめてある。

---

## 11. 公開・同期の実務メモ（この環境固有）

- ソースは OneDrive 配下 `…\OneDrive\ドキュメント\GitHub\physics-site\elemag\sakuseityuu\circuit-water-model\`（2026-10 時点）。
- 公開は GitHub Pages（別リポジトリ `physics-chiba/physics-site` の `elemag/` 配下）。
- OneDrive のファイル オンデマンドで未展開だとビルドが空読みすることがある（§0-6）。
- ビルドは必ず `build.ps1`（BOM 付き）で。完全性チェックに引っかかったら、src の読込失敗 or BOM 欠落を疑う。

---

## 12. 直近の変更（参考・履歴の一部）

- 立体図表示中の構造編集ロック／レイアウト（2D を上へ・終えるボタンを回路図左上へ・プリセット表示）。
- スマホ横スクロール修正（§7）＋ 四隅ボタンの重なり解消。
- 共通フッターを `src/99_footer.html` 化＋ build.ps1 に完全性チェック追加（BOM 事故対策）。
- プリセット改訂: ④combo / ③cap_series / ⑤cap_combo（新規）/ ⑧cap_dc / ⑪diode / ⑨rl を共有 URL から再現。
  ⑧内部抵抗→「電池（内部抵抗あり）」に改名。⑨rl はスイッチ初期＝開（10Ω 直列→定常 0.5A、閉で 3A）。

- **2026-10-27 デザイン統一**：光電効果ページと同じ書体・色づかいに（§10「デザイン」）。
  水色の帯＋パンくず、丸数字の見出し、pill ボタン、面で区切るパネル、スライドバーの形、canvas の書体（`CFG.FONT`）。
  あわせて：時間 t のスクラブバーが短かった（約 130px）のを横いっぱいに／スマホで題名が 1 文字だけ折り返すのを修正。
  `src/85_design.js` と `build.js` を追加。検証：preset_check PASS 29/FAIL 0（2 回）、各幅で横スクロール 0（変換後も）、外部リクエスト 0、エラー 0。

（細かい経緯や試行は会話ログ参照。基本は「src を直す→build.ps1→§8 で検証」。）
