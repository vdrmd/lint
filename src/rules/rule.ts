import type { Options, RawFinding, RuleMeta } from '../types.js';
import type { Room } from '../room.js';

export interface Rule extends RuleMeta {
  check(room: Room, options: Options): RawFinding[];
}
