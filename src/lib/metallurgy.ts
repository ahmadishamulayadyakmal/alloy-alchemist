/**
 * Alloy Alchemist — metallurgy calculation engine.
 *
 * All formulas are established empirical models used for teaching.
 * Results are EDUCATIONAL ESTIMATES, not a substitute for datasheets,
 * standards, or laboratory testing.
 *
 * Sources:
 * - Carbon Equivalent (IIW): CE = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15
 * - Ms temperature: Andrews (1965), Ms (°C) = 539 - 423C - 30.4Mn - 17.7Ni - 12.1Cr - 7.5Mo
 * - Ac3 temperature: Andrews (1965), Ac3 (°C) = 910 - 203*sqrt(C) - 15.2Ni + 44.7Si
 *   + 104V + 31.5Mo + 13.1W - 30Mn - 11Cr - 20Cu + 700P + 400Al + 120As + 400Ti
 * - As-quenched hardness: standard hardness-vs-carbon curve, approximated as
 *   HRC ≈ 20 + 60*sqrt(C%), capped at ~65 HRC, shown as a band (±5 HRC).
 * - Fe-C diagram boundaries are a simplified teaching version.
 */

export interface Composition {
  /** Carbon, wt% — the single most important element in steel. */
  C: number;
  Mn: number;
  Si: number;
  Cr: number;
  Ni: number;
  Mo: number;
  V: number;
  Cu: number;
  /** Trace elements, kept at 0 in the mixer but part of the Ac3 equation. */
  P: number;
  Al: number;
  W: number;
  Ti: number;
  As: number;
}

export type ElementKey = keyof Composition;

export interface ElementDef {
  key: ElementKey;
  symbol: string;
  name: string;
  max: number;
  step: number;
  role: string;
}

/** Elements exposed in the mixer. Order matters: carbon first. */
export const ELEMENTS: ElementDef[] = [
  { key: 'C', symbol: 'C', name: 'Carbon', max: 2, step: 0.01, role: 'Sets hardness and strength. More carbon = harder, but more brittle.' },
  { key: 'Mn', symbol: 'Mn', name: 'Manganese', max: 2, step: 0.05, role: 'Boosts hardenability, deoxidizes the melt, counters sulfur.' },
  { key: 'Si', symbol: 'Si', name: 'Silicon', max: 2, step: 0.05, role: 'Deoxidizer; strengthens ferrite and raises Ac3.' },
  { key: 'Cr', symbol: 'Cr', name: 'Chromium', max: 20, step: 0.1, role: 'Above 10.5% it makes stainless steel; also adds hardenability and wear resistance.' },
  { key: 'Ni', symbol: 'Ni', name: 'Nickel', max: 15, step: 0.1, role: 'Stabilizes austenite, adds toughness — especially at low temperature.' },
  { key: 'Mo', symbol: 'Mo', name: 'Molybdenum', max: 5, step: 0.05, role: 'Deepens hardenability, resists temper softening, fights pitting in stainless.' },
  { key: 'V', symbol: 'V', name: 'Vanadium', max: 2, step: 0.05, role: 'Forms hard carbides; refines grain size.' },
  { key: 'Cu', symbol: 'Cu', name: 'Copper', max: 2, step: 0.05, role: 'Adds corrosion resistance; can strengthen by precipitation.' },
];

export const EMPTY_COMPOSITION: Composition = {
  C: 0.45, Mn: 0.75, Si: 0.25, Cr: 0, Ni: 0, Mo: 0, V: 0, Cu: 0,
  P: 0, Al: 0, W: 0, Ti: 0, As: 0,
};

export interface Preset {
  id: string;
  name: string;
  note: string;
  composition: Composition;
}

const base = (over: Partial<Composition>): Composition => ({ ...EMPTY_COMPOSITION, ...over });

