import { describe, expect, it } from 'vitest';
import { analyzeInput, analyzeSteel, DISCLAIMER, explainSource, listPresets, METRICS } from './handlers.ts';

describe('mcp handlers', () => {
  it('AISI 1045: CE 0.575 (hand-checked: 0.45 + 0.75/6), Ms 539-423*0.45-30.4*0.75', () => {
    const { data } = analyzeSteel(analyzeInput.parse({ C: 0.45, Mn: 0.75, Si: 0.25 }));
    expect((data.carbon_equivalent as { value: number }).value).toBeCloseTo(0.575, 3);
    expect((data.martensite_start as { value: number }).value).toBeCloseTo(325.85, 0);
    expect((data.weldability as { band: string }).band).toBe('preheat');
    expect(data.disclaimer).toBe(DISCLAIMER);
  });

  it('austenitic stainless (304): CE and weldability band are null with a reason', () => {
    const { data } = analyzeSteel(analyzeInput.parse({ C: 0.08, Cr: 19, Ni: 9.5 }));
    const ce = data.carbon_equivalent as { value: number | null; note: string };
    expect(ce.value).toBeNull();
    expect(ce.note).toContain('Not applicable');
    expect((data.weldability as { band: string | null }).band).toBeNull();
  });

  it('hardness is a band, not one number', () => {
    const { data } = analyzeSteel(analyzeInput.parse({ C: 0.45 }));
    const h = data.hardness_as_quenched as { low: number; high: number };
    expect(h.high - h.low).toBeCloseTo(10, 5);
  });

  it('rejects values outside the slider ranges and missing carbon', () => {
    expect(analyzeInput.safeParse({ C: 2.5 }).success).toBe(false);
    expect(analyzeInput.safeParse({ C: 0.4, Cr: 21 }).success).toBe(false);
    expect(analyzeInput.safeParse({ C: -1 }).success).toBe(false);
    expect(analyzeInput.safeParse({ Mn: 1 }).success).toBe(false);
  });

  it('lists presets with the disclaimer', () => {
    const { data } = listPresets();
    expect((data.presets as { id: string }[]).map((p) => p.id)).toContain('1045');
    expect(data.disclaimer).toBe(DISCLAIMER);
  });

  it('explains every metric with a named model and the disclaimer', () => {
    for (const m of METRICS) {
      const { data } = explainSource(m);
      expect(data.model).toBeTruthy();
      expect(data.formula).toBeTruthy();
      expect(data.disclaimer).toBe(DISCLAIMER);
    }
    expect(explainSource('ms').data.model).toContain('Andrews (1965)');
  });
});
