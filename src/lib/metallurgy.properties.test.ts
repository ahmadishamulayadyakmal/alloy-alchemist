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
  EMPTY_COMPOSITION,
  ELEMENTS,
  estimatedHardness,
  martensiteStart,
  phaseAt,
  recommendHeatTreatment,
  stainlessFamily,
  weldabilityBand,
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
