import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTrackerStore } from '../src/lib/store'
import { getTodayStr } from '../src/lib/tracker/dates'
import { AppUIProvider } from '../src/components/tracker/app-ui-context'
import { TodayView } from '../src/components/tracker/today-view'

afterEach(() => {
  cleanup()
  vi.clearAllTimers()
  vi.useRealTimers()
})
beforeEach(() => {
  localStorage.clear()
  useTrackerStore.setState({ entries: {}, notes: {}, ratings: {}, undoSnapshot: null })
  vi.useFakeTimers()
})

describe('Today keyboard check-in controls', () => {
  it('supports the same deliberate hold confirmation with Enter', () => {
    render(<AppUIProvider><TodayView /></AppUIProvider>)

    const relapse = screen.getByRole('button', { name: /hold to relapse/i })
    expect(relapse).toHaveAccessibleDescription(/hold Enter or Space/i)
    relapse.focus()
    fireEvent.keyDown(relapse, { key: 'Enter', code: 'Enter' })
    act(() => { vi.advanceTimersByTime(500) })
    fireEvent.keyUp(relapse, { key: 'Enter', code: 'Enter' })

    expect(useTrackerStore.getState().entries[getTodayStr()]).toBe(3)
    expect(relapse).toHaveAttribute('aria-pressed', 'true')
  })

  it('cancels a short keyboard press and announces the selected mark', () => {
    render(<AppUIProvider><TodayView /></AppUIProvider>)

    const relapse = screen.getByRole('button', { name: /hold to relapse/i })
    relapse.focus()
    fireEvent.keyDown(relapse, { key: ' ', code: 'Space' })
    act(() => { vi.advanceTimersByTime(499) })
    fireEvent.keyUp(relapse, { key: ' ', code: 'Space' })
    act(() => { vi.advanceTimersByTime(1) })
    expect(useTrackerStore.getState().entries[getTodayStr()]).toBeUndefined()
    expect(relapse).toHaveAttribute('aria-pressed', 'false')

    const clean = screen.getByRole('button', { name: 'Clean' })
    expect(clean).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Slip' })).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(clean)
    expect(clean).toHaveAttribute('aria-pressed', 'true')
  })
})
