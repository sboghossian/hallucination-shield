"use client";

import { useState } from "react";
import type { VerificationReport, CiteVerdict } from "@/lib/types";

interface VerifyResponse {
  report: VerificationReport;
  pdfBase64: string | null;
  coverBase64: string | null;
  quota: {
    allowed: boolean;
    used: number;
    limit: number;
    remaining: number;
    resetsAt: number;
  };
}

function verdictPill(v: CiteVerdict["verdict"]) {
  if (v === "green")
    return "bg-emerald-100 text-emerald-800 border-emerald-300";
  if (v === "yellow") return "bg-amber-100 text-amber-800 border-amber-300";
  return "bg-rose-100 text-rose-800 border-rose-300";
}

function verdictLabel(v: CiteVerdict["verdict"]): string {
  if (v === "green") return "VERIFIED";
  if (v === "yellow") return "REVIEW";
  return "DEFECT";
}

function downloadBase64(base64: string, filename: string): void {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadJson(obj: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(obj, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Home() {
  const [text, setText] = useState("");
  const [briefTitle, setBriefTitle] = useState("");
  const [judgeName, setJudgeName] = useState("");
  const [courtName, setCourtName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [pdfFile, setPdfFile] = useState<File | null>(null);

  function handlePdfUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      setError("Upload a PDF file.");
      return;
    }
    setError(null);
    setPdfFile(file);
    if (!briefTitle) setBriefTitle(file.name.replace(/\.pdf$/i, ""));
  }

  async function handleVerify() {
    if (!text.trim() && !pdfFile) {
      setError("Paste a brief or upload a PDF first.");
      return;
    }
    setError(null);
    setIsLoading(true);
    setResult(null);
    try {
      let res: Response;
      if (pdfFile) {
        const fd = new FormData();
        fd.append("file", pdfFile);
        if (briefTitle) fd.append("briefTitle", briefTitle);
        if (judgeName) fd.append("judgeName", judgeName);
        if (courtName) fd.append("courtName", courtName);
        res = await fetch("/api/verify", { method: "POST", body: fd });
      } else {
        res = await fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            briefTitle: briefTitle || undefined,
            inputSource: "paste",
            judgeName: judgeName || undefined,
            courtName: courtName || undefined,
          }),
        });
      }
      const data = (await res.json()) as VerifyResponse & { error?: string };
      if (!res.ok) {
        setError(data.error ?? `HTTP ${res.status}`);
        return;
      }
      setResult(data);
    } catch (err) {
      setError(String(err));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <header className="mb-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">
            Hallucination Shield
          </h1>
          <nav className="text-sm text-zinc-600 flex gap-4">
            <a className="hover:text-zinc-900" href="/demo">
              Demo
            </a>
            <a className="hover:text-zinc-900" href="/about">
              About
            </a>
            <a className="hover:text-zinc-900" href="/partners">
              Partners
            </a>
            <a className="hover:text-zinc-900" href="/press">
              Press
            </a>
            <a
              className="hover:text-zinc-900"
              href="https://github.com/sboghossian/hallucination-shield"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </nav>
        </div>
        <p className="mt-2 text-zinc-600">
          Paste a brief. Every cite verified against CourtListener, GovInfo, and
          Justia. Quotes fuzzy-matched. Propositions semantically checked. Out
          comes a <strong>Brigandi Shield Report</strong> PDF you can attach to
          your filing.
        </p>
        <p className="mt-2 text-sm text-zinc-500">
          Free. Open source. MIT. Not legal advice. Independent attorney review
          required &mdash; this tool assists Rule 1.1 compliance, it does not
          replace it.
        </p>
      </header>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <label className="flex flex-col text-sm">
            <span className="mb-1 text-zinc-700">Brief title (optional)</span>
            <input
              className="rounded border border-zinc-300 px-2 py-1.5 text-sm"
              value={briefTitle}
              onChange={(e) => setBriefTitle(e.target.value)}
              placeholder="MTD Opp — Case No. 24-cv-01234"
            />
          </label>
          <label className="flex flex-col text-sm">
            <span className="mb-1 text-zinc-700">Judge (optional)</span>
            <input
              className="rounded border border-zinc-300 px-2 py-1.5 text-sm"
              value={judgeName}
              onChange={(e) => setJudgeName(e.target.value)}
              placeholder="Hon. Jane Smith"
            />
          </label>
          <label className="flex flex-col text-sm">
            <span className="mb-1 text-zinc-700">Court (optional)</span>
            <input
              className="rounded border border-zinc-300 px-2 py-1.5 text-sm"
              value={courtName}
              onChange={(e) => setCourtName(e.target.value)}
              placeholder="N.D. Cal."
            />
          </label>
        </div>

        <div className="mt-4">
          <label className="flex flex-col text-sm">
            <span className="mb-1 text-zinc-700">Paste brief text</span>
            <textarea
              className="h-64 w-full rounded border border-zinc-300 p-3 font-mono text-sm"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="MEMORANDUM IN OPPOSITION..."
            />
          </label>
        </div>

        <div className="mt-3 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="text-sm text-zinc-600">
            <span className="mr-2">…or upload PDF:</span>
            <input
              type="file"
              accept="application/pdf"
              onChange={handlePdfUpload}
              className="text-sm"
            />
          </label>
          <button
            type="button"
            onClick={handleVerify}
            disabled={isLoading || !text.trim()}
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow disabled:bg-zinc-400"
          >
            {isLoading ? "Verifying…" : "Verify Brief"}
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-800">
            {error}
          </div>
        )}
      </section>

      {result && (
        <section className="mt-8 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold">Results</h2>
            <div className="text-sm text-zinc-600">
              {result.report.totalCites} cite
              {result.report.totalCites === 1 ? "" : "s"} ·{" "}
              {result.report.pageCount} page
              {result.report.pageCount === 1 ? "" : "s"} · Free-tier remaining:{" "}
              {result.quota.remaining}/{result.quota.limit}
            </div>
          </div>

          <div className="mb-4 flex gap-2 text-xs font-semibold">
            <span className="rounded bg-emerald-100 px-2 py-1 text-emerald-800">
              Verified: {result.report.verdictCounts.green}
            </span>
            <span className="rounded bg-amber-100 px-2 py-1 text-amber-800">
              Review: {result.report.verdictCounts.yellow}
            </span>
            <span className="rounded bg-rose-100 px-2 py-1 text-rose-800">
              Defect: {result.report.verdictCounts.red}
            </span>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            {result.pdfBase64 && (
              <button
                type="button"
                onClick={() =>
                  downloadBase64(
                    result.pdfBase64!,
                    "brigandi-shield-report.pdf",
                  )
                }
                className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white"
              >
                Download Brigandi Shield Report (PDF)
              </button>
            )}
            {result.coverBase64 && (
              <button
                type="button"
                onClick={() =>
                  downloadBase64(
                    result.coverBase64!,
                    "ai-disclosure-cover-sheet.pdf",
                  )
                }
                className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm"
              >
                Download Disclosure Cover Sheet (PDF)
              </button>
            )}
            <button
              type="button"
              onClick={() => downloadJson(result.report, "report.json")}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm"
            >
              Download JSON
            </button>
          </div>

          <ul className="space-y-3">
            {result.report.cites.map((v, i) => (
              <li
                key={i}
                className="rounded border border-zinc-200 bg-zinc-50 p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded border px-2 py-0.5 text-xs font-semibold ${verdictPill(v.verdict)}`}
                  >
                    {verdictLabel(v.verdict)}
                  </span>
                  <span className="font-medium">
                    {v.bluebook ?? v.cite.raw}
                  </span>
                  {v.source?.url && (
                    <a
                      className="text-xs text-blue-600 underline"
                      href={v.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      source
                    </a>
                  )}
                </div>
                <ul className="mt-2 ml-4 list-disc text-sm text-zinc-700">
                  {v.reasons.map((r, j) => (
                    <li key={j}>{r}</li>
                  ))}
                  {v.semanticReasoning && (
                    <li className="italic">Reasoning: {v.semanticReasoning}</li>
                  )}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="mt-12 border-t border-zinc-200 pt-4 text-xs text-zinc-500">
        Hallucination Shield · MIT · v0.1 · Not legal advice.
      </footer>
    </main>
  );
}
