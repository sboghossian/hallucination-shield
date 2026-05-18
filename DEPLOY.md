# Deploy to Cloudflare Pages (hallucination-shield.dashable.dev)

This MVP is set up for Cloudflare Pages via `@cloudflare/next-on-pages`.

## Pre-reqs

- `wrangler` CLI installed: `npm i -g wrangler`
- Cloudflare account that owns `dashable.dev` (or any zone you'll attach)
- `ANTHROPIC_API_KEY` set as a Pages secret (or the app degrades — see below)

## One-time

```bash
wrangler login
```

## Each deploy

```bash
pnpm install
pnpm pages:build
wrangler pages deploy .vercel/output/static \
  --project-name=hallucination-shield \
  --branch=main
```

That writes a preview URL like `hallucination-shield-<hash>.pages.dev`. To attach the production domain:

```bash
wrangler pages domain add hallucination-shield.dashable.dev \
  --project-name=hallucination-shield
```

In the Cloudflare dashboard you can confirm the DNS CNAME and TLS cert.

## Secrets

```bash
wrangler pages secret put ANTHROPIC_API_KEY --project-name=hallucination-shield
# optionally
wrangler pages secret put IP_HASH_SALT --project-name=hallucination-shield
```

## What happens without ANTHROPIC_API_KEY

- Cite parsing still works (it's regex-based).
- CourtListener / GovInfo / Justia lookups still work (no auth required).
- Quote fuzzy-match still works.
- The semantic check ("does this case support this proposition?") is **skipped** and recorded as `"unknown"` in the report. Yellow verdicts proliferate. Red verdicts (fabricated cites, missed quotes) are unaffected.

## Local dev

```bash
pnpm install
pnpm dev   # http://localhost:3000
```
