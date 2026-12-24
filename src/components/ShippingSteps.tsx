import { howIBuild, stages } from '../content/content'

/** The steps a change goes through. Static text: every step reads without a click, a hover or a key press. */
export default function ShippingSteps() {
  const { heading, scope } = howIBuild.shipping
  return (
    <div className="shipping">
      <h3 id="shipping-title">{heading}</h3>
      <p>{scope}</p>
      {/* Safari drops list semantics when list-style is none, unless the role is set. */}
      <ol role="list" className="steps" aria-labelledby="shipping-title">
        {stages.map(({ name, text }, i) => (
          <li key={name} className="step">
            <span className="step-number" aria-hidden="true">{i + 1}</span>
            <h4>{name}</h4>
            <div className="step-text">
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
