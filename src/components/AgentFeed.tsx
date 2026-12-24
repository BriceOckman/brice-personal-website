import { useLayoutEffect, useRef } from 'react'
import { exampleRun } from '../content/exampleRun'
import type { Replay } from '../useReplay'
import './agentFeed.css'

const ICONS = {
  Pause: 'M4 2h3v12H4zM9 2h3v12H9z',
  Resume: 'M4 2l10 6-10 6z',
  Replay: 'M8 2.5V0L3.5 3.7 8 7.4V4.6a4 4 0 1 1-4 4H2a6 6 0 1 0 6-6.1z',
}

/** The example run as a feed. Every finished line stays in the page, so screen readers get the whole run at any time. */
export default function AgentFeed({ replay }: { replay: Replay }) {
  const { feed, at, over, playing, fast, finish, toggle, toggleSpeed } = replay
  const { heading, note, lines } = exampleRun
  const showAll = useRef<HTMLButtonElement>(null)
  const main = useRef<HTMLButtonElement>(null)
  const action = over ? 'Replay' : playing ? 'Pause' : 'Resume'

  // Show all disappears at the end, so its keyboard focus moves to the main button.
  useLayoutEffect(() => {
    if (over && document.activeElement === showAll.current) main.current?.focus()
  }, [over])

  return (
    <div ref={feed} className={playing ? 'feed' : 'feed is-paused'}>
      <div className="feed-head">
        <h4>{heading}</h4>
        <p>{note}</p>
      </div>
      <ol role="list" className="feed-lines" aria-label={heading}>
        {lines.map(({ stage, who, doing, did, findings }, i) => (
          <li key={i} className={i < at ? undefined : i === at ? 'is-now' : 'is-next'}>
            <span className={who === 'Brice' ? 'feed-dot is-brice' : findings ? 'feed-dot is-finding' : 'feed-dot'} aria-hidden="true">
              {findings}
            </span>
            <span className="feed-text">
              <span className="feed-did"><b>{who}</b> {did}</span>
              <span className="feed-doing" aria-hidden="true"><b>{who}</b> {doing}</span>
            </span>
            <span className="feed-tag">{stage}</span>
          </li>
        ))}
      </ol>
      <div className="feed-controls">
        <button ref={main} type="button" className="feed-play" onClick={toggle}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d={ICONS[action]} /></svg>
          {action}
        </button>
        <button type="button" aria-pressed={fast} onClick={toggleSpeed}>2× speed</button>
        <button ref={showAll} type="button" className={over ? 'is-gone' : undefined} onClick={finish}>Show all</button>
      </div>
    </div>
  )
}
