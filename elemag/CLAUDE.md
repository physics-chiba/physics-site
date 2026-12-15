# elemag（電磁気）

全ページ共通のルールは `../CLAUDE.md`。ここは電磁気のページだけの約束。

## ページ

| ページ | 元のソース | メモ |
|---|---|---|
| `circuit-water-model-3d.html`（電気回路 〜電位は「高さ」、電流は「水の流れの強さ」〜） | `_src/circuit-water-model-3d/` | 経緯は `_src/circuit-water-model-3d/HANDOFF.md` |
| `meter-bridge.html`（メートルブリッジ） | `_src/meter-bridge/` | 作成中。モードの構成は光電効果のページ（`../atomic/photoelectric-effect.html`）に似せる。経緯は `_src/meter-bridge/docs/meter-bridge_設計メモ.md` |

## circuit-water-model-3d の約束

- アドレス：`#dc`・`#cl`・`#ac` でタブを開く、`#preset=名前` でプリセット、`#c=…` で共有回路。トップページや生徒に配ったアドレスがあるので書き方を変えない。
- 共通フッターの目次とコンテンツ一覧に出す章は「1 シミュレーション」「2 このシミュレーションで注目してほしいこと」だけ（補足のカードは削除済み）。
- 「アニメーションを終える（最初に戻る）」ボタンは赤。オレンジで塗るのは ▶ スタート系のボタンだけ。
- 立体図の既定の視点は az −1.45・tilt 0.42（ヒーローも同じ角度）。
- 注目カードの下の欄外に、参考にしたソフト（稲垣惇史氏「3Dcircuit-www」、北村俊樹氏「キルヒホッフ」）の記載がある。消さない。
- 図（回路図・立体図・グラフ）を変えないはずの修正では、全 28 プリセットで前の版とピクセルで比べる（アニメを止めて比べる）。

## ソースについて

- 2 ページとも 2026-12-15 に `Claude outputs/` の zip から `_src/` に移した（作り直した HTML が本番と 1 バイトも違わないことを確かめた）。
  `build.js` は公開している `elemag/<ページ名>.html` に直接書き出す。
- `Claude outputs/` の zip（circuit-water-model_src.zip・meter-bridge_src.zip）は古い控え。もう使わない・更新しない。
- **Surface の `sakuseityuu` にある古いソースは一切使わない**（千葉さんの指示）。
