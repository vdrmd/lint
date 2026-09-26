import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmTableFromMarkdown } from 'mdast-util-gfm-table';
import { gfmTable } from 'micromark-extension-gfm-table';
import type { Nodes, Parents, Root } from 'mdast';

/** CommonMark with GFM tables (R2.5), keeping source positions. */
export function parseMarkdown(text: string): Root {
  return fromMarkdown(text, { extensions: [gfmTable()], mdastExtensions: [gfmTableFromMarkdown()] });
}

/** The rendered text of a node, without Markdown syntax. */
export function plainText(node: Nodes): string {
  switch (node.type) {
    case 'text':
    case 'inlineCode':
      return node.value;
    case 'break':
      return '\n';
    case 'image':
    case 'imageReference':
      return node.alt ?? '';
    case 'html':
    case 'definition':
      return '';
    default:
      return 'children' in node ? node.children.map(c => plainText(c as Nodes)).join('') : '';
  }
}

/** Calls `fn` for every node, depth first, in document order. */
export function visit(node: Nodes, fn: (node: Nodes, parent: Parents | null) => void, parent: Parents | null = null): void {
  fn(node, parent);
  if ('children' in node) for (const c of node.children) visit(c as Nodes, fn, node as Parents);
}

/** Collapses runs of whitespace to one space and trims. */
export function squash(s: string): string {
  return s.replace(/\s+/gu, ' ').trim();
}

/** 0-based offsets of each line start, for turning offsets into positions. */
export function lineStarts(text: string): number[] {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
  return starts;
}

export function positionAt(starts: number[], offset: number): { line: number; column: number } {
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= offset) lo = mid;
    else hi = mid - 1;
  }
  return { line: lo + 1, column: offset - starts[lo] + 1 };
}
