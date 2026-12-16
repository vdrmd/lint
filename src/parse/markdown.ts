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
  let out = '';
  visit(node, n => {
    if (n.type === 'text' || n.type === 'inlineCode') out += n.value;
    else if (n.type === 'break') out += '\n';
    else if (n.type === 'image' || n.type === 'imageReference') out += n.alt ?? '';
  });
  return out;
}

/** Calls `fn` for every node, depth first, in document order. Not recursive, so deep nesting cannot overflow the stack. */
export function visit(root: Nodes, fn: (node: Nodes, parent: Parents | null) => void): void {
  const stack: Array<{ node: Nodes; parent: Parents | null }> = [{ node: root, parent: null }];
  for (let next = stack.pop(); next; next = stack.pop()) {
    const { node, parent } = next;
    fn(node, parent);
    if (!('children' in node)) continue;
    for (let i = node.children.length - 1; i >= 0; i--) stack.push({ node: node.children[i] as Nodes, parent: node });
  }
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
