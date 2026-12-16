import { useState, useSyncExternalStore } from 'react';
import type { Analysis } from '../lib/metallurgy';
import { phaseAt } from '../lib/metallurgy';

const NARROW = '(max-width: 560px)';
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const useNarrow = () => useSyncExternalStore(subscribe, () => window.matchMedia(NARROW).matches, () => false);

interface Organ {
  id: 'eq' | 'alch' | 'ui';
  title: string;
  short: string;
  sub: string;
}

const ORGANS: Organ[] = [
  { id: 'eq', title: '1960s equations', short: 'Equations', sub: 'Named, published models' },
  { id: 'alch', title: 'Alchemy', short: 'Alchemy', sub: 'The story and the words' },
  { id: 'ui', title: 'Modern web UI', short: 'Web UI', sub: 'React, motion, grains' },
];

interface Node {
  label: string;
  value: string;
  model: string;
  alias: string;
  drawn: string;
}

function nodesFor(a: Analysis, temperature: number): Node[] {
  const h = a.heatTreatment;
  return [
    {
      label: 'Carbon equivalent',
      value: a.ceApplicable ? a.ce.toFixed(2) : 'not applicable',
      model: 'the IIW carbon equivalent formula',
      alias: 'how stubborn the metal is to join',
      drawn: 'a number that rolls to its new value',
    },
    {
      label: 'Martensite start',
      value: `${a.ms} \u00B0C`,
      model: 'the Andrews (1965) Ms equation',
      alias: 'the moment the quench locks in',
      drawn: 'a number that rolls, and the grains that recolour',
    },
    {
      label: 'Ac3',
      value: a.ac3Applicable ? `${a.ac3} \u00B0C` : 'out of range',
      model: 'the Andrews (1965) Ac3 equation',
      alias: 'when the metal is fully austenite',
      drawn: h.austenitizingC === null ? 'a number that rolls' : 'a number and the furnace glow guide',
    },
    {
      label: 'Hardness',
      value: a.hardness.hardenable ? `${a.hardness.low}\u2013${a.hardness.high} HRC` : 'not hardenable',
      model: 'the hardness-vs-carbon curve (a band, not one number)',
      alias: 'how hard the transmutation gets',
      drawn: 'a bar and a band',
    },
    {
      label: 'Fe\u2013C region',
      value: phaseAt(a.composition.C, temperature),
      model: 'the simplified A3 and Acm lines',
      alias: 'the map of the furnace',
      drawn: 'a marker that glides on the diagram',
    },
  ];
}

interface Geo {
  w: number;
  h: number;
  organ: (i: number) => { x: number; y: number; w: number; h: number };
  node: (i: number) => { x: number; y: number; w: number; h: number };
  /** Seam from organ i to node j. */
  seam: (i: number, j: number) => string;
}

const WIDE: Geo = {
  w: 900,
  h: 306,
  organ: (i) => ({ x: 0, y: i * 112, w: 230, h: 84 }),
  node: (j) => ({ x: 560, y: j * 62, w: 340, h: 50 }),
  seam: (i, j) => {
    const sy = i * 112 + 42;
    const ey = j * 62 + 25;
    return `M230,${sy} C395,${sy} 395,${ey} 560,${ey}`;
  },
};

const NARROW_GEO: Geo = {
  w: 340,
  h: 420,
  organ: (i) => ({ x: i * 116, y: 0, w: 108, h: 62 }),
  node: (j) => ({ x: 26, y: 112 + j * 60, w: 314, h: 50 }),
  seam: (i, j) => {
    const sx = i * 116 + 54;
    const ey = 112 + j * 60 + 25;
    return `M${sx},62 C${sx},${ey} ${Math.min(sx, 10)},${ey} 26,${ey}`;
  },
};

export default function StitchBench({ analysis, temperature }: { analysis: Analysis; temperature: number }) {
  const narrow = useNarrow();
  const g = narrow ? NARROW_GEO : WIDE;
  const nodes = nodesFor(analysis, temperature);
  const [active, setActive] = useState<number | null>(null);
  const n = active === null ? null : nodes[active];

  return (
    <section className="card bench" aria-label="Stitched lab bench">
      <h2>The stitched lab bench</h2>
      <p className="muted">
        Three parts that do not belong together are sewn into one app. Hover or focus a result to see which part it comes from.
      </p>
      <svg viewBox={`0 0 ${g.w} ${g.h}`} className="bench-svg" role="group" aria-label="Diagram of three source parts joined to five live results">
        {/* Primary seams (equation organ to each result) are always drawn; the other two appear for the active result. */}
        {nodes.map((_, j) => (
          <path key={`eq${j}`} d={g.seam(0, j)} className={active === j ? 'stitch stitch-on' : 'stitch'} />
        ))}
        {active !== null && [1, 2].map((i) => <path key={`o${i}`} d={g.seam(i, active)} className="stitch stitch-thin" />)}

        {ORGANS.map((o, i) => {
          const r = g.organ(i);
          const lit = active !== null;
          return (
            <g key={o.id} className={`organ organ-${o.id}${lit ? ' organ-lit' : ''}`} aria-hidden="true">
              <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="12" />
              <text x={r.x + 12} y={r.y + (narrow ? 37 : 34)} className="organ-title">{narrow ? o.short : o.title}</text>
              {!narrow && <text x={r.x + 14} y={r.y + 56} className="organ-sub">{o.sub}</text>}
            </g>
          );
        })}

        {nodes.map((nd, j) => {
          const r = g.node(j);
          return (
            <g
              key={nd.label}
              className={`node${active === j ? ' node-on' : ''}`}
              tabIndex={0}
              role="group"
              aria-label={`${nd.label}: ${nd.value}. From ${nd.model}.`}
              onMouseEnter={() => setActive(j)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(j)}
              onBlur={() => setActive(null)}
            >
              <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="10" />
              <text x={r.x + 14} y={r.y + 30} className="node-label">{nd.label}</text>
              <text x={r.x + r.w - 14} y={r.y + 30} className="node-value" textAnchor="end">{nd.value}</text>
            </g>
          );
        })}
      </svg>
      <p className="bench-detail">
        {n === null ? (
          'Each result below is a live number from the engine. None of them is typed in by hand.'
        ) : (
          <>
            <strong>{n.label}</strong> comes from {n.model}. Alchemy names it &ldquo;{n.alias}&rdquo;. The web UI draws it as {n.drawn}.
          </>
        )}
      </p>
    </section>
  );
}
