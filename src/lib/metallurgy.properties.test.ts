import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import {
  a3Line,
  acmLine,
  ac3Applicable,
  ac3Temperature,
  analyze,
  AC1_TEMPERATURE,
  carbonEquivalent,
  CE_GOOD_MAX,
  CE_PREHEAT_MAX,
  compareAnalyses,
  DESIGN_BRIEFS,
  EMPTY_COMPOSITION,
  ELEMENTS,
  estimatedHardness,
  martensiteStart,
  phaseAt,
  recommendHeatTreatment,
  stainlessFamily,
  weldabilityBand,
  ceApplicable,
} from './metallurgy';
import type { Composition, ElementKey } from './metallurgy';

/** Any composition inside the mixer slider ranges (ELEMENTS[].max), traces at 0 as in the app. */
const compositionArb: fc.Arbitrary<Composition> = fc
  .record(Object.fromEntries(ELEMENTS.map((e) => [e.key, fc.double({ min: 0, max: e.max, noNaN: true })])) as Record<string, fc.Arbitrary<number>>)
  .map((r) => ({ ...EMPTY_COMPOSITION, ...r }) as Composition);

const elementArb = (keys: ElementKey[]) => fc.constantFrom(...keys);
const deltaArb = fc.double({ min: 0, max: 2, noNaN: true });

/** Raising one element by delta (kept within its slider max) must not raise `f`. */
function bump(c: Composition, key: ElementKey, d: number): Composition {
  const max = ELEMENTS.find((e) => e.key === key)!.max;
  return { ...c, [key]: Math.min(max, c[key] + d) };
}

describe('property: Ms (Andrews 1965)', () => {
  it('never rises when C, Mn, Ni, Cr or Mo increases', () => {
    fc.assert(
      fc.property(compositionArb, elementArb(['C', 'Mn', 'Ni', 'Cr', 'Mo']), deltaArb, (c, k, d) => {
        expect(martensiteStart(bump(c, k, d))).toBeLessThanOrEqual(martensiteStart(c));
      }),
    );
  });
});

describe('property: carbon equivalent (IIW)', () => {
  it('never falls when any CE element increases', () => {
    fc.assert(
      fc.property(compositionArb, elementArb(['C', 'Mn', 'Cr', 'Mo', 'V', 'Ni', 'Cu']), deltaArb, (c, k, d) => {
        expect(carbonEquivalent(bump(c, k, d))).toBeGreaterThanOrEqual(carbonEquivalent(c) - 1e-12);
      }),
    );
  });

  it('is never negative', () => {
    fc.assert(fc.property(compositionArb, (c) => carbonEquivalent(c) >= 0));
  });
});

describe('property: weldability bands', () => {
  it('follows the 0.40 and 0.60 thresholds for any CE', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 5, noNaN: true }), (ce) => {
        const b = weldabilityBand(ce);
        if (ce <= CE_GOOD_MAX) expect(b).toBe('good');
        else if (ce <= CE_PREHEAT_MAX) expect(b).toBe('preheat');
        else expect(b).toBe('procedure');
      }),
    );
  });

  it('the advice text matches the band of the composition CE', () => {
    fc.assert(
      fc.property(compositionArb, (c) => {
        if (!ceApplicable(c)) return; // austenitic stainless: no CE band (see the CE applicability property)
        const text = recommendHeatTreatment(c).weldability;
        const band = weldabilityBand(carbonEquivalent(c));
        const start = { good: 'Good', preheat: 'Fair', procedure: 'Poor' }[band];
        expect(text.startsWith(start)).toBe(true);
      }),
    );
  });
});

describe('property: hardness band', () => {
  it('has low <= typical <= high, stays within [0, 70], and is finite', () => {
    fc.assert(
      fc.property(compositionArb, (c) => {
        const h = estimatedHardness(c);
        expect(h.low).toBeLessThanOrEqual(h.typical);
        expect(h.typical).toBeLessThanOrEqual(h.high);
        expect(h.low).toBeGreaterThanOrEqual(0);
        expect(h.high).toBeLessThanOrEqual(70);
        expect(Number.isFinite(h.typical)).toBe(true);
      }),
    );
  });

  it('never falls when carbon increases (hardenable steels)', () => {
    fc.assert(
      fc.property(compositionArb, deltaArb, (c, d) => {
        const c2 = bump(c, 'C', d);
        fc.pre(estimatedHardness(c).hardenable && estimatedHardness(c2).hardenable);
        expect(estimatedHardness(c2).typical).toBeGreaterThanOrEqual(estimatedHardness(c).typical);
      }),
    );
  });
});

