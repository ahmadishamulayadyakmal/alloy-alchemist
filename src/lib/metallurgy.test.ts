import { describe, expect, it } from 'vitest';
import {
  a3Line,
  acmLine,
  ac3Applicable,
  ac3Temperature,
  analyze,
  carbonEquivalent,
  ceApplicable,
  buildTutorNotes,
  compareAnalyses,
  DESIGN_BRIEFS,
  ELEMENTS,
  EMPTY_COMPOSITION,
  estimatedHardness,
  recommendHeatTreatment,
  stainlessFamily,
  weldabilityBand,
  martensiteStart,
  phaseAt,
  predictMicrostructure,
  PRESETS,
} from './metallurgy';

const preset = (id: string) => PRESETS.find((p) => p.id === id)!.composition;

describe('carbonEquivalent (IIW)', () => {
  it('computes CE for AISI 1045: 0.45 + 0.75/6 = 0.575', () => {
    expect(carbonEquivalent(preset('1045'))).toBeCloseTo(0.575, 3);
  });
  it('computes CE for AISI 4140: 0.40 + 0.85/6 + (1.0+0.2)/5 = 0.782', () => {
    expect(carbonEquivalent(preset('4140'))).toBeCloseTo(0.782, 3);
  });
  it('316L has a high CE from nickel and chromium', () => {
    expect(carbonEquivalent(preset('316l'))).toBeGreaterThan(3);
  });
});

describe('martensiteStart (Andrews 1965)', () => {
  it('computes Ms for AISI 1045 ≈ 326 °C', () => {
    expect(martensiteStart(preset('1045'))).toBeCloseTo(326, 0);
  });
  it('alloying depresses Ms: 4340 is lower than 1045', () => {
    expect(martensiteStart(preset('4340'))).toBeLessThan(martensiteStart(preset('1045')));
  });
  it('returns the raw value, not a clamped one: D2 = 539 − 634.5 − 12.16 − 145.2 − 7.5 = −260', () => {
    expect(martensiteStart(preset('d2'))).toBe(-260);
  });
  it('extreme composition is unclamped: 539 − 846 − 60.8 − 265.5 − 242 − 37.5 = −913', () => {
    const ms = martensiteStart({ ...EMPTY_COMPOSITION, C: 2, Cr: 20, Ni: 15, Mo: 5, Mn: 2 });
    expect(ms).toBe(-913);
  });
  it('316L Ms = 539 − 12.69 − 45.6 − 212.4 − 205.7 − 18.75 ≈ 44', () => {
    expect(martensiteStart(preset('316l'))).toBe(44);
  });
});

describe('ac3Temperature (Andrews 1965)', () => {
  it('computes Ac3 for AISI 1045 ≈ 762 °C', () => {
    expect(ac3Temperature(preset('1045'))).toBeCloseTo(762, 0);
  });
  it('returns the raw value: D2 = 910 − 248.62 + 13.41 + 104 + 31.5 − 12 − 132 ≈ 666', () => {
    expect(ac3Temperature(preset('d2'))).toBe(666);
  });
  it('316L raw Ac3 = 561.5 → 562 (outside the model, not clamped to 700)', () => {
    expect(ac3Temperature(preset('316l'))).toBe(562);
  });
  it('each trace term matches its coefficient (C = 0 base is 910)', () => {
    const z = EMPTY_COMPOSITION;
    const at = (over: Partial<typeof z>) => ac3Temperature({ ...z, C: 0, Mn: 0, Si: 0, ...over });
    expect(at({})).toBe(910);
    expect(at({ Ni: 1 })).toBe(895); // −15.2
    expect(at({ Si: 1 })).toBe(955); // +44.7
    expect(at({ V: 1 })).toBe(1014); // +104
    expect(at({ Mo: 2 })).toBe(973); // +63
    expect(at({ W: 1 })).toBe(923); // +13.1
    expect(at({ Mn: 1 })).toBe(880); // −30
    expect(at({ Cr: 1 })).toBe(899); // −11
    expect(at({ Cu: 1 })).toBe(890); // −20
    expect(at({ P: 0.1 })).toBe(980); // +70
    expect(at({ Al: 0.1 })).toBe(950); // +40
    expect(at({ As: 0.1 })).toBe(922); // +12
    expect(at({ Ti: 0.1 })).toBe(950); // +40
  });
  it('applies only to hardenable steels with C ≤ 0.77', () => {
    expect(ac3Applicable(preset('1045'))).toBe(true);
    expect(ac3Applicable(preset('d2'))).toBe(false);
    expect(ac3Applicable(preset('316l'))).toBe(false);
  });
  it('silicon raises Ac3', () => {
    const base = preset('1045');
    expect(ac3Temperature({ ...base, Si: 2 })).toBeGreaterThan(ac3Temperature(base));
  });
});

