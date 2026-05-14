// lib/google.ts
export type WebResult = { title: string; link: string; snippet?: string };

const GCS_ENGINE_ID = process.env.GOOGLE_CSE_ID || process.env.GCS_ENGINE_ID;
const GCS_KEY = process.env.GOOGLE_CSE_KEY || process.env.GCS_KEY;
const SERPER_KEY = process.env.SERPER_API_KEY;
const TAVILY_KEY = process.env.TAVILY_API_KEY;

function clean(items: any[] = []): WebResult[] {
  return items
    .map((it) => ({
      title: String(it.title || it.name || it.url || "").trim(),
      link: String(it.link || it.url || "").trim(),
      snippet: String(it.snippet || it.description || it.content || "").trim(),
    }))
    .filter((r) => r.title && r.link && /^https?:\/\//i.test(r.link));
}

export async function googleSearch(q: string, n = 10): Promise<WebResult[]> {
  q = (q || "").trim();
  if (!q) return [];

  // 1) Google CSE
  if (GCS_KEY && GCS_ENGINE_ID) {
    const url = `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(GCS_KEY)}&cx=${encodeURIComponent(
      GCS_ENGINE_ID
    )}&q=${encodeURIComponent(q)}&num=${Math.min(10, n)}`;
    try {
      const r = await fetch(url);
      if (r.ok) {
        const j = await r.json();
        return clean(j.items);
      }
    } catch {}
  }

  // 2) Serper.dev
  if (SERPER_KEY) {
    try {
      const r = await fetch("https://google.serper.dev/search", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-API-KEY": SERPER_KEY },
        body: JSON.stringify({ q, num: Math.min(10, n) }),
      });
      if (r.ok) {
        const j = await r.json();
        const all = [...(j.organic || []), ...(j.answerBox ? [j.answerBox] : []), ...(j.knowledgeGraph ? [j.knowledgeGraph] : [])];
        return clean(all);
      }
    } catch {}
  }

  // 3) Tavily
  if (TAVILY_KEY) {
    try {
      const r = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${TAVILY_KEY}` },
        body: JSON.stringify({ query: q, include_answer: false, max_results: Math.min(10, n) }),
      });
      if (r.ok) {
        const j = await r.json();
        const items = (j.results || []).map((x: any) => ({ title: x.title, link: x.url, snippet: x.content }));
        return clean(items);
      }
    } catch {}
  }

  // 4) No key fallback: give search pages the UI can click
  return [
    { title: "Wikipedia search", link: `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}` },
    { title: "Indian Kanoon search", link: `https://indiankanoon.org/search/?formInput=${encodeURIComponent(q)}` },
  ];
}
