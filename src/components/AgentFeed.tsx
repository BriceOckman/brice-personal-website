import { useId } from 'react'
import { exampleRun, type FeedLine } from '../content/exampleRun'
import type { Replay } from '../useReplay'
import StageCard from './StageCard'
import StageNumber from './StageNumber'
import './agentFeed.css'

const ICONS = {
  Pause: 'M4 2h3v12H4zM9 2h3v12H9z',
  Resume: 'M4 2l10 6-10 6z',
  Replay: 'M8 2.5V0L3.5 3.7 8 7.4V4.6a4 4 0 1 1-4 4H2a6 6 0 1 0 6-6.1z',
}

function Line({ line: { who, doing, did, findings }, state }: { line: FeedLine; state?: string }) {
  const kind = who === 'Brice' ? 'is-brice' : findings ? 'is-finding' : findings === 0 ? 'is-clean' : ''
  return (
    <li className={state}>
      <span className={`feed-dot ${kind}`} aria-hidden="true">
        {findings || null}
        {findings === 0 && <svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>}
      </span>
      <span className="feed-text">
        <span className="feed-did"><b>{who}</b> {did}</span>
        <span className="feed-doing" aria-hidden="true"><b>{who}</b> {doing}</span>
      </span>
    </li>
  )
}

/** The example run as a feed. All of it reads at any time; the replay only marks how far it is. */
export default function AgentFeed({ replay }: { replay: Replay }) {
  const { feed, at, over, running, fast, open, progress, choose, toggle, toggleSpeed } = replay
  const { heading, note, lines } = exampleRun
  const card = useId()
  const action = over ? 'Replay' : running ? 'Pause' : 'Resume'
  return (
    <div ref={feed} className={running ? 'feed' : 'feed is-paused'}>
      <div className="feed-head">
        <h4>{heading}</h4>
        <button type="button" className="feed-play" aria-label={action} onClick={toggle}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d={ICONS[action]} /></svg>
          <span>{action}</span>
        </button>
        <button type="button" aria-label="2× speed" aria-pressed={fast} onClick={toggleSpeed}>2×</button>
      </div>
      <div className="feed-body">
        <ol role="list" className="feed-rail" aria-label="Stages">
          {progress.map(({ name, now, visits }, i) => (
            <li key={name} className={now ? 'is-now' : undefined} aria-current={now ? 'step' : undefined}>
              <button type="button" aria-haspopup="dialog" aria-expanded={i === open} aria-controls={card} onClick={() => choose(i)}>
                <StageNumber index={i} name={name} visits={visits} />
                <span>{name}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="feed-column">
          <ol role="list" className="feed-lines" aria-label={heading} inert={open !== null}>
            {lines.map((line, i) => <Line key={i} line={line} state={i === at ? 'is-now' : i < at ? undefined : 'is-next'} />)}
          </ol>
          <StageCard id={card} replay={replay} />
        </div>
      </div>
      <p className="feed-note">{note} <span className="feed-hint">Select a stage to read about it.</span></p>
    </div>
  )
}
