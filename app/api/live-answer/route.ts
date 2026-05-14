// app/api/live-answer/route.ts
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { googleSearch } from "@/lib/google";
import { fetchAndExtract } from "@/lib/extract";
import { ollamaGenerateSlow } from "@/lib/ollama";

const PAGE_LIMIT = 3;           // fewer pages => fewer timeouts
const EXTRACT_TIMEOUT = 15000;  // a bit higher than before

const ALLOWLIST = [
  "main.sci.gov.in",
  "indiankanoon.org",
  "indiacode.nic.in",
  "prsindia.org",
  "lawmin.gov.in",
  "barandbench.com",
  "livelaw.in",
  "wikipedia.org",
];

function host(u: string) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } }
function allowed(u: string) {
  const h = host(u);
  return ALLOWLIST.some((d) => h === d || h.endsWith(`.${d}`));
}
function sanitize(s: string) {
  return (s || "")
    .replace(/\*\*Case Summary\*\*/gi, "")
    .replace(/\*You can click.*Predict verdict.*\*/gi, "")
    .trim();
}
function trimTo(text: string, n = 1100) {
  const t = (text || "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, n) + "…";
}

async function getSearchResults(q: string) {
  // primary derived query
  const derive = (await ollamaGenerateSlow(
    `Output ONE tight Google query for this Indian legal question (no quotes, no commentary):\n${q}`
  )).split("\n")[0].trim();

  const query = derive || q;

  let results = await googleSearch(query, 10).catch(() => []);
  if (!results?.length) {
    // backup forces core legal domains
    const backup = `${q} site:indiankanoon.org OR site:main.sci.gov.in OR site:indiacode.nic.in`;
    results = await googleSearch(backup, 10).catch(() => []);
  }
  return results || [];
}

export async function POST(req: Request) {
  const startedAt = Date.now();
  try {
    const body = await req.json().catch(() => ({} as any));
    let q = sanitize(String(body?.q ?? body?.query ?? body?.text ?? body?.message ?? ""));
    if (!q) {
      return NextResponse.json({ ok: false, error: "invalid_query", message: "Please ask a valid question." }, { status: 400 });
    }

    console.log("[live-answer] q:", q);

    const results = await getSearchResults(q);
    console.log("[live-answer] search results:", results.length);

    if (!results.length) {
      return NextResponse.json({
        ok: false,
        error: "no_sources",
        message: "Couldn’t find sources. Add a statute/article/case name (e.g., “Article 21 scope Maneka Gandhi”).",
      }, { status: 200 });
    }

    // Prefer allowlisted; if none, use whatever we have
    const preferred = results.filter(r => allowed(r.link));
    const pool = (preferred.length ? preferred : results).slice(0, PAGE_LIMIT);
    console.log("[live-answer] chosen pool:", pool.map(p => host(p.link)));

    // Extract pages (keep partial successes)
    const settled = await Promise.allSettled(
      pool.map(async (r) => ({
        title: r.title,
        link: r.link,
        content: (await fetchAndExtract(r.link, EXTRACT_TIMEOUT)).text,
      }))
    );

    const pages = settled
      .map(s => s.status === "fulfilled" ? (s as PromiseFulfilledResult<any>).value : null)
      .filter(Boolean)
      .filter((p: any) => p.content && p.content.length > 200) as { title: string; link: string; content: string }[];

    console.log("[live-answer] readable pages:", pages.length);

    // Final fallback: if we only got search pages (like Wikipedia search/Kanoon search), tell the user gracefully
    if (!pages.length) {
      return NextResponse.json({
        ok: false,
        error: "no_readable_content",
        message:
          "I couldn’t fetch readable content from the results. Please rephrase or include exact statute/article/case (e.g., “IPC Section 420 ingredients” or “Article 21 Maneka Gandhi scope”).",
        debug: {
          chosen: pool.map(p => p.link),
        },
      }, { status: 200 });
    }

    const src = pages
      .map((p, i) => `[${i + 1}] ${p.title}\nURL: ${p.link}\nCONTENT:\n${trimTo(p.content)}`)
      .join("\n\n");

    const prompt = `
You are AI-legal assistant, an Indian legal assistant.
Answer the USER QUESTION using ONLY the SOURCES content. If the sources don't answer, say you don't have enough information.
Cite like [1], [2]. Keep ≤ 170 words. No fabrications.

USER QUESTION:
${q}

SOURCES:
${src}
`;
    const answer = (await ollamaGenerateSlow(prompt)).trim();

    const citations = pages.map((p, i) => ({ idx: i + 1, title: p.title, url: p.link, host: host(p.link) }));

    const ms = Date.now() - startedAt;
    console.log("[live-answer] answered in ms:", ms);

    return NextResponse.json({ ok: true, query: q, answer, citations });
  } catch (e: any) {
    console.error("[live-answer] ERROR:", e?.message || e);
    return NextResponse.json(
      { ok: false, error: "server_error", message: e?.message || "Server error" },
      { status: 500 }
    );
  }
}
