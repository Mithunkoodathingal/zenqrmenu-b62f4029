/**
 * Public-menu auto-translation for restaurant customers.
 *
 * Uses the free MyMemory translation API (no key required, ~5000 chars/day per IP).
 * Results are cached in sessionStorage so the same dish only translates once per language.
 */

const CACHE_KEY = "zenqr_tr_cache_v1";
const ENDPOINT = "https://api.mymemory.translated.net/get";

type CacheShape = Record<string, Record<string, string>>; // { [lang]: { [text]: translation } }

function readCache(): CacheShape {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as CacheShape) : {};
  } catch {
    return {};
  }
}

function writeCache(c: CacheShape) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(c));
  } catch {
    /* ignore quota */
  }
}

/** Strip MyMemory's "MYMEMORY WARNING" / no-match leftovers. */
function clean(translated: string, original: string): string {
  if (!translated) return original;
  const t = translated.trim();
  if (!t) return original;
  if (/MYMEMORY WARNING/i.test(t)) return original;
  if (t.toLowerCase() === original.toLowerCase()) return original;
  return t;
}

async function translateOne(text: string, targetLang: string, sourceLang = "en"): Promise<string> {
  const url = `${ENDPOINT}?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(sourceLang)}|${encodeURIComponent(targetLang)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("translate_failed");
  const data = (await res.json()) as { responseData?: { translatedText?: string } };
  const translated = data?.responseData?.translatedText || "";
  return clean(translated, text);
}

/**
 * Translate many strings to `targetLang`. Returns a map original->translated.
 * Uses cache and limits concurrency to be polite to the free API.
 */
export async function translateMany(
  texts: string[],
  targetLang: string,
  sourceLang = "en"
): Promise<Record<string, string>> {
  const unique = Array.from(new Set(texts.map((t) => (t || "").trim()).filter(Boolean)));
  const out: Record<string, string> = {};
  if (!targetLang || targetLang === sourceLang || targetLang === "en") {
    for (const t of unique) out[t] = t;
    return out;
  }

  const cache = readCache();
  const langCache = (cache[targetLang] ||= {});

  const todo: string[] = [];
  for (const t of unique) {
    if (langCache[t] !== undefined) out[t] = langCache[t];
    else todo.push(t);
  }

  // Run in small batches of 4 in parallel
  const BATCH = 4;
  for (let i = 0; i < todo.length; i += BATCH) {
    const slice = todo.slice(i, i + BATCH);
    const results = await Promise.all(
      slice.map((t) =>
        translateOne(t, targetLang, sourceLang)
          .then((r) => ({ t, r }))
          .catch(() => ({ t, r: t }))
      )
    );
    for (const { t, r } of results) {
      langCache[t] = r;
      out[t] = r;
    }
    // persist incrementally so partial progress survives reloads
    writeCache(cache);
  }

  return out;
}

/** Lookup a previously translated string from cache (synchronous). */
export function getCached(text: string, targetLang: string): string | undefined {
  if (!targetLang || targetLang === "en") return text;
  const cache = readCache();
  return cache[targetLang]?.[text];
}
