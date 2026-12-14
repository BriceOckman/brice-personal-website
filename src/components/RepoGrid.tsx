import type { CSSProperties } from 'react'

const COLS = 15
const ROWS = 10
const GAP = 24
const SIZE = 14
const WIDTH = (COLS - 1) * GAP + SIZE
const HEIGHT = (ROWS - 1) * GAP + SIZE

// Deterministic pseudo-random values, so server and client renders agree.
const scatter = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x)
}

const squares = Array.from({ length: COLS * ROWS }, (_, i) => {
  const x = (i % COLS) * GAP
  const y = Math.floor(i / COLS) * GAP
  return {
    x,
    y,
    // Start points stay near each square's home, so the grid assembles in place.
    dx: (scatter(i, 1) - 0.5) * 160,
    dy: (scatter(i, 2) - 0.5) * 160,
    turn: (scatter(i, 3) - 0.5) * 180,
    delay: scatter(i, 4) * 300,
  }
})

export function RepoGrid({ label }: { label: string }) {
  return (
    <svg className="repo-grid" viewBox={`-90 -90 ${WIDTH + 180} ${HEIGHT + 180}`} role="img" aria-label={label}>
      {squares.map((s) => (
        <rect
          key={`${s.x}-${s.y}`}
          x={s.x}
          y={s.y}
          width={SIZE}
          height={SIZE}
          rx={2}
          style={
            {
              '--dx': `${s.dx}px`,
              '--dy': `${s.dy}px`,
              '--turn': `${s.turn}deg`,
              '--delay': `${s.delay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </svg>
  )
}
