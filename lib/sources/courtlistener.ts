/**
 * CourtListener REST v4 client.
 *
 * Docs: https://www.courtlistener.com/help/api/rest/
 * No auth required for low-volume reads. We honor 1 req/sec to be polite.
 */
import type { CaseCite, SourceLookupResult } from "../types";
import { logger } from "../logger";

const BASE = "https://www.courtlistener.com/api/rest/v4";
const UA =
  "HallucinationShield/0.1 (+https://hallucination-shield.dashable.dev)";

let lastCall = 0;
async function throttle(): Promise<void> {
  const now = Date.now();
  const wait = Math.max(0, 1000 - (now - lastCall));
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastCall = Date.now();
}

interface ClusterSearchHit {
  caseName?: string;
  absolute_url?: string;
  citation?: string[];
  cluster_id?: number;
  id?: number;
  dateFiled?: string;
}

interface SearchResponse {
  results?: ClusterSearchHit[];
}

interface OpinionResult {
  plain_text?: string;
  html?: string;
  html_lawbox?: string;
  html_columbia?: string;
}

interface ClusterResult {
  sub_opinions?: string[];
  absolute_url?: string;
  case_name?: string;
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    await throttle();
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
    });
    if (!res.ok) {
      logger.warn("courtlistener non-ok", { url, status: res.status });
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    logger.error("courtlistener fetch failed", { url, err: String(err) });
    return null;
  }
}

async function fetchText(url: string): Promise<string | null> {
  try {
    await throttle();
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

/**
 * Look up a case by its reporter citation, e.g. "123 F.3d 456".
 */
export async function lookupCase(cite: CaseCite): Promise<SourceLookupResult> {
  if (!cite.volume || !cite.reporter || !cite.page) {
    return { found: false, provider: "courtlistener" };
  }
  const citationString = `${cite.volume} ${cite.reporter} ${cite.page}`;
  const url = `${BASE}/search/?type=o&citation=${encodeURIComponent(citationString)}&format=json`;
  const data = await fetchJson<SearchResponse>(url);
  if (!data?.results || data.results.length === 0) {
    return { found: false, provider: "courtlistener" };
  }
  const hit = data.results[0];
  const absolute = hit.absolute_url
    ? `https://www.courtlistener.com${hit.absolute_url}`
    : undefined;

  // Try to fetch the cluster -> first opinion text.
  let fullText: string | undefined;
  if (hit.cluster_id) {
    const cluster = await fetchJson<ClusterResult>(
      `${BASE}/clusters/${hit.cluster_id}/?format=json`,
    );
    const opUrl = cluster?.sub_opinions?.[0];
    if (opUrl) {
      const op = await fetchJson<OpinionResult>(
        opUrl.includes("format=") ? opUrl : `${opUrl}?format=json`,
      );
      fullText =
        op?.plain_text ||
        stripHtml(op?.html || op?.html_lawbox || op?.html_columbia || "");
    }
  }

  return {
    found: true,
    canonicalTitle: hit.caseName,
    url: absolute,
    fullText: fullText || undefined,
    provider: "courtlistener",
  };
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const __testables = { fetchJson, fetchText };
