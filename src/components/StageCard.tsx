import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { Replay } from '../useReplay'

/** The chosen stage's definition, on a card over the paused feed. The timeline beside it stays usable. */
export default function StageCard({ id, replay }: { id: string; replay: Replay }) {
  const { feed, over, open, progress, close } = replay
  const card = useRef<HTMLDivElement>(null)
  // The last stage stays on the card while it fades out.
  const [shown, setShown] = useState(0)
  if (open !== null && open !== shown) setShown(open)
  const { name, text } = progress[shown]

  // Focus moves to the card, which reads it out. If it is still there on closing, it goes back to the stage.
  useLayoutEffect(() => {
    if (open !== null) card.current?.focus({ preventScroll: true })
    else if (card.current?.contains(document.activeElement)) {
      feed.current?.querySelectorAll<HTMLElement>('.feed-rail button')[shown].focus({ preventScroll: true })
    }
  }, [open, shown, feed])

  // Escape closes the card, and so does a layout without it, such as a phone turned sideways.
  // Until then, Tab goes round the feed's own buttons.
  useEffect(() => {
    if (open === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
      if (event.key !== 'Tab' || !feed.current) return
      const buttons = [...feed.current.querySelectorAll('button')].filter(
        (button) => button.offsetParent && getComputedStyle(button).visibility === 'visible',
      )
      const ends = [buttons[0], buttons[buttons.length - 1]]
      const [from, to] = event.shiftKey ? ends : ends.reverse()
      if (document.activeElement !== from) return
      event.preventDefault()
      to.focus()
    }
    const observer = new ResizeObserver(() => {
      if (!card.current?.offsetParent) close()
    })
    if (card.current) observer.observe(card.current)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      observer.disconnect()
      document.removeEventListener('keydown', onKeyDown)
    }
  })

  return (
    <div className={open === null ? 'stage-card' : 'stage-card is-open'} style={{ '--stage': shown } as CSSProperties}>
      <div ref={card} id={id} role="dialog" aria-labelledby={`${id}-name`} aria-describedby={`${id}-text`} tabIndex={-1}>
        <strong id={`${id}-name`}>{name}</strong>
        <div id={`${id}-text`}>
          {!over && <small>Feed paused</small>}
          <p>{text}</p>
        </div>
        <button type="button" aria-label={over ? 'Close' : 'Close and resume the feed'} onClick={close}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
        </button>
      </div>
    </div>
  )
}
