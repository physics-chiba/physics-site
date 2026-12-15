# experiment（実験アプリ）

全ページ共通のルールは `../CLAUDE.md`。**ただし、教材ページ向けの約束の一部は実験アプリに当てはめない**（`../CLAUDE.md` §2 の頭の一覧）。
ここに書いたことを優先する。手順書（スキル）は `jikken-app-taiwa-kaihatsu`・`experiment-graph-ui`。

## ページ

| ページ | 題名 | 元のソース |
|---|---|---|
| `motion-analysis.html` | 動画解析・トラッキングツール（画面の見出しと `<title>`） | `_src/motion-analysis/` |
| `samples/kadai/index.html` | 課題ページ | `_src/motion-analysis/kadai/` |
| `samples/kadai/tsukaikata.pdf` | 生徒用の使い方 | `_src/motion-analysis/guide/` |

## ソースの場所（★`_src/motion-analysis/` へ移す）

- 今は `_src/` の直下にある（`build.js`・`README.md`・`src/`・`test/`・`guide/`・`kadai/`）。**まとめて `_src/motion-analysis/` に移す。**
  - `guide/`：生徒用の使い方プリントを作る道具（`annot.py`：画面写真に赤枠と番号、`make_guide.js`：docx-js で Word を組む、`radius.svg`・`legend.svg`：探索半径の説明図、`svg2png.js`）。画面写真は `test/guide_shots*.js` で撮る。
  - `kadai/`：課題ページと課題ファイルの道具（`rebuild_kadai.js`：課題ファイルを今の版のアプリで作り直す。中の `<script id="kadaiData">` だけを入れかえる。`make_index.js`・`index_tpl.html`・`info.json`・`thumbs.json`：課題ページを作る）。
- **移すときに直すこと**
  - `build.js` の書き出し先：今は `_src/motion-analysis.html` に書き出して、公開用へは別に写している。
    移したら `../../motion-analysis.html`（公開用）と `./motion-analysis.html`（テスト用）の 2 か所に書き出す。テスト用の写しは `.gitignore` に入れてある。
  - **Windows で動かない書き方**（コンテナ（Linux）で作ってきたため）
    - `test/lib.js` の `'file://' + path.join(...)` は Windows では正しいアドレスにならない。`require('url').pathToFileURL(...).href` に直す。`fan_repro.js`・`guide_shots.js` も同じ。
    - `run_test.js` の Excel のテスト（H・M）は `python3` を呼ぶ。Windows では `python` か `py` に直すか、無いときは飛ばして知らせる。Python と openpyxl が要る。
  - **Linux のフォルダの場所の決め打ち**：`test/guide_shots.js`・`guide_shots_hand.js`・`guide_shots_more.js` の `/home/claude/guide/shots`、
    `guide/annot.py`・`guide/make_guide.js` の `/home/claude/guide/...`、`kadai/make_index.js` の `/home/claude/ma/src/99_footer.html`、
    `test/kadai_smoke.js` の `/mnt/user-data/outputs/kadai/`。どれも `__dirname` からの場所にし、出力は `experiment/Claude outputs/` などにする。
  - 文書の場所：`README.md` の中の「公開している `../motion-analysis.html`」→ `../../motion-analysis.html`。
  - 足りないファイル：`test/cart_real.webm`（使い方プリントの写真用）が無い。サンプル①を VP9 の webm に直して作り直す。
    `test/fan60.webm`（扇風機の取りこぼしの再現用）も無いが、毎回のテストではないので無くても困らない。
  - 入れておく道具：Playwright（`npm i playwright` とブラウザ）。プリントを作り直すときは docx（npm）、Python の Pillow、LibreOffice、ffmpeg。
- **移したら最初にすること**：ビルドして、公開中の `motion-analysis.html` と 1 バイトも違わないことを確かめる（12/14 現在、一致を確認ずみ）。そのあと `run_test.js` を 2 回続けて全部 OK にする。
- 経緯はこれから `_src/motion-analysis/HANDOFF.md` に書く。それより前の経緯は `../_docs/` の設計メモ 3 つ（設計メモの中の「作業用コンテナが消えたとき」の話は Claude Code には関係ない）。