describe('estimatedHardness', () => {
  it('gives a band around 60 HRC for 0.45% C', () => {
    const h = estimatedHardness(preset('1045'));
    expect(h.typical).toBeGreaterThanOrEqual(55);
    expect(h.typical).toBeLessThanOrEqual(65);
    expect(h.low).toBeLessThan(h.typical);
    expect(h.high).toBeGreaterThan(h.typical);
  });
  it('0.25% C: 20 + 60·√0.25 = 50 HRC, band exactly 45–55', () => {
    const h = estimatedHardness({ ...EMPTY_COMPOSITION, C: 0.25 });
    expect([h.low, h.typical, h.high]).toEqual([45, 50, 55]);
  });
  it('has no cliff at C = 0.05: 0.04% → 32, 0.05% → 33 HRC', () => {
    expect(estimatedHardness({ ...EMPTY_COMPOSITION, C: 0.04 }).typical).toBe(32);
    expect(estimatedHardness({ ...EMPTY_COMPOSITION, C: 0.05 }).typical).toBe(33);
  });
  it('very low carbon is flagged as an upper bound, not zero', () => {
    const h = estimatedHardness({ ...EMPTY_COMPOSITION, C: 0.02 });
    expect(h.typical).toBe(28);
    expect(h.note).toMatch(/upper bound/);
  });
  it('caps at 65 HRC with a true ±5 band (60–70)', () => {
    const h = estimatedHardness({ ...EMPTY_COMPOSITION, C: 0.64 }); // 20 + 48 = 68 → cap 65
    expect([h.low, h.typical, h.high]).toEqual([60, 65, 70]);
    expect(estimatedHardness(preset('d2')).typical).toBe(65);
  });
  it('flags non-hardenable families: 316L and ferritic stainless', () => {
    expect(estimatedHardness(preset('316l')).hardenable).toBe(false);
    expect(estimatedHardness({ ...EMPTY_COMPOSITION, C: 0.08, Cr: 17 }).hardenable).toBe(false);
    expect(estimatedHardness(preset('1045')).hardenable).toBe(true);
  });
});

describe('predictMicrostructure', () => {
  it('recognizes 316L as austenitic stainless that cannot harden by quenching', () => {
    const m = predictMicrostructure(preset('316l'));
    expect(m.family).toMatch(/Austenitic stainless/);
    expect(m.quenched[0].phase).toBe('Austenite');
  });
  it('recognizes D2 as a high-carbon, hardenable grade', () => {
    const m = predictMicrostructure(preset('d2'));
    expect(m.quenched.some((p) => p.phase === 'Martensite')).toBe(true);
  });
  it('predicts ferrite + pearlite for annealed 1045', () => {
    const m = predictMicrostructure(preset('1045'));
    const names = m.annealed.map((p) => p.phase);
    expect(names).toContain('Ferrite');
    expect(names).toContain('Pearlite');
  });
  it('flags high CE grades for welding preheat', () => {
    const m = predictMicrostructure(preset('4140'));
    expect(m.flags.some((f) => f.includes('preheat'))).toBe(true);
  });
  it('uses the 0.40 band: CE 0.42 gets a preheat flag, CE 0.31 does not', () => {
    const mid = predictMicrostructure({ ...EMPTY_COMPOSITION, C: 0.42, Mn: 0, Si: 0 }); // CE = 0.42
    expect(mid.flags.some((f) => f.includes('preheat'))).toBe(true);
    expect(predictMicrostructure(preset('1018')).flags.some((f) => f.includes('preheat'))).toBe(false);
  });
  it('annealed 1045 uses the lever rule: pearlite 0.45/0.77 = 58%, ferrite 42%', () => {
    const m = predictMicrostructure(preset('1045'));
    expect(m.annealed.map((p) => [p.phase, p.label, p.exact])).toEqual([
      ['Ferrite', '42%', true],
      ['Pearlite', '58%', true],
    ]);
  });
  it('quenched phases are qualitative, never exact percentages', () => {
    for (const p of PRESETS) {
      for (const ph of predictMicrostructure(p.composition).quenched) {
        if (ph.exact) expect(ph.fraction).toBe(1);
        else expect(ph.label).not.toMatch(/%/);
      }
    }
  });
  it('D2 (Ms −260 °C) flags retained austenite', () => {
    const m = predictMicrostructure(preset('d2'));
    expect(m.flags.some((f) => f.includes('Ms is -260'))).toBe(true);
  });
  it('1045 (Ms 326 °C) has no retained-austenite flag', () => {
    expect(predictMicrostructure(preset('1045')).flags.some((f) => f.includes('retained'))).toBe(false);
  });
});

