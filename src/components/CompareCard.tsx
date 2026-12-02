import { useMemo } from 'react';
import type { Analysis, Composition } from '../lib/metallurgy';
import { analyze, compareAnalyses } from '../lib/metallurgy';
import { compositionText, steelName } from './steelName';

interface Props {
  /** The pinned steel (A), or null when nothing is pinned. */
  pinned: Composition | null;
  /** The steel in the sliders now (B). */
  analysis: Analysis;
  onPin: () => void;
  onClear: () => void;
}

const BADGE: Record<string, string> = { same: 'Same', higher: 'B higher', lower: 'B lower', different: 'Different' };

export default function CompareCard({ pinned, analysis, onPin, onClear }: Props) {
  const pinnedAnalysis = useMemo(() => (pinned ? analyze(pinned) : null), [pinned]);
  const deltas = useMemo(() => (pinnedAnalysis ? compareAnalyses(pinnedAnalysis, analysis) : []), [pinnedAnalysis, analysis]);

  return (
    <section className="card" aria-label="Compare two steels" id="sec-compare">
      <h2><span className="step" aria-hidden="true">6</span> Compare two steels</h2>
      <p className="muted">
        Pin the steel you have now as <strong>A</strong>. Then change the sliders or pick another grade: that becomes <strong>B</strong>.
        Every difference comes with a one-line reason.
      </p>
      <div className="cmp-actions">
        <button type="button" className="chip active" onClick={onPin}>{pinned ? 'Pin the current steel as A again' : 'Pin the current steel as A'}</button>
        {pinned && <button type="button" className="chip" onClick={onClear}>Stop comparing</button>}
      </div>

      {!pinned || !pinnedAnalysis ? (
        <p className="muted small">Nothing is pinned yet.</p>
      ) : (
        <>
          <div className="cmp-heads">
            <div className="cmp-head cmp-a"><span className="cmp-tag">A (pinned)</span><strong>{steelName(pinned)}</strong><span className="small muted">{compositionText(pinned)}</span></div>
            <div className="cmp-head cmp-b"><span className="cmp-tag">B (now)</span><strong>{steelName(analysis.composition)}</strong><span className="small muted">{compositionText(analysis.composition)}</span></div>
          </div>
          <ul className="cmp-list">
            {deltas.map((d) => (
              <li key={d.key} className={`cmp-row cmp-${d.change}`}>
                <div className="cmp-row-head">
                  <span className="cmp-label">{d.label}</span>
                  <span className={`cmp-badge cmp-badge-${d.change}`}>{BADGE[d.change]}</span>
                </div>
                <div className="cmp-values">
                  <span><span className="cmp-who">A</span> <span className="mono">{d.a}</span></span>
                  <span aria-hidden="true">→</span>
                  <span><span className="cmp-who">B</span> <span className="mono">{d.b}</span></span>
                </div>
                <p className="cmp-why">{d.why}</p>
              </li>
            ))}
          </ul>
          <p className="muted small">Educational estimates. Differences come from the same models as the results panel.</p>
        </>
      )}
    </section>
  );
}
