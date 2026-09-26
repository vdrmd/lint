// File and folder name grammar from Appendix A.

/** `file-name-vdr`, with the exact case R2.3 requires. */
const VDR_NAME = /^(VDR|CIM)(?:\.([A-Za-z]{1,8}(?:[-_][A-Za-z0-9]{1,8})*))?\.md$/;
/** Anything that looks like it was meant to be a VDR.md or CIM.md file. */
const VDR_LIKE = /^(vdr|cim)(\..+)?\.md$/i;
/** R6.5: the index at the very start of a name, followed by a space. */
const INDEX_PREFIX = /^(\d+(?:\.\d+)*) /;

export interface VdrName {
  base: 'VDR' | 'CIM';
  /** The locale suffix as written, or null. */
  locale: string | null;
}

export function parseVdrName(name: string): VdrName | null {
  const m = VDR_NAME.exec(name);
  if (!m) return null;
  return { base: m[1] as 'VDR' | 'CIM', locale: m[2] ?? null };
}

export function isVdrLike(name: string): boolean {
  return VDR_LIKE.test(name);
}

export function indexOf(name: string): string | null {
  const m = INDEX_PREFIX.exec(name);
  return m ? m[1] : null;
}

/** Canonical form for comparing locales: case-insensitive, `_` same as `-`. */
export function normalizeLocale(tag: string): string {
  return tag.replace(/_/g, '-').toLowerCase();
}

// RFC 5646 well-formedness (syntax only, no registry lookup).
const LANGTAG =
  /^(?:[a-z]{2,3}(?:-[a-z]{3}){0,3}|[a-z]{4}|[a-z]{5,8})(?:-[a-z]{4})?(?:-(?:[a-z]{2}|\d{3}))?(?:-(?:[a-z\d]{5,8}|\d[a-z\d]{3}))*(?:-[\da-wy-z](?:-[a-z\d]{2,8})+)*(?:-x(?:-[a-z\d]{1,8})+)?$/i;
const PRIVATEUSE = /^x(?:-[a-z\d]{1,8})+$/i;
const GRANDFATHERED = new Set([
  'en-gb-oed', 'i-ami', 'i-bnn', 'i-default', 'i-enochian', 'i-hak', 'i-klingon', 'i-lux',
  'i-mingo', 'i-navajo', 'i-pwn', 'i-tao', 'i-tay', 'i-tsu', 'sgn-be-fr', 'sgn-be-nl', 'sgn-ch-de',
  'art-lojban', 'cel-gaulish', 'no-bok', 'no-nyn', 'zh-guoyu', 'zh-hakka', 'zh-min', 'zh-min-nan',
  'zh-xiang',
]);

export function isBcp47(tag: string): boolean {
  return LANGTAG.test(tag) || PRIVATEUSE.test(tag) || GRANDFATHERED.has(tag.toLowerCase());
}
