// Everything that can be learned from one VDR.md file on its own. Room-wide
// facts (what references resolve to, the legal name) are added in room.ts.

import type { Code, Definition as MdDefinition, Heading as MdHeading, Nodes, Paragraph, Parents, Root } from 'mdast';
import { parseHeader, splitLines, type Header } from './header.js';
import { lineStarts, parseMarkdown, plainText, positionAt, squash, visit } from './markdown.js';
import { findReferences, isBoundary, type Reference } from './refs.js';
import { slugs } from './slug.js';
import { parseSourceLine, SOURCE_PREFIX, type SourceLine } from './source-line.js';
import { parseFigureData, type FigureData } from './figure-data.js';

export interface Heading {
  depth: number;
  text: string;
  slug: string;
  line: number;
  column: number;
  node: MdHeading;
}

export interface RefOccurrence {
  ref: Reference;
  line: number;
  column: number;
  /** Header field name when the reference is in the header block. */
  field: string | null;
}

export interface SourceLineOccurrence {
  text: string;
  parsed: SourceLine;
  line: number;
  column: number;
  node: Paragraph;
}

export interface Figure {
  heading: Heading;
  id: string | null;
  title: string | null;
  sourceLine: SourceLineOccurrence | null;
  code: Code | null;
  data: FigureData | null;
  /** What keeps this from being a well-formed figure (R8.1, R8.3-8.5). */
  problems: Array<{ line: number; column: number; message: string; requirements: string[] }>;
}

export interface Definition {
  label: string;
  /** The label normalized as CommonMark matches labels. */
  key: string;
  url: string;
  title: string | null;
  line: number;
  column: number;
  topLevel: boolean;
}

export interface ParsedFile {
  byteLength: number;
  bom: boolean;
  /** First invalid UTF-8 sequence, if any. */
  utf8Error: { line: number; column: number } | null;
  /** Decoded text with any BOM removed. */
  text: string;
  /** The text with the header block blanked out, line structure kept, so body positions are file positions. */
  body: string;
  starts: number[];
  header: Header;
  tree: Root;
  headings: Heading[];
  refs: RefOccurrence[];
  sourceLines: SourceLineOccurrence[];
  figures: Figure[];
  definitions: Definition[];
  htmlComments: Array<{ line: number; column: number }>;
  /** Top-level nodes between the level-1 heading and the first level-2 heading. */
  context: Nodes[] | null;
}

const FIGURE_CANDIDATE = /^Figure\s*(\d|:)/;
const FIGURE_HEADING = /^Figure (\d+(?:\.\d+)*): (.+)$/;

export function normalizeLabel(label: string): string {
  return squash(label).toLowerCase().toUpperCase();
}

export function parseFile(bytes: Uint8Array): ParsedFile {
  const bom = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
  const utf8Error = findUtf8Error(bytes);
  let text = new TextDecoder('utf-8').decode(bytes);
  // Only `encoding` reports a BOM; parsing carries on without it.
  if (bom && text.startsWith('﻿')) text = text.slice(1);

  const header = parseHeader(text);
  const rawLines = text.split('\n');
  const body = rawLines.map((l, i) => (i < header.bodyStartLine ? '' : l)).join('\n');
  const starts = lineStarts(body);
  const tree = parseMarkdown(body);
  const pos = (offset: number) => positionAt(starts, offset);

  const headings: Heading[] = [];
  const sourceLines: SourceLineOccurrence[] = [];
  const definitions: Definition[] = [];
  const htmlComments: Array<{ line: number; column: number }> = [];
  const refs: RefOccurrence[] = [];

  refs.push(...headerRefs(header, splitLines(text)));

  visit(tree, (node, parent) => {
    const start = node.position?.start;
    if (node.type === 'heading') {
      headings.push({ depth: node.depth, text: squash(plainText(node)), slug: '', line: start!.line, column: start!.column, node });
    } else if (node.type === 'paragraph') {
      const t = plainText(node).replace(/[ \t]*\n[ \t]*/g, ' ').trim();
      if (t.startsWith(SOURCE_PREFIX)) {
        sourceLines.push({ text: t, parsed: parseSourceLine(t), line: start!.line, column: start!.column, node });
      }
    } else if (node.type === 'definition') {
      definitions.push(toDefinition(node, parent));
    } else if (node.type === 'html') {
      let i = node.value.indexOf('<!--');
      while (i !== -1) {
        const p = pos(node.position!.start.offset! + i);
        htmlComments.push(p);
        i = node.value.indexOf('<!--', i + 4);
      }
    } else if (node.type === 'text') {
      refs.push(...textRefs(node.value, node.position!.start.offset!, node.position!.end.offset!, body, pos));
    }
  });

  const s = slugs(headings.map(h => h.text));
  headings.forEach((h, i) => (h.slug = s[i]));

  const figures = findFigures(tree, headings, sourceLines, body);

  return {
    byteLength: bytes.length,
    bom,
    utf8Error: utf8Error === -1 ? null : bytePosition(bytes, utf8Error),
    text,
    body,
    starts,
    header,
    tree,
    headings,
    refs,
    sourceLines,
    figures,
    definitions,
    htmlComments,
    context: findContext(tree),
  };
}

