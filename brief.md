# Hallucination Shield — build brief

## What shipped

- Full Next.js 16 app with paste-in textarea + PDF upload
- Cite parser (cases, USC, CFR) with sentence-context proposition extraction
- Multi-source lookup orchestrator: CourtListener v4 (primary), GovInfo, Justia (fallback)
- Quote fuzzy-match against retrieved source text
- Claude semantic check ("does this case support this proposition?")
- Verdict roll-up: green / yellow / red with reasoning bullets
- Bluebook normalizer
- Brigandi Shield Report PDF generator (cover, verdict pills, per-cite block with reasons, Rule 1.1 attestation, SHA-256 input hash, footer)
- Standing-order AI-disclosure cover sheet PDF generator (judge / court fields populated from form)
- IP-hashed rate limit (10 pages/month per anon, in-memory v0)
- `/demo` page with the Brigandi-pattern brief preloaded + copy button
- `/about` page (mission, mechanism, what we do not do)
- `/partners` page (ALPS / Lawyers Mutual / CNA pitch with contact)
- `/press` page (kit with founder quote, quick facts, contact)
- README, LICENSE (MIT), CHANGELOG, DEPLOY.md, .env.example
- LAUNCH-LAWYERTALK.md launch post draft in Stephane's voice
- wrangler.toml for Cloudflare Pages deploy

## Pre-flight at time of build

- `gh auth status`: ✓ authed as sboghossian
- `wrangler whoami`: ✗ not authed (run `wrangler login`)
- `ANTHROPIC_API_KEY`: ✗ missing in shell env

## What this means for ship

- Code, repo creation, and push will succeed.
- Deploy to Cloudflare Pages requires `wrangler login` first (one-time interactive).
- Live semantic checks require `ANTHROPIC_API_KEY` set as a Pages secret. Without it, every cite caps at yellow and the report says so.

## What's stubbed / next

- Rate limit is in-memory; swap to Cloudflare KV when Pages is bound (one Map → KV swap in `lib/rate-limit.ts`).
- shadcn/ui was skipped in favor of plain Tailwind — fine for v0.1, but the component primitives can be added later for cleaner forms.
- Caselaw Access Project: not a live API as of 2024-25; CourtListener mirrors most of CAP, so we rely on CL primary + Justia scrape fallback.
- The semantic-check prompt is single-shot. v0.2 could re-prompt with the specific quoted-passage window when one is present.
- PDF text extraction client-side: works via `pdf-parse` in the browser; server-side would be more robust for large files.
- Brigandi case demo paragraph is illustrative, not the real attorney's brief. We do not republish identifying client information.

## Known TS strictness items

- `pdf-parse` lacks types — there is a runtime `require` workaround; consider adding `@types/pdf-parse` or a local declaration file if the build complains.

## Deploy commands (copy/paste)

```bash
cd /Users/stephanemacmini/Documents/Code/hallucination-shield
pnpm install
pnpm pages:build
wrangler login                                    # one-time
wrangler pages secret put ANTHROPIC_API_KEY --project-name=hallucination-shield
wrangler pages deploy .vercel/output/static --project-name=hallucination-shield --branch=main
wrangler pages domain add hallucination-shield.dashable.dev --project-name=hallucination-shield
```
