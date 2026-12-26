# mechanics（力学）

全ページ共通のルールは `../CLAUDE.md`。ここは力学のページだけの約束。

## 見本のページ

- `simple-harmonic-motion.html`（単振動）：サイト全体のデザインと骨組みの見本。
- `basics-of-motion-on-plane.html` の 1-10：**滑車の描き方の見本。滑車を描くときは必ずここに合わせる。**

## 同じページが 2 か所にある（★2027 年 1 月末まで）

- `thermal-energy.html`・`thermo-dynamics.html` は、このフォルダと `../thermo/` の**両方**にある。本物は `../thermo/`（index.html の行き先）。
  **2027 年 1 月末までは、直すときは両方を同じように直す**（くわしくは `../thermo/CLAUDE.md`）。12/14 に thermo-dynamics を thermo の版にそろえた。

## ソースの場所（★今は zip。`_src/` へ移す途中）

- ソースの zip は `Claude outputs/<ページ名>_src.zip` にある。`_src_rN.zip` は前の版の控え。
- `Claude outputs/` は GitHub に上げていないので、zip はもう 1 台の PC には届かない。
  **そのページを次に直すときに `_src/<ページ名>/` に広げてから直す**（`../../CLAUDE.md` §3 の「移す途中の決まり」）。移したら zip は更新しない。
- zip が無いページ（運動量・慣性力）は、直す前にソースの場所を千葉さんに聞く。

## 図の約束

- **滑車**（`_docs/滑車の描き方_指示プロンプト.md` がいちばん詳しい。要点：）
  - 車輪のふちに糸をかける。支柱で台につける。糸は斜面と平行。
  - 車輪の半径は 11〜14 px。描く順番は **支柱 → 糸の直線 → 車輪 → 糸の円弧**。
  - 張力の作用点は糸のついている所。つるした物体は、はじめ車輪から 0.6 m 下に置く。
- **アトウッドの装置**：糸は車輪の**上**を通る（下側の弧は誤り）。円弧は `ctx.arc(cx, py, r, Math.PI, 2*Math.PI)`。
- **2 物体のシミュレーション（`mechanical-energy.html` のモード 3）**
  - 物体を 1・2（質量 m₁・m₂）、点（時刻）を A・B とし、エネルギーは「物体・点」の順の添え字にする。
    KaTeX で `E_{1A}`（大文字の A・B を下つき）。力学的エネルギー保存則は `E_{1A}+E_{2A}=E_{1B}+E_{2B}`。
  - 図の左上に凡例「1・2＝物体　A・B＝くらべる 2 つの時刻（点）」。
  - 図の吹き出しは 4 つ。指す先が近いとき（3-4）は、点ごとに 1 つ（2 行）にまとめる。
- **ばね**：コイルで描き、ばね定数 k が大きいほど線を太くする。弾性力は、ばねと物体が触れている所から描く。
- **観測者**：`_docs/観測者の描き方ルール.md`・`_docs/真上から見た観測者の描き方ルール.md` に従う（慣性力・円運動）。
- 相対速度は「′」をつけずに書く。

## 単振動のページで決めたこと（ほかのページに広げるかは千葉さんに聞く）

- （説明文は 3 行くらい・「注目点：」は全ページの約束になったので `../CLAUDE.md` §3。）
- 周期は「周期 T = 〇 s」と書く。
- 2-6：同じ長さの印は、いちばん下で止まっているときだけつける。

## ページ一覧

