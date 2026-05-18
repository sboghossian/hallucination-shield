/**
 * GovInfo client for USC + CFR.
 *
 * GovInfo has a JSON API at https://api.govinfo.gov/ that requires an API key,
 * but the public search at https://www.govinfo.gov/app/ does not. We use the
 * collections API where possible and fall back to constructing canonical URLs.
 */
import type { RegulationCite, SourceLookupResult, StatuteCite } from "../types";
import { logger } from "../logger";

const UA =
  "HallucinationShield/0.1 (+https://hallucination-shield.dashable.dev)";

let lastCall = 0;
async function throttle(): Promise<void> {
  const now = Date.now();
  const wait = Math.max(0, 600 - (now - lastCall));
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastCall = Date.now();
}

async function fetchText(url: string): Promise<string | null> {
  try {
    await throttle();
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) {
      logger.warn("govinfo non-ok", { url, status: res.status });
      return null;
    }
    return await res.text();
  } catch (err) {
    logger.error("govinfo fetch failed", { url, err: String(err) });
    return null;
  }
}

/**
 * Look up a USC section. We hit the Cornell LII fallback (more reliable for
 * plaintext than GovInfo's HTML) and surface the GovInfo canonical URL.
 */
export async function lookupStatute(
  cite: StatuteCite,
): Promise<SourceLookupResult> {
  const lii = `https://www.law.cornell.edu/uscode/text/${cite.title}/${encodeURIComponent(cite.section)}`;
  const html = await fetchText(lii);
  if (!html) {
    return { found: false, provider: "govinfo" };
  }
  const text = stripHtml(html);
  const found =
    /U\.?S\.?\s*Code|United States Code/i.test(text) && text.length > 200;
  return {
    found,
    canonicalTitle: `${cite.title} U.S.C. § ${cite.section}`,
    url: lii,
    fullText: found ? text.slice(0, 80_000) : undefined,
    provider: "govinfo",
  };
}

export async function lookupRegulation(
  cite: RegulationCite,
): Promise<SourceLookupResult> {
  const url = `https://www.ecfr.gov/current/title-${cite.title}/section-${encodeURIComponent(cite.section)}`;
  const html = await fetchText(url);
  if (!html) return { found: false, provider: "govinfo" };
  const text = stripHtml(html);
  const found =
    /Code of Federal Regulations|eCFR|Title\s+\d+/i.test(text) &&
    text.length > 200;
  return {
    found,
    canonicalTitle: `${cite.title} C.F.R. § ${cite.section}`,
    url,
    fullText: found ? text.slice(0, 80_000) : undefined,
    provider: "govinfo",
  };
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#xa7;/gi, "§")
    .replace(/&#167;/g, "§")
    .replace(/\s+/g, " ")
    .trim();
}
