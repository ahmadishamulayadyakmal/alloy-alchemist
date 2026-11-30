import { useEffect, useMemo, useState } from 'react';
import { analyze, buildTutorNotes, EMPTY_COMPOSITION } from './lib/metallurgy';
import type { Composition, Preset } from './lib/metallurgy';
import CompositionMixer from './components/CompositionMixer';
import ResultsPanel from './components/ResultsPanel';
import PhaseDiagram from './components/PhaseDiagram';
import MicrostructureViewer from './components/MicrostructureViewer';
import TutorPanel from './components/TutorPanel';
import Reveal from './components/Reveal';

/** Settles a fast-changing string so the live region speaks once after a drag, not every frame. */
function useDebounced(value: string, ms: number): string {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

export default function App() {
  const [composition, setComposition] = useState<Composition>(EMPTY_COMPOSITION);
  const [activePresetId, setActivePresetId] = useState<string | null>('1045');
  const [temperature, setTemperature] = useState(900);

  const analysis = useMemo(() => analyze(composition), [composition]);
  const notes = useMemo(() => buildTutorNotes(composition, analysis), [composition, analysis]);

  const liveSummary = useDebounced(`${analysis.microstructure.family}. Martensite start ${analysis.ms} °C. Ac3 ${analysis.ac3} °C. Carbon equivalent ${analysis.ce.toFixed(2)}. Hardness ${analysis.hardness.typical === 0 ? "too low to harden" : `${analysis.hardness.low} to ${analysis.hardness.high} HRC`}.`, 700);

  const applyPreset = (preset: Preset) => {
    setComposition({ ...preset.composition });
    setActivePresetId(preset.id);
  };

  const handleCompositionChange = (comp: Composition) => {
    setComposition(comp);
    setActivePresetId(null);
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
        <h1><span aria-hidden="true">⚗</span> Alloy <span className="ember-word">Alchemist</span></h1>
        <p className="tagline">
          Pick a steel recipe with sliders and see its predicted microstructure, hardness and heat
          treatment. Old alchemy language, 1960s metallurgy equations and a tutor are stitched into
          one app. Every number is an educational estimate.
        </p>
        <div className="molten-bar" aria-hidden="true" />
        <p className="seam-row"><span className="seam-label">Stitched from</span><span className="seam-tag">IIW carbon equivalent</span><span className="seam-tag">Andrews (1965) Ms and Ac3</span><span className="seam-tag">Hardness-vs-carbon curve</span><span className="seam-tag">Simplified Fe–C lines</span></p>
      </header>

      <main className="layout">
        <div className="col">
          <Reveal>
            <CompositionMixer
              composition={composition}
              activePresetId={activePresetId}
              onCompositionChange={handleCompositionChange}
              onPreset={applyPreset}
            />
          </Reveal>
          <Reveal delay={100}>
            <PhaseDiagram carbon={composition.C} temperature={temperature} onTemperatureChange={setTemperature} />
          </Reveal>
        </div>
        <div className="col">
          <Reveal>
            <ResultsPanel analysis={analysis} />
          </Reveal>
          <Reveal delay={100}>
            <MicrostructureViewer prediction={analysis.microstructure} />
          </Reveal>
          <Reveal delay={150}>
            <TutorPanel notes={notes} />
          </Reveal>
        </div>
      </main>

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
    </div>
  );
}
