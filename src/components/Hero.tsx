import type { CSSProperties, ReactNode } from 'react'
import { hero } from '../content/content'

/**
 * The heading's accessible name is always the whole headline, so the visual copy is hidden from
 * screen readers. While typing, every character is already in its final place and CSS only shows
 * them in turn, so nothing moves.
 */
function Headline({ text, typing }: { text: string; typing: boolean }) {
  const characters = Array.from(text)
  return (
    <h1 aria-label={text} style={typing ? ({ '--characters': characters.length } as CSSProperties) : undefined}>
      <span aria-hidden="true">
        {typing
          ? characters.map((character, i) => (
              <span key={i} className="typed" style={{ '--nth': i + 1 } as CSSProperties}>{character}</span>
            ))
          : text}
      </span>
    </h1>
  )
}

/** Also rendered to HTML at build time for visitors without JavaScript (vite.config.ts), so it has no hooks. */
export default function Hero({ entering, children }: { entering: boolean; children: ReactNode }) {
  return (
    <div className="hero-band">
      <div className="hero wrap">
        <figure className="headshot">
          <img
            src="/brice-personal-website/headshot.jpg"
            alt="Portrait of Brice Ockman in a navy suit and maroon tie"
            width={1206}
            height={804}
          />
        </figure>
        <div>
          <Headline text={hero.headline} typing={entering} />
          <p className="intro">{hero.intro}</p>
          <div className="actions">{children}</div>
        </div>
      </div>
    </div>
  )
}
