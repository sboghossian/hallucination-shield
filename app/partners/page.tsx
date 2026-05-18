import Link from "next/link";

export default function PartnersPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-900">
        ← Back
      </Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">
        Partners — E&amp;O carriers
      </h1>
      <p className="mt-3 text-zinc-700">
        For ALPS, Lawyers Mutual, CNA, and other lawyer professional liability
        insurers: in 2026, AI-related exclusions are starting to appear on
        E&amp;O policies. Insurers we&apos;ve spoken to want two things from
        their insureds: (a) a defensible record that AI output was independently
        verified, and (b) a one-page firm policy reflecting that.
      </p>

      <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">What we offer</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-zinc-700">
          <li>
            <strong>Audit-grade verification log</strong> — every cite, source,
            quote check, and semantic check captured in a SHA-256-stamped PDF
            (Brigandi Shield Report).
          </li>
          <li>
            <strong>Standing-order disclosure cover sheet</strong> — court-ready
            template attorneys can attach to filings to satisfy AI-disclosure
            standing orders in 25+ federal districts.
          </li>
          <li>
            <strong>Free for your insureds</strong> — we&apos;re open source and
            MIT-licensed. No procurement cycle, no security review, no
            enterprise contract.
          </li>
          <li>
            <strong>Co-branded landing pages</strong> — your logo, your URL, the
            same tool.
          </li>
        </ul>
      </section>

      <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Reach out</h2>
        <p className="mt-2 text-sm text-zinc-700">
          Email Stephane at{" "}
          <a
            className="underline"
            href="mailto:stephane@haqq.ai?subject=Hallucination%20Shield%20%E2%80%94%20E%26O%20partnership"
          >
            stephane@haqq.ai
          </a>
          . We&apos;ll send the press kit, the technical write-up, and a sample
          report. We&apos;re looking for two carrier partners in the first 90
          days.
        </p>
      </section>
    </main>
  );
}
