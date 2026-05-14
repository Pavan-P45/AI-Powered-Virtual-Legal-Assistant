// app/api/predict-verdict/route.ts
export const runtime = "nodejs";
export const maxDuration = 10; // No need for 600 if your responses <2 mins

import { NextResponse } from "next/server";
import { ollamaGenerateSlow } from "@/lib/ollama";

function buildPrompt(summary: string, jurisdiction = "India") {
  return `
You are "AI-Legal assistant", a neutral legal analysis assistant.
Given ONLY the following case summary, estimate the MOST LIKELY verdict direction under ${jurisdiction} law.

IMPORTANT:
- Do NOT give legal advice.
- If information is insufficient, explicitly say so.
- If possible, cite exact statutes, articles, or landmark cases mentioned in the summary.
- Be concise and structured.
- Use this format:

**Likely Outcome**: ...
**Rationale (brief)**:
- ...
**Key Factors / Articles**:
- List relevant statutes/articles/cases cited in the summary
**Confidence**: ...
**Caveats**: ...

CASE SUMMARY:
"""
${summary}
"""
`.trim();
}


export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const summary = (body?.summary || "").toString().trim();
    let jurisdiction = (body?.jurisdiction || "India").toString().trim();

    if (summary.length < 80) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Due to limited information I can’t predict a likely verdict. Please upload a document and generate a summary first.",
        },
        { status: 200 }
      );
    }

    jurisdiction = jurisdiction.replace(/[^a-zA-Z0-9 \-]/g, "") || "India";

    const prompt = buildPrompt(summary, jurisdiction);

const answer = (
  await ollamaGenerateSlow(prompt, {
    model: "llama3.2:1b", // fastest model
    options: {
      temperature: 0.2,
      num_predict: 180,     // HARD CAP → makes it fast
      top_k: 20,
      top_p: 0.9,
      presence_penalty: 0.1,
      frequency_penalty: 0.1,
    },
  })
).trim();



    return NextResponse.json({ ok: true, answer, citations: [] });
  } catch (e: any) {
    return NextResponse.json(
      {
        ok: false,
        message: "Could not generate a verdict estimate right now.",
        detail: e?.message || "",
      },
      { status: 200 }
    );
  }
}