function toDefinition(node: MdDefinition, parent: Parents | null): Definition {
  const label = node.label ?? node.identifier;
  return {
    label,
    key: normalizeLabel(label),
    url: node.url,
    title: node.title ?? null,
    line: node.position!.start.line,
    column: node.position!.start.column,
    topLevel: parent?.type === 'root',
  };
}

/**
 * References in one text node. The R6.1 boundary is checked in the source,
 * so emphasis markers and backslash escapes are not boundaries. The node's
 * value can differ from its source (escapes,
 * entities, stripped indentation), so each @ in the value is matched to the
 * @ in the same order in the source.
 */
function textRefs(
  value: string,
  start: number,
  end: number,
  body: string,
  pos: (o: number) => { line: number; column: number },
): RefOccurrence[] {
  if (!value.includes('@')) return [];
  const slice = body.slice(start, end);
  const ats = (s: string) => [...s.matchAll(/@/g)].map(m => m.index!);
  const valueAts = ats(value);
  const sliceAts = ats(slice);
  const exact = slice === value;
  const mapped = exact || valueAts.length === sliceAts.length;
  const source = (i: number) => start + (exact ? i : mapped ? sliceAts[valueAts.indexOf(i)] : 0);
  const found = findReferences(value, i =>
    mapped ? isBoundary(source(i) > 0 ? body[source(i) - 1] : undefined) : isBoundary(i === 0 ? body[start - 1] : value[i - 1]),
  );
  return found.map(f => ({ ref: f.ref, ...pos(source(f.offset)), field: null }));
}

function headerRefs(header: Header, lines: string[]): RefOccurrence[] {
  const out: RefOccurrence[] = [];
  header.fields.forEach((field, n) => {
    const lastLine = n + 1 < header.fields.length ? header.fields[n + 1].line - 1 : header.bodyStartLine;
    for (const f of findReferences(field.value)) {
      let line = field.line;
      let column = 1;
      for (let l = field.line; l <= lastLine; l++) {
        const i = (lines[l - 1] ?? '').indexOf(f.ref.raw);
        if (i !== -1) {
          line = l;
          column = i + 1;
          break;
        }
      }
      out.push({ ref: f.ref, line, column, field: field.name });
    }
  });
  return out;
}

function findContext(tree: Root): Nodes[] | null {
  const h1 = tree.children.findIndex(n => n.type === 'heading' && n.depth === 1);
  if (h1 === -1) return null;
  const out: Nodes[] = [];
  for (const n of tree.children.slice(h1 + 1)) {
    if (n.type === 'heading' && n.depth <= 2) break;
    out.push(n);
  }
  return out;
}

