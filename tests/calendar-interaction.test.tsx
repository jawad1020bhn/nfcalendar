import { useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCalendarCellInteraction } from '../src/components/tracker/use-calendar-cell-interaction'

function Harness({ onMark, onNote }: { onMark: (date: string) => void; onNote: (date: string) => void }) {
  const [selected, setSelected] = useState<string | null>(null)
  const handlers = useCalendarCellInteraction({
    onMark,
    onOpenNote: onNote,
    onSelect: (date) => setSelected((current) => current === date ? null : date),
    today: '2025-01-31',
  })
  return <><button type="button" aria-label="January 30" {...handlers('2025-01-30')}>30</button><button type="button" aria-label="February 1" {...handlers('2025-02-01')}>1</button><output role="status">{selected ?? 'none'}</output></>
}

describe('calendar cell gestures', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => { cleanup(); vi.clearAllTimers(); vi.useRealTimers() })

  it('marks one tap after the double-tap window', () => {
    const mark = vi.fn()
    const note = vi.fn()
    render(<Harness onMark={mark} onNote={note} />)

    fireEvent.click(screen.getByRole('button', { name: 'January 30' }), { detail: 1 })
    act(() => { vi.advanceTimersByTime(300) })

    expect(mark).toHaveBeenCalledWith('2025-01-30')
    expect(note).not.toHaveBeenCalled()
  })

  it('supports keyboard-generated activation', () => {
    const mark = vi.fn()
    const note = vi.fn()
    render(<Harness onMark={mark} onNote={note} />)

    fireEvent.click(screen.getByRole('button', { name: 'January 30' }), { detail: 0 })

    expect(mark).toHaveBeenCalledWith('2025-01-30')
    expect(note).not.toHaveBeenCalled()
  })

  it('opens a note on a double tap without marking', () => {
    const mark = vi.fn()
    const note = vi.fn()
    render(<Harness onMark={mark} onNote={note} />)
    const cell = screen.getByRole('button', { name: 'January 30' })

    fireEvent.click(cell, { detail: 1 })
    act(() => { vi.advanceTimersByTime(200) })
    fireEvent.click(cell, { detail: 2 })

    expect(note).toHaveBeenCalledWith('2025-01-30')
    expect(mark).not.toHaveBeenCalled()
  })

  it('selects on a long pointer hold without marking and ignores the generated click', () => {
    const mark = vi.fn()
    const note = vi.fn()
    render(<Harness onMark={mark} onNote={note} />)
    const cell = screen.getByRole('button', { name: 'January 30' })

    fireEvent.pointerDown(cell, { pointerId: 1, pointerType: 'touch' })
    act(() => { vi.advanceTimersByTime(500) })
    fireEvent.pointerUp(cell, { pointerId: 1, pointerType: 'touch' })
    fireEvent.click(cell)
    act(() => { vi.advanceTimersByTime(500) })

    expect(screen.getByRole('status').textContent).toBe('2025-01-30')
    expect(mark).not.toHaveBeenCalled()
    expect(note).not.toHaveBeenCalled()
  })

  it('rejects future dates and cancels pending work on unmount', () => {
    const mark = vi.fn()
    const note = vi.fn()
    const { unmount } = render(<Harness onMark={mark} onNote={note} />)
    fireEvent.click(screen.getByRole('button', { name: 'February 1' }), { detail: 1 })
    expect(mark).not.toHaveBeenCalled()
    unmount()
    act(() => { vi.advanceTimersByTime(1000) })
    expect(note).not.toHaveBeenCalled()
  })
})
