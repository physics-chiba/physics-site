# 探究ページ共通の部品（tankyuu/_src/_common）

statistics（データ分析を学ぼう）と analysis_simple（統計分析ツール）の 2 つのページで同じものを使う。どちらの build.js も、ここのファイルを読みこんで 1 枚の HTML にする。

| ファイル | 中身 |
|---|---|
| `tk.css` | 見た目（黒×青のヒーロー、上に固定した帯：ホーム・章のタブ、節のカード、ボタン、数の箱、表、節の番号を左上に残す `.secpin`、相関係数のめやすの帯） |
| `tk_stats.js` | 計算（t 分布の密度 `tpdf`（2026-12-21）、平均値・中央値・最頻値・四分位数［数学Ⅰ］・分散と標準偏差［n で割る］・相関係数・回帰直線・Welch の t 検定［p 値は正則化不完全ベータ関数］・きりのよい目もり） |
| `tk_ui.js` | 図を画面の大きさで描く `TK.canvas`、章のタブとアドレス（`#章-節`）の `TK.chapters`、`TK.secpin`、左右の仕切りをドラッグする `TK.splitters`（2026-12-21）、トースト |
| `tk_plot.js` | グラフ（ヒストグラム［柱はすきまなし］・箱ひげ図＋点＋平均値・散布図＋回帰直線・散布図を平均の線で 4 つに分ける `quadrants`（2026-12-21）） |
| `99_footer.html` | 共通フッター（GoatCounter と ▶ スタートを光らせるスクリプト）。`elemag/_src/meter-bridge/src/99_footer.html` の写し。**一字も変えない** |

- タブの名前は `<span class="tl">長い名前</span><span class="ts">短い名前</span>` と書くと、幅 960px 以下で短い名前になる。
- ここを直したら、2 つのページの build.js を両方動かし、両方を確かめる。
- p 値は、scipy（`scipy.stats.ttest_ind(equal_var=False)`）と 10 けたまで一致することを確かめてある（2026-12-20）。