describe('stainlessFamily', () => {
  it('classifies by Cr ≥ 10.5, austenitic needs Cr ≥ 16 and Ni ≥ 8', () => {
    expect(stainlessFamily(preset('1045'))).toBeNull();
    expect(stainlessFamily(preset('316l'))).toBe('austenitic');
    expect(stainlessFamily(preset('d2'))).toBe('martensitic');
    expect(stainlessFamily({ ...EMPTY_COMPOSITION, C: 0.08, Cr: 17 })).toBe('ferritic');
    expect(stainlessFamily({ ...EMPTY_COMPOSITION, C: 0.4, Cr: 17, Ni: 7.9 })).toBe('martensitic');
    expect(stainlessFamily({ ...EMPTY_COMPOSITION, C: 0.4, Cr: 10.4 })).toBeNull();
  });
});

describe('weldabilityBand (one helper, 0.40 / 0.60)', () => {
  it('splits at 0.40 and 0.60 inclusive on the lower band', () => {
    expect(weldabilityBand(0.4)).toBe('good');
    expect(weldabilityBand(0.41)).toBe('preheat');
    expect(weldabilityBand(0.6)).toBe('preheat');
    expect(weldabilityBand(0.61)).toBe('procedure');
  });
  it('1018: CE = 0.18 + 0.8/6 = 0.313 → good; 1045: 0.575 → preheat; 4140: 0.782 → procedure', () => {
    expect(recommendHeatTreatment(preset('1018')).weldability).toMatch(/^Good/);
    expect(recommendHeatTreatment(preset('1045')).weldability).toMatch(/^Fair/);
    expect(recommendHeatTreatment(preset('4140')).weldability).toMatch(/^Poor/);
  });
});

describe('Fe–C diagram lines (simplified)', () => {
  it('a3Line = 912 − 240·C below 0.77: 0.45 → 804, 0.5 → 792', () => {
    expect(a3Line(0.45)).toBeCloseTo(804, 6);
    expect(a3Line(0.5)).toBeCloseTo(792, 6);
  });
  it('a3Line is 912 at C = 0 and the 727 eutectoid at and above 0.77', () => {
    expect(a3Line(0)).toBe(912);
    expect(a3Line(0.77)).toBe(727);
    expect(a3Line(1)).toBe(727);
  });
  it('acmLine = 727 + 313·(C − 0.77): 1.0 → 798.99, none at or below 0.77', () => {
    expect(acmLine(1)).toBeCloseTo(798.99, 2);
    expect(acmLine(1.2)).toBeCloseTo(861.59, 2);
    expect(acmLine(0.5)).toBe(Number.POSITIVE_INFINITY);
  });
});

