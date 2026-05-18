import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { verifyBrief } from "@/lib/verify";
import {
  MONTHLY_PAGE_LIMIT,
  checkAndConsume,
  ipFromHeaders,
} from "@/lib/rate-limit";
import { BrigandiShieldReport } from "@/lib/pdf/brigandi-shield-report";
import { DisclosureCoverSheet } from "@/lib/pdf/disclosure-cover-sheet";
import { estimatePageCount } from "@/lib/cite-parser";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface VerifyBody {
  text: string;
  briefTitle?: string;
  inputSource?: "paste" | "pdf-upload";
  judgeName?: string;
  courtName?: string;
}

async function extractTextFromPdf(buf: ArrayBuffer): Promise<string> {
  const mod = await import("pdf-parse");
  const { PDFParse } = mod;
  const parser = new PDFParse({ data: new Uint8Array(buf) });
  const result = await parser.getText();
  await parser.destroy();
  return result.text ?? "";
}

async function readBody(
  req: NextRequest,
): Promise<{ body?: VerifyBody; err?: string }> {
  const ctype = req.headers.get("content-type") ?? "";
  if (ctype.includes("multipart/form-data")) {
    const fd = await req.formData();
    const file = fd.get("file");
    const briefTitle = (fd.get("briefTitle") as string | null) ?? undefined;
    const judgeName = (fd.get("judgeName") as string | null) ?? undefined;
    const courtName = (fd.get("courtName") as string | null) ?? undefined;
    if (!(file instanceof File)) return { err: "file field required" };
    const buf = await file.arrayBuffer();
    const text = await extractTextFromPdf(buf);
    return {
      body: {
        text,
        briefTitle: briefTitle ?? file.name.replace(/\.pdf$/i, ""),
        inputSource: "pdf-upload",
        judgeName,
        courtName,
      },
    };
  }
  try {
    const body = (await req.json()) as VerifyBody;
    return { body };
  } catch {
    return { err: "invalid JSON body" };
  }
}

export async function POST(req: NextRequest) {
  const { body, err } = await readBody(req);
  if (err || !body) {
    return NextResponse.json({ error: err ?? "invalid body" }, { status: 400 });
  }

  const text = (body.text ?? "").trim();
  if (!text) {
    return NextResponse.json({ error: "text is required" }, { status: 400 });
  }
  if (text.length > 400_000) {
    return NextResponse.json(
      { error: "brief too large (>400k chars)" },
      { status: 413 },
    );
  }

  const ip = ipFromHeaders(req.headers);
  const pages = estimatePageCount(text);
  const quota = checkAndConsume(ip, pages);
  if (!quota.allowed) {
    return NextResponse.json(
      {
        error: "quota exceeded",
        message: `Free tier is ${MONTHLY_PAGE_LIMIT} pages/month. Used ${quota.used}.`,
        quota,
      },
      { status: 429 },
    );
  }

  const report = await verifyBrief(text, {
    briefTitle: body.briefTitle,
    inputSource: body.inputSource ?? "paste",
  });

  let pdfBase64: string | null = null;
  let coverBase64: string | null = null;
  try {
    const pdfBuf = await renderToBuffer(
      <BrigandiShieldReport report={report} />,
    );
    pdfBase64 = pdfBuf.toString("base64");
    const coverBuf = await renderToBuffer(
      <DisclosureCoverSheet
        judgeName={body.judgeName}
        courtName={body.courtName}
        inputHash={report.inputHash}
      />,
    );
    coverBase64 = coverBuf.toString("base64");
  } catch (renderErr) {
    logger.error("pdf render failed", { err: String(renderErr) });
  }

  return NextResponse.json({
    report,
    pdfBase64,
    coverBase64,
    quota,
  });
}
