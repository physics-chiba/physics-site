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
│  ├ 00_head.html           ← <head> 内（charset, title, description, theme-color, favicon）
│  ├ 05_hero_css.html       ← ヒーローの CSS（<style id="hero-css">。ヒーロー見本から一字も変えずに。#hero の中だけに効く）
│  ├ 10_style.css           ← もとの見た目（2026-10-27 の移植では書きかえていない）
│  ├ 12_design.css          ← デザインの上書きの層（デザイン統一キット 4 章をそのまま＋末尾に「このページ用」の節）
│  ├ 19_hero.html           ← ヒーローの HTML（<header id="hero" class="hero">。見本の文言・式だけ書きかえ）
│  ├ 20_body.html           ← <body> のマークアップ（タブ列 #tabs・章の扉 .modehead・footer を含む）
│  ├ 30_circuit.js          ← 回路ソルバ（MNA）。純粋計算
│  ├ 40_grid.js             ← 格子・ノード抽出（Netlist）
│  ├ 44_shared.js           ← CFG（素子定義・定数・数値整形）
│  ├ 45_draw2d.js           ← 2D 回路図の描画
│  ├ 50_draw3d.js           ← 3D 立体図（水流モデル）の描画
│  ├ 60_graph.js            ← I-t / V-t グラフ・ベクトル図
│  ├ 70_ui.js               ← 状態 ST と DOM・イベント（最大・中心）
│  ├ 75_presets.js          ← プリセット（makers / GROUPS / EXPLAIN / GRID）
│  ├ 80_quiz.js             ← 練習問題
│  ├ 84_sitenav.js          ← ホーム・ページ一覧（左から出るパネル）。キット 6 章。SITE_SNAPSHOT は index.html から自動生成
│  ├ 85_design.js           ← デザインの動き（キット 5 章）：スライドバーの塗り・タブの .on・読み進みの線・フッター・補足の h3 に id（sup-1〜3）
│  ├ 90_boot.js             ← 起動・MODES・検証用フック
│  ├ 95_mizu_img.js         ← 水流モデル図の画像（data URI, 約 0.5 MB）
│  ├ 97_hero_js.html        ← ヒーローのアニメ（<script id="hero-js">。左 3：右 7 で、左＝回路 ④ の平面の回路図、右＝水流モデルの立体図）とコンテンツ一覧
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
`<head>`＝00_head → `<style>`＝(katex.inlined.css + 10_style.css + 12_design.css) → 05_hero_css（`</head>` 直前）
→ `<body>`＝19_hero + 20_body
→ `<script>`＝(vendor: katex.min, auto-render → app: 30,40,44,45,50,60,70,75,80,84,85,95,90) を 1 つの script に連結
→ 97_hero_js → `99_footer.html`（`</body>` 直前）。最後に完全性チェック（hero-css・hero-js・#hero・buildSiteDrawer も確認）。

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

- canvas の中は 1 書体（`CFG.FONT`＝"Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo。図を元のページと同じに保つため変えない）。数値は等幅・tabular-nums。
- 比喩: 電池＝水をくみ上げるポンプ、抵抗＝水車、コイル＝ばね。吹き出しは重ならないように。
- ホイール拡大縮小は付けない（授業でスクロールすると迷子になる）。拡大は「ズーム枠」か視点プリセットで。
- 主役の再生ボタンは `id` を固定（このページは `btn-convert` / `btn-convert2`）。
  §5 フッターの発光はこの id を目印にする。
- トップページ `index.html` への登録は別作業（勝手に書き換えない）。

### デザイン（2026-10-27〜：mechanics/simple-harmonic-motion.html と同じ見た目・骨組み）
もとにしたもの：`デザイン統一キット.md`（CSS・JS の正本）＋`ヒーロー見本_simple-harmonic-motion.html`（ヒーローだけ）。
- 上から：黒いヒーロー（#hero・青のアクセント）→ 上に固定のタブ列（#tabs：左にホーム＋ページ一覧、①②③のモードのタブ）→
  章の扉（.modehead ×3：丸の番号＋「Chapter 0n — 英字」＋h2）→ カード → 暗いフッター（目次・ホーム・ページ一覧）。
