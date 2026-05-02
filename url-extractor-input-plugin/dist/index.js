"use strict";

const manifest = require("../plugin.json");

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

function trimCandidate(raw) {
  return raw
    .trim()
    .replace(/^["'(<\[]+/, "")
    .replace(/[>"')\],.;!?]+$/, "");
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

  const unique = new Set();
  const urls = [];

  const enqueue = (candidate) => {
    const normalized = tryNormalizeUrl(trimCandidate(candidate));
    if (!normalized || unique.has(normalized)) {
      return;
    }

    unique.add(normalized);
    urls.push(normalized);

    const embedded = collectEmbeddedUrls(normalized);
    for (const embeddedUrl of embedded) {
      if (unique.has(embeddedUrl)) {
        continue;
      }
      unique.add(embeddedUrl);
      urls.push(embeddedUrl);
    }
  };

  for (const candidate of rawCandidates) {
    enqueue(candidate);
  }

  return urls;
}

const plugin = {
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

module.exports = plugin;
module.exports.default = plugin;
