import { describe, expect, it } from 'vitest'
import { calculateStats, getEntriesInWindow } from '../src/lib/tracker/stats'
import { addDaysToDateStr } from '../src/lib/tracker/dates'

describe('lifetime and selected-window stats', () => {
  it('keeps lifetime streak metrics while selecting only recent marks for window summaries', () => {
    const today = '2025-03-01'
    const entries: Record<string, 1> = {}
    for (let daysAgo = 39; daysAgo >= 0; daysAgo--) {
      const date = addDaysToDateStr(today, -daysAgo)!
      entries[date] = 1
    }

    const recent = getEntriesInWindow(entries, 30, today)
    expect(Object.keys(recent)).toHaveLength(31)
    expect(calculateStats(entries, {}).bestStreak).toBe(40)
    expect(calculateStats(recent, {}).bestStreak).toBe(31)
  })
})
