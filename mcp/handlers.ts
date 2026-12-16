/**
 * MCP tool handlers for the Alloy Alchemist engine.
 * Pure functions: they import the engine read-only and never re-implement a formula.
 * Results are EDUCATIONAL ESTIMATES.
 */
import { z } from 'zod';
import {
  ELEMENTS,
  EMPTY_COMPOSITION,
  PRESETS,
  analyze,
  weldabilityBand,
  CE_NOT_APPLICABLE_REASON,
} from '../src/lib/metallurgy.ts';
import type { Composition, ElementKey } from '../src/lib/metallurgy.ts';

export const DISCLAIMER =
  'Educational estimate only. Not a substitute for datasheets, standards, or laboratory testing.';

/** One zod field per mixer slider, bounded by the slider range (wt%). Omitted elements mean 0. */
export const compositionShape = Object.fromEntries(
  ELEMENTS.map((e) => [
    e.key,
    e.key === 'C'
      ? z.number().min(0).max(e.max).describe(`${e.name}, wt% (0-${e.max}). Required.`)
      : z.number().min(0).max(e.max).optional().describe(`${e.name}, wt% (0-${e.max}). Default 0.`),
  ]),
) as Record<ElementKey, z.ZodType<number | undefined>>;

export const analyzeInput = z.object(compositionShape);

export const METRICS = ['ce', 'ms', 'ac3', 'hardness', 'weldability', 'fe_c_diagram', 'stainless', 'austenitizing'] as const;
export type Metric = (typeof METRICS)[number];

const SOURCES: Record<Metric, { model: string; formula: string; note: string }> = {
  ce: {
    model: 'Carbon Equivalent, IIW',
    formula: 'CE = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15',
    note: 'Unit: wt% inputs, dimensionless result. Higher CE means harder weld zones.',
  },
  ms: {
    model: 'Martensite start, Andrews (1965)',
    formula: 'Ms (C) = 539 - 423C - 30.4Mn - 17.7Ni - 12.1Cr - 7.5Mo',
    note: 'Unit: degrees C. Can be below room temperature for highly alloyed steels.',
  },
  ac3: {
    model: 'Ac3, Andrews (1965)',
    formula:
      'Ac3 (C) = 910 - 203*sqrt(C) - 15.2Ni + 44.7Si + 104V + 31.5Mo + 13.1W - 30Mn - 11Cr - 20Cu + 700P + 400Al + 120As + 400Ti',
    note: 'Unit: degrees C. Reported as not applicable outside its teaching range.',
  },
  hardness: {
    model: 'Standard hardness-vs-carbon curve (approximation)',
    formula: 'HRC ~ 20 + 60*sqrt(C), capped at about 65 HRC',
    note: 'Unit: HRC. Always a band of +/-5 HRC, never one exact number.',
  },
  weldability: {
    model: 'CE (IIW) weldability bands',
    formula: 'CE <= 0.40 good; 0.40-0.60 preheat; > 0.60 full procedure',
    note: 'Guidance only.',
  },
  fe_c_diagram: {
    model: 'Simplified Fe-C diagram (teaching version)',
    formula: 'A3 ~ 912 - 240*C (C <= 0.77); Acm ~ 727 + 313*(C - 0.77) (C > 0.77); eutectoid 727 C at 0.77 wt% C',
    note: 'Schematic and simplified. Not a phase-diagram calculation.',
  },
  stainless: {
    model: 'Stainless thresholds (steering rule)',
    formula: 'Stainless: Cr >= 10.5 wt%. Austenitic stainless: Cr >= 16 and Ni >= 8 wt%',
    note: 'Heat-treatment advice is outside the model for stainless grades that do not harden.',
  },
  austenitizing: {
    model: 'Austenitizing guide from Ac3 (Andrews 1965)',
    formula: 'T = Ac3 + 30 C',
    note: 'A starting guide, not a procedure.',
  },
};

export interface ToolResult {
  text: string;
  data: Record<string, unknown>;
}

const withDisclaimer = (data: Record<string, unknown>): ToolResult => ({
  data: { ...data, disclaimer: DISCLAIMER },
  text: JSON.stringify({ ...data, disclaimer: DISCLAIMER }, null, 2),
});

const round = (n: number, d = 3) => Number(n.toFixed(d));

export function toComposition(input: Partial<Record<ElementKey, number | undefined>>): Composition {
  const comp: Composition = { ...EMPTY_COMPOSITION, C: 0, Mn: 0, Si: 0 };
  for (const e of ELEMENTS) comp[e.key] = input[e.key] ?? 0;
  return comp;
}

export function analyzeSteel(input: z.infer<typeof analyzeInput>): ToolResult {
  const a = analyze(toComposition(input));
  const band = weldabilityBand(a.ce);
  return withDisclaimer({
    composition_wt_pct: Object.fromEntries(ELEMENTS.map((e) => [e.key, a.composition[e.key]])),
    carbon_equivalent: a.ceApplicable
      ? { value: round(a.ce), unit: 'wt% (dimensionless)', model: SOURCES.ce.model }
      : { value: null, unit: 'wt% (dimensionless)', model: SOURCES.ce.model, note: ('Not applicable. ' + CE_NOT_APPLICABLE_REASON) },
    martensite_start: { value: round(a.ms, 1), unit: 'degC', model: SOURCES.ms.model },
    ac3: a.ac3Applicable
      ? { value: round(a.ac3, 1), unit: 'degC', model: SOURCES.ac3.model }
      : { value: null, unit: 'degC', model: SOURCES.ac3.model, note: 'Outside the teaching range for this steel.' },
    hardness_as_quenched: {
      low: round(a.hardness.low, 1),
      high: round(a.hardness.high, 1),
      unit: a.hardness.unit,
      hardenable: a.hardness.hardenable,
      note: a.hardness.note,
      model: SOURCES.hardness.model,
    },
    weldability: { band: a.ceApplicable ? band : null, advice: a.heatTreatment.weldability, model: SOURCES.weldability.model },
    microstructure: {
      family: a.microstructure.family,
      summary: a.microstructure.summary,
      quenched: a.microstructure.quenched.map((p) => `${p.phase}: ${p.label}`),
      schematic: true,
    },
    heat_treatment: {
      austenitizing_degC: a.heatTreatment.austenitizingC,
      austenitizing_note: a.heatTreatment.austenitizingNote,
      quench_medium: a.heatTreatment.quenchMedium,
      tempering_note: a.heatTreatment.temperingNote,
    },
  });
}

export function listPresets(): ToolResult {
  return withDisclaimer({
    presets: PRESETS.map((p) => ({
      id: p.id,
      name: p.name,
      note: p.note,
      composition_wt_pct: Object.fromEntries(ELEMENTS.map((e) => [e.key, p.composition[e.key]])),
    })),
  });
}

export function explainSource(metric: Metric): ToolResult {
  return withDisclaimer({ metric, ...SOURCES[metric] });
}
