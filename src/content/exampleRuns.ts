import type { Stage } from './content'

/** One line of the example feed. The text follows the name: "Claude" + "restated the task". */
export interface FeedLine {
  stage: Stage
  who: string
  /** Shown while the step is running. */
  doing: string
  /** Shown once it is finished. */
  did: string
  findings?: number
}

const beforeReview: FeedLine[] = [
  { stage: 'Frame', who: 'Brice', doing: 'is defining the task…', did: 'defined the task' },
  { stage: 'Frame', who: 'Claude', doing: 'is restating the task…', did: 'restated the task' },
  { stage: 'Design', who: 'Brice', doing: 'is weighing the design…', did: 'approved the design' },
  { stage: 'Build', who: 'Claude Opus', doing: 'is building the change…', did: 'implemented the change' },
  { stage: 'Critique', who: 'GPT Astra', doing: 'is challenging the design…', did: 'reviewed the work and design' },
  { stage: 'Check', who: 'Claude', doing: 'is running local checks…', did: 'ran local checks, then pushed' },
]
const afterReview: FeedLine[] = [
  { stage: 'Ship', who: 'Brice', doing: 'is deciding whether to merge…', did: 'approved the merge' },
  { stage: 'Ship', who: 'Muse', doing: 'is checking the change live…', did: 'verified it live, end to end' },
]
const review = (round: number, findings = 0): FeedLine => ({
  stage: 'Review',
  who: 'Codex',
  doing: round > 1 ? 'is reviewing the fix…' : 'is reviewing the PR…',
  did: `reported ${findings || 'no'} ${findings === 1 ? 'finding' : 'findings'} in round ${round}`,
  findings,
})
const fixOne: FeedLine[] = [
  { stage: 'Review', who: 'Claude', doing: 'is testing the finding…', did: 'confirmed and fixed the finding' },
  { stage: 'Check', who: 'Claude', doing: 'is re-running local checks…', did: 're-checked and pushed the fix' },
]
const fixOneOfTwo: FeedLine[] = [
  { stage: 'Review', who: 'Claude', doing: 'is testing both findings…', did: 'fixed 1, declined 1 on evidence' },
  fixOne[1],
]

/** Scripted examples of the process, not logs. The page says so under the feed. */
export const exampleRuns: { name: string; lines: FeedLine[] }[] = [
  { name: 'Clean review', lines: [...beforeReview, review(1), ...afterReview] },
  { name: 'One fix', lines: [...beforeReview, review(1, 1), ...fixOne, review(2), ...afterReview] },
  {
    name: 'Three rounds',
    lines: [...beforeReview, review(1, 2), ...fixOneOfTwo, review(2, 1), ...fixOne, review(3), ...afterReview],
  },
]
