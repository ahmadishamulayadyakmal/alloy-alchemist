import { PRESETS, analyze } from '../lib/metallurgy';

export type DemoAction =
  | { type: 'preset'; id: string }
  | { type: 'scroll'; target: string }
  | { type: 'quench' }
  | { type: 'none' };

export interface Beat {
  /** Seconds from the start of the demo. */
  at: number;
  caption: string;
  actions: DemoAction[];
  /** Marks the first beat of a steel so "Next steel" can jump to it. */
  stepStart?: boolean;
}

export const DEMO_STEELS = ['1045', '316l', 'd2'];
export const DEMO_LENGTH_S = 186;

/** 3-minute narrated demo. All numbers in the captions come from the engine (`analyze`). */
export function buildDemoScript(): Beat[] {
  const beats: Beat[] = [
    {
      at: 0,
      caption: 'Alloy Alchemist stitches three things together: 1960s steel equations, the language of alchemy, and a modern web page. Every number is an educational estimate.',
      actions: [{ type: 'scroll', target: 'sec-bench' }],
      stepStart: true,
    },
  ];
  DEMO_STEELS.forEach((id, i) => {
    const preset = PRESETS.find((p) => p.id === id);
    if (!preset) return;
    const a = analyze(preset.composition);
    const t0 = 14 + i * 56;
    const hard = a.hardness.hardenable;
    beats.push(
      {
        at: t0,
        caption: `Steel ${i + 1} of 3: ${preset.name}. ${preset.note}. Its recipe is loaded into the sliders: ${preset.composition.C} wt% carbon.`,
        actions: [{ type: 'preset', id }, { type: 'scroll', target: 'sec-mix' }],
        stepStart: true,
      },
      {
        at: t0 + 14,
        caption: `Result: ${a.microstructure.family}. Martensite start ${Math.round(a.ms)} °C and carbon equivalent ${a.ceApplicable ? a.ce.toFixed(2) : 'not applicable'}${a.ac3Applicable ? `, Ac3 ${Math.round(a.ac3)} °C` : ' (Ac3 is outside the teaching range for this steel)'}.`,
        actions: [{ type: 'scroll', target: 'sec-results' }],
      },
      {
        at: t0 + 28,
        caption: hard
          ? `Estimated as-quenched hardness: ${a.hardness.low} to ${a.hardness.high} HRC. It is shown as a band, never one exact number.`
          : 'This steel does not harden by quenching, so the app says so instead of showing a hardness.',
        actions: [{ type: 'scroll', target: 'sec-results' }],
      },
      {
        at: t0 + 38,
        caption: hard
          ? 'Now quench it. Grains start as hot austenite, the marker drops on the map, and the grains turn into the predicted phases. This is a schematic, not a real cooling curve.'
          : 'No quench here. Under the microscope the grains stay austenite.',
        actions: hard ? [{ type: 'scroll', target: 'sec-micro' }, { type: 'quench' }] : [{ type: 'scroll', target: 'sec-micro' }],
      },
      {
        at: t0 + 50,
        caption: 'On the lab bench, hover a result to see which old equation it was stitched from.',
        actions: [{ type: 'scroll', target: 'sec-bench' }],
      },
    );
  });
  beats.push({
    at: 14 + 3 * 56,
    caption: 'Educational estimates only. They are not a substitute for datasheets, standards, or laboratory testing.',
    actions: [{ type: 'scroll', target: 'sec-bench' }],
  });
  return beats;
}
