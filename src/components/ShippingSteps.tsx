import { howIBuild, stages } from '../content/content'
import { useReplay } from '../useReplay'
import AgentFeed from './AgentFeed'

/** The stages a change goes through, beside a feed that replays an example. Every stage reads without playing it. */
export default function ShippingSteps() {
  const { heading, scope } = howIBuild.shipping
  const replay = useReplay()
  const now = replay.lines[replay.at]?.stage
  const seen = replay.lines.slice(0, replay.at + 1).map((line) => line.stage)
  return (
    <div className="shipping">
      <div className="shipping-lead">
        <h3 id="shipping-title">{heading}</h3>
        <p>{scope}</p>
      </div>
      <AgentFeed replay={replay} />
      {/* Safari drops list semantics when list-style is none, unless the role is set. */}
      <ol role="list" className="steps" aria-labelledby="shipping-title">
        {stages.map(({ name, text }, i) => {
          // A fix sends the change back, so a stage can come up more than once.
          const visits = seen.filter((stage, k) => stage === name && seen[k - 1] !== name).length
          return (
            <li key={name} className={name === now ? 'step is-now' : 'step'} aria-current={name === now ? 'step' : undefined}>
              <span className="step-number" aria-hidden="true">
                {i + 1}
                {visits > 1 && <span className="step-visits">×{visits}</span>}
              </span>
              <div>
                <h4>{name}</h4> <p>{text}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
