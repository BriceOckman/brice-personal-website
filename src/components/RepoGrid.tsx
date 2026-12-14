import { useEffect, useMemo, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const COLS = 15;
const ROWS = 10;
const CELL = 24;
const GAP = 6;

/** Deterministic pseudo-random offset so the assembly looks scattered but stable. */
function offsetFor(index: number): { x: number; y: number } {
  const seed = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  const frac = seed - Math.floor(seed);
  const seed2 = Math.sin(index * 269.5 + 183.3) * 28001.8384;
  const frac2 = seed2 - Math.floor(seed2);
  return { x: (frac - 0.5) * 160, y: (frac2 - 0.5) * 160 };
}

export default function RepoGrid({ caption }: { caption: string }) {
  const reducedMotion = usePrefersReducedMotion();
  const [assembled, setAssembled] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setAssembled(true);
      return;
    }
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => setAssembled(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  const squares = useMemo(
    () =>
      Array.from({ length: COLS * ROWS }, (_, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const { x, y } = offsetFor(i);
        const tone = i % 37 === 0 ? 'maroon' : i % 5 === 0 ? 'strong' : '';
        return { i, col, row, x, y, tone };
      }),
    [],
  );

  const width = COLS * CELL + (COLS - 1) * GAP;
  const height = ROWS * CELL + (ROWS - 1) * GAP;

  return (
    <figure className="repo-grid-figure">
      <svg
        className="repo-grid"
        viewBox={`-90 -90 ${width + 180} ${height + 180}`}
        role="img"
        aria-label="150 repositories arranged into a single grid"
      >
        {squares.map(({ i, col, row, x, y, tone }) => (
          <rect
            key={i}
            className={tone}
            x={col * (CELL + GAP)}
            y={row * (CELL + GAP)}
            width={CELL}
            height={CELL}
            rx={2}
            style={{
              transform: assembled ? 'translate(0, 0)' : `translate(${x}px, ${y}px)`,
              transitionDelay: assembled && !reducedMotion ? `${(i % 30) * 12}ms` : '0ms',
            }}
          />
        ))}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
