import type { Analysis } from '../lib/metallurgy';
import { CE_NOT_APPLICABLE_REASON, ROOM_TEMPERATURE_C, weldabilityBand } from '../lib/metallurgy';
import AnimatedNumber from './AnimatedNumber';

function PhaseBars({ phases }: { phases: Analysis['microstructure']['annealed'] }) {
  return (
    <div className="phase-bars">
      {phases.map((p) => (
        <div key={p.phase} className="phase-row">
          <span className="phase-name">{p.phase}</span>
          <span className="bar-track">
            <span className={`bar-fill phase-${p.phase.toLowerCase()}`} style={{ width: `${Math.round(p.fraction * 100)}%` }} />
          </span>
          <span className="phase-pct">{p.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function ResultsPanel({ analysis }: { analysis: Analysis }) {
  const { ce, ms, ac3, ac3Applicable, hardness, microstructure, heatTreatment } = analysis;
  return (
    <section className="card" aria-label="Prediction results">
      <h2><span className="step">2</span> The transmutation</h2>
      <p className="family">{microstructure.family}</p>
      <p className="muted">{microstructure.summary}</p>

      {microstructure.flags.length > 0 && (
        <div className="flags">
          {microstructure.flags.map((f) => (
            <span key={f} className="flag">⚠ {f}</span>
          ))}
        </div>
      )}

      <div className="stat-grid">
        <div className="stat">
          <span className="stat-label">Martensite start (Ms)</span>
          <span className="stat-value"><AnimatedNumber value={ms} suffix=" °C" /></span>
          <span className="stat-note">{ms < ROOM_TEMPERATURE_C ? 'Andrews (1965) · below room temperature, retained austenite' : 'Andrews (1965)'}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Ac3 — fully austenitic</span>
          <span className="stat-value">{ac3Applicable ? <AnimatedNumber value={ac3} suffix=" °C" /> : '—'}</span>
          <span className="stat-note">{ac3Applicable ? 'Andrews (1965)' : 'Andrews (1965) · outside the teaching range for this steel'}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Carbon equivalent (CE)</span>
          <span className="stat-value">{analysis.ceApplicable ? <AnimatedNumber value={ce} decimals={2} /> : 'n/a'}</span>
          <span className="stat-note">{analysis.ceApplicable ? { good: 'Welds without preheat', preheat: 'Preheat recommended', procedure: 'Preheat + procedure required' }[weldabilityBand(ce)] : `Not applicable. ${CE_NOT_APPLICABLE_REASON}`}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Est. as-quenched hardness</span>
          <span className="stat-value">
            {!hardness.hardenable ? '—' : (<><AnimatedNumber value={hardness.low} />–<AnimatedNumber value={hardness.high} /> HRC</>)}
          </span>
          <span className="stat-note">{!hardness.hardenable ? 'Not hardenable by heat treatment' : (<>Typical ≈ <AnimatedNumber value={hardness.typical} /> HRC</>)}</span>
        </div>
      </div>

      {hardness.hardenable && (
        <div className="hardness-bar" aria-label={`Estimated hardness ${hardness.low} to ${hardness.high} HRC`}>
          <span className="bar-track">
            <span className="bar-fill hardness" style={{ width: `${(hardness.typical / 70) * 100}%` }} />
          </span>
          <span className="muted small">0 HRC — soft iron · 70 HRC — top of the band at the 65 HRC cap</span>
        </div>
      )}

      <p className="muted small">Phase amounts are words, not percentages, unless the lever rule applies. Bar lengths are schematic.</p>
      <h3>After quenching</h3>
      <PhaseBars phases={microstructure.quenched} />
      <h3>Slow-cooled (annealed)</h3>
      <PhaseBars phases={microstructure.annealed} />

      <h3>Recommended heat treatment</h3>
      <dl className="ht">
        <div><dt>Austenitize at</dt><dd>{heatTreatment.austenitizingC === null ? heatTreatment.austenitizingNote : `${heatTreatment.austenitizingC} °C — ${heatTreatment.austenitizingNote}`}</dd></div>
        <div><dt>Quench in</dt><dd>{heatTreatment.quenchMedium === null ? heatTreatment.quenchNote : `${heatTreatment.quenchMedium} — ${heatTreatment.quenchNote}`}</dd></div>
        <div><dt>Tempering</dt><dd>{heatTreatment.temperingNote}</dd></div>
        <div><dt>Weldability</dt><dd>{heatTreatment.weldability}</dd></div>
      </dl>
    </section>
  );
}