- 色：紙 `--paper`＋白 `--surface`＋墨 `--ink`＋オレンジ `--brand`（変数は 12_design.css の `:root`）。ヒーローの中だけ黒 × 青（hero-css）。
- タブ：ボタン（#tab-dc/cl/ac）は 70_ui.js が付ける `aria-selected` で選択中を表す。85_design.js がそれを見て `.on` を付け、キットの見た目（墨の文字＋オレンジの下線）になる。
  タブ・コンテンツ一覧・フッターの目次を押すと、本文の頭（ヒーローの下）までもどる（`window.CWM_NAV.gotoTab`）。
- ボタンはピル。オレンジで塗るのは主ボタン `#btn-convert` `#btn-convert2` `#btn-play` だけ。変換後の「アニメーションを終える（最初に戻る）」（`.convert.done`）は赤（見分けやすく）。プリセットの枠の中のほう（#btn-convert2）は右寄せ。プリセットはオレンジのうすい面（キットの button.tiny.pt）。
- チェックボックス（#chk-simple・#chk-slow）はトグルの形。スライドバーは塗りつき（`--p`、色は `--c`：値は墨・時間 t はオレンジ）。
- タブ列はすりガラスにしない（見本と同じ。下で動くものがあると重い）。`html{scroll-behavior:auto}`（見本と同じ。一気に移る）。
- ▶ を光らせる演出（共通フッターの sg-glow）は、12_design.css で `::after` の輪の不透明度だけを動かす形に上書き（重さ対策）。
- **図の中（2D 回路図・3D 立体図・グラフの線）は一切変えていない**（2026-10-27、全 28 プリセットで変換前後とも元のページとピクセル一致を確認）。`CFG.FONT` ももとのまま。
- 重さ対策：70_ui.js の再生ループで、再生していない間は「操作があったとき・状態が変わったとき」だけ立体図を描く（`need3D()`）。止まっている間の CPU 19% → 4%。
- ヒーロー：要点カード（式 3 つ）はなし。ステージは左 3：右 7 に分け、左に回路 ④ の平面の回路図、右に水流モデルの立体図（せまい画面は上下）。立体図は回路 ④ を（回路と電位・電流はページと同じ Presets.make("combo")・Netlist・CircuitSolver で求める。高さ＝電位、色＝電位の色、粒の速さ＝電流、視点はゆっくり左右にふれる）。
- ヒーローのアニメは、回路の再生中・画面外・タブ非表示・動きを減らす設定・一時停止のときは止まる（97_hero_js.html の `circuitRunning()` ほか）。
- ページ一覧の写し（84_sitenav.js の SITE_SNAPSHOT）は、index.html にページが増えたら作り直す（公開先で開いたときは index.html から最新を読むので、写しは file:// 用）。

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
- **2026-10-27 全体デザイン移植**（上の光電効果ふうの見た目は置きかえた）：simple-harmonic-motion.html と同じ見た目・骨組みに（§10「デザイン」）。
  追加：05_hero_css.html・12_design.css・19_hero.html・84_sitenav.js・97_hero_js.html。10_style.css・44_shared.js はもとにもどした。70_ui.js は再生ループの重さ対策だけ。
  検証：全 28 プリセットで 2D・3D（変換前／t=1.0 s）・分析表が元のページと一致（140/140）、ページエラー 0、外部への読みこみ 0、
  幅 320〜1440 で横スクロール 0、タブ・カード・目次・フッター・ページ一覧（リンク 24・いまのページ 1・閉じ方 4 通り）が正しく動く、印刷は白地。

- **2026-10-27 追加修正**：ヒーローのアニメを「回路 ④ 直列＋並列 の水流モデルの立体図」に作り直し、要点カード（式 3 つ）を削除。
  「アニメーションを終える（最初に戻る）」を赤に、プリセットの枠の中のほうは右寄せ。「3. 補足」の h3 へのピルを削除（h3 の id は残す）。
  検証：図は元のページと 140/140 一致、エラー 0、幅 320〜1440 で横スクロール 0、止まっている間の CPU 3.6%。

