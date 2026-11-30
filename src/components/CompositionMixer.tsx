import { useEffect, useRef, useState } from 'react';
import type { Composition, ElementKey, Preset } from '../lib/metallurgy';
import { ELEMENTS, PRESETS, RECIPES, ironBalance } from '../lib/metallurgy';
import { usePrefersReducedMotion } from './AnimatedNumber';

interface Props {
  composition: Composition;
  activePresetId: string | null;
  onCompositionChange: (comp: Composition) => void;
  onPreset: (preset: Preset) => void;
}

const SLIDE_MS = 700;
const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);

export default function CompositionMixer({ composition, activePresetId, onCompositionChange, onPreset }: Props) {
  const reduced = usePrefersReducedMotion();
  const latest = useRef(composition);
  useEffect(() => { latest.current = composition; });
  const raf = useRef(0);
  const [recipeNote, setRecipeNote] = useState('');

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /** Slide every slider from where it is now to the recipe's target. */
  const runRecipe = (presetId: string) => {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    cancelAnimationFrame(raf.current);
    setRecipeNote(`Sliders moved to ${preset.name}: ${preset.note}.`);
    if (reduced) {
      onPreset(preset);
      return;
    }
    const from = { ...latest.current };
    const keys = Object.keys(preset.composition) as ElementKey[];
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / SLIDE_MS);
      if (p >= 1) {
        onPreset(preset);
        return;
      }
      const e = easeOut(p);
      const next = { ...from };
      for (const k of keys) next[k] = from[k] + (preset.composition[k] - from[k]) * e;
      onCompositionChange(next);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const stopSlide = () => cancelAnimationFrame(raf.current);

  return (
    <section className="card" aria-label="Composition mixer">
      <h2><span className="step" aria-hidden="true">1</span> Mix your alloy</h2>
      <p className="muted">Move the sliders to choose how much of each element goes in. Iron makes up the rest.</p>

      <div className="presets" role="group" aria-label="Steel grade presets">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={activePresetId === p.id ? 'chip active' : 'chip'}
            aria-pressed={activePresetId === p.id}
            onClick={() => { stopSlide(); onPreset(p); }}
            title={p.note}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="recipes" role="group" aria-label="Quick goals">
        {RECIPES.map((r) => (
          <button key={r.id} type="button" className="recipe" onClick={() => runRecipe(r.presetId)} title={r.hint}>
            {r.label}
          </button>
        ))}
      </div>
      {recipeNote && <p className="muted small recipe-note">{recipeNote}</p>}

      <div className="sliders">
        {ELEMENTS.map((el) => {
          const v = composition[el.key];
          const pct = (v / el.max) * 100;
          return (
            <label key={el.key} className="slider-row">
              <span className="slider-head">
                <span><strong>{el.symbol}</strong> {el.name}</span>
                <span className="value">{v.toFixed(2)} wt%</span>
              </span>
              <input
                type="range"
                min={0}
                max={el.max}
                step={el.step}
                value={v}
                aria-label={`${el.name} content in weight percent`}
                aria-valuetext={`${v.toFixed(2)} weight percent`}
                style={{ background: `linear-gradient(90deg, var(--ember) ${pct}%, var(--line) ${pct}%)` }}
                onChange={(e) => {
                  stopSlide();
                  onCompositionChange({ ...composition, [el.key]: parseFloat(e.target.value) });
                }}
              />
              <span className="role">{el.role}</span>
            </label>
          );
        })}
      </div>

      <p className="balance">
        Balance: <strong>Fe {ironBalance(composition).toFixed(2)} wt%</strong>
      </p>
    </section>
  );
}