export const PRESETS: Preset[] = [
  { id: '1045', name: 'AISI 1045', note: 'Classic medium-carbon engineering steel', composition: base({ C: 0.45, Mn: 0.75, Si: 0.25 }) },
  { id: '4140', name: 'AISI 4140', note: 'Cr-Mo alloy steel, shafts & gears', composition: base({ C: 0.4, Mn: 0.85, Si: 0.25, Cr: 1.0, Mo: 0.2 }) },
  { id: '4340', name: 'AISI 4340', note: 'Ni-Cr-Mo steel, high toughness', composition: base({ C: 0.4, Mn: 0.7, Si: 0.25, Cr: 0.8, Ni: 1.8, Mo: 0.25 }) },
  { id: '316l', name: '316L Stainless', note: 'Austenitic stainless, marine & medical', composition: base({ C: 0.03, Mn: 1.5, Si: 0.5, Cr: 17, Ni: 12, Mo: 2.5 }) },
  { id: 'd2', name: 'D2 Tool Steel', note: 'High-carbon, high-chromium cold-work tool steel', composition: base({ C: 1.5, Mn: 0.4, Si: 0.3, Cr: 12, Mo: 1.0, V: 1.0 }) },
  { id: '1018', name: 'AISI 1018', note: 'Mild steel, easy to weld & machine', composition: base({ C: 0.18, Mn: 0.8, Si: 0.2 }) },
  // The six grades below use the middle of the composition range, rounded to the 0.01 slider step in the named standard.
  // Elements with no range in the standard are left at 0, except where noted. Ranges re-checked 2026-12-02 against the AZoM datasheets named in each note (azom.com article IDs 9145, 6561, 6742, 6754, 6704) and theworldmaterial.com's table of ASTM A276/A240/A313 limits for 304.
  // ASTM A29/A29M and SAE J403 (carbon steels): 1020 C 0.18-0.23, Mn 0.30-0.60; 1095 C 0.90-1.03, Mn 0.30-0.50.
  { id: '1020', name: 'AISI 1020', note: 'Plain low-carbon steel. Middle of the range C 0.18–0.23, Mn 0.30–0.60. Source: AZoM, AISI 1020 (UNS G10200)', composition: base({ C: 0.2, Mn: 0.45, Si: 0 }) },
  { id: '1095', name: 'AISI 1095', note: 'Plain high-carbon steel, knives and springs. Middle of the range C 0.90–1.03, Mn 0.30–0.50. Source: AZoM, AISI 1095 (UNS G10950)', composition: base({ C: 0.97, Mn: 0.4, Si: 0 }) },
  // AZoM 4130: 4130 C 0.28-0.33, Mn 0.40-0.60, Si 0.15-0.35, Cr 0.80-1.10, Mo 0.15-0.25.
  { id: '4130', name: 'AISI 4130', note: 'Cr-Mo steel, tubing and airframes. Middle of the range C 0.28–0.33, Mn 0.40–0.60, Cr 0.80–1.10, Mo 0.15–0.25. Source: AZoM, AISI 4130 (UNS G41300)', composition: base({ C: 0.3, Mn: 0.5, Si: 0.25, Cr: 0.95, Mo: 0.2 }) },
  // ASTM A29/A29M and A322: 8620 C 0.18-0.23, Mn 0.70-0.90, Si 0.15-0.35, Cr 0.40-0.60, Ni 0.40-0.70, Mo 0.15-0.25.
  { id: '8620', name: 'AISI 8620', note: 'Ni-Cr-Mo case-hardening steel, gears. Middle of the range C 0.18–0.23, Mn 0.70–0.90, Cr 0.40–0.60, Ni 0.40–0.70, Mo 0.15–0.25. Source: AZoM, AISI 8620 (UNS G86200)', composition: base({ C: 0.2, Mn: 0.8, Si: 0.25, Cr: 0.5, Ni: 0.55, Mo: 0.2 }) },
  // 52100: two sources differ. theworldmaterial.com (A295): C 0.93-1.05, Cr 1.35-1.60. AZoM (G52986): C 0.98-1.10, Cr 1.30-1.60. Preset sits inside both. Other values: C 0.93-1.05, Mn 0.25-0.45, Si 0.15-0.35, Cr 1.35-1.60 (Ni, Mo, Cu are maximums, left at 0).
  { id: '52100', name: 'SAE 52100', note: 'High-carbon chromium bearing steel. Inside both published ranges: C 0.93–1.05 and Cr 1.35–1.60 (theworldmaterial.com, ASTM A295 table) and C 0.98–1.10 and Cr 1.30–1.60 (AZoM, UNS G52986)', composition: base({ C: 0.99, Mn: 0.35, Si: 0.25, Cr: 1.48 }) },
  // ASTM A276/A276M type 304 (UNS S30400): C max 0.08, Si max 1.00, Mn max 2.00, Cr 18.0-20.0, Ni 8.0-11.0.
  // Carbon is set at its 0.08 limit; Si and Mn are left at 0 because the standard gives only a maximum.
  { id: '304', name: 'AISI 304 Stainless', note: 'Austenitic 18-8 stainless. Middle of the ASTM A276 range (Cr 18.0–20.0, Ni 8.0–11.0), carbon at its 0.08 limit. Source: theworldmaterial.com table of A276 limits', composition: base({ C: 0.08, Mn: 0, Si: 0, Cr: 19, Ni: 9.5 }) },
];

/** "Transmute" one-click recipes that demonstrate a design intent. */
export const RECIPES: { id: string; label: string; hint: string; presetId: string }[] = [
  { id: 'harder', label: 'Make it harder', hint: 'Load AISI 4140: Cr + Mo add hardenability', presetId: '4140' },
  { id: 'stainless', label: 'Make it stainless', hint: 'Push chromium past 10.5% with nickel', presetId: '316l' },
  { id: 'weldable', label: 'Make it weldable', hint: 'Drop carbon and carbon equivalent', presetId: '1018' },
];

export function ironBalance(comp: Composition): number {
  const alloying = (Object.keys(comp) as ElementKey[]).reduce((sum, k) => sum + comp[k], 0);
  return Math.max(0, 100 - alloying);
}

/** Weldability band from the IIW carbon equivalent. One place, one pair of thresholds. */
export type WeldBand = 'good' | 'preheat' | 'procedure';

export const CE_GOOD_MAX = 0.4;
export const CE_PREHEAT_MAX = 0.6;

export function weldabilityBand(ce: number): WeldBand {
  if (ce <= CE_GOOD_MAX) return 'good';
  if (ce <= CE_PREHEAT_MAX) return 'preheat';
  return 'procedure';
}

const WELD_TEXT: Record<WeldBand, string> = {
  good: 'Good weldability — no preheat normally required.',
  preheat: 'Fair weldability — preheat and use low-hydrogen electrodes.',
  procedure: 'Poor weldability — full welding procedure: preheat, control interpass temperature, post-weld heat treat.',
};

/** Why the IIW carbon equivalent is not used for austenitic stainless steel. */
export const CE_NOT_APPLICABLE_REASON = 'The IIW carbon equivalent is meant for carbon and low-alloy steels. Austenitic stainless steel does not form hard martensite, so the number does not say how it welds.';

export function weldabilityText(ce: number): string {
  return WELD_TEXT[weldabilityBand(ce)];
}

