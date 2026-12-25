import type { Stage } from './content'

/** One line of the example feed. The text follows the name: "Claude" + "restated the task". */
export interface FeedLine {
  stage: Stage
  who: string
  /** Shown while the step is running. */
  doing: string
  /** Shown once it is finished. */
  did: string
  /** A review round's badge: its number, or a check mark if it came back clean. */
  round?: number | 'clean'
}

/** A scripted example of the process, not a log. It uses all three review rounds, and the page says that is the limit. */
export const exampleRun: { heading: string; note: string; lines: FeedLine[] } = {
  heading: 'Scripted example: three review rounds',
  note: 'Three is the most a change gets. Review stops as soon as a round comes back clean.',
  lines: [
    { stage: 'Frame', who: 'Brice', doing: 'is defining the task…', did: 'defined the task' },
    { stage: 'Frame', who: 'Claude', doing: 'is restating the task…', did: 'restated the task' },
    { stage: 'Design', who: 'Brice', doing: 'is weighing the design…', did: 'approved the design' },
    { stage: 'Build', who: 'Claude Opus', doing: 'is building it…', did: 'built the change' },
    { stage: 'Critique', who: 'GPT Astra', doing: 'is reviewing it…', did: 'challenged the design' },
    { stage: 'Check', who: 'Claude', doing: 'is running checks…', did: 'ran checks, then pushed' },
    { stage: 'Review', who: 'Codex', doing: 'is reviewing the PR…', did: 'round 1: 2 findings', round: 1 },
    { stage: 'Review', who: 'Claude', doing: 'is testing both findings…', did: 'fixed 1, disproved 1' },
    { stage: 'Check', who: 'Claude', doing: 'is re-running checks…', did: 're-checked, then pushed' },
    { stage: 'Review', who: 'Codex', doing: 'is reviewing the fix…', did: 'round 2: 1 finding', round: 2 },
    { stage: 'Review', who: 'Claude', doing: 'is testing the finding…', did: 'confirmed and fixed it' },
    { stage: 'Check', who: 'Claude', doing: 'is re-running checks…', did: 're-checked, then pushed' },
    { stage: 'Review', who: 'Codex', doing: 'is reviewing the fix…', did: 'round 3: no findings', round: 'clean' },
    { stage: 'Ship', who: 'Brice', doing: 'is deciding on the merge…', did: 'approved the merge' },
    { stage: 'Ship', who: 'Muse', doing: 'is checking it live…', did: 'verified the change live' },
  ],
}
