# UrlViewer Plugins

UrlViewer 向けプラグインの配布・運用ポリシーを管理するリポジトリです。  
このリポジトリ自体は「プラグイン一覧の親」で、各プラグインは個別リポジトリを submodule として管理する想定です。

## 方針
- 公開対象のプラグインのみをこのリポジトリで扱います。
- 非公開プラグインの実体・名称・識別子はこのリポジトリに含めません。
- 非公開プラグインは、別の private リポジトリで管理します。

## 構成

```text
UrlViewer-Plugins/
└─ <plugin-name>/    # 各ディレクトリは submodule（個別プラグインrepo）
```

## 収録プラグイン（現時点）

### `url-extractor-input-plugin`
- plugin id: `com.urlviewer.plugin.input.url-extractor`
- capability: `input-panel`
- entry: `./dist/index.js`
- 用途:
  - ログ、メモ、URL一覧などの雑多テキストから `http/https` URL を抽出
  - `url=` / `src=` / `redirect=` などのクエリ埋め込みURLも展開
  - 重複URLを除外

## UrlViewer-App へ Git導入するときのURL

App 側の `installFromGit` は「クローンしたリポジトリのルートに `plugin.json` がある」ことを前提にしています。  
そのため導入時はこの親リポジトリではなく、各プラグインの個別リポジトリURLを指定してください。

例:
- `https://github.com/URLViewer/UrlViewer-Plugin-URL-Extractor.git`
