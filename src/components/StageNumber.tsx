/** A stage's number. When a fix sends the change back to Check, a count and an arrow from Review show it. */
export default function StageNumber({ index, name, visits }: { index: number; name: string; visits: number }) {
  return (
    <>
      <span className="step-number" aria-hidden="true">
        {index + 1}
        {visits > 1 && <span className="step-visits">×{visits}</span>}
      </span>
      {name === 'Check' && visits > 1 && <span className="step-loop" />}
    </>
  )
}
