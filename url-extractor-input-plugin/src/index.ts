import manifest from "../plugin.json";
import type { RendererPluginDefinition } from "@m3u8viewer/plugin-sdk";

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

  const unique = new Set<string>();
  const urls: string[] = [];

  const enqueue = (candidate: string): void => {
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