function findFigures(tree: Root, headings: Heading[], sourceLines: SourceLineOccurrence[], body: string): Figure[] {
  const figures: Figure[] = [];
  visit(tree, (node, parent) => {
    if (node.type !== 'heading' || !parent) return;
    const heading = headings.find(h => h.node === node)!;
    if (!FIGURE_CANDIDATE.test(heading.text)) return;
    const fig: Figure = { heading, id: null, title: null, sourceLine: null, code: null, data: null, problems: [] };
    const at = (line: number, column: number, message: string, requirements: string[]) =>
      fig.problems.push({ line, column, message, requirements });
    figures.push(fig);

    const m = FIGURE_HEADING.exec(heading.text);
    if (m) {
      fig.id = m[1];
      fig.title = m[2];
    } else {
      at(heading.line, heading.column, `Figure heading "${heading.text}" is not of the form "Figure <id>: <title>"`, ['R8.1']);
    }
    if (heading.depth < 3 || heading.depth > 5) {
      at(heading.line, heading.column, `Figure heading is level ${heading.depth}; figures use levels 3 to 5`, ['R8.1']);
    }

    const siblings = parent.children as Nodes[];
    const i = siblings.indexOf(node);
    const next = siblings[i + 1];
    const src = next?.type === 'paragraph' ? sourceLines.find(s => s.node === next) : undefined;
    if (!src) {
      at(heading.line, heading.column, 'Figure heading is not followed by a source line', ['R8.3']);
      return;
    }
    fig.sourceLine = src;
    const block = siblings[i + 2];
    if (block?.type !== 'code' || !isFenced(block, body)) {
      at(src.line, src.column, 'Figure source line is not followed by a fenced code block', ['R8.4']);
      return;
    }
    fig.code = block;
    const start = block.position!.start;
    const lang = block.lang ?? '';
    if (block.meta || !['yaml', 'json', 'csv'].includes(lang)) {
      const info = [block.lang, block.meta].filter(Boolean).join(' ');
      at(start.line, start.column, `Figure block has info string "${info}"; it must be yaml, json or csv`, ['R8.4']);
    } else {
      const data = parseFigureData(lang as 'yaml' | 'json' | 'csv', block.value);
      if (data.ok) fig.data = data;
      else at(start.line, start.column, `Figure ${lang} block does not parse: ${data.message}`, lang === 'csv' ? ['R8.4', 'R8.5'] : ['R8.4']);
    }
    const after = siblings[i + 3];
    if (after?.type === 'code') {
      const p = after.position!.start;
      at(p.line, p.column, 'Figure has more than one code block; it must have exactly one', ['R8.4']);
    }
  });
  return figures;
}

function isFenced(node: Code, body: string): boolean {
  const s = body.slice(node.position!.start.offset!).trimStart();
  return s.startsWith('```') || s.startsWith('~~~');
}

/** Byte offset of the first invalid UTF-8 sequence, or -1. */
export function findUtf8Error(b: Uint8Array): number {
  let i = 0;
  while (i < b.length) {
    const c = b[i];
    let n = 0;
    let min = 0;
    if (c < 0x80) {
      i++;
      continue;
    } else if (c >= 0xc2 && c <= 0xdf) {
      n = 1;
      min = 0x80;
    } else if (c >= 0xe0 && c <= 0xef) {
      n = 2;
      min = 0x800;
    } else if (c >= 0xf0 && c <= 0xf4) {
      n = 3;
      min = 0x10000;
    } else return i;
    let cp = c & (0x3f >> n);
    for (let k = 1; k <= n; k++) {
      const cc = b[i + k];
      if (cc === undefined || (cc & 0xc0) !== 0x80) return i;
      cp = (cp << 6) | (cc & 0x3f);
    }
    if (cp < min || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) return i;
    i += n + 1;
  }
  return -1;
}

function bytePosition(b: Uint8Array, offset: number): { line: number; column: number } {
  let line = 1;
  let lineStart = 0;
  for (let i = 0; i < offset; i++) {
    if (b[i] === 0x0a) {
      line++;
      lineStart = i + 1;
    }
  }
  return { line, column: offset - lineStart + 1 };
}
