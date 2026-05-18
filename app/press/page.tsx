import Link from "next/link";

export default function PressPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-900">
        ← Back
      </Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Press kit</h1>

      <section className="mt-6 space-y-6 text-sm text-zinc-700">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">One-line</h2>
          <p>
            Hallucination Shield is a free, open-source verifier that
            paste-checks every citation in a legal brief against CourtListener,
            GovInfo, and Justia in under a minute &mdash; and returns a
            court-ready PDF attorneys can attach to their filing.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Why now</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>1,455+</strong> documented AI-hallucination cases in
              attorney filings as of May 2026 (Damien Charlotin&apos;s public
              database).
            </li>
            <li>
              <strong>$145,000+</strong> in attorney sanctions imposed in Q1
              2026 alone for fabricated AI citations.
            </li>
            <li>
              <strong>$110,000</strong> &mdash; the single largest such sanction
              (Brigandi, D. Or., April 2026): 23 fabricated cases plus 8
              invented quotes.
            </li>
            <li>
              <strong>300+</strong> federal judges have AI-disclosure standing
              orders as of early 2026.
            </li>
            <li>
              <strong>California Bar</strong> has proposed amendments to Rules
              of Professional Conduct 1.1, 1.4, 1.6, 3.3, 5.1, and 5.3 that
              codify a verify-every-output duty.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Founder quote</h2>
          <blockquote className="border-l-4 border-zinc-300 pl-4 italic">
            &ldquo;The legal AI market just split into five clusters. The top is
            consolidating around Harvey at $11B. The middle just got
            commoditized by open source. The courts are losing patience. And
            every lawyer who uses any of these tools now needs a seatbelt.
            That&apos;s what Hallucination Shield is. Free. MIT. Built in a
            day.&rdquo;
            <footer className="mt-2 not-italic text-zinc-600">
              &mdash; Stephane Boghossian, Head of Growth, HAQQ Legal AI
            </footer>
          </blockquote>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Quick facts</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Free, MIT-licensed, open source.</li>
            <li>
              GitHub:{" "}
              <a
                className="underline"
                href="https://github.com/sboghossian/hallucination-shield"
                target="_blank"
                rel="noopener noreferrer"
              >
                sboghossian/hallucination-shield
              </a>
            </li>
            <li>Live: hallucination-shield.dashable.dev</li>
            <li>
              Sources: CourtListener REST v4, GovInfo, Justia. No auth required
              for users.
            </li>
            <li>
              Output: Brigandi Shield Report (PDF) + JSON + disclosure cover
              sheet.
            </li>
            <li>Pricing: $0. Free tier 10 pages/month per anonymous user.</li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Contact</h2>
          <p>
            For LawSites / LawNext / Artificial Lawyer / Bloomberg Law / ABA
            Journal coverage requests:{" "}
            <a
              className="underline"
              href="mailto:stephane@haqq.ai?subject=Hallucination%20Shield%20%E2%80%94%20press"
            >
              stephane@haqq.ai
            </a>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
