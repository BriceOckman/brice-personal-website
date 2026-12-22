import { howIBuild } from '../content/content'

/** The steps a change goes through. Static text: every step reads without a click, a hover or a key press. */
export default function ShippingSteps() {
  const { heading, scope, steps } = howIBuild.shipping
  return (
    <div className="shipping">
      <h3 id="shipping-title">{heading}</h3>
      <p>{scope}</p>
      {/* Safari drops list semantics when list-style is none, unless the role is set. */}
      <ol role="list" className="steps" aria-labelledby="shipping-title">
        {steps.map(({ name, text, repeat }, i) => (
          <li key={name} className="step">
            <span className="step-number" aria-hidden="true">{i + 1}</span>
            <h4>{name}</h4>
            <div className="step-text">
              <p>{text}</p>
              {repeat && (
                <p className="step-repeat">
                  <strong>
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <path d="M4 5v7h7M4 12a8.5 8.5 0 1 1 8 8.5" />
                    </svg>
                    {repeat.action}
                  </strong>{' '}
                  {repeat.until}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