- **2026-10-28 修正**：
  - ヒーロー：左 3：右 7 に分け、左に平面の回路図（導線は電位の色・水の粒は右と同じ速さ）、右に立体図。せまい画面は上下（キャンバスの高さ 470px）。
  - 立体図の「斜め上」（既定）の視点を az:-1.45, tilt:0.42 に（70_ui.js の `VIEW_TOP`。もとは az:-0.5, tilt:0.5）。
  - 「🔗 このプリセットのリンク」ボタンを削除。かわりに、プリセットのボタンを押すとアドレスが `#preset=名前` に変わる（`history.replaceState`）。
    タブごとに覚えていて、タブを移るとそのタブのプリセットに。回路を手でいじると外れる。`#c=`（共有URL）など、ほかのアドレスはさわらない。
    90_boot.js の検証用フック「idealdiode」が `#preset=idealdiode`（プリセット⑫）で動かないように、判定を `[#&]idealdiode` に厳しくした。
  - 保存・共有の見出しを「保存・共有（作成したオリジナル回路を保存できます）」に（16px、ほかの枠の見出しより 2 段大きく）。
  - 副題・フッターを「電流は「水の流れの強さ」」に（10-27）。
  - 検証：図は元のページと一致（旧視点にそろえて 140/140）、エラー 0、横スクロール 0、止まっている間の CPU 2.4%。
  - 公開用の本番（physics-site/elemag/circuit-water-model-3d.html）を上書き、もとの版を circuit-water-model-3d_old.html に保存（学校の PC の Documents\GitHub\physics-site）。
    src は学校の PC の physics-site には置いていない（sakuseityuu は GitHub にない作業用フォルダなので）。Surface の sakuseityuu に src を入れること。

- **2026-10-28 修正（その 2）**：ヒーロー右側の立体図も、ページの立体図の「斜め上」と同じ角度（az -1.45・tilt 0.42）に（97_hero_js.html の AZ0・TILT。ふれ幅は ±0.08）。
  ステージの説明を「回路図と水流モデルの立体図で」に（スマホでは上下に並ぶため）。
  プリセット ③① 交流＋抵抗（ac_r）の EXPLAIN を「交流＋抵抗。水は行ったり来たりしますが、抵抗では電圧と電流のタイミングがそろいます（同位相、山と山が一致）。グラフで2つの波の位相を確認しよう。」に。

- **2026-10-28 修正（その 3）**：ヒーローの「コンテンツ一覧」を作り直し（97_hero_js.html）。
  1 シミュレーション → タブ ①②③ と、その下にプリセット全部（Presets.groups から作るので、プリセットを足せば一覧にも出る。75_presets.js の Presets に groups を追加）。
  押すとそのタブを開き、プリセットはボタンを押したのと同じに選んで（アドレスも #preset= に）シミュレーションへ。2・3 は章だけ（3-1〜3-3 は外した）。
  パネルはヒーローの中で切れないよう、高さをヒーローの中に収めて中でスクロール。

- **2026-10-28 修正（その 4）**：「シンプル回路図」のスイッチ（#chk-simple）と機能を外した（20_body.html のスイッチ、70_ui.js の切りかえ・TEST.simple、90_boot.js の検証用フック）。
  ST.simple はいつも false（45_draw2d.js の st.simple の分かれ道はふだんの描き方を通る。回路図の見た目は変わらない）。

