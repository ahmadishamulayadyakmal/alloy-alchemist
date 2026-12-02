import { useEffect, useRef, useState } from 'react';

const STEPS = [
  { target: 'sec-mix', title: '1. Pick a steel', text: 'Choose a grade or move the sliders. Everything else updates as you move them.' },
  { target: 'sec-results', title: '2. Read the numbers', text: 'Each result is an educational estimate from a named equation. Hardness is a band, not one number.' },
  { target: 'sec-micro', title: '3. Press Quench', text: 'Watch hot austenite grains turn into the predicted phases. It is a schematic picture, not a real micrograph.' },
];

/** Three-step, non-modal tour. Esc or "Skip" closes it. Moves focus to the Next button when it opens. */
export default function Tour({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const step = STEPS[i];

  useEffect(() => { btn.current?.focus(); }, []);

  useEffect(() => {
    const el = document.getElementById(step.target);
    el?.classList.add('tour-spot');
    el?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    return () => el?.classList.remove('tour-spot');
  }, [step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const last = i === STEPS.length - 1;
  return (
    <div className="tour" role="dialog" aria-modal="false" aria-label="Quick tour">
      <p className="tour-count">Quick tour, step {i + 1} of {STEPS.length}</p>
      <h2>{step.title}</h2>
      <p>{step.text}</p>
      <div className="tour-actions">
        <button ref={btn} type="button" className="chip active" onClick={() => (last ? onClose() : setI(i + 1))}>{last ? 'Done' : 'Next'}</button>
        {i > 0 && <button type="button" className="chip" onClick={() => setI(i - 1)}>Back</button>}
        <button type="button" className="chip" onClick={onClose}>Skip</button>
      </div>
    </div>
  );
}
