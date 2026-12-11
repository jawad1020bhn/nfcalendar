import * as React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useTrackerStore } from '../src/lib/store'
import { AppUIProvider, useAppUI } from '../src/components/tracker/app-ui-context'
import { TodayView } from '../src/components/tracker/today-view'
import { CalendarView } from '../src/components/tracker/calendar-view'
import { StatsView } from '../src/components/tracker/stats-view'
import { MoreView } from '../src/components/tracker/more-view'
import { DesktopWorkspace } from '../src/components/tracker/desktop-workspace'

function DesktopCalendar() {
  const { setView } = useAppUI()
  React.useEffect(() => setView('calendar'), [setView])
  return <DesktopWorkspace />
}

const views = [
  { name: 'Today', view: <TodayView /> },
  { name: 'Calendar', view: <CalendarView /> },
  { name: 'Your progress', view: <StatsView /> },
  { name: 'More', view: <MoreView /> },
]

afterEach(cleanup)
beforeEach(() => {
  localStorage.clear()
  useTrackerStore.setState({ entries: {}, notes: {}, ratings: {}, undoSnapshot: null })
})

describe('view accessibility foundations', () => {
  it.each(views)('$name has a page heading and named actions', ({ name, view }) => {
    render(<AppUIProvider>{view}</AppUIProvider>)

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    const unnamedButtons = screen.getAllByRole('button').filter((button) => {
      const hasLabel = Boolean(button.getAttribute('aria-label') || button.getAttribute('aria-labelledby'))
      return !hasLabel && !button.textContent?.trim()
    })
    expect(unnamedButtons, `unnamed buttons in ${name}`).toEqual([])
  })

  it('gives the desktop calendar selected cells and inspector actions names', () => {
    render(<AppUIProvider><DesktopCalendar /></AppUIProvider>)

    expect(screen.getByRole('heading', { level: 1, name: 'Calendar' })).toBeInTheDocument()
    const selectedCell = document.querySelector('.desktop-calendar-cell[aria-pressed="true"]')
    expect(selectedCell).not.toBeNull()
    expect(selectedCell).toHaveAttribute('aria-label', expect.stringContaining('Unmarked'))
    expect(screen.getByRole('button', { name: /Write a journal note/ })).toBeEnabled()
  })
})
