# r/Lawyertalk launch post (draft)

Title: I built a free open-source cite verifier after the $110K Brigandi sanction. Here's how it works.

---

In April 2026 an Oregon federal judge sanctioned a lawyer **$110,000** for filing a brief with 23 fabricated case citations and 8 invented quotes. Q1 2026 alone saw over $145,000 in similar sanctions across US courts. Damien Charlotin's public database now tracks 1,455+ AI-hallucination cases.

If you use Claude, ChatGPT, Harvey, Mike, or any LLM in your practice, you already need a second pair of eyes on every cite. I built one and made it free.

**Hallucination Shield** — paste a brief, get a per-cite verdict in under a minute, plus a court-ready PDF you can attach to your filing.

How it works:

1. Parses every cite (cases, USC, CFR) from the brief.
2. Looks each one up in CourtListener (v4 REST), GovInfo, and Justia. Fabricated cites get flagged red.
3. Fuzzy-matches every quoted passage against the source text — catches invented quotes.
4. Asks Claude whether the cited authority actually supports the proposition in the surrounding sentence — catches "real case, wrong holding."
5. Outputs a **Brigandi Shield Report** PDF: verdict table, full reasoning log, ABA Model Rule 1.1 attestation language, SHA-256 hash of the input.
6. Includes a standing-order AI-disclosure cover sheet template for the 25+ federal districts that now require one.

What it is:

- Free. MIT. Open source. github.com/sboghossian/hallucination-shield
- No login. No data retention. 10 pages/month free tier per anonymous user.
- Not legal advice. It's a tool. You still verify.

What it isn't:

- A Harvey/Lexis/Westlaw replacement.
- A shield against your duty under Rule 1.1, Rule 3.3, or California's new verify-every-output rule. It assists your verification, it doesn't replace it.

Try the live demo (Brigandi-pattern brief preloaded): hallucination-shield.dashable.dev/demo

Feedback, PRs, and vertical forks welcome. If you want a state-specific or practice-specific build, file an issue.

— Stephane Boghossian, Head of Growth, HAQQ Legal AI
