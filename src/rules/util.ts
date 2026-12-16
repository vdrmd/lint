import type { Nodes } from 'mdast';
import { positionAt, visit } from '../parse/markdown.js';
import type { VdrFile } from '../room.js';

export interface TextRun {
  value: string;
  inLink: boolean;
  inHeading: boolean;
  /** Position of `raw`, found at `index` in the value. */
  at(index: number, raw: string): { line: number; column: number };
}

/** Every prose text node in the body. Code, HTML and definitions are not prose. */
export function textRuns(file: VdrFile): TextRun[] {
  const runs: TextRun[] = [];
  const stack = [{ node: file.tree as Nodes, inLink: false, inHeading: false }];
  for (let next = stack.pop(); next; next = stack.pop()) {
    const { node, inLink, inHeading } = next;
    if (node.type === 'text') {
      const start = node.position!.start.offset!;
      const slice = file.body.slice(start, node.position!.end.offset!);
      const value = node.value;
      runs.push({
        value,
        inLink,
        inHeading,
        at(index, raw) {
          if (slice === value) return positionAt(file.starts, start + index);
          const i = slice.indexOf(raw);
          return positionAt(file.starts, start + (i === -1 ? 0 : i));
        },
      });
      continue;
    }
    if (!('children' in node)) continue;
    const link = inLink || node.type === 'link' || node.type === 'linkReference';
    const heading = inHeading || node.type === 'heading';
    for (let i = node.children.length - 1; i >= 0; i--) {
      stack.push({ node: node.children[i] as Nodes, inLink: link, inHeading: heading });
    }
  }
  return runs;
}

/** Position of `raw` inside a node's source, or the node's start. */
export function locateIn(file: VdrFile, node: Nodes, raw: string): { line: number; column: number } {
  const start = node.position!.start.offset!;
  const i = file.body.slice(start, node.position!.end.offset!).indexOf(raw);
  return positionAt(file.starts, start + (i === -1 ? 0 : i));
}

export function firstH1(file: VdrFile) {
  return file.headings.find(h => h.depth === 1) ?? null;
}

/** Lines covered by the context: after the level-1 heading, before the first level-2 heading. */
export function contextLines(file: VdrFile): { start: number; end: number } | null {
  const i = file.headings.findIndex(h => h.depth === 1);
  if (i === -1) return null;
  const next = file.headings.slice(i + 1).find(h => h.depth <= 2);
  return { start: file.headings[i].line, end: next ? next.line - 1 : Number.MAX_SAFE_INTEGER };
}

/** Nodes of the given types, in document order. */
export function nodesOf<T extends Nodes['type']>(file: VdrFile, ...types: T[]): Array<Extract<Nodes, { type: T }>> {
  const out: Array<Extract<Nodes, { type: T }>> = [];
  visit(file.tree, n => {
    if ((types as string[]).includes(n.type)) out.push(n as Extract<Nodes, { type: T }>);
  });
  return out;
}

export function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** A case-insensitive whole-phrase matcher for a word list. */
export function phraseRegExp(phrases: string[], flags = 'giu'): RegExp {
  const alt = phrases.map(p => escapeRegExp(p).replace(/ /g, '\\s+')).join('|');
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${alt})(?![\\p{L}\\p{N}])`, flags);
}

export function isIsoDate(s: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}