describe('recommendHeatTreatment', () => {
  it('1045: Ac3 762 + 30 = 792 °C, water quench (alloy 0, CE 0.575 < 0.60)', () => {
    const h = recommendHeatTreatment(preset('1045'));
    expect(h.austenitizingC).toBe(792);
    expect(h.quenchMedium).toBe('Water');
  });
  it('4140: Ac3 763 + 30 = 793 °C, oil quench (Cr+Mo+Ni = 1.2 but CE 0.782 ≥ 0.60)', () => {
    const h = recommendHeatTreatment(preset('4140'));
    expect(h.austenitizingC).toBe(793);
    expect(h.quenchMedium).toBe('Oil');
  });
  it('316L: not hardenable, no austenitizing guide and no quench advice', () => {
    const h = recommendHeatTreatment(preset('316l'));
    expect(h.austenitizingC).toBeNull();
    expect(h.quenchMedium).toBeNull();
    expect(h.quenchNote).toMatch(/does not harden/);
  });
  it('D2 (C 1.5 > 0.77): Ac3 equation out of range, so no austenitizing temperature', () => {
    const h = recommendHeatTreatment(preset('d2'));
    expect(h.austenitizingC).toBeNull();
    expect(h.austenitizingNote).toMatch(/outside the teaching range/);
    expect(h.quenchMedium).toBe('Air');
  });
  it('quench advice is tagged as a rule of thumb', () => {
    expect(recommendHeatTreatment(preset('1045')).quenchNote).toMatch(/rule of thumb/i);
  });
});

describe('buildTutorNotes', () => {
  it('quotes the raw D2 Ms (−260) and never the old clamp', () => {
    const notes = buildTutorNotes(preset('d2'), analyze(preset('d2')));
    expect(notes[0].title).toContain('-260');
    expect(notes[0].body).toMatch(/retained austenite/);
  });
  it('explains why 316L does not harden', () => {
    const notes = buildTutorNotes(preset('316l'), analyze(preset('316l')));
    expect(notes.some((n) => n.title.includes('not harden'))).toBe(true);
  });
});

describe('phaseAt (simplified Fe-C diagram)', () => {
  it('0.45% C at 900 °C is austenite', () => {
    expect(phaseAt(0.45, 900)).toBe('Austenite (γ)');
  });
  it('0.45% C at 800 °C is ferrite + austenite', () => {
    expect(phaseAt(0.45, 800)).toBe('Ferrite + Austenite');
  });
  it('0.45% C at 600 °C is ferrite + pearlite', () => {
    expect(phaseAt(0.45, 600)).toBe('Ferrite + Pearlite');
  });
  it('1.2% C at 600 °C is pearlite + cementite', () => {
    expect(phaseAt(1.2, 600)).toBe('Pearlite + Cementite');
  });
  it('above 1495 °C is liquid', () => {
    expect(phaseAt(0.45, 1550)).toBe('Liquid');
  });
});

describe('analyze (end to end)', () => {
  it('returns a consistent analysis for every preset', () => {
    for (const p of PRESETS) {
      const a = analyze(p.composition);
      expect(a.iron).toBeGreaterThan(60);
      expect(a.iron).toBeLessThanOrEqual(100);
      expect(a.ms).toBe(martensiteStart(p.composition));
      expect(a.ac3).toBe(ac3Temperature(p.composition));
      if (a.heatTreatment.austenitizingC !== null) {
        expect(a.heatTreatment.austenitizingC).toBe(a.ac3 + 30);
      }
    }
  });
});


describe('new grade presets (middle of the cited standard ranges)', () => {
  it('304 is austenitic stainless and not hardenable', () => {
    expect(stainlessFamily(preset('304'))).toBe('austenitic');
    expect(estimatedHardness(preset('304')).hardenable).toBe(false);
  });
  it('8620 CE = 0.20 + 0.8/6 + (0.5 + 0.2)/5 + 0.55/15 = 0.51, so preheat', () => {
    expect(carbonEquivalent(preset('8620'))).toBeCloseTo(0.51, 3);
    expect(weldabilityBand(carbonEquivalent(preset('8620')))).toBe('preheat');
  });
  it('1095 hardness hits the 65 HRC cap: 20 + 60*sqrt(0.97) = 79.1', () => {
    expect(estimatedHardness(preset('1095')).typical).toBe(65);
  });
  it('1020 has no silicon (the standard gives no range) and CE = 0.20 + 0.45/6 = 0.275', () => {
    expect(preset('1020').Si).toBe(0);
    expect(carbonEquivalent(preset('1020'))).toBeCloseTo(0.275, 3);
  });
  it('every preset stays inside the slider ranges', () => {
    for (const p of PRESETS) {
      for (const e of ELEMENTS) expect(p.composition[e.key]).toBeLessThanOrEqual(e.max);
    }
  });
});

