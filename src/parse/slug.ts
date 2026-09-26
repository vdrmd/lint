// Heading slugs, Appendix A: lowercase; drop every character that is not a
// Unicode letter, a digit, a space or a hyphen; spaces become hyphens; runs
// of hyphens collapse. Repeats get -1, -2 and so on.

export function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}0-9 -]/gu, '')
    .replace(/ /g, '-')
    .replace(/-{2,}/g, '-');
}

/** Slugs for a file's headings in order, with duplicates numbered. */
export function slugs(texts: string[]): string[] {
  const seen = new Map<string, number>();
  return texts.map(t => {
    const s = slug(t);
    const n = seen.get(s);
    seen.set(s, (n ?? 0) + 1);
    return n === undefined ? s : `${s}-${n}`;
  });
}
