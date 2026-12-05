/** Splits model text into its non-empty paragraphs. Missing text (older saved readings) gives none. */
export function paragraphs(text: string | null | undefined): string[] {
  if (typeof text !== "string") return [];
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}
