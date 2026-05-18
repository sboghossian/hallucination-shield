/**
 * Verifier orchestrator.
 *
 * For each parsed cite:
 *   1. Look up the underlying authority (CourtListener → GovInfo → Justia).
 *   2. If text is retrievable, fuzzy-match any quoted strings.
 *   3. Ask Claude whether the document actually supports the proposition.
 *   4. Roll up to a verdict: green / yellow / red.
 *
 * If ANTHROPIC_API_KEY is missing we degrade gracefully — the existence check
 * still runs; the semantic step is recorded as "unknown".
 */
import crypto from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import type {
  CaseCite,
  CiteVerdict,
  ParsedCite,
  RegulationCite,
  SourceLookupResult,
  StatuteCite,
  VerificationReport,
  Verdict,
} from "./types";
import { estimatePageCount, parseCites } from "./cite-parser";
import { toBluebook } from "./bluebook-format";
import { lookupCase } from "./sources/courtlistener";
import { lookupRegulation, lookupStatute } from "./sources/govinfo";
import { lookupCaseOnJustia } from "./sources/justia";
import { logger } from "./logger";

const MODEL = "claude-sonnet-4-6";

function sha256(s: string): string {
  return crypto.createHash("sha256").update(s).digest("hex");
}

function makeClient(): Anthropic | null {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    logger.warn("ANTHROPIC_API_KEY missing — semantic checks will be skipped");
    return null;
  }
  return new Anthropic({ apiKey: key });
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function fuzzyContains(haystack: string, needle: string): boolean {
  if (!haystack || !needle) return false;
  const H = normalize(haystack);
  const N = normalize(needle);
  if (N.length < 8) return false;
  if (H.includes(N)) return true;
  // 70%-overlap window check for paraphrase tolerance.
  const tokens = N.split(" ");
  if (tokens.length < 4) return false;
  const window = tokens.slice(0, Math.min(tokens.length, 10)).join(" ");
  return H.includes(window);
}

async function semanticCheck(
  client: Anthropic | null,
  cite: ParsedCite,
  source: SourceLookupResult,
): Promise<{ verdict: CiteVerdict["semanticSupport"]; reasoning: string }> {
  if (!client)
    return {
      verdict: "unknown",
      reasoning: "Semantic check skipped (no API key).",
    };
  if (!source.fullText)
    return { verdict: "unknown", reasoning: "No source text retrieved." };
  if (!cite.proposition)
    return {
      verdict: "unknown",
      reasoning: "No proposition extracted from brief.",
    };

  const docExcerpt = source.fullText.slice(0, 25_000);
  const prompt = `You are a meticulous appellate clerk checking whether a cited authority actually supports the proposition asserted in a legal brief.

PROPOSITION FROM THE BRIEF:
"""${cite.proposition}"""

CITED AUTHORITY (${source.canonicalTitle ?? cite.raw}):
"""${docExcerpt}"""

Reply ONLY with a single line of JSON, no prose, in this exact shape:
{"support":"supports|contradicts|off-point","why":"one short sentence"}`;

  try {
    const resp = await client.messages.create({
      model: MODEL,
      max_tokens: 200,
      messages: [{ role: "user", content: prompt }],
    });
    const text = resp.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch)
      return { verdict: "unknown", reasoning: text.slice(0, 200) };
    const parsed = JSON.parse(jsonMatch[0]) as { support: string; why: string };
    const v =
      parsed.support === "supports" ||
      parsed.support === "contradicts" ||
      parsed.support === "off-point"
        ? (parsed.support as "supports" | "contradicts" | "off-point")
        : "unknown";
    return { verdict: v, reasoning: parsed.why ?? "" };
  } catch (err) {
    logger.warn("semantic check failed", { err: String(err) });
    return { verdict: "unknown", reasoning: "Semantic check errored." };
  }
}

async function lookupOne(cite: ParsedCite): Promise<SourceLookupResult> {
  if (cite.kind === "case") {
    const cl = await lookupCase(cite as CaseCite & ParsedCite);
    if (cl.found) return cl;
    return await lookupCaseOnJustia(cite as CaseCite & ParsedCite);
  }
  if (cite.kind === "statute")
    return await lookupStatute(cite as StatuteCite & ParsedCite);
  if (cite.kind === "regulation")
    return await lookupRegulation(cite as RegulationCite & ParsedCite);
  return { found: false, provider: "none" };
}

function rollUp(
  source: SourceLookupResult,
  quoteChecks: { quote: string; matched: boolean }[],
  semantic: CiteVerdict["semanticSupport"],
): { verdict: Verdict; reasons: string[] } {
  const reasons: string[] = [];
  let verdict: Verdict = "green";

  if (!source.found) {
    reasons.push(
      "Authority not found in CourtListener / GovInfo / Justia. Likely fabricated.",
    );
    return { verdict: "red", reasons };
  }
  reasons.push(`Authority located via ${source.provider}.`);

  const missedQuotes = quoteChecks.filter((q) => !q.matched);
  if (missedQuotes.length > 0) {
    reasons.push(
      `${missedQuotes.length} quoted passage(s) not found in the source text — possible misquote.`,
    );
    verdict = "red";
  } else if (quoteChecks.length > 0) {
    reasons.push(
      `All ${quoteChecks.length} quoted passage(s) located in source.`,
    );
  }

  if (semantic === "contradicts") {
    reasons.push(
      "Semantic check: the cited authority appears to CONTRADICT the proposition.",
    );
    verdict = "red";
  } else if (semantic === "off-point") {
    reasons.push(
      "Semantic check: the cited authority is OFF-POINT for this proposition.",
    );
    if (verdict === "green") verdict = "yellow";
  } else if (semantic === "supports") {
    reasons.push(
      "Semantic check: the cited authority supports the proposition.",
    );
  } else if (semantic === "unknown") {
    reasons.push("Semantic check skipped or inconclusive.");
    if (verdict === "green") verdict = "yellow";
  }

  return { verdict, reasons };
}

export async function verifyBrief(
  text: string,
  opts: { briefTitle?: string; inputSource: "paste" | "pdf-upload" },
): Promise<VerificationReport> {
  const cites = parseCites(text);
  const client = makeClient();
  const verdicts: CiteVerdict[] = [];

  for (const cite of cites) {
    const source = await lookupOne(cite);
    const quoteChecks =
      cite.quotedText?.map((q) => ({
        quote: q,
        matched: !!source.fullText && fuzzyContains(source.fullText, q),
      })) ?? [];
    const sem = await semanticCheck(client, cite, source);
    const { verdict, reasons } = rollUp(source, quoteChecks, sem.verdict);
    verdicts.push({
      cite,
      verdict,
      reasons,
      source,
      bluebook: toBluebook(cite),
      quoteChecks,
      semanticSupport: sem.verdict,
      semanticReasoning: sem.reasoning,
    });
  }

  const counts = { green: 0, yellow: 0, red: 0 };
  for (const v of verdicts) counts[v.verdict] += 1;

  return {
    inputHash: sha256(text),
    generatedAt: new Date().toISOString(),
    pageCount: estimatePageCount(text),
    totalCites: verdicts.length,
    verdictCounts: counts,
    cites: verdicts,
    briefTitle: opts.briefTitle,
    inputSource: opts.inputSource,
  };
}
