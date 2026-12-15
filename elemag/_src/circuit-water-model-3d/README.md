# circuit-water-model-3d のソース

電気回路 〜電位は「高さ」、電流は「水の流れの強さ」〜（`elemag/circuit-water-model-3d.html`）の元のソース。

## 何から何を作るか

- `src/` の部品を決まった順につないで、1 枚の HTML にする。KaTeX は `src/vendor/` のものを埋め込む（完全オフライン）。
- 書き出し先は **`../../circuit-water-model-3d.html`（公開している本番のファイル）**。

## 作り直す手順

```
node build.js
```
（Windows の PowerShell なら `./build.ps1` でも同じ。`build.ps1` は UTF-8（BOM つき）のまま保存する。）

## 気をつけること

- 本番の HTML を直接さわらない。`src/` を直して作り直す。
- 共通フッター `src/99_footer.html` は一字も変えない。
- 一括の正規表現置換はしない。
- 経緯・約束ごとは `HANDOFF.md`（それより前は `../../../_docs/circuit-water-model-3d_設計メモ.md`）。
- 2026-12-15 に `elemag/Claude outputs/circuit-water-model_src.zip` から移した。移したとき、作り直した HTML が本番と 1 バイトも違わないことを確かめた。
