import { describe, expect, it } from 'vitest'
import { createBackupJson, parseBackupJson } from '../src/lib/tracker/backup'

const payload = {
  entries: { '2025-01-02': 1 as const },
  notes: { '2025-01-02': 'A note' },
  ratings: {},
  templates: [],
  whyStarted: '',
  reflections: [],
}

describe('backup JSON helpers', () => {
  it('creates and parses the existing version 2 backup format', () => {
    const exportedAt = '2025-01-03T12:34:56.000Z'
    const json = createBackupJson(payload, exportedAt)

    expect(JSON.parse(json)).toEqual({ ...payload, version: 2, exportedAt })
    expect(parseBackupJson(json)).toEqual({ ...payload, version: 2, exportedAt })
  })

  it('rejects malformed JSON', () => {
    expect(() => parseBackupJson('{ nope')).toThrow()
  })

  it.each(['null', '4', '"backup"', '[]'])('rejects non-object top-level JSON: %s', (json) => {
    expect(() => parseBackupJson(json)).toThrow()
  })
})
