import { useEffect, useLayoutEffect, useRef } from 'react'
import type { Replay } from '../useReplay'

/** A stage's definition, on a card over the paused feed and level with the stage. The stages beside it stay usable. */
export default function StageCard({ id, stage, replay }: { id: string; stage: number; replay: Replay }) {
  const { feed, over, progress, close } = replay
  const open = replay.open === stage
  const card = useRef<HTMLDivElement>(null)
  const { name, text } = progress[stage]

  // Focus moves to the card, which reads it out. If it is still there on closing, it goes back to the stage.
  useLayoutEffect(() => {
    if (open) card.current?.focus({ preventScroll: true })
    else if (card.current?.contains(document.activeElement)) {
      feed.current?.querySelectorAll<HTMLElement>('.feed-stage > button')[stage].focus({ preventScroll: true })
    }
  }, [open, stage, feed])

  // Escape closes the card. Until then, Tab goes round the feed's own buttons.
  useEffect(() => {
    if (!open) return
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
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  })

  return (
    <div
      ref={card} id={id} className={open ? 'stage-card is-open' : 'stage-card'}
      role="dialog" aria-labelledby={`${id}-name`} aria-describedby={`${id}-text`} tabIndex={-1}
    >
      <strong id={`${id}-name`}>{name}</strong>
      <div id={`${id}-text`}>
        {!over && <small>Feed paused</small>}
        <p>{text}</p>
      </div>
      <button type="button" aria-label={over ? 'Close' : 'Close and resume the feed'} onClick={close}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
      </button>
    </div>
  )
}
