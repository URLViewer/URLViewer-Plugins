# URL Extractor Input Plugin

UrlViewer 向けの `input-panel` プラグインです。  
雑多なテキストから `http/https` URL を抽出し、登録候補へ変換します。

## plugin id
- `com.urlviewer.plugin.input.url-extractor`

## 機能
- 生テキストから URL 抽出
- `url=` / `src=` / `redirect=` などのクエリ内 URL 抽出
- 重複 URL 除外

## 収録ファイル
- `plugin.json`
- `dist/index.js`（導入時にそのまま実行される entry）
- `src/index.ts`（実装ソース）

## Git 導入（UrlViewer-App）
プラグイン管理 > 導入 > Git導入 で、このプラグインの個別リポジトリURLを指定します。
