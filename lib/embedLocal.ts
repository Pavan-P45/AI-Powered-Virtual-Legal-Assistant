// lib/embedLocal.ts
// lib/embedLocal.ts
import { pipeline } from "@xenova/transformers";

// Reuse a single model instance across calls
let _pipe: any;

/**
 * Returns 384-dim embeddings using all-MiniLM-L6-v2
 */
export async function embedLocal(texts: string[]): Promise<number[][]> {
  if (!_pipe) {
    _pipe = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
  }
  const out: number[][] = [];
  for (const t of texts) {
    const output = await _pipe(t, { pooling: "mean", normalize: true });
    out.push(Array.from(output.data as Float32Array));
  }
  return out;
}
