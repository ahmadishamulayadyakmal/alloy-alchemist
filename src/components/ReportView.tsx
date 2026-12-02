import type { Analysis } from '../lib/metallurgy';
import { ELEMENTS, MODEL_SOURCES, ROOM_TEMPERATURE_C, phaseAt, weldabilityBand } from '../lib/metallurgy';
import { steelName } from './steelName';

const WELD_WORDS = { good: 'Good: no preheat normally needed', preheat: 'Fair: preheat advised', procedure: 'Poor: full welding procedure' };

/** One-page report. Hidden on screen, the only thing shown when printing (see @media print). */
export default function ReportView({ analysis, temperature }: { analysis: Analysis; temperature: number }) {
  const { composition: c, ce, ms, ac3, ac3Applicable, hardness, microstructure: m, heatTreatment: ht } = analysis;
  const phases = (list: typeof m.quenched) => list.map((p) => `${p.phase} (${p.label})`).join(', ');
  const rows: { name: string; value: string; model: string }[] = [
    { name: 'Carbon equivalent (CE)', value: analysis.ceApplicable ? ce.toFixed(2) : 'not applicable to austenitic stainless steel', model: MODEL_SOURCES.ce },
    { name: 'Weldability', value: analysis.ceApplicable ? WELD_WORDS[weldabilityBand(ce)] : 'not applicable: use a datasheet or welding standard', model: MODEL_SOURCES.weld },
    { name: 'Martensite start (Ms)', value: `${ms} °C${ms < ROOM_TEMPERATURE_C ? ' (below room temperature: retained austenite likely)' : ''}`, model: MODEL_SOURCES.ms },
    { name: 'Ac3', value: ac3Applicable ? `${ac3} °C` : 'outside the teaching range for this steel', model: MODEL_SOURCES.ac3 },
    {
      name: 'As-quenched hardness',
      value: hardness.hardenable ? `${hardness.low}–${hardness.high} HRC (typical ${hardness.typical} HRC)` : 'not hardenable by heat treatment',
      model: MODEL_SOURCES.hardness,
    },
    {
      name: 'Austenitizing guide',
      value: ht.austenitizingC === null ? 'no guide for this steel' : `${ht.austenitizingC} °C`,
      model: MODEL_SOURCES.austenitizing,
    },
    { name: 'Quench medium', value: ht.quenchMedium ?? 'no quench advice', model: 'Teaching rule of thumb, not a procedure' },
    { name: `Fe–C region at ${temperature} °C`, value: phaseAt(c.C, temperature), model: MODEL_SOURCES.feC },
    { name: 'Phases after quenching', value: phases(m.quenched), model: 'Qualitative teaching rules, schematic' },
    { name: 'Phases, slow-cooled', value: phases(m.annealed), model: 'Lever rule from 0.77 wt% C where a percentage is shown, otherwise schematic' },
  ];

  return (
    <section className="report" aria-label="Printable report">
      <h1>Alloy Alchemist: steel report</h1>
      <p className="report-sub">{steelName(c)} · {m.family}</p>

      <h2>Composition (wt%)</h2>
      <table>
        <tbody>
          {ELEMENTS.map((e) => (
            <tr key={e.key}><th scope="row">{e.symbol} {e.name}</th><td>{c[e.key].toFixed(2)} wt%</td></tr>
          ))}
          <tr><th scope="row">Fe (balance)</th><td>{analysis.iron.toFixed(2)} wt%</td></tr>
        </tbody>
      </table>

      <h2>Results</h2>
      <table>
        <thead><tr><th scope="col">Result</th><th scope="col">Value</th><th scope="col">Source model</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}><th scope="row">{r.name}</th><td>{r.value}</td><td>{r.model}</td></tr>
          ))}
        </tbody>
      </table>

      <p className="report-note">
        The Fe–C diagram and the microstructure picture are <strong>schematic</strong>. The Fe–C diagram is a <strong>simplified</strong> teaching version.
        Austenitizing temperature is a starting guide, not a procedure.
      </p>
      <p className="report-note">
        <strong>Educational estimates.</strong> Not a substitute for datasheets, standards, or laboratory testing.
      </p>
      <p className="report-note">alloy-alchemist.vercel.app</p>
    </section>
  );
}