/** Carbon Equivalent, IIW formula. Bands: ≤ 0.40 good, 0.40–0.60 preheat, > 0.60 full procedure. */
export function carbonEquivalent(comp: Composition): number {
  return comp.C + comp.Mn / 6 + (comp.Cr + comp.Mo + comp.V) / 5 + (comp.Ni + comp.Cu) / 15;
}

/** The IIW carbon equivalent and its weldability bands are not meaningful for austenitic stainless steel. */
export function ceApplicable(comp: Composition): boolean {
  return stainlessFamily(comp) !== 'austenitic';
}

/** Room temperature used for the retained-austenite flag. */
export const ROOM_TEMPERATURE_C = 20;

/** Martensite-start temperature, Andrews (1965). Raw value (rounded to 1 °C); clamp only when drawing. */
export function martensiteStart(comp: Composition): number {
  const ms = 539 - 423 * comp.C - 30.4 * comp.Mn - 17.7 * comp.Ni - 12.1 * comp.Cr - 7.5 * comp.Mo;
  return Math.round(ms);
}

/** Ac3 (fully austenitic) temperature, Andrews (1965). Raw value (rounded to 1 °C); clamp only when drawing. */
export function ac3Temperature(comp: Composition): number {
  const ac3 =
    910 - 203 * Math.sqrt(comp.C) - 15.2 * comp.Ni + 44.7 * comp.Si + 104 * comp.V +
    31.5 * comp.Mo + 13.1 * comp.W - 30 * comp.Mn - 11 * comp.Cr - 20 * comp.Cu +
    700 * comp.P + 400 * comp.Al + 120 * comp.As + 400 * comp.Ti;
  return Math.round(ac3);
}

/** Clamp a temperature to a drawing range. Never use the result as a displayed value. */
export function clampForDrawing(t: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, t));
}

/** Eutectoid temperature, effectively constant for teaching purposes. */
export const AC1_TEMPERATURE = 727;

/** Eutectoid carbon content, wt%. */
export const EUTECTOID_C = 0.77;

export type StainlessFamily = 'austenitic' | 'martensitic' | 'ferritic';

/** Stainless family from the steering thresholds, or null when Cr < 10.5 wt%. */
export function stainlessFamily(comp: Composition): StainlessFamily | null {
  if (comp.Cr < 10.5) return null;
  if (comp.Cr >= 16 && comp.Ni >= 8) return 'austenitic';
  return comp.C >= 0.15 ? 'martensitic' : 'ferritic';
}

/** True when quenching can meaningfully harden this composition. */
export function isHardenable(comp: Composition): boolean {
  const f = stainlessFamily(comp);
  return f !== 'austenitic' && f !== 'ferritic';
}

/**
 * The Ac3 equation is used only for hardenable steels with C ≤ 0.77 wt%.
 * Above that the steel is hypereutectoid; below, non-hardenable stainless is outside the teaching range.
 */
export function ac3Applicable(comp: Composition): boolean {
  return isHardenable(comp) && comp.C <= EUTECTOID_C;
}

export interface HardnessBand {
  typical: number;
  low: number;
  high: number;
  unit: 'HRC';
  /** False for austenitic and ferritic stainless: quenching does not harden them. */
  hardenable: boolean;
  note: string;
}

/**
 * Estimated as-quenched hardness: HRC ≈ 20 + 60√C, capped at 65, band ±5 HRC.
 * At the cap the band is 60–70. Continuous in C (no cliff at low carbon).
 */
export function estimatedHardness(comp: Composition): HardnessBand {
  if (!isHardenable(comp)) {
    return {
      typical: 0, low: 0, high: 0, unit: 'HRC', hardenable: false,
      note: 'Not hardenable by heat treatment — quenching does not make this steel hard.',
    };
  }
  const typical = Math.min(65, Math.round(20 + 60 * Math.sqrt(comp.C)));
  const lowCarbon = comp.C < 0.12;
  return {
    typical,
    low: typical - 5,
    high: typical + 5,
    unit: 'HRC',
    hardenable: true,
    note: lowCarbon
      ? 'Very little carbon: the curve gives an upper bound, and real quenching hardens this steel little.'
      : typical === 65
        ? 'Curve capped at 65 HRC. Real values depend on quenching and section size.'
        : 'Estimate from the hardness-vs-carbon curve. Real values depend on quenching and section size.',
  };
}

export type PhaseName = 'Ferrite' | 'Pearlite' | 'Martensite' | 'Bainite' | 'Austenite' | 'Cementite';

export interface PhaseFraction {
  phase: PhaseName;
  /** 0..1. Exact only when `exact` is true; otherwise a drawing weight for the schematic. */
  fraction: number;
  /** What to display: a lever-rule percentage when exact, else a qualitative word. */
  label: string;
  /** True only when the fraction follows from a named rule (lever rule from 0.77 wt% C). */
  exact: boolean;
  blurb: string;
}

export interface MicrostructurePrediction {
  annealed: PhaseFraction[];
  quenched: PhaseFraction[];
  family: string;
  summary: string;
  flags: string[];
}

const phase = (name: PhaseName, fraction: number, label: string, blurb: string, exact = false): PhaseFraction => ({
  phase: name, fraction, label, exact, blurb,
});

const pct = (f: number) => `${Math.round(f * 100)}%`;

