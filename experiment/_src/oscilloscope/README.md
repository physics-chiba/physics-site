# oscilloscope.html（オシロスコープ）のソース

- `src/` … 分割ソース（ファイル名の順につなぐ）。計算は `30_dsp.js`・`35_vowel.js`、マイクは `40_audio.js`、描画は `50_draw.js`、操作は `70_ui.js`
- ビルド：`node build.js` → `experiment/oscilloscope.html`。完成版を直接直さない
- テスト（Playwright が要る。音は計算で作り、Chromium の「にせのマイク」に入れる）
  - `node test/run_test.js` … 計算・マイク・操作（約 1 分）
  - `node test/shots.js` … 8 つの画面の大きさで、段のずれ・はみ出しを調べ、画面を撮る（`test/_shots/`）
  - `node test/long.js` … 10 分動かし続ける
- 経緯と決めごとは `HANDOFF.md`
