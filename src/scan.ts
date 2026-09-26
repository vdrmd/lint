import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { indexOf } from './names.js';

export interface Entry {
  /** Relative to the room root, `/`-separated. The root itself is ''. */
  path: string;
  name: string;
  kind: 'file' | 'dir';
  /** Path of the containing folder. */
  parent: string;
  index: string | null;
}

export interface Scan {
  entries: Map<string, Entry>;
  /** Index number to every entry carrying it (R6.5). */
  indexTable: Map<string, Entry[]>;
}

/** Codepoint order, so output never depends on the locale. */
export function compareStrings(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Walks the room. Names are kept exactly as the file system reports them
 * (R6.4). Dot-files and symbolic links are skipped: the first are operating
 * system clutter, the second could lead outside the root (R6.3).
 */
export function scanRoom(rootAbs: string): Scan {
  const entries = new Map<string, Entry>();
  const indexTable = new Map<string, Entry[]>();
  entries.set('', { path: '', name: '', kind: 'dir', parent: '', index: null });

  const walk = (abs: string, rel: string) => {
    const dirents = readdirSync(abs, { withFileTypes: true })
      .filter(d => !d.name.startsWith('.') && (d.isFile() || d.isDirectory()))
      .sort((a, b) => compareStrings(a.name, b.name));
    for (const d of dirents) {
      const path = rel ? `${rel}/${d.name}` : d.name;
      const entry: Entry = {
        path,
        name: d.name,
        kind: d.isDirectory() ? 'dir' : 'file',
        parent: rel,
        index: indexOf(d.name),
      };
      entries.set(path, entry);
      if (entry.index !== null) {
        const list = indexTable.get(entry.index) ?? [];
        list.push(entry);
        indexTable.set(entry.index, list);
      }
      if (entry.kind === 'dir') walk(join(abs, d.name), path);
    }
  };
  walk(rootAbs, '');
  return { entries, indexTable };
}