export function predictMicrostructure(comp: Composition): MicrostructurePrediction {
  const { C } = comp;
  const ce = carbonEquivalent(comp);
  const ms = martensiteStart(comp);
  const flags: string[] = [];
  const stainless = stainlessFamily(comp);

  // --- Stainless families ---
  if (stainless === 'austenitic') {
    return {
      family: 'Austenitic stainless steel',
      summary: 'Stable austenite at room temperature. It cannot be hardened by quenching — only by cold work.',
      annealed: [phase('Austenite', 1, 'all', 'Face-centred cubic grains, non-magnetic, very corrosion resistant.', true)],
      quenched: [phase('Austenite', 1, 'all', 'Quenching does not harden it; it only locks in the austenite.', true)],
      flags: ['Stainless (Cr ≥ 10.5%)', 'Not hardenable by heat treatment', 'Excellent corrosion resistance'],
    };
  }
  if (stainless === 'martensitic') {
    flags.push('Stainless (Cr ≥ 10.5%)');
    return {
      family: 'Martensitic stainless steel',
      summary: 'Enough chromium for stainless behaviour and enough carbon to harden by quenching.',
      annealed: [phase('Ferrite', 0.6, 'mostly', 'Chromium-rich ferrite.'), phase('Pearlite', 0.4, 'some', 'With coarse carbides.')],
      quenched: [phase('Martensite', 0.75, 'mostly', 'Hard, chromium-bearing martensite.'), phase('Ferrite', 0.25, 'some', 'Some retained ferrite.')],
      flags: [
        ...flags,
        'Hardenable by quenching',
        'Needs tempering after quenching',
        ...(ms < ROOM_TEMPERATURE_C ? [`Ms is ${ms} °C, below room temperature — retained austenite likely`] : []),
      ],
    };
  }
  if (stainless === 'ferritic') {
    return {
      family: 'Ferritic stainless steel',
      summary: 'Corrosion resistant ferrite. It stays soft and does not harden much by quenching.',
      annealed: [phase('Ferrite', 1, 'all', 'Chromium-rich ferrite grains.', true)],
      quenched: [phase('Ferrite', 0.9, 'mostly', 'Still ferrite.'), phase('Martensite', 0.1, 'a little', 'A little martensite at grain boundaries.')],
      flags: ['Stainless (Cr ≥ 10.5%)', 'Not hardenable by heat treatment', 'Good corrosion resistance'],
    };
  }

  // --- Plain carbon / low-alloy steels ---
  // Annealed ferrite/pearlite split: lever rule with eutectoid at 0.77 wt% C (ferrite carbon taken as ~0).
  const pearliteFraction = Math.min(1, Math.max(0, C / EUTECTOID_C));
  const annealed: PhaseFraction[] =
    C < EUTECTOID_C
      ? [
          phase('Ferrite', 1 - pearliteFraction, pct(1 - pearliteFraction), 'Soft, ductile matrix.', true),
          phase('Pearlite', pearliteFraction, pct(pearliteFraction), 'Layered ferrite + cementite — the strength of the steel.', true),
        ]
      : C <= 0.8
        ? [phase('Pearlite', 1, 'almost all', 'Nearly fully pearlitic — strong, but less ductile.')]
        : [
            phase('Pearlite', 0.85, 'mostly', 'Mostly pearlite.'),
            phase('Cementite', 0.15, 'some', 'Hard, brittle cementite network at grain boundaries; it grows with carbon.'),
          ];

  // Quenched prediction: qualitative, driven by carbon and hardenability (CE).
  let quenched: PhaseFraction[];
  let family = 'Carbon / low-alloy steel';
  if (C < 0.12) {
    quenched = [
      phase('Ferrite', 0.65, 'mostly', 'Quenching barely changes it — not enough carbon.'),
      phase('Bainite', 0.35, 'some', 'Some bainite where alloying helped.'),
    ];
    family = 'Low-carbon steel — limited hardenability';
  } else if (C < 0.3) {
    const m = ce > CE_GOOD_MAX ? 0.55 : 0.4;
    quenched = [
      phase('Martensite', m, ce > CE_GOOD_MAX ? 'about half' : 'some', 'Hard martensite where the quench was fast enough.'),
      phase('Bainite', 0.3, 'some', 'Bainite in slower-cooling regions.'),
      phase('Ferrite', 1 - m - 0.3, ce > CE_GOOD_MAX ? 'a little' : 'some', 'Soft ferrite remains.'),
    ];
  } else if (C <= EUTECTOID_C) {
    const m = ce > CE_PREHEAT_MAX ? 0.85 : 0.7;
    quenched = [
      phase('Martensite', m, 'mostly', 'Dominant hard martensite.'),
      phase('Bainite', 1 - m, 'a little', 'A little bainite.'),
    ];
    family = 'Medium-carbon steel — good hardenability';
  } else {
    const retained = ms < ROOM_TEMPERATURE_C;
    quenched = [
      // Drawing weights must sum to 1 (found by a property test: they summed to 0.95 / 1.05).
      phase('Martensite', retained ? 0.65 : 0.7, 'mostly', 'Hard martensite, but brittle without tempering.'),
      phase('Austenite', retained ? 0.2 : 0.15, retained ? 'some' : 'a little', retained ? 'Retained austenite — Ms is below room temperature.' : 'A little retained austenite — high carbon lowers Ms.'),
      phase('Cementite', 0.15, 'some', 'Undissolved carbides remain.'),
    ];
    family = 'High-carbon steel — very hard, needs tempering';
  }

  const band = weldabilityBand(ce);
  if (band === 'preheat') flags.push('Carbon equivalent above 0.40 — preheat before welding');
  if (band === 'procedure') flags.push('Carbon equivalent above 0.60 — preheat and a full welding procedure');
  if (ce > CE_PREHEAT_MAX) flags.push('Rule of thumb: very high hardenability — prefer oil or air quench to avoid cracking');
  if (C >= 0.6) flags.push('Rule of thumb: high carbon — quench cracks are a real risk; temper immediately');
  if (ms < ROOM_TEMPERATURE_C) flags.push(`Ms is ${ms} °C, below room temperature — retained austenite likely`);

  const annealedText = annealed
    .map((p) => `${p.label} ${p.phase.toLowerCase()}`)
    .join(' + ');
  return { family, summary: `${family}. Annealed: ${annealedText}. Quenching shifts it toward martensite.`, annealed, quenched, flags };
}