- **2026-12-09 修正**：
  - シミュレーションの章の扉（#ch1）を、えらんだタブに合わせる（85_design.js の CH1）：
    1｜Chapter 01 — DC Circuits with Resistors｜抵抗の直流回路 ／ 2｜Chapter 02 — Capacitors and Coils in DC Circuits｜コンデンサー・コイルの直流回路 ／ 3｜Chapter 03 — AC Circuits｜交流回路。
  - 「このシミュレーションで注目してほしいこと」の大きな章の扉を外し、カードの頭に太字の見出し（.notice-ttl）。カードの id を ch2 にして、目次・フッターのリンクはそのまま。
  - 「Chapter 03 — Going Further 補足：もっと深く知りたい人へ」の章の扉を削除（補足のカード #supplement は残す。目次・フッターの「3 補足」は #supplement へ）。
  - 注目カードの下の欄外（.credit）に「本教材の画面構成・機能は、稲垣惇史氏開発のソフト「3Dcircuit-www」（URL）、北村俊樹氏開発のソフト「キルヒホッフ（kirch.exe）」（『Windowsで知る電磁気・光と原子の実験室』森北出版・1997年）を参考に作成しました。」
  - 作業メモ：このとき PC（学校）と GitHub の elemag に circuit-water-model-3d.html が無かった（_old だけ）。2026-10-28 の版をもとに直し、本番として書き戻した。
  - src の zip に vendor（KaTeX）も入れた（なくした場合は、完成品の「/* ===== vendor/… ===== */」の区切りから取り出せる）。

- **2026-12-09 修正（その 2）**：補足のカード（#supplement：3-1 水路モデルで気をつけること・3-2 交流の実効値・3-3 RLC の共振）を削除（20_body.html）。
  80_quiz.js の SUPPLEMENT の文と fill() は残っているが、カードがないので何もしない。コンテンツ一覧の「2 このシミュレーションで注目してほしいこと」「3 補足」を削除。フッターの目次の「3 補足」も削除。

（細かい経緯や試行は会話ログ参照。基本は「src を直す→build.ps1→§8 で検証」。）

## 2026-12-13 修正：アドレス #dc・#cl・#ac でタブを開く
- 90_boot.js：読み込み時のアドレスが #dc・#cl・#ac なら、ほかの起動処理のあと（setTimeout 0）に CWM_NAV.gotoTab で
  そのタブを開き（空ならそのタブの初期プリセット basic／rc_series／ac_r）、本文の頭（ヒーローの下）へスクロール。load でもう一度合わせる。
  hashchange でも同じ。#c=（共有回路）・#preset= はこの形に当てはまらないので、今までどおりそちらが優先。
- 70_ui.js：タブを押すとアドレスを #dc・#cl・#ac に（syncTabURL・replaceState）。#c= や検証用のアドレスのときはさわらない。
  プリセットを押すと #preset=名前（従来どおり）。手でいじってプリセットでなくなったら #preset= → #タブ（以前は空にしていた）。
- 70_ui.js switchMode：タブを切りかえたとき、そのタブで選んでいたプリセット（presetOf）をボタンの選択・ポイント解説・合成パネル用の
  ST.activePreset にもどす（以前は前のタブのプリセット名が残り、ボタンの選択が消えたり別タブの解説が残ったりしていた）。
- 12_design.css＋85_design.js（fitMath）：長いディスプレイ数式（RLC のコラムなど）がスマホで横にはみ出し、ページに横スクロールが出ていた
  （以前の版から）。幅に収まるまで字を小さく（最小 55%）。それでも入らないときは箱の中で指でずらせる（スクロールバーは出さない）。
- 検証（390px・1280px）：#dc #cl #ac で正しいタブ・初期プリセット・本文の頭、#preset= と #c= は従来どおり（スクロールしない、
  タブを押しても #c= は残る）、hashchange、タブ・プリセット・コンテンツ一覧の押下でのアドレス、エラー 0、外部への読みこみ 0、
  320・390px で全 28 プリセット（変換後）横スクロール 0、図は前の版と 56/56 一致（アニメを止めて比較）。共通フッターは一字も変えていない。

## 2026-12-15 _src へ移した
- `elemag/Claude outputs/circuit-water-model_src.zip` の中身を `elemag/_src/circuit-water-model-3d/` に移した。
- `build.js`・`build.ps1` の書き出し先を、公開している `../../circuit-water-model-3d.html` に変えた（以前はこのフォルダの中）。
- 作り直した HTML が本番（1,690,675 バイト）と 1 バイトも違わないことを確かめた。
- Surface の sakuseityuu にある古いソースは使わない（千葉さんの指示）。
