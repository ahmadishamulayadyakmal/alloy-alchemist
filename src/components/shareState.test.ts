import { describe, expect, it } from 'vitest';
import { EMPTY_COMPOSITION } from '../lib/metallurgy';
import { fromQuery, toQuery } from './shareState';

describe('shareState', () => {
  it('round-trips both steels, keeping zero elements at zero', () => {
    const b = { ...EMPTY_COMPOSITION, C: 0.3, Mn: 0, Si: 0 };
    const a = { ...EMPTY_COMPOSITION, C: 0.18, Cr: 1 };
    const s = fromQuery(toQuery(b, 850, a))!;
    expect(s.composition.C).toBeCloseTo(0.3);
    expect(s.composition.Mn).toBe(0);
    expect(s.pinned?.Cr).toBe(1);
    expect(s.temperature).toBe(850);
  });
  it('has no pinned steel when the link carries only one', () => {
    expect(fromQuery('?C=0.45&T=900')!.pinned).toBeNull();
  });
  it('clamps and ignores bad input', () => {
    const s = fromQuery('?C=1.5&Mn=999&Ni=abc&aC=-4')!;
    expect(s.composition.Mn).toBe(2);
    expect(s.composition.Ni).toBe(0);
    expect(s.pinned?.C).toBe(0);
  });
});
