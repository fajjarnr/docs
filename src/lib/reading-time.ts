const WORDS_PER_MINUTE = 200;

/**
 * Estimate reading time from raw MDX/Markdown body text.
 * Fenced code is left in the count: config snippets are read at the same pace.
 */
export function readingTime(body: string): number {
  const text = body.trim();
  if (!text) return 1;
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
