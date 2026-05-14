// lib/text.ts
export function chunkText(text: string, maxChars = 6000, overlap = 400): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return [clean];
  const chunks: string[] = [];
  let i = 0;
  while (i < clean.length) {
    const slice = clean.slice(i, i + maxChars);
    chunks.push(slice);
    i += maxChars - overlap;
    if (i < 0) i = 0;
  }
  return chunks;
}
