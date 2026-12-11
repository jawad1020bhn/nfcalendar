import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useTrackerStore } from '../src/lib/store'
import { AppUIProvider } from '../src/components/tracker/app-ui-context'
import { DesktopWorkspace } from '../src/components/tracker/desktop-workspace'
import { TodayView } from '../src/components/tracker/today-view'

afterEach(cleanup)
beforeEach(() => {
  localStorage.clear()
  useTrackerStore.setState({ entries: {}, notes: {}, ratings: {}, undoSnapshot: null })
})

describe('Today expressive hierarchy', () => {
  it('puts the desktop check-in before streak context and keeps all marks actionable', () => {
    const { container } = render(<AppUIProvider><DesktopWorkspace /></AppUIProvider>)
    const checkin = container.querySelector('.desktop-checkin-panel')
    const streak = container.querySelector('.desktop-streak-hero')

    expect(checkin).not.toBeNull()
    expect(streak).not.toBeNull()
    expect(Boolean(checkin!.compareDocumentPosition(streak!) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true)

    for (const label of [/clean/i, /slip/i, /relapse/i]) {
      const action = within(checkin as HTMLElement).getByRole('button', { name: label })
      expect(action).toBeEnabled()
      fireEvent.click(action)
    }
  })

  it('leads with the mobile prompt and exposes the same three check-in choices', () => {
    render(<AppUIProvider><TodayView /></AppUIProvider>)

    expect(screen.getByRole('heading', { level: 1, name: 'What feels true today?' })).toBeInTheDocument()
    expect(screen.getByText("Today's check-in")).toBeInTheDocument()
    for (const label of [/^Clean$/i, /^Slip$/i, /Relapse/i]) {
      expect(screen.getByRole('button', { name: label })).toBeEnabled()
    }
  })
})
