import { describe, expect, it, vi } from 'vitest'
import { applyStartupIntent, getStartupIntent } from '../src/lib/tracker/startup-intent'

describe('startup shortcut intent', () => {
  it.each([
    ['?view=calendar', { view: 'calendar' }],
    ['?view=stats', { view: 'stats' }],
    ['?action=mark', { action: 'mark' }],
  ])('parses %s', (search, expected) => {
    expect(getStartupIntent(search)).toEqual(expected)
  })

  it.each(['', '?view=unknown', '?action=unknown', '?view=today'])('ignores unsupported or empty intent: %s', (search) => {
    expect(getStartupIntent(search)).toBeNull()
  })

  it('applies explicit shortcuts ahead of the saved default view', () => {
    const setView = vi.fn()
    const openNote = vi.fn()
    const intent = applyStartupIntent('?view=calendar', 'today', { setView, openNote, today: '2025-01-02' })

    expect(setView).toHaveBeenCalledWith('calendar')
    expect(openNote).not.toHaveBeenCalled()
    expect(intent).toEqual({ view: 'calendar' })
  })

  it('opens today for the mark shortcut and uses the saved default without an intent', () => {
    const setView = vi.fn()
    const openNote = vi.fn()
    applyStartupIntent('?action=mark', 'calendar', { setView, openNote, today: '2025-01-02' })
    expect(setView).toHaveBeenCalledWith('today')
    expect(openNote).toHaveBeenCalledWith('2025-01-02')

    setView.mockClear()
    openNote.mockClear()
    applyStartupIntent('', 'calendar', { setView, openNote, today: '2025-01-02' })
    expect(setView).toHaveBeenCalledWith('calendar')
    expect(openNote).not.toHaveBeenCalled()
  })
})
