# meter-bridge のソース

メートルブリッジ（`elemag/meter-bridge.html`）の元のソース。

## 何から何を作るか

- `src/` の部品を決まった順につないで、1 枚の HTML にする。KaTeX は `vendor/` のものを埋め込む（完全オフライン）。
- 書き出し先は **`../../meter-bridge.html`（公開している本番のファイル）**。
- `src/` にファイルを足したら、`build.js` の CSS・JS の並びにも足す。

## 作り直す手順

```
node build.js
```

テスト：`test/verify.py`・`test/shot.py`（Python の Playwright。本番の `elemag/meter-bridge.html` を開く）。

## 気をつけること

- 本番の HTML を直接さわらない。`src/` を直して作り直す。
- 共通フッター `src/99_footer.html` は一字も変えない。
- 経緯・約束ごとは `docs/meter-bridge_設計メモ.md`。これからの経緯もそこに書き足す。
- 2026-12-15 に `elemag/Claude outputs/meter-bridge_src.zip` から移した。zip には `vendor/`（KaTeX）が入っていなかったので、本番の HTML から取り出して入れた。
  移したとき、作り直した HTML が本番と 1 バイトも違わないことを確かめた。
