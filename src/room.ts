import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getField } from './parse/header.js';
import { parseFile, type ParsedFile, type RefOccurrence } from './parse/file.js';
import type { Reference } from './parse/refs.js';
import { isBcp47, isVdrLike, normalizeLocale, parseVdrName } from './names.js';
import { compareStrings, scanRoom, type Entry, type Scan } from './scan.js';

export interface VdrFile extends ParsedFile {
  path: string;
  /** Containing folder, '' for the room root. */
  dir: string;
  name: string;
  base: 'VDR' | 'CIM';
  locale: string | null;
  /** In the room root: the root file, CIM.md, or a translation of either. These follow root-file rules. */
  rootScope: boolean;
  /** Access-Tier; 1 when absent, null when present but invalid. */
  tier: number | null;
  /** Effective language, normalized: Content-Language, else the file-name locale, else en-us. */
  language: string;
}

export type Resolution =
  | { ok: true; entry: Entry; anchor: string | null }
  | { ok: false; kind: 'malformed' | 'missing' | 'outside' | 'ambiguous' | 'anchor'; message: string };

export interface Room {
  rootAbs: string;
  scan: Scan;
  /** Every file matching `file-name-vdr`, in path order. */
  files: VdrFile[];
  byPath: Map<string, VdrFile>;
  /** Files whose names look like VDR.md or CIM.md but are not valid (wrong case, bad locale). */
  misnamed: Entry[];
  /** The VDR.md in the room root, if any. */
  rootFile: VdrFile | null;
  /** The root file's level-1 heading (R4.5), or null when it cannot be known. */
  legalName: string | null;
}

/**
 * Path order: segment by segment, a file sorts before a folder at the same
 * level, otherwise by codepoint. So VDR.md comes before 1 - Finances/VDR.md.
 */
export function comparePaths(a: string, b: string): number {
  if (a === b) return 0;
  const as = a.split('/');
  const bs = b.split('/');
  for (let i = 0; ; i++) {
    if (as[i] === bs[i]) continue;
    const aLeaf = i === as.length - 1;
    const bLeaf = i === bs.length - 1;
    if (aLeaf !== bLeaf) return aLeaf ? -1 : 1;
    return compareStrings(as[i], bs[i]);
  }
}

export function loadRoom(rootAbs: string): Room {
  const scan = scanRoom(rootAbs);
  const files: VdrFile[] = [];
  const misnamed: Entry[] = [];
  for (const entry of scan.entries.values()) {
    if (entry.kind !== 'file') continue;
    const vdr = parseVdrName(entry.name);
    if (!vdr) {
      if (isVdrLike(entry.name)) misnamed.push(entry);
      continue;
    }
    const parsed = parseFile(readFileSync(join(rootAbs, entry.path)));
    const tierField = getField(parsed.header, 'access-tier');
    const tier = !tierField ? 1 : /^[1-9][0-9]*$/.test(tierField.value) ? Number(tierField.value) : null;
    const lang = getField(parsed.header, 'content-language');
    const language =
      lang && isBcp47(lang.value) ? normalizeLocale(lang.value) : vdr.locale ? normalizeLocale(vdr.locale) : 'en-us';
    files.push({
      ...parsed,
      path: entry.path,
      dir: entry.parent,
      name: entry.name,
      base: vdr.base,
      locale: vdr.locale,
      rootScope: entry.parent === '',
      tier,
      language,
    });
  }
  files.sort((a, b) => comparePaths(a.path, b.path));
  misnamed.sort((a, b) => comparePaths(a.path, b.path));
  const byPath = new Map(files.map(f => [f.path, f]));
  const rootFile = byPath.get('VDR.md') ?? null;
  const h1 = rootFile?.headings.find(h => h.depth === 1);
  return { rootAbs, scan, files, byPath, misnamed, rootFile, legalName: h1 ? h1.text : null };
}

