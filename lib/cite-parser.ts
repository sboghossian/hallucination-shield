/**
 * Bluebook-ish citation parser.
 *
 * We intentionally do NOT try to match the full Bluebook grammar — we cover the
 * 90% case via regex (cases, USC, CFR) and surface anything ambiguous for an
 * optional Claude pass.
 *
 * Patterns:
 *   - Case: "Smith v. Jones, 123 F.3d 456, 460 (5th Cir. 2010)"
 *   - Statute: "42 U.S.C. § 1983" or "42 USC 1983"
 *   - Reg: "29 C.F.R. § 1604.11"
 */
import type {
  CaseCite,
  ParsedCite,
  RawCite,
  RegulationCite,
  StatuteCite,
} from "./types";

const CASE_REGEX =
  /([A-Z][A-Za-z'’\-.]+(?:\s+[A-Z][A-Za-z'’\-.]+)*(?:\s+(?:of|the|and|de|du|la|el|von|van)\s+[A-Z][A-Za-z'’\-.]+)*)\s+v\.\s+([A-Z][A-Za-z'’\-.]+(?:\s+[A-Z][A-Za-z'’\-.]+)*(?:\s+(?:of|the|and|de|du|la|el|von|van)\s+[A-Z][A-Za-z'’\-.]+)*),\s+(\d+)\s+([A-Z][A-Za-z.0-9]+(?:\s?[0-9]+d)?)\s+(\d+)(?:,\s+(\d+))?\s+\(([^)]+?)\s+(\d{4})\)/g;

const STATUTE_REGEX = /(\d+)\s+U\.?S\.?C\.?\s+§?\s?(\d+[A-Za-z0-9.\-()]*)/g;

const CFR_REGEX = /(\d+)\s+C\.?F\.?R\.?\s+§?\s?(\d+\.\d+[A-Za-z0-9\-()]*)/g;

function extractCases(text: string): CaseCite[] {
  const out: CaseCite[] = [];
  for (const m of text.matchAll(CASE_REGEX)) {
    const [
      whole,
      plaintiff,
      defendant,
      volume,
      reporter,
      page,
      pinpoint,
      court,
      year,
    ] = m;
    out.push({
      kind: "case",
      raw: whole,
      index: m.index ?? 0,
      caseName: `${plaintiff} v. ${defendant}`,
      volume,
      reporter,
      page,
      pinpoint,
      court: court.trim(),
      year,
    });
  }
  return out;
}

function extractStatutes(text: string): StatuteCite[] {
  const out: StatuteCite[] = [];
  for (const m of text.matchAll(STATUTE_REGEX)) {
    const [whole, title, section] = m;
    out.push({
      kind: "statute",
      raw: whole,
      index: m.index ?? 0,
      title,
      section,
    });
  }
  return out;
}

function extractRegs(text: string): RegulationCite[] {
  const out: RegulationCite[] = [];
  for (const m of text.matchAll(CFR_REGEX)) {
    const [whole, title, section] = m;
    out.push({
      kind: "regulation",
      raw: whole,
      index: m.index ?? 0,
      title,
      section,
    });
  }
  return out;
}

/**
 * Try to capture the surrounding sentence(s) as the proposition this cite
 * supports — and any nearby quoted strings as the quotes to verify.
 */
function attachContext(cite: RawCite, text: string): ParsedCite {
  const SENTENCE_WINDOW = 280;
  const start = Math.max(0, cite.index - SENTENCE_WINDOW);
  const end = Math.min(text.length, cite.index + cite.raw.length + 80);
  const window = text.slice(start, end);

  // Proposition: the sentence containing the cite (cut on previous "." before cite).
  const before = text.slice(start, cite.index);
  const lastPeriod = before.lastIndexOf(". ");
  const propStart = lastPeriod >= 0 ? start + lastPeriod + 2 : start;
  const after = text.slice(cite.index + cite.raw.length, end);
  const nextPeriod = after.indexOf(".");
  const propEnd =
    nextPeriod >= 0 ? cite.index + cite.raw.length + nextPeriod + 1 : end;
  const proposition = text
    .slice(propStart, propEnd)
    .replace(/\s+/g, " ")
    .trim();

  // Quoted strings inside the same window — straight or curly quotes.
  const quotedText: string[] = [];
  const quoteRegex = /[“"]([^“"”]{8,400})[”"]/g;
  for (const qm of window.matchAll(quoteRegex)) {
    quotedText.push(qm[1].trim());
  }

  return { ...cite, proposition, quotedText };
}

export function parseCites(text: string): ParsedCite[] {
  const raw: RawCite[] = [
    ...extractCases(text),
    ...extractStatutes(text),
    ...extractRegs(text),
  ];
  // Dedupe by raw substring + index
  const seen = new Set<string>();
  const deduped: RawCite[] = [];
  for (const c of raw) {
    const key = `${c.raw}|${c.index}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(c);
  }
  return deduped
    .sort((a, b) => a.index - b.index)
    .map((c) => attachContext(c, text));
}

/** Cheap page count — 1 page ≈ 3000 chars of plain text. */
export function estimatePageCount(text: string): number {
  return Math.max(1, Math.ceil(text.length / 3000));
}
