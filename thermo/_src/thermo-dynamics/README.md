# thermo-dynamics のソース

熱力学 〜 気体分子運動論と熱機関 〜（`thermo/thermo-dynamics.html`）の元のソース。

## 何から何を作るか

- `src/` の部品を決まった順につないで、1 枚の HTML にする。KaTeX は `src/katex.css`・`src/katex.js` を埋め込む（完全オフライン）。
- 書き出し先は 2 か所（**2027 年 1 月末まで**。`../../CLAUDE.md`）：
  - `../../thermo-dynamics.html`（`thermo/`。本物）
  - `../../../mechanics/thermo-dynamics.html`（同じもの）

## 作り直す手順

```
node build.js
```

テスト（Python の Playwright）：`python test/sweep.py`・`python test/txtover.py`・`python test/hscroll.py`。どれを何回走らせるかは、直したことの大きさで分ける（`../../../CLAUDE.md` §5 の ①〜③）。
③ 章の図の大きさを変えたら `opscroll.py`、節へ飛ぶ仕組みを変えたら `landing.py` も。
ページの場所と出力先は `test/tdpath.py`。ふだんは `thermo/thermo-dynamics.html` を開き、スクリーンショットは `thermo/Claude outputs/td-test/` に出る。
別のページ（mechanics/ の版や公開ページ）を開くときは、環境変数 `TD_URL` にアドレスを入れる。

経緯は `HANDOFF.md`（2026-12-16 から。それより前は Claude のプロジェクトの設計メモ）。

## 気をつけること

- 本番の HTML を直接さわらない。`src/` を直して作り直す。
- 共通フッター `src/99_footer.html` は一字も変えない（無ければ build.js が止まる）。
- 一括の正規表現置換はしない。
- 2026-12-15 に `mechanics/Claude outputs/thermo-dynamics_src.zip`（r38）から移した。両方の公開版と 1 バイトも違わないことを確かめた。
  テストの png は入れていない。`test/` のうち `r3a.py` などの番号つきは、その回の確認用で、毎回は走らせない。
