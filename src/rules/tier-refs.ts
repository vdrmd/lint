import { resolveOccurrence, resolveTarget, type Room, type VdrFile } from '../room.js';
import type { Entry } from '../scan.js';
import type { Options, RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { escapeRegExp } from './util.js';

/** `**` crosses folders, `*` and `?` do not. The whole path must match. */
export function globToRegExp(glob: string): RegExp {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      if (glob[i + 2] === '/') {
        re += '(?:.*/)?';
        i += 2;
      } else {
        re += '.*';
        i += 1;
      }
    } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += escapeRegExp(c);
  }
  return new RegExp(`^${re}$`, 'u');
}

function tierOf(room: Room, entry: Entry, options: Options): number | null {
  const vdr = room.byPath.get(entry.path);
  if (vdr) return vdr.tier;
  if (!options.tiers) return null;
  // Where several globs match, the most restrictive tier applies.
  let tier: number | null = null;
  for (const t of options.tiers) if (globToRegExp(t.glob).test(entry.path)) tier = Math.max(tier ?? 0, t.tier);
  return tier;
}

export const tierRefs: Rule = {
  id: 'tier-refs',
  level: 'error',
  requirements: ['R9.7', 'R10.4'],
  heuristic: false,
  description: "No reference or definition points to a file above the referencing file's tier. Checked between VDR.md files from their Access-Tier; for source documents, only where the linter is told their tiers.",
  check(room, options) {
    const out: RawFinding[] = [];
    const above = (f: VdrFile, entry: Entry) => {
      const t = tierOf(room, entry, options);
      return t !== null && t > f.tier! ? t : null;
    };
    for (const f of room.files) {
      if (f.tier === null) continue;
      for (const o of f.refs) {
        const r = resolveOccurrence(room, f, o);
        const t = r.ok ? above(f, r.entry) : null;
        if (t !== null) out.push({ file: f.path, line: o.line, column: o.column, message: `Reference ${o.ref.raw} points to tier ${t} material from a tier ${f.tier} file`, requirements: ['R10.4'] });
      }
      for (const d of f.definitions) {
        const r = resolveTarget(room, f.dir, d.url, '');
        const t = r.ok ? above(f, r.entry) : null;
        if (t !== null) out.push({ file: f.path, line: d.line, column: d.column, message: `Definition [${d.label}] points to tier ${t} material from a tier ${f.tier} file`, requirements: ['R9.7'] });
      }
    }
    return out;
  },
};
