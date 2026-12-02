import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PRESETS, analyze, buildTutorNotes, EMPTY_COMPOSITION } from './lib/metallurgy';
import type { Composition, Preset } from './lib/metallurgy';
import CompositionMixer from './components/CompositionMixer';
import ResultsPanel from './components/ResultsPanel';
import PhaseDiagram from './components/PhaseDiagram';
import MicrostructureViewer from './components/MicrostructureViewer';
import type { QuenchStage } from './components/MicrostructureViewer';
import TutorPanel from './components/TutorPanel';
import Reveal from './components/Reveal';
import StitchBench from './components/StitchBench';
import CompareCard from './components/CompareCard';
import BriefPanel from './components/BriefPanel';
import ReportView from './components/ReportView';
import DemoBar from './components/DemoBar';
import Tour from './components/Tour';
import { usePrefersReducedMotion } from './components/AnimatedNumber';
import { buildDemoScript } from './components/demoScript';
import type { DemoAction } from './components/demoScript';
import { fromQuery, toQuery } from './components/shareState';

/** Settles a fast-changing string so the live region speaks once after a drag, not every frame. */
function useDebounced(value: string, ms: number): string {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

const TOUR_KEY = 'alloy-alchemist-tour-done';
const clampT = (t: number) => Math.min(1500, Math.max(500, Math.round(t / 10) * 10));

/** Reads a shared steel from the address bar once, at first render (browser only). */
function readShared() {
  return typeof window === 'undefined' ? null : fromQuery(window.location.search);
}

export default function App() {
  const [shared] = useState(readShared);
  const [composition, setComposition] = useState<Composition>(shared?.composition ?? EMPTY_COMPOSITION);
  const [activePresetId, setActivePresetId] = useState<string | null>(shared ? null : '1045');
  const [temperature, setTemperature] = useState(shared?.temperature ?? 900);
  const [stage, setStage] = useState<QuenchStage>('idle');
  const [demo, setDemo] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('demo') === 'play');
  const [tour, setTour] = useState(false);
  const [pinned, setPinned] = useState<Composition | null>(shared?.pinned ?? null);
  const [copied, setCopied] = useState('');
  const reduced = usePrefersReducedMotion();

  const analysis = useMemo(() => analyze(composition), [composition]);
  const notes = useMemo(() => buildTutorNotes(composition, analysis), [composition, analysis]);
  const beats = useMemo(() => buildDemoScript(), []);
  const speed = useMemo(() => {
    if (typeof window === 'undefined') return 1;
    const s = Number.parseFloat(new URLSearchParams(window.location.search).get('speed') ?? '');
    return Number.isFinite(s) && s >= 1 && s <= 60 ? s : 1;
  }, []);

  const latest = useRef(analysis);
  useEffect(() => { latest.current = analysis; });
  const qRaf = useRef(0);
  const qTimer = useRef(0);
  const stopQuench = () => { cancelAnimationFrame(qRaf.current); clearTimeout(qTimer.current); };
  useEffect(() => stopQuench, []);

  const liveSummary = useDebounced(`${analysis.microstructure.family}. Martensite start ${analysis.ms} °C. ${analysis.ac3Applicable ? `Ac3 ${analysis.ac3} °C` : 'Ac3 outside the teaching range for this steel'}. Carbon equivalent ${analysis.ceApplicable ? analysis.ce.toFixed(2) : 'not applicable'}. ${analysis.hardness.hardenable ? `Hardness ${analysis.hardness.low} to ${analysis.hardness.high} HRC` : 'Not hardenable by heat treatment'}.`, 700);

  /** Quench replay. Uses engine outputs only: start at the austenitizing guide, move the marker
   *  down to the bottom of the map, and recolour the grains once it passes Ms. Not a cooling curve. */
  const runQuench = useCallback(() => {
    const { heatTreatment, ms } = latest.current;
    if (heatTreatment.austenitizingC === null) return;
    const start = clampT(heatTreatment.austenitizingC);
    stopQuench();
    setTemperature(start);
    setStage('hot');
    if (reduced) {
      setTemperature(500);
      setStage('cooled');
      return;
    }
    qTimer.current = window.setTimeout(() => {
      const t0 = performance.now();
      let flipped = false;
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / 1600);
        const t = clampT(start - (start - 500) * p);
        setTemperature(t);
        if (!flipped && (t <= ms || p >= 1)) {
          flipped = true;
          setStage('cooled');
        }
        if (p < 1) qRaf.current = requestAnimationFrame(tick);
      };
      qRaf.current = requestAnimationFrame(tick);
    }, 900);
  }, [reduced]);

  const applyPreset = (preset: Preset) => {
    stopQuench();
    setStage('idle');
    setComposition({ ...preset.composition });
    setActivePresetId(preset.id);
  };

  const handleCompositionChange = (comp: Composition) => {
    stopQuench();
    setStage('idle');
    setComposition(comp);
    setActivePresetId(null);
  };

  // Keep the address bar in step with the steel so any URL can be shared.
  useEffect(() => {
    const id = setTimeout(() => window.history.replaceState(null, '', `${window.location.pathname}${toQuery(composition, temperature, pinned)}`), 300);
    return () => clearTimeout(id);
  }, [composition, temperature, pinned]);

  // First visit only: offer the tour (not for a shared link, not during the demo).
  useEffect(() => {
    let done = true;
    try { done = localStorage.getItem(TOUR_KEY) === '1'; } catch { /* storage blocked: skip the tour */ }
    if (!done && !shared && !demo) setTour(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const closeTour = useCallback(() => {
    setTour(false);
    try { localStorage.setItem(TOUR_KEY, '1'); } catch { /* ignore */ }
  }, []);

  const onDemoAction = useCallback((a: DemoAction) => {
    if (a.type === 'preset') {
      const p = PRESETS.find((x) => x.id === a.id);
      if (p) applyPreset(p);
    } else if (a.type === 'scroll') {
      document.getElementById(a.target)?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    } else if (a.type === 'quench') {
      runQuench();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, runQuench]);

  const copyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}${toQuery(composition, temperature, pinned)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied('Link copied. Anyone who opens it sees this steel.');
    } catch {
      setCopied(`Copy this address: ${url}`);
    }
  };

  return (
    <div className="app">
      <p className="sr-only" role="status" aria-live="polite">{liveSummary}</p>
      <header className="hero">
        <p className="badges">
          <span className="badge"><span className="dot" aria-hidden="true" />Kiroween 2026</span>
          <span className="badge">Frankenstein</span>
          <span className="badge">Built with Kiro</span>
        </p>
        <h1><span aria-hidden="true">⚗ </span>Alloy <span className="ember-word">Alchemist</span></h1>
        <p className="tagline">
          Pick a steel recipe with sliders and see its predicted microstructure, hardness and heat
          treatment. Old alchemy language, 1960s metallurgy equations and a tutor are stitched into
          one app. Every number is an educational estimate.
        </p>
        <div className="molten-bar" aria-hidden="true" />
        <div className="hero-actions">
          <button type="button" className="chip active" onClick={() => { setTour(false); setDemo(true); }} disabled={demo}>Play the 3-minute demo</button>
          <button type="button" className="chip" onClick={() => setTour(true)} disabled={demo}>Quick tour</button>
          <button type="button" className="chip" onClick={copyLink}>{pinned ? 'Copy link to both steels' : 'Copy link to this steel'}</button>
          <button type="button" className="chip" onClick={() => window.print()}>Print report</button>
          <span className="small muted" role="status">{copied}</span>
        </div>
      </header>

      <div id="sec-bench" className="bench-wrap">
        <Reveal>
          <StitchBench analysis={analysis} temperature={temperature} />
        </Reveal>
      </div>

      <main className="layout">
        <div className="col">
          <div id="sec-mix">
            <Reveal>
              <CompositionMixer
                composition={composition}
                activePresetId={activePresetId}
                onCompositionChange={handleCompositionChange}
                onPreset={applyPreset}
              />
            </Reveal>
          </div>
          <Reveal delay={100}>
            <PhaseDiagram carbon={composition.C} temperature={temperature} onTemperatureChange={setTemperature} />
          </Reveal>
        </div>
        <div className="col">
          <div id="sec-results">
            <Reveal>
              <ResultsPanel analysis={analysis} />
            </Reveal>
          </div>
          <div id="sec-micro">
            <Reveal delay={100}>
              <MicrostructureViewer
                prediction={analysis.microstructure}
                stage={stage}
                austenitizingC={analysis.heatTreatment.austenitizingC}
                temperature={temperature}
                onQuench={runQuench}
              />
            </Reveal>
          </div>
          <Reveal delay={150}>
            <TutorPanel notes={notes} />
          </Reveal>
        </div>
      </main>

      <div className="tools">
        <Reveal><CompareCard pinned={pinned} analysis={analysis} onPin={() => setPinned({ ...composition })} onClear={() => setPinned(null)} /></Reveal>
        <Reveal delay={100}><BriefPanel analysis={analysis} onLoad={(c) => handleCompositionChange({ ...c })} /></Reveal>
      </div>

      <footer className="footer">
        <p>
          <strong>Educational estimates.</strong> All predictions come from established empirical models
          (IIW carbon equivalent, Andrews Ms and Ac3 equations, the hardness-vs-carbon curve) and a
          simplified Fe–C diagram. They are for learning, not a substitute for datasheets, standards,
          or laboratory testing.
        </p>
        <p className="muted small">
          Alloy Alchemist — Kiroween 2026 (Frankenstein). Built spec-first with Kiro: specs and steering
          live in the <code>/.kiro</code> directory of the repository.
        </p>
      </footer>

      <ReportView analysis={analysis} temperature={temperature} />

      {tour && !demo && <Tour onClose={closeTour} />}
      {demo && <DemoBar beats={beats} speed={speed} onAction={onDemoAction} onStop={() => setDemo(false)} />}
    </div>
  );
}
