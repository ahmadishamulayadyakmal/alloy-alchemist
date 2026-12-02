import { useEffect, useMemo, useState } from 'react';
import type { Analysis, Composition } from '../lib/metallurgy';
import { DESIGN_BRIEFS } from '../lib/metallurgy';
import { compositionText } from './steelName';

interface Props {
  analysis: Analysis;
  /** Put a composition into the sliders. */
  onLoad: (c: Composition) => void;
}

export default function BriefPanel({ analysis, onLoad }: Props) {
  const [id, setId] = useState(DESIGN_BRIEFS[0].id);
  const [hint, setHint] = useState(false);
  const [answer, setAnswer] = useState(false);
  const brief = DESIGN_BRIEFS.find((b) => b.id === id) ?? DESIGN_BRIEFS[0];

  const results = useMemo(() => brief.conditions.map((c) => ({ c, r: c.check(analysis) })), [brief, analysis]);
  const open = results.filter((x) => !x.r.met).map((x) => x.c.label);
  const status = open.length === 0 ? 'Every condition is met.' : `Still open: ${open.join('; ')}.`;

  // Speak the status once after a slider drag settles, not on every frame.
  const [spoken, setSpoken] = useState(status);
  useEffect(() => {
    const t = setTimeout(() => setSpoken(status), 700);
    return () => clearTimeout(t);
  }, [status]);

  const pick = (next: string) => { setId(next); setHint(false); setAnswer(false); };

  return (
    <section className="card" aria-label="Design brief" id="sec-brief">
      <h2><span className="step" aria-hidden="true">7</span> Design brief</h2>
      <p className="muted">Pick a brief, then move the sliders until the conditions below are met. The checks use the same results as the rest of the page.</p>

      <div className="presets" role="group" aria-label="Design briefs">
        {DESIGN_BRIEFS.map((b) => (
          <button key={b.id} type="button" className={b.id === id ? 'chip active' : 'chip'} aria-pressed={b.id === id} onClick={() => pick(b.id)}>
            {b.title}
          </button>
        ))}
      </div>

      <ul className="brief-list">
        {results.map(({ c, r }) => (
          <li key={c.id} className={r.met ? 'brief-row met' : 'brief-row'}>
            <span className="brief-mark" aria-hidden="true">{r.met ? '✓' : '○'}</span>
            <span>
              <strong>{c.label}</strong>
              <span className="brief-state">{r.met ? ' Met.' : ' Not yet.'}</span>
              <span className="small muted brief-detail"> {r.detail}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="sr-only" role="status" aria-live="polite">{spoken}</p>

      <div className="cmp-actions">
        <button type="button" className="chip" aria-expanded={hint} onClick={() => setHint((v) => !v)}>{hint ? 'Hide the hint' : 'Hint: which model?'}</button>
        <button type="button" className="chip" aria-expanded={answer} onClick={() => setAnswer((v) => !v)}>{answer ? 'Hide the answer' : 'Show one possible answer'}</button>
      </div>
      {hint && <p className="brief-note">{brief.hint}</p>}
      {answer && (
        <div className="brief-note">
          <p>One possible answer: <span className="mono">{compositionText(brief.answer)}</span> wt%. Other mixes can work too.</p>
          <button type="button" className="chip active" onClick={() => onLoad(brief.answer)}>Load it into the sliders</button>
        </div>
      )}
    </section>
  );
}