describe('property: no NaN or Infinity in slider ranges', () => {
  it('analyze() returns finite numbers everywhere', () => {
    fc.assert(
      fc.property(compositionArb, (c) => {
        const a = analyze(c);
        for (const n of [a.iron, a.ce, a.ms, a.ac3, a.hardness.typical, a.hardness.low, a.hardness.high]) {
          expect(Number.isFinite(n)).toBe(true);
        }
        const ht = a.heatTreatment.austenitizingC;
        if (ht !== null) expect(Number.isFinite(ht)).toBe(true);
        for (const p of [...a.microstructure.annealed, ...a.microstructure.quenched]) {
          expect(Number.isFinite(p.fraction)).toBe(true);
        }
      }),
    );
  });

  it('phase fractions are within [0, 1] and sum to 1', () => {
    fc.assert(
      fc.property(compositionArb, (c) => {
        const m = analyze(c).microstructure;
        for (const set of [m.annealed, m.quenched]) {
          for (const p of set) {
            expect(p.fraction).toBeGreaterThanOrEqual(0);
            expect(p.fraction).toBeLessThanOrEqual(1);
          }
          expect(set.reduce((s, p) => s + p.fraction, 0)).toBeCloseTo(1, 9);
        }
      }),
    );
  });
});

describe('property: simplified Fe-C diagram', () => {
  it('A3 and Acm meet the 727 °C eutectoid at 0.77 wt% C (within 0.5 °C)', () => {
    expect(Math.abs(a3Line(0.77 - 1e-9) - AC1_TEMPERATURE)).toBeLessThan(0.5);
    expect(Math.abs(acmLine(0.77 + 1e-9) - AC1_TEMPERATURE)).toBeLessThan(0.5);
  });

  it('A3 never rises with carbon; Acm never falls with carbon', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 2, noNaN: true }), fc.double({ min: 0, max: 1, noNaN: true }), (c, d) => {
        expect(a3Line(c + d)).toBeLessThanOrEqual(a3Line(c));
        if (c > 0.77) expect(acmLine(c + d)).toBeGreaterThanOrEqual(acmLine(c));
      }),
    );
  });

  it('phaseAt always returns a region, and is austenite above both lines', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 2, noNaN: true }), fc.double({ min: 0, max: 1600, noNaN: true }), (c, t) => {
        expect(phaseAt(c, t)).toBeTruthy();
        const above = c <= 0.77 ? a3Line(c) : acmLine(c);
        if (t > above && t < 1495) expect(phaseAt(c, t)).toBe('Austenite (γ)');
      }),
    );
  });
});

describe('property: stainless and quench advice', () => {
  it('austenitic and ferritic stainless never get quench or austenitizing advice', () => {
    fc.assert(
      fc.property(compositionArb, (c) => {
        const f = stainlessFamily(c);
        fc.pre(f === 'austenitic' || f === 'ferritic');
        const ht = recommendHeatTreatment(c);
        expect(ht.quenchMedium).toBeNull();
        expect(ht.austenitizingC).toBeNull();
        expect(estimatedHardness(c).hardenable).toBe(false);
      }),
    );
  });

  it('Cr >= 16 and Ni >= 8 is always austenitic; Cr < 10.5 is never stainless', () => {
    fc.assert(
      fc.property(compositionArb, (c) => {
        if (c.Cr >= 16 && c.Ni >= 8) expect(stainlessFamily(c)).toBe('austenitic');
        if (c.Cr < 10.5) expect(stainlessFamily(c)).toBeNull();
      }),
    );
  });

  it('austenitizing guide is Ac3 + 30 exactly when Ac3 applies', () => {
    fc.assert(
      fc.property(compositionArb, (c) => {
        const guide = recommendHeatTreatment(c).austenitizingC;
        if (ac3Applicable(c)) expect(guide).toBe(ac3Temperature(c) + 30);
        else expect(guide).toBeNull();
      }),
    );
  });
});

