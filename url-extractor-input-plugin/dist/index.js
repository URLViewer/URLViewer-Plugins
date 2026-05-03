// src/index.ts
var manifest = {
  id: "com.urlviewer.plugin.input.url-extractor",
  name: "URL Extractor Input Plugin",
  version: "1.0.0",
  apiVersion: "1.0.0",
  entry: "./dist/index.js",
  capabilities: ["input-panel"],
  description: {
    summary: "\u96D1\u591A\u306A\u30C6\u30AD\u30B9\u30C8\u304B\u3089URL\u3092\u62BD\u51FA\u3057\u3066\u767B\u9332\u5019\u88DC\u306B\u5909\u63DB\u3057\u307E\u3059\u3002",
    detailed: "\u30ED\u30B0\u3001\u30E1\u30E2\u3001Web\u30DA\u30FC\u30B8URL\u306A\u3069\u306E\u30C6\u30AD\u30B9\u30C8\u304B\u3089 http/https URL \u3092\u62BD\u51FA\u3057\u3001\u91CD\u8907\u3092\u9664\u5916\u3057\u3066\u8FD4\u3057\u307E\u3059\u3002url= \u3084 src= \u30AF\u30A8\u30EA\u5185\u306B\u57CB\u3081\u8FBC\u307E\u308C\u305FURL\u306E\u62BD\u51FA\u306B\u3082\u5BFE\u5FDC\u3057\u307E\u3059\u3002"
  },
  author: {
    name: "URLViewer Team"
  },
  homepage: "https://github.com/URLViewer/UrlViewer-Plugin-URL-Extractor",
  repository: "https://github.com/URLViewer/UrlViewer-Plugin-URL-Extractor",
  license: "MIT"
};
var EMBEDDED_URL_QUERY_KEYS = [
  "url",
  "src",
  "source",
  "target",
  "redirect",
  "redirect_url",
  "stream",
  "playurl",
  "m3u8"
];
function trimCandidate(raw) {
  return raw.trim().replace(/^["'(<\[]+/, "").replace(/[>"')\],.;!?]+$/, "");
}
function tryNormalizeUrl(value) {
  try {
    return new URL(value).toString();
  } catch {
    return null;
  }
}
function decodeURIComponentSafe(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
function decodeRecursively(value, maxDepth) {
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
function collectEmbeddedUrls(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return [];
  }
  const collected = [];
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
function extractUrls(input) {
  if (typeof input !== "string" || input.trim().length === 0) {
    return [];
  }
  const pattern = /https?:\/\/[^\s"'<>]+/gi;
  const rawCandidates = input.match(pattern) || [];
  const unique = /* @__PURE__ */ Object.create(null);
  const urls = [];
  const enqueue = (candidate) => {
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
var urlExtractorInputPlugin = {
  id: manifest.id,
  manifest,
  runtime: {
    input: {
      panel: {
        title: "URL Extractor",
        description: "\u30ED\u30B0\u3084\u30C6\u30AD\u30B9\u30C8\u304B\u3089URL\u3092\u62BD\u51FA\u3057\u307E\u3059\u3002",
        inputLabel: "\u62BD\u51FA\u5143\u30C6\u30AD\u30B9\u30C8",
        inputPlaceholder: "\u30ED\u30B0\u3001\u30E1\u30E2\u3001URL\u4E00\u89A7\u3092\u8CBC\u308A\u4ED8\u3051",
        submitLabel: "\u62BD\u51FA\u3057\u3066\u767B\u9332"
      },
      resolveToVideoSources: async (input) => extractUrls(input)
    }
  }
};
var index_default = urlExtractorInputPlugin;
export {
  index_default as default
};
