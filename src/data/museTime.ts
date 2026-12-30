/**
 * Snapshot of active time spent directing and reviewing Muse (an AI agent)
 * on engineering work. Replace the values below with a new snapshot to update
 * the "How I build" chart; the component derives everything else from here.
 */

export interface MuseTimeSlice {
  /** Stable id, used for React keys and element ids. */
  id: string
  label: string
  hours: number
  /** Share of total active time, 0–100, as reported by the snapshot. */
  percent: number
}

export interface MuseTimeSnapshot {
  /** Human-readable period covered, e.g. "Oct–Dec 2026". */
  period: string
  updated: { label: string; iso: string }
  totalHours: number
  prompts: number
  /** Largest first: the chart draws slices clockwise from 12 o'clock in this order. */
  slices: MuseTimeSlice[]
}

export const museTime: MuseTimeSnapshot = {
  period: 'Oct–Dec 2026',
  updated: { label: 'Dec 30, 2026', iso: '2026-12-30' },
  totalHours: 56.1,
  prompts: 1091,
  slices: [
    { id: 'pomo-buddy', label: 'Pomo-buddy', hours: 36.9, percent: 66 },
    { id: 'personal-website', label: 'Personal website', hours: 12.5, percent: 22 },
    { id: 'coursework', label: 'Coursework & learning', hours: 6.7, percent: 12 },
  ],
}
