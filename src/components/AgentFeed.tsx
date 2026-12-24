import { useId, useLayoutEffect, useRef } from 'react'
import { stages } from '../content/content'
import { exampleRuns } from '../content/exampleRuns'
import type { Replay } from '../useReplay'
import './agentFeed.css'

const ICONS = {
  Pause: 'M4 2h3v12H4zM9 2h3v12H9z',
  Resume: 'M4 2l10 6-10 6z',
  Replay: 'M8 2.5V0L3.5 3.7 8 7.4V4.6a4 4 0 1 1-4 4H2a6 6 0 1 0 6-6.1z',
}

/** The example run as a feed. Every finished line stays in the page, so screen readers get the whole run at any time. */
export default function AgentFeed({ replay }: { replay: Replay }) {
  const { feed, run, at, lines, over, playing, fast, play, finish, toggle, toggleSpeed } = replay
  const name = useId()
  const showAll = useRef<HTMLButtonElement>(null)
  const main = useRef<HTMLButtonElement>(null)
  const action = over ? 'Replay' : playing ? 'Pause' : 'Resume'
  const seen = lines.slice(0, at + 1).map((line) => line.stage)

  // Show all disappears at the end, so its keyboard focus moves to the button beside it.
  useLayoutEffect(() => {
    if (over && document.activeElement === showAll.current) main.current?.focus()
  }, [over])

  return (
    <div ref={feed} className={playing ? 'feed' : 'feed is-paused'}>
      <fieldset className="feed-runs">
        <legend className="visually-hidden">How the review goes</legend>
        {exampleRuns.map((option, i) => (
          <label key={option.name}>
            <input type="radio" name={name} checked={i === run} onChange={() => play(i)} />
            {option.name}
          </label>
        ))}
      </fieldset>
      <div className="feed-bar">
        <div className="feed-stage">
          <strong>{over ? 'Verified live' : lines[at].stage}</strong>
          <span className="feed-progress" aria-hidden="true">
            {stages.map((stage) => (
              <i key={stage.name} className={stage.name === lines[at]?.stage ? 'is-now' : seen.includes(stage.name) ? 'is-seen' : undefined} />
            ))}
          </span>
        </div>
        <button ref={showAll} type="button" className={over ? 'is-gone' : undefined} onClick={finish}>Show all</button>
        <button ref={main} type="button" className="feed-play" onClick={toggle}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d={ICONS[action]} /></svg>
          {action}
        </button>
      </div>
      {/* The runs share one grid cell, so the longest sets the height and nothing moves. */}
      <div className="feed-body">
        {exampleRuns.map((option, r) => (
          <ol key={option.name} role="list" aria-label={option.name} className={r === run ? 'is-shown' : undefined}>
            {option.lines.map(({ stage, who, doing, did, findings }, i) => (
              <li key={i} className={r !== run || i < at ? undefined : i === at ? 'is-now' : 'is-next'}>
                <span className={who === 'Brice' ? 'feed-dot is-brice' : findings ? 'feed-dot is-finding' : 'feed-dot'} aria-hidden="true">
                  {findings || null}
                </span>
                <span className="feed-text">
                  <span className="feed-did"><b>{who}</b> {did}</span>
                  <span className="feed-doing" aria-hidden="true"><b>{who}</b> {doing}</span>
                </span>
                <span className="feed-tag">{stage}</span>
              </li>
            ))}
          </ol>
        ))}
      </div>
      <div className="feed-note">
        An example run, not a real log.
        <button type="button" aria-pressed={fast} onClick={toggleSpeed}>2× speed</button>
      </div>
    </div>
  )
}
