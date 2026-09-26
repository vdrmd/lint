export type Level = 'error' | 'warning';

export interface Finding {
  /** Path relative to the room root, using `/`. */
  file: string;
  /** 1-based. 0 for findings about the room rather than a position in a file. */
  line: number;
  column: number;
  level: Level;
  rule: string;
  requirements: string[];
  message: string;
}

/** What a rule's check function returns; the runner fills in level, rule and requirements. */
export interface RawFinding {
  file: string;
  line: number;
  column: number;
  message: string;
  /** Narrows the rule's requirement list for this finding. */
  requirements?: string[];
}

export interface RuleMeta {
  id: string;
  level: Level;
  requirements: string[];
  heuristic: boolean;
  /** One-line summary, from the Checks column of Appendix C. */
  description: string;
}

export interface Options {
  /** YYYY-MM-DD */
  today: string;
  /** Access tiers for source documents, keyed by path glob. */
  tiers: Array<{ glob: string; tier: number }> | null;
  heuristics: boolean;
}
