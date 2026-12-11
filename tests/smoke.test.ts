import { describe, expect, it } from 'vitest'
import { formatDateStr } from '../src/lib/tracker/dates'

describe('date key formatting', () => {
  it('formats local calendar components as YYYY-MM-DD', () => {
    expect(formatDateStr(new Date(2025, 0, 2))).toBe('2025-01-02')
  })
})
