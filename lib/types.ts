/**
 * Shared types across cite parser, sources, verifier, and PDF renderer.
 */

export type CiteKind =
  | "case"
  | "statute"
  | "regulation"
  | "secondary"
  | "unknown";

export type Verdict = "green" | "yellow" | "red";

export interface RawCite {
  /** The literal substring as it appeared in the brief. */
  raw: string;
  /** Best-effort classification. */
  kind: CiteKind;
  /** Index in the input text where the citation was matched. */
  index: number;
}

export interface CaseCite extends RawCite {
  kind: "case";
  caseName: string;
  volume?: string;
  reporter?: string;
  page?: string;
  pinpoint?: string;
  court?: string;
  year?: string;
}

export interface StatuteCite extends RawCite {
  kind: "statute";
  title: string;
  section: string;
}

export interface RegulationCite extends RawCite {
  kind: "regulation";
  title: string;
  section: string;
}

export interface ParsedCite extends RawCite {
  /** The cite's claimed proposition — the sentence/clause it supports in the brief. */
  proposition?: string;
  /** Any quoted text in the brief that was attributed to this cite. */
  quotedText?: string[];
}

export interface SourceLookupResult {
  /** Was a real document found? */
  found: boolean;
  /** Canonical title returned by the source. */
  canonicalTitle?: string;
  /** Source URL (CourtListener, GovInfo, Justia). */
  url?: string;
  /** Full plaintext of the opinion / statute / reg, if retrievable. */
  fullText?: string;
  /** Which source returned this. */
  provider: "courtlistener" | "govinfo" | "justia" | "none";
}

export interface CiteVerdict {
  cite: ParsedCite;
  verdict: Verdict;
  reasons: string[];
  source?: SourceLookupResult;
  /** Bluebook-normalized form of the citation. */
  bluebook?: string;
  /** Quote-accuracy findings: each quoted snippet matched / not matched. */
  quoteChecks?: { quote: string; matched: boolean }[];
  /** Claude's semantic check: does the cited document support the proposition? */
  semanticSupport?: "supports" | "contradicts" | "off-point" | "unknown";
  semanticReasoning?: string;
}

export interface VerificationReport {
  inputHash: string;
  generatedAt: string;
  pageCount: number;
  totalCites: number;
  verdictCounts: { green: number; yellow: number; red: number };
  cites: CiteVerdict[];
  /** Optional metadata supplied by the caller. */
  briefTitle?: string;
  /** Where the brief came from, e.g., "paste" or "pdf-upload". */
  inputSource: "paste" | "pdf-upload";
}
