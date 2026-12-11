import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { addDaysToDateStr, formatDateStr, parseDateStr } from '../src/lib/tracker/dates'

describe('local date keys', () => {
  it('accepts leap day and round-trips local calendar components', () => {
    const leapDay = parseDateStr('2024-02-29')
    expect(leapDay).not.toBeNull()
    expect(formatDateStr(leapDay!)).toBe('2024-02-29')
  })

  it.each(['2023-02-29', '2025-04-31', '2025-13-01', '2025-00-01', '25-01-01'])('rejects invalid date key %s', (key) => {
    expect(parseDateStr(key)).toBeNull()
  })

  it('does local date arithmetic across month and leap-day boundaries', () => {
    expect(addDaysToDateStr('2024-02-28', 1)).toBe('2024-02-29')
    expect(addDaysToDateStr('2024-02-29', 1)).toBe('2024-03-01')
    expect(addDaysToDateStr('not-a-date', 1)).toBeNull()
  })

  it.each(['America/Los_Angeles', 'Pacific/Kiritimati'])('checks recent slip days in %s local time', (timezone) => {
    const output = execFileSync(process.execPath, [
      './node_modules/vite-node/vite-node.mjs',
      'tests/fixtures/slip-eligibility-child.ts',
    ], { encoding: 'utf8', env: { ...process.env, TZ: timezone } })
    expect(output.trim()).toBe('false')
  })
})
