import { useMemo, useState } from 'react';
import { Delaunay } from 'd3-delaunay';
import type { MicrostructurePrediction, PhaseName } from '../lib/metallurgy';

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const PHASE_COLORS: Record<PhaseName, string> = {
  Ferrite: '#d8d5cd',
  Pearlite: '#8a7f70',
  Martensite: '#3a3129',
  Bainite: '#6e6257',
  Austenite: '#efe8d2',
  Cementite: '#241f19',
};

const W = 560;
const H = 210;
const GRAINS = 64;

interface Grain {
  kind: PhaseName;
  d: string;
}

/** Lloyd relaxation (move each seed to its cell centroid) so grains are even-sized. */
function relax(points: [number, number][], steps: number): [number, number][] {
  let pts = points;
  for (let s = 0; s < steps; s++) {
    const vor = Delaunay.from(pts).voronoi([0, 0, W, H]);
    pts = pts.map((p, i) => {
      const poly = vor.cellPolygon(i);
      if (!poly) return p;
      let cx = 0;
      let cy = 0;
      for (let k = 0; k < poly.length - 1; k++) {
        cx += poly[k][0];
        cy += poly[k][1];
      }
      return [cx / (poly.length - 1), cy / (poly.length - 1)] as [number, number];
    });
  }
  return pts;
}

/** Deterministic Voronoi grains: same phases in, same picture out. Each phase gets
 *  a share of grains proportional to its fraction (largest-remainder rounding). */
function buildGrains(phases: MicrostructurePrediction['quenched'], seedKey: string): Grain[] {
  const rng = mulberry32(hashString(seedKey));
  const total = phases.reduce((s, p) => s + p.fraction, 0) || 1;
  const exact = phases.map((p) => (p.fraction / total) * GRAINS);
  const counts = exact.map(Math.floor);
  let left = GRAINS - counts.reduce((a, b) => a + b, 0);
  exact
    .map((e, i) => ({ i, r: e - Math.floor(e) }))
    .sort((a, b) => b.r - a.r)
    .forEach(({ i }) => {
      if (left-- > 0) counts[i]++;
    });

  const kinds: PhaseName[] = [];
  phases.forEach((p, i) => {
    for (let n = 0; n < counts[i]; n++) kinds.push(p.phase);
  });
  // Fisher–Yates with the seeded rng so phases are mixed, not banded.
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }

  const seeds: [number, number][] = kinds.map(() => [rng() * W, rng() * H]);
  const pts = relax(seeds, 2);
  const vor = Delaunay.from(pts).voronoi([0, 0, W, H]);
  const grains: Grain[] = [];
  kinds.forEach((kind, i) => {
    const d = vor.renderCell(i);
    if (d) grains.push({ kind, d });
  });
  return grains;
}

function fillFor(kind: PhaseName): string {
  return kind === 'Pearlite' || kind === 'Martensite' || kind === 'Bainite' ? `url(#tex-${kind})` : PHASE_COLORS[kind];
}

export default function MicrostructureViewer({ prediction }: { prediction: MicrostructurePrediction }) {
  const [mode, setMode] = useState<'quenched' | 'annealed'>('quenched');
  const phases = mode === 'quenched' ? prediction.quenched : prediction.annealed;
  const seedKey = `${mode}:${phases.map((p) => `${p.phase}:${p.fraction.toFixed(2)}`).join(',')}`;
  const grains = useMemo(() => buildGrains(phases, seedKey), [phases, seedKey]);

  return (
    <section className="card" aria-label="Microstructure viewer">
      <h2><span className="step" aria-hidden="true">4</span> Under the microscope</h2>
      <p className="muted">Schematic rendering — not a real micrograph — of the predicted phases. Each patch is a grain.</p>

      <div className="presets" role="group" aria-label="Microstructure state">
        <button type="button" className={mode === 'quenched' ? 'chip active' : 'chip'} aria-pressed={mode === 'quenched'} onClick={() => setMode('quenched')}>
          After quenching
        </button>
        <button type="button" className={mode === 'annealed' ? 'chip active' : 'chip'} aria-pressed={mode === 'annealed'} onClick={() => setMode('annealed')}>
          Slow-cooled
        </button>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="micro" role="img" aria-label={`Schematic microstructure: ${phases.map((p) => `${Math.round(p.fraction * 100)} percent ${p.phase}`).join(', ')}`}>
        <defs>
          <pattern id="tex-Pearlite" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill="#b9ac9c" />
            <line x1="0" y1="0" x2="0" y2="6" stroke="#4a4238" strokeWidth="2" />
          </pattern>
          <pattern id="tex-Martensite" width="5" height="5" patternTransform="rotate(-30)" patternUnits="userSpaceOnUse">
            <rect width="5" height="5" fill="#4a4038" />
            <line x1="0" y1="0" x2="5" y2="0" stroke="#8a7f70" strokeWidth="1" />
          </pattern>
          <pattern id="tex-Bainite" width="8" height="8" patternTransform="rotate(20)" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" fill="#8a7f70" />
            <line x1="0" y1="0" x2="8" y2="0" stroke="#4a4238" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect x="0" y="0" width={W} height={H} className="micro-bg" />
        <g key={seedKey} aria-hidden="true">
          {grains.map((g, i) => (
            <path
              key={i}
              d={g.d}
              fill={fillFor(g.kind)}
              stroke="#f4ecda"
              strokeWidth="1.5"
              className="grain"
              style={{ animationDelay: `${Math.min(i * 6, 360)}ms` }}
            />
          ))}
        </g>
      </svg>

      <p className="seam"><span className="seam-joint" aria-hidden="true" />Stitched from: the engine’s phase fractions (teaching rules of thumb), drawn as seeded Voronoi grains</p>

      <ul className="legend">
        {phases.map((p) => (
          <li key={p.phase}>
            <span className="swatch" style={{ background: PHASE_COLORS[p.phase] }} aria-hidden="true" />
            <strong>{p.phase} {Math.round(p.fraction * 100)}%</strong> — {p.blurb}
          </li>
        ))}
      </ul>
    </section>
  );
}
