# wave-basics.html（波の基礎）のソース

- `src/` … 分割ソース（ファイル名の順につなぐ）。`vendor/` … KaTeX（埋め込み用）
- ビルド：`node build.js` → `out/wave-basics.html`。これを `wave/wave-basics.html` に写す（完成版を直接直さない）
- テスト：`python3 test/run_test.py`（計算・物理の中身を変えたときは `--twice`）、`node test/phone.js`（スマホ。ページの場所が `/home/claude/wave/out/` と決め打ちなので、ほかの場所で動かすときは直す）。playwright が要る
- 経緯は `HANDOFF.md`。2026-12-27 より前の経緯は `physics-site/_docs/波の基礎ページ_進捗.md`
- 2026-12-27 に `wave/wave-basics_src.tar.gz` から移した（移した時点で公開中の HTML と完全に一致）。これからは、このフォルダが正本
