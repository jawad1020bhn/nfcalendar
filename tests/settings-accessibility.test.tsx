import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useTrackerStore } from '../src/lib/store'
import { SettingsSheet } from '../src/components/tracker/sheets/settings-sheet'
import { PosterSheet } from '../src/components/tracker/sheets/poster-sheet'

beforeEach(() => {
  localStorage.clear()
  useTrackerStore.setState((state) => ({
    settings: { ...state.settings, showStreakNumbers: true, showMilestoneToast: true, showAchievementToast: true, showReflectionReminder: true },
  }))
})
afterEach(cleanup)

describe('keyboard-operable setting switches', () => {
  it('lets a keyboard user tab to a setting and toggle it with Space and Enter', async () => {
    const user = userEvent.setup()
    render(<SettingsSheet />)

    const streakToggle = screen.getByRole('switch', { name: 'Streak day numbers' })
    await user.tab()
    expect(document.activeElement).toBe(streakToggle)
    expect(streakToggle).toHaveAttribute('aria-checked', 'true')
    await user.keyboard(' ')
    expect(streakToggle).toHaveAttribute('aria-checked', 'false')
    expect(useTrackerStore.getState().settings.showStreakNumbers).toBe(false)

    const milestoneToggle = screen.getByRole('switch', { name: 'Milestone toasts' })
    milestoneToggle.focus()
    await user.keyboard('{Enter}')
    expect(milestoneToggle).toHaveAttribute('aria-checked', 'false')
    expect(useTrackerStore.getState().settings.showMilestoneToast).toBe(false)
  })

  it('exposes poster composition controls as accessible switches', async () => {
    const user = userEvent.setup()
    render(<PosterSheet />)
    const summary = screen.getByRole('switch', { name: 'Summary stats' })

    expect(summary).toHaveAttribute('aria-checked', 'true')
    summary.focus()
    await user.keyboard(' ')
    expect(summary).toHaveAttribute('aria-checked', 'false')
  })
})
