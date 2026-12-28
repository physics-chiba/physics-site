# wave.html（波動の基本性質）のソース

- `src/` … 分割ソース（ファイル名の順につなぐ）。`vendor/` … KaTeX（埋め込み用）
- ビルド：`node build.js` → `out/wave.html`。これを `wave/wave.html` に写す（`wave.html` を直接直さない）
- テスト：`python3 test/run_test.py`（2 回走らせて一致を見る）、`python3 test/phone.py`（スマホ）、`python3 test/sweep6.py`（⑥-2 の組み合わせを総当たり）、`python3 test/soak.py`（でたらめに押して再生）。Python の playwright が要る
- 経緯と決まりは `HANDOFF.md`
- もとにした部品：wave-basics（`wave/wave-basics_src.tar.gz`）。10・15・16・17・18 の css、32・40・42・45・47 の js、99_footer はそのまま写したもの
