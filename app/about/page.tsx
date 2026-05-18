import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-900">
        ← Back
      </Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">
        About Hallucination Shield
      </h1>

      <section className="prose prose-zinc mt-6 max-w-none text-zinc-700">
        <h2>Why this exists</h2>
        <p>
          As of Q1 2026, US courts have imposed more than{" "}
          <strong>$145,000</strong> in attorney sanctions over fabricated
          AI-generated case citations. Damien Charlotin&apos;s public
          AI-hallucination database tracks <strong>1,455+</strong> documented
          cases and rising. In April 2026, an Oregon federal judge imposed{" "}
          <strong>$110,000</strong> on a single attorney — the largest such
          sanction on record — for filing a brief with 23 fabricated citations
          and 8 invented quotes.
        </p>
        <p>
          Hallucination Shield is the seatbelt. Paste your brief, get back a
          per-cite verdict and a court-ready paper trail. Built in a day, free
          forever, open source under MIT.
        </p>

        <h2>How it works</h2>
        <ol>
          <li>
            We parse every citation in the brief (cases, USC, CFR, secondary
            sources) with regex and a Claude fallback for ambiguous shapes.
          </li>
          <li>
            For each cite, we query CourtListener (v4 REST API), GovInfo, and
            Justia as fallback. We pull the full opinion or statute text when
            available.
          </li>
          <li>
            We fuzzy-match every quoted passage from the brief against the
            source text to catch invented quotes.
          </li>
          <li>
            We ask Claude whether the cited authority actually supports the
            proposition asserted in the surrounding sentence — catching
            &ldquo;real cite, wrong holding&rdquo; errors.
          </li>
          <li>
            We render a <strong>Brigandi Shield Report</strong> PDF: per-cite
            verdict table, full reasoning log, Rule 1.1 attestation block, and a
            SHA-256 hash of the input for chain of custody. We also generate a
            standing-order disclosure cover sheet so you can attach the report
            to your filing.
          </li>
        </ol>

        <h2>What we do not do</h2>
        <ul>
          <li>
            We do not store your brief. The verification runs against the text
            you submit and returns the report. Nothing is retained server-side
            after the request completes.
          </li>
          <li>
            We do not replace your independent verification. ABA Model Rule 1.1,
            Rule 3.3, and California&apos;s 2026 verify-every-output amendment
            all require <em>you</em> to confirm citations. This tool assists; it
            does not substitute.
          </li>
          <li>We do not give legal advice. We are software, not a lawyer.</li>
        </ul>

        <h2>Open source</h2>
        <p>
          MIT license. Code on GitHub at{" "}
          <a
            href="https://github.com/sboghossian/hallucination-shield"
            target="_blank"
            rel="noopener noreferrer"
          >
            sboghossian/hallucination-shield
          </a>
          . Issues, PRs, and forks welcome. If you build a vertical fork
          (immigration, family, IP), file an issue so we can link to it.
        </p>
      </section>
    </main>
  );
}
