import { howIBuild } from '../content/content'
import { useReplay } from '../useReplay'
import AgentFeed from './AgentFeed'
import StageNumber from './StageNumber'

/** The stages a change goes through, beside a feed that replays an example. Every stage reads without playing it. */
export default function ShippingSteps() {
  const { heading, scope } = howIBuild.shipping
  const replay = useReplay()
  return (
    <div className="shipping">
      <div className="shipping-lead">
        <h3 id="shipping-title">{heading}</h3>
        <p>{scope}</p>
      </div>
      <AgentFeed replay={replay} />
      {/* Safari drops list semantics when list-style is none, unless the role is set. */}
      <ol role="list" className="steps" aria-labelledby="shipping-title">
        {replay.progress.map(({ name, text, now, visits }, i) => (
          <li key={name} className={now ? 'step is-now' : 'step'} aria-current={now ? 'step' : undefined}>
            <StageNumber index={i} name={name} visits={visits} />
            <div>
              <h4>{name}</h4> <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
