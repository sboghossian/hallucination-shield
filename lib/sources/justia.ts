/**
 * Justia fallback scraper.
 *
 * Used only when CourtListener returns no hit. Polite rate-limit and a
 * descriptive user-agent. We do not crawl — we hit a single deterministic
 * URL per cite.
 */
import type { CaseCite, SourceLookupResult } from "../types";
import { logger } from "../logger";

const UA =
  "HallucinationShield/0.1 (+https://hallucination-shield.dashable.dev; OSS cite verifier)";

let lastCall = 0;
async function throttle(): Promise<void> {
  const now = Date.now();
  const wait = Math.max(0, 1000 - (now - lastCall));
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastCall = Date.now();
}

export async function lookupCaseOnJustia(
  cite: CaseCite,
): Promise<SourceLookupResult> {
  if (!cite.caseName) return { found: false, provider: "justia" };
  const q = encodeURIComponent(
    `${cite.caseName} ${cite.volume ?? ""} ${cite.reporter ?? ""} ${cite.page ?? ""}`.trim(),
  );
  const searchUrl = `https://www.google.com/search?q=site:law.justia.com+${q}`;
  // We don't actually scrape Google; we just point the user at the Justia
  // search and mark not-found if CourtListener missed. Treat Justia as a
  // pointer of last resort in v0.
  try {
    await throttle();
    const probeUrl = `https://law.justia.com/search?cx=&q=${q}`;
    const res = await fetch(probeUrl, { headers: { "User-Agent": UA } });
    if (!res.ok) {
      return { found: false, provider: "justia", url: searchUrl };
    }
    const html = await res.text();
    const found = html
      .toLowerCase()
      .includes(cite.caseName.toLowerCase().split(" v.")[0].toLowerCase());
    return {
      found,
      canonicalTitle: cite.caseName,
      url: probeUrl,
      provider: "justia",
    };
  } catch (err) {
    logger.warn("justia probe failed", { err: String(err) });
    return { found: false, provider: "justia", url: searchUrl };
  }
}
