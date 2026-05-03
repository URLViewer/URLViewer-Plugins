import type { PluginManifestV1, RendererPluginDefinition } from "@urlviewer/plugin-sdk";

const manifest: PluginManifestV1 = {
  id: "com.urlviewer.plugin.input.url-extractor",
  name: "URL Extractor Input Plugin",
  version: "1.0.0",
  apiVersion: "1.0.0",
  entry: "./dist/index.js",
  capabilities: ["input-panel"],
  description: {
    summary: "雑多なテキストからURLを抽出して登録候補に変換します。",
    detailed:
      "ログ、メモ、WebページURLなどのテキストから http/https URL を抽出し、重複を除外して返します。url= や src= クエリ内に埋め込まれたURLの抽出にも対応します。",
  },
  author: {
    name: "URLViewer Team",
  },
  homepage: "https://github.com/URLViewer/UrlViewer-Plugin-URL-Extractor",
  repository: "https://github.com/URLViewer/UrlViewer-Plugin-URL-Extractor",
  license: "MIT",
};

const EMBEDDED_URL_QUERY_KEYS = [
  "url",
  "src",
  "source",
  "target",
  "redirect",
  "redirect_url",
  "stream",
  "playurl",
  "m3u8",
];

function trimCandidate(raw: string): string {
  return raw
    .trim()
    .replace(/^["'(<\[]+/, "")
    .replace(/[>"')\],.;!?]+$/, "");
}

function tryNormalizeUrl(value: string): string | null {
  try {
    return new URL(value).toString();
  } catch {
    return null;
  }
}

function decodeURIComponentSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function decodeRecursively(value: string, maxDepth: number): string {
  let current = value;
  for (let i = 0; i < maxDepth; i += 1) {
    const decoded = decodeURIComponentSafe(current);
    if (decoded === current) {
      break;
    }
    current = decoded;
  }
  return current;
}

function collectEmbeddedUrls(url: string): string[] {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return [];
  }

  const collected: string[] = [];
  for (const key of EMBEDDED_URL_QUERY_KEYS) {
    const values = parsed.searchParams.getAll(key);
    for (const value of values) {
      const decoded = decodeRecursively(value, 3);
      const normalized = tryNormalizeUrl(decoded);
      if (normalized) {
        collected.push(normalized);
      }
    }
  }
  return collected;
}

function extractUrls(input: string): string[] {
  if (typeof input !== "string" || input.trim().length === 0) {
    return [];
  }

  const pattern = /https?:\/\/[^\s"'<>]+/gi;
  const rawCandidates = input.match(pattern) || [];

  const unique: Record<string, true> = Object.create(null);
  const urls: string[] = [];

  const enqueue = (candidate: string): void => {
    const normalized = tryNormalizeUrl(trimCandidate(candidate));
    if (!normalized || unique[normalized]) {
      return;
    }

    unique[normalized] = true;
    urls.push(normalized);

    const embedded = collectEmbeddedUrls(normalized);
    for (const embeddedUrl of embedded) {
      if (unique[embeddedUrl]) {
        continue;
      }
      unique[embeddedUrl] = true;
      urls.push(embeddedUrl);
    }
  };

  for (const candidate of rawCandidates) {
    enqueue(candidate);
  }

  return urls;
}

const urlExtractorInputPlugin: RendererPluginDefinition = {
  id: manifest.id,
  manifest,
  runtime: {
    input: {
      panel: {
        title: "URL Extractor",
        description: "ログやテキストからURLを抽出します。",
        inputLabel: "抽出元テキスト",
        inputPlaceholder: "ログ、メモ、URL一覧を貼り付け",
        submitLabel: "抽出して登録",
      },
      resolveToVideoSources: async (input) => extractUrls(input),
    },
  },
};

export default urlExtractorInputPlugin;
