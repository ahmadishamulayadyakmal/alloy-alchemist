import type { Composition } from '../lib/metallurgy';
import { ELEMENTS, EMPTY_COMPOSITION } from '../lib/metallurgy';

export interface SharedState {
  composition: Composition;
  temperature: number;
}

/** Query string for a steel, e.g. `?C=0.45&Mn=0.75&T=900`. Only non-zero elements are written. */
export function toQuery(composition: Composition, temperature: number): string {
  const p = new URLSearchParams();
  for (const el of ELEMENTS) {
    const v = composition[el.key];
    if (v > 0) p.set(el.key, v.toFixed(2));
  }
  p.set('T', String(Math.round(temperature)));
  return `?${p.toString()}`;
}

/** Reads a shared steel from a query string. Input is untrusted: every value is parsed,
 *  checked for finiteness and clamped to the slider range. Returns null when no element is present. */
export function fromQuery(search: string): SharedState | null {
  const p = new URLSearchParams(search);
  const composition: Composition = { ...EMPTY_COMPOSITION };
  let found = false;
  for (const el of ELEMENTS) {
    const raw = p.get(el.key);
    if (raw === null) continue;
    const v = Number.parseFloat(raw);
    if (!Number.isFinite(v)) continue;
    composition[el.key] = Math.min(el.max, Math.max(0, v));
    found = true;
  }
  if (!found) return null;
  const t = Number.parseFloat(p.get('T') ?? '');
  const temperature = Number.isFinite(t) ? Math.min(1500, Math.max(500, Math.round(t / 10) * 10)) : 900;
  return { composition, temperature };
}