export interface HeatTreatment {
  /** Ac3 + 30 °C as a starting guide, or null when the Ac3 equation does not apply. */
  austenitizingC: number | null;
  austenitizingNote: string;
  /** Null when the steel is not hardenable by heat treatment. */
  quenchMedium: 'Water' | 'Oil' | 'Air' | null;
  quenchNote: string;
  temperingNote: string;
  weldability: string;
}

export function recommendHeatTreatment(comp: Composition): HeatTreatment {
  const ce = carbonEquivalent(comp);
  const family = stainlessFamily(comp);
  const weldability = ceApplicable(comp) ? weldabilityText(ce) : `Weldability: not applicable from carbon equivalent. ${CE_NOT_APPLICABLE_REASON}`;

  if (family === 'austenitic' || family === 'ferritic') {
    return {
      austenitizingC: null,
      austenitizingNote: 'Not hardenable by heat treatment — no austenitizing guide.',
      quenchMedium: null,
      quenchNote: 'No quench advice: this steel does not harden by quenching.',
      temperingNote: 'No tempering needed. Austenitic grades gain strength by cold work, not heat treatment.',
      weldability,
    };
  }

  const alloy = comp.Cr + comp.Mo + comp.Ni;
  let quenchMedium: 'Water' | 'Oil' | 'Air' = 'Water';
  let quenchNote = 'Teaching rule of thumb: water quench — fast enough for plain carbon grades, but the harshest on the steel.';
  if (alloy >= 2 || ce >= CE_PREHEAT_MAX) {
    quenchMedium = 'Oil';
    quenchNote = 'Teaching rule of thumb: oil quench — high hardenability means oil is fast enough, and far less likely to crack the part.';
  }
  if (alloy >= 5 || comp.Cr >= 10.5) {
    quenchMedium = 'Air';
    quenchNote = 'Teaching rule of thumb: air quench — this alloy hardens even in still air. Quenching harder would only add cracks.';
  }

  const applicable = ac3Applicable(comp);
  return {
    austenitizingC: applicable ? ac3Temperature(comp) + 30 : null,
    austenitizingNote: applicable
      ? 'Ac3 + 30 °C, a starting guide, not a procedure.'
      : 'Carbon above 0.77 wt%: the Ac3 equation is outside the teaching range. Use a datasheet.',
    quenchMedium,
    quenchNote,
    temperingNote: 'Temper immediately after quenching. Rule of thumb: low tempering keeps hardness, high tempering restores toughness. Choose the temperature from a datasheet.',
    weldability,
  };
}


/** Simplified Fe-C diagram boundaries (teaching version, C in wt%, T in °C). */
export function a3Line(c: number): number {
  if (c <= 0) return 912;
  if (c >= 0.77) return AC1_TEMPERATURE;
  return 912 - 240 * c;
}

export function acmLine(c: number): number {
  if (c <= 0.77) return Number.POSITIVE_INFINITY;
  return AC1_TEMPERATURE + 313 * (c - 0.77);
}

export type PhaseRegion =
  | 'Liquid'
  | 'Austenite (γ)'
  | 'Ferrite + Austenite'
  | 'Austenite + Cementite'
  | 'Ferrite + Pearlite'
  | 'Pearlite'
  | 'Pearlite + Cementite';

/** Which phase region a (C, T) point sits in, on the simplified diagram. */
export function phaseAt(c: number, tempC: number): PhaseRegion {
  if (tempC >= 1495) return 'Liquid';
  if (tempC > a3Line(c) && c <= 0.77) return 'Austenite (γ)';
  if (tempC > acmLine(c) && c > 0.77) return 'Austenite (γ)';
  if (tempC > AC1_TEMPERATURE) {
    return c <= 0.77 ? 'Ferrite + Austenite' : 'Austenite + Cementite';
  }
  if (c < 0.7) return 'Ferrite + Pearlite';
  if (c <= 0.85) return 'Pearlite';
  return 'Pearlite + Cementite';
}

export interface Analysis {
  composition: Composition;
  iron: number;
  ce: number;
  /** False for austenitic stainless: the IIW CE and its weldability bands do not apply. */
  ceApplicable: boolean;
  ms: number;
  ac3: number;
  /** False when the Ac3 equation is outside the teaching range for this steel. */
  ac3Applicable: boolean;
  hardness: HardnessBand;
  microstructure: MicrostructurePrediction;
  heatTreatment: HeatTreatment;
}

export function analyze(comp: Composition): Analysis {
  return {
    composition: comp,
    iron: ironBalance(comp),
    ce: carbonEquivalent(comp),
    ceApplicable: ceApplicable(comp),
    ms: martensiteStart(comp),
    ac3: ac3Temperature(comp),
    ac3Applicable: ac3Applicable(comp),
    hardness: estimatedHardness(comp),
    microstructure: predictMicrostructure(comp),
    heatTreatment: recommendHeatTreatment(comp),
  };
}

/* ------------------------------------------------------------------ */
/* Tutor notes — curated explanations generated from the results.     */
/* No external AI call: every sentence is derived from the numbers    */
/* above, so the notes can never invent a formula or a value.         */
/* ------------------------------------------------------------------ */

export interface TutorNote {
  title: string;
  body: string;
}