## samples/（授業で使う見本の動画）

- GitHub に上げたままにする。アプリの［サンプルから］と動画エリアのリンクが、公開ページで `samples/*.mp4` を読みにいくため。
- 大きいので、ふだんは開かない・コピーしない。新しいサンプルを足すときは、ファイル名の一覧だけは見てよい。
- **例外：`samples/kadai/` は `_src/motion-analysis/kadai/` の道具で作り直して上書きしてよい。** 課題ファイルは中の `<script id="kadaiData">` だけを使い、全体は読まない。
- 課題ファイル 5 本で約 50 MB ある。作り直して push するたびに、GitHub の履歴が 50 MB ずつ増える。**作り直すのは千葉さんが頼んだときだけ**（千葉さんの決めたこと）。
  アプリを直しても、頼まれていなければ課題ファイルは作り直さない（課題ファイルの中のアプリは古い版のままでよい）。
- `samples/kadai/` に古い日本語名の課題ファイル 4 本が残っている（中のアプリは古い。課題ページからはリンクしていない）。
- 元の `.mov` 4 本（日本語のファイル名）はアプリでは使っていない。公開ページからダウンロードできる状態のままでよい（千葉さんの決めたこと）。

## アドレスの約束

- 公開アドレスは https://physics-chiba.github.io/physics-site/experiment/motion-analysis.html
- `?auto=1`（色マーカーの自動追跡を ON）と `?multi=1`（複数物体の運動を ON）。`two=1` も multi と同じ。`#auto=1` のように `#` でも開ける。
- 生徒に配ってあるので書き方を変えない。
- 課題ファイルの名前 `samples/kadai/kadai_1_tousoku.html` 〜 `kadai_5_gensui-enundou.html` と `tsukaikata.pdf` は配布ずみなので名前を変えない。

## 絶対の約束

- 動画も測定値もどこにも送らない。AI・通信は使わない（例外は共通フッターだけ）。
- 外部の CDN・フォント・画像は使わない。`file://` で開いても動くこと。
- 物理量の自動算出（a・g・T・ω を答えとして出す）は入れない。出すのはフィッティングの係数と R² まで。
- 画面は日本語。
- 生徒の端末は Windows タブレット（Surface Go）・iPad・Chromebook・スマホ。
- 動画は 40 秒まで。それより長い動画は受け付けない。

## モード

- タブ：① 撮影・トラッキング（1 動画 → 2 解析する時間範囲 → 3 原点・軸・スケール → 4 トラッキング → 5 出力）／② グラフ（［グラフを並べる］／［動画と一緒にグラフを再生する］）／③ 解析（フィッティング・残差・自由選択グラフ）／④ ストロボ画像／補足：誤差の要因の例／謝意。
- 実験は 10 個まで（実験 1〜10）。複数物体は 3 つまで。
- 右上のスイッチ：複数物体の運動・色マーカーの自動追跡・メニュー：左・使い方と時間算出法・教員用。
- **課題モード**
  - 先生が「教員用」から［課題ファイルを書き出す（先生用）］で作る。アプリ全体と動画と設定が 1 枚の HTML に入る。
  - 生徒が開くと「4. トラッキング」から始まる。
  - 先生が決められること：自動追跡の ON／OFF、N、物体の数・質量、スケール。「JSON で提出」は既定 OFF。
  - 自動保存は課題ごとに分かれる。
  - 課題ファイルの中のアプリは書き出したときの版のまま。直したら `_src/motion-analysis/kadai/rebuild_kadai.js` で作り直す（作り直すときは上の samples/ の決まり）。

## 画面と操作の約束（毎回守る）

