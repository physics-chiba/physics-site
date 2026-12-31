# acoustic-wave.html（音波）のソース

- `src/` … 分割ソース（ファイル名の順につなぐ）。`vendor/` … KaTeX（埋め込み用）
- ビルド：`node build.js` → `out/acoustic-wave.html`。これを `wave/acoustic-wave.html` に写す（`acoustic-wave.html` を直接直さない）
- テスト：`python3 test/run_test.py`（2 回同時に走らせて一致を見る）。Python の playwright が要る
- 経緯と決まりは `HANDOFF.md`
