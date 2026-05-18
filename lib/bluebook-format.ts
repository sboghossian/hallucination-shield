/**
 * Normalize parsed citations to Bluebook 21st-ed-ish form.
 *
 * Cases:   "Smith v. Jones, 123 F.3d 456, 460 (5th Cir. 2010)"
 * Statute: "42 U.S.C. § 1983 (2018)"
 * Reg:     "29 C.F.R. § 1604.11 (2024)"
 */
import type {
  CaseCite,
  ParsedCite,
  RegulationCite,
  StatuteCite,
} from "./types";

function isCase(c: ParsedCite): c is CaseCite & ParsedCite {
  return c.kind === "case";
}
function isStatute(c: ParsedCite): c is StatuteCite & ParsedCite {
  return c.kind === "statute";
}
function isReg(c: ParsedCite): c is RegulationCite & ParsedCite {
  return c.kind === "regulation";
}

export function toBluebook(cite: ParsedCite): string {
  if (isCase(cite)) {
    const name = cite.caseName.replace(/\s+/g, " ").trim();
    const pin = cite.pinpoint ? `, ${cite.pinpoint}` : "";
    return `${name}, ${cite.volume} ${cite.reporter} ${cite.page}${pin} (${cite.court} ${cite.year}).`;
  }
  if (isStatute(cite)) {
    return `${cite.title} U.S.C. § ${cite.section}.`;
  }
  if (isReg(cite)) {
    return `${cite.title} C.F.R. § ${cite.section}.`;
  }
  return cite.raw;
}
