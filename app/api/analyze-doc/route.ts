// app/api/analyze-doc/route.ts
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { ollamaGenerateSlow } from "@/lib/ollama"; // <-- use the slow-safe helper

/** Config */
const CHUNK_SIZE = 8000;
const MAX_INPUT_CHARS = 120_000;

/** Helpers */
function normalize(s: string) {
  return (s || "")
    .replace(/\r/g, "\n").replace(/\s+\n/g, "\n")
    .replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}
function chunkText(t: string, n = CHUNK_SIZE) {
  const out: string[] = [];
  for (let i = 0; i < t.length; i += n) out.push(t.slice(i, i + n));
  return out;
}

/** Robust PDF extract: normal -> pagerender fallback */
async function extractText(buffer: Buffer): Promise<string> {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const pdfParse: any = require("pdf-parse");

  try {
    const res = await pdfParse(buffer);
    const text = normalize(res?.text || "");
    if (text.length > 0) return text;
  } catch {}

  try {
    const res2 = await pdfParse(buffer, {
      pagerender: async (pageData: any) => {
        const textContent = await pageData.getTextContent();
        const line = (textContent.items || [])
          .map((it: any) => (it && it.str ? it.str : ""))
          .join(" ");
        return line.replace(/[ ]{2,}/g, " ").trim();
      },
    });
    return normalize(res2?.text || "");
  } catch {}

  return "";
}

/** LLM calls (use slow-safe) */
async function summarizeChunk(txt: string) {
  const prompt = `
Summarize this legal document excerpt in ≤ 120 words.
Cover briefly: parties, key facts/timeline, issues, statutes/Articles invoked, and relief sought.
Neutral tone; do NOT predict outcomes.

EXCERPT:
${txt}
`.trim();
  return (await ollamaGenerateSlow(prompt)).trim();
}

async function mergeSummaries(parts: string[]) {
  const prompt = `
Merge the following partial summaries into one cohesive case summary (≤ 180 words).
Include: parties, key facts/timeline, issues, statutes/Articles invoked, relief sought. Neutral tone.

PARTIAL SUMMARIES:
${parts.map((p, i) => `(${i + 1}) ${p}`).join("\n\n")}
`.trim();
  return (await ollamaGenerateSlow(prompt)).trim();
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ ok: false, error: "No file uploaded. Field must be 'file'." }, { status: 400 });
    }

    const name = (file as any).name || "document.pdf";
    const type = (file as any).type || "";
    if (!/application\/pdf/i.test(type) && !/\.pdf$/i.test(name)) {
      return NextResponse.json({ ok: false, error: "Unsupported file. Please upload a PDF." }, { status: 400 });
    }

    const ab = await file.arrayBuffer();
    const buffer = Buffer.from(ab);

    let text = await extractText(buffer);
    text = normalize(text);

    if (!text) {
      return NextResponse.json({ ok: false, error: "No extractable text found in this PDF." }, { status: 200 });
    }

    if (text.length > MAX_INPUT_CHARS) {
      text = text.slice(0, MAX_INPUT_CHARS);
    }
    const chunks = chunkText(text, CHUNK_SIZE);

    const partials: string[] = [];
    for (const c of chunks) {
      const s = await summarizeChunk(c);
      if (s) partials.push(s);
    }
    const summary = partials.length === 1 ? partials[0] : await mergeSummaries(partials);

    return NextResponse.json({ ok: true, summary, meta: { chars: text.length, chunks: chunks.length, name } });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Document analysis failed." }, { status: 200 });
  }
}
