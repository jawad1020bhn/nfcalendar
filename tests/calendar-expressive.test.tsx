import * as React from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useTrackerStore } from '../src/lib/store'
import { AppUIProvider, useAppUI } from '../src/components/tracker/app-ui-context'
import { CalendarView } from '../src/components/tracker/calendar-view'
import { DesktopWorkspace } from '../src/components/tracker/desktop-workspace'
import { getTodayStr } from '../src/lib/tracker/dates'

function OpenDesktopCalendar() {
  const { setView } = useAppUI()
  React.useEffect(() => setView('calendar'), [setView])
  return <DesktopWorkspace />
}

afterEach(cleanup)
beforeEach(() => {
  localStorage.clear()
  useTrackerStore.setState({ entries: {}, notes: {}, ratings: {}, undoSnapshot: null })
})

describe('Calendar expressive record', () => {
  it('uses Calendar as the mobile page heading and keeps day actions immediately available', () => {
    render(<AppUIProvider><CalendarView /></AppUIProvider>)

    expect(screen.getByRole('heading', { level: 1, name: 'Calendar' })).toBeInTheDocument()
    const detail = document.querySelector('.calendar-day-detail')
    expect(detail).not.toBeNull()
    expect(within(detail as HTMLElement).getByRole('button', { name: 'Clean' })).toBeEnabled()
    expect(within(detail as HTMLElement).getByRole('button', { name: /Slip|Locked/ })).toBeInTheDocument()
    expect(within(detail as HTMLElement).getByRole('button', { name: 'Relapse' })).toBeEnabled()
    expect(within(detail as HTMLElement).getByRole('button', { name: /Add note|Edit note/ })).toBeEnabled()
    expect(document.querySelector('.day-cell-m3[aria-pressed="true"]')).not.toBeNull()
  })

  it('exposes selected day state in the desktop calendar and retains direct actions', () => {
    render(<AppUIProvider><OpenDesktopCalendar /></AppUIProvider>)

    expect(screen.getByRole('heading', { level: 1, name: 'Calendar' })).toBeInTheDocument()
    const inspector = document.querySelector('.desktop-day-inspector')
    expect(inspector).not.toBeNull()
    const clean = within(inspector as HTMLElement).getByRole('button', { name: 'Clean' })
    expect(clean).toBeEnabled()
    expect(within(inspector as HTMLElement).getByRole('button', { name: /Slip|Locked/ })).toBeInTheDocument()
    expect(within(inspector as HTMLElement).getByRole('button', { name: 'Relapse' })).toBeEnabled()
    expect(within(inspector as HTMLElement).getByRole('button', { name: /journal note/ })).toBeEnabled()

    const selected = document.querySelector('.desktop-calendar-cell[aria-pressed="true"]')
    expect(selected).not.toBeNull()
    fireEvent.click(clean)
    expect(useTrackerStore.getState().entries[getTodayStr()]).toBe(1)
  })
})
