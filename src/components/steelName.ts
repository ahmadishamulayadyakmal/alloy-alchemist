import type { Composition } from '../lib/metallurgy';
import { ELEMENTS, PRESETS } from '../lib/metallurgy';

/** The preset name when the sliders match a preset exactly (to the slider step), else "Custom steel". */
export function steelName(c: Composition): string {
  const hit = PRESETS.find((p) => ELEMENTS.every((e) => Math.abs(p.composition[e.key] - c[e.key]) < e.step / 2));
  return hit ? hit.name : 'Custom steel';
}

/** "C 0.45, Mn 0.75" for the non-zero elements. */
export function compositionText(c: Composition): string {
  return ELEMENTS.filter((e) => c[e.key] > 0).map((e) => `${e.symbol} ${c[e.key].toFixed(2)}`).join(', ') || 'pure iron';
}