| ファイル | 題名（`<title>`） | アドレス | 注意 |
|---|---|---|---|
| `simple-harmonic-motion.html` | 単振動 | `#1-1`〜`#4-6`、章だけは `#mode1`、`#mode1-rot` | デザインの見本。ソースは `simple-harmonic-motion_src.zip` |
| `basics-of-motion-on-plane.html` | 一次元運動と平面運動のグラフ・シミュレーション | `#1-1`〜`#5-1` | 1-10 が滑車の見本。12/13 にモード 3 の並びが 3-1 ストロボ、3-2 水平投射、3-3 斜方投射、3-4 ビルの上から、3-5 かご に変わった |
| `mechanical-energy.html` | 力学的エネルギーと非保存力の仕事の関係 | `#m1-1` の形（配布済み。変えない）。`#1-1` で開いても出て、アドレス欄は `#m1-1` にそろう | 12/14 に単振動のデザインへ移した。モード 3 の記号は「図の約束」のとおり |
| `momentum-and-collision.html` | 運動量変化と力積の関係～「衝突」を理解するために～ | `#1-1`。小さい項目は `#2-3-1`・`#5-4-1` など | ソースの zip が無い（`Claude outputs/momentum-and-collision.html` は 10 月の古い試作）。元は `_docs/momentum-and-collision_ソース全文` |
| `rigid-body-dynamics.html` | 剛体と力のモーメント | `#1-1`〜`#6-1`、`#1-2-1`〜`#1-2-4`。古い `#m1s1`・`#r1` も読む | 同じソースから `rotation-box_tip-or-slip.html` も作る（`window.ONLY_MODE = 4`）。片方だけ直さない。ヒーローはまだ黒×青になっていない |
| `rotation-box_tip-or-slip.html` | 箱の回転　～傾くのが先かすべるのが先か～ | rigid と同じ | 上のとおり。単独では直さない |
| `circular-motion.html` | 円運動 | `#1-1`、`#mode1` | |
| `inertia-force.html` | 慣性力 | `#1-1`、`#mode1` | ソースの zip が無い。直す前に場所を千葉さんに聞く |
| `celestial-mechanics.html` | 万有引力・ケプラーの法則と天体物理学 | `#m1-1` の形（配布済み）。後ろに `!`・`?` で設定をつけたものも読む | 12/27 に今のデザインへ直した。ソースは `_src/celestial-mechanics/`。画面の番号とアドレスの番号がちがう（1-1 は `#m1-2` など。README.md に一覧） |
| `fluid-force.html` | 流体から受ける力 | `#1-1`〜`#3-1` | ソースは `fluid-force_src.zip`（＝r18） |
| `slope-drills_kadai.html` | 斜面ドリル　～物理基礎の力学の最重要項目の確認～ | `#A`〜`#H`（`#1-1`〜`#1-8` と `#G2`→H も読む） | `slope-drills_kadai_files/` の PDF を読むので、フォルダごと置く（1 枚の HTML の例外） |
| `conservation-quiz-basic.html`／`-advanced.html` | 運動量保存則と力学的エネルギー保存則の適用範囲（advanced は「難関大受験編」） | `#q1`〜（basic は `#q15`、advanced は `#q10` まで）、advanced は `#advbox` も（配布済み。変えない）。basic は 12/26 に 18 問になり、問の番号とアドレスの番号がちがう（問 11 は `#q9` など。足した問は `#q8b`・`#q8c`・`#q14b`） | 12/26 に単振動のデザインへ移した。2 枚とも `_src/conservation-quiz/` から作る |
| `cart-spring-arc.html` | 動く台の上のばねと円弧面上の運動（校内模試 2026 の問題） | なし | 古いデザイン |
| `circular-motion-loop.html`・`spring-launch.html` | 円運動する車…／ばねで打ち出される小球… | なし | index.html に載っていない（各ページの「ページ一覧」からだけ開ける）。古いデザイン |
| `thermal-energy.html`・`thermo-dynamics.html` | 熱とエネルギー／熱力学 〜 気体分子運動論と熱機関 〜 | `../thermo/` と同じ | `../thermo/` の写し。直し方は `../thermo/CLAUDE.md` |
| `pythagorean-device.html` | ピタゴラ装置で学ぶ力学的エネルギー | `#1-1`・`#1-2`・`#2-1` | **Cowork（クラウド）で作る。Claude Code では直さない。** モード 1・2 の 3D 版まで（12/22）。動画は `pythagorean-device_files/`（mode1.mp4・mode2.mp4）にあるので、フォルダごと置く（1 枚の HTML の例外）。始める前に `_src/pythagorean-device/HANDOFF.md`・`README.md`・`制作プロンプト.md` を読む。参考動画などは `Claude outputs/pythagorean-device_ref/`（GitHub に上げない） |

（`_old.html`・`_old2.html`・`_new.html` は古い版。残しておくが、直さない。）
