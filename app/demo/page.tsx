"use client";

import { DEMO_BRIEF } from "@/lib/demo-brief";
import Link from "next/link";

export default function DemoPage() {
  function copy() {
    navigator.clipboard.writeText(DEMO_BRIEF);
  }
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <header className="mb-6">
        <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-900">
          ← Back
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Demo brief (Brigandi pattern)
        </h1>
        <p className="mt-2 text-zinc-600">
          This is a representative paragraph in the shape of the Oregon federal
          sanction order from April 2026 that imposed roughly $110,000 in
          sanctions on counsel for filing a brief containing ~23 fabricated
          AI-generated citations. Names and case numbers here are illustrative,
          not real client data. Copy the text, paste it into the home page, and
          hit <strong>Verify Brief</strong> to see what Hallucination Shield
          catches.
        </p>
      </header>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Sample text</h2>
          <button
            type="button"
            onClick={copy}
            className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white"
          >
            Copy to clipboard
          </button>
        </div>
        <pre className="overflow-x-auto whitespace-pre-wrap rounded bg-zinc-50 p-4 font-mono text-sm leading-6 text-zinc-800">
          {DEMO_BRIEF}
        </pre>
      </section>

      <section className="mt-8 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">What you should expect</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-zinc-700">
          <li>
            <strong>Verified (green):</strong> real, well-known cases that exist
            and support the proposition cited (e.g. Twombly, Iqbal, Harris,
            Erickson, Pearson).
          </li>
          <li>
            <strong>Defect (red):</strong> fabricated cases that do not exist in
            any database (the &ldquo;Brigandi&rdquo; case here is an
            illustrative invented citation in the same shape as the real Q1 2026
            Oregon sanction order; the Pham, Maldonado, and Cervantes entries
            are similarly representative).
          </li>
          <li>
            <strong>Review (yellow):</strong> the cite exists but the quoted
            language or the proposition mismatch the underlying authority.
          </li>
        </ul>
      </section>
    </main>
  );
}
