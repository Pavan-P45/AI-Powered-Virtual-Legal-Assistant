// lib/ollama.ts
const OLLAMA_BASE = process.env.OLLAMA_BASE || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen2.5:7b";

/**
 * Slow-safe generator: NO AbortController, no timeout.
 * Streams JSONL from Ollama and concatenates response text.
 */
export async function ollamaGenerateSlow(prompt: string): Promise<string> {
  const body = {
    model: OLLAMA_MODEL,
    prompt,
    options: {
      temperature: 0.1,
      top_p: 0.9,
      num_ctx: 8192,
      repeat_penalty: 1.05,
    },
  };

  const res = await fetch(`${OLLAMA_BASE}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`Ollama ${res.status}: ${t}`);
  }

  const reader = res.body?.getReader();
  let out = "";
  if (reader) {
    const dec = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = dec.decode(value);
      for (const line of chunk.split(/\r?\n/)) {
        if (!line.trim()) continue;
        try {
          const j = JSON.parse(line);
          if (j.response) out += j.response;
        } catch {
          // ignore non-JSON lines
        }
      }
    }
  }
  return out.trim();
}

/** Optional: warm up the model once at server start (call from a dev script if you like) */
export async function ollamaWarmup(prompt = "ok") {
  try { await ollamaGenerateSlow(prompt); } catch {}
}
