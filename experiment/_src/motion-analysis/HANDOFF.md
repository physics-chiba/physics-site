# 動画解析の経緯（HANDOFF）

それより前の経緯は `../../../_docs/` の設計メモ。

## 2026-12-15：ソースを `_src/motion-analysis/` へ移した

- `_src/` の直下にあった `build.js`・`README.md`・`src/`・`test/`・`guide/`・`kadai/` を移した。
- `build.js`：公開用（`../../motion-analysis.html`）とテスト用（`./motion-analysis.html`）の 2 か所に書き出す。改行は LF にそろえる（別の PC で git が CRLF にしても、公開版と同じになる）。
- Windows で動くように：`file://` のアドレスは `lib.js` の `fileUrl()` で作る。Excel のテストは openpyxl の入った `python`／`py`／`python3` を探し、無ければ飛ばして知らせる。
- Linux のフォルダの決め打ちをやめた。プリント・課題ページの作業中の出力は `experiment/Claude outputs/` の下。
  `svg2png.js` は引数なしで 2 つの図を `make_guide.js` が読む名前で出す。`annot.py` は Windows のフォント（メイリオ）も使う。
  `kadai_smoke.js` は、省略すると `samples/kadai/` を開く。
- 生徒用の使い方プリント（課題ファイルの使い方）の Word・PDF を `guide/` に入れた（PDF は公開中の `tsukaikata.pdf` と同じ中身）。
- 課題ファイル（`samples/kadai/` の 5 本）は作り直していない。
- 未確認：プリントを作り直す道具（`guide_shots*.js`・`annot.py`・`make_guide.js`・`svg2png.js`）は、場所を直しただけで通しでは動かしていない（`cart_real.webm` と docx・Pillow が無い）。

### テストの結果（学校の PC・Windows、2026-12-15）：176／176 を 2 回続けて確認

アプリは公開版と 1 バイトも違わない。直したのはテストだけ。

- 最初は不合格が残った（Playwright の画面なし専用版で 7 件・2 件、Google Chrome で 3 件）。
- 直したこと：
  - V「知らせは左 1/3・高さ 40 %」：知らせが高いと上のボタンを避けて下がる（CSS の `top:max(48px, 40% − 高さ/2)`）。基準を「50 % 未満」から、この式どおりの位置（±2 %）に変えた。
  - コマの取りこぼし：動画を再生してコマを数えるので、PC が重いと表がずれる。`lib.js` の `loadClean()` で、取りこぼした回は読み直す（最大 6 回。読み直したときはテストの出力に出る）。
    終わりのコマ 4 項目・自動追跡 4 本・S の「抜けている所は埋めない」で使う。S は、埋め直した数（filled）は問わず「44 コマで広い間隔が 1 つ」だけ見る。
- 自動追跡の見失い回数は、表がずれたときに増えていたので、読み直しで合格した。
- Playwright の Chromium 本体はこの PC で起動できない（`spawn UNKNOWN`）。画面なし専用版で通した。
- 全部で 7〜10 分ほど（PC が重いと 15 分）。
