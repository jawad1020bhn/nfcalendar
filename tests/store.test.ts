import { beforeEach, describe, expect, it } from 'vitest'
import { useTrackerStore } from '../src/lib/store'

const emptyRecords = () => {
  localStorage.clear()
  useTrackerStore.setState({
    entries: {},
    notes: {},
    ratings: {},
    undoSnapshot: null,
  })
}

describe('mark undo', () => {
  beforeEach(emptyRecords)

  it('restores only the marked date and preserves later notes and ratings', () => {
    const store = useTrackerStore.getState()

    store.setDay('2025-01-02', 1)
    useTrackerStore.getState().setNote('2025-01-02', 'A note written after the mark')
    useTrackerStore.getState().setRating('2025-01-02', 'mood', 4)
    useTrackerStore.getState().restoreSnapshot()

    const restored = useTrackerStore.getState()
    expect(restored.entries['2025-01-02']).toBeUndefined()
    expect(restored.notes['2025-01-02']).toBe('A note written after the mark')
    expect(restored.ratings['2025-01-02']?.mood).toBe(4)
    expect(restored.undoSnapshot).toBeNull()
  })

  it('restores the previous mark after a clear', () => {
    useTrackerStore.setState({ entries: { '2025-01-02': 1 } })
    useTrackerStore.getState().clearDay('2025-01-02')
    useTrackerStore.getState().restoreSnapshot()

    expect(useTrackerStore.getState().entries['2025-01-02']).toBe(1)
  })

  it('preserves the seven-day slip escalation policy', () => {
    useTrackerStore.setState({ entries: { '2025-01-01': 2 } })
    useTrackerStore.getState().setDay('2025-01-08', 2)
    expect(useTrackerStore.getState().entries['2025-01-08']).toBe(3)

    useTrackerStore.setState({ entries: { '2025-01-01': 3, '2025-01-08': 1 } })
    useTrackerStore.getState().cycleDay('2025-01-08')
    expect(useTrackerStore.getState().entries['2025-01-08']).toBe(3)
  })

  it('does nothing when no mark snapshot exists', () => {
    useTrackerStore.getState().restoreSnapshot()

    expect(useTrackerStore.getState().undoSnapshot).toBeNull()
    expect(useTrackerStore.getState().entries).toEqual({})
  })
})
