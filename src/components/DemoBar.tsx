import { useEffect, useRef, useState } from 'react';
import { DEMO_LENGTH_S } from './demoScript';
import type { Beat, DemoAction } from './demoScript';

interface Props {
  beats: Beat[];
  /** 1 = real time. Larger values are for testing only (`?speed=`). */
  speed: number;
  onAction: (a: DemoAction) => void;
  onStop: () => void;
}

const TICK_MS = 100;

/** Plays the narrated demo: a caption bar plus the actions in `beats`, on one clock that can pause. */
export default function DemoBar({ beats, speed, onAction, onStop }: Props) {
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [caption, setCaption] = useState('');
  const next = useRef(0);
  const act = useRef(onAction);
  const stop = useRef(onStop);
  useEffect(() => { act.current = onAction; stop.current = onStop; });

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setElapsed((e) => e + (TICK_MS / 1000) * speed), TICK_MS);
    return () => clearInterval(id);
  }, [paused, speed]);

  useEffect(() => {
    while (next.current < beats.length && beats[next.current].at <= elapsed) {
      const b = beats[next.current++];
      setCaption(b.caption);
      b.actions.forEach((a) => act.current(a));
    }
    if (elapsed >= DEMO_LENGTH_S) stop.current();
  }, [elapsed, beats]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') stop.current(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const skip = () => {
    const nextStep = beats.find((b) => b.stepStart && b.at > elapsed + 1);
    if (!nextStep) { onStop(); return; }
    // Jump the clock and the beat pointer together so skipped beats do not replay.
    next.current = beats.indexOf(nextStep);
    setElapsed(nextStep.at);
  };

  return (
    <div className="demo-bar" role="region" aria-label="Demo narration">
      <p className="demo-caption" aria-live="polite">{caption}</p>
      <div className="demo-controls">
        <span className="demo-progress" aria-hidden="true"><span style={{ width: `${Math.min(100, (elapsed / DEMO_LENGTH_S) * 100)}%` }} /></span>
        <button type="button" className="chip" onClick={() => setPaused((p) => !p)}>{paused ? 'Resume' : 'Pause'}</button>
        <button type="button" className="chip" onClick={skip}>Next steel</button>
        <button type="button" className="chip" onClick={onStop}>Stop (Esc)</button>
      </div>
    </div>
  );
}