export function buildTutorNotes(comp: Composition, a: Analysis): TutorNote[] {
  const notes: TutorNote[] = [];

  notes.push({
    title: `Why is the Ms temperature ${a.ms} °C?`,
    body: `Martensite starts forming when the steel cools to ${a.ms} °C. Every alloying element drags Ms down — carbon most of all (−423 °C per 1% C in Andrews' equation), then manganese, nickel, chromium and molybdenum.${a.ms < ROOM_TEMPERATURE_C ? ' This Ms is below room temperature, so the steel keeps some soft retained austenite after quenching.' : ' High-alloy steels can drop Ms below room temperature and keep some soft retained austenite.'}`,
  });

  const band = weldabilityBand(a.ce);
  notes.push({
    title: 'What does the carbon equivalent mean?',
    body: !a.ceApplicable
      ? `The IIW carbon equivalent is not applicable to this steel. ${CE_NOT_APPLICABLE_REASON} Use a datasheet or welding standard for stainless grades.`
      : `Your CE is ${a.ce.toFixed(2)}. It compresses the whole composition into one weldability number: carbon counts fully, manganese a sixth, chromium/molybdenum/vanadium a fifth, nickel/copper a fifteenth. ${band === 'good' ? 'At or below 0.40 it generally welds without preheat.' : band === 'preheat' ? 'Between 0.40 and 0.60, plan for preheat to avoid hydrogen cracking.' : 'Above 0.60, treat welding as a full procedure — preheat, control interpass temperature, and post-weld heat treat.'}`,
  });

  notes.push({
    title: a.hardness.hardenable ? `Why ${a.hardness.low}–${a.hardness.high} HRC after quenching?` : 'Why does quenching not harden this steel?',
    body: !a.hardness.hardenable
      ? 'This stainless grade is austenitic or ferritic. It does not form hard martensite on quenching, so heat treatment cannot harden it. Austenitic grades gain strength by cold work.'
      : `As-quenched hardness is mostly a carbon story: more carbon trapped in the martensite lattice means a harder, more distorted structure. Your ${comp.C.toFixed(2)}% C lands around ${a.hardness.low}–${a.hardness.high} HRC. Alloying helps the quench reach the core (hardenability), but it does not raise the maximum hardness — only carbon does that.`,
  });

  const present = ELEMENTS.filter((e) => comp[e.key] >= 0.1 && e.key !== 'C');
  if (present.length > 0) {
    notes.push({
      title: 'What is each alloying element doing here?',
      body: present.map((e) => `${e.symbol} (${comp[e.key].toFixed(2)}%): ${e.role}`).join(' '),
    });
  } else {
    notes.push({
      title: 'What is each alloying element doing here?',
      body: 'Right now this is essentially a plain carbon steel — only carbon and a little manganese are doing the work. Try adding chromium past 10.5% and watch the family change to stainless, or add nickel and see Ms drop and toughness rise.',
    });
  }

  if (a.hardness.hardenable) {
    notes.push({
      title: 'Why temper after quenching?',
      body: 'Fresh martensite is hard but brittle — it is full of internal stress. Tempering (reheating below the eutectoid temperature) lets some carbon escape the lattice, trading a little hardness for a lot of toughness. Skip tempering and the part can crack on the shelf.',
    });
  }

  return notes;
}

export const TUTOR_FAQ: TutorNote[] = [
  { title: 'What is martensite, really?', body: 'Martensite is iron with carbon trapped inside it. When austenite is cooled very fast, carbon has no time to escape, so the lattice distorts into a stressed, needle-like structure. That distortion is what makes quenched steel hard — and brittle.' },
  { title: 'Why does chromium make stainless steel?', body: 'Above about 10.5% chromium, the steel forms a thin, invisible chromium-oxide skin that seals the surface from oxygen and water. Scratch it and it reforms by itself — that is why stainless does not rust like plain steel.' },
  { title: 'What is the difference between hardness and hardenability?', body: 'Hardness is how hard the steel gets — set mostly by carbon. Hardenability is how deep the hardness goes — set by alloying elements like manganese, chromium and molybdenum, which slow down the formation of soft phases so the quench can reach the core.' },
  { title: 'What is pearlite?', body: 'Pearlite is a layered mixture of soft ferrite and hard cementite that forms when austenite cools slowly through 727 °C. Under a microscope it looks like a fingerprint — and those layers are what give medium-carbon steel its strength.' },
];


/* ------------------------------------------------------------------ */
/* Compare mode and design briefs.                                    */
/* Pure helpers: they only compare existing engine outputs with the   */
/* thresholds already in this file. No new formula.                   */
/* ------------------------------------------------------------------ */

/** Names of the approved models, so the UI and the printed report quote one wording. */
export const MODEL_SOURCES = {
  ce: 'IIW carbon equivalent',
  ms: 'Andrews (1965) Ms equation',
  ac3: 'Andrews (1965) Ac3 equation',
  hardness: 'Hardness-vs-carbon curve, HRC ≈ 20 + 60√C, capped at 65, shown as ±5 HRC',
  weld: 'IIW CE bands: ≤ 0.40 good, 0.40–0.60 preheat, > 0.60 full procedure',
  austenitizing: 'Ac3 + 30 °C as a starting guide',
  feC: 'Simplified Fe–C diagram (teaching version, schematic)',
  stainless: 'Stainless: Cr ≥ 10.5 wt%. Austenitic: Cr ≥ 16 and Ni ≥ 8 wt%',
} as const;

/** Carbon below this is the engine's "low-carbon" branch (see predictMicrostructure). */
export const LOW_CARBON_MAX = 0.3;

