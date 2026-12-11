import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useTrackerStore } from '../src/lib/store'
import { AppUIProvider } from '../src/components/tracker/app-ui-context'
import { StatsView } from '../src/components/tracker/stats-view'
import { getTodayStr } from '../src/lib/tracker/dates'

afterEach(cleanup)
beforeEach(() => {
  localStorage.clear()
  useTrackerStore.setState({ entries: { [getTodayStr()]: 1 }, notes: {}, ratings: {}, undoSnapshot: null })
})

describe('Stats period controls', () => {
  it('announces the selected period and distinguishes lifetime from selected-range measures', async () => {
    render(<AppUIProvider><StatsView /></AppUIProvider>)

    const allTime = screen.getAllByRole('button', { name: 'All' })[0]
    const thirtyDays = screen.getAllByRole('button', { name: '30D' })[0]
    expect(allTime).toHaveAttribute('aria-pressed', 'true')
    expect(thirtyDays).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(thirtyDays)
    expect(thirtyDays).toHaveAttribute('aria-pressed', 'true')
    expect(allTime).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText(/last 30 days/)).toBeInTheDocument()

    await waitFor(() => expect(screen.getByText('Days kept · last 30 days')).toBeInTheDocument())
    expect(screen.getByText('Lifetime best')).toBeInTheDocument()
  })
})
