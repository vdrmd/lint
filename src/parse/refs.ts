// References (§6, Appendix A `reference`).

export type Reference =
  | { kind: 'path'; raw: string; /** Everything between the quotes: path and any #anchor. */ target: string }
  | { kind: 'index'; raw: string; index: string; fileName: string | null }
  | { kind: 'malformed'; raw: string; message: string };

const INDEX = /^\d+(?:\.\d+)*/;

/** R6.1: the @ must start a line or follow whitespace or an opening parenthesis. */
export function isBoundary(prev: string | undefined): boolean {
  return prev === undefined || prev === '(' || /\s/u.test(prev);
}

/**
 * Parses the reference starting at `text[at]`, which must be `@`. Returns
 * null when the text after the @ cannot start a reference (an @ followed by a
 * letter, say), so it is ordinary text.
 */
export function parseReferenceAt(text: string, at: number): { ref: Reference; end: number } | null {
  const next = text[at + 1];
  if (next === '"') {
    const close = findQuote(text, at + 2);
    if (close === -1) {
      const raw = restOfLine(text, at);
      return { ref: { kind: 'malformed', raw, message: `Path reference ${raw} has no closing quote` }, end: at + raw.length };
    }
    const raw = text.slice(at, close + 1);
    const target = text.slice(at + 2, close);
    const problem = checkPath(target);
    if (problem) return { ref: { kind: 'malformed', raw, message: `Path reference ${raw} ${problem}` }, end: close + 1 };
    return { ref: { kind: 'path', raw, target }, end: close + 1 };
  }
  const m = INDEX.exec(text.slice(at + 1));
  if (!m) return null;
  let end = at + 1 + m[0].length;
  let fileName: string | null = null;
  if (text.startsWith(' "', end)) {
    const close = findQuote(text, end + 2);
    if (close === -1) {
      const raw = restOfLine(text, at);
      return { ref: { kind: 'malformed', raw, message: `Index reference ${raw} has no closing quote` }, end: at + raw.length };
    }
    fileName = text.slice(end + 2, close);
    const raw = text.slice(at, close + 1);
    if (fileName === '' || /[/#\u0000-\u001f\u007f]/.test(fileName)) {
      return { ref: { kind: 'malformed', raw, message: `Index reference ${raw} must give a file name without / or #` }, end: close + 1 };
    }
    end = close + 1;
  }
  return { ref: { kind: 'index', raw: text.slice(at, end), index: m[0], fileName }, end };
}

export interface FoundReference {
  ref: Reference;
  /** Offset of the @ in the scanned text. */
  offset: number;
}

/**
 * Every reference in a run of text. `boundary(i)` says whether the @ at `i`
 * passes the R6.1 boundary rule; by default the preceding character in the
 * text is checked.
 */
export function findReferences(text: string, boundary: (i: number) => boolean = i => isBoundary(text[i - 1])): FoundReference[] {
  const found: FoundReference[] = [];
  let i = text.indexOf('@');
  while (i !== -1) {
    const parsed = boundary(i) ? parseReferenceAt(text, i) : null;
    if (parsed) {
      found.push({ ref: parsed.ref, offset: i });
      i = text.indexOf('@', parsed.end);
    } else {
      i = text.indexOf('@', i + 1);
    }
  }
  return found;
}

function findQuote(text: string, from: number): number {
  for (let i = from; i < text.length; i++) {
    if (text[i] === '"') return i;
    if (text[i] === '\n') return -1;
  }
  return -1;
}

function restOfLine(text: string, at: number): string {
  const nl = text.indexOf('\n', at);
  return (nl === -1 ? text.slice(at) : text.slice(at, nl)).trimEnd();
}

/** Checks `path [ "#" anchor ]` against Appendix A; returns a problem or null. */
function checkPath(target: string): string | null {
  if (target === '') return 'is empty';
  if (/[\u0000-\u001f\u007f]/.test(target)) return 'contains a control character';
  // `#` is not a file-name character: it always starts the anchor.
  const [path, ...anchors] = target.split('#');
  if (anchors.length > 1) return 'has more than one #';
  if (anchors.length === 1 && anchors[0] === '') return 'has an empty anchor';
  if (path === '') return 'has no path before the #';
  const body = path.startsWith('/') ? path.slice(1) : path;
  if (body.split('/').some(s => s === '')) return 'has an empty path segment';
  return null;
}