export type DeltaKey = 'ce' | 'ms' | 'ac3' | 'hardness' | 'weld' | 'phases';

export interface Delta {
  key: DeltaKey;
  label: string;
  a: string;
  b: string;
  /** How B compares with A. */
  change: 'same' | 'higher' | 'lower' | 'different';
  /** One plain sentence built from engine outputs and the named model. */
  why: string;
}

/**
 * The element whose swap (A's value replaced by B's, all others kept at A) moves `metric` the most.
 * One-at-a-time swaps are a plain way to name a main driver; interactions are ignored.
 */
function mainDriver(metric: (c: Composition) => number, a: Composition, b: Composition): ElementDef | null {
  const base = metric(a);
  let best: ElementDef | null = null;
  let bestMove = 0;
  for (const el of ELEMENTS) {
    const move = Math.abs(metric({ ...a, [el.key]: b[el.key] }) - base);
    if (move > bestMove + 1e-9) {
      best = el;
      bestMove = move;
    }
  }
  return best;
}

const driverText = (el: ElementDef | null, a: Composition, b: Composition) =>
  el ? `${el.symbol} goes from ${a[el.key].toFixed(2)} to ${b[el.key].toFixed(2)} wt%` : 'several small changes add up';

const direction = (x: number, y: number): 'same' | 'higher' | 'lower' => (y > x ? 'higher' : y < x ? 'lower' : 'same');

const quenchedText = (m: MicrostructurePrediction) => m.quenched.map((p) => `${p.phase} (${p.label})`).join(', ');

const WELD_RANK: Record<WeldBand, number> = { good: 0, preheat: 1, procedure: 2 };
const WELD_LABEL: Record<WeldBand, string> = { good: 'Good, no preheat', preheat: 'Preheat', procedure: 'Full procedure' };

/** Side-by-side differences between steel A (pinned) and steel B (current). */
export function compareAnalyses(a: Analysis, b: Analysis): Delta[] {
  const ca = a.composition;
  const cb = b.composition;
  const out: Delta[] = [];

  const bothCe = a.ceApplicable && b.ceApplicable;
  const ceA = a.ceApplicable ? a.ce.toFixed(2) : 'not applicable';
  const ceB = b.ceApplicable ? b.ce.toFixed(2) : 'not applicable';
  const ceDir = !bothCe ? (a.ceApplicable === b.ceApplicable ? 'same' : 'different') : ceA === ceB ? 'same' : direction(a.ce, b.ce);
  out.push({
    key: 'ce', label: 'Carbon equivalent', a: ceA, b: ceB, change: ceDir,
    why: !bothCe
      ? `CE is not applicable to austenitic stainless steel. ${CE_NOT_APPLICABLE_REASON}`
      : ceDir === 'same'
      ? 'Same carbon equivalent (IIW).'
      : `CE is ${ceDir} mainly because ${driverText(mainDriver(carbonEquivalent, ca, cb), ca, cb)} (IIW carbon equivalent).`,
  });

  const msDir = direction(a.ms, b.ms);
  out.push({
    key: 'ms', label: 'Martensite start (Ms)', a: `${a.ms} °C`, b: `${b.ms} °C`, change: msDir,
    why: msDir === 'same'
      ? 'Same Ms (Andrews 1965).'
      : `Ms is ${msDir} mainly because ${driverText(mainDriver(martensiteStart, ca, cb), ca, cb)}. Carbon and alloys lower Ms, carbon most (Andrews 1965).`,
  });

  const bothAc3 = a.ac3Applicable && b.ac3Applicable;
  out.push({
    key: 'ac3', label: 'Ac3', a: a.ac3Applicable ? `${a.ac3} °C` : 'outside range', b: b.ac3Applicable ? `${b.ac3} °C` : 'outside range',
    change: bothAc3 ? direction(a.ac3, b.ac3) : a.ac3Applicable === b.ac3Applicable ? 'same' : 'different',
    why: bothAc3
      ? a.ac3 === b.ac3
        ? 'Same Ac3 (Andrews 1965).'
        : `Ac3 is ${direction(a.ac3, b.ac3)} mainly because ${driverText(mainDriver(ac3Temperature, ca, cb), ca, cb)} (Andrews 1965).`
      : 'The Ac3 equation is used only for hardenable steels with C ≤ 0.77 wt%. At least one of these steels is outside that range.',
  });

  const ha = a.hardness;
  const hb = b.hardness;
  const hardText = (h: HardnessBand) => (h.hardenable ? `${h.low}–${h.high} HRC` : 'not hardenable');
  const hardChange: Delta['change'] = ha.hardenable !== hb.hardenable ? 'different' : !ha.hardenable ? 'same' : direction(ha.typical, hb.typical);
  out.push({
    key: 'hardness', label: 'As-quenched hardness', a: hardText(ha), b: hardText(hb), change: hardChange,
    why: ha.hardenable !== hb.hardenable
      ? 'One steel is stainless and cannot be hardened by heat treatment (stainless thresholds).'
      : !ha.hardenable
        ? 'Neither steel can be hardened by heat treatment.'
        : hardChange === 'same'
          ? 'Same typical hardness (hardness-vs-carbon curve).'
          : `Hardness is ${hardChange} because carbon goes from ${ca.C.toFixed(2)} to ${cb.C.toFixed(2)} wt%. Only carbon sets this estimate (hardness-vs-carbon curve).`,
  });

  const wa = weldabilityBand(a.ce);
  const wb = weldabilityBand(b.ce);
  out.push({
    key: 'weld', label: 'Weldability', a: a.ceApplicable ? WELD_LABEL[wa] : 'Not applicable', b: b.ceApplicable ? WELD_LABEL[wb] : 'Not applicable',
    change: !bothCe ? (a.ceApplicable === b.ceApplicable ? 'same' : 'different') : wa === wb ? 'same' : WELD_RANK[wb] > WELD_RANK[wa] ? 'higher' : 'lower',
    why: !bothCe
      ? 'No CE band for austenitic stainless steel, so the two cannot be ranked here. Use a datasheet.'
      : wa === wb
      ? `Both CE values (${ceA} and ${ceB}) sit in the same band (IIW CE bands).`
      : `CE ${ceA} and ${ceB} fall on different sides of the 0.40 or 0.60 limit (IIW CE bands). "Higher" here means harder to weld.`,
  });

  const sameFamily = a.microstructure.family === b.microstructure.family;
  const qa = quenchedText(a.microstructure);
  const qb = quenchedText(b.microstructure);
  out.push({
    key: 'phases', label: 'Phases after quenching', a: qa, b: qb, change: qa === qb ? 'same' : 'different',
    why: qa === qb
      ? 'Same predicted phases (qualitative teaching rules).'
      : sameFamily
        ? 'Same family, but the carbon and alloy content shift the qualitative mix (teaching rules, schematic).'
        : `Different families: ${a.microstructure.family} and ${b.microstructure.family} (teaching rules, schematic).`,
  });

  return out;
}

