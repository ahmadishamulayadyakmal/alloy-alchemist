import type { Composition } from '../lib/metallurgy';
import { ELEMENTS, EMPTY_COMPOSITION } from '../lib/metallurgy';

export interface SharedState {
  /** The current steel (B when comparing). */
  composition: Composition;
  temperature: number;
  /** The pinned steel (A), when the link was made in compare mode. */
  pinned: Composition | null;
}

/** Elements not in the link are 0, so a steel without Mn or Si reloads as it was saved. */
const ZERO: Composition = Object.fromEntries(Object.keys(EMPTY_COMPOSITION).map((k) => [k, 0])) as unknown as Composition;

function write(p: URLSearchParams, c: Composition, prefix: string) {
  for (const el of ELEMENTS) {
    const v = c[el.key];
    if (v > 0) p.set(`${prefix}${el.key}`, v.toFixed(2));
  }
}

/** Query string for a steel, e.g. `?C=0.45&Mn=0.75&T=900`. Only non-zero elements are written.
 *  A pinned steel (compare mode) is written with an `a` prefix, e.g. `aC=0.18`. */
export function toQuery(composition: Composition, temperature: number, pinned: Composition | null = null): string {
  const p = new URLSearchParams();
  write(p, composition, '');
  if (pinned) write(p, pinned, 'a');
  p.set('T', String(Math.round(temperature)));
  return `?${p.toString()}`;
}

/** Reads one steel from a query string. Untrusted input: parsed, checked finite, clamped to slider range. */
function read(p: URLSearchParams, prefix: string): Composition | null {
  const composition: Composition = { ...ZERO };
  let found = false;
  for (const el of ELEMENTS) {
    const raw = p.get(`${prefix}${el.key}`);
    if (raw === null) continue;
    const v = Number.parseFloat(raw);
    if (!Number.isFinite(v)) continue;
    composition[el.key] = Math.min(el.max, Math.max(0, v));
    found = true;
  }
  return found ? composition : null;
}

/** Reads a shared state from a query string. Returns null when no current steel is present. */
export function fromQuery(search: string): SharedState | null {
  const p = new URLSearchParams(search);
  const composition = read(p, '');
  if (!composition) return null;
  const t = Number.parseFloat(p.get('T') ?? '');
  const temperature = Number.isFinite(t) ? Math.min(1500, Math.max(500, Math.round(t / 10) * 10)) : 900;
  return { composition, temperature, pinned: read(p, 'a') };
}