describe('compareAnalyses (1018 as A, 1045 as B)', () => {
  const deltas = compareAnalyses(analyze(preset('1018')), analyze(preset('1045')));
  const get = (k: string) => deltas.find((d) => d.key === k)!;
  it('CE: 0.31 to 0.58 is higher, driven by carbon', () => {
    expect(get('ce').a).toBe('0.31');
    expect(get('ce').change).toBe('higher');
    expect(get('ce').why).toContain('C goes from 0.18 to 0.45');
  });
  it('Ms: 439 to 326 is lower, driven by carbon', () => {
    expect(get('ms').a).toBe('439 °C');
    expect(get('ms').b).toBe('326 °C');
    expect(get('ms').change).toBe('lower');
    expect(get('ms').why).toContain('C goes from 0.18 to 0.45');
  });
  it('hardness: typical 45 to 60 HRC is higher', () => {
    expect(get('hardness').a).toBe('40–50 HRC');
    expect(get('hardness').b).toBe('55–65 HRC');
    expect(get('hardness').change).toBe('higher');
  });
  it('weldability: good to preheat counts as "higher" (harder to weld)', () => {
    expect(get('weld').change).toBe('higher');
  });
  it('a hardenable steel against 316L is "different" for hardness', () => {
    const d = compareAnalyses(analyze(preset('1045')), analyze(preset('316l'))).find((x) => x.key === 'hardness')!;
    expect(d.change).toBe('different');
    expect(d.b).toBe('not hardenable');
  });
  it('the same steel twice has no differences', () => {
    const a = analyze(preset('4140'));
    expect(compareAnalyses(a, a).every((d) => d.change === 'same')).toBe(true);
  });
});

describe('design briefs', () => {
  const brief = (id: string) => DESIGN_BRIEFS.find((b) => b.id === id)!;
  const run = (id: string, comp: ReturnType<typeof preset>) => brief(id).conditions.map((c) => c.check(analyze(comp)).met);
  it('1045 is hardenable but CE 0.575 needs preheat', () => {
    expect(run('weld-hard', preset('1045'))).toEqual([false, true]);
  });
  it('316L is stainless and not hardenable', () => {
    expect(run('stainless-soft', preset('316l'))).toEqual([true, true]);
    expect(run('stainless-soft', preset('1045'))).toEqual([false, false]);
  });
  it('1018 is a low-carbon steel with 77% ferrite when slow-cooled (1 - 0.18/0.77)', () => {
    expect(run('tough-low-carbon', preset('1018'))).toEqual([true, true]);
    expect(run('tough-low-carbon', preset('1045'))).toEqual([false, false]);
  });
  it('the "one possible answer" meets every condition (C 0.27, Mn 0.6: CE 0.37, 51 HRC)', () => {
    expect(carbonEquivalent(brief('weld-hard').answer)).toBeCloseTo(0.37, 3);
    for (const b of DESIGN_BRIEFS) {
      expect(b.conditions.map((c) => c.check(analyze(b.answer)).met)).toEqual(b.conditions.map(() => true));
    }
  });
});

describe('CE applicability for austenitic stainless', () => {
  it('AISI 304 preset: CE is still 0.08 + 19/5 + 9.5/15 = 4.51 as a number, but flagged not applicable', () => {
    const c = preset('304');
    expect(carbonEquivalent(c)).toBeCloseTo(0.08 + 19 / 5 + 9.5 / 15, 6);
    expect(ceApplicable(c)).toBe(false);
    expect(analyze(c).ceApplicable).toBe(false);
    expect(recommendHeatTreatment(c).weldability).toContain('not applicable');
    expect(recommendHeatTreatment(c).weldability).not.toContain('Poor weldability');
  });

  it('AISI 1045 keeps its CE band (0.575 is preheat)', () => {
    expect(ceApplicable(preset('1045'))).toBe(true);
    expect(recommendHeatTreatment(preset('1045')).weldability).toContain('Fair weldability');
  });

  it('martensitic D2 tool steel (Cr 12, Ni 0) still has a CE band', () => {
    expect(ceApplicable(preset('d2'))).toBe(true);
  });

  it('compare 1045 vs 304 does not rank weldability', () => {
    const weld = compareAnalyses(analyze(preset('1045')), analyze(preset('304'))).find((d) => d.key === 'weld')!;
    expect(weld.change).toBe('different');
    expect(weld.b).toBe('Not applicable');
  });
});
