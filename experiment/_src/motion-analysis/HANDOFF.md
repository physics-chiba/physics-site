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

### テストの結果（学校の PC・Windows、2026-12-15）：全部 OK にはなっていない

アプリは公開版と 1 バイトも違わず、テストの合否の条件は変えていない。

| ブラウザ | 結果 |
|---|---|
| Playwright の画面なし専用版（1 回目） | 169／176（不合格 7） |
| 同（2 回目） | 174／176（不合格 2） |
| この PC の Google Chrome（1 回） | 173／176（不合格 3） |
| Playwright の Chromium 本体 | 起動できない（`spawn UNKNOWN`） |

- 毎回不合格：V の「知らせは左 1/3・高さ 40 %」。「どちらで記録」の知らせの中心が 50.8 %（基準は 50 % 未満）。Windows の文字の大きさが理由と考えられる。
- 回によって不合格：コマの取りこぼしに左右される項目（S の「抜けている所は埋めない」、終わりのコマの 4 項目、自動追跡の見失い回数）。