/** Walks a `/`-separated path from a folder; `..` moves up (R6.2). */
export function walkPath(room: Room, fromDir: string, path: string): { entry: Entry | null; outside: boolean; path: string } {
  const absolute = path.startsWith('/');
  const stack = absolute || fromDir === '' ? [] : fromDir.split('/');
  for (const seg of (absolute ? path.slice(1) : path).split('/')) {
    if (seg === '..') {
      if (stack.length === 0) return { entry: null, outside: true, path };
      stack.pop();
    } else stack.push(seg);
  }
  const rel = stack.join('/');
  return { entry: room.scan.entries.get(rel) ?? null, outside: false, path: rel };
}

/**
 * Resolves a path that may end with #anchor. The whole string is tried as a
 * path first, because `#` is a legal file-name character.
 */
export function resolveTarget(room: Room, fromDir: string, target: string, what: string): Resolution {
  const whole = walkPath(room, fromDir, target);
  if (whole.outside) return { ok: false, kind: 'outside', message: `${what} resolves outside the room root` };
  if (whole.entry) return { ok: true, entry: whole.entry, anchor: null };
  const hash = target.lastIndexOf('#');
  if (hash > 0) {
    const anchor = target.slice(hash + 1);
    const part = walkPath(room, fromDir, target.slice(0, hash));
    if (part.outside) return { ok: false, kind: 'outside', message: `${what} resolves outside the room root` };
    if (part.entry) {
      const vdr = room.byPath.get(part.entry.path);
      if (!vdr) return { ok: false, kind: 'anchor', message: `${what} has an anchor, but anchors are only allowed on references to VDR.md files` };
      if (!vdr.headings.some(h => h.slug === anchor)) {
        return { ok: false, kind: 'anchor', message: `${what}: no heading in ${vdr.path} has the slug "${anchor}"` };
      }
      return { ok: true, entry: part.entry, anchor };
    }
  }
  return { ok: false, kind: 'missing', message: `${what} does not resolve: no file or folder "${whole.path}" in the room` };
}

export function resolveReference(room: Room, file: VdrFile, ref: Reference): Resolution {
  if (ref.kind === 'malformed') return { ok: false, kind: 'malformed', message: ref.message };
  if (ref.kind === 'path') return resolveTarget(room, file.dir, ref.target, `Reference ${ref.raw}`);
  let matches = room.scan.indexTable.get(ref.index) ?? [];
  if (ref.fileName !== null) matches = matches.filter(e => e.name === ref.fileName);
  if (matches.length === 1) return { ok: true, entry: matches[0], anchor: null };
  if (matches.length > 1) {
    const list = matches.map(e => `"${e.path}"`).join(', ');
    return { ok: false, kind: 'ambiguous', message: `Index reference ${ref.raw} matches ${matches.length} entries: ${list}` };
  }
  const why =
    ref.fileName !== null
      ? `no folder or document has index number ${ref.index} and the name "${ref.fileName}"`
      : `no folder or document has index number ${ref.index}`;
  return { ok: false, kind: 'missing', message: `Index reference ${ref.raw} does not resolve: ${why}` };
}

const cache = new WeakMap<RefOccurrence, Resolution>();

export function resolveOccurrence(room: Room, file: VdrFile, occ: RefOccurrence): Resolution {
  let r = cache.get(occ);
  if (!r) {
    r = resolveReference(room, file, occ.ref);
    cache.set(occ, r);
  }
  return r;
}

/** Line range of the level-2 section with this exact title, or null. */
export function sectionRange(file: VdrFile, title: string): { start: number; end: number } | null {
  const i = file.headings.findIndex(h => h.depth === 2 && h.text === title);
  if (i === -1) return null;
  const next = file.headings.slice(i + 1).find(h => h.depth <= 2);
  return { start: file.headings[i].line, end: next ? next.line - 1 : Number.MAX_SAFE_INTEGER };
}

export function isRootVdr(room: Room, entry: Entry): boolean {
  const f = room.byPath.get(entry.path);
  return !!f && f.rootScope && f.base === 'VDR';
}