export interface BriefCheck {
  met: boolean;
  /** The engine value behind the verdict, in plain words. */
  detail: string;
}

export interface BriefCondition {
  id: string;
  label: string;
  check: (a: Analysis) => BriefCheck;
}

export interface DesignBrief {
  id: string;
  title: string;
  /** Plain-language explanation of the model behind the conditions. */
  hint: string;
  conditions: BriefCondition[];
  /** One possible answer, shown only when the student asks. */
  answer: Composition;
}

export const DESIGN_BRIEFS: DesignBrief[] = [
  {
    id: 'weld-hard',
    title: 'Weldable without preheat, hardenable to about 50 HRC or more',
    hint: 'Weldability follows the IIW carbon equivalent: CE = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15. At or below 0.40 no preheat is normally needed. Hardness after quenching follows carbon: HRC ≈ 20 + 60√C. So carbon must be high enough for 50 HRC, while manganese and the alloys must stay low enough to keep CE under 0.40.',
    conditions: [
      {
        id: 'weld', label: 'Welds without preheat (CE ≤ 0.40)',
        check: (a) => ({ met: a.ceApplicable && weldabilityBand(a.ce) === 'good', detail: a.ceApplicable ? `CE is ${a.ce.toFixed(2)}.` : 'CE is not applicable to austenitic stainless steel.' }),
      },
      {
        id: 'hard', label: 'Hardenable, typical hardness at least 50 HRC',
        check: (a) => ({
          met: a.hardness.hardenable && a.hardness.typical >= 50,
          detail: a.hardness.hardenable ? `Typical ${a.hardness.typical} HRC (band ${a.hardness.low}–${a.hardness.high}).` : 'Not hardenable by heat treatment.',
        }),
      },
    ],
    answer: { ...EMPTY_COMPOSITION, C: 0.27, Mn: 0.6, Si: 0.25 },
  },
  {
    id: 'stainless-soft',
    title: 'A stainless steel that cannot be hardened by heat treatment',
    hint: 'Stainless starts at 10.5 wt% chromium. With Cr ≥ 16 and Ni ≥ 8 wt% the steel stays austenitic at room temperature, and quenching does not turn austenite into hard martensite.',
    conditions: [
      {
        id: 'stainless', label: 'Stainless (Cr ≥ 10.5 wt%)',
        check: (a) => ({ met: stainlessFamily(a.composition) !== null, detail: `Cr is ${a.composition.Cr.toFixed(1)} wt%.` }),
      },
      {
        id: 'soft', label: 'Cannot be hardened by heat treatment',
        check: (a) => ({ met: !a.hardness.hardenable, detail: a.hardness.hardenable ? 'Quenching would still harden it.' : 'Not hardenable by heat treatment.' }),
      },
    ],
    answer: { ...EMPTY_COMPOSITION, C: 0.05, Mn: 1, Si: 0.5, Cr: 18, Ni: 9 },
  },
  {
    id: 'tough-low-carbon',
    title: 'A tough low-carbon steel',
    hint: 'Low carbon keeps the slow-cooled structure mostly soft, ductile ferrite. The lever rule from the 0.77 wt% C eutectoid gives the ferrite share: ferrite = 1 − C/0.77. Here "low carbon" means below 0.30 wt%, the engine\'s own low-carbon band.',
    conditions: [
      {
        id: 'lowc', label: `Low carbon (C below ${LOW_CARBON_MAX.toFixed(2)} wt%)`,
        check: (a) => ({ met: a.composition.C < LOW_CARBON_MAX, detail: `C is ${a.composition.C.toFixed(2)} wt%.` }),
      },
      {
        id: 'ferrite', label: 'Mostly soft ferrite when slow-cooled',
        check: (a) => {
          const f = a.microstructure.annealed.find((p) => p.phase === 'Ferrite');
          return { met: !!f && f.fraction > 0.5, detail: f ? (f.exact ? `Ferrite is ${f.label} of the annealed structure (lever rule).` : `Ferrite is ${f.label} of the annealed structure.`) : 'No ferrite in the annealed structure.' };
        },
      },
    ],
    answer: { ...EMPTY_COMPOSITION, C: 0.18, Mn: 0.8, Si: 0.2 },
  },
];