- 次に押すボタンはオレンジで光らせる。最初の画面では［サンプルから］も光らせ、動画エリアにサンプルのリンクを出す。
- `.todo`（いまやること）は赤字 `#c0392b`、頭に ➡。
- 動画の上の知らせ：動画の左 1/3・高さ 40 % に出す。動画の枠が 420px 未満のときは上のまん中に出す。物体にかぶるときは右 1/3 に出す。左はしの「つまみ」でドラッグして脇によけられる。
- 大きな知らせは、どこかをクリックしたら消す。動画の中のクリックは「消すだけ」に使い、記録には使わない。
- 入力欄のある画面は、外側をクリックしても閉じない。
- **勝手にスクロールしない**（4 に進んだとき、スケールの確認のとき）。
- クリックできる所はカーソルを指の形にする。
- 記録の約束：解析範囲の終わりまで N コマに満たない残りは記録しない。手で記録しているときは、次の位置を予測しない。自動追跡は、かならず探索半径を決めてから始める。
- 「1 回分トラッキングを取り消す」は赤。ストロボ画像は作っている途中で中止できる。
- ドラッグで大きさを変えられる所：① の動画｜表のさかいめ、② のグラフの右下の角、② のグラフ｜動画のさかいめ、左のパネル、動画の下の辺。
- 「使い方と時間算出法」「操作説明」「生徒向けのプリント」が実際の動きと合っているか、毎回最後に確かめる。
- **細かい画面の約束（約 100 項目）は `../_docs/motion-analysis_決めごと一覧.md`。** 画面を直す前に読む。
  （今は `experiment/Claude outputs/motion-analysis_決めごと一覧.md` と、動画解析のプロジェクト文書 `claude/motion-analysis_決めごと一覧.md` にある。）

## グラフと表の決まり

- グラフの操作は手順書（スキル）`experiment-graph-ui` に従う。
- 縦軸の最初の範囲は `autoYRange` で決める。位置（x・y）はデータに合わせる。速度・加速度・エネルギー・運動量は 0 を含める。画面・レポート PDF・Excel で同じ決め方にする。
- スケールフィットは横軸（t）を変えない。
- a の出し方：「v の差から計算」は時間の幅を Δt・3Δt・5Δt・自動から選ぶ（既定は Δt。「離す数」という言い方はしない）。「v–t の傾きから計算」は前後 5 点の直線フィット。
- Δt は 1 コマ分ではなく、N コマ分（記録した点の間隔）。
- 表示の単位は cm・cm/s・cm/s²。

## テストの方法

- `node build.js` → `node test/run_test.js`。今は 176 項目（A〜X）。**全部 OK を 2 回続けて**確かめる
  （自動追跡の比べっこは、まれに見失う回数が 1 回ゆれるので「結果が完全に一致」ではなくこれで判定する）。
- テストの動画は `test/*.webm` など（`proj.webm`・`proj2.webm`・`proj_gap.webm`・`shm.webm`・`shm_mid.webm`・`circ.webm`・`uni.webm`・`proj_as_mp4.mp4`。どれも 2〜9 KB の合成動画）。テストは `samples/` を使わない。
- `file://` の動画は canvas の色を読めないので、テストでは `blob:` にして渡す。Playwright の Chromium は H.264（MP4）を再生できない。
- Excel のテストに Python と openpyxl が要る。
- 課題ファイルを作り直したら `test/kadai_smoke.js` で 5 本を開いて確かめる。
- テストで `test/` にできるファイル（`_kadai_*.html`・`_out*.xlsx`・`_submit.json`・`_bench.json`・`shot_*.png`）は `.gitignore` に入れてある。

## まだ解決していないこと

- 使い方プリントの「② 動画と一緒に再生する」の写真が前の大きさ（4：6）のまま（`cart_real.webm` を作り直してから撮り直す）。
- `file://` で開くと、サンプル動画では色マーカーの追跡とストロボが使えない（公開ページなら使える）。
- HEVC の MOV を Windows で開いたときのコマの取りこぼし対策は、千葉さんの実機ではまだ確かめていない。
- 「動画と一緒に再生」で x と y の 2 列にするときは、グラフが 60 % まで小さくならない（9 割ほど）。
- 幅 320〜1440 の全部の幅での横スクロールの確認は、まだテストに入っていない（今は 390・1024・1366・1440 だけ）。
- 生徒用の使い方プリントの Word・PDF が `experiment/Claude outputs/` にある（GitHub に上がらない）。`_src/motion-analysis/guide/` に移す（公開用の写し `samples/kadai/tsukaikata.pdf` は届いている）。
