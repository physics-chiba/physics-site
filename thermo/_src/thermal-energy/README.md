# thermal-energy のソース

熱とエネルギー（`thermo/thermal-energy.html`）の元のソース。

## 何から何を作るか

- `src/` の部品を決まった順につないで、1 枚の HTML にする。KaTeX は `src/katex.css`・`src/katex.js` を埋め込む（完全オフライン）。
- 書き出し先は 2 か所（**2027 年 1 月末まで**。`../../CLAUDE.md`）：
  - `../../thermal-energy.html`（`thermo/`。本物）
  - `../../../mechanics/thermal-energy.html`（同じもの）

## 作り直す手順

```
node build.js
```

## 気をつけること

- 本番の HTML を直接さわらない。`src/` を直して作り直す。
- 共通フッター `src/99_footer.html` は一字も変えない（無ければ build.js が止まる）。
- 一括の正規表現置換はしない。
- 2026-12-15 に `mechanics/Claude outputs/thermal-energy_src.zip`（r30）から移した。両方の公開版と 1 バイトも違わないことを確かめた。
- テスト（Python の Playwright）：`python test/sweep.py`・`python test/txtover.py`・`python test/hscroll.py`（2026-12-17 に thermo-dynamics から写した）。どれを何回走らせるかは、直したことの大きさで分ける（`../../../CLAUDE.md` §5 の ①〜③）。
  ページの場所と出力先は `test/tepath.py`。ふだんは `thermo/thermal-energy.html` を開き、スクリーンショットは `thermo/Claude outputs/te-test/` に出る。別のページを開くときは環境変数 `TE_URL`。
- それより前のテスト（`te1.py` など）は、まだ Linux の場所（`/home/claude/te/…`）と Chrome の場所（`/usr/bin/google-chrome`）が決め打ちのまま。使う前に直す。
- 経緯は `HANDOFF.md`（2026-12-17 から。それより前は Claude のプロジェクトの設計メモ）。
