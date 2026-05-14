const TAVILY_API_KEY = process.env.TAVILY_API_KEY!;
if (!TAVILY_API_KEY) {
  console.warn("⚠️ TAVILY_API_KEY missing – /api/live-answer will fail.");
}

type TavilyResult = {
  url: string;
  title: string;
  content: string; // snippet / summary
  score?: number;
};

export async function webSearch(query: string, maxResults = 6): Promise<TavilyResult[]> {
  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${TAVILY_API_KEY}` },
    body: JSON.stringify({
      query,
      max_results: maxResults,
      search_depth: "advanced",
      include_answer: false,
      include_domains: [],      // you can whitelist domains if you want
      // exclude_domains: [],   // or exclude spammy ones
    }),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`Tavily ${res.status}: ${t}`);
  }
  const json = await res.json();
  // normalize
  const results: TavilyResult[] = (json?.results ?? []).map((r: any) => ({
    url: r.url,
    title: r.title,
    content: r.content || r.snippet || "",
    score: r.score,
  }));
  return results;
}
