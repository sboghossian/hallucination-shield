# Changelog

## v0.1.0 — 2026-05-18

Initial public MVP.

- Bluebook-style citation parser (cases, statutes, CFR regs)
- CourtListener REST v4 client for case lookup + opinion text
- GovInfo client for statute / CFR lookup
- Justia fallback scraper with polite rate-limit
- Claude-powered semantic check (does the cited opinion actually support the proposition?)
- Brigandi Shield Report PDF output (cover page, per-cite verdicts, Rule 1.1 attestation, SHA-256 hash of input)
- Pre-formatted standing-order disclosure cover sheet
- Anonymous web UI (paste-in + PDF upload)
- 10 pages/month free tier (IP-hashed)
- Cloudflare Pages deploy config
- Pinned demo: Brigandi-pattern fabricated-citation paragraph