describe('property: compare mode', () => {
  it('a steel compared with itself differs in nothing', () => {
    fc.assert(
      fc.property(compositionArb, (c) => {
        const a = analyze(c);
        expect(compareAnalyses(a, a).every((d) => d.change === 'same')).toBe(true);
      }),
    );
  });

  it('swapping A and B flips higher and lower, and keeps same and different', () => {
    const flip = { same: 'same', higher: 'lower', lower: 'higher', different: 'different' } as const;
    fc.assert(
      fc.property(compositionArb, compositionArb, (x, y) => {
        const ab = compareAnalyses(analyze(x), analyze(y));
        const ba = compareAnalyses(analyze(y), analyze(x));
        ab.forEach((d, i) => expect(ba[i].change).toBe(flip[d.change]));
      }),
    );
  });

  it('the change agrees with the engine numbers, and no text holds NaN', () => {
    fc.assert(
      fc.property(compositionArb, compositionArb, (x, y) => {
        const a = analyze(x);
        const b = analyze(y);
        const ds = compareAnalyses(a, b);
        const get = (k: string) => ds.find((d) => d.key === k)!;
        if (b.ms > a.ms) expect(get('ms').change).toBe('higher');
        if (b.ms < a.ms) expect(get('ms').change).toBe('lower');
        if (b.ms === a.ms) expect(get('ms').change).toBe('same');
        for (const d of ds) expect(`${d.a} ${d.b} ${d.why}`).not.toMatch(/NaN|undefined|Infinity/);
      }),
    );
  });
});

describe('property: design brief checks', () => {
  const brief = (id: string) => DESIGN_BRIEFS.find((b) => b.id === id)!;
  it('"welds without preheat" is met exactly when the weldability band is good', () => {
    fc.assert(
      fc.property(compositionArb, (c) => {
        const met = brief('weld-hard').conditions[0].check(analyze(c)).met;
        expect(met).toBe(analyze(c).ceApplicable && weldabilityBand(carbonEquivalent(c)) === 'good');
      }),
    );
  });

  it('"stainless" is met exactly when Cr >= 10.5, and a non-hardenable verdict matches the hardness band', () => {
    fc.assert(
      fc.property(compositionArb, (c) => {
        const [stainless, soft] = brief('stainless-soft').conditions.map((k) => k.check(analyze(c)).met);
        expect(stainless).toBe(c.Cr >= 10.5);
        expect(soft).toBe(!estimatedHardness(c).hardenable);
      }),
    );
  });

  it('the hardness condition never holds for a steel the engine calls not hardenable', () => {
    fc.assert(
      fc.property(compositionArb, (c) => {
        const met = brief('weld-hard').conditions[1].check(analyze(c)).met;
        if (!estimatedHardness(c).hardenable) expect(met).toBe(false);
      }),
    );
  });
});

describe('property: CE applicability (austenitic stainless)', () => {
  it('CE is applicable exactly when the steel is not austenitic stainless, and the heat-treatment text says so', () => {
    fc.assert(
      fc.property(compositionArb, (c) => {
        const a = analyze(c);
        expect(a.ceApplicable).toBe(stainlessFamily(c) !== 'austenitic');
        expect(ceApplicable(c)).toBe(a.ceApplicable);
        expect(recommendHeatTreatment(c).weldability.includes('not applicable')).toBe(!a.ceApplicable);
      }),
    );
  });

  it('compare never ranks weldability higher or lower when either steel has no CE band', () => {
    fc.assert(
      fc.property(compositionArb, compositionArb, (x, y) => {
        const weld = compareAnalyses(analyze(x), analyze(y)).find((d) => d.key === 'weld')!;
        if (!ceApplicable(x) || !ceApplicable(y)) expect(['same', 'different']).toContain(weld.change);
      }),
    );
  });
});
