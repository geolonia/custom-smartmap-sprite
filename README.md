# Geolonia smartmap向けアイコンセット

地図用のSVGアイコンセットです。主に防災・施設・交通関連のアイコンを収録しています。

## 特徴

- 70以上の地図用SVGアイコン
- Retina対応（1x, 2x）のスプライトシート
- プレビュー用のWebページ付き
- 防災、施設、交通など、様々なカテゴリのアイコンを収録

## アイコンの命名規則

- ケバブケースを使用（例: `fire-hose-hanger`, `bicycle-rental-port`）
- 色の指定がある場合は末尾に追加（例: `bicycle-rental-port-green`, `public-facility-navy`）
- 番号がある場合は2桁で表記（例: `evacuation-shelter-01`, `stream-gauge-02`）
- スタイルを表す場合は末尾に追加（例: `speaker-filled`, `speaker-outlined`）

## 使い方

### スプライトシートの利用

スプライトシートは以下の4つのファイルで構成されています：
- `sprite.png` - 1x解像度のスプライト画像
- `sprite@2x.png` - 2x解像度のスプライト画像
- `sprite.json` - 1x解像度のスプライト情報
- `sprite@2x.json` - 2x解像度のスプライト情報

### プレビューの確認
https://geolonia.github.io/custom-smartmap-sprite/

### ビルド

`npm run build` で `icons/` の SVG からスプライトシートを `_site/` に作ります。
作った PNG は `scripts/optimize-sprite.js` で 256 色のパレット PNG に変換して軽くしています（塗りつぶしパターンの色を優先して残します）。
