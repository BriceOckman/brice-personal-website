import { useId } from 'react'
import { stages, type Stage } from '../content/content'
import { exampleRun, type FeedLine } from '../content/exampleRun'
import type { Replay } from '../useReplay'
import StageCard from './StageCard'
import './agentFeed.css'

const ICONS = {
  Pause: 'M4 2h3v12H4zM9 2h3v12H9z',
  Resume: 'M4 2l10 6-10 6z',
  Replay: 'M8 2.5V0L3.5 3.7 8 7.4V4.6a4 4 0 1 1-4 4H2a6 6 0 1 0 6-6.1z',
}

/** A line of the table, and each step of the run that it stands for. */
interface Entry {
  line: FeedLine
  steps: number[]
}

/** A stage's lines, in order. The same step taken again, such as a re-check after a fix, shares one line. */
const entriesOf = (stage: Stage) =>
  exampleRun.lines.reduce<Entry[]>((entries, line, step) => {
    if (line.stage !== stage) return entries
    const same = entries.find((entry) => entry.line.who === line.who && entry.line.did === line.did)
    if (same) same.steps.push(step)
    else entries.push({ line, steps: [step] })
    return entries
  }, [])
const table = stages.map(({ name }) => entriesOf(name))

function Line({ entry: { line, steps }, at }: { entry: Entry; at: number }) {
  const { who, doing, did } = line
  const state = steps.includes(at) ? 'is-now' : steps[0] < at ? undefined : 'is-next'
  /** Only a finished review round has a result to show. */
  const findings = state ? undefined : line.findings
  const times = steps.length > 1 && steps.length
  const kind = who === 'Brice' ? 'is-brice' : findings ? 'is-finding' : findings === 0 ? 'is-clean' : times ? 'is-repeat' : ''
  return (
    <li className={state}>
      <span className={`feed-dot ${kind}`} aria-hidden="true">
        {findings ? findings : times && `×${times}`}
        {findings === 0 && <svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>}
      </span>
      <span className="feed-text">
        <span className="feed-did"><b>{who}</b> {did}{times && <span className="visually-hidden">, {times} times</span>}</span>
        <span className="feed-doing" aria-hidden="true"><b>{who}</b> {doing}</span>
      </span>
    </li>
  )
}

/** The example run as a table, each line beside its stage. All of it reads at any time; the replay only marks how far it is. */
export default function AgentFeed({ replay }: { replay: Replay }) {
  const { feed, at, over, running, fast, open, progress, choose, toggle, toggleSpeed } = replay
  const card = useId()
  const action = over ? 'Replay' : running ? 'Pause' : 'Resume'
  return (
    <div ref={feed} className={running ? 'feed' : 'feed is-paused'}>
      <div className="feed-head">
        <h4>{exampleRun.heading}</h4>
        <button type="button" className="feed-play" aria-label={action} onClick={toggle}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d={ICONS[action]} /></svg>
          <span>{action}</span>
        </button>
        <button type="button" aria-label="2× speed" aria-pressed={fast} onClick={toggleSpeed}>2×</button>
      </div>
      <ol role="list" className="feed-stages" aria-label="Stages">
        {progress.map(({ name, now }, i) => (
          <li key={name} className={now ? 'feed-stage is-now' : 'feed-stage'} aria-current={now ? 'step' : undefined}>
            <button type="button" aria-haspopup="dialog" aria-expanded={i === open} aria-controls={card + i} onClick={() => choose(i)}>
              <span className="feed-number" aria-hidden="true">{i + 1}</span>
              <span className="feed-name">{name}</span>
            </button>
            {name === 'Check' && <span className="feed-loop" />}
            <StageCard id={card + i} stage={i} replay={replay} />
            <ol role="list" className="feed-lines" inert={open !== null}>
              {table[i].map((entry) => <Line key={entry.steps[0]} entry={entry} at={at} />)}
            </ol>
          </li>
        ))}
      </ol>
      <p className="feed-note">{exampleRun.note} <span className="feed-hint">Select a stage to read about it.</span></p>
    </div>
  )
}
