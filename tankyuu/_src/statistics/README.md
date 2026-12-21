# statistics（データ分析を学ぼう）のソース

## 何から何を作るか
- `src/00_head.html`・`src/10_page.css`・`src/20_body.html`・`src/50_app.js`：このページの部品
- `parts/soccer.json`：④-1 のサッカーのデータ（出典：総務省「統計資料・高校生向け」第1部 8ページ、2013 年 J1 リーグ）。build.js が `50_app.js` の `__SOCCER__` の所に入れる
- `../_common/`：探究ページ共通の見た目・計算・図・共通フッター（`../_common/README.md`）
- `build.js` を動かすと、1 枚にまとめて `tankyuu/statistics.html`（公開する 1 枚）を作る

## 作り直す手順
1. 直すのは `src/`・`parts/`・`../_common/`（公開している `tankyuu/statistics.html` を直接直さない）
2. このフォルダで `node build.js`
3. 確かめる：
   - ページのエラー 0、外への読みこみ 0
   - 幅 320〜1440px で横スクロールなし（表の中も）
   - アドレスで開いて、見出しが帯の下端＋24px に来る
   - ⑤-1 の「記録」と Enter キー
   - 左右の仕切りのドラッグ（つまみを動かすと図もかき直す）
