import { readFileSync } from 'node:fs';

/** Loads a heuristic rule's word list from data/<name>.json, so lists can be tuned without code changes. */
export function loadData<T>(name: string): T {
  return JSON.parse(readFileSync(new URL(`../../data/${name}.json`, import.meta.url), 'utf8')) as T;
}
