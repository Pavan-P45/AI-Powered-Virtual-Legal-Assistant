// lib/outcome.ts
export type Outcome =
  | "allowed" | "dismissed" | "partly allowed"
  | "convicted" | "acquitted"
  | "disposed" | "remanded" | "settled" | "unknown";

const PATTERNS: Array<{label: Outcome; re: RegExp}> = [
  { label: "allowed", re: /\b(appeal|petition|writ|suit)\s+(is|are|stands)?\s*(hereby\s*)?(allowed|allowed in part|partly allowed)\b/i },
  { label: "partly allowed", re: /\b(appeal|petition|writ|suit).+partly\s+allowed\b/i },
  { label: "dismissed", re: /\b(appeal|petition|writ|suit)\s+(is|are|stands)?\s*(hereby\s*)?dismissed\b/i },
  { label: "convicted", re: /\b(accused|appellant|respondent).+\b(is|are)\s+(hereby\s*)?convicted\b/i },
  { label: "acquitted", re: /\b(accused|appellant|respondent).+\b(is|are)\s+(hereby\s*)?acquitted\b/i },
  { label: "remanded", re: /\bcase\s+(is|be)\s+remanded\b/i },
  { label: "disposed", re: /\b(appeal|petition|case)\s+(is|are)\s+disposed(?:\s+of)?\b/i },
  { label: "settled", re: /\b(matter|dispute|case)\s+(is|stands)?\s+settled\b/i },
];

export function inferOutcome(fullText: string): Outcome {
  const text = (fullText || "").replace(/\s+/g, " ");
  // Focus on the last ~2 pages (often where the order is). Heuristic: last 4000 chars
  const tail = text.slice(-4000);
  for (const p of PATTERNS) {
    if (p.re.test(tail)) return p.label;
  }
  return "unknown";
}
