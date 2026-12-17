# Hibi Fit LP

架空のパーソナルジム「Hibi Fit」のランディングページです。ポートフォリオ用の練習作品です。

公開URL：https://ysmk243-gif.github.io/hibi-fit-lp/

`main` に送ると、`hibi-fit-lp/` フォルダが GitHub Pages に自動で公開されます（`.github/workflows/pages.yml`）。

## フォルダ

- `hibi-fit-lp/` … サイト本体（HTML / CSS / JS / WebP 写真）。`index.html` をブラウザで開くと見られます。
- `hibi-fit-design.html` … 元のデザイン見本
- `images/` … 写真の元データ（`raw/` は生成した元画像）
- `tools/` … 日本語の改行位置を整えるスクリプト（BudouX）

## 改行の調整

文言を変えたら、次を実行すると `<wbr>` を入れ直します。

```bash
cd tools && npm install && npm run wbr
```
